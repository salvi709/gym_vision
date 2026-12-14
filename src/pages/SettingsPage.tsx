import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Bell,
  Building2,
  Camera,
  Check,
  Database,
  Download,
  Pencil,
  Plus,
  RotateCcw,
  Server,
  Shield,
  Sliders,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { useGymVision } from '../hooks/useGymVisionStore';
import { CameraFeed, GeneralSettings, RolePermission } from '../types';

type SettingsTab = 'general' | 'cameras' | 'notifications' | 'access' | 'system';

const TABS: Array<{ id: SettingsTab; label: string; icon: typeof Building2 }> = [
  { id: 'general', label: 'General Settings', icon: Building2 },
  { id: 'cameras', label: 'Camera Settings', icon: Camera },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'access', label: 'User Access', icon: Shield },
  { id: 'system', label: 'System Settings', icon: Sliders },
];

const TIMEZONES = [
  'America/Los_Angeles (PST)',
  'America/Denver (MST)',
  'America/Chicago (CST)',
  'America/New_York (EST)',
  'Europe/London (GMT)',
  'Europe/Berlin (CET)',
  'Asia/Dubai (GST)',
  'Asia/Kolkata (IST)',
  'Asia/Singapore (SGT)',
];

const DATE_FORMATS: GeneralSettings['dateFormat'][] = [
  'MMM DD, YYYY',
  'DD/MM/YYYY',
  'MM/DD/YYYY',
];

function parseTab(raw: string | null): SettingsTab {
  if (raw === 'cameras' || raw === 'notifications' || raw === 'access' || raw === 'system') {
    return raw;
  }
  return 'general';
}

interface ToggleRowProps {
  label: string;
  description: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}

