import { useState, useMemo, useContext, useCallback } from "react";
import {
  LuReceipt,
  LuPlus,
  LuTrash2,
  LuUsers,
  LuCalendar,
  LuFileText,
  LuLayers,
  LuCheck,
  LuChevronDown,
  LuUserPlus,
} from "react-icons/lu";
import Modal from "../layouts/Modal";
import ModernDatePicker from "../Inputs/ModernDatePicker";
import ModernSelect from "../Inputs/ModernSelect";
import { UserContext } from "../../context/UserContextDefinition";
import { CATEGORIES, SPLIT_METHODS, previewShares } from "../../utils/splitHelper";
import { formatCurrency } from "../../utils/helper";
import { EmojiIcon } from "../ui/AppIcon";

const buildMemberPool = ({ user, groupId, groups, friends }) => {
  const list = [];
  const selfKey = user?._id ? String(user._id) : "currentUser";

  list.push({
    key: selfKey,
    id: user?._id || null,
    user: user?._id || null,
    baseName: user?.fullName || "You",
    name: user?.fullName ? `${user.fullName} (You)` : "You",
    email: user?.email?.toLowerCase() || "",
    isSelf: true,
  });

  if (groupId) {
    const grp = groups.find((g) => String(g._id) === String(groupId));
    (grp?.members || []).forEach((m) => {
      const mUser = m.user ? String(m.user) : "";
      const mEmail = m.email ? m.email.trim().toLowerCase() : "";
      const isUser =
        (mUser && user?._id && mUser === String(user._id)) ||
        (mEmail && user?.email && mEmail === user.email.toLowerCase());
      if (isUser) return;

      const mKey = mUser || (m._id ? String(m._id) : m.name);
      list.push({
        key: mKey,
        id: m.user || m._id || null,
        user: m.user || null,
        baseName: m.name,
        name: m.name,
        email: mEmail,
        isSelf: false,
      });
    });
  } else {
    friends.forEach((fr) => {
      const frUser = fr.friendUser?._id || fr.friendUser || null;
      const frKey = frUser ? String(frUser) : String(fr._id);
      list.push({
        key: frKey,
        id: frUser || fr._id,
        user: frUser,
        baseName: fr.name,
        name: fr.name,
        email: fr.email?.toLowerCase() || "",
        isSelf: false,
      });
    });
  }

  return list;
};

const resolveMemberKey = (pool, party) => {
  if (!party) return null;
  if (typeof party === "string") {
    const raw = party.trim().toLowerCase();
    const hit = pool.find(
      (m) =>
        m.key === party ||
        (m.user && String(m.user) === party) ||
        m.baseName.toLowerCase() === raw ||
        m.email === raw,
    );
    return hit ? hit.key : null;
  }

  const pUser = party.user ? String(party.user._id || party.user) : "";
  const pEmail = party.email ? party.email.trim().toLowerCase() : "";
  const pName = party.name ? party.name.trim().toLowerCase() : "";

  const hit = pool.find(
    (m) =>
      (pUser && m.user && String(m.user) === pUser) ||
      (pEmail && m.email && m.email === pEmail) ||
      (pName && m.baseName.toLowerCase() === pName),
  );
  return hit ? hit.key : null;
};

const todayIso = () => new Date().toISOString().split("T")[0];

