'use client';

import { useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import clsx from 'clsx';

export type FieldKey =
  | 'priority'
  | 'members'
  | 'dueDate'
  | 'labels'
  | 'status'
  | 'reporter';

const FIELD_LABELS: Record<FieldKey, string> = {
  priority: 'Priority',
  members: 'Members',
  dueDate: 'Due Date',
  labels: 'Labels',
  status: 'Status',
  reporter: 'Reporter',
};

export function FieldsDropdown({
  view,
  onViewChange,
  visibleFields,
  onToggleField,
  onClose,
}: {
  view: 'list' | 'board';
  onViewChange: (view: 'list' | 'board') => void;
  visibleFields: Record<FieldKey, boolean>;
  onToggleField: (field: FieldKey) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="animate-fade-in absolute right-0 top-11 z-20 w-64 rounded-card border border-border bg-surface p-2 shadow-popover"
    >
      <div className="mb-2 flex rounded-md bg-surface-muted p-1 text-sm font-medium">
        <button
          onClick={() => onViewChange('list')}
          className={clsx(
            'flex-1 rounded-md py-1.5 transition-colors',
            view === 'list'
              ? 'bg-surface text-text-primary shadow-card'
              : 'text-text-muted',
          )}
        >
          ☰ List
        </button>
        <button
          onClick={() => onViewChange('board')}
          className={clsx(
            'flex-1 rounded-md py-1.5 transition-colors',
            view === 'board'
              ? 'bg-surface text-text-primary shadow-card'
              : 'text-text-muted',
          )}
        >
          ⊞ Board
        </button>
      </div>

      <div className="flex flex-col">
        {(Object.keys(FIELD_LABELS) as FieldKey[]).map((key) => (
          <button
            key={key}
            onClick={() => onToggleField(key)}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
          >
            {FIELD_LABELS[key]}
            <span
              className={clsx(
                'flex h-4 w-4 items-center justify-center rounded border',
                visibleFields[key]
                  ? 'border-accent-500 bg-accent-500 text-white'
                  : 'border-border',
              )}
            >
              {visibleFields[key] && <Check className="h-3 w-3" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
