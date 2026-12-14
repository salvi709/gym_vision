import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  BASELINE_COUNTS,
  CAMERA_PLACEHOLDERS,
  INITIAL_ACTIVITIES,
  INITIAL_ALERTS,
  INITIAL_CAMERAS,
  INITIAL_MEMBERS,
  INITIAL_PLANS,
  INITIAL_SETTINGS,
} from '../data/mockData';
import {
  ActivityItem,
  AlertEvent,
  AppSettings,
  CameraFeed,
  Member,
  MembershipPlan,
  MembershipStatus,
  PaymentStatus,
  PlanTier,
  RolePermission,
  SimulationScenario,
  ToastMessage,
} from '../types';
import {
  addDaysIso,
  downloadJsonFile,
  formatNowFull,
  formatNowShort,
  getInitials,
  todayIso,
} from '../utils/format';

const STORAGE_KEY = 'moko_gymvision_v3';

interface PersistedState {
  members: Member[];
  cameras: CameraFeed[];
  alerts: AlertEvent[];
  activities: ActivityItem[];
  plans: MembershipPlan[];
  settings: AppSettings;
  todayEntriesDelta: number;
  currentlyInGymDelta: number;
}

export interface MemberFormInput {
  name: string;
  email: string;
  phone: string;
  plan: PlanTier;
  startDate: string;
  expiryDate: string;
  paymentStatus: PaymentStatus;
  status: MembershipStatus;
  faceEnrolled: boolean;
  notes?: string;
}

export interface CameraFormInput {
  name: string;
  location: string;
  streamUrlPlaceholder: string;
  status?: CameraFeed['status'];
}

interface GymVisionContextValue {
  members: Member[];
  cameras: CameraFeed[];
  alerts: AlertEvent[];
  activities: ActivityItem[];
  plans: MembershipPlan[];
  settings: AppSettings;
  toasts: ToastMessage[];
  selectedAlertId: string | null;
  selectedCameraId: string | null;
  selectedMemberId: string | null;
  setSelectedAlertId: (id: string | null) => void;
  setSelectedCameraId: (id: string | null) => void;
  setSelectedMemberId: (id: string | null) => void;
  dismissToast: (id: number) => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  kpis: {
    totalMembers: number;
    activeMemberships: number;
    expiredMemberships: number;
    expiringSoonCount: number;
    todayEntries: number;
    currentlyInGym: number;
    openAlertsCount: number;
    unreadAlertsCount: number;
    connectedCamerasCount: number;
    disconnectedCamerasCount: number;
  };
  // Members
  addMember: (input: MemberFormInput) => Member;
  updateMember: (id: string, input: Partial<MemberFormInput>) => void;
  deleteMember: (id: string) => void;
  renewMember: (memberId: string, clearAlertId?: string) => void;
  changeMemberPlan: (memberId: string, newPlan: PlanTier) => void;
  toggleFaceEnrollment: (memberId: string) => void;
  // Alerts
  openAlertDetails: (alert: AlertEvent) => void;
  markAlertReviewed: (alertId: string) => void;
  resolveAlert: (alertId: string) => void;
  dismissAlert: (alertId: string) => void;
  markAllAlertsRead: () => void;
  // Cameras
  addCamera: (input: CameraFormInput) => void;
  updateCamera: (id: string, patch: Partial<CameraFormInput>) => void;
  deleteCamera: (id: string) => void;
  reconnectCamera: (cameraId: string) => void;
  disconnectCamera: (cameraId: string) => void;
  toggleCameraStatus: (cameraId: string) => void;
  triggerScenario: (scenario: SimulationScenario, cameraId?: string) => AlertEvent | null;
  // Settings
  updateSettings: (patch: Partial<AppSettings>) => void;
  updateGeneralSettings: (patch: Partial<AppSettings['general']>) => void;
  updateManagerProfile: (patch: Partial<AppSettings['managerProfile']>) => void;
  togglePermission: (roleId: string, field: keyof Omit<RolePermission, 'id' | 'role' | 'description'>) => void;
  exportBackup: () => void;
  resetDemoData: () => void;
}

