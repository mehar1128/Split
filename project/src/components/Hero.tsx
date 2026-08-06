import { motion } from 'framer-motion';
import { Zap, Plus, Shield, Users, BarChart3 } from 'lucide-react';
import { Button } from './Button';
import { cn } from '@/lib/utils';
import { CURRENCIES, type CurrencySymbol, type Group } from '@/types';

interface HeroProps {
  onLoadSample: () => void;
  onNewGroup: () => void;
  groups: Group[];
  onSelectGroup: (id: string) => void;
  currency: CurrencySymbol;
  onCurrencyChange: (c: CurrencySymbol) => void;
}

export function Hero({ onLoadSample, onNewGroup, groups, onSelectGroup, currency, onCurrencyChange }: HeroProps) {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-16">
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Animated icon */}
        <div className="relative w-24 h-24 mx-auto mb-6">
          <div className="absolute inset-0 rounded-3xl bg-[var(--neon)] opacity-20 blur-2xl animate-pulse" />
          <div className="relative w-24 h-24 rounded-3xl bg-[var(--neon)] grid place-items-center shadow-app-lg">
            <WalletIcon />
          </div>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-app tracking-tight mb-3">
          Split expenses{' '}
          <span className="text-neon">fairly</span>
        </h1>
        <p className="text-muted text-base sm:text-lg max-w-xl mx-auto mb-8">
          Track shared spending, simplify debts to the fewest payments, and settle up
          with QR codes. All in your browser — no account, no ads, fully offline.
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-12">
          <Button
            size="lg"
            onClick={onLoadSample}
            icon={<Zap size={19} />}
            className="w-full sm:w-auto"
          >
            Load Sample Trip (Bali 2026)
          </Button>
          <Button
            size="lg"
            variant="secondary"
            onClick={onNewGroup}
            icon={<Plus size={19} />}
            className="w-full sm:w-auto"
          >
            Create New Group
          </Button>
        </div>

        {/* Currency Selector */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <span className="text-sm text-muted">Currency</span>
          <div className="flex gap-1.5">
            {CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => onCurrencyChange(c)}
                className={cn(
                  'w-10 h-10 rounded-xl grid place-items-center text-lg font-bold transition-all border-2',
                  currency === c
                    ? 'border-[var(--neon)] bg-neon-soft text-neon'
                    : 'border-app bg-card text-app hover:border-strong'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        {/* Feature cards */}
        <div className="grid sm:grid-cols-3 gap-4">
          <FeatureCard
            icon={<Users size={22} />}
            title="Smart Splits"
            desc="Equal, exact, percentages, or shares — split any way you need."
          />
          <FeatureCard
            icon={<BarChart3 size={22} />}
            title="Debt Simplification"
            desc="Turn 15 cross-payments into 3 direct ones with greedy matching."
          />
          <FeatureCard
            icon={<Shield size={22} />}
            title="100% Private"
            desc="Everything stays in your browser. No server, no login, no tracking."
          />
        </div>

        {/* Saved Groups */}
        {groups.length > 0 && (
          <div className="mt-10 text-left">
            <h2 className="text-lg font-semibold text-app mb-4">Your Groups</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {groups.map((g) => (
                <button
                  key={g.id}
                  onClick={() => onSelectGroup(g.id)}
                  className="bg-card border border-app rounded-2xl p-4 text-left hover:border-strong transition-colors"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-app">{g.name}</span>
                    <span className="text-xs text-faint">{g.members.length} members</span>
                  </div>
                  <div className="flex items-center">
                    {g.members.slice(0, 5).map((m, i) => (
                      <div
                        key={m.id}
                        className="w-7 h-7 rounded-full grid place-items-center text-white text-xs font-semibold border-2 border-card"
                        style={{ backgroundColor: m.color, marginLeft: i === 0 ? 0 : -8 }}
                      >
                        {m.name.charAt(0)}
                      </div>
                    ))}
                    {g.members.length > 5 && (
                      <span className="text-xs text-muted ml-1.5">+{g.members.length - 5}</span>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}

function WalletIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
      <path d="M3 5v14" />
      <path d="M21 12v6a2 2 0 0 1-2 2" />
      <path d="M16 12h6" />
      <circle cx="18.5" cy="12" r="0.5" fill="white" />
    </svg>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <motion.div
      className="bg-card border border-app rounded-2xl p-5 text-left"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
    >
      <div className="w-10 h-10 rounded-xl bg-neon-soft grid place-items-center text-neon mb-3">
        {icon}
      </div>
      <h3 className="font-semibold text-app mb-1">{title}</h3>
      <p className="text-sm text-muted leading-relaxed">{desc}</p>
    </motion.div>
  );
}
