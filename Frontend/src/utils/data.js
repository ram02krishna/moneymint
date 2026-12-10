import {
  LuLayoutDashboard,
  LuCircleArrowDown,
  LuCircleArrowUp,
  LuLogOut,
  LuSettings,
  LuArrowRightLeft,
  LuChartColumn,
  LuChartPie,
  LuTarget,
  LuUsers,
} from "react-icons/lu";

// Sidebar entries, grouped for scanning. `primary` entries also appear in the mobile bottom bar.
export const SIDE_MENU_GROUPS = ["Overview", "Money", "Account"];

export let SIDE_MENU_DATA = [
  { id: "01", label: "Dashboard", icon: LuLayoutDashboard, path: "/dashboard", group: "Overview", primary: true },
  { id: "04", label: "Transactions", icon: LuArrowRightLeft, path: "/recent-transactions", group: "Overview" },
  { id: "05", label: "Monthly Analytics", icon: LuChartColumn, path: "/monthly-analytics", group: "Overview" },
  { id: "02", label: "Income", icon: LuCircleArrowDown, path: "/income", group: "Money", primary: true },
  { id: "03", label: "Expense", icon: LuCircleArrowUp, path: "/expense", group: "Money", primary: true },
  { id: "06", label: "Budgets", icon: LuChartPie, path: "/budgets", group: "Money", primary: true },
  { id: "08", label: "Goals", icon: LuTarget, path: "/goals", group: "Money" },
  { id: "09", label: "Split Expenses", icon: LuUsers, path: "/split-expenses", group: "Money" },
  { id: "10", label: "Settings", icon: LuSettings, path: "/settings", group: "Account" },
  { id: "11", label: "Logout", icon: LuLogOut, path: "/logout", group: "Account" },
];
