export type MembershipStatus = 'Active' | 'Expired' | 'Expiring Soon' | 'Unverified';

export type PaymentStatus = 'Paid' | 'Overdue' | 'Pending';

export type PlanTier =
  | 'All-Access Annual'
  | 'Standard Monthly'
  | 'Off-Peak Plus'
  | 'Day Pass';

export type AlertCategory =
  | 'Expired Membership'
  | 'Unknown Identity'
  | 'Low Confidence'
  | 'Membership Expiring'
  | 'Camera Offline'
  | 'Verified Check-in';

export type AlertResolution = 'Open' | 'Reviewed' | 'Resolved' | 'Dismissed';

export type CameraStatus = 'Connected' | 'Disconnected';

export interface MembershipHistoryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  event: string;
  plan: PlanTier;
  amount: string;
  status: 'Completed' | 'Pending' | 'Overdue';
}

export interface Member {
  id: string;
  memberId: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl?: string;
  initials: string;
  plan: PlanTier;
  status: MembershipStatus;
  paymentStatus: PaymentStatus;
  faceEnrolled: boolean;
  startDate: string; // YYYY-MM-DD
  expiryDate: string; // YYYY-MM-DD
  lastSeenCamera: string;
  lastSeenTime: string;
  visitsThisMonth: number;
  notes?: string;
  membershipHistory: MembershipHistoryEntry[];
}

export interface CameraOverlayBox {
  id: string;
  memberId?: string;
  label: string;
  status: MembershipStatus;
  confidence: number;
  top: string;
  left: string;
  width: string;
  height: string;
  timestamp: string;
  cameraName: string;
}

export interface CameraFeed {
  id: string;
  name: string;
  location: string;
  rtspCode: string;
  streamUrlPlaceholder: string;
  status: CameraStatus;
  fps: number;
  resolution: string;
  imageUrl: string;
  peopleInView: number;
  lastPing: string;
  alertsToday: number;
  overlays: CameraOverlayBox[];
}

export interface AlertEvent {
  id: string;
  memberId?: string;
  memberName: string;
  memberCode?: string;
  avatarUrl?: string;
  initials: string;
  detectionTime: string;
  date: string; // YYYY-MM-DD
  cameraId: string;
  cameraLocation: string;
  category: AlertCategory;
  status: MembershipStatus;
  resolution: AlertResolution;
  isSimulated: boolean;
  confidence: number;
  summary: string;
  planInfo: string;
  isUnread: boolean;
}

export type ActivityType =
  | 'detected'
  | 'entered'
  | 'expired'
  | 'renewed'
  | 'unverified'
  | 'camera';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  memberName: string;
  description: string;
  cameraName?: string;
  time: string;
  tone: 'default' | 'danger' | 'success' | 'warning';
}

export interface MembershipPlan {
  id: string;
  name: PlanTier;
  priceMonthly: number;
  billingLabel: string;
  accessWindow: string;
}

export interface GeneralSettings {
  gymName: string;
  gymAddress: string;
  phone: string;
  timezone: string;
  dateFormat: 'MMM DD, YYYY' | 'DD/MM/YYYY' | 'MM/DD/YYYY';
}

export interface ManagerProfile {
  name: string;
  role: string;
  email: string;
  phone: string;
  avatarUrl: string;
}

export interface RolePermission {
  id: string;
  role: 'Manager' | 'Admin' | 'Trainer';
  description: string;
  viewCameras: boolean;
  manageMembers: boolean;
  resolveAlerts: boolean;
  manageSettings: boolean;
}

export interface AppSettings {
  general: GeneralSettings;
  managerProfile: ManagerProfile;
  matchConfidenceThreshold: number;
  gracePeriodDays: number;
  expiredAlertsEnabled: boolean;
  unverifiedAlertsEnabled: boolean;
  expiryRemindersEnabled: boolean;
  alertSoundEnabled: boolean;
  defaultCameraLayout: 1 | 2 | 4;
  showOverlaysByDefault: boolean;
  showConfidenceByDefault: boolean;
  retentionDays: number;
  permissions: RolePermission[];
}

export type SimulationScenario = 'active' | 'expired' | 'unverified' | 'camera-offline';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
}
