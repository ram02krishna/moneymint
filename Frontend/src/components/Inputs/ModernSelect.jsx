import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import ReactDOM from "react-dom";
import { LuCheck, LuChevronDown } from "react-icons/lu";
import { motion, AnimatePresence } from "framer-motion";

const normalizeOption = (opt) =>
  typeof opt === "object" && opt !== null
    ? {
        value: String(opt.value ?? ""),
        label: String(opt.label ?? opt.value ?? ""),
        description: opt.description ? String(opt.description) : "",
      }
    : { value: String(opt), label: String(opt), description: "" };

const computeMenuCoords = (triggerEl, maxHeight = 256, minWidth = 0, itemCount = 6) => {
  if (!triggerEl) {
    return { top: 0, bottom: null, left: 0, width: 220, maxHeight, openAbove: false };
  }
  const rect = triggerEl.getBoundingClientRect();
  const margin = 6;
  const edgePad = 12;
  const width = Math.min(Math.max(rect.width, minWidth), window.innerWidth - edgePad * 2);
  const spaceBelow = Math.max(0, window.innerHeight - rect.bottom - margin - edgePad);
  const spaceAbove = Math.max(0, rect.top - margin - edgePad);

  const estimatedHeight = Math.min(maxHeight, Math.max(itemCount, 1) * 40 + 16, 180);
  const openAbove = spaceBelow < estimatedHeight && spaceAbove > spaceBelow;
  const availableHeight = Math.max(96, Math.min(maxHeight, openAbove ? spaceAbove : spaceBelow));

  let left = rect.left;
  if (left + width > window.innerWidth - edgePad) {
    left = rect.right - width;
  }
  left = Math.max(edgePad, Math.min(left, window.innerWidth - width - edgePad));

  return {
    top: openAbove ? null : Math.round(rect.bottom + margin),
    bottom: openAbove ? Math.round(window.innerHeight - rect.top + margin) : null,
    left: Math.round(left),
    width: Math.round(width),
    maxHeight: Math.round(availableHeight),
    openAbove,
  };
};

/**
 * Portaled, theme-aware dropdown / combobox matching ModernDatePicker.
 * Supports standard select options and editable custom-value suggestions (`allowCustom`).
 */
