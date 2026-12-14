import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { MemberFormInput } from '../hooks/useGymVisionStore';
import { Member, MembershipStatus, PaymentStatus, PlanTier } from '../types';
import { addDaysIso, todayIso } from '../utils/format';

interface MemberFormModalProps {
  open: boolean;
  editingMember?: Member | null;
  onClose: () => void;
  onSubmit: (data: MemberFormInput) => void;
}

const PLAN_OPTIONS: PlanTier[] = [
  'All-Access Annual',
  'Standard Monthly',
  'Off-Peak Plus',
  'Day Pass',
];

export function MemberFormModal({
  open,
  editingMember,
  onClose,
  onSubmit,
}: MemberFormModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [plan, setPlan] = useState<PlanTier>('Standard Monthly');
  const [startDate, setStartDate] = useState(todayIso());
  const [expiryDate, setExpiryDate] = useState(addDaysIso(todayIso(), 30));
  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('Paid');
  const [status, setStatus] = useState<MembershipStatus>('Active');
  const [faceEnrolled, setFaceEnrolled] = useState(true);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (editingMember) {
      setName(editingMember.name);
      setEmail(editingMember.email);
      setPhone(editingMember.phone);
      setPlan(editingMember.plan);
      setStartDate(editingMember.startDate);
      setExpiryDate(editingMember.expiryDate);
      setPaymentStatus(editingMember.paymentStatus);
      setStatus(editingMember.status);
      setFaceEnrolled(editingMember.faceEnrolled);
      setNotes(editingMember.notes ?? '');
    } else {
      const today = todayIso();
      setName('');
      setEmail('');
      setPhone('');
      setPlan('Standard Monthly');
      setStartDate(today);
      setExpiryDate(addDaysIso(today, 30));
      setPaymentStatus('Paid');
      setStatus('Active');
      setFaceEnrolled(true);
      setNotes('');
    }
  }, [open, editingMember]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({
      name: name.trim(),
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@example.com`,
      phone: phone.trim() || '(415) 555-0199',
      plan,
      startDate,
      expiryDate,
      paymentStatus,
      status,
      faceEnrolled,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-primary-navy/45" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="member-form-title"
        className="relative z-10 w-full max-w-lg rounded-xl bg-light-surface border border-light-outline shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
      >
        <div className="px-6 py-4 border-b border-light-outline flex items-center justify-between">
          <div>
            <h2 id="member-form-title" className="text-[16px] font-semibold text-light-on-surface">
              {editingMember ? `Edit Member · ${editingMember.memberId}` : 'Add New Member'}
            </h2>
            <p className="text-[12px] text-light-on-surface-muted">
              Demo record stored locally in your browser
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-light-on-surface-muted hover:bg-light-surface-subtle cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Full Name *
              </label>
              <input
                required
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Jordan Lee"
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Contact Number *
              </label>
              <input
                required
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="(415) 555-0199"
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jordan@example.com"
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Membership Plan
              </label>
              <select
                value={plan}
                onChange={(e) => setPlan(e.target.value as PlanTier)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
              >
                {PLAN_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Membership Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as MembershipStatus)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
              >
                <option value="Active">Active</option>
                <option value="Expiring Soon">Expiring Soon</option>
                <option value="Expired">Expired</option>
                <option value="Unverified">Unverified</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Joining Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] focus:outline-none focus:border-light-primary"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Expiry Date
              </label>
              <input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] focus:outline-none focus:border-light-primary"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Payment Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[14px] focus:outline-none focus:border-light-primary"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
                <option value="Overdue">Overdue</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[12px] font-semibold text-light-on-surface-muted mb-1">
                Notes
              </label>
              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional note for front desk..."
                className="w-full px-3 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] focus:outline-none focus:border-light-primary resize-none"
              />
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-lg bg-light-surface-subtle border border-light-outline text-[13px] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={faceEnrolled}
              onChange={(e) => setFaceEnrolled(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded accent-light-primary"
            />
            <span>
              <span className="font-semibold block">Photo reference enrolled (mock)</span>
              <span className="text-[12px] text-light-on-surface-muted">
                Prototype indicator only — no real biometric data is collected.
              </span>
            </span>
          </label>

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-light-outline">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-light-outline bg-light-surface text-[13px] font-semibold hover:bg-light-surface-subtle cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-light-primary text-light-on-primary text-[13px] font-semibold hover:bg-primary-20 cursor-pointer"
            >
              {editingMember ? 'Save Changes' : 'Add Member'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
