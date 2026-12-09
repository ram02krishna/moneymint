const mongoose = require("mongoose");
const Income = require("../models/Income");
const Expense = require("../models/Expense");
const asyncHandler = require("../utils/asyncHandler");
const { parseMonth } = require("../utils/dateRange");
const { parsePagination } = require("../utils/pagination");
const { searchRegex } = require("../utils/escapeRegex");
const { sendWorkbook, DATE_FORMAT } = require("../utils/excel");

const SORT_MAP = {
  newest: { date: -1, createdAt: -1 },
  oldest: { date: 1, createdAt: 1 },
  highest: { amount: -1, date: -1 },
  lowest: { amount: 1, date: -1 },
};

const matchesSearch = (item, pattern) =>
  [item.title, item.category, item.source, item.note, item.description].some(
    (field) => typeof field === "string" && pattern.test(field),
  );

// get all my transactions (income + expenses merged, with filters + monthly summary)
exports.getAllTransactions = asyncHandler(async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);
  const typeFilter = req.query.type === "income" || req.query.type === "expense" ? req.query.type : "all";
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const sortSpec = SORT_MAP[req.query.sort] || SORT_MAP.newest;

  const userMatch = { user: new mongoose.Types.ObjectId(req.user.id) };
  if (req.query.month) {
    const { start, end } = parseMonth(req.query.month);
    userMatch.date = { $gte: start, $lte: end };
  }

  const filterStages = [];
  if (typeFilter !== "all") {
    filterStages.push({ $match: { type: typeFilter } });
  }
  if (search) {
    const pattern = searchRegex(search);
    filterStages.push({
      $match: {
        $or: [
          { title: pattern },
          { category: pattern },
          { source: pattern },
          { note: pattern },
          { description: pattern },
        ],
      },
    });
  }

  const [result] = await Income.aggregate([
    { $match: userMatch },
    { $addFields: { type: "income" } },
    {
      $unionWith: {
        coll: Expense.collection.name,
        pipeline: [{ $match: userMatch }, { $addFields: { type: "expense" } }],
      },
    },
    {
      $facet: {
        summary: [{ $group: { _id: "$type", total: { $sum: "$amount" }, count: { $sum: 1 } } }],
        metadata: [...filterStages, { $count: "total" }],
        data: [...filterStages, { $sort: sortSpec }, { $skip: skip }, { $limit: limit }],
      },
    },
  ]);

  let totalIncome = 0;
  let totalExpense = 0;
  let incomeCount = 0;
  let expenseCount = 0;
  for (const row of result.summary || []) {
    if (row._id === "income") {
      totalIncome = row.total || 0;
      incomeCount = row.count || 0;
    } else if (row._id === "expense") {
      totalExpense = row.total || 0;
      expenseCount = row.count || 0;
    }
  }

  const total = result.metadata[0]?.total || 0;

  res.status(200).json({
    status: "success",
    results: result.data.length,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    summary: {
      totalIncome,
      totalExpense,
      netBalance: totalIncome - totalExpense,
      incomeCount,
      expenseCount,
      totalCount: incomeCount + expenseCount,
    },
    data: { transactions: result.data },
  });
});

// download transactions (optionally filtered by month/type/search) as Excel
exports.downloadTransactionsExcel = asyncHandler(async (req, res) => {
  const typeFilter = req.query.type === "income" || req.query.type === "expense" ? req.query.type : "all";
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";

  const query = { user: req.user.id };
  if (req.query.month) {
    const { start, end } = parseMonth(req.query.month);
    query.date = { $gte: start, $lte: end };
  }

  const [incomes, expenses] = await Promise.all([
    typeFilter === "expense" ? [] : Income.find(query).lean(),
    typeFilter === "income" ? [] : Expense.find(query).lean(),
  ]);

  let rows = [
    ...incomes.map((t) => ({ date: t.date, type: "Income", title: t.title, categorySource: t.source || t.category, description: t.note, amount: t.amount })),
    ...expenses.map((t) => ({ date: t.date, type: "Expense", title: t.title, categorySource: t.category, description: t.description, amount: t.amount })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));

  if (search) {
    const pattern = searchRegex(search);
    rows = rows.filter((row) => matchesSearch(row, pattern) || pattern.test(row.categorySource || ""));
  }

  await sendWorkbook(res, {
    sheetName: "Transactions",
    filename: "transactions.xlsx",
    columns: [
      { header: "Date", key: "date", width: 14, style: { numFmt: DATE_FORMAT } },
      { header: "Type", key: "type", width: 10 },
      { header: "Title", key: "title", width: 28 },
      { header: "Category/Source", key: "categorySource", width: 24 },
      { header: "Description", key: "description", width: 32 },
      { header: "Amount", key: "amount", width: 14 },
    ],
    rows,
  });
});
