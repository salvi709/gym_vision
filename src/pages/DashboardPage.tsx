import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  ShieldX,
  UserCheck,
  Users,
  Video,
  WifiOff,
} from 'lucide-react';
import { EXPIRY_TREND_DATA } from '../data/mockData';
import { useGymVision } from '../hooks/useGymVisionStore';
import { formatExpiryRelative, formatShortDate } from '../utils/format';
import { Avatar } from '../components/Avatar';
import { StatusBadge } from '../components/StatusBadge';

export function DashboardPage() {
  const navigate = useNavigate();
  const {
    kpis,
    members,
    alerts,
    activities,
    cameras,
    settings,
    openAlertDetails,
    renewMember,
    reconnectCamera,
    triggerScenario,
    setSelectedMemberId,
    setSelectedCameraId,
  } = useGymVision();

  const activePct = kpis.totalMembers > 0 ? (kpis.activeMemberships / kpis.totalMembers) * 100 : 0;

  const pieData = [
    { name: 'Active', value: kpis.activeMemberships, color: '#16A36A', filter: 'Active' },
    { name: 'Expired', value: kpis.expiredMemberships, color: '#DC4C4C', filter: 'Expired' },
    { name: 'Expiring Soon', value: kpis.expiringSoonCount, color: '#E6A23C', filter: 'Expiring Soon' },
  ];

  const trendData = useMemo(
    () =>
      EXPIRY_TREND_DATA.map((pt, idx) =>
        idx === EXPIRY_TREND_DATA.length - 1
          ? {
              ...pt,
              active: kpis.activeMemberships,
              expired: kpis.expiredMemberships,
              expiring: kpis.expiringSoonCount,
            }
          : pt
      ),
    [kpis.activeMemberships, kpis.expiredMemberships, kpis.expiringSoonCount]
  );

  const importantAlerts = useMemo(
    () =>
      alerts
        .filter((a) => a.resolution === 'Open' || a.resolution === 'Reviewed')
        .slice(0, 4),
    [alerts]
  );

  const upcomingExpirations = useMemo(
    () =>
      members
        .filter((m) => m.status === 'Expiring Soon' || m.status === 'Expired')
        .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
        .slice(0, 4),
    [members]
  );

  const getActivityMeta = (type: string) => {
    switch (type) {
      case 'expired':
        return { icon: ShieldX, dot: 'bg-status-red text-white' };
      case 'unverified':
        return { icon: AlertTriangle, dot: 'bg-status-amber text-primary-navy' };
      case 'renewed':
        return { icon: RefreshCw, dot: 'bg-status-green text-white' };
      case 'camera':
        return { icon: WifiOff, dot: 'bg-status-red text-white' };
      case 'detected':
        return { icon: ScanFace, dot: 'bg-primary-navy text-white' };
      default:
        return { icon: UserCheck, dot: 'bg-primary-40 text-white' };
    }
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-[1260px] mx-auto">
      {/* Compact Welcome & Primary CTA Banner */}
      <section className="rounded-xl bg-gradient-to-r from-primary-navy via-[#1E2F49] to-[#17243A] text-white p-5 sm:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[12px] font-semibold text-primary-80">
              {settings.general.gymName}
            </span>
            <span className="text-primary-40">·</span>
            <span className="inline-flex items-center gap-1.5 text-[12px] text-white/85">
              <span className="w-2 h-2 rounded-full bg-status-green" />
              {kpis.connectedCamerasCount} of {cameras.length} simulated cameras active
            </span>
          </div>
          <h2 className="text-[22px] sm:text-[24px] font-bold tracking-[-0.35px] leading-tight">
            {kpis.openAlertsCount > 0
              ? `${kpis.openAlertsCount} important alert${kpis.openAlertsCount === 1 ? '' : 's'} need attention`
              : 'All clear across your facility'}
          </h2>
          <p className="text-[13px] text-white/75">
            Simulated monitoring prototype — use Demo Mode triggers to preview live events.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => navigate('/live-cameras')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-status-green text-white text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer shadow-sm whitespace-nowrap"
          >
            <Video className="w-4 h-4" />
            View Live Cameras
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Top 4 Summary Cards */}
      <section aria-label="Summary cards" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch">
        <article
          onClick={() => navigate('/members')}
          className="bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] hover:border-primary-80 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface-muted">
              Total Members
            </span>
            <span className="w-9 h-9 rounded-lg bg-primary-95 text-primary-navy flex items-center justify-center shrink-0">
              <Users className="w-[18px] h-[18px]" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[32px] font-bold leading-none tracking-[-0.6px] text-light-on-surface tabular-nums">
              {kpis.totalMembers.toLocaleString()}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-success-tint text-on-success-tint tabular-nums">
              +4.2% mo
            </span>
          </div>
          <p className="text-[12px] text-light-on-surface-muted group-hover:text-light-on-surface transition-colors">
            View full member directory →
          </p>
        </article>

        <article
          onClick={() => navigate('/members?status=Active')}
          className="bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] hover:border-status-green/50 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface-muted">
              Active Memberships
            </span>
            <span className="w-9 h-9 rounded-lg bg-success-tint text-status-green flex items-center justify-center shrink-0">
              <ShieldCheck className="w-[18px] h-[18px]" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[32px] font-bold leading-none tracking-[-0.6px] text-light-on-surface tabular-nums">
              {kpis.activeMemberships.toLocaleString()}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-success-tint text-on-success-tint tabular-nums">
              {activePct.toFixed(1)}%
            </span>
          </div>
          <p className="text-[12px] text-light-on-surface-muted group-hover:text-light-on-surface transition-colors">
            In good standing for entry →
          </p>
        </article>

        <article
          onClick={() => navigate('/members?status=Expired')}
          className="bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] hover:border-status-red/50 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface-muted">
              Expired Memberships
            </span>
            <span className="w-9 h-9 rounded-lg bg-danger-tint text-status-red flex items-center justify-center shrink-0">
              <ShieldX className="w-[18px] h-[18px]" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[32px] font-bold leading-none tracking-[-0.6px] text-light-on-surface tabular-nums">
              {kpis.expiredMemberships.toLocaleString()}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-warning-tint text-on-warning-tint tabular-nums">
              {kpis.expiringSoonCount} soon
            </span>
          </div>
          <p className="text-[12px] text-light-on-surface-muted group-hover:text-light-on-surface transition-colors">
            Review &amp; renew expired plans →
          </p>
        </article>

        <article
          onClick={() => navigate('/live-cameras')}
          className="bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] hover:border-primary-80 transition-all cursor-pointer flex flex-col justify-between gap-3 group"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface-muted">
              Today&apos;s Entries
            </span>
            <span className="w-9 h-9 rounded-lg bg-light-surface-subtle text-primary-navy flex items-center justify-center shrink-0">
              <Activity className="w-[18px] h-[18px]" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[32px] font-bold leading-none tracking-[-0.6px] text-light-on-surface tabular-nums">
              {kpis.todayEntries.toLocaleString()}
            </span>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-light-surface-subtle text-light-on-surface-subtle tabular-nums">
              {kpis.currentlyInGym} inside
            </span>
          </div>
          <p className="text-[12px] text-light-on-surface-muted group-hover:text-light-on-surface transition-colors">
            Peak rush around 08:30 AM →
          </p>
        </article>
      </section>

      {/* Important Alerts + Recent Activity Timeline */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Important Alerts */}
        <article className="lg:col-span-7 bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] flex flex-col gap-4">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-light-on-surface">
                Important Alerts
              </h2>
              <p className="text-[13px] text-light-on-surface-muted">
                Expired entries, upcoming renewals &amp; camera status
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => triggerScenario('expired')}
                className="px-2.5 py-1 rounded-md border border-light-outline bg-light-surface-subtle hover:bg-danger-tint hover:text-on-danger-tint text-[11px] font-semibold text-light-on-surface-subtle transition-colors cursor-pointer"
                title="Trigger a simulated expired member detection"
              >
                + Demo Expired
              </button>
              <button
                type="button"
                onClick={() => triggerScenario('unverified')}
                className="px-2.5 py-1 rounded-md border border-light-outline bg-light-surface-subtle hover:bg-warning-tint hover:text-on-warning-tint text-[11px] font-semibold text-light-on-surface-subtle transition-colors cursor-pointer"
                title="Trigger a simulated unverified face detection"
              >
                + Demo Unverified
              </button>
            </div>
          </header>

          {importantAlerts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-2 py-10 rounded-lg border border-dashed border-light-outline text-center">
              <CheckCircle2 className="w-7 h-7 text-status-green" />
              <p className="text-[14px] font-semibold text-light-on-surface">No active alerts</p>
              <p className="text-[12px] text-light-on-surface-muted">
                Use the demo buttons above or open Live Cameras to simulate scenarios.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5">
              {importantAlerts.map((alert) => {
                const isCam = alert.category === 'Camera Offline';
                const isExpiring = alert.category === 'Membership Expiring';
                const isUnverified = alert.category === 'Unknown Identity' || alert.category === 'Low Confidence';

                const iconWrap = isCam || alert.status === 'Expired'
                  ? 'bg-danger-tint text-status-red'
                  : 'bg-warning-tint text-status-amber';
                const Icon = isCam
                  ? WifiOff
                  : isExpiring
                    ? CalendarClock
                    : isUnverified
                      ? AlertTriangle
                      : ShieldX;

                return (
                  <div
                    key={alert.id}
                    className="p-3.5 rounded-lg border border-light-outline hover:border-light-outline-strong bg-light-surface flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                  >
                    <div
                      onClick={() => openAlertDetails(alert)}
                      className="flex items-start gap-3 min-w-0 cursor-pointer flex-1"
                    >
                      <span className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${iconWrap}`}>
                        <Icon className="w-[18px] h-[18px]" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[14px] font-semibold text-light-on-surface truncate">
                            {alert.memberName}
                          </span>
                          <span className="text-[11px] font-medium text-light-on-surface-muted">
                            · {alert.category}
                          </span>
                        </div>
                        <p className="text-[12px] text-light-on-surface-muted mt-0.5 line-clamp-1">
                          {alert.cameraLocation} · {alert.detectionTime} · Simulated
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-12 sm:pl-0">
                      {isCam ? (
                        <button
                          type="button"
                          onClick={() => reconnectCamera(alert.cameraId)}
                          className="px-3 py-1.5 rounded-lg bg-status-green text-white text-[12px] font-semibold hover:opacity-95 cursor-pointer"
                        >
                          Reconnect
                        </button>
                      ) : (alert.status === 'Expired' || alert.status === 'Expiring Soon') &&
                        alert.memberId ? (
                        <button
                          type="button"
                          onClick={() => renewMember(alert.memberId!, alert.id)}
                          className="px-3 py-1.5 rounded-lg bg-light-primary text-white text-[12px] font-semibold hover:bg-primary-20 cursor-pointer"
                        >
                          Renew
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => openAlertDetails(alert)}
                        className="px-2.5 py-1.5 rounded-lg border border-light-outline text-[12px] font-semibold text-light-on-surface hover:bg-light-surface-subtle cursor-pointer"
                      >
                        Details
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>

        {/* Recent Activity Timeline */}
        <article className="lg:col-span-5 bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] flex flex-col gap-4">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="text-[16px] font-semibold text-light-on-surface">
                Recent Activity
              </h2>
              <p className="text-[13px] text-light-on-surface-muted">
                Latest simulated entries &amp; updates
              </p>
            </div>
          </header>

          <ol className="relative flex flex-col gap-3.5 pl-1">
            <span
              aria-hidden="true"
              className="absolute left-[15px] top-3 bottom-3 w-px bg-light-outline"
            />
            {activities.slice(0, 6).map((item) => {
              const meta = getActivityMeta(item.type);
              const Icon = meta.icon;
              return (
                <li key={item.id} className="relative flex items-start gap-3">
                  <span
                    className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${meta.dot}`}
                  >
                    <Icon className="w-3 h-3" />
                  </span>
                  <div className="flex-1 min-w-0 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[13px] font-semibold text-light-on-surface block truncate">
                        {item.memberName}
                      </span>
                      <span className="text-[12px] text-light-on-surface-muted block truncate">
                        {item.description}
                        {item.cameraName ? ` · ${item.cameraName}` : ''}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-light-on-surface-muted tabular-nums shrink-0 pt-0.5">
                      {item.time}
                    </span>
                  </div>
                </li>
              );
            })}
          </ol>
        </article>
      </section>

      {/* Membership Overview: Active vs Expired + Expiry Trends */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Donut Overview */}
        <article className="lg:col-span-5 bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] flex flex-col justify-between gap-4">
          <header>
            <h2 className="text-[16px] font-semibold text-light-on-surface">
              Membership Overview
            </h2>
            <p className="text-[13px] text-light-on-surface-muted">
              Active vs. expired &amp; expiring soon
            </p>
          </header>

          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="relative w-36 h-36 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={46}
                    outerRadius={64}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {pieData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={entry.color}
                        className="cursor-pointer outline-none"
                        onClick={() => navigate(`/members?status=${encodeURIComponent(entry.filter)}`)}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E1E2EA',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[20px] font-bold text-light-on-surface tabular-nums leading-tight">
                  {Math.round(activePct)}%
                </span>
                <span className="text-[11px] font-semibold text-light-on-surface-muted">
                  Active
                </span>
              </div>
            </div>

            <div className="flex-1 w-full flex flex-col gap-2">
              {pieData.map((item) => (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => navigate(`/members?status=${encodeURIComponent(item.filter)}`)}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-light-surface-subtle transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-[13px] font-medium text-light-on-surface">
                      {item.name}
                    </span>
                  </span>
                  <span className="text-[13px] font-bold text-light-on-surface tabular-nums">
                    {item.value.toLocaleString()}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </article>

        {/* Expiry Trends AreaChart */}
        <article className="lg:col-span-7 bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-light-on-surface">
                Membership Expiry Trends
              </h2>
              <p className="text-[13px] text-light-on-surface-muted">
                Expired vs. upcoming expirations over the past 6 months
              </p>
            </div>
          </header>

          <div className="h-[195px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="expiredGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#DC4C4C" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#DC4C4C" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="expiringGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E6A23C" stopOpacity={0.24} />
                    <stop offset="100%" stopColor="#E6A23C" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E1E2EA" vertical={false} />
                <XAxis dataKey="period" tick={{ fill: '#5C5E65', fontSize: 11, fontWeight: 600 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5C5E65', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E1E2EA',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="expired"
                  name="Expired"
                  stroke="#DC4C4C"
                  strokeWidth={2}
                  fill="url(#expiredGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="expiring"
                  name="Expiring Soon"
                  stroke="#E6A23C"
                  strokeWidth={2}
                  fill="url(#expiringGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      {/* Upcoming Expirations + Quick Camera Health */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <article className="lg:col-span-7 bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-light-on-surface">
                Upcoming Membership Expirations
              </h2>
              <p className="text-[13px] text-light-on-surface-muted">
                Quickly renew expiring or overdue accounts
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/members?status=Expiring%20Soon')}
              className="text-[12px] font-semibold text-light-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              See all →
            </button>
          </header>

          <div className="divide-y divide-light-outline border border-light-outline rounded-lg overflow-hidden">
            {upcomingExpirations.length === 0 ? (
              <div className="p-6 text-center text-[13px] text-light-on-surface-muted">
                No expired or upcoming memberships right now.
              </div>
            ) : (
              upcomingExpirations.map((m) => (
                <div
                  key={m.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 bg-light-surface hover:bg-light-surface-subtle/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedMemberId(m.id);
                      navigate('/members');
                    }}
                    className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                  >
                    <Avatar
                      src={m.avatarUrl}
                      alt={m.name}
                      initials={m.initials}
                      size="sm"
                      tone={m.status === 'Expired' ? 'danger' : 'warning'}
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-semibold text-light-on-surface truncate hover:underline">
                        {m.name}
                      </div>
                      <div className="text-[12px] text-light-on-surface-muted truncate">
                        {m.plan} · {formatShortDate(m.expiryDate, settings.general.dateFormat)}
                        {formatExpiryRelative(m.expiryDate)
                          ? ` (${formatExpiryRelative(m.expiryDate)})`
                          : ''}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="hidden sm:inline-flex">
                      <StatusBadge status={m.status} />
                    </span>
                    <button
                      type="button"
                      onClick={() => renewMember(m.id)}
                      className="px-3 py-1.5 rounded-lg bg-status-green text-white text-[12px] font-semibold hover:opacity-95 cursor-pointer"
                    >
                      Renew
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </article>

        {/* Camera Snapshot Summary */}
        <article className="lg:col-span-5 bg-light-surface border border-light-outline rounded-xl p-5 shadow-[0_1px_2px_rgba(23,36,58,0.04)] flex flex-col gap-4">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-light-on-surface">
                Camera Status
              </h2>
              <p className="text-[13px] text-light-on-surface-muted">
                {kpis.connectedCamerasCount} connected · {kpis.disconnectedCamerasCount} offline
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/live-cameras')}
              className="text-[12px] font-semibold text-light-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              Open Wall →
            </button>
          </header>

          <div className="divide-y divide-light-outline border border-light-outline rounded-lg overflow-hidden">
            {cameras.map((cam) => {
              const online = cam.status === 'Connected';
              return (
                <div
                  key={cam.id}
                  className="px-4 py-3 flex items-center justify-between gap-3 bg-light-surface hover:bg-light-surface-subtle/60 transition-colors"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCameraId(cam.id);
                      navigate('/live-cameras');
                    }}
                    className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
                  >
                    <span
                      className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                        online ? 'bg-status-green' : 'bg-status-red'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-light-on-surface truncate">
                        {cam.name}
                      </div>
                      <div className="text-[11px] text-light-on-surface-muted truncate">
                        {cam.location}
                      </div>
                    </div>
                  </button>

                  {online ? (
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-success-tint text-on-success-tint shrink-0">
                      Live (Demo)
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => reconnectCamera(cam.id)}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-md bg-danger-tint text-on-danger-tint hover:bg-status-red hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      Reconnect
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </article>
      </section>
    </div>
  );
}
