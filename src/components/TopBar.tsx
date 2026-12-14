import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  ChevronDown,
  Menu,
  RotateCcw,
  Search,
  Settings,
  User,
  Users,
  Video,
} from 'lucide-react';
import { useGymVision } from '../hooks/useGymVisionStore';
import { Avatar } from './Avatar';
import { ConfirmModal } from './ConfirmModal';

interface TopBarProps {
  onOpenMobileNav: () => void;
  dark?: boolean;
}

const ROUTE_META: Record<string, { title: string; subtitle: string }> = {
  '/': { title: 'Dashboard', subtitle: 'Gym status, alerts & recent activity' },
  '/live-cameras': { title: 'Live Cameras', subtitle: 'Simulated AI monitoring console' },
  '/members': { title: 'Members', subtitle: 'Member database & renewals' },
  '/settings': { title: 'Settings', subtitle: 'System, camera & access preferences' },
};

export function TopBar({ onOpenMobileNav, dark = false }: TopBarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    members,
    cameras,
    alerts,
    settings,
    kpis,
    openAlertDetails,
    markAllAlertsRead,
    setSelectedCameraId,
    setSelectedMemberId,
    resetDemoData,
  } = useGymVision();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  const meta = ROUTE_META[location.pathname] ?? ROUTE_META['/'];
  const manager = settings.managerProfile;

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchRef.current && !searchRef.current.contains(target)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(target)) setProfileOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedMembers = members
      .filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.memberId.toLowerCase().includes(q) ||
          m.phone.toLowerCase().includes(q)
      )
      .slice(0, 4);
    const matchedCameras = cameras
      .filter((c) => c.name.toLowerCase().includes(q) || c.location.toLowerCase().includes(q))
      .slice(0, 3);

    return {
      members: matchedMembers,
      cameras: matchedCameras,
      total: matchedMembers.length + matchedCameras.length,
    };
  }, [searchQuery, members, cameras]);

  return (
    <>
      <header
        className={`sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 border-b ${
          dark
            ? 'bg-dark-surface border-dark-outline text-dark-on-surface'
            : 'bg-light-surface border-light-outline text-light-on-surface'
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className={`lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer shrink-0 ${
              dark
                ? 'border-dark-outline text-dark-on-surface hover:bg-dark-surface-elevated'
                : 'border-light-outline text-light-on-surface hover:bg-light-surface-subtle'
            }`}
          >
            <Menu className="w-4 h-4" />
          </button>

          <div className="flex flex-col min-w-0">
            <h1 className="text-[19px] sm:text-[21px] font-bold leading-tight tracking-[-0.25px] truncate">
              {meta.title}
            </h1>
            <p
              className={`hidden sm:block text-[12px] leading-tight truncate ${
                dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
              }`}
            >
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          {/* Quick Search */}
          <div ref={searchRef} className="relative hidden md:block w-60 lg:w-72">
            <label className="relative flex items-center w-full">
              <span className="sr-only">Search members or cameras</span>
              <Search
                aria-hidden="true"
                className={`w-4 h-4 absolute left-3 pointer-events-none ${
                  dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                }`}
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchFocused(true);
                }}
                placeholder="Search members, phone, cameras..."
                className={`w-full pl-9 pr-3 py-2 rounded-lg border text-[13px] leading-[18px] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-40 transition-colors ${
                  dark
                    ? 'bg-dark-background border-dark-outline text-dark-on-surface placeholder:text-dark-on-surface-muted focus:border-dark-outline-strong'
                    : 'bg-light-surface-subtle border-light-outline text-light-on-surface placeholder:text-light-on-surface-muted focus:bg-light-surface focus:border-light-primary'
                }`}
              />
            </label>

            {searchFocused && searchResults && (
              <div
                className={`absolute right-0 mt-2 w-80 rounded-xl border shadow-lg overflow-hidden z-40 ${
                  dark
                    ? 'bg-dark-surface border-dark-outline text-dark-on-surface'
                    : 'bg-light-surface border-light-outline text-light-on-surface'
                }`}
              >
                {searchResults.total === 0 ? (
                  <div
                    className={`p-4 text-[13px] text-center ${
                      dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                    }`}
                  >
                    No matches for &ldquo;{searchQuery}&rdquo;
                  </div>
                ) : (
                  <div
                    className={`max-h-72 overflow-y-auto divide-y ${
                      dark ? 'divide-dark-outline' : 'divide-light-outline'
                    }`}
                  >
                    {searchResults.members.length > 0 && (
                      <div className="p-2">
                        <div
                          className={`px-2 py-1 text-[11px] font-semibold flex items-center gap-1.5 ${
                            dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                          }`}
                        >
                          <Users className="w-3.5 h-3.5" /> Members
                        </div>
                        {searchResults.members.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setSelectedMemberId(m.id);
                              navigate('/members');
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className={`w-full px-2 py-2 rounded-lg flex items-center gap-2 text-left cursor-pointer ${
                              dark ? 'hover:bg-dark-surface-elevated' : 'hover:bg-light-surface-subtle'
                            }`}
                          >
                            <Avatar
                              src={m.avatarUrl}
                              alt={m.name}
                              initials={m.initials}
                              size="sm"
                              dark={dark}
                            />
                            <div className="min-w-0">
                              <div className="text-[13px] font-semibold truncate">{m.name}</div>
                              <div
                                className={`text-[11px] truncate font-mono ${
                                  dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                                }`}
                              >
                                {m.memberId} · {m.status}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}

                    {searchResults.cameras.length > 0 && (
                      <div className="p-2">
                        <div
                          className={`px-2 py-1 text-[11px] font-semibold flex items-center gap-1.5 ${
                            dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                          }`}
                        >
                          <Video className="w-3.5 h-3.5" /> Cameras
                        </div>
                        {searchResults.cameras.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              setSelectedCameraId(c.id);
                              navigate('/live-cameras');
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className={`w-full px-2 py-2 rounded-lg text-left cursor-pointer ${
                              dark ? 'hover:bg-dark-surface-elevated' : 'hover:bg-light-surface-subtle'
                            }`}
                          >
                            <div className="text-[13px] font-semibold">{c.name}</div>
                            <div
                              className={`text-[11px] ${
                                dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                              }`}
                            >
                              {c.location} · {c.status}
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Alerts / Notifications Popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                setProfileOpen(false);
              }}
              aria-label={`Alerts (${kpis.unreadAlertsCount} unread)`}
              className={`relative inline-flex items-center justify-center w-9 h-9 rounded-lg border transition-colors cursor-pointer ${
                dark
                  ? 'bg-dark-surface-elevated border-dark-outline text-dark-on-surface hover:bg-dark-primary'
                  : 'bg-light-surface border-light-outline text-light-on-surface hover:bg-light-surface-subtle'
              }`}
            >
              <Bell className="w-[18px] h-[18px]" strokeWidth={1.9} />
              {kpis.unreadAlertsCount > 0 && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-status-red"
                  aria-hidden="true"
                />
              )}
            </button>

            {notifOpen && (
              <div
                className={`absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border shadow-lg overflow-hidden z-40 ${
                  dark
                    ? 'bg-dark-surface border-dark-outline text-dark-on-surface'
                    : 'bg-light-surface border-light-outline text-light-on-surface'
                }`}
              >
                <div
                  className={`px-4 py-3 flex items-center justify-between border-b ${
                    dark ? 'border-dark-outline' : 'border-light-outline'
                  }`}
                >
                  <span className="text-[14px] font-semibold">
                    Alerts ({kpis.unreadAlertsCount} unread)
                  </span>
                  {kpis.unreadAlertsCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllAlertsRead}
                      className={`inline-flex items-center gap-1 text-[12px] font-semibold cursor-pointer hover:underline ${
                        dark ? 'text-primary-80' : 'text-light-primary'
                      }`}
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark read
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto">
                  {alerts.slice(0, 5).map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => {
                        openAlertDetails(alert);
                        setNotifOpen(false);
                      }}
                      className={`w-full px-4 py-3 flex items-start gap-3 text-left border-b last:border-b-0 transition-colors cursor-pointer ${
                        dark
                          ? `border-dark-outline hover:bg-dark-surface-elevated ${
                              alert.isUnread ? 'bg-dark-background/70' : ''
                            }`
                          : `border-light-outline hover:bg-light-surface-subtle ${
                              alert.isUnread ? 'bg-primary-95/40' : ''
                            }`
                      }`}
                    >
                      <Avatar
                        src={alert.avatarUrl}
                        alt={alert.memberName}
                        initials={alert.initials}
                        size="sm"
                        dark={dark}
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13px] font-semibold truncate">
                            {alert.memberName}
                          </span>
                          <span
                            className={`font-mono text-[11px] tabular-nums shrink-0 ${
                              dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                            }`}
                          >
                            {alert.detectionTime}
                          </span>
                        </div>
                        <p
                          className={`text-[12px] mt-0.5 line-clamp-1 ${
                            dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                          }`}
                        >
                          {alert.category} · {alert.cameraLocation}
                        </p>
                      </div>
                      {alert.isUnread && (
                        <span className="w-2 h-2 rounded-full bg-status-red mt-1.5 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    navigate('/live-cameras');
                    setNotifOpen(false);
                  }}
                  className={`w-full py-2.5 text-[12px] font-semibold text-center border-t transition-colors cursor-pointer ${
                    dark
                      ? 'border-dark-outline text-dark-on-surface hover:bg-dark-surface-elevated'
                      : 'border-light-outline text-light-primary hover:bg-light-surface-subtle'
                  }`}
                >
                  Open Live Cameras
                </button>
              </div>
            )}
          </div>

          {/* Manager Profile */}
          <div
            ref={profileRef}
            className={`relative pl-3 border-l ${
              dark ? 'border-dark-outline' : 'border-light-outline'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setProfileOpen((prev) => !prev);
                setNotifOpen(false);
              }}
              aria-haspopup="menu"
              aria-expanded={profileOpen}
              className={`flex items-center gap-2.5 rounded-lg p-1 pr-2 transition-colors cursor-pointer ${
                dark ? 'hover:bg-dark-surface-elevated' : 'hover:bg-light-surface-subtle'
              }`}
            >
              <Avatar src={manager.avatarUrl} alt={manager.name} initials="DC" size="md" dark={dark} />
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[13px] font-semibold leading-tight whitespace-nowrap">
                  {manager.name}
                </span>
                <span
                  className={`text-[12px] leading-tight whitespace-nowrap ${
                    dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                  }`}
                >
                  {manager.role}
                </span>
              </div>
              <ChevronDown
                className={`hidden sm:block w-3.5 h-3.5 ${
                  dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                }`}
              />
            </button>

            {profileOpen && (
              <div
                role="menu"
                className={`absolute right-0 mt-2 w-60 rounded-xl border shadow-lg overflow-hidden z-40 ${
                  dark
                    ? 'bg-dark-surface border-dark-outline text-dark-on-surface'
                    : 'bg-light-surface border-light-outline text-light-on-surface'
                }`}
              >
                <div
                  className={`px-4 py-3 border-b ${
                    dark ? 'border-dark-outline' : 'border-light-outline'
                  }`}
                >
                  <p className="text-[13px] font-semibold truncate">{manager.name}</p>
                  <p
                    className={`text-[12px] truncate ${
                      dark ? 'text-dark-on-surface-muted' : 'text-light-on-surface-muted'
                    }`}
                  >
                    {manager.email}
                  </p>
                </div>
                <div className="p-1.5 flex flex-col gap-0.5">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate('/settings?tab=access');
                      setProfileOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-lg flex items-center gap-2.5 text-[13px] font-medium cursor-pointer text-left ${
                      dark ? 'hover:bg-dark-surface-elevated' : 'hover:bg-light-surface-subtle'
                    }`}
                  >
                    <User className="w-4 h-4 opacity-75" />
                    Manager Profile
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      navigate('/settings');
                      setProfileOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-lg flex items-center gap-2.5 text-[13px] font-medium cursor-pointer text-left ${
                      dark ? 'hover:bg-dark-surface-elevated' : 'hover:bg-light-surface-subtle'
                    }`}
                  >
                    <Settings className="w-4 h-4 opacity-75" />
                    Settings
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setProfileOpen(false);
                      setResetConfirmOpen(true);
                    }}
                    className={`w-full px-3 py-2 rounded-lg flex items-center gap-2.5 text-[13px] font-medium cursor-pointer text-left ${
                      dark
                        ? 'text-on-danger-dark-tint hover:bg-danger-dark-tint'
                        : 'text-on-danger-tint hover:bg-danger-tint'
                    }`}
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset Demo Data
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset Demo Data?"
        description="Restore all sample members, cameras, alerts, and settings back to their default state."
        confirmLabel="Reset Data"
        destructive
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </>
  );
}
