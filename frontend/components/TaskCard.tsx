'use client';

import { MoreHorizontal, CalendarDays } from 'lucide-react';
import { Task } from '@/lib/api';
import { Avatar } from './Avatar';
import { LabelChip } from './Badges';
import { formatShortDate } from '@/lib/utils';

export function TaskCard({
  task,
  onClick,
  draggable,
  onDragStart,
}: {
  task: Task;
  onClick?: () => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent) => void;
}) {
  return (
    <div
      draggable={draggable}
      onDragStart={onDragStart}
      onClick={onClick}
      className="group animate-fade-in cursor-pointer rounded-card border border-border bg-surface p-3.5 shadow-card transition-shadow hover:shadow-popover"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium leading-snug text-text-primary">
          {task.title}
        </h3>
        <button
          onClick={(e) => e.stopPropagation()}
          className="shrink-0 rounded p-0.5 text-text-muted opacity-0 transition-opacity hover:bg-surface-muted group-hover:opacity-100"
        >
          <MoreHorizontal className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Avatar name={task.assignee?.name} size={20} />
          <span className="text-xs text-text-secondary">
            {task.assignee?.name ?? 'Unassigned'}
          </span>
        </div>
        {task.dueDate && (
          <span className="inline-flex items-center gap-1 rounded-md bg-priority-high/10 px-1.5 py-0.5 text-[11px] font-medium text-priority-high">
            <CalendarDays className="h-3 w-3" />
            {formatShortDate(task.dueDate)}
          </span>
        )}
      </div>

      {task.labels?.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {task.labels.map((label, i) => (
            <LabelChip key={`${label}-${i}`} label={label} />
          ))}
        </div>
      )}
    </div>
  );
}
