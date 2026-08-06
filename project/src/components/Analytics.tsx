import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Trophy, PiggyBank, BarChart3 } from 'lucide-react';
import type { Group } from '@/types';
import { CATEGORY_COLORS } from '@/types';
import { cn, formatMoney } from '@/lib/utils';
import { spendByCategory, paidByMember, totalSpend } from '@/lib/calc';

interface AnalyticsProps {
  group: Group;
  currency: string;
}

export function Analytics({ group, currency }: AnalyticsProps) {
  const total = useMemo(() => totalSpend(group), [group]);
  const categories = useMemo(() => spendByCategory(group), [group]);
  const paidMap = useMemo(() => paidByMember(group), [group]);

  const leaderboard = useMemo(() => {
    return [...group.members]
      .map((m) => ({ member: m, paid: paidMap.get(m.id) ?? 0 }))
      .sort((a, b) => b.paid - a.paid);
  }, [group.members, paidMap]);

  const topSpender = leaderboard[0];
  const mostEconomical = leaderboard[leaderboard.length - 1];

  if (total === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 rounded-2xl bg-card border border-app grid place-items-center mx-auto mb-4">
          <BarChart3 size={28} className="text-faint" />
        </div>
        <p className="text-muted text-sm">No data to analyze yet. Add some expenses first!</p>
      </div>
    );
  }

  // Build conic-gradient for doughnut chart
  let cumulative = 0;
  const gradientStops = categories
    .map((c) => {
      const pct = (c.amount / total) * 100;
      const start = cumulative;
      cumulative += pct;
      return `${CATEGORY_COLORS[c.category as keyof typeof CATEGORY_COLORS] || '#64748b'} ${start}% ${cumulative}%`;
    })
    .join(', ');

  return (
    <div className="space-y-5">
      {/* Category Breakdown */}
      <div className="bg-card border border-app rounded-2xl p-5">
        <h2 className="font-semibold text-app mb-4">Spending by Category</h2>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          {/* Doughnut */}
          <div className="relative shrink-0">
            <div
              className="w-36 h-36 rounded-full"
              style={{ background: `conic-gradient(${gradientStops})` }}
            />
            <div className="absolute inset-3 rounded-full bg-card-solid grid place-items-center">
              <div className="text-center">
                <p className="text-xs text-muted">Total</p>
                <p className="text-sm font-bold text-app">{formatMoney(total, currency)}</p>
              </div>
            </div>
          </div>
          {/* Legend bars */}
          <div className="flex-1 w-full space-y-2.5">
            {categories.map((c) => {
              const pct = (c.amount / total) * 100;
              const color = CATEGORY_COLORS[c.category as keyof typeof CATEGORY_COLORS] || '#64748b';
              return (
                <div key={c.category}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                      <span className="text-app">{c.category}</span>
                    </div>
                    <span className="text-muted">
                      {formatMoney(c.amount, currency)} · {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-app overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-card border border-app rounded-2xl p-5">
        <h2 className="font-semibold text-app mb-4">Spending Leaderboard</h2>
        <div className="space-y-2.5">
          {leaderboard.map((entry, i) => {
            const pct = total > 0 ? (entry.paid / total) * 100 : 0;
            return (
              <div key={entry.member.id} className="flex items-center gap-3">
                <span className="w-5 text-center text-sm font-bold text-muted">{i + 1}</span>
                <div
                  className="w-9 h-9 rounded-xl grid place-items-center text-white text-sm font-semibold shrink-0"
                  style={{ backgroundColor: entry.member.color }}
                >
                  {entry.member.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-app truncate">{entry.member.name}</span>
                    <span className="text-sm text-muted whitespace-nowrap">
                      {formatMoney(entry.paid, currency)} · {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-app overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ backgroundColor: entry.member.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut', delay: i * 0.05 }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Highlights */}
      <div className="grid sm:grid-cols-2 gap-3">
        {topSpender && (
          <div className="bg-card border border-app rounded-2xl p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-warning-500/10 grid place-items-center text-warning-500">
              <Trophy size={22} />
            </div>
            <div>
              <p className="text-xs text-muted">Top Spender</p>
              <p className="font-semibold text-app">{topSpender.member.name}</p>
              <p className="text-sm text-muted">{formatMoney(topSpender.paid, currency)}</p>
            </div>
          </div>
        )}
        {mostEconomical && (
          <div className="bg-card border border-app rounded-2xl p-4 flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-success-500/10 grid place-items-center text-success-500">
              <PiggyBank size={22} />
            </div>
            <div>
              <p className="text-xs text-muted">Most Economical</p>
              <p className="font-semibold text-app">{mostEconomical.member.name}</p>
              <p className="text-sm text-muted">{formatMoney(mostEconomical.paid, currency)}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
