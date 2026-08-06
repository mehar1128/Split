import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import confetti from 'canvas-confetti';
import { ArrowRight, QrCode, Check, PartyPopper, HandCoins } from 'lucide-react';
import type { Group, Settlement } from '@/types';
import type { SettlementDirective } from '@/lib/calc';
import { cn, formatMoney } from '@/lib/utils';
import { computeNetBalances, simplifyDebts } from '@/lib/calc';
import { createSettlement } from '@/lib/storage';
import { Modal } from './Modal';
import { Button } from './Button';

interface SettleMatrixProps {
  group: Group;
  currency: string;
  onSettle: (s: Settlement) => void;
}

export function SettleMatrix({ group, currency, onSettle }: SettleMatrixProps) {
  const [qrModal, setQrModal] = useState<SettlementDirective | null>(null);
  const [confirmModal, setConfirmModal] = useState<SettlementDirective | null>(null);

  const balances = useMemo(() => computeNetBalances(group), [group]);
  const directives = useMemo(() => simplifyDebts(balances), [balances]);

  const memberName = (id: string) => group.members.find((m) => m.id === id)?.name ?? '?';
  const memberColor = (id: string) => group.members.find((m) => m.id === id)?.color ?? '#64748b';

  const fireConfetti = () => {
    const colors = ['#1d76f5', '#14c8a6', '#f97316', '#ec4899'];
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 }, colors });
    setTimeout(() => confetti({ particleCount: 50, angle: 60, spread: 55, origin: { x: 0 }, colors }), 150);
    setTimeout(() => confetti({ particleCount: 50, angle: 120, spread: 55, origin: { x: 1 }, colors }), 300);
  };

  const handleSettle = () => {
    if (!confirmModal) return;
    onSettle(createSettlement(confirmModal.fromId, confirmModal.toId, confirmModal.amount));
    setConfirmModal(null);
    fireConfetti();
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-card border border-app rounded-2xl p-5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-neon-soft grid place-items-center text-neon">
            <HandCoins size={20} />
          </div>
          <div>
            <h2 className="font-semibold text-app">Smart Settle Matrix</h2>
            <p className="text-sm text-muted">
              {directives.length === 0
                ? 'All debts are settled!'
                : `${directives.length} payment${directives.length > 1 ? 's' : ''} needed to settle everything`}
            </p>
          </div>
        </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 overflow-x-auto">
        {balances.map((b) => (
          <div key={b.memberId} className="bg-card border border-app rounded-2xl p-3 text-center">
            <div
              className="w-10 h-10 rounded-xl grid place-items-center text-white font-semibold mx-auto mb-2"
              style={{ backgroundColor: memberColor(b.memberId) }}
            >
              {memberName(b.memberId).charAt(0)}
            </div>
            <p className="text-sm font-medium text-app truncate">{memberName(b.memberId)}</p>
            <p
              className={cn(
                'text-sm font-bold mt-0.5',
                b.net > 0.01 ? 'text-success-500' : b.net < -0.01 ? 'text-error-500' : 'text-muted'
              )}
            >
              {b.net > 0.01 ? '+' : ''}
              {formatMoney(b.net, currency)}
            </p>
          </div>
        ))}
      </div>

      {/* Settlement Cards */}
      {directives.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-success-500/10 grid place-items-center mx-auto mb-4">
            <PartyPopper size={28} className="text-success-500" />
          </div>
          <p className="text-app font-medium">All settled up!</p>
          <p className="text-muted text-sm mt-1">Everyone's even. Time to celebrate!</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence mode="popLayout">
            {directives.map((d, i) => (
              <motion.div
                key={`${d.fromId}-${d.toId}-${i}`}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-app rounded-2xl p-4"
              >
                <div className="flex items-center gap-2 sm:gap-4 flex-wrap sm:flex-nowrap">
                  {/* From */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div
                      className="w-11 h-11 rounded-xl grid place-items-center text-white font-semibold"
                      style={{ backgroundColor: memberColor(d.fromId) }}
                    >
                      {memberName(d.fromId).charAt(0)}
                    </div>
                    <span className="text-xs text-muted">{memberName(d.fromId)}</span>
                  </div>

                  <div className="flex-1 flex flex-col items-center">
                    <div className="flex items-center gap-2">
                      <div className="h-px flex-1 bg-border-strong" />
                      <ArrowRight size={18} className="text-neon" />
                      <div className="h-px flex-1 bg-border-strong" />
                    </div>
                    <span className="text-lg font-bold text-app mt-1">
                      {formatMoney(d.amount, currency)}
                    </span>
                  </div>

                  {/* To */}
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <div
                      className="w-11 h-11 rounded-xl grid place-items-center text-white font-semibold"
                      style={{ backgroundColor: memberColor(d.toId) }}
                    >
                      {memberName(d.toId).charAt(0)}
                    </div>
                    <span className="text-xs text-muted">{memberName(d.toId)}</span>
                  </div>

                  {/* Actions */}
                  <div className="flex sm:flex-col gap-2 ml-auto sm:ml-0 shrink-0">
                    <button
                      onClick={() => setQrModal(d)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neon-soft text-neon text-sm font-medium hover:brightness-110 transition-all"
                    >
                      <QrCode size={16} />
                      <span className="hidden sm:inline">QR Pay</span>
                    </button>
                    <button
                      onClick={() => setConfirmModal(d)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-success-500/10 text-success-500 text-sm font-medium hover:bg-success-500/20 transition-all"
                    >
                      <Check size={16} />
                      <span className="hidden sm:inline">Settle</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* QR Modal */}
      <QRPayModal
        data={qrModal}
        onClose={() => setQrModal(null)}
        memberName={memberName}
        currency={currency}
      />

      {/* Confirm Settle Modal */}
      <Modal
        open={!!confirmModal}
        onClose={() => setConfirmModal(null)}
        title="Confirm Settlement"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setConfirmModal(null)}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleSettle} icon={<Check size={17} />}>
              Confirm &amp; Settle
            </Button>
          </>
        }
      >
        {confirmModal && (
          <div className="text-center py-4">
            <p className="text-muted text-sm mb-3">Confirm this payment has been made:</p>
            <p className="text-lg text-app">
              <span className="font-semibold">{memberName(confirmModal.fromId)}</span> pays{' '}
              <span className="font-semibold">{memberName(confirmModal.toId)}</span>
            </p>
            <p className="text-2xl font-bold text-neon mt-2">
              {formatMoney(confirmModal.amount, currency)}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function QRPayModal({
  data,
  onClose,
  memberName,
  currency,
}: {
  data: SettlementDirective | null;
  onClose: () => void;
  memberName: (id: string) => string;
  currency: string;
}) {
  const [handle, setHandle] = useState('');
  const [note, setNote] = useState('FairSplit');

  const paymentString = data
    ? buildPaymentLink(handle, data.amount, note)
    : '';

  return (
    <Modal
      open={!!data}
      onClose={onClose}
      title="Pay via QR Code"
      subtitle={data ? `${memberName(data.fromId)} → ${memberName(data.toId)}` : ''}
      size="sm"
    >
      {data && (
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-neon mb-1">
              {formatMoney(data.amount, currency)}
            </p>
          </div>

          {/* QR Code */}
          <div className="flex justify-center">
            <div className="p-4 bg-white rounded-2xl shadow-app">
              <QRCodeSVG
                value={paymentString || 'FairSplit'}
                size={180}
                level="M"
                includeMargin={false}
              />
            </div>
          </div>

          <p className="text-center text-xs text-muted">
            Scan to pay — supports UPI, PayPal.me, Venmo, CashApp
          </p>

          {/* Payment handle input */}
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-app mb-1.5">
                Payment Handle / Link
              </label>
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="e.g. name@upi, paypal.me/name, venmo.com/u/name"
                className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-app mb-1.5">Note</label>
              <input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Payment note"
                className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors text-sm"
              />
            </div>
          </div>

          <div className="text-xs text-faint text-center break-all">
            Encoded: {paymentString.slice(0, 80)}
            {paymentString.length > 80 ? '...' : ''}
          </div>
        </div>
      )}
    </Modal>
  );
}

function buildPaymentLink(handle: string, amount: number, note: string): string {
  const trimmed = handle.trim();
  if (!trimmed) return note || 'FairSplit payment';
  if (/^[\w.-]+@[\w.-]+$/.test(trimmed)) {
    return `upi://pay?pa=${encodeURIComponent(trimmed)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
  }
  if (/^https?:\/\//i.test(trimmed)) {
    const sep = trimmed.includes('?') ? '&' : '?';
    return `${trimmed}${sep}amount=${amount.toFixed(2)}&note=${encodeURIComponent(note)}`;
  }
  return trimmed;
}
