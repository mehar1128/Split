import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Pencil,
  Trash2,
  Plus,
  TrendingUp,
  Wallet,
  Receipt,
} from 'lucide-react';
import type { Group, Expense } from '@/types';
import { CATEGORY_COLORS } from '@/types';
import { cn, formatMoney, formatDate } from '@/lib/utils';
import { computeNetBalances, totalSpend } from '@/lib/calc';
import { Button } from './Button';

interface LedgerProps {
  group: Group;
  currency: string;
  profileName: string;
  onEdit: (e: Expense) => void;
  onDelete: (id: string) => void;
  onAdd: () => void;
}

export function ExpensesLedger({ group, currency, profileName, onEdit, onDelete, onAdd }: LedgerProps) {
  const [search, setSearch] = useState('');
  const [filterMember, setFilterMember] = useState('all');
  const [sortBy, setSortBy] = useState<'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc'>(
    'date-desc'
  );

  const balances = useMemo(() => computeNetBalances(group), [group]);
  const total = useMemo(() => totalSpend(group), [group]);
  const avgPerPerson = group.members.length ? total / group.members.length : 0;

  // Find "your" balance by matching profile name to a group member
  const yourBalance = useMemo(() => {
    const match = group.members.find(
      (m) => m.name.toLowerCase() === profileName.toLowerCase()
    );
    if (match) return balances.find((b) => b.memberId === match.id)?.net ?? 0;
    return balances[0]?.net ?? 0;
  }, [balances, group.members, profileName]);

  const filtered = useMemo(() => {
    let arr = [...group.expenses];
    if (search.trim()) {
      const q = search.toLowerCase();
      arr = arr.filter(
        (e) => e.title.toLowerCase().includes(q) || e.category.toLowerCase().includes(q)
      );
    }
    if (filterMember !== 'all') {
      arr = arr.filter(
        (e) =>
          e.payers.some((p) => p.memberId === filterMember) ||
          e.splits.some((s) => s.memberId === filterMember)
      );
    }
    arr.sort((a, b) => {
      switch (sortBy) {
        case 'date-desc':
          return b.date.localeCompare(a.date);
        case 'date-asc':
          return a.date.localeCompare(b.date);
        case 'amount-desc':
          return b.amount - a.amount;
        case 'amount-asc':
          return a.amount - b.amount;
      }
    });
    return arr;
  }, [group.expenses, search, filterMember, sortBy]);

  const memberName = (id: string) => group.members.find((m) => m.id === id)?.name ?? '?';
  const memberColor = (id: string) => group.members.find((m) => m.id === id)?.color ?? '#64748b';

  return (
    <div className="space-y-5">
      {/* Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SummaryCard
          icon={<Wallet size={18} />}
          label="Total Group Spend"
          value={formatMoney(total, currency)}
          tone="neutral"
        />
        <SummaryCard
          icon={<Receipt size={18} />}
          label="Average Per Person"
          value={formatMoney(avgPerPerson, currency)}
          tone="neutral"
        />
        <SummaryCard
          icon={<TrendingUp size={18} />}
          label="Your Net Balance"
          value={formatMoney(yourBalance, currency)}
          tone={yourBalance >= 0 ? 'positive' : 'negative'}
        />
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expenses..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors text-sm"
          />
        </div>
        <select
          value={filterMember}
          onChange={(e) => setFilterMember(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-app bg-app text-app text-sm focus:border-[var(--neon)] focus:outline-none transition-colors"
        >
          <option value="all">All members</option>
          {group.members.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name}
            </option>
          ))}
        </select>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="px-3 py-2.5 rounded-xl border border-app bg-app text-app text-sm focus:border-[var(--neon)] focus:outline-none transition-colors"
        >
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Highest amount</option>
          <option value="amount-asc">Lowest amount</option>
        </select>
      </div>

      {/* Expense List */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <div className="w-16 h-16 rounded-2xl bg-card border border-app grid place-items-center mx-auto mb-4">
            <Receipt size={28} className="text-faint" />
          </div>
          <p className="text-muted text-sm">
            {group.expenses.length === 0 ? 'No expenses yet. Add your first one!' : 'No expenses match your filters.'}
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          <AnimatePresence mode="popLayout">
            {filtered.map((e) => (
              <motion.div
                key={e.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-card border border-app rounded-2xl p-4 hover:border-strong transition-colors group"
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-11 h-11 rounded-xl grid place-items-center shrink-0 text-white"
                    style={{ backgroundColor: CATEGORY_COLORS[e.category] }}
                  >
                    <Receipt size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-app truncate">{e.title}</h3>
                        <div className="flex flex-wrap items-center gap-2 mt-1">
                          <span
                            className="px-2 py-0.5 rounded-md text-xs font-medium text-white"
                            style={{ backgroundColor: CATEGORY_COLORS[e.category] }}
                          >
                            {e.category}
                          </span>
                          <span className="text-xs text-muted">{formatDate(e.date)}</span>
                        </div>
                      </div>
                      <span className="font-bold text-app whitespace-nowrap">
                        {formatMoney(e.amount, currency)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                      <div className="flex items-center gap-1.5">
                        <div
                          className="w-5 h-5 rounded-md grid place-items-center text-white text-[10px] font-bold"
                          style={{ backgroundColor: memberColor(e.payers[0]?.memberId ?? '') }}
                        >
                          {memberName(e.payers[0]?.memberId ?? '').charAt(0)}
                        </div>
                        <span className="text-xs text-muted">
                          {e.payers.length === 1
                            ? `${memberName(e.payers[0].memberId)} paid`
                            : `${e.payers.length} people paid`}
                        </span>
                      </div>
                      <span className="text-xs text-faint">·</span>
                      <span className="text-xs text-muted capitalize">
                        {e.splitMethod} split · {e.splits.length} people
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(e)}
                      className="w-8 h-8 grid place-items-center rounded-lg text-muted hover:text-app hover:bg-card transition-colors"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => onDelete(e.id)}
                      className="w-8 h-8 grid place-items-center rounded-lg text-muted hover:text-error-500 hover:bg-error-500/10 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Floating Add Button (mobile) */}
      <motion.button
        onClick={onAdd}
        className="sm:hidden fixed bottom-6 right-6 z-30 w-14 h-14 rounded-full bg-[var(--neon)] text-white shadow-app-lg grid place-items-center active:scale-90 transition-transform"
        whileTap={{ scale: 0.9 }}
      >
        <Plus size={26} />
      </motion.button>

      {/* Desktop Add Button */}
      <div className="hidden sm:flex justify-end">
        <Button onClick={onAdd} icon={<Plus size={17} />} size="lg">
          Add Expense
        </Button>
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  tone: 'neutral' | 'positive' | 'negative';
}) {
  return (
    <div className="bg-card border border-app rounded-2xl p-4">
      <div className="flex items-center gap-2 text-muted text-sm mb-1.5">
        <span className="text-faint">{icon}</span>
        {label}
      </div>
      <p
        className={cn(
          'text-xl font-bold',
          tone === 'positive' && 'text-success-500',
          tone === 'negative' && 'text-error-500',
          tone === 'neutral' && 'text-app'
        )}
      >
        {value}
      </p>
    </div>
  );
}
