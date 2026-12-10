import ThemeToggle from "../ui/ThemeToggle";
import AuthBranding from "../layouts/AuthBranding";

// Shared frame for every auth page: branding panel (desktop), brand header (mobile), theme toggle, heading and footer slot.
const AuthLayout = ({ title, subtitle, children, footer }) => {
  return (
    <div className="min-h-screen flex">
      <AuthBranding />
      <main className="relative w-full lg:w-1/2 flex items-center justify-center px-5 py-8 sm:p-10">
        <div className="absolute top-4 right-4 sm:top-6 sm:right-6">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-md animate-fade-up">
          {/* brand header: the branding panel is hidden below lg */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-8">
            <img src="/favicon.svg" alt="" width="36" height="36" className="h-9 w-9 rounded-xl" />
            <span className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Money<span className="text-gradient">Mint</span>
            </span>
          </div>

          <div className="card !p-6 sm:!p-8 space-y-6 shadow-xl shadow-purple-900/5 dark:shadow-black/30">
            <div className="text-center">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">{title}</h1>
              {subtitle && <p className="mt-2 text-sm sm:text-base text-gray-500 dark:text-gray-400">{subtitle}</p>}
            </div>

            {children}

            {footer && <p className="text-center text-sm text-gray-500 dark:text-gray-400">{footer}</p>}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuthLayout;
