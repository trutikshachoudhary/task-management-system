'use client';

import { useEffect, useState } from 'react';
import { X, Trash2 } from 'lucide-react';
import { Task, TaskPriority, TaskStatus } from '@/lib/api';

const STATUSES: TaskStatus[] = ['Backlog', 'To Do', 'Doing', 'Completed', 'On Hold'];
const PRIORITIES: TaskPriority[] = ['No Priority', 'Urgent', 'High', 'Medium', 'Low'];

export interface TaskFormValues {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string;
  labels: string[];
}

export function TaskModal({
  initialStatus,
  task,
  onClose,
  onSave,
  onDelete,
}: {
  initialStatus?: TaskStatus;
  task?: Task | null;
  onClose: () => void;
  onSave: (values: TaskFormValues) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const [values, setValues] = useState<TaskFormValues>({
    title: task?.title ?? '',
    description: task?.description ?? '',
    status: task?.status ?? initialStatus ?? 'To Do',
    priority: task?.priority ?? 'Medium',
    dueDate: task?.dueDate ?? '',
    labels: task?.labels ?? [],
  });
  const [labelInput, setLabelInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!values.title.trim()) {
      setError('Title is required');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(values);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    } finally {
      setSaving(false);
    }
  };

  const addLabel = () => {
    const trimmed = labelInput.trim();
    if (trimmed && !values.labels.includes(trimmed)) {
      setValues((v) => ({ ...v, labels: [...v.labels, trimmed] }));
    }
    setLabelInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="animate-fade-in w-full max-w-md rounded-card border border-border bg-surface shadow-popover">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="text-sm font-semibold text-text-primary">
            {task ? 'Edit Task' : 'New Task'}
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
              Title
            </label>
            <input
              autoFocus
              value={values.title}
              onChange={(e) =>
                setValues((v) => ({ ...v, title: e.target.value }))
              }
              placeholder="e.g. Write API Documentation"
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
              rows={3}
              placeholder="Add more detail…"
              className="w-full resize-none rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-text-secondary">
                Status
              </label>
              <select
                value={values.status}
                onChange={(e) =>
                  setValues((v) => ({
                    ...v,
                    status: e.target.value as TaskStatus,
                  }))
                }
                className="w-full rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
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
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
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

          <div>
            <label className="mb-1 block text-xs font-medium text-text-secondary">
              Labels
            </label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {values.labels.map((label) => (
                <span
                  key={label}
                  className="flex items-center gap-1 rounded-md bg-surface-muted px-2 py-0.5 text-xs text-text-secondary"
                >
                  {label}
                  <button
                    type="button"
                    onClick={() =>
                      setValues((v) => ({
                        ...v,
                        labels: v.labels.filter((l) => l !== label),
                      }))
                    }
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addLabel();
                  }
                }}
                placeholder="Add a label and press Enter"
                className="flex-1 rounded-md border border-border bg-canvas px-3 py-2 text-sm text-text-primary outline-none focus:border-accent-500"
              />
            </div>
          </div>

          {error && <p className="text-xs text-priority-high">{error}</p>}

          <div className="mt-1 flex items-center justify-between">
            {task && onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className="flex items-center gap-1.5 text-sm text-priority-high hover:opacity-80"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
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
                {saving ? 'Saving…' : task ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
