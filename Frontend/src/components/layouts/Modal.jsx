import { LuX } from "react-icons/lu";
import { useEffect, useId, useRef } from "react";
import ReactDOM from "react-dom";
import { AnimatePresence, motion } from "framer-motion";

// Accessible dialog: closes on Escape / backdrop click, locks page scroll while open,
// bounded to viewport height with pinned header and smooth internal scrolling.
const Modal = ({
  children,
  isOpen,
  onClose,
  title,
  maxWidth = "max-w-2xl",
}) => {
  const titleId = useId();
  const dialogRef = useRef(null);
  // callers usually pass an inline function; a ref keeps the effect from re-running on every render
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    if (!isOpen) return undefined;

    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") onCloseRef.current?.();
    };
    document.addEventListener("keydown", onKeyDown);

    // move focus into the dialog (first field if there is one) and give it back on close
    const frame = requestAnimationFrame(() => {
      const target = dialogRef.current?.querySelector("input:not([type=hidden]), select, textarea") || dialogRef.current;
      target?.focus({ preventScroll: true });
    });

    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, [isOpen]);

  return ReactDOM.createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-[100] flex justify-center items-end sm:items-center overflow-y-auto overflow-x-hidden p-0 sm:p-4 md:p-6 bg-gray-950/60 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose?.();
          }}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className={`relative w-full ${maxWidth} sm:my-auto outline-none`}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
          >
            <div className="relative bg-white dark:bg-gray-800 rounded-t-3xl sm:rounded-3xl shadow-[0_24px_70px_-20px_rgba(0,0,0,0.5)] border border-gray-200/70 dark:border-white/10 flex flex-col max-h-[92dvh] sm:max-h-[calc(100dvh-3.5rem)] overflow-hidden">
              <div className="sm:hidden mx-auto mt-2.5 h-1 w-10 rounded-full bg-gray-300 dark:bg-white/20 shrink-0" aria-hidden="true" />
              <div className="flex items-center justify-between px-5 sm:px-6 md:px-8 py-3.5 sm:py-5 border-b border-gray-100 dark:border-white/8 shrink-0">
                <h3 id={titleId} className="text-lg sm:text-xl font-bold tracking-tight text-gray-900 dark:text-white truncate pr-2">
                  {title}
                </h3>
                <button
                  type="button"
                  className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full w-9 h-9 inline-flex shrink-0 justify-center items-center transition-colors cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-500/30"
                  onClick={onClose}
                  aria-label="Close dialog"
                >
                  <LuX className="text-lg" aria-hidden="true" />
                </button>
              </div>
              <div className="p-5 sm:p-6 md:p-8 pb-[max(1.25rem,env(safe-area-inset-bottom))] overflow-y-auto flex-1 custom-scrollbar">
                {children}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
};

export default Modal;
