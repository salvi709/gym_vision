import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Users,
  Video,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface SidebarProps {
  connectedCamerasCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  dark?: boolean;
}

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/live-cameras', label: 'Live Cameras', icon: Video, end: false },
  { to: '/members', label: 'Members', icon: Users, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
];

export function Sidebar({
  connectedCamerasCount,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  dark = false,
}: SidebarProps) {
  const renderSidebar = (isMobileDrawer = false) => {
    const compact = collapsed && !isMobileDrawer;

    return (
      <aside
        className={`${
          compact ? 'w-[76px]' : 'w-[244px]'
        } shrink-0 h-full min-h-screen flex flex-col justify-between p-4 border-r transition-all duration-150 ${
          dark
            ? 'bg-dark-surface border-dark-outline text-dark-on-surface'
            : 'bg-light-surface border-light-outline text-light-on-surface'
        }`}
      >
        <div className="flex flex-col gap-7">
          <div className={`flex items-center ${compact ? 'justify-center' : 'justify-between'} gap-2`}>
            {compact ? (
              <div
                className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                  dark
                    ? 'bg-dark-surface-elevated text-dark-on-surface border border-dark-outline-strong'
                    : 'bg-light-primary text-light-on-primary'
                }`}
                title="Moko GymVision"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M2 12C4.8 7.2 8.2 5 12 5C15.8 5 19.2 7.2 22 12C19.2 16.8 15.8 19 12 19C8.2 19 4.8 16.8 2 12Z"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                  />
                  <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
                  <circle cx="12" cy="12" r="1" fill="currentColor" />
                </svg>
              </div>
            ) : (
              <BrandLogo dark={dark} />
            )}

            {isMobileDrawer && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  dark
                    ? 'text-dark-on-surface-muted hover:bg-dark-surface-elevated'
                    : 'text-light-on-surface-muted hover:bg-light-surface-subtle'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isLive = item.to === '/live-cameras';

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={isMobileDrawer ? onCloseMobile : undefined}
                  title={compact ? item.label : undefined}
                  className={({ isActive }) =>
                    `relative w-full flex items-center ${
                      compact ? 'justify-center px-2' : 'justify-between px-3.5'
                    } py-3 rounded-lg transition-all duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-40 ${
                      isActive
                        ? dark
                          ? 'bg-dark-surface-elevated text-dark-on-surface border border-dark-outline-strong shadow-xs'
                          : 'bg-light-primary text-light-on-primary shadow-xs'
                        : dark
                          ? 'text-dark-on-surface-muted hover:bg-dark-surface-elevated/70 hover:text-dark-on-surface border border-transparent'
                          : 'text-light-on-surface-subtle hover:bg-light-surface-subtle hover:text-light-on-surface'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3 min-w-0">
                        <Icon
                          className="w-[19px] h-[19px] shrink-0"
                          strokeWidth={isActive ? 2.2 : 1.8}
                        />
                        {!compact && (
                          <span className="text-[14px] font-semibold leading-[20px] truncate">
                            {item.label}
                          </span>
                        )}
                      </span>

                      {!compact && isLive && connectedCamerasCount > 0 && (
                        <span
                          className="w-2 h-2 rounded-full bg-status-green shrink-0"
                          title={`${connectedCamerasCount} simulated feeds active`}
                        />
                      )}
                      {compact && isLive && connectedCamerasCount > 0 && (
                        <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-status-green" />
                      )}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-col gap-3">
          {!compact && (
            <div
              className={`p-3.5 rounded-lg border flex flex-col gap-1 ${
                dark
                  ? 'bg-dark-background border-dark-outline text-dark-on-surface-muted'
                  : 'bg-light-surface-subtle border-light-outline text-light-on-surface-muted'
              }`}
            >
              <span
                className={`text-[12px] font-semibold ${
                  dark ? 'text-dark-on-surface' : 'text-light-on-surface'
                }`}
              >
                Simulated Prototype
              </span>
              <p className="text-[12px] leading-[17px]">
                Demo camera feeds &amp; fictional member data only.
              </p>
            </div>
          )}

          {!isMobileDrawer && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={compact ? 'Expand sidebar' : 'Collapse sidebar'}
              className={`w-full flex items-center ${
                compact ? 'justify-center px-2' : 'justify-start px-3.5'
              } gap-2 py-2 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                dark
                  ? 'text-dark-on-surface-muted hover:bg-dark-surface-elevated hover:text-dark-on-surface'
                  : 'text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface'
              }`}
            >
              {compact ? (
                <PanelLeftOpen className="w-4 h-4" />
              ) : (
                <>
                  <PanelLeftClose className="w-4 h-4" />
                  <span>Collapse</span>
                </>
              )}
            </button>
          )}
        </div>
      </aside>
    );
  };

  return (
    <>
      <div className="hidden lg:block shrink-0 sticky top-0 h-screen">{renderSidebar(false)}</div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/55 transition-opacity"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{renderSidebar(true)}</div>
        </div>
      )}
    </>
  );
}
