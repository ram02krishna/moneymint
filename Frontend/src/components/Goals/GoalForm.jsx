import { useState } from "react";
import { toInputDate } from "../../utils/helper";
import ModernDatePicker from "../Inputs/ModernDatePicker";
import { EmojiIcon } from "../ui/AppIcon";

const ICONS = [
  { emoji: "🎯", label: "Target / Goal" },
  { emoji: "🏠", label: "Home / Property" },
  { emoji: "🚗", label: "Car / Vehicle" },
  { emoji: "✈️", label: "Travel / Flight" },
  { emoji: "💻", label: "Laptop / Tech" },
  { emoji: "📱", label: "Phone / Gadget" },
  { emoji: "🎓", label: "Education" },
  { emoji: "💍", label: "Wedding / Jewelry" },
  { emoji: "🏖️", label: "Vacation" },
  { emoji: "🛡️", label: "Emergency Fund" },
  { emoji: "🎁", label: "Gift / Celebration" },
  { emoji: "💰", label: "Savings / Wealth" },
];

const GoalForm = ({ onSave, onCancel, editingData = null }) => {
  const [form, setForm] = useState(() => ({
    title: editingData?.title || "",
    icon: editingData?.icon || "🎯",
    targetAmount: editingData?.targetAmount ?? "",
    deadline: editingData?.deadline ? toInputDate(editingData.deadline) : "",
  }));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [hoveredLabel, setHoveredLabel] = useState("");
  const activeIconLabel = hoveredLabel || ICONS.find((i) => i.emoji === form.icon)?.label || "";

  const set = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validate = () => {
    const e = {};
    if (!form.title.trim()) e.title = "Give your goal a name";
    if (!form.targetAmount || Number(form.targetAmount) < 1)
      e.targetAmount = "Target must be at least ₹1";
    const unchanged = editingData?.deadline && form.deadline === toInputDate(editingData.deadline);
    if (form.deadline && form.deadline < toInputDate() && !unchanged) e.deadline = "Target date can't be in the past";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        icon: form.icon,
        targetAmount: Number(form.targetAmount),
      };
      if (form.deadline) payload.deadline = form.deadline;
      await onSave(payload);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate>
      <div className="flex items-center justify-between gap-2 mb-2">
        <p className="field-label !mb-0">Pick an icon</p>
        {activeIconLabel && (
          <span className="text-xs font-medium text-purple-600 dark:text-purple-400">
            {activeIconLabel}
          </span>
        )}
      </div>
      <div className="flex flex-wrap gap-2 mb-5">
        {ICONS.map(({ emoji, label }) => (
          <button
            type="button"
            key={emoji}
            onClick={() => set("icon", emoji)}
            onMouseEnter={() => setHoveredLabel(label)}
            onMouseLeave={() => setHoveredLabel("")}
            onFocus={() => setHoveredLabel(label)}
            onBlur={() => setHoveredLabel("")}
            title={label}
            aria-label={label}
            aria-pressed={form.icon === emoji}
            className={`group relative w-11 h-11 text-xl rounded-xl border transition-all cursor-pointer ${
              form.icon === emoji
                ? "border-purple-500 bg-purple-50 dark:bg-purple-900/30 scale-110 shadow-md"
                : "border-gray-200 dark:border-gray-600 hover:border-purple-300"
            }`}
          >
            <EmojiIcon emoji={emoji} className="mx-auto" />
            <span
              role="tooltip"
              className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 mt-2 z-30 whitespace-nowrap rounded-lg bg-gray-900 dark:bg-gray-950 text-white text-[11px] font-medium px-2.5 py-1 shadow-lg border border-white/10 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-150"
            >
              {label}
            </span>
          </button>
        ))}
      </div>

      <label className="field-label" htmlFor="g-title">
        Goal name
      </label>
      <input
        id="g-title"
        className="input-box"
        placeholder="e.g. Emergency fund"
        maxLength={80}
        value={form.title}
        onChange={(e) => set("title", e.target.value)}
      />
      {errors.title && <p className="field-error">{errors.title}</p>}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
        <div>
          <label className="field-label" htmlFor="g-target">
            Target amount (₹)
          </label>
          <input
            id="g-target"
            type="number"
            min="1"
            step="any"
            onWheel={(e) => e.target.blur()}
            className="input-box"
            placeholder="100000"
            value={form.targetAmount}
            onChange={(e) => set("targetAmount", e.target.value)}
          />
          {errors.targetAmount && (
            <p className="field-error">{errors.targetAmount}</p>
          )}
        </div>
        <ModernDatePicker
          label={<>Target date <span className="font-normal text-gray-400">(optional)</span></>}
          value={form.deadline}
          onChange={(e) => set("deadline", e.target.value)}
          error={errors.deadline}
        />
      </div>

      <div className="flex justify-end gap-3 mt-2">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="btn-primary !w-auto !my-0"
        >
          {saving ? "Saving..." : editingData ? "Update goal" : "Create goal"}
        </button>
      </div>
    </form>
  );
};

export default GoalForm;
