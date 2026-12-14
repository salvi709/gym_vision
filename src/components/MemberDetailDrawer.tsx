import { Clock, Pencil, RefreshCw, ScanFace, Trash2, X } from 'lucide-react';
import { useGymVision } from '../hooks/useGymVisionStore';
import { Member, PlanTier } from '../types';
import { formatExpiryRelative, formatShortDate } from '../utils/format';
import { Avatar } from './Avatar';
import { StatusBadge } from './StatusBadge';

interface MemberDetailDrawerProps {
  member: Member | null;
  onClose: () => void;
  onEdit: (member: Member) => void;
  onDelete: (member: Member) => void;
  onRenew: (memberId: string) => void;
  onChangePlan: (memberId: string, plan: PlanTier) => void;
  onToggleFace: (memberId: string) => void;
}

const PLAN_OPTIONS: PlanTier[] = [
  'All-Access Annual',
  'Standard Monthly',
  'Off-Peak Plus',
  'Day Pass',
];

export function MemberDetailDrawer({
  member,
  onClose,
  onEdit,
  onDelete,
  onRenew,
  onChangePlan,
  onToggleFace,
}: MemberDetailDrawerProps) {
  const { alerts, settings, openAlertDetails } = useGymVision();
  if (!member) return null;

  const memberDetections = alerts.filter((a) => a.memberId === member.id).slice(0, 4);
  const relExpiry = formatExpiryRelative(member.expiryDate);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-primary-navy/35" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-detail-title"
        className="relative z-10 w-full max-w-md bg-light-surface border-l border-light-outline h-full shadow-2xl flex flex-col"
      >
        <div className="px-6 py-4 border-b border-light-outline flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Avatar
              src={member.avatarUrl}
              alt={member.name}
              initials={member.initials}
              size="lg"
              tone={
                member.status === 'Expired'
                  ? 'danger'
                  : member.status === 'Expiring Soon' || member.status === 'Unverified'
                    ? 'warning'
                    : 'neutral'
              }
            />
            <div className="min-w-0">
              <div className="font-mono text-[11px] font-medium text-light-on-surface-muted">
                {member.memberId}
              </div>
              <h2
                id="member-detail-title"
                className="text-[17px] font-semibold text-light-on-surface truncate"
              >
                {member.name}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close member profile"
            className="w-8 h-8 rounded-lg border border-light-outline flex items-center justify-center text-light-on-surface-muted hover:bg-light-surface-subtle cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* Status + Plan Switcher */}
          <div className="p-4 rounded-xl bg-light-surface-subtle border border-light-outline flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <StatusBadge status={member.status} />
              <StatusBadge status={member.paymentStatus} />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-light-outline">
              <label
                htmlFor="change-plan-select"
                className="text-[12px] font-semibold text-light-on-surface-muted whitespace-nowrap"
              >
                Plan
              </label>
              <select
                id="change-plan-select"
                value={member.plan}
                onChange={(e) => onChangePlan(member.id, e.target.value as PlanTier)}
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold text-light-on-surface focus:outline-none focus:border-light-primary cursor-pointer"
              >
                {PLAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Basic Information */}
          <dl className="grid grid-cols-2 gap-4 text-[13px]">
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Phone</dt>
              <dd className="mt-1 font-medium text-light-on-surface tabular-nums">{member.phone}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Visits (Mo)</dt>
              <dd className="mt-1 font-mono font-medium text-light-on-surface tabular-nums">
                {member.visitsThisMonth}
              </dd>
            </div>
            <div className="col-span-2">
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Email</dt>
              <dd className="mt-1 font-medium text-light-on-surface">{member.email}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Joined</dt>
              <dd className="mt-1 font-medium text-light-on-surface tabular-nums">
                {formatShortDate(member.startDate, settings.general.dateFormat)}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Expires</dt>
              <dd className="mt-1 flex flex-col">
                <span
                  className={`font-semibold tabular-nums ${
                    member.status === 'Expired'
                      ? 'text-status-red'
                      : member.status === 'Expiring Soon'
                        ? 'text-on-warning-tint'
                        : 'text-light-on-surface'
                  }`}
                >
                  {formatShortDate(member.expiryDate, settings.general.dateFormat)}
                </span>
                {relExpiry && (
                  <span className="text-[11px] text-light-on-surface-muted">{relExpiry}</span>
                )}
              </dd>
            </div>
          </dl>

          {/* Notes */}
          {member.notes && (
            <div className="p-3.5 rounded-lg border border-light-outline bg-light-surface text-[13px] text-light-on-surface-subtle leading-[20px]">
              {member.notes}
            </div>
          )}

          {/* Membership History */}
          <div>
            <h3 className="text-[13px] font-semibold text-light-on-surface mb-2.5">
              Membership History
            </h3>
            <ul className="divide-y divide-light-outline border border-light-outline rounded-lg overflow-hidden">
              {member.membershipHistory.length === 0 ? (
                <li className="p-3 text-[12px] text-light-on-surface-muted">No history yet.</li>
              ) : (
                member.membershipHistory.map((h) => (
                  <li key={h.id} className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-light-surface">
                    <div className="min-w-0">
                      <div className="text-[13px] font-medium text-light-on-surface truncate">
                        {h.event}
                      </div>
                      <div className="text-[11px] text-light-on-surface-muted tabular-nums">
                        {formatShortDate(h.date, settings.general.dateFormat)} · {h.status}
                      </div>
                    </div>
                    <span className="font-mono text-[12px] font-semibold text-light-on-surface tabular-nums shrink-0">
                      {h.amount}
                    </span>
                  </li>
                ))
              )}
            </ul>
          </div>

          {/* Recent Detection / Entry History */}
          <div>
            <h3 className="text-[13px] font-semibold text-light-on-surface mb-2.5">
              Recent Entry &amp; Detection History
            </h3>
            {memberDetections.length === 0 ? (
              <div className="p-3.5 rounded-lg border border-dashed border-light-outline text-[12px] text-light-on-surface-muted">
                Last seen at {member.lastSeenCamera} ({member.lastSeenTime}). No simulated alerts recorded.
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {memberDetections.map((det) => (
                  <li key={det.id}>
                    <button
                      type="button"
                      onClick={() => openAlertDetails(det)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-light-outline hover:bg-light-surface-subtle text-left flex items-center justify-between gap-2 cursor-pointer transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Clock className="w-3.5 h-3.5 text-light-on-surface-muted shrink-0" />
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-light-on-surface truncate">
                            {det.cameraLocation}
                          </div>
                          <div className="text-[11px] text-light-on-surface-muted">
                            {det.category} · Simulated
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-light-on-surface-muted tabular-nums shrink-0">
                        {det.detectionTime}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="p-6 border-t border-light-outline bg-light-surface-subtle/50 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => onRenew(member.id)}
            className="w-full px-4 py-2.5 rounded-lg bg-status-green text-white text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Renew Membership
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onEdit(member)}
              className="px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-primary-20 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit
            </button>
            <button
              type="button"
              onClick={() => onToggleFace(member.id)}
              className="px-4 py-2.5 rounded-lg border border-light-outline bg-light-surface text-light-on-surface text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-light-surface-subtle cursor-pointer"
            >
              <ScanFace className="w-4 h-4" />
              {member.faceEnrolled ? 'Clear Photo' : 'Mock Enroll'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => onDelete(member)}
            className="w-full px-4 py-2 rounded-lg text-on-danger-tint hover:bg-danger-tint text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Member
          </button>
        </div>
      </aside>
    </div>
  );
}