function ToggleRow({ label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 py-4 border-b border-light-outline last:border-b-0">
      <div>
        <div className="text-[14px] font-semibold text-light-on-surface">{label}</div>
        <p className="mt-0.5 text-[12px] text-light-on-surface-muted leading-[18px]">
          {description}
        </p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
          checked ? 'bg-status-green' : 'bg-light-outline-strong'
        }`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function SettingsPage() {
  const {
    settings,
    cameras,
    updateSettings,
    updateGeneralSettings,
    updateManagerProfile,
    togglePermission,
    addCamera,
    updateCamera,
    deleteCamera,
    toggleCameraStatus,
    exportBackup,
    resetDemoData,
    showToast,
  } = useGymVision();

  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<SettingsTab>(() => parseTab(searchParams.get('tab')));

  // General form state
  const [generalForm, setGeneralForm] = useState<GeneralSettings>(settings.general);
  useEffect(() => {
    setGeneralForm(settings.general);
  }, [settings.general]);

  // Manager profile form state
  const [profileForm, setProfileForm] = useState(settings.managerProfile);
  useEffect(() => {
    setProfileForm(settings.managerProfile);
  }, [settings.managerProfile]);

  // Camera modal state
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [editingCamera, setEditingCamera] = useState<CameraFeed | null>(null);
  const [camName, setCamName] = useState('');
  const [camLocation, setCamLocation] = useState('');
  const [camStreamUrl, setCamStreamUrl] = useState('');
  const [camToDelete, setCamToDelete] = useState<CameraFeed | null>(null);

  // Reset confirm modal
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab) {
      setActiveTab(parseTab(paramTab));
    }
  }, [searchParams]);

  const handleTabChange = (tab: SettingsTab) => {
    setActiveTab(tab);
    const updated = new URLSearchParams(searchParams);
    updated.set('tab', tab);
    setSearchParams(updated, { replace: true });
  };

  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    updateGeneralSettings(generalForm);
    showToast('General gym settings saved.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateManagerProfile(profileForm);
    showToast('Manager profile updated.');
  };

  const openAddCamera = () => {
    setEditingCamera(null);
    setCamName('');
    setCamLocation('');
    setCamStreamUrl(`rtsp://gym-gateway.local:554/stream/cam0${cameras.length + 1}`);
    setCameraModalOpen(true);
  };

  const openEditCamera = (cam: CameraFeed) => {
    setEditingCamera(cam);
    setCamName(cam.name);
    setCamLocation(cam.location);
    setCamStreamUrl(cam.streamUrlPlaceholder);
    setCameraModalOpen(true);
  };

  const handleCameraSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!camName.trim()) return;
    if (editingCamera) {
      updateCamera(editingCamera.id, {
        name: camName.trim(),
        location: camLocation.trim() || 'Main Floor',
        streamUrlPlaceholder: camStreamUrl.trim(),
      });
    } else {
      addCamera({
        name: camName.trim(),
        location: camLocation.trim() || 'Main Floor',
        streamUrlPlaceholder: camStreamUrl.trim(),
      });
    }
    setCameraModalOpen(false);
    setEditingCamera(null);
  };

  const permissionColumns: Array<{
    key: keyof Omit<RolePermission, 'id' | 'role' | 'description'>;
    label: string;
  }> = [
    { key: 'viewCameras', label: 'View Cameras' },
    { key: 'manageMembers', label: 'Manage Members' },
    { key: 'resolveAlerts', label: 'Resolve Alerts' },
    { key: 'manageSettings', label: 'Settings' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-light-on-surface">
          Settings
        </h1>
        <p className="mt-1 text-[13px] text-light-on-surface-muted">
          Configure gym details, simulated cameras, alerts, staff access, and prototype data.
        </p>
      </div>

      {/* Grouped Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
        {/* Tab Nav */}
        <nav
          aria-label="Settings sections"
          className="rounded-xl bg-light-surface border border-light-outline p-2 flex lg:flex-col gap-1 overflow-x-auto"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabChange(tab.id)}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-[13px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? 'bg-primary-navy text-white'
                    : 'text-light-on-surface-subtle hover:bg-light-surface-subtle hover:text-light-on-surface'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Active Panel */}
        <div className="flex flex-col gap-5 min-w-0">
          {/* 1. GENERAL SETTINGS */}
          {activeTab === 'general' && (
            <form
              onSubmit={handleSaveGeneral}
              className="rounded-xl bg-light-surface border border-light-outline overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-light-outline">
                <h2 className="text-[16px] font-semibold text-light-on-surface">
                  General Settings
                </h2>
                <p className="mt-0.5 text-[12px] text-light-on-surface-muted">
                  Basic gym location details and display formats used across the dashboard.
                </p>
              </div>
              <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                    Gym Name
                  </label>
                  <input
                    type="text"
                    required
                    value={generalForm.gymName}
                    onChange={(e) => setGeneralForm({ ...generalForm, gymName: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                    Gym Address
                  </label>
                  <input
                    type="text"
                    value={generalForm.gymAddress}
                    onChange={(e) => setGeneralForm({ ...generalForm, gymAddress: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={generalForm.phone}
                    onChange={(e) => setGeneralForm({ ...generalForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                  />
                </div>

                <div>
                  <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                    Time Zone
                  </label>
                  <select
                    value={generalForm.timezone}
                    onChange={(e) => setGeneralForm({ ...generalForm, timezone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                  >
                    {TIMEZONES.map((tz) => (
                      <option key={tz} value={tz}>
                        {tz}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                    Date Format
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {DATE_FORMATS.map((fmt) => {
                      const active = generalForm.dateFormat === fmt;
                      return (
                        <button
                          key={fmt}
                          type="button"
                          onClick={() => setGeneralForm({ ...generalForm, dateFormat: fmt })}
                          className={`px-3 py-2.5 rounded-lg border text-[13px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'border-primary-navy bg-primary-95 text-primary-navy'
                              : 'border-light-outline bg-light-surface text-light-on-surface-subtle hover:bg-light-surface-subtle'
                          }`}
                        >
                          {fmt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              <div className="px-6 py-4 border-t border-light-outline bg-light-surface-subtle/40 flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-primary-20 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* 2. CAMERA SETTINGS */}
          {activeTab === 'cameras' && (
            <div className="rounded-xl bg-light-surface border border-light-outline overflow-hidden">
              <div className="px-6 py-4 border-b border-light-outline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-[16px] font-semibold text-light-on-surface">
                    Camera Settings
                  </h2>
                  <p className="mt-0.5 text-[12px] text-light-on-surface-muted">
                    Add, rename, or toggle simulated camera feeds. Stream URLs are placeholders for future RTSP/ONVIF integration.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openAddCamera}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-primary-20 cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  Add Camera
                </button>
              </div>

              <div className="divide-y divide-light-outline">
                {cameras.length === 0 ? (
                  <div className="p-8 text-center text-[13px] text-light-on-surface-muted">
                    No cameras configured. Click &ldquo;Add Camera&rdquo; to create a simulated feed.
                  </div>
                ) : (
                  cameras.map((cam) => {
                    const isConnected = cam.status === 'Connected';
                    return (
                      <div
                        key={cam.id}
                        className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <span
                            className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                              isConnected
                                ? 'bg-success-tint text-status-green'
                                : 'bg-danger-tint text-status-red'
                            }`}
                          >
                            {isConnected ? (
                              <Wifi className="w-4 h-4" />
                            ) : (
                              <WifiOff className="w-4 h-4" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-[14px] font-semibold text-light-on-surface">
                                {cam.name}
                              </span>
                              <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-light-surface-subtle text-light-on-surface-muted">
                                {cam.rtspCode}
                              </span>
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                  isConnected
                                    ? 'bg-success-tint text-on-success-tint'
                                    : 'bg-danger-tint text-on-danger-tint'
                                }`}
                              >
                                {cam.status}
                              </span>
                            </div>
                            <div className="mt-1 text-[12px] text-light-on-surface-muted">
                              Location: <span className="text-light-on-surface-subtle font-medium">{cam.location}</span>
                            </div>
                            <div className="mt-1 font-mono text-[11px] text-light-on-surface-muted truncate">
                              {cam.streamUrlPlaceholder}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => toggleCameraStatus(cam.id)}
                            className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border cursor-pointer ${
                              isConnected
                                ? 'border-light-outline bg-light-surface text-on-danger-tint hover:bg-danger-tint'
                                : 'border-status-green bg-success-tint text-on-success-tint hover:opacity-90'
                            }`}
                          >
                            {isConnected ? 'Disconnect' : 'Reconnect'}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditCamera(cam)}
                            aria-label={`Edit ${cam.name}`}
                            className="p-2 rounded-lg border border-light-outline bg-light-surface text-light-on-surface-subtle hover:bg-light-surface-subtle cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setCamToDelete(cam)}
                            aria-label={`Delete ${cam.name}`}
                            className="p-2 rounded-lg border border-light-outline bg-light-surface text-on-danger-tint hover:bg-danger-tint cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="px-6 py-3.5 border-t border-light-outline bg-info-tint/60 text-[12px] text-on-info-tint">
                <strong>Prototype Note:</strong> Camera previews use static placeholder scenes. No live RTSP/ONVIF stream processing or facial recognition runs in this browser demo.
              </div>
            </div>
          )}

          {/* 3. NOTIFICATION SETTINGS */}
          {activeTab === 'notifications' && (
            <div className="rounded-xl bg-light-surface border border-light-outline overflow-hidden">
              <div className="px-6 py-4 border-b border-light-outline">
                <h2 className="text-[16px] font-semibold text-light-on-surface">
                  Notification Settings
                </h2>
                <p className="mt-0.5 text-[12px] text-light-on-surface-muted">
                  Choose which simulated alerts appear inside the dashboard and notification bell.
                </p>
              </div>
              <div className="px-6">
                <ToggleRow
                  label="Expired Membership Alerts"
                  description="Show an urgent alert when a member with an expired plan is detected at a camera."
                  checked={settings.expiredAlertsEnabled}
                  onChange={(val) => {
                    updateSettings({ expiredAlertsEnabled: val });
                    showToast('Notification preference updated.', 'info');
                  }}
                />
                <ToggleRow
                  label="Unverified Face Alerts"
                  description="Flag unknown visitors or low-confidence matches for reception review."
                  checked={settings.unverifiedAlertsEnabled}
                  onChange={(val) => {
                    updateSettings({ unverifiedAlertsEnabled: val });
                    showToast('Notification preference updated.', 'info');
                  }}
                />
                <ToggleRow
                  label="Upcoming Expiry Reminders"
                  description="Highlight memberships expiring within the next 7 days on the Dashboard."
                  checked={settings.expiryRemindersEnabled}
                  onChange={(val) => {
                    updateSettings({ expiryRemindersEnabled: val });
                    showToast('Notification preference updated.', 'info');
                  }}
                />
                <ToggleRow
                  label="Alert Chime (Simulated)"
                  description="Toggle sound preference for future live desk alerts (no real push notifications sent)."
                  checked={settings.alertSoundEnabled}
                  onChange={(val) => {
                    updateSettings({ alertSoundEnabled: val });
                    showToast('Sound preference updated.', 'info');
                  }}
                />
              </div>
            </div>
          )}

          {/* 4. USER ACCESS */}
          {activeTab === 'access' && (
            <div className="flex flex-col gap-5">
              {/* Manager Profile */}
              <form
                onSubmit={handleSaveProfile}
                className="rounded-xl bg-light-surface border border-light-outline overflow-hidden"
              >
                <div className="px-6 py-4 border-b border-light-outline">
                  <h2 className="text-[16px] font-semibold text-light-on-surface">
                    Manager Profile
                  </h2>
                  <p className="mt-0.5 text-[12px] text-light-on-surface-muted">
                    Updates your display name and role shown in the top navigation bar.
                  </p>
                </div>
                <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={profileForm.name}
                      onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                      Role Title
                    </label>
                    <input
                      type="text"
                      value={profileForm.role}
                      onChange={(e) => setProfileForm({ ...profileForm, role: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                      Email
                    </label>
                    <input
                      type="email"
                      value={profileForm.email}
                      onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                    />
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-light-outline bg-light-surface-subtle/40 flex justify-end">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-primary-20 cursor-pointer"
                  >
                    <Check className="w-4 h-4" />
                    Update Profile
                  </button>
                </div>
              </form>

              {/* Role Permissions Table */}
              <div className="rounded-xl bg-light-surface border border-light-outline overflow-hidden">
                <div className="px-6 py-4 border-b border-light-outline">
                  <h2 className="text-[16px] font-semibold text-light-on-surface">
                    Role Permissions
                  </h2>
                  <p className="mt-0.5 text-[12px] text-light-on-surface-muted">
                    Define access levels for staff roles (demo matrix stored locally).
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] border-collapse">
                    <thead>
                      <tr className="border-b border-light-outline bg-light-surface-subtle/60 text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-light-on-surface-muted">
                        <th className="py-3 px-5">Role</th>
                        {permissionColumns.map((col) => (
                          <th key={col.key} className="py-3 px-4 text-center">
                            {col.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-outline text-[13px]">
                      {settings.permissions.map((perm) => (
                        <tr key={perm.id}>
                          <td className="py-3.5 px-5">
                            <div className="font-semibold text-light-on-surface">{perm.role}</div>
                            <div className="text-[12px] text-light-on-surface-muted">
                              {perm.description}
                            </div>
                          </td>
                          {permissionColumns.map((col) => {
                            const enabled = perm[col.key];
                            return (
                              <td key={col.key} className="py-3.5 px-4 text-center">
                                <button
                                  type="button"
                                  aria-label={`${perm.role}: toggle ${col.label}`}
                                  onClick={() => togglePermission(perm.id, col.key)}
                                  className={`w-7 h-7 rounded-md inline-flex items-center justify-center border transition-colors cursor-pointer ${
                                    enabled
                                      ? 'bg-status-green border-status-green text-white'
                                      : 'bg-light-surface border-light-outline-strong text-transparent hover:bg-light-surface-subtle'
                                  }`}
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 5. SYSTEM SETTINGS */}
          {activeTab === 'system' && (
            <div className="flex flex-col gap-5">
              {/* Monitoring Preferences */}
              <div className="rounded-xl bg-light-surface border border-light-outline overflow-hidden">
                <div className="px-6 py-4 border-b border-light-outline">
                  <h2 className="text-[16px] font-semibold text-light-on-surface">
                    Monitoring Preferences
                  </h2>
                  <p className="mt-0.5 text-[12px] text-light-on-surface-muted">
                    Default layout and simulated detection thresholds for Live Cameras.
                  </p>
                </div>
                <div className="p-6 flex flex-col gap-5">
                  <div>
                    <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-2">
                      Default Camera Grid Layout
                    </label>
                    <div className="inline-flex rounded-lg border border-light-outline overflow-hidden">
                      {([1, 2, 4] as const).map((layout) => {
                        const active = settings.defaultCameraLayout === layout;
                        return (
                          <button
                            key={layout}
                            type="button"
                            onClick={() => {
                              updateSettings({ defaultCameraLayout: layout });
                              showToast(`Default camera layout set to ${layout}-cam view.`, 'info');
                            }}
                            className={`px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer border-r border-light-outline last:border-r-0 ${
                              active
                                ? 'bg-primary-navy text-white'
                                : 'bg-light-surface text-light-on-surface-subtle hover:bg-light-surface-subtle'
                            }`}
                          >
                            {layout} {layout === 1 ? 'Camera' : 'Cameras'}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <div className="flex items-center justify-between text-[12px] font-semibold text-light-on-surface-muted mb-2">
                        <span>Match Confidence Threshold</span>
                        <span className="font-mono text-light-on-surface">
                          {settings.matchConfidenceThreshold}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={50}
                        max={98}
                        value={settings.matchConfidenceThreshold}
                        onChange={(e) =>
                          updateSettings({ matchConfidenceThreshold: Number(e.target.value) })
                        }
                        className="w-full accent-primary-navy cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-[12px] font-semibold text-light-on-surface-muted mb-2">
                        <span>Expiry Grace Period</span>
                        <span className="font-mono text-light-on-surface">
                          {settings.gracePeriodDays} days
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={14}
                        value={settings.gracePeriodDays}
                        onChange={(e) =>
                          updateSettings({ gracePeriodDays: Number(e.target.value) })
                        }
                        className="w-full accent-primary-navy cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="border-t border-light-outline pt-2">
                    <ToggleRow
                      label="Show Detection Overlays by Default"
                      description="Display simulated bounding boxes automatically when opening Live Cameras."
                      checked={settings.showOverlaysByDefault}
                      onChange={(val) => updateSettings({ showOverlaysByDefault: val })}
                    />
                    <ToggleRow
                      label="Show Confidence Percentage"
                      description="Include match confidence percentages on detection cards and overlays."
                      checked={settings.showConfidenceByDefault}
                      onChange={(val) => updateSettings({ showConfidenceByDefault: val })}
                    />
                  </div>
                </div>
              </div>

              {/* Data Retention & Backup */}
              <div className="rounded-xl bg-light-surface border border-light-outline overflow-hidden">
                <div className="px-6 py-4 border-b border-light-outline flex items-center gap-2.5">
                  <Database className="w-4 h-4 text-primary-navy" />
                  <h2 className="text-[16px] font-semibold text-light-on-surface">
                    Data Backup &amp; Retention
                  </h2>
                </div>
                <div className="p-6 flex flex-col gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <div className="text-[14px] font-semibold text-light-on-surface">
                        Detection History Retention
                      </div>
                      <p className="text-[12px] text-light-on-surface-muted">
                        Target retention window for future server-side detection logs.
                      </p>
                    </div>
                    <select
                      value={settings.retentionDays}
                      onChange={(e) => {
                        updateSettings({ retentionDays: Number(e.target.value) });
                        showToast(`Retention updated to ${e.target.value} days.`, 'info');
                      }}
                      className="px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold text-light-on-surface focus:outline-none focus:border-light-primary cursor-pointer"
                    >
                      <option value={7}>7 days</option>
                      <option value={14}>14 days</option>
                      <option value={30}>30 days</option>
                      <option value={90}>90 days</option>
                    </select>
                  </div>

                  <div className="pt-4 border-t border-light-outline flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={exportBackup}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-subtle cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      Export Demo Backup (JSON)
                    </button>
                    <button
                      type="button"
                      onClick={() => setResetConfirmOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-danger-tint bg-danger-tint/60 text-on-danger-tint text-[13px] font-semibold hover:bg-danger-tint cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Reset Demo Data
                    </button>
                  </div>
                </div>
              </div>

              {/* Application Info */}
              <div className="rounded-xl bg-light-surface border border-light-outline p-6">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-lg bg-info-tint text-on-info-tint flex items-center justify-center shrink-0">
                    <Server className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-[15px] font-semibold text-light-on-surface">
                      Moko GymVision — Interactive Frontend Prototype
                    </h2>
                    <p className="mt-1 text-[13px] text-light-on-surface-muted leading-[20px]">
                      All members, camera feeds, alerts, and detection overlays in this prototype are
                      simulated and stored in your browser&apos;s local storage. No live CCTV streams,
                      biometric processing, external databases, or push notifications are active.
                    </p>
                    <p className="mt-2 text-[12px] text-light-on-surface-muted">
                      Architecture is structured for future integration with{' '}
                      <span className="font-semibold text-light-on-surface">FastAPI</span>,{' '}
                      <span className="font-semibold text-light-on-surface">OpenCV</span>,{' '}
                      <span className="font-semibold text-light-on-surface">PostgreSQL</span>, and{' '}
                      <span className="font-semibold text-light-on-surface">RTSP/ONVIF</span>{' '}
                      camera gateways.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Camera Modal */}
      {cameraModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-primary-navy/45"
            onClick={() => setCameraModalOpen(false)}
            aria-hidden="true"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="camera-modal-title"
            className="relative z-10 w-full max-w-md rounded-xl bg-light-surface border border-light-outline shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-light-outline flex items-center justify-between">
              <h2 id="camera-modal-title" className="text-[16px] font-semibold text-light-on-surface">
                {editingCamera ? 'Edit Camera' : 'Add Camera'}
              </h2>
              <button
                type="button"
                onClick={() => setCameraModalOpen(false)}
                aria-label="Close camera modal"
                className="p-1.5 rounded-lg text-light-on-surface-muted hover:bg-light-surface-subtle cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCameraSubmit} className="p-6 flex flex-col gap-4">
              <div>
                <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                  Camera Name *
                </label>
                <input
                  type="text"
                  required
                  value={camName}
                  onChange={(e) => setCamName(e.target.value)}
                  placeholder="e.g. Reception Gate"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                  Zone / Location
                </label>
                <input
                  type="text"
                  value={camLocation}
                  onChange={(e) => setCamLocation(e.target.value)}
                  placeholder="e.g. Lobby North"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                  Stream URL (Placeholder)
                </label>
                <input
                  type="text"
                  value={camStreamUrl}
                  onChange={(e) => setCamStreamUrl(e.target.value)}
                  placeholder="rtsp://gym-gateway.local:554/stream/cam05"
                  className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface font-mono text-[12px] focus:outline-none focus:border-light-primary"
                />
              </div>
              <div className="pt-2 flex justify-end gap-2.5 border-t border-light-outline">
                <button
                  type="button"
                  onClick={() => setCameraModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold hover:bg-light-surface-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-primary-20 cursor-pointer"
                >
                  {editingCamera ? 'Save Camera' : 'Add Camera'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Camera Confirmation */}
      <ConfirmModal
        open={Boolean(camToDelete)}
        title="Delete Camera"
        description={
          camToDelete
            ? `Remove "${camToDelete.name}" (${camToDelete.rtspCode}) from the simulated camera list?`
            : ''
        }
        confirmLabel="Delete Camera"
        destructive
        onConfirm={() => {
          if (camToDelete) deleteCamera(camToDelete.id);
          setCamToDelete(null);
        }}
        onCancel={() => setCamToDelete(null)}
      />

      {/* Reset Demo Data Confirmation */}
      <ConfirmModal
        open={resetConfirmOpen}
        title="Reset Demo Data"
        description="Restore all members, cameras, alerts, activity logs, and settings back to the initial prototype defaults?"
        confirmLabel="Reset Everything"
        destructive
        onConfirm={() => {
          resetDemoData();
          setResetConfirmOpen(false);
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  );
}
