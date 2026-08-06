import { useState, useEffect, useMemo, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Receipt, HandCoins, BarChart3, Share2, ArrowLeft } from 'lucide-react';
import type { AppData, Group, Expense, Settlement } from '@/types';
import { loadData, saveData } from '@/lib/storage';
import { buildSampleTrip } from '@/lib/sample';
import { cn } from '@/lib/utils';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { NewGroupModal } from '@/components/NewGroupModal';
import { ExpenseModal } from '@/components/ExpenseModal';
import { ExpensesLedger } from '@/components/ExpensesLedger';
import { SettleMatrix } from '@/components/SettleMatrix';
import { Analytics } from '@/components/Analytics';
import { ExportTab } from '@/components/ExportTab';

type Tab = 'ledger' | 'settle' | 'analytics' | 'export';

const VALID_TABS: Tab[] = ['ledger', 'settle', 'analytics', 'export'];

function getTabFromHash(): Tab {
  const hash = window.location.hash.replace('#', '');
  return VALID_TABS.includes(hash as Tab) ? (hash as Tab) : 'ledger';
}

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: 'ledger', label: 'Expenses', icon: <Receipt size={18} /> },
  { key: 'settle', label: 'Settle Up', icon: <HandCoins size={18} /> },
  { key: 'analytics', label: 'Analytics', icon: <BarChart3 size={18} /> },
  { key: 'export', label: 'Export', icon: <Share2 size={18} /> },
];

function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [tab, setTab] = useState<Tab>(() => getTabFromHash());
  const [view, setView] = useState<'home' | 'workspace'>('home');
  const [newGroupOpen, setNewGroupOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);

  // Persist to localStorage
  useEffect(() => {
    saveData(data);
  }, [data]);

  // Sync tab with URL hash when in workspace; clear hash on home page
  useEffect(() => {
    if (view === 'home') {
      if (window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } else {
      window.location.hash = tab;
    }
  }, [tab, view]);

  useEffect(() => {
    const onHashChange = () => setTab(getTabFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-light', 'theme-dark', 'theme-night');
    root.classList.add(`theme-${data.theme}`);
  }, [data.theme]);

  const updateData = useCallback((updater: (d: AppData) => AppData) => {
    setData((d) => updater(d));
  }, []);

  const activeGroup = useMemo(
    () => data.groups.find((g) => g.id === data.activeGroupId) ?? null,
    [data.groups, data.activeGroupId]
  );

  const currency = data.profile.currency;

  const updateGroup = useCallback(
    (groupId: string, fn: (g: Group) => Group) => {
      updateData((d) => ({
        ...d,
        groups: d.groups.map((g) => (g.id === groupId ? fn(g) : g)),
      }));
    },
    [updateData]
  );

  const handleLoadSample = () => {
    const sample = buildSampleTrip();
    updateData((d) => ({
      ...d,
      groups: [...d.groups, sample],
      activeGroupId: sample.id,
    }));
    setView('workspace');
  };

  const handleCreateGroup = (g: Group) => {
    updateData((d) => ({
      ...d,
      groups: [...d.groups, g],
      activeGroupId: g.id,
    }));
    setView('workspace');
  };

  const handleGoHome = () => {
    setView('home');
    setTab('ledger');
  };

  const handleSelectGroup = (groupId: string) => {
    updateData((d) => ({ ...d, activeGroupId: groupId }));
    setView('workspace');
  };

  const handleSaveExpense = (exp: Expense) => {
    if (!activeGroup) return;
    updateGroup(activeGroup.id, (g) => {
      const exists = g.expenses.some((e) => e.id === exp.id);
      return {
        ...g,
        expenses: exists
          ? g.expenses.map((e) => (e.id === exp.id ? exp : e))
          : [...g.expenses, exp],
      };
    });
    setEditingExpense(null);
  };

  const handleDeleteExpense = (id: string) => {
    if (!activeGroup) return;
    updateGroup(activeGroup.id, (g) => ({
      ...g,
      expenses: g.expenses.filter((e) => e.id !== id),
    }));
  };

  const handleSettle = (s: Settlement) => {
    if (!activeGroup) return;
    updateGroup(activeGroup.id, (g) => ({
      ...g,
      settlements: [...g.settlements, s],
    }));
  };

  const openAddExpense = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const openEditExpense = (e: Expense) => {
    setEditingExpense(e);
    setExpenseModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-app">
      <Header
        data={data}
        activeGroup={activeGroup}
        onUpdateData={updateData}
        onNewGroup={() => setNewGroupOpen(true)}
        onGoHome={handleGoHome}
        onSelectGroup={handleSelectGroup}
      />

      {view === 'home' || !activeGroup ? (
        <Hero
          onLoadSample={handleLoadSample}
          onNewGroup={() => setNewGroupOpen(true)}
          groups={data.groups}
          onSelectGroup={handleSelectGroup}
          currency={data.profile.currency}
          onCurrencyChange={(c) => updateData((d) => ({ ...d, profile: { ...d.profile, currency: c } }))}
        />
      ) : (
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
          {/* Back to home */}
          <button
            onClick={handleGoHome}
            className="flex items-center gap-1.5 text-sm text-muted hover:text-app transition-colors mb-4"
          >
            <ArrowLeft size={16} />
            Switch Group
          </button>

          {/* Group header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-app">{activeGroup.name}</h1>
              <p className="text-sm text-muted">
                {activeGroup.members.length} members · {activeGroup.expenses.length} expenses
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 p-1 bg-card border border-app rounded-2xl mb-5 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  'relative flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap flex-1 justify-center',
                  tab === t.key ? 'text-white' : 'text-muted hover:text-app'
                )}
              >
                {tab === t.key && (
                  <motion.div
                    layoutId="tab-bg"
                    className="absolute inset-0 rounded-xl bg-[var(--neon)]"
                    transition={{ type: 'spring', damping: 28, stiffness: 320 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-2">
                  {t.icon}
                  {t.label}
                </span>
              </button>
            ))}
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
            >
              {tab === 'ledger' && (
                <ExpensesLedger
                  group={activeGroup}
                  currency={currency}
                  profileName={data.profile.name}
                  onEdit={openEditExpense}
                  onDelete={handleDeleteExpense}
                  onAdd={openAddExpense}
                />
              )}
              {tab === 'settle' && (
                <SettleMatrix group={activeGroup} currency={currency} onSettle={handleSettle} />
              )}
              {tab === 'analytics' && <Analytics group={activeGroup} currency={currency} />}
              {tab === 'export' && <ExportTab group={activeGroup} currency={currency} />}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* Modals */}
      <NewGroupModal
        open={newGroupOpen}
        onClose={() => setNewGroupOpen(false)}
        onCreate={handleCreateGroup}
      />
      {activeGroup && (
        <ExpenseModal
          open={expenseModalOpen}
          onClose={() => {
            setExpenseModalOpen(false);
            setEditingExpense(null);
          }}
          group={activeGroup}
          expense={editingExpense}
          onSave={handleSaveExpense}
        />
      )}
    </div>
  );
}

export default App;
