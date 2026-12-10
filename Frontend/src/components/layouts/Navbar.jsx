import { useContext } from "react";
import { LuMenu, LuX } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import CharAvatar from "../Cards/CharAvatar";
import ThemeToggle from "../ui/ThemeToggle";
import { UserContext } from "../../context/UserContextDefinition";

// Frosted top bar: brand on the left, theme switch + profile on the right.
const Navbar = ({ drawerOpen = false, onToggleDrawer }) => {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();

  return (
    <header className="glass fixed top-0 left-0 w-full z-50 h-(--nav-h) border-b border-gray-200/70 dark:border-white/8 flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="icon-btn lg:hidden !text-gray-600 dark:!text-gray-300 -ml-1"
          onClick={onToggleDrawer}
          aria-label={drawerOpen ? "Close menu" : "Open menu"}
          aria-expanded={drawerOpen}
        >
          {drawerOpen ? <LuX className="text-2xl" /> : <LuMenu className="text-2xl" />}
        </button>
        <button
          type="button"
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2.5 cursor-pointer"
          aria-label="Go to dashboard"
        >
          <img src="/favicon.svg" alt="" width="32" height="32" className="h-8 w-8 rounded-lg object-contain" />
          <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Money<span className="text-gradient">Mint</span>
          </span>
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <ThemeToggle />

        {user && (
          <button
            type="button"
            onClick={() => navigate("/settings")}
            className="flex items-center gap-2.5 p-1 sm:pr-3 rounded-full border border-gray-200 dark:border-white/10 bg-white/60 dark:bg-white/5 hover:border-purple-300 dark:hover:border-purple-400/50 transition-colors cursor-pointer"
            aria-label="Open settings"
          >
            {user.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="" width="32" height="32" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <CharAvatar fullName={user.fullName || "User"} width="w-8" height="h-8" style="text-xs" />
            )}
            <span className="hidden sm:block text-sm font-semibold text-gray-800 dark:text-gray-100 max-w-[120px] truncate">
              {user.fullName?.split(" ")[0]}
            </span>
          </button>
        )}
      </div>
    </header>
  );
};

export default Navbar;