const ModernSelect = ({
  id,
  value = "",
  onChange,
  options = [],
  placeholder = "Select an option",
  allowCustom = false,
  disabled = false,
  error = "",
  ariaLabel,
  className = "",
  triggerClassName = "",
  minMenuWidth = 0,
  maxMenuHeight = 256,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isFiltering, setIsFiltering] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [coords, setCoords] = useState({
    top: 0,
    bottom: null,
    left: 0,
    width: 220,
    maxHeight: maxMenuHeight,
    openAbove: false,
  });

  const triggerRef = useRef(null);
  const inputRef = useRef(null);
  const popupRef = useRef(null);
  const listRef = useRef(null);

  const normalizedOptions = useMemo(() => options.map(normalizeOption), [options]);
  const stringValue = String(value ?? "");

  const selectedOption = useMemo(
    () => normalizedOptions.find((opt) => opt.value === stringValue) || null,
    [normalizedOptions, stringValue],
  );

  const visibleOptions = useMemo(() => {
    if (!allowCustom || !isFiltering) return normalizedOptions;
    const query = stringValue.trim().toLowerCase();
    if (!query) return normalizedOptions;
    const matches = normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(query),
    );
    return matches.length > 0 ? matches : normalizedOptions;
  }, [allowCustom, isFiltering, normalizedOptions, stringValue]);

  const updateCoords = useCallback(() => {
    if (!triggerRef.current) return;
    setCoords(computeMenuCoords(triggerRef.current, maxMenuHeight, minMenuWidth, visibleOptions.length));
  }, [maxMenuHeight, minMenuWidth, visibleOptions.length]);

  const openMenu = useCallback(
    (filterMode = false) => {
      if (disabled) return;
      if (triggerRef.current) {
        setCoords(computeMenuCoords(triggerRef.current, maxMenuHeight, minMenuWidth, visibleOptions.length));
      }
      setIsFiltering(filterMode);
      const selectedIdx = normalizedOptions.findIndex((o) => o.value === stringValue);
      setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
      setIsOpen(true);
    },
    [disabled, maxMenuHeight, minMenuWidth, normalizedOptions, stringValue, visibleOptions.length],
  );

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setIsFiltering(false);
  }, []);

  const selectOption = useCallback(
    (opt) => {
      onChange?.(opt.value);
      closeMenu();
    },
    [onChange, closeMenu],
  );

  // Close on outside click, reposition on scroll/resize, capture Escape before outer Modals
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleOutside = (e) => {
      if (
        triggerRef.current?.contains(e.target) ||
        popupRef.current?.contains(e.target)
      ) {
        return;
      }
      closeMenu();
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        closeMenu();
      } else if (e.key === "Tab") {
        closeMenu();
      }
    };

    window.addEventListener("scroll", updateCoords, true);
    window.addEventListener("resize", updateCoords);
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.removeEventListener("scroll", updateCoords, true);
      window.removeEventListener("resize", updateCoords);
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [isOpen, updateCoords, closeMenu]);

  // Keep selected or highlighted option scrolled into view when opening
  useEffect(() => {
    if (!isOpen || highlightedIndex < 0 || !listRef.current) return;
    const item = listRef.current.children[highlightedIndex];
    item?.scrollIntoView?.({ block: "nearest" });
  }, [isOpen, highlightedIndex]);

  const handleTriggerKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) {
        openMenu(false);
      } else {
        setHighlightedIndex((prev) =>
          visibleOptions.length ? (prev + 1) % visibleOptions.length : -1,
        );
      }
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) {
        openMenu(false);
      } else {
        setHighlightedIndex((prev) =>
          visibleOptions.length
            ? (prev - 1 + visibleOptions.length) % visibleOptions.length
            : -1,
        );
      }
    } else if (e.key === "Enter" && isOpen) {
      if (highlightedIndex >= 0 && visibleOptions[highlightedIndex]) {
        e.preventDefault();
        selectOption(visibleOptions[highlightedIndex]);
      }
    }
  };

  const baseTriggerClasses = `input-box items-center ${
    isOpen ? "!border-purple-500 ring-4 ring-purple-500/15" : ""
  } ${error ? "!border-red-400" : ""} ${
    disabled ? "opacity-60 cursor-not-allowed" : "cursor-pointer"
  } ${triggerClassName}`;

  return (
    <div className={className}>
      <div className="relative" ref={triggerRef}>
        {allowCustom ? (
          <div
            className={`${baseTriggerClasses} !gap-2 pr-2.5`}
            onClick={() => {
              inputRef.current?.focus();
              if (!isOpen) openMenu(false);
            }}
          >
            <input
              ref={inputRef}
              id={id}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-label={ariaLabel}
              disabled={disabled}
              placeholder={placeholder}
              value={stringValue}
              onChange={(e) => {
                onChange?.(e.target.value);
                if (!isOpen) openMenu(true);
                else setIsFiltering(true);
                setHighlightedIndex(0);
              }}
              onKeyDown={handleTriggerKeyDown}
              className="w-full min-w-0 bg-transparent outline-none text-inherit placeholder:text-gray-400 dark:placeholder:text-gray-500"
            />
            <button
              type="button"
              tabIndex={-1}
              disabled={disabled}
              aria-label="Toggle options"
              onClick={(e) => {
                e.stopPropagation();
                if (isOpen) closeMenu();
                else {
                  inputRef.current?.focus();
                  openMenu(false);
                }
              }}
              className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
            >
              <LuChevronDown
                className={`text-base transition-transform duration-200 ${
                  isOpen ? "rotate-180 text-purple-500" : ""
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        ) : (
          <button
            id={id}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-label={ariaLabel}
            onClick={() => (isOpen ? closeMenu() : openMenu(false))}
            onKeyDown={handleTriggerKeyDown}
            className={`${baseTriggerClasses} text-left`}
          >
            <span
              className={`truncate ${
                selectedOption
                  ? "text-gray-900 dark:text-gray-100"
                  : "text-gray-400 dark:text-gray-500"
              }`}
            >
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <LuChevronDown
              className={`text-base text-gray-400 shrink-0 transition-transform duration-200 ${
                isOpen ? "rotate-180 text-purple-500" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        )}
      </div>
      {error && <p className="field-error">{error}</p>}

      {typeof document !== "undefined" &&
        ReactDOM.createPortal(
          <AnimatePresence>
            {isOpen && (
              <motion.div
                ref={popupRef}
                data-modern-select-popup="true"
                role="listbox"
                style={{
                  position: "fixed",
                  ...(coords.openAbove ? { bottom: `${coords.bottom}px` } : { top: `${coords.top}px` }),
                  left: `${coords.left}px`,
                  width: `${coords.width}px`,
                  zIndex: 99999,
                }}
                initial={{ opacity: 0, scale: 0.97, y: coords.openAbove ? 4 : -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, y: coords.openAbove ? 4 : -4 }}
                transition={{ duration: 0.14 }}
                className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-gray-200 dark:border-white/10 rounded-2xl shadow-2xl p-1.5 overflow-hidden"
              >
                <div
                  ref={listRef}
                  style={{ maxHeight: `${coords.maxHeight - 12}px` }}
                  className="overflow-y-auto custom-scrollbar space-y-0.5"
                >
                  {visibleOptions.map((opt, idx) => {
                    const isSelected = allowCustom
                      ? opt.value.toLowerCase() === stringValue.trim().toLowerCase()
                      : opt.value === stringValue;
                    const isHighlighted = idx === highlightedIndex;
                    return (
                      <button
                        key={`${opt.value}-${idx}`}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onMouseEnter={() => setHighlightedIndex(idx)}
                        onClick={() => selectOption(opt)}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-purple-50 dark:bg-purple-500/20 text-purple-700 dark:text-purple-300 font-semibold"
                            : isHighlighted
                              ? "bg-gray-100 dark:bg-white/10 text-gray-900 dark:text-white"
                              : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10"
                        }`}
                      >
                        <span className="truncate">{opt.label}</span>
                        {isSelected && (
                          <LuCheck
                            className="text-purple-600 dark:text-purple-400 shrink-0 text-sm"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
};

export default ModernSelect;
