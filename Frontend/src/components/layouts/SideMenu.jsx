import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { SIDE_MENU_DATA, SIDE_MENU_GROUPS } from "../../utils/data";
import { UserContext } from "../../context/UserContextDefinition";
import CharAvatar from "../Cards/CharAvatar";
import { LuLogOut, LuX } from "react-icons/lu";
import { version } from "../../../package.json";

// Grouped navigation. Fixed under the top bar on desktop; fills the slide-in drawer on mobile.
const SideMenu = ({ activeMenu, onClose, drawer = false }) => {
  const { user, clearUser } = useContext(UserContext);
  const navigate = useNavigate();

  const logout = () => {
    // clearUser removes only the session; wiping all of localStorage would also forget the theme
    clearUser();
    navigate("/login");
  };

  const handleClick = (path) => {
    if (path === "/logout") {
      logout();
      return;
    }

    onClose?.();
    navigate(path);
  };

  const items = SIDE_MENU_DATA.filter((item) => item.path !== "/logout");

  return (
    <nav
      aria-label="Main"
      className={`flex flex-col border-r border-gray-200/70 dark:border-gray-800 ${
        drawer
          ? "w-full h-full bg-white dark:bg-gray-900 pt-5"
          : "fixed top-(--nav-h) left-0 z-40 w-(--sidebar-w) h-[calc(100dvh-var(--nav-h))] bg-white/70 dark:bg-gray-900/60 backdrop-blur-xl pt-4"
      }`}
    >
      {drawer && (
        <div className="px-5 pb-4 flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" width="32" height="32" className="h-8 w-8 rounded-lg" />
          <span className="text-lg font-extrabold tracking-tight text-gray-900 dark:text-white">
            Money<span className="text-gradient">Mint</span>
          </span>
          <button type="button" className="icon-btn ml-auto -mr-2" onClick={onClose} aria-label="Close menu">
            <LuX className="text-xl" />
          </button>
        </div>
      )}

      <div className="flex-1 px-3 overflow-y-auto no-scrollbar space-y-5 pb-4">
        {SIDE_MENU_GROUPS.filter((group) => group !== "Account").map((group) => (
          <div key={group}>
            <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-gray-400 dark:text-gray-500">
              {group}
            </p>
            <div className="space-y-0.5">
              {items
                .filter((item) => item.group === group)
                .map((item) => {
                  const isActive = activeMenu === item.label;
                  const Icon = item.icon;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="nav-item group"
                      onClick={() => handleClick(item.path)}
                      aria-current={isActive ? "page" : undefined}
                    >
                      <Icon
                        className={`text-[1.15rem] shrink-0 transition-colors ${
                          isActive ? "text-purple-600 dark:text-purple-300" : "text-gray-400 group-hover:text-purple-500"
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      {/* Account footer: profile shortcut, settings and logout */}
      <div className="p-3 border-t border-gray-200/70 dark:border-gray-800">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleClick("/settings")}
            aria-current={activeMenu === "Settings" ? "page" : undefined}
            className="nav-item !gap-3 flex-1 min-w-0 !py-2"
          >
            {user?.profileImageUrl ? (
              <img src={user.profileImageUrl} alt="" width="36" height="36" className="w-9 h-9 rounded-full object-cover shrink-0" />
            ) : (
              <CharAvatar fullName={user?.fullName || "User"} width="w-9" height="h-9" style="text-sm" />
            )}
            <span className="min-w-0 text-left">
              <span className="block text-sm font-semibold text-gray-900 dark:text-white truncate">{user?.fullName || "User"}</span>
              <span className="block text-xs text-gray-500 dark:text-gray-400 truncate font-normal">{user?.email}</span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => handleClick("/logout")}
            className="icon-btn icon-btn-danger !p-2.5 shrink-0"
            aria-label="Log out"
            title="Log out"
          >
            <LuLogOut className="text-lg" />
          </button>
        </div>
        <p className="mt-1 text-center text-[11px] text-gray-400 dark:text-gray-600">v{version}</p>
      </div>
    </nav>
  );
};

export default SideMenu;
