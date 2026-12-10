import React, { useState, useContext } from "react";
import {
  LuHandCoins,
  LuCalendar,
  LuFileText,
  LuCreditCard,
  LuArrowRightLeft,
  LuChevronDown,
} from "react-icons/lu";
import Modal from "../layouts/Modal";
import ModernDatePicker from "../Inputs/ModernDatePicker";
import ModernSelect from "../Inputs/ModernSelect";
import { UserContext } from "../../context/UserContextDefinition";
import { PAYMENT_METHODS } from "../../utils/splitHelper";
import { formatCurrency } from "../../utils/helper";

const findPersonId = (list, target, fallback) => {
  if (!target) return fallback;
  const targetUser = String(target.user?._id || target.user || "");
  const targetId = String(target.id || target._id || "");
  const targetEmail = target.email ? target.email.trim().toLowerCase() : "";
  const targetName = target.name ? target.name.trim().toLowerCase() : "";

  const found = list.find(
    (p) =>
      (targetUser && p.user && String(p.user) === targetUser) ||
      (targetId && p.id === targetId) ||
      (targetEmail && p.email && p.email.toLowerCase() === targetEmail) ||
      (targetName && p.baseName.toLowerCase() === targetName),
  );
  return found ? found.id : fallback;
};

const SettleUpModal = ({
  isOpen,
  onClose,
  onSubmit,
  defaultPayer = null,
  defaultPayee = null,
  defaultAmount = 0,
  defaultGroup = null,
  friends = [],
  groups = [],
  loading = false,
}) => {
  const { user } = useContext(UserContext);

  const [payerId, setPayerId] = useState("");
  const [payeeId, setPayeeId] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("UPI");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [showDetails, setShowDetails] = useState(false);
  const [error, setError] = useState("");
  const [prevInitKey, setPrevInitKey] = useState("");

  // Build deduplicated people list from the selected group (falling back to friends only if no group exists)
  const peopleList = React.useMemo(() => {
    const list = [];
    const pushPerson = (entry) => {
      const email = entry.email ? entry.email.trim().toLowerCase() : "";
      const userId = entry.user ? String(entry.user) : "";
      const baseName = entry.baseName.trim();
      const exists = list.some(
        (p) =>
          (userId && p.user && String(p.user) === userId) ||
          (email && p.email && p.email === email) ||
          (!userId && !email && p.baseName.toLowerCase() === baseName.toLowerCase()),
      );
      if (!exists) list.push({ ...entry, email, baseName });
    };

    pushPerson({
      id: user?._id ? String(user._id) : "currentUser",
      user: user?._id || null,
      baseName: user?.fullName || "You",
      name: user?.fullName ? `${user.fullName} (You)` : "You",
      email: user?.email || "",
    });

    if (selectedGroupId) {
      const grp = groups.find((g) => String(g._id) === String(selectedGroupId));
      (grp?.members || []).forEach((m) => {
        const id = m.user ? String(m.user) : m._id ? String(m._id) : m.name;
        pushPerson({
          id,
          user: m.user || null,
          baseName: m.name || "Member",
          name: m.name || "Member",
          email: m.email || "",
        });
      });
    } else {
      friends.forEach((fr) => {
        const id = fr.friendUser?._id || fr.friendUser || fr._id;
        pushPerson({
          id: String(id),
          user: fr.friendUser?._id || fr.friendUser || null,
          baseName: fr.name,
          name: fr.name,
          email: fr.email || "",
        });
      });
    }

    return list;
  }, [user, friends, groups, selectedGroupId]);

  const defaultGrpId = defaultGroup
    ? String(defaultGroup._id || defaultGroup)
    : groups[0]?._id
      ? String(groups[0]._id)
      : "";
  const initKey = isOpen
    ? `${defaultGrpId}::${defaultAmount}::${defaultPayer?.name || ""}::${defaultPayee?.name || ""}`
    : "";

  if (initKey !== prevInitKey) {
    setPrevInitKey(initKey);
    if (isOpen) {
      setSelectedGroupId(defaultGrpId);
      setShowDetails(false);
      setAmount(defaultAmount ? String(Math.abs(defaultAmount)) : "");
      setPaymentMethod("UPI");
      setReferenceNumber("");
      setNotes("");
      setDate(new Date().toISOString().split("T")[0]);
      setError("");

      // Build target group pool immediately so payer/payee match on first render
      const selfId = user?._id ? String(user._id) : "currentUser";
      const grp = groups.find((g) => String(g._id) === defaultGrpId);
      const targetPool = [
        {
          id: selfId,
          user: user?._id || null,
          baseName: user?.fullName || "You",
          email: user?.email?.toLowerCase() || "",
        },
        ...(grp?.members || []).map((m) => ({
          id: m.user ? String(m.user) : m._id ? String(m._id) : m.name,
          user: m.user || null,
          baseName: m.name || "Member",
          email: m.email?.toLowerCase() || "",
        })),
      ];

      if (defaultPayer && defaultPayee) {
        setPayerId(findPersonId(targetPool, defaultPayer, selfId));
        setPayeeId(findPersonId(targetPool, defaultPayee, targetPool[1]?.id || selfId));
      } else if (defaultPayer) {
        setPayerId(findPersonId(targetPool, defaultPayer, selfId));
        setPayeeId(selfId);
      } else if (defaultPayee) {
        setPayerId(selfId);
        setPayeeId(findPersonId(targetPool, defaultPayee, targetPool[1]?.id || selfId));
      } else {
        setPayerId(selfId);
        setPayeeId(targetPool[1]?.id || "");
      }
    }
  }

  const handleSwap = () => {
    setPayerId(payeeId);
    setPayeeId(payerId);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedGroupId) {
      setError("Please select a group first");
      return;
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError("Please enter a valid payment amount greater than zero");
      return;
    }

    const payerPerson = peopleList.find((p) => p.id === payerId);
    const payeePerson = peopleList.find((p) => p.id === payeeId);
    if (!payerPerson || !payeePerson) {
      setError("Please select both who paid and who received");
      return;
    }

    if (payerId === payeeId) {
      setError("Payer and payee cannot be the same person");
      return;
    }

    const payload = {
      group: selectedGroupId || null,
      payer: {
        user: payerPerson.user || null,
        name: payerPerson.baseName,
        email: payerPerson.email,
      },
      payee: {
        user: payeePerson.user || null,
        name: payeePerson.baseName,
        email: payeePerson.email,
      },
      amount: numAmount,
      paymentMethod,
      referenceNumber: referenceNumber.trim(),
      notes: notes.trim(),
      date,
    };

    try {
      await onSubmit(payload);
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || err.message || "Failed to record settlement");
    }
  };

  const peopleOptions = peopleList.map((p) => ({ value: p.id, label: p.name }));

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Settle Up Payment">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl text-red-600 dark:text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Group Selector */}
        <div>
          <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 block">
            Group *
          </label>
          {groups.length === 0 ? (
            <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-900/20 border border-amber-200/70 dark:border-amber-800/50 text-xs text-amber-800 dark:text-amber-300">
              Create a group of 2 or more people before recording a settlement.
            </div>
          ) : (
            <ModernSelect
              ariaLabel="Group"
              value={selectedGroupId}
              onChange={setSelectedGroupId}
              options={groups.map((g) => ({ value: g._id, label: g.name }))}
              triggerClassName="!mt-0 !mb-0"
            />
          )}
        </div>

        {/* Payer -> Payee directional selector */}
        <div className="p-4 bg-gray-50 dark:bg-gray-800/60 rounded-2xl border border-gray-100 dark:border-gray-700">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2.5 items-end">
            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">
                Who paid
              </label>
              <ModernSelect
                ariaLabel="Payer"
                value={payerId}
                onChange={setPayerId}
                options={peopleOptions}
                placeholder="Select payer"
                triggerClassName="!mt-0 !mb-0"
              />
            </div>

            <button
              type="button"
              onClick={handleSwap}
              title="Swap payer and receiver"
              aria-label="Swap payer and receiver"
              className="mx-auto sm:mb-1 p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-500 hover:text-purple-600 hover:border-purple-300 transition-colors cursor-pointer"
            >
              <LuArrowRightLeft className="text-sm" />
            </button>

            <div>
              <label className="text-xs font-semibold text-gray-500 mb-1.5 block">
                Who received
              </label>
              <ModernSelect
                ariaLabel="Payee"
                value={payeeId}
                onChange={setPayeeId}
                options={peopleOptions}
                placeholder="Select receiver"
                triggerClassName="!mt-0 !mb-0"
              />
            </div>
          </div>
        </div>

        {/* Amount */}
        <div>
          <label className="field-label mb-1.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <LuHandCoins className="text-purple-600" />
              Amount (₹) *
            </span>
            {defaultAmount > 0 && (
              <span className="text-xs text-purple-600 dark:text-purple-400 font-semibold">
                Suggested: {formatCurrency(defaultAmount)}
              </span>
            )}
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 font-bold">
              ₹
            </span>
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="input-box pl-9 font-bold text-xl text-gray-900 dark:text-white !mb-0"
              required
            />
          </div>

          {defaultAmount > 0 && (
            <div className="flex gap-2 mt-2">
              <button
                type="button"
                onClick={() => setAmount(String(defaultAmount))}
                className="text-xs font-semibold px-3 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg hover:bg-purple-100 transition-colors cursor-pointer"
              >
                Full: {formatCurrency(defaultAmount)}
              </button>
              <button
                type="button"
                onClick={() => setAmount(String(Math.round((defaultAmount / 2) * 100) / 100))}
                className="text-xs font-semibold px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 transition-colors cursor-pointer"
              >
                Half: {formatCurrency(defaultAmount / 2)}
              </button>
            </div>
          )}
        </div>

        {/* Payment Method & Date */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <LuCreditCard className="text-purple-600" />
              Payment Method
            </label>
            <ModernSelect
              ariaLabel="Payment Method"
              value={paymentMethod}
              onChange={setPaymentMethod}
              options={PAYMENT_METHODS.map((pm) => ({ value: pm.id, label: pm.name }))}
              triggerClassName="!mt-0 !mb-0 h-11"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
              <LuCalendar className="text-purple-600" />
              Payment Date
            </label>
            <ModernDatePicker
              label={null}
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {/* Optional Reference & Notes */}
        <div className="border border-gray-100 dark:border-gray-700/80 rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDetails((v) => !v)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 bg-gray-50/70 dark:bg-gray-800/50 hover:bg-gray-100/70 dark:hover:bg-gray-800 transition-colors cursor-pointer"
          >
            <span>Optional details (UPI Ref, Notes)</span>
            <LuChevronDown
              className={`text-sm transition-transform duration-200 ${showDetails ? "rotate-180" : ""}`}
            />
          </button>

          {showDetails && (
            <div className="p-4 bg-white dark:bg-gray-800/30">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1.5 block">
                    Reference / UPI ID
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. UPI-12345678"
                    value={referenceNumber}
                    onChange={(e) => setReferenceNumber(e.target.value)}
                    className="input-box !mt-0 !mb-0"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 mb-1.5 flex items-center gap-1.5">
                    <LuFileText className="text-purple-600" />
                    Notes
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Paid via PhonePe"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="input-box !mt-0 !mb-0"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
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
            {loading ? "Recording..." : "Record Payment"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default SettleUpModal;
