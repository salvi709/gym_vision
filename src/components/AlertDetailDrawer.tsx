import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Eye, RefreshCw, Video, X, XCircle } from 'lucide-react';
import { useGymVision } from '../hooks/useGymVisionStore';
import { Avatar } from './Avatar';
import { CameraFeedImage } from './CameraFeedImage';
import { StatusBadge } from './StatusBadge';

export function AlertDetailDrawer() {
  const navigate = useNavigate();
  const {
    alerts,
    cameras,
    selectedAlertId,
    setSelectedAlertId,
    markAlertReviewed,
    resolveAlert,
    dismissAlert,
    renewMember,
    reconnectCamera,
    setSelectedCameraId,
    setSelectedMemberId,
  } = useGymVision();

  const alert = alerts.find((a) => a.id === selectedAlertId) ?? null;
  if (!alert) return null;

  const camera = cameras.find((c) => c.id === alert.cameraId);
  const canAct = alert.resolution === 'Open' || alert.resolution === 'Reviewed';
  const isCameraOfflineAlert = alert.category === 'Camera Offline';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-primary-navy/40 transition-opacity"
        onClick={() => setSelectedAlertId(null)}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="alert-drawer-title"
        className="relative z-10 w-full max-w-md bg-light-surface border-l border-light-outline h-full shadow-2xl flex flex-col text-light-on-surface"
      >
        <div className="px-6 py-4 border-b border-light-outline flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-light-on-surface-muted">
                Alert Details
              </span>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-warning-tint text-on-warning-tint">
                Simulated
              </span>
            </div>
            <h2
              id="alert-drawer-title"
              className="text-[18px] font-semibold text-light-on-surface leading-tight truncate mt-0.5"
            >
              {alert.memberName}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSelectedAlertId(null)}
            aria-label="Close alert details"
            className="w-8 h-8 rounded-lg border border-light-outline flex items-center justify-center text-light-on-surface-muted hover:bg-light-surface-subtle hover:text-light-on-surface cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
          {camera && (
            <div className="rounded-lg overflow-hidden border border-light-outline bg-dark-background">
              <div className="relative aspect-video">
                <CameraFeedImage
                  src={camera.imageUrl}
                  alt={`${camera.name} simulated preview`}
                  offline={camera.status === 'Disconnected'}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40" />
                <div className="absolute top-2.5 left-3 px-2 py-0.5 rounded bg-black/65 text-[10px] font-mono font-semibold text-amber-300">
                  SIMULATED PREVIEW
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-white">
                  <span className="text-[12px] font-semibold">{camera.name}</span>
                  <span className="font-mono text-[11px] tabular-nums">{alert.detectionTime}</span>
                </div>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-light-surface-subtle border border-light-outline">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar
                src={alert.avatarUrl}
                alt={alert.memberName}
                initials={alert.initials}
                size="lg"
                tone={
                  alert.status === 'Expired'
                    ? 'danger'
                    : alert.status === 'Unverified' || alert.status === 'Expiring Soon'
                      ? 'warning'
                      : 'success'
                }
              />
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-light-on-surface truncate">
                  {alert.memberName}
                </div>
                <div className="text-[12px] text-light-on-surface-muted truncate">
                  {alert.planInfo}
                </div>
              </div>
            </div>
            <StatusBadge status={isCameraOfflineAlert ? 'Expired' : alert.status} />
          </div>

          <dl className="grid grid-cols-2 gap-4 text-[13px] border-y border-light-outline py-4">
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Category</dt>
              <dd className="mt-1 font-semibold text-light-on-surface">{alert.category}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Time</dt>
              <dd className="mt-1 font-mono font-medium text-light-on-surface tabular-nums">
                {alert.detectionTime}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Location</dt>
              <dd className="mt-1 font-semibold text-light-on-surface">{alert.cameraLocation}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Confidence</dt>
              <dd className="mt-1 font-mono font-medium text-light-on-surface tabular-nums">
                {isCameraOfflineAlert ? '—' : `${alert.confidence.toFixed(1)}%`}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">ID</dt>
              <dd className="mt-1 font-mono font-medium text-light-on-surface">
                {alert.memberCode ?? 'UNKNOWN'}
              </dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold text-light-on-surface-muted">Status</dt>
              <dd className="mt-1 font-semibold text-light-on-surface">{alert.resolution}</dd>
            </div>
          </dl>

          <div>
            <h3 className="text-[12px] font-semibold text-light-on-surface-muted mb-1.5">Summary</h3>
            <p className="text-[14px] leading-[22px] text-light-on-surface">{alert.summary}</p>
          </div>

          {alert.memberId && !isCameraOfflineAlert && (
            <button
              type="button"
              onClick={() => {
                setSelectedMemberId(alert.memberId!);
                setSelectedAlertId(null);
                navigate('/members');
              }}
              className="w-fit text-[13px] font-semibold text-light-primary hover:underline cursor-pointer"
            >
              Open Member Profile →
            </button>
          )}
        </div>

        <div className="p-6 border-t border-light-outline bg-light-surface-subtle/50 flex flex-col gap-2.5">
          {isCameraOfflineAlert && camera?.status === 'Disconnected' && (
            <button
              type="button"
              onClick={() => {
                reconnectCamera(camera.id);
                setSelectedAlertId(null);
              }}
              className="w-full px-4 py-2.5 rounded-lg bg-status-green text-white text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Reconnect {camera.name}
            </button>
          )}

          {!isCameraOfflineAlert &&
            (alert.status === 'Expired' || alert.status === 'Expiring Soon') &&
            alert.memberId && (
              <button
                type="button"
                onClick={() => renewMember(alert.memberId!, alert.id)}
                className="w-full px-4 py-2.5 rounded-lg bg-status-green text-white text-[13px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Renew Membership &amp; Clear
              </button>
            )}

          {canAct && (
            <div className="grid grid-cols-2 gap-2.5">
              {alert.resolution === 'Open' ? (
                <button
                  type="button"
                  onClick={() => markAlertReviewed(alert.id)}
                  className="px-4 py-2.5 rounded-lg border border-light-outline bg-light-surface text-light-on-surface text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-light-surface-subtle transition-colors cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  Reviewed
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => dismissAlert(alert.id)}
                  className="px-4 py-2.5 rounded-lg border border-light-outline bg-light-surface text-light-on-surface text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-light-surface-subtle transition-colors cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  Dismiss
                </button>
              )}

              <button
                type="button"
                onClick={() => resolveAlert(alert.id)}
                className="px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:bg-primary-20 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Resolve
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setSelectedCameraId(alert.cameraId);
              setSelectedAlertId(null);
              navigate('/live-cameras');
            }}
            className="w-full px-4 py-2 rounded-lg border border-light-outline bg-light-surface text-light-on-surface text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-light-surface-subtle transition-colors cursor-pointer"
          >
            <Video className="w-4 h-4" />
            View {alert.cameraLocation}
          </button>
        </div>
      </aside>
    </div>
  );
}
