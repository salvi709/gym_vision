import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Maximize2,
  Minimize2,
  PanelRightClose,
  PanelRightOpen,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  AlertTriangle,
  WifiOff,
  X,
} from 'lucide-react';
import { useGymVision } from '../hooks/useGymVisionStore';
import { CameraFeed, MembershipStatus, SimulationScenario } from '../types';
import { Avatar } from '../components/Avatar';
import { CameraFeedImage } from '../components/CameraFeedImage';
import { StatusBadge } from '../components/StatusBadge';

type LayoutCount = 1 | 2 | 4;
type StatusFilter = 'All' | 'Active' | 'Expired' | 'Unverified';

function formatClock(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour12: true,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function LiveCamerasPage() {
  const {
    cameras,
    alerts,
    settings,
    kpis,
    selectedCameraId,
    setSelectedCameraId,
    updateCamera,
    reconnectCamera,
    disconnectCamera,
    openAlertDetails,
    triggerScenario,
  } = useGymVision();

  const [layout, setLayout] = useState<LayoutCount>(
    selectedCameraId ? 1 : settings.defaultCameraLayout
  );
  const [paused, setPaused] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [panelOpen, setPanelOpen] = useState(true);
  const [fullscreenCameraId, setFullscreenCameraId] = useState<string | null>(null);
  const [editingCamId, setEditingCamId] = useState<string | null>(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [clock, setClock] = useState(() => formatClock(new Date()));
  const fullscreenRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setClock(formatClock(new Date())), 1000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const activeCameras = useMemo(() => {
    if (layout === 1) {
      const target = cameras.find((c) => c.id === selectedCameraId) ?? cameras[0];
      return target ? [target] : [];
    }
    if (layout === 2) {
      const first = cameras.find((c) => c.id === selectedCameraId) ?? cameras[0];
      const others = cameras.filter((c) => c.id !== first?.id);
      return first ? [first, ...(others[0] ? [others[0]] : [])] : cameras.slice(0, 2);
    }
    return cameras;
  }, [cameras, layout, selectedCameraId]);

  const filteredAlerts = useMemo(() => {
    if (statusFilter === 'All') return alerts;
    return alerts.filter((a) => a.status === statusFilter);
  }, [alerts, statusFilter]);

  const fullscreenCamera = cameras.find((c) => c.id === fullscreenCameraId) ?? null;

  const startRename = (cam: CameraFeed) => {
    setEditingCamId(cam.id);
    setEditNameValue(cam.name);
  };

  const commitRename = (camId: string) => {
    if (editNameValue.trim()) {
      updateCamera(camId, { name: editNameValue.trim() });
    }
    setEditingCamId(null);
  };

  const handleToggleFullscreen = (camId: string) => {
    if (fullscreenCameraId === camId) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      setFullscreenCameraId(null);
      return;
    }
    setFullscreenCameraId(camId);
    if (fullscreenRef.current?.requestFullscreen) {
      fullscreenRef.current.requestFullscreen().catch(() => {});
    }
  };

  const handleScenario = (scenario: SimulationScenario) => {
    const camId = selectedCameraId ?? cameras.find((c) => c.status === 'Connected')?.id;
    const created = triggerScenario(scenario, camId);
    if (created) {
      setSelectedCameraId(created.cameraId);
    }
  };

  const matchesFilter = (status: MembershipStatus) => {
    if (statusFilter === 'All') return true;
    return status === statusFilter;
  };

  const renderCameraCard = (cam: CameraFeed, isLarge = false, inModal = false) => {
    const isOffline = cam.status === 'Disconnected';
    const isEditing = editingCamId === cam.id;
    const visibleOverlays = settings.showOverlaysByDefault
      ? cam.overlays.filter((ov) => matchesFilter(ov.status))
      : [];

    return (
      <article
        key={cam.id}
        className={`rounded-xl overflow-hidden border bg-dark-surface flex flex-col transition-colors ${
          selectedCameraId === cam.id && !inModal
            ? 'border-primary-80/80'
            : 'border-dark-outline hover:border-dark-outline-strong'
        }`}
      >
        {/* Video Viewport */}
        <div
          onClick={() => setSelectedCameraId(cam.id)}
          className={`relative w-full bg-dark-background overflow-hidden flex items-center justify-center cursor-pointer ${
            inModal
              ? 'aspect-video max-h-[75vh]'
              : isLarge
                ? 'aspect-video min-h-[280px] sm:min-h-[420px]'
                : 'aspect-video'
          }`}
        >
          <CameraFeedImage
            src={cam.imageUrl}
            alt={`${cam.name} simulated preview`}
            offline={isOffline}
            className={paused && !isOffline ? 'opacity-75' : ''}
          />

          {/* Subtle scanning shimmer */}
          {!isOffline && !paused && (
            <div className="pointer-events-none absolute inset-x-0 h-14 bg-gradient-to-b from-transparent via-white/[0.045] to-transparent animate-scan-line" />
          )}

          {/* Top Scrim */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/85 via-black/40 to-transparent" />

          {/* Header Overlay */}
          <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0" onClick={(e) => e.stopPropagation()}>
              <span
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  isOffline
                    ? 'bg-status-red'
                    : paused
                      ? 'bg-status-amber'
                      : 'bg-status-green'
                }`}
              />
              {isEditing ? (
                <div className="flex items-center gap-1">
                  <input
                    autoFocus
                    type="text"
                    value={editNameValue}
                    onChange={(e) => setEditNameValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') commitRename(cam.id);
                      if (e.key === 'Escape') setEditingCamId(null);
                    }}
                    className="px-2 py-0.5 rounded bg-dark-surface-elevated border border-primary-80 text-[12px] font-semibold text-white w-36 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => commitRename(cam.id)}
                    aria-label="Save camera name"
                    className="p-1 rounded bg-status-green text-white cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCamId(null)}
                    aria-label="Cancel rename"
                    className="p-1 rounded bg-dark-surface-elevated text-dark-on-surface-muted cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-[13px] font-semibold text-white truncate">{cam.name}</span>
                  <button
                    type="button"
                    onClick={() => startRename(cam)}
                    title="Edit camera name"
                    aria-label={`Edit ${cam.name} name`}
                    className="p-1 rounded text-white/60 hover:text-white hover:bg-black/40 cursor-pointer transition-colors"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
              )}

              <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-black/60 font-mono text-[10px] font-semibold text-amber-300 shrink-0">
                SIMULATED
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono text-[11px] text-white/90 tabular-nums bg-black/60 px-2 py-0.5 rounded">
                {isOffline ? 'OFFLINE' : paused ? 'PAUSED' : clock}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggleFullscreen(cam.id);
                }}
                aria-label={inModal ? 'Exit fullscreen' : `Fullscreen ${cam.name}`}
                className="w-7 h-7 rounded bg-black/60 hover:bg-black/85 text-white flex items-center justify-center cursor-pointer transition-colors"
              >
                {inModal ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Detection Bounding-Box Overlays */}
          {!isOffline &&
            visibleOverlays.map((ov) => {
              const borderClass =
                ov.status === 'Expired'
                  ? 'border-status-red bg-status-red/12'
                  : ov.status === 'Unverified'
                    ? 'border-status-amber bg-status-amber/12'
                    : 'border-status-green bg-status-green/12';
              const headerClass =
                ov.status === 'Expired'
                  ? 'bg-status-red text-white'
                  : ov.status === 'Unverified'
                    ? 'bg-status-amber text-primary-navy'
                    : 'bg-status-green text-white';

              return (
                <div
                  key={ov.id}
                  style={{
                    top: ov.top,
                    left: ov.left,
                    width: ov.width,
                    height: ov.height,
                  }}
                  className={`pointer-events-none absolute border-2 rounded-md ${borderClass}`}
                >
                  <div
                    className={`absolute -top-11 left-0 px-2 py-1 rounded-md text-[10px] leading-tight whitespace-nowrap shadow-md ${headerClass}`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      <span>{ov.label}</span>
                      {settings.showConfidenceByDefault && (
                        <span className="font-mono tabular-nums opacity-95">
                          {ov.confidence.toFixed(0)}%
                        </span>
                      )}
                    </div>
                    <div className="font-mono text-[9px] opacity-90">
                      {ov.status} · {ov.timestamp}
                    </div>
                  </div>
                </div>
              );
            })}

          {/* Disconnected State */}
          {isOffline && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-dark-background/70 px-4 text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-danger-dark-tint text-on-danger-dark-tint text-[12px] font-semibold">
                <WifiOff className="w-4 h-4" />
                Camera Disconnected (Simulated)
              </div>
              <p className="text-[12px] text-dark-on-surface-muted">{cam.location}</p>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  reconnectCamera(cam.id);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-status-green text-white text-[12px] font-semibold hover:opacity-95 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Reconnect Camera
              </button>
            </div>
          )}

          {/* Bottom Scrim */}
          {!isOffline && (
            <>
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/80 to-transparent" />
              <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] text-white/90">
                <span className="truncate">{cam.location}</span>
                <span className="font-mono tabular-nums shrink-0 ml-2">
                  {cam.resolution} · {paused ? '0' : cam.fps} FPS
                </span>
              </div>
            </>
          )}
        </div>

        {/* Footer Strip */}
        <div className="px-3.5 py-2.5 border-t border-dark-outline bg-dark-surface flex items-center justify-between gap-2 text-[12px]">
          <span className="text-dark-on-surface-muted tabular-nums">
            {isOffline ? 'Signal paused · Simulated' : `${cam.peopleInView} visible · Demo feed`}
          </span>

          {isOffline ? (
            <button
              type="button"
              onClick={() => reconnectCamera(cam.id)}
              className="px-2.5 py-1 rounded-md bg-dark-surface-elevated border border-dark-outline-strong text-[11px] font-semibold text-dark-on-surface hover:bg-dark-primary cursor-pointer"
            >
              Reconnect
            </button>
          ) : (
            <button
              type="button"
              onClick={() => disconnectCamera(cam.id)}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold text-dark-on-surface-muted hover:text-on-danger-dark-tint hover:bg-danger-dark-tint transition-colors cursor-pointer"
            >
              Disconnect
            </button>
          )}
        </div>
      </article>
    );
  };

  return (
    <div className="flex flex-col gap-4 w-full max-w-[1440px] mx-auto text-dark-on-surface">
      {/* Main Control Bar */}
      <div className="p-3.5 sm:p-4 rounded-xl bg-dark-surface border border-dark-outline flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-dark-tint text-on-success-dark-tint text-[12px] font-semibold tabular-nums">
            <span className="w-1.5 h-1.5 rounded-full bg-status-green" />
            {kpis.connectedCamerasCount} Connected
          </span>
          {kpis.disconnectedCamerasCount > 0 && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-danger-dark-tint text-on-danger-dark-tint text-[12px] font-semibold tabular-nums">
              {kpis.disconnectedCamerasCount} Offline
            </span>
          )}
          <span className="px-2.5 py-1 rounded-md bg-warning-dark-tint text-on-warning-dark-tint text-[11px] font-semibold">
            Simulated Monitoring Demo
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 1 / 2 / 4 Camera Layout Switcher */}
          <div className="inline-flex items-center p-1 rounded-lg bg-dark-background border border-dark-outline">
            {([1, 2, 4] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setLayout(cnt)}
                className={`px-3 py-1 rounded-md text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  layout === cnt
                    ? 'bg-dark-surface-elevated text-dark-on-surface'
                    : 'text-dark-on-surface-muted hover:text-dark-on-surface'
                }`}
              >
                {cnt} Cam{cnt > 1 ? 's' : ''}
              </button>
            ))}
          </div>

          {/* Filter by Status */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            aria-label="Filter detections by membership status"
            className="px-3 py-1.5 rounded-lg border border-dark-outline bg-dark-background text-[12px] font-semibold text-dark-on-surface focus:outline-none focus:border-primary-80 cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active Only</option>
            <option value="Expired">Expired Only</option>
            <option value="Unverified">Unverified Only</option>
          </select>

          {/* Pause / Resume */}
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              paused
                ? 'bg-warning-dark-tint border-status-amber/50 text-on-warning-dark-tint'
                : 'bg-dark-background border-dark-outline text-dark-on-surface hover:bg-dark-surface-elevated'
            }`}
          >
            {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
            {paused ? 'Resume' : 'Pause'}
          </button>

          {/* Toggle Activity Panel */}
          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dark-outline bg-dark-background text-[12px] font-semibold text-dark-on-surface hover:bg-dark-surface-elevated transition-colors cursor-pointer whitespace-nowrap"
          >
            {panelOpen ? (
              <>
                <PanelRightClose className="w-3.5 h-3.5" />
                Hide Panel
              </>
            ) : (
              <>
                <PanelRightOpen className="w-3.5 h-3.5" />
                Activity Panel
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Demo Scenario Controls */}
      <div className="px-4 py-2.5 rounded-xl bg-dark-surface/80 border border-dark-outline flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] font-semibold text-dark-on-surface-muted">
          Demo Mode — Trigger a simulated event:
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleScenario('active')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-success-dark-tint text-on-success-dark-tint text-[11px] font-semibold hover:opacity-90 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            Active Member
          </button>
          <button
            type="button"
            onClick={() => handleScenario('expired')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-danger-dark-tint text-on-danger-dark-tint text-[11px] font-semibold hover:opacity-90 cursor-pointer"
          >
            <ShieldX className="w-3.5 h-3.5" />
            Expired Member
          </button>
          <button
            type="button"
            onClick={() => handleScenario('unverified')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-warning-dark-tint text-on-warning-dark-tint text-[11px] font-semibold hover:opacity-90 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Unverified Face
          </button>
          <button
            type="button"
            onClick={() => handleScenario('camera-offline')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-dark-surface-elevated border border-dark-outline-strong text-dark-on-surface text-[11px] font-semibold hover:bg-dark-primary cursor-pointer"
          >
            <WifiOff className="w-3.5 h-3.5" />
            Disconnect Camera
          </button>
        </div>
      </div>

      {/* Cameras + Optional Side Activity Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className={`${panelOpen ? 'xl:col-span-8' : 'xl:col-span-12'} flex flex-col gap-4`}>
          <div
            className={`grid gap-4 ${
              layout === 1
                ? 'grid-cols-1'
                : layout === 2
                  ? 'grid-cols-1 md:grid-cols-2'
                  : 'grid-cols-1 md:grid-cols-2'
            }`}
          >
            {activeCameras.map((cam) => renderCameraCard(cam, layout === 1))}
          </div>

          {layout !== 4 && cameras.length > layout && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {cameras.map((cam) => {
                const selected = activeCameras.some((a) => a.id === cam.id);
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => setSelectedCameraId(cam.id)}
                    className={`p-2.5 rounded-lg border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'bg-dark-surface-elevated border-primary-80 text-dark-on-surface'
                        : 'bg-dark-surface border-dark-outline text-dark-on-surface-muted hover:text-dark-on-surface'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[12px] font-semibold truncate">{cam.name}</span>
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          cam.status === 'Connected' ? 'bg-status-green' : 'bg-status-red'
                        }`}
                      />
                    </div>
                    <span className="text-[11px] opacity-75 truncate block">{cam.location}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Collapsible Activity Panel */}
        {panelOpen && (
          <aside className="xl:col-span-4 rounded-xl bg-dark-surface border border-dark-outline overflow-hidden flex flex-col">
            <div className="px-4 py-3.5 border-b border-dark-outline flex items-center justify-between gap-2">
              <div>
                <h2 className="text-[15px] font-semibold text-dark-on-surface">
                  Recent Detections &amp; Alerts
                </h2>
                <p className="text-[12px] text-dark-on-surface-muted">
                  Click any item for details
                </p>
              </div>
              <span className="font-mono text-[11px] text-dark-on-surface-muted tabular-nums">
                {filteredAlerts.length}
              </span>
            </div>

            <div className="divide-y divide-dark-outline max-h-[600px] overflow-y-auto">
              {filteredAlerts.length === 0 ? (
                <div className="p-8 text-center text-[13px] text-dark-on-surface-muted">
                  No detections match &ldquo;{statusFilter}&rdquo;.
                </div>
              ) : (
                filteredAlerts.map((alert) => (
                  <button
                    key={alert.id}
                    type="button"
                    onClick={() => openAlertDetails(alert)}
                    className="w-full px-4 py-3.5 flex items-start gap-3 text-left hover:bg-dark-surface-elevated transition-colors cursor-pointer"
                  >
                    <Avatar
                      src={alert.avatarUrl}
                      alt={alert.memberName}
                      initials={alert.initials}
                      size="md"
                      dark
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-semibold text-dark-on-surface truncate">
                          {alert.memberName}
                        </span>
                        <span className="font-mono text-[11px] text-dark-on-surface-muted tabular-nums shrink-0">
                          {alert.detectionTime}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <span className="text-[12px] text-dark-on-surface-muted truncate">
                          {alert.cameraLocation}
                          {alert.category !== 'Camera Offline'
                            ? ` · ${alert.confidence.toFixed(0)}%`
                            : ''}
                        </span>
                        <StatusBadge status={alert.status} dark />
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>
        )}
      </div>

      {/* Fullscreen Camera Modal */}
      {fullscreenCamera && (
        <div
          ref={fullscreenRef}
          className="fixed inset-0 z-[60] bg-dark-background/95 p-4 sm:p-8 flex flex-col justify-center"
        >
          <div className="max-w-6xl w-full mx-auto flex flex-col gap-3">
            <div className="flex items-center justify-between text-dark-on-surface">
              <div>
                <h2 className="text-[18px] font-semibold">{fullscreenCamera.name}</h2>
                <p className="text-[12px] text-dark-on-surface-muted">
                  {fullscreenCamera.location} · Fullscreen Simulated Preview
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleToggleFullscreen(fullscreenCamera.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-dark-surface-elevated border border-dark-outline-strong text-[12px] font-semibold text-dark-on-surface cursor-pointer"
              >
                <Minimize2 className="w-4 h-4" />
                Exit Fullscreen
              </button>
            </div>
            {renderCameraCard(fullscreenCamera, true, true)}
          </div>
        </div>
      )}
    </div>
  );
}
