import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { Group } from '@/types';
import { Modal } from './Modal';
import { Button } from './Button';
import { cn } from '@/lib/utils';
import { createGroup } from '@/lib/storage';

interface NewGroupModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (g: Group) => void;
}

const DEFAULT_NAMES = ['Alice', 'Bob', 'Carol'];

export function NewGroupModal({ open, onClose, onCreate }: NewGroupModalProps) {
  const [name, setName] = useState('');
  const [members, setMembers] = useState<string[]>([...DEFAULT_NAMES]);

  const updateMember = (i: number, val: string) =>
    setMembers((arr) => arr.map((m, idx) => (idx === i ? val : m)));
  const addMember = () => setMembers((arr) => [...arr, '']);
  const removeMember = (i: number) => setMembers((arr) => arr.filter((_, idx) => idx !== i));

  const handleCreate = () => {
    const cleanName = name.trim() || 'New Group';
    const cleanMembers = members.map((m) => m.trim()).filter(Boolean);
    if (cleanMembers.length < 2) return;
    onCreate(createGroup(cleanName, cleanMembers));
    setName('');
    setMembers([...DEFAULT_NAMES]);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create New Group"
      subtitle="Add a group and at least 2 members to start splitting"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={members.filter((m) => m.trim()).length < 2}>
            Create Group
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-app mb-1.5">Group Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Bali Trip 2026"
            className="w-full px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-app mb-2">Members</label>
          <div className="space-y-2.5">
            {members.map((m, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className="w-9 h-9 rounded-xl grid place-items-center text-white text-sm font-semibold shrink-0"
                  style={{ backgroundColor: ['#0ea5e9', '#22c55e', '#f97316', '#ec4899', '#8b5cf6', '#f59e0b'][i % 6] }}
                >
                  {(m || '?').charAt(0).toUpperCase()}
                </div>
                <input
                  value={m}
                  onChange={(e) => updateMember(i, e.target.value)}
                  placeholder={`Member ${i + 1}`}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-app bg-app text-app placeholder:text-faint focus:border-[var(--neon)] focus:outline-none transition-colors"
                />
                {members.length > 2 && (
                  <button
                    onClick={() => removeMember(i)}
                    className="w-9 h-9 grid place-items-center rounded-xl text-error-500 hover:bg-error-500/10 transition-colors shrink-0"
                  >
                    <Trash2 size={17} />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button
            onClick={addMember}
            className="mt-3 flex items-center gap-1.5 text-sm text-neon hover:underline font-medium"
          >
            <Plus size={16} /> Add member
          </button>
        </div>
      </div>
    </Modal>
  );
}
