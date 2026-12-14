import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowUpDown,
  Clock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { Avatar } from '../components/Avatar';
import { ConfirmModal } from '../components/ConfirmModal';
import { MemberDetailDrawer } from '../components/MemberDetailDrawer';
import { MemberFormModal } from '../components/MemberFormModal';
import { StatusBadge } from '../components/StatusBadge';
import { MemberFormInput, useGymVision } from '../hooks/useGymVisionStore';
import { Member, MembershipStatus } from '../types';
import { formatExpiryRelative, formatShortDate } from '../utils/format';

type StatusFilter = 'All' | 'Active' | 'Expired' | 'Expiring Soon';
type SortOption =
  | 'expiry-asc'
  | 'expiry-desc'
  | 'name-asc'
  | 'name-desc'
  | 'id-asc';

const FILTER_TABS: StatusFilter[] = ['All', 'Active', 'Expired', 'Expiring Soon'];

function parseStatusParam(raw: string | null): StatusFilter {
  if (!raw) return 'All';
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'active') return 'Active';
  if (normalized === 'expired') return 'Expired';
  if (normalized === 'expiring soon' || normalized === 'expiring' || normalized === 'upcoming') {
    return 'Expiring Soon';
  }
  return 'All';
}

export function MembersPage() {
  const {
    members,
    settings,
    kpis,
    selectedMemberId,
    setSelectedMemberId,
    addMember,
    updateMember,
    deleteMember,
    renewMember,
    changeMemberPlan,
    toggleFaceEnrollment,
  } = useGymVision();

  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>(() =>
    parseStatusParam(searchParams.get('status'))
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('expiry-asc');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);

  useEffect(() => {
    const paramStatus = searchParams.get('status');
    if (paramStatus !== null) {
      setStatusFilter(parseStatusParam(paramStatus));
    }
  }, [searchParams]);

  const handleFilterChange = (next: StatusFilter) => {
    setStatusFilter(next);
    const updated = new URLSearchParams(searchParams);
    if (next === 'All') {
      updated.delete('status');
    } else {
      updated.set('status', next);
    }
    setSearchParams(updated, { replace: true });
  };

  const selectedMember = useMemo(
    () => members.find((m) => m.id === selectedMemberId) ?? null,
    [members, selectedMemberId]
  );

  const counts = useMemo(() => {
    const active = members.filter((m) => m.status === 'Active').length;
    const expired = members.filter((m) => m.status === 'Expired').length;
    const expiringSoon = members.filter((m) => m.status === 'Expiring Soon').length;
    return { total: members.length, active, expired, expiringSoon };
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = members.filter((m) => {
      if (statusFilter !== 'All' && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        m.memberId.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'expiry-asc':
          return a.expiryDate.localeCompare(b.expiryDate);
        case 'expiry-desc':
          return b.expiryDate.localeCompare(a.expiryDate);
        case 'name-asc':
          return a.name.localeCompare(b.name);
        case 'name-desc':
          return b.name.localeCompare(a.name);
        case 'id-asc':
          return a.memberId.localeCompare(b.memberId);
        default:
          return 0;
      }
    });
  }, [members, statusFilter, searchQuery, sortBy]);

  const handleOpenAdd = () => {
    setEditingMember(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (member: Member) => {
    setEditingMember(member);
    setFormOpen(true);
  };

  const handleFormSubmit = (data: MemberFormInput) => {
    if (editingMember) {
      updateMember(editingMember.id, data);
    } else {
      addMember(data);
    }
  };

  const handleConfirmDelete = () => {
    if (!memberToDelete) return;
    deleteMember(memberToDelete.id);
    setMemberToDelete(null);
  };

  const summaryCards: Array<{
    key: StatusFilter;
    label: string;
    value: number;
    sublabel: string;
    icon: typeof Users;
    accentClass: string;
    iconBgClass: string;
  }> = [
    {
      key: 'All',
      label: 'Total Members',
      value: kpis.totalMembers,
      sublabel: `${counts.total} in sample directory`,
      icon: Users,
      accentClass: 'text-light-on-surface',
      iconBgClass: 'bg-light-surface-subtle text-primary-navy',
    },
    {
      key: 'Active',
      label: 'Active',
      value: kpis.activeMemberships,
      sublabel: `${counts.active} shown here`,
      icon: UserCheck,
      accentClass: 'text-on-success-tint',
      iconBgClass: 'bg-success-tint text-status-green',
    },
    {
      key: 'Expired',
      label: 'Expired',
      value: kpis.expiredMemberships,
      sublabel: `${counts.expired} need renewal`,
      icon: ShieldAlert,
      accentClass: 'text-on-danger-tint',
      iconBgClass: 'bg-danger-tint text-status-red',
    },
    {
      key: 'Expiring Soon',
      label: 'Expiring Soon',
      value: kpis.expiringSoonCount,
      sublabel: `${counts.expiringSoon} upcoming`,
      icon: Clock,
      accentClass: 'text-on-warning-tint',
      iconBgClass: 'bg-warning-tint text-status-amber',
    },
  ];

  const tabCount = (tab: StatusFilter) => {
    if (tab === 'All') return counts.total;
    if (tab === 'Active') return counts.active;
    if (tab === 'Expired') return counts.expired;
    return counts.expiringSoon;
  };

  const getAvatarTone = (status: MembershipStatus) => {
    if (status === 'Expired') return 'danger';
    if (status === 'Expiring Soon' || status === 'Unverified') return 'warning';
    return 'neutral';
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-light-on-surface">
            Members
          </h1>
          <p className="mt-1 text-[13px] text-light-on-surface-muted">
            Manage gym members, plans, renewals, and expiry dates in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAdd}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-primary-20 transition-colors cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Top 4 Clickable Summary Cards */}
      <section aria-label="Member summary" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {summaryCards.map((card) => {
          const Icon = card.icon;
          const isSelected = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              onClick={() => handleFilterChange(card.key)}
              className={`text-left p-5 rounded-xl bg-light-surface border transition-all cursor-pointer ${
                isSelected
                  ? 'border-primary-navy ring-2 ring-primary-navy/10 shadow-sm'
                  : 'border-light-outline hover:border-light-outline-strong'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-[12px] font-semibold text-light-on-surface-muted">
                    {card.label}
                  </div>
                  <div className={`mt-2 text-[28px] font-bold leading-none tabular-nums ${card.accentClass}`}>
                    {card.value.toLocaleString()}
                  </div>
                  <div className="mt-2 text-[12px] text-light-on-surface-muted">
                    {card.sublabel}
                  </div>
                </div>
                <span className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${card.iconBgClass}`}>
                  <Icon className="w-5 h-5" />
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Main Directory Card */}
      <section className="rounded-xl bg-light-surface border border-light-outline overflow-hidden">
        {/* Toolbar: Tabs + Search + Sort */}
        <div className="p-4 sm:p-5 border-b border-light-outline flex flex-col gap-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Status Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter members by membership status"
              className="flex flex-wrap items-center gap-1.5"
            >
              {FILTER_TABS.map((tab) => {
                const active = statusFilter === tab;
                return (
                  <button
                    key={tab}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => handleFilterChange(tab)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-primary-navy text-white'
                        : 'bg-light-surface-subtle text-light-on-surface-subtle hover:text-light-on-surface'
                    }`}
                  >
                    <span>{tab}</span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-[11px] font-mono tabular-nums ${
                        active ? 'bg-white/20 text-white' : 'bg-light-surface text-light-on-surface-muted'
                      }`}
                    >
                      {tabCount(tab)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-light-on-surface-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, or member ID..."
                  aria-label="Search members by name, phone number, or member ID"
                  className="w-full pl-9 pr-8 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] text-light-on-surface placeholder:text-light-on-surface-muted focus:outline-none focus:border-light-primary"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-light-on-surface-muted hover:text-light-on-surface cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="relative flex items-center shrink-0">
                <ArrowUpDown className="w-3.5 h-3.5 text-light-on-surface-muted absolute left-3 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  aria-label="Sort members"
                  className="w-full sm:w-auto pl-8 pr-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-medium text-light-on-surface focus:outline-none focus:border-light-primary cursor-pointer"
                >
                  <option value="expiry-asc">Expiry: Soonest First</option>
                  <option value="expiry-desc">Expiry: Latest First</option>
                  <option value="name-asc">Name: A to Z</option>
                  <option value="name-desc">Name: Z to A</option>
                  <option value="id-asc">Member ID</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] border-collapse">
            <thead>
              <tr className="border-b border-light-outline bg-light-surface-subtle/60 text-left text-[11px] font-semibold uppercase tracking-[0.04em] text-light-on-surface-muted">
                <th className="py-3 px-4">Member ID</th>
                <th className="py-3 px-4">Member Name</th>
                <th className="py-3 px-4">Contact Number</th>
                <th className="py-3 px-4">Membership Plan</th>
                <th className="py-3 px-4">Joining Date</th>
                <th className="py-3 px-4">Expiry Date</th>
                <th className="py-3 px-4">Payment Status</th>
                <th className="py-3 px-4">Membership Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline text-[13px]">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 px-6 text-center">
                    <div className="text-[14px] font-semibold text-light-on-surface">
                      No matching members found
                    </div>
                    <p className="mt-1 text-[13px] text-light-on-surface-muted">
                      Try adjusting your search query or switching the status filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        handleFilterChange('All');
                      }}
                      className="mt-4 inline-flex items-center px-3.5 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-subtle cursor-pointer"
                    >
                      Reset Filters
                    </button>
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
                  const relExpiry = formatExpiryRelative(member.expiryDate);
                  const isExpired = member.status === 'Expired';
                  const isExpiringSoon = member.status === 'Expiring Soon';

                  return (
                    <tr
                      key={member.id}
                      onClick={() => setSelectedMemberId(member.id)}
                      className="hover:bg-light-surface-subtle/50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 font-mono text-[12px] font-medium text-light-on-surface-muted whitespace-nowrap">
                        {member.memberId}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <Avatar
                            src={member.avatarUrl}
                            alt={member.name}
                            initials={member.initials}
                            size="sm"
                            tone={getAvatarTone(member.status)}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-light-on-surface truncate">
                              {member.name}
                            </div>
                            <div className="text-[12px] text-light-on-surface-muted truncate">
                              {member.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-light-on-surface-subtle tabular-nums whitespace-nowrap">
                        {member.phone}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-light-on-surface whitespace-nowrap">
                        {member.plan}
                      </td>

                      <td className="py-3.5 px-4 text-light-on-surface-subtle tabular-nums whitespace-nowrap">
                        {formatShortDate(member.startDate, settings.general.dateFormat)}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div
                          className={`font-semibold tabular-nums ${
                            isExpired
                              ? 'text-status-red'
                              : isExpiringSoon
                                ? 'text-on-warning-tint'
                                : 'text-light-on-surface'
                          }`}
                        >
                          {formatShortDate(member.expiryDate, settings.general.dateFormat)}
                        </div>
                        {relExpiry && (isExpired || isExpiringSoon) && (
                          <div
                            className={`text-[11px] font-medium ${
                              isExpired ? 'text-status-red' : 'text-on-warning-tint'
                            }`}
                          >
                            {relExpiry}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={member.paymentStatus} />
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <StatusBadge status={member.status} />
                      </td>

                      <td
                        className="py-3.5 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => renewMember(member.id)}
                            title="Quick renew membership"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-success-tint text-on-success-tint text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            Renew
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(member)}
                            title="Edit member"
                            aria-label={`Edit ${member.name}`}
                            className="p-1.5 rounded-lg border border-light-outline bg-light-surface text-light-on-surface-subtle hover:text-light-on-surface hover:bg-light-surface-subtle cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setMemberToDelete(member)}
                            title="Delete member"
                            aria-label={`Delete ${member.name}`}
                            className="p-1.5 rounded-lg border border-light-outline bg-light-surface text-on-danger-tint hover:bg-danger-tint cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Meta */}
        <div className="px-5 py-3 border-t border-light-outline bg-light-surface-subtle/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-[12px] text-light-on-surface-muted">
          <span>
            Showing <strong className="text-light-on-surface">{filteredMembers.length}</strong> of{' '}
            <strong className="text-light-on-surface">{members.length}</strong> sample directory records
          </span>
          <span>Click any row to view membership history and plan options.</span>
        </div>
      </section>

      {/* Modals & Drawers */}
      <MemberFormModal
        open={formOpen}
        editingMember={editingMember}
        onClose={() => {
          setFormOpen(false);
          setEditingMember(null);
        }}
        onSubmit={handleFormSubmit}
      />

      <MemberDetailDrawer
        member={selectedMember}
        onClose={() => setSelectedMemberId(null)}
        onEdit={(m) => {
          setSelectedMemberId(null);
          handleOpenEdit(m);
        }}
        onDelete={(m) => setMemberToDelete(m)}
        onRenew={(id) => renewMember(id)}
        onChangePlan={changeMemberPlan}
        onToggleFace={toggleFaceEnrollment}
      />

      <ConfirmModal
        open={Boolean(memberToDelete)}
        title="Delete Member"
        description={
          memberToDelete
            ? `Remove ${memberToDelete.name} (${memberToDelete.memberId}) from the demo member directory? This only affects local browser data.`
            : ''
        }
        confirmLabel="Delete Member"
        destructive
        onConfirm={handleConfirmDelete}
        onCancel={() => setMemberToDelete(null)}
      />
    </div>
  );
}
