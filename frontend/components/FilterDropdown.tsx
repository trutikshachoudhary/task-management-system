'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Check, X } from 'lucide-react';
import clsx from 'clsx';
import { PRIORITY_ORDER, PriorityBadge } from './Badges';
import { Avatar } from './Avatar';
import { Task, TaskPriority, TaskStatus, User } from '@/lib/api';

export interface TaskFilters {
  status: TaskStatus[];
  priority: TaskPriority[];
  assigneeIds: string[];
  labels: string[];
  reporterIds: string[];
  dueDateBucket: 'overdue' | 'today' | 'week' | 'later' | 'none' | null;
}

export const EMPTY_FILTERS: TaskFilters = {
  status: [],
  priority: [],
  assigneeIds: [],
  labels: [],
  reporterIds: [],
  dueDateBucket: null,
};

export function countActiveFilters(filters: TaskFilters) {
  return (
    filters.status.length +
    filters.priority.length +
    filters.assigneeIds.length +
    filters.labels.length +
    filters.reporterIds.length +
    (filters.dueDateBucket ? 1 : 0)
  );
}

const STATUS_OPTIONS: { value: TaskStatus; dot: string }[] = [
  { value: 'Backlog', dot: 'bg-orange-500' },
  { value: 'To Do', dot: 'bg-text-muted' },
  { value: 'Doing', dot: 'bg-accent-500' },
  { value: 'Completed', dot: 'bg-emerald-500' },
  { value: 'On Hold', dot: 'bg-amber-500' },
];

const DUE_DATE_OPTIONS: { value: NonNullable<TaskFilters['dueDateBucket']>; label: string }[] = [
  { value: 'overdue', label: 'Overdue' },
  { value: 'today', label: 'Due Today' },
  { value: 'week', label: 'Due This Week' },
  { value: 'later', label: 'Due Later' },
  { value: 'none', label: 'No Due Date' },
];

type FieldKey =
  | 'status'
  | 'priority'
  | 'members'
  | 'dueDate'
  | 'teams'
  | 'labels'
  | 'reporter';

const FIELDS: { key: FieldKey; label: string }[] = [
  { key: 'status', label: 'Status' },
  { key: 'priority', label: 'Priority' },
  { key: 'members', label: 'Members' },
  { key: 'dueDate', label: 'Due Date' },
  { key: 'teams', label: 'Teams' },
  { key: 'labels', label: 'Labels' },
  { key: 'reporter', label: 'Reporter' },
];

