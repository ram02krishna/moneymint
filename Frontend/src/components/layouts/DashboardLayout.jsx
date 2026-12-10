import { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/UserContextDefinition";
import Navbar from "./Navbar";
import SideMenu from "./SideMenu";
import BottomNav from "./BottomNav";

// Frame for every signed-in page: top bar, side menu (desktop), bottom tab bar + drawer (mobile)
// and the animated content area.
const DashboardLayout = ({ children, activeMenu }) => {
  const { user } = useContext(UserContext);
  const [drawerOpen, setDrawerOpen] = useState(false);

  // while the mobile drawer is open: no background scroll, and Escape closes it
  useEffect(() => {
    if (!drawerOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    document.body.classList.add("overflow-hidden");
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.classList.remove("overflow-hidden");
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  return (
    <div className="min-h-screen overflow-x-hidden w-full max-w-[100vw] relative">
      <Navbar drawerOpen={drawerOpen} onToggleDrawer={() => setDrawerOpen((open) => !open)} />

      {user && (
        <>
          <aside className="hidden lg:block">
            <SideMenu activeMenu={activeMenu} />
          </aside>

          {drawerOpen && (
            <div className="lg:hidden">
              <div
                className="fixed inset-0 z-[55] bg-gray-900/50 backdrop-blur-[2px] animate-fade-in"
                onClick={() => setDrawerOpen(false)}
                aria-hidden="true"
              />
              <div className="fixed top-0 left-0 bottom-0 z-[60] w-[17.5rem] max-w-[85vw] animate-slide-left shadow-2xl">
                <SideMenu activeMenu={activeMenu} onClose={() => setDrawerOpen(false)} drawer />
              </div>
            </div>
          )}

          <main key={activeMenu} className="app-main page-enter min-w-0 px-4 md:px-6 lg:px-8 box-border min-h-screen">
            {children}
          </main>

          <BottomNav activeMenu={activeMenu} onOpenMenu={() => setDrawerOpen(true)} />
        </>
      )}
    </div>
  );
};

export default DashboardLayout;
