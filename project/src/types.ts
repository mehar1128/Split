export type Theme = 'light' | 'dark' | 'night';

export type CurrencySymbol = '$' | '€' | '₹' | '£' | '¥';

export type Category = 'Food' | 'Stay' | 'Travel' | 'Utility' | 'Fun' | 'Other';

export type SplitMethod = 'equal' | 'exact' | 'percent' | 'shares';

export interface Member {
  id: string;
  name: string;
  color: string;
}

export interface PayerShare {
  memberId: string;
  amount: number;
}

export interface SplitShare {
  memberId: string;
  // for equal: ignored; exact: amount; percent: 0-100; shares: integer
  value: number;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: Category;
  date: string; // ISO date
  payers: PayerShare[];
  splitMethod: SplitMethod;
  splits: SplitShare[];
  note?: string;
}

export interface Settlement {
  id: string;
  fromId: string;
  toId: string;
  amount: number;
  date: string;
}

export interface Group {
  id: string;
  name: string;
  members: Member[];
  expenses: Expense[];
  settlements: Settlement[];
  createdAt: string;
}

export interface UserProfile {
  name: string;
  color: string;
  currency: CurrencySymbol;
}

export interface AppData {
  groups: Group[];
  activeGroupId: string | null;
  profile: UserProfile;
  theme: Theme;
}

export const CURRENCIES: CurrencySymbol[] = ['$', '€', '₹', '£', '¥'];

export const CATEGORIES: Category[] = ['Food', 'Stay', 'Travel', 'Utility', 'Fun', 'Other'];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#f97316',
  Stay: '#8b5cf6',
  Travel: '#0ea5e9',
  Utility: '#22c55e',
  Fun: '#ec4899',
  Other: '#64748b',
};

export const AVATAR_COLORS = [
  '#ef4444',
  '#f97316',
  '#f59e0b',
  '#22c55e',
  '#14b8a6',
  '#0ea5e9',
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#64748b',
];
