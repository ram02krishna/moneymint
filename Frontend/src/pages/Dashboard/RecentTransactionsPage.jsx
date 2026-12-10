import { useContext, useEffect, useMemo, useState } from "react";
import {
  LuArrowRightLeft,
  LuArrowUpDown,
  LuCircleArrowDown,
  LuCircleArrowUp,
  LuCircleMinus,
  LuCirclePlus,
  LuDownload,
  LuFileText,
  LuSearch,
  LuWallet,
  LuX,
} from "react-icons/lu";
import { UserContext } from "../../context/UserContextDefinition";
import { useConfirm } from "../../hooks/useConfirm";
import { usePagedList } from "../../hooks/usePagedList";
import { useToast } from "../../hooks/useToast";
import InfoCard from "../../components/Cards/InfoCard";
import MonthSelector from "../../components/Dashboard/MonthSelector";
import ModernSelect from "../../components/Inputs/ModernSelect";
import LoadingSpinner from "../../components/LoadingSpinner";
import RecordForm from "../../components/Records/RecordForm";
import TransactionsTable from "../../components/Transactions/TransactionsTable";
import DashboardLayout from "../../components/layouts/DashboardLayout";
import Modal from "../../components/layouts/Modal";
import EmptyState from "../../components/ui/EmptyState";
import PageHeader from "../../components/ui/PageHeader";
import Pagination from "../../components/ui/Pagination";
import { clearCache } from "../../utils/apiCache";
import { API_PATHS } from "../../utils/apiPath";
import axiosInstance from "../../utils/axiosInstance";
import { formatCurrency, formatMonthLabel, getErrorMessage, toMonthKey } from "../../utils/helper";
import { generatePDF } from "../../utils/pdfGenerator";
import { RECORD_TYPES } from "../../utils/recordTypes";

const PAGE_SIZE = 15;

const TYPE_FILTERS = [
  { id: "all", label: "All", icon: LuArrowRightLeft },
  { id: "income", label: "Income", icon: LuCircleArrowDown },
  { id: "expense", label: "Expense", icon: LuCircleArrowUp },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "highest", label: "Highest amount" },
  { value: "lowest", label: "Lowest amount" },
];

const DEFAULT_SUMMARY = {
  totalIncome: 0,
  totalExpense: 0,
  netBalance: 0,
  incomeCount: 0,
  expenseCount: 0,
  totalCount: 0,
};