export function FilterDropdown({
  filters,
  onChange,
  tasks,
  users,
  onClose,
}: {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  tasks: Task[];
  users: User[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [activeField, setActiveField] = useState<FieldKey | null>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  const uniqueLabels = Array.from(
    new Set(tasks.flatMap((t) => t.labels ?? [])),
  );
  const reporters = users.filter((u) =>
    tasks.some((t) => t.reporter?.id === u.id),
  );

  const toggle = <K extends keyof TaskFilters>(
    key: K,
    value: TaskFilters[K] extends (infer U)[] ? U : never,
  ) => {
    const arr = filters[key] as unknown[];
    const next = arr.includes(value)
      ? arr.filter((v) => v !== value)
      : [...arr, value];
    onChange({ ...filters, [key]: next });
  };

  return (
    <div
      ref={ref}
      className="animate-fade-in absolute right-0 top-11 z-20 flex w-56 rounded-card border border-border bg-surface p-1.5 shadow-popover"
    >
      <div className="flex w-full flex-col">
        {countActiveFilters(filters) > 0 && (
          <button
            onClick={() => onChange(EMPTY_FILTERS)}
            className="mb-1 flex items-center justify-between rounded-md px-2 py-1.5 text-xs font-medium text-priority-high hover:bg-surface-muted"
          >
            Clear all filters
            <X className="h-3 w-3" />
          </button>
        )}
        {FIELDS.map((field) => (
          <div
            key={field.key}
            className="relative"
            onMouseEnter={() => setActiveField(field.key)}
          >
            <button
              onClick={() =>
                setActiveField((prev) => (prev === field.key ? null : field.key))
              }
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
            >
              <span className="flex items-center gap-1.5">
                {field.label}
                {fieldActiveCount(field.key, filters) > 0 && (
                  <span className="rounded-full bg-accent-500 px-1.5 text-[10px] font-semibold text-white">
                    {fieldActiveCount(field.key, filters)}
                  </span>
                )}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-text-muted" />
            </button>

            {activeField === field.key && (
              <div className="absolute left-full top-0 z-30 ml-1 max-h-72 w-52 overflow-y-auto rounded-card border border-border bg-surface p-1.5 shadow-popover">
                {field.key === 'status' &&
                  STATUS_OPTIONS.map((opt) => (
                    <OptionRow
                      key={opt.value}
                      active={filters.status.includes(opt.value)}
                      onClick={() => toggle('status', opt.value)}
                    >
                      <span className={`h-2 w-2 rounded-full ${opt.dot}`} />
                      {opt.value}
                    </OptionRow>
                  ))}

                {field.key === 'priority' &&
                  PRIORITY_ORDER.map((p) => (
                    <OptionRow
                      key={p}
                      active={filters.priority.includes(p)}
                      onClick={() => toggle('priority', p)}
                    >
                      <PriorityBadge priority={p} />
                    </OptionRow>
                  ))}

                {field.key === 'members' &&
                  (users.length ? (
                    users.map((u) => (
                      <OptionRow
                        key={u.id}
                        active={filters.assigneeIds.includes(u.id)}
                        onClick={() => toggle('assigneeIds', u.id)}
                      >
                        <Avatar name={u.name} size={18} />
                        <span className="truncate">{u.name}</span>
                      </OptionRow>
                    ))
                  ) : (
                    <EmptyState text="No members yet" />
                  ))}

                {field.key === 'reporter' &&
                  (reporters.length ? (
                    reporters.map((u) => (
                      <OptionRow
                        key={u.id}
                        active={filters.reporterIds.includes(u.id)}
                        onClick={() => toggle('reporterIds', u.id)}
                      >
                        <Avatar name={u.name} size={18} />
                        <span className="truncate">{u.name}</span>
                      </OptionRow>
                    ))
                  ) : (
                    <EmptyState text="No reporters set" />
                  ))}

                {field.key === 'labels' &&
                  (uniqueLabels.length ? (
                    uniqueLabels.map((label) => (
                      <OptionRow
                        key={label}
                        active={filters.labels.includes(label)}
                        onClick={() => toggle('labels', label)}
                      >
                        {label}
                      </OptionRow>
                    ))
                  ) : (
                    <EmptyState text="No labels yet" />
                  ))}

                {field.key === 'dueDate' &&
                  DUE_DATE_OPTIONS.map((opt) => (
                    <OptionRow
                      key={opt.value}
                      active={filters.dueDateBucket === opt.value}
                      onClick={() =>
                        onChange({
                          ...filters,
                          dueDateBucket:
                            filters.dueDateBucket === opt.value
                              ? null
                              : opt.value,
                        })
                      }
                    >
                      {opt.label}
                    </OptionRow>
                  ))}

                {field.key === 'teams' && <EmptyState text="No teams configured" />}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function fieldActiveCount(key: FieldKey, filters: TaskFilters) {
  switch (key) {
    case 'status':
      return filters.status.length;
    case 'priority':
      return filters.priority.length;
    case 'members':
      return filters.assigneeIds.length;
    case 'labels':
      return filters.labels.length;
    case 'reporter':
      return filters.reporterIds.length;
    case 'dueDate':
      return filters.dueDateBucket ? 1 : 0;
    default:
      return 0;
  }
}

function OptionRow({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm text-text-secondary hover:bg-surface-muted"
    >
      <span
        className={clsx(
          'flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border',
          active ? 'border-accent-500 bg-accent-500 text-white' : 'border-border',
        )}
      >
        {active && <Check className="h-2.5 w-2.5" />}
      </span>
      <span className="flex flex-1 items-center gap-1.5 truncate">
        {children}
      </span>
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="px-2 py-2 text-xs text-text-muted">{text}</p>;
}

export function applyTaskFilters(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter((t) => {
    if (filters.status.length && !filters.status.includes(t.status)) return false;
    if (filters.priority.length && !filters.priority.includes(t.priority))
      return false;
    if (
      filters.assigneeIds.length &&
      !(t.assignee && filters.assigneeIds.includes(t.assignee.id))
    )
      return false;
    if (
      filters.reporterIds.length &&
      !(t.reporter && filters.reporterIds.includes(t.reporter.id))
    )
      return false;
    if (
      filters.labels.length &&
      !t.labels?.some((l) => filters.labels.includes(l))
    )
      return false;
    if (filters.dueDateBucket) {
      const bucket = getDueDateBucket(t.dueDate);
      if (bucket !== filters.dueDateBucket) return false;
    }
    return true;
  });
}

function getDueDateBucket(dueDate?: string): NonNullable<TaskFilters['dueDateBucket']> {
  if (!dueDate) return 'none';
  const d = new Date(dueDate);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfWeek = new Date(startOfToday);
  endOfWeek.setDate(endOfWeek.getDate() + (7 - startOfToday.getDay()));

  if (d < startOfToday) return 'overdue';
  if (d.toDateString() === startOfToday.toDateString()) return 'today';
  if (d <= endOfWeek) return 'week';
  return 'later';
}
