const SIZES = {
  small: "w-4 h-4 border-2",
  medium: "w-8 h-8 border-[3px]",
  large: "w-12 h-12 border-4",
};

const LoadingSpinner = ({ fullScreen = false, text = "Loading...", size = "medium" }) => {
  const spinner = (
    <div className="flex flex-col items-center justify-center" role="status" aria-live="polite">
      <div
        className={`${SIZES[size] || SIZES.medium} animate-spin rounded-full border-purple-200/70 dark:border-white/10 border-t-purple-600 dark:border-t-purple-400`}
      />
      {text && <p className="mt-3 text-gray-600 dark:text-gray-300 text-sm font-medium">{text}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-sm flex items-center justify-center z-[300]">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
