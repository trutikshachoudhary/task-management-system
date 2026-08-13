'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import clsx from 'clsx';
import { PRIORITY_ORDER, PriorityBadge } from './Badges';
import { Avatar } from './Avatar';
import { TaskPriority, TaskStatus, User } from '@/lib/api';

const STATUS_OPTIONS: { value: TaskStatus; dot: string }[] = [
  { value: 'Backlog', dot: 'bg-orange-500' },
  { value: 'To Do', dot: 'bg-text-muted' },
  { value: 'Doing', dot: 'bg-accent-500' },
  { value: 'Completed', dot: 'bg-emerald-500' },
  { value: 'On Hold', dot: 'bg-amber-500' },
];

function usePopover(onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);
  return ref;
}

export function PriorityPicker({
  value,
  onChange,
}: {
  value: TaskPriority;
  onChange: (value: TaskPriority) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = usePopover(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1 rounded-md px-1.5 py-1 text-sm hover:bg-surface-muted"
      >
        <PriorityBadge priority={value} />
        <ChevronDown className="h-3 w-3 text-text-muted" />
      </button>
      {open && (
        <div className="animate-fade-in absolute right-0 top-8 z-30 w-44 rounded-card border border-border bg-surface p-1.5 shadow-popover">
          <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-text-muted">
            Priority
          </p>
          {PRIORITY_ORDER.map((p) => (
            <button
              key={p}
              onClick={() => {
                onChange(p);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
            >
              <PriorityBadge priority={p} />
              {value === p && <Check className="h-3.5 w-3.5 text-accent-500" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function StatusPicker({
  value,
  onChange,
}: {
  value: TaskStatus;
  onChange: (value: TaskStatus) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = usePopover(() => setOpen(false));
  const current = STATUS_OPTIONS.find((s) => s.value === value);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm hover:bg-surface-muted"
      >
        <span className={`h-2 w-2 rounded-full ${current?.dot ?? 'bg-text-muted'}`} />
        <span className="text-text-primary">{value}</span>
        <ChevronDown className="h-3 w-3 text-text-muted" />
      </button>
      {open && (
        <div className="animate-fade-in absolute right-0 top-8 z-30 w-44 rounded-card border border-border bg-surface p-1.5 shadow-popover">
          <p className="px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-text-muted">
            Status
          </p>
          {STATUS_OPTIONS.map((s) => (
            <button
              key={s.value}
              onClick={() => {
                onChange(s.value);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
            >
              <span className="flex items-center gap-1.5">
                <span className={`h-2 w-2 rounded-full ${s.dot}`} />
                {s.value}
              </span>
              {value === s.value && (
                <Check className="h-3.5 w-3.5 text-accent-500" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function UserPicker({
  value,
  users,
  onChange,
  placeholder = 'Unassigned',
  allowClear = true,
}: {
  value?: User | null;
  users: User[];
  onChange: (user: User | null) => void;
  placeholder?: string;
  allowClear?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = usePopover(() => setOpen(false));

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm hover:bg-surface-muted"
      >
        {value ? (
          <>
            <Avatar name={value.name} size={18} />
            <span className="truncate text-text-primary">{value.name}</span>
          </>
        ) : (
          <span className="text-text-muted">{placeholder}</span>
        )}
        <ChevronDown className="h-3 w-3 text-text-muted" />
      </button>
      {open && (
        <div className="animate-fade-in absolute right-0 top-8 z-30 max-h-56 w-48 overflow-y-auto rounded-card border border-border bg-surface p-1.5 shadow-popover">
          {allowClear && (
            <button
              onClick={() => {
                onChange(null);
                setOpen(false);
              }}
              className="flex w-full items-center rounded-md px-2 py-1.5 text-sm text-text-muted hover:bg-surface-muted"
            >
              Unassigned
            </button>
          )}
          {users.map((u) => (
            <button
              key={u.id}
              onClick={() => {
                onChange(u);
                setOpen(false);
              }}
              className={clsx(
                'flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm hover:bg-surface-muted',
                value?.id === u.id ? 'text-text-primary' : 'text-text-secondary',
              )}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Avatar name={u.name} size={18} />
                {u.name}
              </span>
              {value?.id === u.id && (
                <Check className="h-3.5 w-3.5 text-accent-500" />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function MembersPicker({
  values,
  users,
  onChange,
}: {
  values: User[];
  users: User[];
  onChange: (users: User[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = usePopover(() => setOpen(false));

  const toggle = (user: User) => {
    const exists = values.some((v) => v.id === user.id);
    onChange(
      exists ? values.filter((v) => v.id !== user.id) : [...values, user],
    );
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-sm hover:bg-surface-muted"
      >
        {values.length ? (
          <div className="flex items-center -space-x-1.5">
            {values.slice(0, 3).map((u) => (
              <Avatar key={u.id} name={u.name} size={18} />
            ))}
          </div>
        ) : (
          <span className="text-text-muted">Add members</span>
        )}
        <ChevronDown className="h-3 w-3 text-text-muted" />
      </button>
      {open && (
        <div className="animate-fade-in absolute right-0 top-8 z-30 max-h-56 w-48 overflow-y-auto rounded-card border border-border bg-surface p-1.5 shadow-popover">
          {users.map((u) => {
            const active = values.some((v) => v.id === u.id);
            return (
              <button
                key={u.id}
                onClick={() => toggle(u)}
                className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Avatar name={u.name} size={18} />
                  {u.name}
                </span>
                {active && <Check className="h-3.5 w-3.5 text-accent-500" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
