'use client';

import { useState } from 'react';
import { X } from 'lucide-react';
import { TaskPriority, User } from '@/lib/api';
import { PRIORITY_ORDER } from './Badges';

export interface ProjectFormValues {
  name: string;
  description?: string;
  priority: TaskPriority;
  leadId?: string;
  dueDate?: string;
}

export function ProjectModal({
  users,
  onClose,
  onSave,
}: {
  users: User[];
  onClose: () => void;
  onSave: (values: ProjectFormValues) => Promise<void>;
}) {
  const [values, setValues] = useState<ProjectFormValues>({
    name: '',
    description: '',
    priority: 'No Priority',
    leadId: undefined,
    dueDate: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.name.trim()) {
      setError('Name is required');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(values);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="animate-fade-in w-full max-w-md rounded-card border border-border bg-surface shadow-popover">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-text-primary">
            New Project
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-text-muted hover:bg-surface-muted"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 px-5 py-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Name
            </label>
            <input
              autoFocus
              value={values.name}
              onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
              placeholder="e.g. Design Homepage"
              className="w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Description
            </label>
            <textarea
              value={values.description}
              onChange={(e) =>
                setValues((v) => ({ ...v, description: e.target.value }))
              }
              rows={2}
              placeholder="What is this project about?"
              className="w-full resize-none rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Priority
              </label>
              <select
                value={values.priority}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    priority: e.target.value as TaskPriority,
                  }))
                }
                className="w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
              >
                {PRIORITY_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Lead
              </label>
              <select
                value={values.leadId ?? ''}
                onChange={(e) =>
                  setValues((v) => ({ ...v, leadId: e.target.value || undefined }))
                }
                className="w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Due Date
            </label>
            <input
              type="date"
              value={values.dueDate ?? ''}
              onChange={(e) =>
                setValues((v) => ({ ...v, dueDate: e.target.value }))
              }
              className="w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
            />
          </div>

          {error && <p className="text-xs text-priority-high">{error}</p>}

          <div className="mt-1 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-surface-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-accent-500 px-4 py-2 text-sm font-medium text-white hover:bg-accent-600 disabled:opacity-60"
            >
              {saving ? 'Creating…' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
