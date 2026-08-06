import type { Group, Expense } from '@/types';
import { createGroup, createExpense } from './storage';

export function buildSampleTrip(): Group {
  const g = createGroup('Bali Vacation 2026', ['Alex', 'Sarah', 'David', 'Priya']);

  const [alex, sarah, david, priya] = g.members;

  const mk = (
    title: string,
    amount: number,
    category: Expense['category'],
    date: string,
    payerId: string,
    splitMethod: Expense['splitMethod'] = 'equal',
    splits?: { memberId: string; value: number }[]
  ): Expense =>
    createExpense({
      title,
      amount,
      category,
      date,
      payers: [{ memberId: payerId, amount }],
      splitMethod,
      splits: splits ?? g.members.map((m) => ({ memberId: m.id, value: 1 })),
    });

  g.expenses.push(
    mk('Beach Villa (3 nights)', 600, 'Stay', '2026-01-10', alex.id, 'equal'),
    mk('Groceries & Snacks', 80, 'Food', '2026-01-10', sarah.id, 'equal'),
    mk('Scooter Rental', 45, 'Travel', '2026-01-11', david.id, 'shares', [
      { memberId: alex.id, value: 2 },
      { memberId: sarah.id, value: 1 },
      { memberId: david.id, value: 1 },
      { memberId: priya.id, value: 0 },
    ]),
    mk('Sunset Dinner', 120, 'Food', '2026-01-11', priya.id, 'percent', [
      { memberId: alex.id, value: 20 },
      { memberId: sarah.id, value: 30 },
      { memberId: david.id, value: 25 },
      { memberId: priya.id, value: 25 },
    ]),
    mk('Surf Lesson', 200, 'Fun', '2026-01-12', alex.id, 'equal'),
    mk('Gas & Parking', 30, 'Travel', '2026-01-12', david.id, 'equal'),
    mk('Island Tour Boat', 240, 'Fun', '2026-01-13', sarah.id, 'exact', [
      { memberId: alex.id, value: 60 },
      { memberId: sarah.id, value: 60 },
      { memberId: david.id, value: 60 },
      { memberId: priya.id, value: 60 },
    ]),
    mk('Airport Taxi', 60, 'Travel', '2026-01-14', priya.id, 'equal')
  );

  return g;
}

