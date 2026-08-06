import { useState, useEffect } from 'react';
import type { Expense, Group, SplitMethod, Category, PayerShare, SplitShare } from '@/types';
import { CATEGORIES, CATEGORY_COLORS } from '@/types';
import { Modal } from './Modal';
import { Button } from './Button';
import { cn, todayISO, uid } from '@/lib/utils';

interface ExpenseModalProps {
  open: boolean;
  onClose: () => void;
  group: Group;
  expense?: Expense | null; // if provided, edit mode
  onSave: (e: Expense) => void;
}

export function ExpenseModal({ open, onClose, group, expense, onSave }: ExpenseModalProps) {
  const isEdit = !!expense;
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [date, setDate] = useState(todayISO());
  const [splitMethod, setSplitMethod] = useState<SplitMethod>('equal');
  const [payers, setPayers] = useState<PayerShare[]>([]);
  const [splits, setSplits] = useState<SplitShare[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    if (expense) {
      setTitle(expense.title);
      setAmount(String(expense.amount));
      setCategory(expense.category);
      setDate(expense.date);
      setSplitMethod(expense.splitMethod);
      setPayers(expense.payers);
      setSplits(expense.splits);
    } else {
      setTitle('');
      setAmount('');
      setCategory('Food');
      setDate(todayISO());
      setSplitMethod('equal');
      setPayers([{ memberId: group.members[0]?.id ?? '', amount: 0 }]);
      setSplits(group.members.map((m) => ({ memberId: m.id, value: 1 })));
    }
    setError('');
  }, [open, expense, group]);

  const numAmount = parseFloat(amount) || 0;

  // Update payer amounts when amount changes (single payer = full amount)
  useEffect(() => {
    if (payers.length === 1) {
      setPayers([{ ...payers[0], amount: numAmount }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [numAmount]);

  const setPayerMember = (idx: number, memberId: string) =>
    setPayers((arr) => arr.map((p, i) => (i === idx ? { ...p, memberId } : p)));
  const setPayerAmount = (idx: number, amt: number) =>
    setPayers((arr) => arr.map((p, i) => (i === idx ? { ...p, amount: amt } : p)));

  const addPayer = () => setPayers((arr) => [...arr, { memberId: group.members[0]?.id ?? '', amount: 0 }]);
  const removePayer = (idx: number) => setPayers((arr) => arr.filter((_, i) => i !== idx));

  const setSplitValue = (memberId: string, value: number) =>
    setSplits((arr) => arr.map((s) => (s.memberId === memberId ? { ...s, value } : s)));

  const toggleSplitMember = (memberId: string) =>
    setSplits((arr) =>
      arr.some((s) => s.memberId === memberId)
        ? arr.filter((s) => s.memberId !== memberId)
        : [...arr, { memberId, value: splitMethod === 'percent' ? 0 : 1 }]
    );

  const totalPayerAmount = payers.reduce((s, p) => s + (p.amount || 0), 0);
  const totalPercent = splits.reduce((s, sp) => s + (sp.value || 0), 0);
  const totalShares = splits.reduce((s, sp) => s + (sp.value || 0), 0);

  const validate = (): string | null => {
    if (!title.trim()) return 'Please enter a title';
    if (numAmount <= 0) return 'Amount must be a positive number';
    if (payers.length === 0) return 'Select at least one payer';
    if (payers.some((p) => !p.memberId)) return 'All payers must have a member selected';
    if (Math.abs(totalPayerAmount - numAmount) > 0.01)
      return `Payer amounts (${totalPayerAmount.toFixed(2)}) must total ${numAmount.toFixed(2)}`;
    if (splits.length === 0) return 'Select at least one member to split with';
    if (splitMethod === 'percent' && Math.abs(totalPercent - 100) > 0.01)
      return `Percentages must total 100% (currently ${totalPercent.toFixed(1)}%)`;
    if (splitMethod === 'shares' && totalShares === 0) return 'Total shares must be greater than 0';
    if (splitMethod === 'exact' && splits.some((s) => s.value < 0))
      return 'Exact amounts cannot be negative';
    if (splitMethod === 'exact' && Math.abs(splits.reduce((s, sp) => s + sp.value, 0) - numAmount) > 0.01)
      return `Exact amounts must total ${numAmount.toFixed(2)}`;
    return null;
  };

  const handleSave = () => {
    const err = validate();
    if (err) {
      setError(err);
      return;
    }
    const exp: Expense = {
      id: expense?.id ?? uid('exp'),
      title: title.trim(),
      amount: Math.round(numAmount * 100) / 100,
      category,
      date,
      payers: payers.map((p) => ({ ...p, amount: Math.round(p.amount * 100) / 100 })),
      splitMethod,
      splits,
    };
    onSave(exp);
    onClose();
  };

  const memberName = (id: string) => group.members.find((m) => m.id === id)?.name ?? '?';
  const memberColor = (id: string) => group.members.find((m) => m.id === id)?.color ?? '#64748b';

  const splitMethods: { key: SplitMethod; label: string }[] = [
    { key: 'equal', label: 'Equal' },
    { key: 'exact', label: 'Exact' },
    { key: 'percent', label: 'Percent' },
    { key: 'shares', label: 'Shares' },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEdit ? 'Edit Expense' : 'Add Expense'}
      subtitle={group.name}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>{isEdit ? 'Update' : 'Add Expense'}</Button>
        </>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="px-4 py-3 rounded-xl bg-error-500/10 border border-error-500/20 text-error-500 text-sm">
            {error}
          </div>
        )}

        {/* Title & Amount */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-app mb-1.5">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dinner at beach"
              className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-app mb-1.5">Total Amount</label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Category & Date */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-app mb-2">Category</label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={cn(
                    'px-3 py-1.5 rounded-lg text-sm font-medium border transition-all',
                    category === c
                      ? 'text-white border-transparent'
                      : 'border-app bg-app text-muted hover:text-app hover:border-strong'
                  )}
                  style={category === c ? { backgroundColor: CATEGORY_COLORS[c] } : undefined}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-app mb-1.5">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app focus:border-[var(--neon)] focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Paid By */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="block text-sm font-medium text-app">Paid By</label>
            <button
              onClick={addPayer}
              className="text-sm text-neon hover:underline font-medium"
            >
              + Add payer
            </button>
          </div>
          <div className="space-y-2">
            {payers.map((p, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={p.memberId}
                  onChange={(e) => setPayerMember(idx, e.target.value)}
                  className="flex-1 px-3 py-2.5 rounded-xl border border-app bg-app text-app focus:border-[var(--neon)] focus:outline-none transition-colors"
                >
                  {group.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
                {payers.length > 1 && (
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    min="0"
                    value={p.amount || ''}
                    onChange={(e) => setPayerAmount(idx, parseFloat(e.target.value) || 0)}
                    placeholder="0.00"
                    className="w-28 px-3 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors"
                  />
                )}
                {payers.length > 1 && (
                  <button
                    onClick={() => removePayer(idx)}
                    className="w-9 h-9 grid place-items-center rounded-xl text-error-500 hover:bg-error-500/10 transition-colors shrink-0"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
          {payers.length > 1 && (
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted">Total paid:</span>
              <span
                className={cn(
                  'font-medium',
                  Math.abs(totalPayerAmount - numAmount) < 0.01 ? 'text-success-500' : 'text-error-500'
                )}
              >
                {totalPayerAmount.toFixed(2)} / {numAmount.toFixed(2)}
              </span>
            </div>
          )}
        </div>

        {/* Split Method */}
        <div>
          <label className="block text-sm font-medium text-app mb-2">Split Method</label>
          <div className="grid grid-cols-4 gap-2">
            {splitMethods.map((s) => (
              <button
                key={s.key}
                onClick={() => setSplitMethod(s.key)}
                className={cn(
                  'py-2.5 rounded-xl text-sm font-medium border transition-all',
                  splitMethod === s.key
                    ? 'border-[var(--neon)] bg-neon-soft text-neon'
                    : 'border-app bg-app text-muted hover:text-app hover:border-strong'
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Splits */}
        <div>
          <label className="block text-sm font-medium text-app mb-2">Split Between</label>
          <div className="space-y-2">
            {group.members.map((m) => {
              const split = splits.find((s) => s.memberId === m.id);
              const included = !!split;
              return (
                <div
                  key={m.id}
                  className={cn(
                    'flex items-center gap-3 p-2.5 rounded-xl border transition-colors',
                    included ? 'border-app bg-app' : 'border-app bg-app opacity-50'
                  )}
                >
                  <button
                    onClick={() => toggleSplitMember(m.id)}
                    className={cn(
                      'w-5 h-5 rounded-md border-2 grid place-items-center shrink-0 transition-colors',
                      included ? 'bg-[var(--neon)] border-[var(--neon)]' : 'border-strong'
                    )}
                  >
                    {included && (
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                        <path d="M5 12l5 5L20 7" />
                      </svg>
                    )}
                  </button>
                  <div
                    className="w-7 h-7 rounded-lg grid place-items-center text-white text-xs font-semibold shrink-0"
                    style={{ backgroundColor: m.color }}
                  >
                    {m.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="flex-1 text-sm text-app">{m.name}</span>
                  {included && splitMethod !== 'equal' && (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        inputMode="decimal"
                        step={splitMethod === 'percent' ? '0.1' : '0.01'}
                        min="0"
                        value={split?.value ?? 0}
                        onChange={(e) => setSplitValue(m.id, parseFloat(e.target.value) || 0)}
                        className="w-20 px-2 py-1.5 rounded-lg border border-app bg-app text-app text-sm focus:border-[var(--neon)] focus:outline-none transition-colors text-right"
                      />
                      <span className="text-xs text-muted w-8">
                        {splitMethod === 'percent' ? '%' : splitMethod === 'shares' ? 'sh' : ''}
                      </span>
                    </div>
                  )}
                  {included && splitMethod === 'equal' && (
                    <span className="text-sm text-muted">
                      {(numAmount / splits.length).toFixed(2)}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
          {/* Totals / validation hints */}
          {splitMethod === 'percent' && splits.length > 0 && (
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted">Total:</span>
              <span
                className={cn(
                  'font-medium',
                  Math.abs(totalPercent - 100) < 0.01 ? 'text-success-500' : 'text-error-500'
                )}
              >
                {totalPercent.toFixed(1)}% / 100%
              </span>
            </div>
          )}
          {splitMethod === 'exact' && splits.length > 0 && (
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted">Total:</span>
              <span
                className={cn(
                  'font-medium',
                  Math.abs(splits.reduce((s, sp) => s + sp.value, 0) - numAmount) < 0.01
                    ? 'text-success-500'
                    : 'text-error-500'
                )}
              >
                {splits.reduce((s, sp) => s + sp.value, 0).toFixed(2)} / {numAmount.toFixed(2)}
              </span>
            </div>
          )}
          {splitMethod === 'shares' && splits.length > 0 && (
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-muted">Total shares:</span>
              <span className="font-medium text-app">{totalShares}</span>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
