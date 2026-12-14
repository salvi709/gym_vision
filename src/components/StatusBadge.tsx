import { MembershipStatus, PaymentStatus } from '../types';

interface StatusBadgeProps {
  status: MembershipStatus | PaymentStatus;
  dark?: boolean;
}

export function StatusBadge({ status, dark = false }: StatusBadgeProps) {
  if (status === 'Active' || status === 'Paid') {
    return (
      <span
        role="status"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 text-[11px] font-semibold leading-[14px] tracking-[0.2px] ${
          dark
            ? 'bg-success-dark-tint text-on-success-dark-tint'
            : 'bg-success-tint text-on-success-tint'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-status-green shrink-0" aria-hidden="true" />
        {status}
      </span>
    );
  }

  if (status === 'Expired' || status === 'Overdue') {
    return (
      <span
        role="status"
        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 text-[11px] font-semibold leading-[14px] tracking-[0.2px] ${
          dark
            ? 'bg-danger-dark-tint text-on-danger-dark-tint'
            : 'bg-danger-tint text-on-danger-tint'
        }`}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-status-red shrink-0" aria-hidden="true" />
        {status}
      </span>
    );
  }

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 text-[11px] font-semibold leading-[14px] tracking-[0.2px] ${
        dark
          ? 'bg-warning-dark-tint text-on-warning-dark-tint'
          : 'bg-warning-tint text-on-warning-tint'
      }`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-status-amber shrink-0" aria-hidden="true" />
      {status}
    </span>
  );
}
