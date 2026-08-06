import { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, MessageCircle, Copy, Check, Share2, Download } from 'lucide-react';
import type { Group } from '@/types';
import { cn, formatMoney } from '@/lib/utils';
import { computeNetBalances, simplifyDebts, totalSpend } from '@/lib/calc';
import { exportCSV, buildShareSummary, copyToClipboard } from '@/lib/export';
import { Button } from './Button';

interface ExportTabProps {
  group: Group;
  currency: string;
}

export function ExportTab({ group, currency }: ExportTabProps) {
  const [copied, setCopied] = useState(false);
  const summary = buildShareSummary(group, currency);
  const balances = computeNetBalances(group);
  const debts = simplifyDebts(balances);
  const total = totalSpend(group);

  const memberName = (id: string) => group.members.find((m) => m.id === id)?.name ?? '?';

  const handleCopy = async () => {
    try {
      await copyToClipboard(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(summary);
    window.open(`https://wa.me/?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-5">
      {/* CSV Export */}
      <div className="bg-card border border-app rounded-2xl p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-neon-soft grid place-items-center text-neon shrink-0">
            <FileText size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-app">Download CSV Report</h2>
            <p className="text-sm text-muted">
              Full spreadsheet with all expenses, settlements, and final balances
            </p>
          </div>
        </div>
        <Button
          variant="secondary"
          onClick={() => exportCSV(group, currency)}
          icon={<Download size={17} />}
        >
          Download CSV
        </Button>
      </div>

      {/* WhatsApp/iMessage Summary */}
      <div className="bg-card border border-app rounded-2xl p-5">
        <div className="flex items-start gap-3 mb-4">
          <div className="w-11 h-11 rounded-xl bg-success-500/10 grid place-items-center text-success-500 shrink-0">
            <MessageCircle size={22} />
          </div>
          <div>
            <h2 className="font-semibold text-app">Chat Summary</h2>
            <p className="text-sm text-muted">
              Copy or share a clean "who owes whom" summary for group chats
            </p>
          </div>
        </div>

        {/* Preview */}
        <div className="bg-app border border-app rounded-xl p-4 mb-4">
          <pre className="text-sm text-app whitespace-pre-wrap font-mono leading-relaxed">
            {summary}
          </pre>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button
            variant={copied ? 'success' : 'secondary'}
            onClick={handleCopy}
            icon={copied ? <Check size={17} /> : <Copy size={17} />}
          >
            {copied ? 'Copied!' : 'Copy Summary'}
          </Button>
          <Button
            variant="secondary"
            onClick={handleWhatsApp}
            icon={<Share2 size={17} />}
          >
            Share via WhatsApp
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-card border border-app rounded-2xl p-4 text-center">
          <p className="text-xs text-muted mb-1">Total Spend</p>
          <p className="text-lg font-bold text-app">{formatMoney(total, currency)}</p>
        </div>
        <div className="bg-card border border-app rounded-2xl p-4 text-center">
          <p className="text-xs text-muted mb-1">Expenses</p>
          <p className="text-lg font-bold text-app">{group.expenses.length}</p>
        </div>
        <div className="bg-card border border-app rounded-2xl p-4 text-center">
          <p className="text-xs text-muted mb-1">Settlements</p>
          <p className="text-lg font-bold text-app">{group.settlements.length}</p>
        </div>
      </div>

      {/* Settlements Log */}
      {group.settlements.length > 0 && (
        <div className="bg-card border border-app rounded-2xl p-5">
          <h2 className="font-semibold text-app mb-3">Settlement History</h2>
          <div className="space-y-2 overflow-x-auto">
            {group.settlements.map((s) => (
              <div key={s.id} className="flex items-center gap-2 text-sm flex-wrap sm:flex-nowrap">
                <Check size={16} className="text-success-500" />
                <span className="text-app font-medium">{memberName(s.fromId)}</span>
                <span className="text-muted">paid</span>
                <span className="text-app font-medium">{memberName(s.toId)}</span>
                <span className="text-neon font-semibold ml-auto">{formatMoney(s.amount, currency)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
