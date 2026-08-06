import type { Group, Expense, Settlement } from '@/types';

export interface NetBalance {
  memberId: string;
  net: number; // positive = owed money, negative = owes money
}

export interface SettlementDirective {
  fromId: string;
  toId: string;
  amount: number;
}

/**
 * Compute each member's net balance (paid - should-have-paid) across all expenses.
 */
export function computeNetBalances(group: Group): NetBalance[] {
  const balances = new Map<string, number>();
  for (const m of group.members) balances.set(m.id, 0);

  for (const exp of group.expenses) {
    // who paid
    for (const p of exp.payers) {
      balances.set(p.memberId, (balances.get(p.memberId) ?? 0) + p.amount);
    }
    // who owes (their share)
    const shares = computeShares(exp);
    for (const s of shares) {
      balances.set(s.memberId, (balances.get(s.memberId) ?? 0) - s.amount);
    }
  }

  // apply settlements (debts already paid)
  for (const s of group.settlements) {
    balances.set(s.fromId, (balances.get(s.fromId) ?? 0) + s.amount);
    balances.set(s.toId, (balances.get(s.toId) ?? 0) - s.amount);
  }

  return group.members.map((m) => ({ memberId: m.id, net: balances.get(m.id) ?? 0 }));
}

/**
 * Compute each member's share of an expense based on split method.
 */
export function computeShares(expense: Expense): { memberId: string; amount: number }[] {
  const { splitMethod, splits, amount } = expense;
  if (splits.length === 0) return [];

  switch (splitMethod) {
    case 'equal':
      return splits.map((s) => ({ memberId: s.memberId, amount: amount / splits.length }));

    case 'exact':
      return splits.map((s) => ({ memberId: s.memberId, amount: s.value }));

    case 'percent': {
      const totalPct = splits.reduce((sum, s) => sum + s.value, 0) || 100;
      return splits.map((s) => ({
        memberId: s.memberId,
        amount: (s.value / totalPct) * amount,
      }));
    }

    case 'shares': {
      const totalShares = splits.reduce((sum, s) => sum + s.value, 0) || 1;
      return splits.map((s) => ({
        memberId: s.memberId,
        amount: (s.value / totalShares) * amount,
      }));
    }

    default:
      return splits.map((s) => ({ memberId: s.memberId, amount: amount / splits.length }));
  }
}

/**
 * Greedy net-balance simplification: minimum transactions to settle all debts.
 * Sorts creditors (positive) and debtors (negative) and greedily matches the largest.
 */
export function simplifyDebts(balances: NetBalance[]): SettlementDirective[] {
  const creditors = balances
    .filter((b) => b.net > 0.01)
    .map((b) => ({ id: b.memberId, amt: b.net }))
    .sort((a, b) => b.amt - a.amt);
  const debtors = balances
    .filter((b) => b.net < -0.01)
    .map((b) => ({ id: b.memberId, amt: -b.net }))
    .sort((a, b) => b.amt - a.amt);

  const result: SettlementDirective[] = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const pay = Math.min(debtors[i].amt, creditors[j].amt);
    if (pay > 0.01) {
      result.push({ fromId: debtors[i].id, toId: creditors[j].id, amount: round2(pay) });
    }
    debtors[i].amt -= pay;
    creditors[j].amt -= pay;
    if (debtors[i].amt < 0.01) i++;
    if (creditors[j].amt < 0.01) j++;
  }

  return result;
}

export function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

/**
 * Total spend across all expenses.
 */
export function totalSpend(group: Group): number {
  return group.expenses.reduce((sum, e) => sum + e.amount, 0);
}

/**
 * How much each member paid (for analytics leaderboard).
 */
export function paidByMember(group: Group): Map<string, number> {
  const map = new Map<string, number>();
  for (const m of group.members) map.set(m.id, 0);
  for (const e of group.expenses) {
    for (const p of e.payers) {
      map.set(p.memberId, (map.get(p.memberId) ?? 0) + p.amount);
    }
  }
  return map;
}

/**
 * Spending by category.
 */
export function spendByCategory(group: Group): { category: string; amount: number }[] {
  const map = new Map<string, number>();
  for (const e of group.expenses) {
    map.set(e.category, (map.get(e.category) ?? 0) + e.amount);
  }
  return Array.from(map.entries())
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}