const GymVisionContext = createContext<GymVisionContextValue | null>(null);

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.members) &&
        Array.isArray(parsed.cameras) &&
        Array.isArray(parsed.alerts) &&
        Array.isArray(parsed.activities) &&
        Array.isArray(parsed.plans) &&
        parsed.settings?.general &&
        parsed.settings?.managerProfile
      ) {
        return {
          members: parsed.members,
          cameras: parsed.cameras,
          alerts: parsed.alerts,
          activities: parsed.activities,
          plans: parsed.plans,
          settings: { ...INITIAL_SETTINGS, ...parsed.settings },
          todayEntriesDelta: parsed.todayEntriesDelta ?? 0,
          currentlyInGymDelta: parsed.currentlyInGymDelta ?? 0,
        };
      }
    }
  } catch {
    // Fallback cleanly to defaults
  }

  return {
    members: INITIAL_MEMBERS,
    cameras: INITIAL_CAMERAS,
    alerts: INITIAL_ALERTS,
    activities: INITIAL_ACTIVITIES,
    plans: INITIAL_PLANS,
    settings: INITIAL_SETTINGS,
    todayEntriesDelta: 0,
    currentlyInGymDelta: 0,
  };
}

export function GymVisionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [selectedAlertId, setSelectedAlertId] = useState<string | null>(null);
  const [selectedCameraId, setSelectedCameraId] = useState<string | null>(null);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const pushActivity = useCallback(
    (
      type: ActivityItem['type'],
      memberName: string,
      description: string,
      tone: ActivityItem['tone'] = 'default',
      cameraName?: string
    ) => {
      const entry: ActivityItem = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        memberName,
        description,
        cameraName,
        time: formatNowShort(),
        tone,
      };
      setState((prev) => ({
        ...prev,
        activities: [entry, ...prev.activities].slice(0, 20),
      }));
    },
    []
  );

  const kpis = useMemo(() => {
    const totalMembers = state.members.length + BASELINE_COUNTS.totalMembersOffset;
    const activeMemberships =
      state.members.filter((m) => m.status === 'Active').length + BASELINE_COUNTS.activeOffset;
    const expiredMemberships =
      state.members.filter((m) => m.status === 'Expired').length + BASELINE_COUNTS.expiredOffset;
    const expiringSoonCount =
      state.members.filter((m) => m.status === 'Expiring Soon').length +
      BASELINE_COUNTS.expiringSoonOffset;
    const todayEntries = BASELINE_COUNTS.todayEntriesBase + state.todayEntriesDelta;
    const currentlyInGym = BASELINE_COUNTS.currentlyInGymBase + state.currentlyInGymDelta;
    const openAlertsCount = state.alerts.filter(
      (a) => a.resolution === 'Open' || a.resolution === 'Reviewed'
    ).length;
    const unreadAlertsCount = state.alerts.filter((a) => a.isUnread).length;
    const connectedCamerasCount = state.cameras.filter((c) => c.status === 'Connected').length;
    const disconnectedCamerasCount = state.cameras.length - connectedCamerasCount;

    return {
      totalMembers,
      activeMemberships,
      expiredMemberships,
      expiringSoonCount,
      todayEntries,
      currentlyInGym,
      openAlertsCount,
      unreadAlertsCount,
      connectedCamerasCount,
      disconnectedCamerasCount,
    };
  }, [state]);

  const getPlanPriceLabel = (planName: PlanTier) => {
    const found = state.plans.find((p) => p.name === planName);
    if (!found) return '$89';
    if (planName === 'All-Access Annual') return `$${found.priceMonthly * 12}`;
    return `$${found.priceMonthly}`;
  };

  const addMember = useCallback(
    (input: MemberFormInput): Member => {
      const nextNum = 1130 + state.members.length + Math.floor(Math.random() * 50);
      const amount = getPlanPriceLabel(input.plan);
      const newMember: Member = {
        id: `mem-${Date.now()}`,
        memberId: `MGV-${nextNum}`,
        name: input.name,
        email: input.email,
        phone: input.phone,
        initials: getInitials(input.name),
        plan: input.plan,
        status: input.status,
        paymentStatus: input.paymentStatus,
        faceEnrolled: input.faceEnrolled,
        startDate: input.startDate,
        expiryDate: input.expiryDate,
        lastSeenCamera: 'Front Desk',
        lastSeenTime: formatNowFull(),
        visitsThisMonth: 1,
        notes: input.notes,
        membershipHistory: [
          {
            id: `mh-${Date.now()}`,
            date: input.startDate,
            event: `Joined ${input.plan}`,
            plan: input.plan,
            amount,
            status: input.paymentStatus === 'Paid' ? 'Completed' : input.paymentStatus,
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        members: [newMember, ...prev.members],
      }));
      pushActivity('entered', newMember.name, `Added to ${newMember.plan}`, 'success', 'Front Desk');
      showToast(`${newMember.name} added to Members.`);
      return newMember;
    },
    [state.members.length, state.plans, pushActivity, showToast]
  );

  const updateMember = useCallback(
    (id: string, input: Partial<MemberFormInput>) => {
      const target = state.members.find((m) => m.id === id);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === id
            ? {
                ...m,
                ...input,
                initials: input.name ? getInitials(input.name) : m.initials,
              }
            : m
        ),
      }));
      showToast(`Saved profile for ${input.name ?? target.name}.`);
    },
    [state.members, showToast]
  );

  const deleteMember = useCallback(
    (id: string) => {
      const target = state.members.find((m) => m.id === id);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        members: prev.members.filter((m) => m.id !== id),
      }));
      if (selectedMemberId === id) setSelectedMemberId(null);
      showToast(`Removed ${target.name} from directory.`, 'info');
    },
    [state.members, selectedMemberId, showToast]
  );

  const renewMember = useCallback(
    (memberId: string, clearAlertId?: string) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      const days =
        target.plan === 'All-Access Annual' ? 365 : target.plan === 'Day Pass' ? 1 : 30;
      const nextExpiry = addDaysIso(todayIso(), days);
      const amount = getPlanPriceLabel(target.plan);

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                status: 'Active',
                paymentStatus: 'Paid',
                expiryDate: nextExpiry,
                membershipHistory: [
                  {
                    id: `mh-${Date.now()}`,
                    date: todayIso(),
                    event: `Renewed ${m.plan}`,
                    plan: m.plan,
                    amount,
                    status: 'Completed',
                  },
                  ...m.membershipHistory,
                ],
              }
            : m
        ),
        alerts: prev.alerts.map((a) => {
          if (clearAlertId && a.id === clearAlertId) {
            return { ...a, status: 'Active', resolution: 'Resolved', isUnread: false };
          }
          if (
            a.memberId === memberId &&
            (a.category === 'Expired Membership' || a.category === 'Membership Expiring') &&
            a.resolution !== 'Resolved'
          ) {
            return { ...a, status: 'Active', resolution: 'Resolved', isUnread: false };
          }
          return a;
        }),
      }));

      pushActivity('renewed', target.name, `Membership renewed (${target.plan})`, 'success', 'Front Desk');
      showToast(`${target.name}'s membership renewed through ${nextExpiry}.`);
    },
    [state.members, state.plans, pushActivity, showToast]
  );

  const changeMemberPlan = useCallback(
    (memberId: string, newPlan: PlanTier) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target || target.plan === newPlan) return;
      const amount = getPlanPriceLabel(newPlan);

      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                plan: newPlan,
                membershipHistory: [
                  {
                    id: `mh-${Date.now()}`,
                    date: todayIso(),
                    event: `Changed plan to ${newPlan}`,
                    plan: newPlan,
                    amount,
                    status: 'Completed',
                  },
                  ...m.membershipHistory,
                ],
              }
            : m
        ),
      }));
      pushActivity('renewed', target.name, `Changed plan to ${newPlan}`, 'default', 'Front Desk');
      showToast(`Updated ${target.name} to ${newPlan}.`);
    },
    [state.members, state.plans, pushActivity, showToast]
  );

  const toggleFaceEnrollment = useCallback(
    (memberId: string) => {
      const target = state.members.find((m) => m.id === memberId);
      if (!target) return;
      const nextVal = !target.faceEnrolled;
      setState((prev) => ({
        ...prev,
        members: prev.members.map((m) =>
          m.id === memberId
            ? {
                ...m,
                faceEnrolled: nextVal,
                status: nextVal && m.status === 'Unverified' ? 'Active' : m.status,
              }
            : m
        ),
      }));
      showToast(
        nextVal
          ? `Marked mock photo reference enrolled for ${target.name}.`
          : `Cleared mock photo reference for ${target.name}.`,
        'info'
      );
    },
    [state.members, showToast]
  );

  const openAlertDetails = useCallback((alert: AlertEvent) => {
    setSelectedAlertId(alert.id);
    if (alert.isUnread) {
      setState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) => (a.id === alert.id ? { ...a, isUnread: false } : a)),
      }));
    }
  }, []);

  const markAlertReviewed = useCallback(
    (alertId: string) => {
      const target = state.alerts.find((a) => a.id === alertId);
      setState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) =>
          a.id === alertId ? { ...a, resolution: 'Reviewed', isUnread: false } : a
        ),
      }));
      if (target) showToast(`Marked ${target.memberName} alert as reviewed.`, 'info');
    },
    [state.alerts, showToast]
  );

  const resolveAlert = useCallback(
    (alertId: string) => {
      const target = state.alerts.find((a) => a.id === alertId);
      setState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) =>
          a.id === alertId ? { ...a, resolution: 'Resolved', isUnread: false } : a
        ),
      }));
      if (target) showToast(`Resolved alert for ${target.memberName}.`);
    },
    [state.alerts, showToast]
  );

  const dismissAlert = useCallback(
    (alertId: string) => {
      setState((prev) => ({
        ...prev,
        alerts: prev.alerts.map((a) =>
          a.id === alertId ? { ...a, resolution: 'Dismissed', isUnread: false } : a
        ),
      }));
      showToast('Alert dismissed.', 'info');
    },
    [showToast]
  );

  const markAllAlertsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      alerts: prev.alerts.map((a) => ({ ...a, isUnread: false })),
    }));
    showToast('All alerts marked read.', 'info');
  }, [showToast]);

  const addCamera = useCallback(
    (input: CameraFormInput) => {
      const idx = state.cameras.length;
      const newCam: CameraFeed = {
        id: `cam-${Date.now()}`,
        name: input.name,
        location: input.location,
        rtspCode: `CAM-0${idx + 1}`,
        streamUrlPlaceholder:
          input.streamUrlPlaceholder || `rtsp://gym-gateway.local:554/stream/cam0${idx + 1}`,
        status: input.status ?? 'Connected',
        fps: 30,
        resolution: '1920×1080',
        imageUrl: CAMERA_PLACEHOLDERS[idx % CAMERA_PLACEHOLDERS.length],
        peopleInView: 2,
        lastPing: 'just now',
        alertsToday: 0,
        overlays: [],
      };
      setState((prev) => ({
        ...prev,
        cameras: [...prev.cameras, newCam],
      }));
      pushActivity('camera', newCam.name, 'Camera added (simulated)', 'success', newCam.rtspCode);
      showToast(`Added camera "${newCam.name}".`);
    },
    [state.cameras.length, pushActivity, showToast]
  );

  const updateCamera = useCallback(
    (id: string, patch: Partial<CameraFormInput>) => {
      const target = state.cameras.find((c) => c.id === id);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        cameras: prev.cameras.map((c) =>
          c.id === id
            ? {
                ...c,
                ...patch,
                overlays: patch.name
                  ? c.overlays.map((o) => ({ ...o, cameraName: patch.name! }))
                  : c.overlays,
              }
            : c
        ),
        alerts: patch.name
          ? prev.alerts.map((a) =>
              a.cameraId === id ? { ...a, cameraLocation: patch.name! } : a
            )
          : prev.alerts,
      }));
      showToast(`Updated camera "${patch.name ?? target.name}".`);
    },
    [state.cameras, showToast]
  );

  const deleteCamera = useCallback(
    (id: string) => {
      const target = state.cameras.find((c) => c.id === id);
      if (!target) return;
      setState((prev) => ({
        ...prev,
        cameras: prev.cameras.filter((c) => c.id !== id),
      }));
      if (selectedCameraId === id) setSelectedCameraId(null);
      showToast(`Removed camera "${target.name}".`, 'info');
    },
    [state.cameras, selectedCameraId, showToast]
  );

  const reconnectCamera = useCallback(
    (cameraId: string) => {
      const target = state.cameras.find((c) => c.id === cameraId);
      setState((prev) => ({
        ...prev,
        cameras: prev.cameras.map((c) =>
          c.id === cameraId
            ? { ...c, status: 'Connected', fps: 30, peopleInView: 3, lastPing: 'just now' }
            : c
        ),
        alerts: prev.alerts.map((a) =>
          a.cameraId === cameraId && a.category === 'Camera Offline' && a.resolution !== 'Resolved'
            ? { ...a, resolution: 'Resolved', isUnread: false }
            : a
        ),
      }));
      if (target) {
        pushActivity('camera', target.name, 'Camera reconnected (simulated)', 'success', target.rtspCode);
        showToast(`${target.name} preview reconnected.`);
      }
    },
    [state.cameras, pushActivity, showToast]
  );

  const disconnectCamera = useCallback(
    (cameraId: string) => {
      const target = state.cameras.find((c) => c.id === cameraId);
      if (!target) return;
      const alert: AlertEvent = {
        id: `alt-cam-${Date.now()}`,
        memberName: target.name,
        memberCode: target.rtspCode,
        initials: getInitials(target.name),
        detectionTime: formatNowFull(),
        date: todayIso(),
        cameraId: target.id,
        cameraLocation: target.name,
        category: 'Camera Offline',
        status: 'Expired',
        resolution: 'Open',
        isSimulated: true,
        confidence: 0,
        summary: `Simulated camera disconnection on ${target.name} (${target.location}). Reconnect when ready.`,
        planInfo: target.location,
        isUnread: true,
      };
      setState((prev) => ({
        ...prev,
        cameras: prev.cameras.map((c) =>
          c.id === cameraId
            ? { ...c, status: 'Disconnected', fps: 0, peopleInView: 0, lastPing: 'just now' }
            : c
        ),
        alerts: [alert, ...prev.alerts].slice(0, 30),
      }));
      pushActivity('camera', target.name, 'Camera disconnected', 'danger', target.rtspCode);
      showToast(`Simulated disconnection on ${target.name}.`, 'warning');
    },
    [state.cameras, pushActivity, showToast]
  );

  const toggleCameraStatus = useCallback(
    (cameraId: string) => {
      const cam = state.cameras.find((c) => c.id === cameraId);
      if (!cam) return;
      if (cam.status === 'Connected') disconnectCamera(cameraId);
      else reconnectCamera(cameraId);
    },
    [state.cameras, disconnectCamera, reconnectCamera]
  );

  const triggerScenario = useCallback(
    (scenario: SimulationScenario, cameraId?: string): AlertEvent | null => {
      const connectedCams = state.cameras.filter((c) => c.status === 'Connected');
      const targetCam =
        state.cameras.find((c) => c.id === cameraId && c.status === 'Connected') ??
        connectedCams[0] ??
        state.cameras[0];
      if (!targetCam) return null;

      if (scenario === 'camera-offline') {
        disconnectCamera(targetCam.id);
        return null;
      }

      const activePool = state.members.filter((m) => m.status === 'Active');
      const expiredPool = state.members.filter((m) => m.status === 'Expired');
      const unverifiedPool = state.members.filter((m) => m.status === 'Unverified');

      let chosen: Member;
      let status: MembershipStatus;
      let category: AlertEvent['category'];
      let confidence: number;
      let displayName: string;
      let memberCode: string;
      let summary: string;
      let activityType: ActivityItem['type'];
      let activityDesc: string;
      let tone: ActivityItem['tone'];

      if (scenario === 'expired') {
        chosen =
          expiredPool[Math.floor(Math.random() * expiredPool.length)] ?? state.members[0];
        status = 'Expired';
        category = 'Expired Membership';
        confidence = Number((92 + Math.random() * 6).toFixed(1));
        displayName = chosen.name;
        memberCode = chosen.memberId;
        summary = `Simulated detection: ${chosen.name} (${chosen.memberId}) detected at ${targetCam.name} with an expired ${chosen.plan} membership.`;
        activityType = 'expired';
        activityDesc = 'Expired member detected';
        tone = 'danger';
      } else if (scenario === 'unverified') {
        chosen =
          unverifiedPool[Math.floor(Math.random() * unverifiedPool.length)] ?? state.members[0];
        status = 'Unverified';
        category = 'Unknown Identity';
        confidence = Number((54 + Math.random() * 19).toFixed(1));
        displayName = 'Unverified Person';
        memberCode = 'UNKNOWN';
        summary = `Simulated detection: Low-confidence unverified face (${confidence}%) seen at ${targetCam.name}. Please verify at reception.`;
        activityType = 'unverified';
        activityDesc = 'Unverified face detected';
        tone = 'warning';
      } else {
        chosen =
          activePool[Math.floor(Math.random() * activePool.length)] ?? state.members[0];
        status = 'Active';
        category = 'Verified Check-in';
        confidence = Number((95 + Math.random() * 4.2).toFixed(1));
        displayName = chosen.name;
        memberCode = chosen.memberId;
        summary = `Simulated check-in: ${chosen.name} (${chosen.memberId}) verified at ${targetCam.name} on ${chosen.plan}.`;
        activityType = 'detected';
        activityDesc = 'Member detected';
        tone = 'success';
      }

      const nowTime = formatNowFull();
      const newAlert: AlertEvent = {
        id: `alt-${Date.now()}`,
        memberId: scenario === 'unverified' ? undefined : chosen.id,
        memberName: displayName,
        memberCode,
        avatarUrl: scenario === 'unverified' ? undefined : chosen.avatarUrl,
        initials: scenario === 'unverified' ? 'UP' : chosen.initials,
        detectionTime: nowTime,
        date: todayIso(),
        cameraId: targetCam.id,
        cameraLocation: targetCam.name,
        category,
        status,
        resolution: scenario === 'active' ? 'Resolved' : 'Open',
        isSimulated: true,
        confidence,
        summary,
        planInfo:
          scenario === 'unverified'
            ? `Low confidence · ${targetCam.name}`
            : `${chosen.plan} · ${chosen.paymentStatus}`,
        isUnread: scenario !== 'active',
      };

      const top = `${22 + Math.floor(Math.random() * 20)}%`;
      const left = `${18 + Math.floor(Math.random() * 44)}%`;

      setState((prev) => ({
        ...prev,
        alerts: [newAlert, ...prev.alerts].slice(0, 30),
        todayEntriesDelta: prev.todayEntriesDelta + 1,
        currentlyInGymDelta: prev.currentlyInGymDelta + 1,
        cameras: prev.cameras.map((c) =>
          c.id === targetCam.id
            ? {
                ...c,
                alertsToday: c.alertsToday + (scenario === 'active' ? 0 : 1),
                overlays: [
                  {
                    id: `ov-${Date.now()}`,
                    memberId: scenario === 'unverified' ? undefined : chosen.id,
                    label: displayName,
                    status,
                    confidence,
                    top,
                    left,
                    width: '21%',
                    height: '45%',
                    timestamp: nowTime,
                    cameraName: targetCam.name,
                  },
                  ...c.overlays,
                ].slice(0, 2),
              }
            : c
        ),
      }));

      pushActivity(activityType, displayName, activityDesc, tone, targetCam.name);
      showToast(
        `Simulated ${scenario} event at ${targetCam.name}: ${displayName} (${confidence}%).`,
        tone === 'danger' ? 'danger' : tone === 'warning' ? 'warning' : 'success'
      );

      return newAlert;
    },
    [state.cameras, state.members, disconnectCamera, pushActivity, showToast]
  );

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const updateGeneralSettings = useCallback((patch: Partial<AppSettings['general']>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, general: { ...prev.settings.general, ...patch } },
    }));
  }, []);

  const updateManagerProfile = useCallback((patch: Partial<AppSettings['managerProfile']>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        managerProfile: { ...prev.settings.managerProfile, ...patch },
      },
    }));
  }, []);

  const togglePermission = useCallback(
    (roleId: string, field: keyof Omit<RolePermission, 'id' | 'role' | 'description'>) => {
      setState((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          permissions: prev.settings.permissions.map((p) =>
            p.id === roleId ? { ...p, [field]: !p[field] } : p
          ),
        },
      }));
      showToast('Role permission updated.', 'info');
    },
    [showToast]
  );

  const exportBackup = useCallback(() => {
    downloadJsonFile(`moko-gymvision-backup-${todayIso()}.json`, state);
    showToast('Demo data backup downloaded as JSON.');
  }, [state, showToast]);

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState({
      members: INITIAL_MEMBERS,
      cameras: INITIAL_CAMERAS,
      alerts: INITIAL_ALERTS,
      activities: INITIAL_ACTIVITIES,
      plans: INITIAL_PLANS,
      settings: INITIAL_SETTINGS,
      todayEntriesDelta: 0,
      currentlyInGymDelta: 0,
    });
    setSelectedAlertId(null);
    setSelectedMemberId(null);
    setSelectedCameraId(null);
    showToast('Prototype restored to default demo data.', 'info');
  }, [showToast]);

  return (
    <GymVisionContext.Provider
      value={{
        members: state.members,
        cameras: state.cameras,
        alerts: state.alerts,
        activities: state.activities,
        plans: state.plans,
        settings: state.settings,
        toasts,
        selectedAlertId,
        selectedCameraId,
        selectedMemberId,
        setSelectedAlertId,
        setSelectedCameraId,
        setSelectedMemberId,
        dismissToast,
        showToast,
        kpis,
        addMember,
        updateMember,
        deleteMember,
        renewMember,
        changeMemberPlan,
        toggleFaceEnrollment,
        openAlertDetails,
        markAlertReviewed,
        resolveAlert,
        dismissAlert,
        markAllAlertsRead,
        addCamera,
        updateCamera,
        deleteCamera,
        reconnectCamera,
        disconnectCamera,
        toggleCameraStatus,
        triggerScenario,
        updateSettings,
        updateGeneralSettings,
        updateManagerProfile,
        togglePermission,
        exportBackup,
        resetDemoData,
      }}
    >
      {children}
    </GymVisionContext.Provider>
  );
}

export function useGymVision() {
  const ctx = useContext(GymVisionContext);
  if (!ctx) throw new Error('useGymVision must be used inside GymVisionProvider');
  return ctx;
}