const AddSplitExpenseModal = ({
  isOpen,
  onClose,
  onSubmit,
  onRequestAddFriend,
  onRequestCreateGroup,
  initialData = null,
  groups = [],
  friends = [],
  defaultGroupId = null,
  loading = false,
}) => {
  const { user } = useContext(UserContext);

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food & Dining");
  const [date, setDate] = useState(todayIso);
  const [notes, setNotes] = useState("");
  const [selectedGroupId, setSelectedGroupId] = useState(defaultGroupId || "");
  const [splitMethod, setSplitMethod] = useState("equal");
  const [showDetails, setShowDetails] = useState(false);

  const [isMultiplePayers, setIsMultiplePayers] = useState(false);
  const [singlePayerKey, setSinglePayerKey] = useState("currentUser");
  const [multiplePayers, setMultiplePayers] = useState({});

  const [selectedMemberKeys, setSelectedMemberKeys] = useState(new Set());
  const [exactShares, setExactShares] = useState({});
  const [percentageShares, setPercentageShares] = useState({});
  const [ratioShares, setRatioShares] = useState({});

  const [items, setItems] = useState([{ id: 1, name: "Item 1", price: "", assignedTo: [] }]);
  const [tax, setTax] = useState("");
  const [tip, setTip] = useState("");
  const [formError, setFormError] = useState("");
  const [prevInitKey, setPrevInitKey] = useState("");

  const availableMembers = useMemo(
    () => buildMemberPool({ user, groupId: selectedGroupId, groups, friends }),
    [user, selectedGroupId, groups, friends],
  );

  // Initialize form when modal opens or target expense changes
  const initKey = isOpen ? `${initialData?._id || "new"}::${defaultGroupId || ""}` : "";
  if (initKey !== prevInitKey) {
    setPrevInitKey(initKey);
    if (isOpen) {
      const targetGroupId = initialData
        ? initialData.group?._id || initialData.group || groups[0]?._id || ""
        : defaultGroupId || groups[0]?._id || "";
      const pool = buildMemberPool({ user, groupId: targetGroupId, groups, friends });
      const selfKey = user?._id ? String(user._id) : "currentUser";

      setFormError("");
      setSelectedGroupId(targetGroupId);

      if (initialData) {
        setTitle(initialData.title || "");
        setAmount(initialData.amount ? String(initialData.amount) : "");
        setCategory(initialData.category || "Food & Dining");
        setDate(initialData.date ? new Date(initialData.date).toISOString().split("T")[0] : todayIso());
        setNotes(initialData.notes || "");
        setSplitMethod(initialData.splitMethod || "equal");
        setShowDetails(Boolean(initialData.notes || (initialData.category && initialData.category !== "Food & Dining")));

        if (initialData.paidBy && initialData.paidBy.length > 1) {
          setIsMultiplePayers(true);
          const map = {};
          initialData.paidBy.forEach((p) => {
            const k = resolveMemberKey(pool, p);
            if (k) map[k] = p.amount;
          });
          setMultiplePayers(map);
          setSinglePayerKey(selfKey);
        } else if (initialData.paidBy?.[0]) {
          setIsMultiplePayers(false);
          setMultiplePayers({});
          setSinglePayerKey(resolveMemberKey(pool, initialData.paidBy[0]) || selfKey);
        }

        const partSet = new Set();
        const exMap = {};
        const pctMap = {};
        const ratMap = {};
        (initialData.participants || []).forEach((p) => {
          const k = resolveMemberKey(pool, p);
          if (!k) return;
          partSet.add(k);
          if (p.shareAmount != null) exMap[k] = p.shareAmount;
          if (p.percentage != null) pctMap[k] = p.percentage;
          if (p.shares != null) ratMap[k] = p.shares;
        });
        setSelectedMemberKeys(partSet.size ? partSet : new Set([selfKey]));
        setExactShares(exMap);
        setPercentageShares(pctMap);
        setRatioShares(ratMap);

        if (initialData.itemDetails?.length) {
          setItems(
            initialData.itemDetails.map((it, idx) => ({
              id: idx + 1,
              name: it.name,
              price: it.price,
              assignedTo: (it.assignedTo || [])
                .map((target) => resolveMemberKey(pool, target))
                .filter(Boolean),
            })),
          );
        } else {
          setItems([{ id: 1, name: "Item 1", price: "", assignedTo: [] }]);
        }
        setTax(initialData.tax ? String(initialData.tax) : "");
        setTip(initialData.tip ? String(initialData.tip) : "");
      } else {
        setTitle("");
        setAmount("");
        setCategory("Food & Dining");
        setDate(todayIso());
        setNotes("");
        setSplitMethod("equal");
        setShowDetails(false);
        setIsMultiplePayers(false);
        setSinglePayerKey(selfKey);
        setMultiplePayers({});
        setItems([{ id: 1, name: "Item 1", price: "", assignedTo: [] }]);
        setTax("");
        setTip("");
        setExactShares({});
        setPercentageShares({});
        setRatioShares({});

        const defaultSet = new Set([selfKey]);
        if (targetGroupId) {
          pool.forEach((m) => defaultSet.add(m.key));
        } else if (pool.length > 1) {
          defaultSet.add(pool[1].key);
        }
        setSelectedMemberKeys(defaultSet);
      }
    }
  }

  const handleGroupChange = (newGroupId) => {
    setSelectedGroupId(newGroupId);
    const pool = buildMemberPool({ user, groupId: newGroupId, groups, friends });
    const selfKey = user?._id ? String(user._id) : "currentUser";
    const nextSet = new Set([selfKey]);
    if (newGroupId) {
      pool.forEach((m) => nextSet.add(m.key));
    } else if (pool.length > 1) {
      nextSet.add(pool[1].key);
    }
    setSelectedMemberKeys(nextSet);
    setSinglePayerKey(selfKey);
  };

  const toggleMember = (memberKey) => {
    setSelectedMemberKeys((prev) => {
      const next = new Set(prev);
      if (next.has(memberKey)) {
        if (next.size <= 1) return prev;
        next.delete(memberKey);
      } else {
        next.add(memberKey);
      }
      return next;
    });
  };

  const selectAllMembers = () => {
    setSelectedMemberKeys(new Set(availableMembers.map((m) => m.key)));
  };

  const activeParticipants = useMemo(
    () => availableMembers.filter((m) => selectedMemberKeys.has(m.key)),
    [availableMembers, selectedMemberKeys],
  );

  const previewedShares = useMemo(() => {
    const participantsData = activeParticipants.map((p) => ({
      ...p,
      shareAmount: exactShares[p.key] || 0,
      percentage: percentageShares[p.key] || 0,
      shares: ratioShares[p.key] || 1,
    }));

    return previewShares({
      amount: Number(amount) || 0,
      splitMethod,
      participants: participantsData,
      itemDetails: items,
      tax: Number(tax) || 0,
      tip: Number(tip) || 0,
    });
  }, [activeParticipants, amount, splitMethod, exactShares, percentageShares, ratioShares, items, tax, tip]);

  const itemizedTotal = useMemo(() => {
    const itemsSum = items.reduce((sum, it) => sum + (Number(it.price) || 0), 0);
    return Math.round((itemsSum + (Number(tax) || 0) + (Number(tip) || 0)) * 100) / 100;
  }, [items, tax, tip]);

  const validationInfo = useMemo(() => {
    const numAmount = Number(amount) || 0;
    if (numAmount <= 0) return { valid: false, message: "" };

    if (isMultiplePayers) {
      const sumPaid = availableMembers.reduce((sum, p) => sum + (Number(multiplePayers[p.key]) || 0), 0);
      const diff = Math.round((numAmount - sumPaid) * 100) / 100;
      if (Math.abs(diff) > 0.01) {
        return {
          valid: false,
          message: diff > 0 ? `₹${diff.toFixed(2)} remaining from payers` : `Payers paid ₹${Math.abs(diff).toFixed(2)} more than total`,
        };
      }
    }

    if (splitMethod === "exact") {
      const sumExact = activeParticipants.reduce((sum, p) => sum + (Number(exactShares[p.key]) || 0), 0);
      const diff = Math.round((numAmount - sumExact) * 100) / 100;
      if (Math.abs(diff) > 0.01) {
        return {
          valid: false,
          message: diff > 0 ? `₹${diff.toFixed(2)} remaining to allocate` : `Allocated ₹${Math.abs(diff).toFixed(2)} too much`,
        };
      }
    }

    if (splitMethod === "percentage") {
      const sumPct = activeParticipants.reduce((sum, p) => sum + (Number(percentageShares[p.key]) || 0), 0);
      const diff = Math.round((100 - sumPct) * 10) / 10;
      if (Math.abs(diff) > 0.05) {
        return {
          valid: false,
          message: diff > 0 ? `${diff}% remaining (must equal 100%)` : `Total is ${sumPct}% (must equal 100%)`,
        };
      }
    }

    if (splitMethod === "itemized") {
      const unassigned = items.find((it) => Number(it.price) > 0 && !(it.assignedTo || []).length);
      if (unassigned) {
        return { valid: false, message: `Assign "${unassigned.name || "each item"}" to at least one person` };
      }
      const gap = Math.round((numAmount - itemizedTotal) * 100) / 100;
      if (Math.abs(gap) > Math.max(0.01, activeParticipants.length * 0.01)) {
        return {
          valid: false,
          message: `Items + tax/tip (₹${itemizedTotal.toFixed(2)}) must match total (₹${numAmount.toFixed(2)})`,
        };
      }
    }

    return { valid: true, message: "" };
  }, [
    amount,
    splitMethod,
    activeParticipants,
    exactShares,
    percentageShares,
    isMultiplePayers,
    availableMembers,
    multiplePayers,
    items,
    itemizedTotal,
  ]);

  const equalizeSplit = useCallback(() => {
    const n = activeParticipants.length;
    if (!n) return;
    if (splitMethod === "exact") {
      const totalCents = Math.round((Number(amount) || 0) * 100);
      const base = Math.floor(totalCents / n);
      let rem = totalCents - base * n;
      const next = {};
      activeParticipants.forEach((p) => {
        const c = base + (rem > 0 ? 1 : 0);
        if (rem > 0) rem -= 1;
        next[p.key] = (c / 100).toFixed(2);
      });
      setExactShares(next);
    } else if (splitMethod === "percentage") {
      const base = Math.floor((1000 / n)) / 10;
      const next = {};
      let sum = 0;
      activeParticipants.forEach((p, i) => {
        if (i === n - 1) {
          next[p.key] = String(Math.round((100 - sum) * 10) / 10);
        } else {
          next[p.key] = String(base);
          sum += base;
        }
      });
      setPercentageShares(next);
    }
  }, [activeParticipants, amount, splitMethod]);

  const addItem = () =>
    setItems((prev) => [...prev, { id: Date.now(), name: `Item ${prev.length + 1}`, price: "", assignedTo: [] }]);

  const removeItem = (id) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const updateItem = (id, field, value) =>
    setItems((prev) => prev.map((it) => (it.id === id ? { ...it, [field]: value } : it)));

  const toggleItemAssignment = (itemId, memberKey) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== itemId) return it;
        const assigned = new Set(it.assignedTo || []);
        if (assigned.has(memberKey)) assigned.delete(memberKey);
        else assigned.add(memberKey);
        return { ...it, assignedTo: Array.from(assigned) };
      }),
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const numAmount = Number(amount);
    if (!selectedGroupId) return setFormError("Please select or create a group first");
    if (!title.trim()) return setFormError("Please enter an expense title");
    if (isNaN(numAmount) || numAmount <= 0) return setFormError("Please enter a valid positive amount");
    if (availableMembers.length < 2) return setFormError("Add at least 1 more member to this group before splitting");
    if (activeParticipants.length < 2) return setFormError("Select at least 2 participants to split with");
    if (!validationInfo.valid && validationInfo.message) return setFormError(validationInfo.message);

    let paidByList = [];
    if (isMultiplePayers) {
      paidByList = availableMembers
        .filter((m) => Number(multiplePayers[m.key]) > 0)
        .map((m) => ({
          user: m.user || null,
          name: m.baseName,
          email: m.email || "",
          amount: Number(multiplePayers[m.key]),
        }));
    } else {
      const payer =
        availableMembers.find((m) => m.key === singlePayerKey) ||
        availableMembers.find((m) => m.isSelf) ||
        availableMembers[0];

      paidByList = [
        {
          user: payer.user || null,
          name: payer.baseName,
          email: payer.email || "",
          amount: numAmount,
        },
      ];
    }

    const participantsList = activeParticipants.map((p) => {
      const preview = previewedShares.find((ps) => ps.key === p.key);
      return {
        key: p.key,
        user: p.user || null,
        name: p.baseName,
        email: p.email || "",
        shareAmount: preview ? preview.shareAmount : 0,
        percentage: splitMethod === "percentage" ? Number(percentageShares[p.key]) : null,
        shares: splitMethod === "shares" ? Number(ratioShares[p.key] || 1) : null,
      };
    });

    const payload = {
      title: title.trim(),
      amount: numAmount,
      category,
      date,
      group: selectedGroupId || null,
      notes: notes.trim(),
      paidBy: paidByList,
      splitMethod,
      participants: participantsList,
      itemDetails:
        splitMethod === "itemized"
          ? items.map((it) => ({
              name: it.name,
              price: Number(it.price) || 0,
              assignedTo: it.assignedTo,
            }))
          : [],
      tax: splitMethod === "itemized" ? Number(tax) || 0 : 0,
      tip: splitMethod === "itemized" ? Number(tip) || 0 : 0,
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setFormError(err?.response?.data?.message || err.message || "Failed to save expense");
    }
  };

  const equalPerPerson =
    Number(amount) > 0 && activeParticipants.length > 0
      ? Number(amount) / activeParticipants.length
      : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? "Edit Shared Expense" : "Add Shared Expense"}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {formError && (
          <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
            {formError}
          </div>
        )}

        {/* 1. What & How Much */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <LuReceipt className="text-purple-600" />
              What was this for? *
            </label>
            <input
              type="text"
              placeholder="e.g. Dinner, Cab, Groceries"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-box !mt-1.5 !mb-0"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 block">
              Amount (₹) *
            </label>
            <div className="relative !mt-1.5">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 font-bold">
                ₹
              </span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input-box !mt-0 !mb-0 pl-8 font-bold text-base"
                required
              />
            </div>
          </div>
        </div>

        {/* 2. Group & Members */}
        <div className="p-3.5 bg-gray-50/80 dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <LuUsers className="text-purple-600" />
              Group *
            </label>
            {availableMembers.length > 2 && selectedMemberKeys.size < availableMembers.length && (
              <button
                type="button"
                onClick={selectAllMembers}
                className="text-xs font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 cursor-pointer"
              >
                Select all ({availableMembers.length})
              </button>
            )}
          </div>

          {groups.length === 0 ? (
            <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-between gap-3">
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Create a group of 2 or more people first to split an expense.
              </p>
              {onRequestCreateGroup && (
                <button
                  type="button"
                  onClick={onRequestCreateGroup}
                  className="add-btn add-btn-fill shrink-0 !py-1.5 !px-3 !text-xs"
                >
                  <LuPlus className="text-xs" /> Create Group
                </button>
              )}
            </div>
          ) : (
            <>
              <ModernSelect
                ariaLabel="Group"
                value={selectedGroupId}
                onChange={handleGroupChange}
                options={groups.map((grp) => ({
                  value: grp._id,
                  label: `${grp.name} (${grp.members?.length || 0} members)`,
                }))}
                triggerClassName="!mt-0 !mb-0"
              />

              {availableMembers.length <= 1 ? (
                <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/50 flex items-center justify-between gap-3">
                  <p className="text-xs text-amber-800 dark:text-amber-300">
                    This group only has 1 member. Add another member to split expenses.
                  </p>
                  {onRequestAddFriend && (
                    <button
                      type="button"
                      onClick={onRequestAddFriend}
                      className="add-btn shrink-0 !py-1.5 !px-3 !text-xs"
                    >
                      <LuUserPlus className="text-xs" /> Add Friend
                    </button>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {availableMembers.map((m) => {
                    const selected = selectedMemberKeys.has(m.key);
                    return (
                      <button
                        type="button"
                        key={m.key}
                        onClick={() => toggleMember(m.key)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                          selected
                            ? "bg-purple-600 text-white border-purple-600 shadow-sm"
                            : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700 hover:border-purple-300"
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {selected ? <LuCheck /> : <LuPlus />}
                          {m.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* 3. Who Paid & Split Method */}
        <div className="p-3.5 bg-gray-50/80 dark:bg-gray-800/70 rounded-2xl border border-gray-100 dark:border-gray-700 space-y-3.5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                Paid by
              </span>
              {availableMembers.length > 1 && (
                <button
                  type="button"
                  onClick={() => setIsMultiplePayers(!isMultiplePayers)}
                  className="text-xs font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 cursor-pointer"
                >
                  {isMultiplePayers ? "Single payer" : "Split who paid"}
                </button>
              )}
            </div>

            {!isMultiplePayers ? (
              <ModernSelect
                ariaLabel="Paid by"
                value={singlePayerKey}
                onChange={setSinglePayerKey}
                options={availableMembers.map((m) => ({ value: m.key, label: m.name }))}
                triggerClassName="!mt-0 !mb-0"
              />
            ) : (
              <div className="space-y-2 mt-2">
                {availableMembers.map((m) => (
                  <div key={m.key} className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-gray-700 dark:text-gray-300 text-xs">
                      {m.name}
                    </span>
                    <div className="relative w-36">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                        ₹
                      </span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={multiplePayers[m.key] || ""}
                        onChange={(e) =>
                          setMultiplePayers({ ...multiplePayers, [m.key]: e.target.value })
                        }
                        className="w-full text-xs pl-7 pr-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700"
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Split Method */}
          <div>
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
              How to split
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 p-1 bg-gray-100 dark:bg-gray-900/50 rounded-xl">
              {SPLIT_METHODS.map((sm) => {
                const active = splitMethod === sm.id;
                return (
                  <button
                    key={sm.id}
                    type="button"
                    onClick={() => setSplitMethod(sm.id)}
                    className={`text-xs font-semibold py-1.5 px-2 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                      active
                        ? "bg-white dark:bg-gray-700 text-purple-600 dark:text-purple-300 shadow-sm"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                    }`}
                  >
                    <span className="text-sm inline-flex items-center justify-center h-5">
                      {/^[=%\d]+$/.test(sm.symbol) ? (
                        sm.symbol
                      ) : (
                        <EmojiIcon emoji={sm.symbol} className="text-base" />
                      )}
                    </span>
                    <span className="text-[11px]">{sm.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split Summary / Inputs */}
          {splitMethod === "equal" ? (
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-purple-50/70 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/40 text-xs">
              <span className="text-gray-600 dark:text-gray-300">
                Split equally across {activeParticipants.length}{" "}
                {activeParticipants.length === 1 ? "person" : "people"}
              </span>
              <span className="font-bold text-purple-600 dark:text-purple-300 text-sm">
                {equalPerPerson > 0 ? `${formatCurrency(equalPerPerson)} / person` : "—"}
              </span>
            </div>
          ) : (
            <div className="pt-1 space-y-3">
              {splitMethod === "exact" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Enter exact amounts:</span>
                    <div className="flex items-center gap-2">
                      {Number(amount) > 0 && (
                        <button
                          type="button"
                          onClick={equalizeSplit}
                          className="text-purple-600 dark:text-purple-400 font-semibold hover:underline cursor-pointer"
                        >
                          Split evenly
                        </button>
                      )}
                      <span className={validationInfo.valid ? "text-emerald-500 font-semibold" : "text-amber-500 font-semibold"}>
                        {validationInfo.message || "All allocated"}
                      </span>
                    </div>
                  </div>
                  {activeParticipants.map((p) => (
                    <div key={p.key} className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">{p.name}</span>
                      <div className="relative w-36">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                          ₹
                        </span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          value={exactShares[p.key] || ""}
                          onChange={(e) => setExactShares({ ...exactShares, [p.key]: e.target.value })}
                          className="w-full text-sm pl-7 pr-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {splitMethod === "percentage" && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>Enter percentages:</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={equalizeSplit}
                        className="text-purple-600 dark:text-purple-400 font-semibold hover:underline cursor-pointer"
                      >
                        Equal %
                      </button>
                      <span className={validationInfo.valid ? "text-emerald-500 font-semibold" : "text-amber-500 font-semibold"}>
                        {validationInfo.message || "100% total"}
                      </span>
                    </div>
                  </div>
                  {activeParticipants.map((p) => (
                    <div key={p.key} className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="relative w-24">
                          <input
                            type="number"
                            step="0.1"
                            placeholder="0"
                            value={percentageShares[p.key] || ""}
                            onChange={(e) =>
                              setPercentageShares({ ...percentageShares, [p.key]: e.target.value })
                            }
                            className="w-full text-sm pr-7 pl-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-right"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                            %
                          </span>
                        </div>
                        <span className="text-xs text-gray-400 w-20 text-right">
                          {formatCurrency(
                            ((Number(amount) || 0) * (Number(percentageShares[p.key]) || 0)) / 100,
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {splitMethod === "shares" && (
                <div className="space-y-2">
                  <p className="text-xs text-gray-500">Specify portions (e.g. 1 share, 2 shares):</p>
                  {activeParticipants.map((p) => (
                    <div key={p.key} className="flex items-center justify-between gap-3 text-sm">
                      <span className="font-medium text-gray-700 dark:text-gray-300">{p.name}</span>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="1"
                          step="1"
                          placeholder="1"
                          value={ratioShares[p.key] || "1"}
                          onChange={(e) => setRatioShares({ ...ratioShares, [p.key]: e.target.value })}
                          className="w-20 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-center"
                        />
                        <span className="text-xs text-gray-400">shares</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {splitMethod === "itemized" && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                      Line Items (Sum: {formatCurrency(itemizedTotal)})
                    </span>
                    <div className="flex items-center gap-3">
                      {itemizedTotal > 0 && Math.abs(itemizedTotal - (Number(amount) || 0)) > 0.01 && (
                        <button
                          type="button"
                          onClick={() => setAmount(String(itemizedTotal))}
                          className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                        >
                          Use {formatCurrency(itemizedTotal)} as total
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={addItem}
                        className="text-xs text-purple-600 hover:text-purple-700 font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <LuPlus className="text-sm" /> Add Item
                      </button>
                    </div>
                  </div>

                  {items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="p-3 bg-white dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600 space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder={`Item ${idx + 1}`}
                          value={item.name}
                          onChange={(e) => updateItem(item.id, "name", e.target.value)}
                          className="flex-1 text-sm px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-800"
                        />
                        <div className="relative w-28">
                          <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-gray-400">
                            ₹
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            placeholder="0.00"
                            value={item.price}
                            onChange={(e) => updateItem(item.id, "price", e.target.value)}
                            className="w-full text-sm pl-6 pr-2 py-1.5 rounded-lg border border-gray-200 dark:border-gray-600 dark:bg-gray-800"
                          />
                        </div>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeItem(item.id)}
                            className="p-1.5 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
                          >
                            <LuTrash2 className="text-sm" />
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="text-[11px] text-gray-400 mr-1 self-center">Split with:</span>
                        {activeParticipants.map((p) => {
                          const isAssigned = (item.assignedTo || []).includes(p.key);
                          return (
                            <button
                              key={p.key}
                              type="button"
                              onClick={() => toggleItemAssignment(item.id, p.key)}
                              className={`text-[11px] px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                                isAssigned
                                  ? "bg-purple-100 text-purple-700 border-purple-300 dark:bg-purple-900/50 dark:text-purple-300 dark:border-purple-600"
                                  : "bg-gray-50 text-gray-500 border-gray-200 dark:bg-gray-800 dark:border-gray-600"
                              }`}
                            >
                              {p.baseName.split(" ")[0]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}

                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Tax (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={tax}
                        onChange={(e) => setTax(e.target.value)}
                        className="input-box !mt-0 !mb-0 text-sm py-2"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Tip (₹)</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={tip}
                        onChange={(e) => setTip(e.target.value)}
                        className="input-box !mt-0 !mb-0 text-sm py-2"
                      />
                    </div>
                  </div>
                </div>
              )}

              {Number(amount) > 0 && (
                <div className="pt-2 border-t border-gray-200 dark:border-gray-700">
                  <span className="text-xs font-semibold text-gray-500 block mb-2">
                    Calculated Share Breakdown:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {previewedShares.map((ps) => (
                      <div
                        key={ps.key}
                        className="p-2 rounded-xl bg-white dark:bg-gray-700 border border-gray-100 dark:border-gray-600 text-xs"
                      >
                        <p className="text-gray-500 dark:text-gray-400 truncate">{ps.name}</p>
                        <p className="font-bold text-gray-900 dark:text-white mt-0.5">
                          {formatCurrency(ps.shareAmount)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4. Collapsible Optional Details (Category, Date, Notes) */}
        <div className="border border-gray-100 dark:border-gray-700/80 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-50/70 dark:bg-gray-800/50 hover:bg-gray-100/70 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <span>
              Details ({category} • {date})
            </span>
            <LuChevronDown
              className={`text-sm transition-transform duration-200 ${showDetails ? "rotate-180" : ""}`}
            />
          </button>

          {showDetails && (
            <div className="p-4 space-y-3 bg-white dark:bg-gray-800/30">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 items-start">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <LuLayers className="text-purple-600" />
                    Category
                  </label>
                  <ModernSelect
                    ariaLabel="Category"
                    value={category}
                    onChange={setCategory}
                    options={CATEGORIES.map((c) => ({ value: c.name, label: c.name }))}
                    triggerClassName="!mt-0 !mb-0 h-11"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                    <LuCalendar className="text-purple-600" />
                    Date
                  </label>
                  <ModernDatePicker
                    label={null}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                  <LuFileText className="text-purple-600" />
                  Notes (Optional)
                </label>
                <textarea
                  rows="2"
                  placeholder="Add receipt notes, flight number, etc."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="input-box !mt-1.5 !mb-0 py-2 resize-none"
                />
              </div>
            </div>
          )}
        </div>

        {/* Sticky Action Footer */}
        <div className="sticky -bottom-5 sm:-bottom-6 md:-bottom-8 -mx-5 sm:-mx-6 md:-mx-8 px-5 sm:px-6 md:px-8 py-3.5 bg-white/95 dark:bg-gray-800/95 backdrop-blur-md border-t border-gray-100 dark:border-gray-700/80 flex items-center justify-end gap-3 z-20 mt-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)] dark:shadow-[0_-4px_12px_rgba(0,0,0,0.25)]">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 transition-colors cursor-pointer"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-7 py-2.5 rounded-xl font-semibold text-sm text-white bg-purple-600 hover:bg-purple-700 shadow-md shadow-purple-500/25 transition-all cursor-pointer disabled:opacity-50"
            disabled={loading}
          >
            {loading ? "Saving..." : initialData ? "Update Expense" : "Save Expense"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddSplitExpenseModal;
