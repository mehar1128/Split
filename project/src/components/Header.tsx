import { useState, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Plus,
  Sun,
  Moon,
  Monitor,
  Download,
  Upload,
  Wallet,
  Check,
} from 'lucide-react';
import type { AppData, Group, Theme, CurrencySymbol, UserProfile } from '@/types';
import { CURRENCIES, AVATAR_COLORS } from '@/types';
import { cn, uid } from '@/lib/utils';
import { IconButton, Button } from './Button';
import { Modal } from './Modal';

interface HeaderProps {
  data: AppData;
  activeGroup: Group | null;
  onUpdateData: (updater: (d: AppData) => AppData) => void;
  onNewGroup: () => void;
  onGoHome: () => void;
  onSelectGroup: (groupId: string) => void;
}

export function Header({ data, activeGroup, onUpdateData, onNewGroup, onGoHome, onSelectGroup }: HeaderProps) {
  const [groupMenu, setGroupMenu] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const setTheme = (theme: Theme) => onUpdateData((d) => ({ ...d, theme }));

  return (
    <header className="sticky top-0 z-40 bg-card border-b border-app backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center gap-2 sm:gap-3">
        {/* Logo */}
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 shrink-0 cursor-pointer"
          aria-label="Go to dashboard"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--neon)] grid place-items-center shadow-app">
            <Wallet size={20} className="text-white" />
          </div>
          <span className="text-xl font-bold text-app tracking-tight hidden sm:block">
            FairSplit
          </span>
        </button>

        {/* Group Selector */}
        <div className="relative flex-1 min-w-0 max-w-xs">
          <button
            onClick={() => setGroupMenu((v) => !v)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl border border-app bg-app hover:border-strong transition-colors text-left"
          >
            <span className="flex-1 truncate text-sm font-medium text-app">
              {activeGroup ? activeGroup.name : 'No group selected'}
            </span>
            <ChevronDown
              size={16}
              className={cn('text-muted transition-transform', groupMenu && 'rotate-180')}
            />
          </button>
          <AnimatePresence>
            {groupMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setGroupMenu(false)} />
                <motion.div
                  className="absolute left-0 right-0 top-full mt-2 z-20 bg-card-solid border border-app rounded-2xl shadow-app-lg overflow-hidden"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.15 }}
                >
                  {data.groups.length === 0 && (
                    <div className="px-4 py-3 text-sm text-muted">No groups yet</div>
                  )}
                  {data.groups.map((g) => (
                    <button
                      key={g.id}
                      onClick={() => {
                        onSelectGroup(g.id);
                        setGroupMenu(false);
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 hover:bg-card transition-colors text-left"
                    >
                      <span className="flex-1 text-sm text-app truncate">{g.name}</span>
                      {g.id === data.activeGroupId && (
                        <Check size={16} className="text-neon" />
                      )}
                      <span className="text-xs text-faint">{g.members.length}p</span>
                    </button>
                  ))}
                  <button
                    onClick={() => {
                      setGroupMenu(false);
                      onNewGroup();
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2.5 border-t border-app hover:bg-card transition-colors text-left text-neon"
                  >
                    <Plus size={16} />
                    <span className="text-sm font-medium">New Group</span>
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

        {/* Privacy badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-neon-soft text-xs font-medium text-neon shrink-0">
          <span>🔒</span>
          <span>100% Client-Side — Free &amp; Offline</span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Currency */}
          <button
            onClick={() => setCurrencyOpen(true)}
            className="w-9 h-9 grid place-items-center rounded-xl border border-app bg-app text-app hover:border-strong transition-all font-semibold"
            title="Currency"
          >
            {data.profile.currency}
          </button>

          {/* Theme */}
          <div className="relative flex items-center rounded-xl border border-app bg-app p-0.5">
            {(['light', 'dark', 'night'] as Theme[]).map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                className={cn(
                  'w-8 h-8 grid place-items-center rounded-lg transition-all',
                  data.theme === t ? 'bg-[var(--neon)] text-white' : 'text-muted hover:text-app'
                )}
                title={t === 'light' ? 'Light' : t === 'dark' ? 'Dark' : 'OLED Night'}
              >
                {t === 'light' ? <Sun size={15} /> : t === 'dark' ? <Moon size={15} /> : <Monitor size={15} />}
              </button>
            ))}
          </div>

          {/* Export/Import */}
          <IconButton label="Backup" onClick={() => fileRef.current?.click()}>
            <Upload size={17} />
          </IconButton>
          <IconButton
            label="Export JSON"
            onClick={() => {
              const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'fairsplit_backup.json';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <Download size={17} />
          </IconButton>
          <input
            ref={fileRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const reader = new FileReader();
              reader.onload = () => {
                try {
                  const parsed = JSON.parse(reader.result as string) as AppData;
                  if (parsed.groups) onUpdateData(() => parsed);
                } catch {
                  /* ignore */
                }
              };
              reader.readAsText(f);
              e.target.value = '';
            }}
          />

          {/* Profile */}
          <button
            onClick={() => setProfileOpen(true)}
            className="w-9 h-9 rounded-xl grid place-items-center text-white font-semibold text-sm shadow-app"
            style={{ backgroundColor: data.profile.color }}
            title="Profile"
          >
            {data.profile.name.charAt(0).toUpperCase()}
          </button>
        </div>
      </div>

      {/* Profile Modal */}
      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        profile={data.profile}
        onSave={(p) => onUpdateData((d) => ({ ...d, profile: p }))}
      />
      <CurrencyModal
        open={currencyOpen}
        onClose={() => setCurrencyOpen(false)}
        currency={data.profile.currency}
        onSave={(c) => onUpdateData((d) => ({ ...d, profile: { ...d.profile, currency: c } }))}
      />
    </header>
  );
}

function ProfileModal({
  open,
  onClose,
  profile,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSave: (p: UserProfile) => void;
}) {
  const [name, setName] = useState(profile.name);
  const [color, setColor] = useState(profile.color);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your Profile"
      subtitle="This is your local identity — no account needed"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave({ ...profile, name: name.trim() || 'Me', color });
              onClose();
            }}
          >
            Save
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl grid place-items-center text-white text-2xl font-bold shadow-app"
            style={{ backgroundColor: color }}
          >
            {(name || 'M').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-app mb-1.5">Your Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-app mb-2">Avatar Color</label>
          <div className="flex flex-wrap gap-2.5">
            {AVATAR_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={cn(
                  'w-9 h-9 rounded-full transition-all',
                  color === c ? 'ring-2 ring-offset-2 ring-offset-[var(--bg)] scale-110' : 'hover:scale-105'
                )}
                style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : undefined }}
              >
                {color === c && <Check size={16} className="text-white mx-auto" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Modal>
  );
}

function CurrencyModal({
  open,
  onClose,
  currency,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  currency: CurrencySymbol;
  onSave: (c: CurrencySymbol) => void;
}) {
  const [selected, setSelected] = useState(currency);
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Default Currency"
      subtitle="Updates all amounts across the app"
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={() => {
              onSave(selected);
              onClose();
            }}
          >
            Apply
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-5 gap-3">
        {CURRENCIES.map((c) => (
          <button
            key={c}
            onClick={() => setSelected(c)}
            className={cn(
              'aspect-square rounded-2xl grid place-items-center text-2xl font-bold transition-all border-2',
              selected === c
                ? 'border-[var(--neon)] bg-neon-soft text-neon scale-105'
                : 'border-app bg-app text-app hover:border-strong'
            )}
          >
            {c}
          </button>
        ))}
      </div>
    </Modal>
  );
}
