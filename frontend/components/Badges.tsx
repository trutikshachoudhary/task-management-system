import clsx from 'clsx';
import { ArrowUp, ArrowRight, ArrowDown, Minus, Tag, ChevronsUp } from 'lucide-react';
import { TaskPriority } from '@/lib/api';

export const PRIORITY_CONFIG: Record<
  TaskPriority,
  { color: string; icon: typeof ArrowUp }
> = {
  Urgent: { color: 'text-priority-urgent', icon: ChevronsUp },
  High: { color: 'text-priority-high', icon: ArrowUp },
  Medium: { color: 'text-priority-medium', icon: ArrowRight },
  Low: { color: 'text-priority-low', icon: ArrowDown },
  'No Priority': { color: 'text-text-muted', icon: Minus },
};

export const PRIORITY_ORDER: TaskPriority[] = [
  'No Priority',
  'Urgent',
  'High',
  'Medium',
  'Low',
];

export function PriorityBadge({
  priority,
  compact = false,
}: {
  priority: TaskPriority;
  compact?: boolean;
}) {
  const config = PRIORITY_CONFIG[priority] ?? PRIORITY_CONFIG.Medium;
  const Icon = config.icon;
  return (
    <span
      className={clsx(
        'inline-flex items-center gap-1 text-xs font-medium',
        config.color,
      )}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
      {!compact && priority}
    </span>
  );
}

export function LabelChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-border bg-surface-muted px-2 py-0.5 text-[11px] font-medium text-text-secondary">
      <Tag className="h-3 w-3" />
      {label}
    </span>
  );
}
