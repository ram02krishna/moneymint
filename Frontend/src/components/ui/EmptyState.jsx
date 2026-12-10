const EmptyState = ({ icon, title, message, action, className = "" }) => (
  <div className={`card flex flex-col items-center text-center py-14 px-6 border-dashed dark:border-gray-700/60 ${className}`}>
    <div className="relative mb-5">
      <div className="absolute inset-0 -m-3 rounded-full bg-purple-500/10 blur-xl" aria-hidden="true" />
      <div className="relative w-16 h-16 rounded-2xl bg-purple-50 dark:bg-purple-400/10 ring-1 ring-inset ring-purple-200/70 dark:ring-purple-400/20 text-purple-600 dark:text-purple-300 flex items-center justify-center text-3xl">
        {icon}
      </div>
    </div>
    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1.5 max-w-sm">{message}</p>
    {action && <div className="mt-6">{action}</div>}
  </div>
);

export default EmptyState;
