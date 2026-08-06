import type { AppData, Group, Member, Expense, Settlement } from '@/types';
import { uid } from './utils';

const STORAGE_KEY = 'fairsplit_v1';

const DEFAULT_DATA: AppData = {
  groups: [],
  activeGroupId: null,
  profile: { name: 'Me', color: '#0ea5e9', currency: '$' },
  theme: 'light',
};

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as AppData;
    return { ...DEFAULT_DATA, ...parsed };
  } catch {
    return DEFAULT_DATA;
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore quota errors */
  }
}

export function createGroup(name: string, members: string[]): Group {
  return {
    id: uid('grp'),
    name,
    members: members.map((n, i) => ({
      id: uid('mem'),
      name: n,
      color: ['#0ea5e9', '#22c55e', '#f97316', '#ec4899', '#8b5cf6', '#f59e0b'][i % 6],
    })),
    expenses: [],
    settlements: [],
    createdAt: new Date().toISOString(),
  };
}

export function createMember(name: string, color: string): Member {
  return { id: uid('mem'), name, color };
}

export function createExpense(partial: Omit<Expense, 'id'>): Expense {
  return { ...partial, id: uid('exp') };
}

export function createSettlement(fromId: string, toId: string, amount: number): Settlement {
  return { id: uid('set'), fromId, toId, amount, date: new Date().toISOString() };
}
