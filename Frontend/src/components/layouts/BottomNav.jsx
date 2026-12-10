import { useNavigate } from "react-router-dom";
import { LuMenu } from "react-icons/lu";
import { SIDE_MENU_DATA } from "../../utils/data";

// Thumb-friendly tab bar for phones and tablets; "More" opens the full menu drawer.
const BottomNav = ({ activeMenu, onOpenMenu }) => {
  const navigate = useNavigate();
  const tabs = SIDE_MENU_DATA.filter((item) => item.primary);
  const activeInTabs = tabs.some((item) => item.label === activeMenu);

  const tabClass = (active) =>
    `relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium cursor-pointer transition-colors ${
      active ? "text-purple-600 dark:text-purple-300" : "text-gray-500 dark:text-gray-400"
    }`;

  return (
    <nav
      aria-label="Primary"
      className="glass lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-gray-200/70 dark:border-white/8 pb-safe"
    >
      <div className="flex items-stretch h-(--bottom-nav-h) max-w-xl mx-auto px-1">
        {tabs.map((item) => {
          const active = activeMenu === item.label;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={tabClass(active)}
              onClick={() => navigate(item.path)}
              aria-current={active ? "page" : undefined}
            >
              {active && <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-linear-to-r from-purple-500 to-teal-400" />}
              <Icon className="text-[1.3rem]" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          className={tabClass(!activeInTabs)}
          onClick={onOpenMenu}
          aria-label="Open full menu"
        >
          {!activeInTabs && <span className="absolute top-0 h-0.5 w-8 rounded-b-full bg-linear-to-r from-purple-500 to-teal-400" />}
          <LuMenu className="text-[1.3rem]" />
          <span>More</span>
        </button>
      </div>
    </nav>
  );
};

export default BottomNav;