// Income and expenses for the chosen month, matching the project's page, icon, and toolbar conventions.
const RecentTransactionsPage = () => {
  const toast = useToast();
  const confirm = useConfirm();
  const { selectedMonth, setSelectedMonth } = useContext(UserContext);

  const [typeFilter, setTypeFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [modalConfig, setModalConfig] = useState(null); // { kind: "income" | "expense", record: object | null }

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchInput.trim()), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const month = toMonthKey(selectedMonth);
  const extraQuery = useMemo(() => {
    const params = new URLSearchParams();
    if (typeFilter !== "all") params.set("type", typeFilter);
    if (debouncedSearch) params.set("search", debouncedSearch);
    if (sortBy !== "newest") params.set("sort", sortBy);
    return params.toString();
  }, [typeFilter, debouncedSearch, sortBy]);

  const { items: transactions, meta, loading, error, page, setPage, totalPages, reload } = usePagedList({
    path: API_PATHS.TRANSACTIONS.GET_ALL_TRANSACTIONS,
    month,
    pageSize: PAGE_SIZE,
    extraQuery,
    pick: (body) => ({
      items: body.data.transactions,
      totalPages: body.pagination?.totalPages,
      meta: {
        total: body.pagination?.total ?? body.data.transactions?.length ?? 0,
        summary: body.summary || DEFAULT_SUMMARY,
      },
    }),
    errorMessage: "Failed to load transaction data. Please try again.",
  });

  const summary = meta?.summary || DEFAULT_SUMMARY;
  const filteredTotal = meta?.total ?? transactions.length;
  const hasFilters = typeFilter !== "all" || Boolean(debouncedSearch) || sortBy !== "newest";
  const tabCounts = {
    all: summary.totalCount,
    income: summary.incomeCount,
    expense: summary.expenseCount,
  };

  const clearFilters = () => {
    setTypeFilter("all");
    setSearchInput("");
    setDebouncedSearch("");
    setSortBy("newest");
  };

  const openAddModal = (kind) => setModalConfig({ kind, record: null });
  const openEditModal = (record) => {
    const kind = record.type || (record.source ? "income" : "expense");
    setModalConfig({ kind, record });
  };
  const closeModal = () => setModalConfig(null);

  const handleSave = async ({ _id, ...payload }) => {
    const config = RECORD_TYPES[modalConfig.kind];
    try {
      if (_id) await axiosInstance.put(config.paths.update(_id), payload);
      else await axiosInstance.post(config.paths.add, payload);

      clearCache();
      toast.success(`${config.label} ${_id ? "updated" : "added"}`);
      closeModal();
      reload();
    } catch (err) {
      toast.error(getErrorMessage(err, `Failed to save ${config.singular}. Please try again.`));
      throw err;
    }
  };

  const handleDelete = async (id) => {
    const record = transactions.find((t) => t._id === id);
    const kind = record?.type || (record?.source ? "income" : "expense");
    const config = RECORD_TYPES[kind];

    const ok = await confirm({
      title: `Delete this ${config.singular}?`,
      message: "This can't be undone.",
      confirmLabel: "Delete",
    });
    if (!ok) return;

    try {
      await axiosInstance.delete(config.paths.remove(id));
      clearCache();
      toast.success(`${config.label} deleted`);
      if (transactions.length === 1 && page > 1) setPage(page - 1);
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err, `Failed to delete ${config.singular}.`));
    }
  };

  const handleDownloadExcel = async () => {
    try {
      const params = new URLSearchParams({ month });
      if (typeFilter !== "all") params.set("type", typeFilter);
      if (debouncedSearch) params.set("search", debouncedSearch);

      const response = await axiosInstance.get(`${API_PATHS.TRANSACTIONS.DOWNLOAD_EXCEL}?${params.toString()}`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = `transactions_${month}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast.error("Couldn't download your transactions. Please try again.");
    }
  };

  const handlePdf = async () => {
    try {
      const { data } = await axiosInstance.get(`${API_PATHS.DASHBOARD.GET_MONTHLY_SUMMARY}?month=${month}`);
      let rows = data.data.monthlyTransactions || [];
      if (typeFilter !== "all") rows = rows.filter((t) => t.type === typeFilter);
      if (debouncedSearch) {
        const needle = debouncedSearch.toLowerCase();
        rows = rows.filter((t) =>
          [t.title, t.category, t.source, t.note, t.description].some(
            (field) => typeof field === "string" && field.toLowerCase().includes(needle),
          ),
        );
      }
      if (!rows.length) {
        toast.info("No matching transactions to export.");
        return;
      }
      await generatePDF(`Transaction Report - ${formatMonthLabel(selectedMonth)}`, rows, [], "transaction");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't create the PDF. Please try again."));
    }
  };

  const activeRecordConfig = modalConfig ? RECORD_TYPES[modalConfig.kind] : null;
  const EmptyIcon = typeFilter === "income" ? LuCircleArrowDown : typeFilter === "expense" ? LuCircleArrowUp : LuArrowRightLeft;

  return (
    <DashboardLayout activeMenu="Transactions">
      <div className="w-full max-w-[1400px] mx-auto">
        <PageHeader title="Transactions" subtitle={formatMonthLabel(selectedMonth)}>
          <button type="button" className="add-btn add-btn-fill" onClick={() => openAddModal("expense")}>
            <LuCircleMinus className="text-base" /> Add Expense
          </button>
          <button type="button" className="card-btn" onClick={() => openAddModal("income")}>
            <LuCirclePlus className="text-base" /> Add Income
          </button>
          <button type="button" className="card-btn" onClick={handlePdf}>
            <LuFileText className="text-base" /> PDF
          </button>
          <button type="button" className="card-btn" onClick={handleDownloadExcel}>
            <LuDownload className="text-base" /> Excel
          </button>
        </PageHeader>

        <div className="space-y-6">
          <MonthSelector selectedMonth={selectedMonth} onMonthChange={setSelectedMonth} />

          <div className="stagger-children stat-grid stat-grid-3">
            <InfoCard
              icon={<LuCircleArrowDown />}
              label="Total Income"
              value={formatCurrency(summary.totalIncome)}
              color="bg-emerald-500"
              hint={`${summary.incomeCount} income ${summary.incomeCount === 1 ? "entry" : "entries"}`}
            />
            <InfoCard
              icon={<LuCircleArrowUp />}
              label="Total Expense"
              value={formatCurrency(summary.totalExpense)}
              color="bg-rose-500"
              hint={`${summary.expenseCount} expense ${summary.expenseCount === 1 ? "entry" : "entries"}`}
            />
            <InfoCard
              icon={<LuWallet />}
              label="Savings / Balance"
              value={`${summary.netBalance > 0 ? "+" : ""}${formatCurrency(summary.netBalance)}`}
              color={summary.netBalance >= 0 ? "bg-purple-500" : "bg-rose-500"}
              valueClassName={
                summary.netBalance > 0
                  ? "text-emerald-600 dark:text-emerald-400"
                  : summary.netBalance < 0
                    ? "text-red-500"
                    : "text-gray-900 dark:text-white"
              }
              hint={`${summary.totalCount} total transaction${summary.totalCount === 1 ? "" : "s"}`}
            />
          </div>

          <div className="inline-flex flex-wrap gap-1 p-1 rounded-xl bg-gray-100 dark:bg-gray-800 border border-transparent dark:border-gray-700">
            {TYPE_FILTERS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTypeFilter(item.id)}
                  className={`tab-pill inline-flex items-center gap-1.5 ${typeFilter === item.id ? "tab-pill-active" : ""}`}
                >
                  <Icon className="text-sm" aria-hidden="true" />
                  <span>{item.label}</span>
                  <span className="ml-0.5 text-xs opacity-60">{tabCounts[item.id]}</span>
                </button>
              );
            })}
          </div>

          {error ? (
            <div className="card text-center py-8">
              <p className="text-red-500">{error}</p>
              <button type="button" onClick={reload} className="btn-primary !w-auto mt-4">
                Retry
              </button>
            </div>
          ) : (
            <div className="card w-full overflow-hidden">
              {/* Records header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  {typeFilter === "income"
                    ? "Income Records"
                    : typeFilter === "expense"
                      ? "Expense Records"
                      : "All Transactions"}
                </h2>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {loading
                    ? "Loading..."
                    : `${transactions.length} of ${filteredTotal} record${filteredTotal === 1 ? "" : "s"}`}
                </span>
              </div>

              {/* Search & Sort toolbar matching Split Expenses history */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-5">
                <div className="relative flex-1 sm:max-w-sm">
                  <LuSearch
                    className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Search title, category, or note..."
                    aria-label="Search transactions"
                    className="input-box !mb-0 !mt-0 !pl-10 !pr-9 !py-2 text-xs"
                  />
                  {searchInput && (
                    <button
                      type="button"
                      onClick={() => setSearchInput("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <LuX className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {hasFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="text-xs text-purple-600 dark:text-purple-400 hover:underline font-medium cursor-pointer whitespace-nowrap"
                    >
                      Clear filters
                    </button>
                  )}
                  <LuArrowUpDown className="text-gray-400 text-sm shrink-0" aria-hidden="true" />
                  <ModernSelect
                    ariaLabel="Sort transactions"
                    value={sortBy}
                    onChange={setSortBy}
                    options={SORT_OPTIONS}
                    className="flex-1 sm:w-44"
                    triggerClassName="!my-0 text-xs !py-2"
                  />
                </div>
              </div>

              {loading && !transactions.length ? (
                <div className="flex items-center justify-center min-h-[260px]">
                  <LoadingSpinner text="Loading transaction data..." />
                </div>
              ) : (
                <>
                  <TransactionsTable
                    data={transactions}
                    showActions={true}
                    onEdit={openEditModal}
                    onDelete={handleDelete}
                    emptyState={
                      <EmptyState
                        className="!bg-transparent !border-0 !py-10"
                        icon={<EmptyIcon />}
                        title={
                          typeFilter !== "all" || debouncedSearch
                            ? "No matching transactions"
                            : `No transactions in ${formatMonthLabel(selectedMonth)}`
                        }
                        message={
                          typeFilter !== "all" || debouncedSearch
                            ? "Try adjusting your search or clearing the active filter."
                            : "Use Add Expense or Add Income above, or switch months to review past activity."
                        }
                        action={
                          (typeFilter !== "all" || debouncedSearch) && (
                            <button type="button" className="btn-secondary" onClick={clearFilters}>
                              Clear filters
                            </button>
                          )
                        }
                      />
                    }
                  />
                  <Pagination page={page} totalPages={totalPages} onChange={setPage} />
                </>
              )}
            </div>
          )}
        </div>

        <Modal
          isOpen={Boolean(modalConfig)}
          onClose={closeModal}
          title={
            activeRecordConfig
              ? `${modalConfig.record ? "Edit" : "Add"} ${activeRecordConfig.label}`
              : ""
          }
        >
          {activeRecordConfig && (
            <RecordForm
              key={`${modalConfig.kind}-${modalConfig.record?._id || "new"}`}
              config={activeRecordConfig}
              editingData={modalConfig.record}
              onSave={handleSave}
              onCancel={closeModal}
            />
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
};

export default RecentTransactionsPage;
