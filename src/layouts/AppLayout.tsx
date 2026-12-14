import { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useGymVision } from '../hooks/useGymVisionStore';
import { Sidebar } from '../components/Sidebar';
import { TopBar } from '../components/TopBar';
import { AlertDetailDrawer } from '../components/AlertDetailDrawer';
import { ToastContainer } from '../components/ToastContainer';

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard — Moko GymVision',
  '/live-cameras': 'Live Cameras — Moko GymVision',
  '/members': 'Members — Moko GymVision',
  '/settings': 'Settings — Moko GymVision',
};

export function AppLayout() {
  const location = useLocation();
  const { kpis, toasts, dismissToast } = useGymVision();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const isDarkMonitoring = location.pathname === '/live-cameras';

  useEffect(() => {
    document.title = PAGE_TITLES[location.pathname] ?? 'Moko GymVision';
  }, [location.pathname]);

  return (
    <div
      className={`min-h-screen flex transition-colors duration-200 ${
        isDarkMonitoring
          ? 'bg-dark-background text-dark-on-background'
          : 'bg-light-background text-light-on-background'
      }`}
    >
      <Sidebar
        connectedCamerasCount={kpis.connectedCamerasCount}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        dark={isDarkMonitoring}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar onOpenMobileNav={() => setMobileNavOpen(true)} dark={isDarkMonitoring} />
        <main className="p-4 sm:p-6 flex-1">
          <Outlet />
        </main>
      </div>

      <AlertDetailDrawer />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
