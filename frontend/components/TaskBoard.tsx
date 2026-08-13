'use client';

import { useState } from 'react';
import { Plus, MoreHorizontal } from 'lucide-react';
import { Task, TaskStatus } from '@/lib/api';
import { TaskCard } from './TaskCard';

const COLUMNS: { status: TaskStatus; dot: string }[] = [
  { status: 'To Do', dot: 'bg-text-muted' },
  { status: 'Doing', dot: 'bg-accent-500' },
  { status: 'Completed', dot: 'bg-emerald-500' },
  { status: 'On Hold', dot: 'bg-amber-500' },
];

export function TaskBoard({
  tasksByStatus,
  onAddTask,
  onTaskClick,
  onMoveTask,
}: {
  tasksByStatus: Record<TaskStatus, Task[]>;
  onAddTask: (status: TaskStatus) => void;
  onTaskClick: (task: Task) => void;
  onMoveTask: (taskId: string, status: TaskStatus, position: number) => void;
}) {
  const [dragOverColumn, setDragOverColumn] = useState<TaskStatus | null>(
    null,
  );

  return (
    <div className="flex h-full gap-4 overflow-x-auto pb-4">
      {COLUMNS.map((col) => {
        const tasks = tasksByStatus[col.status] ?? [];
        return (
          <div
            key={col.status}
            className="kanban-column flex h-full w-[300px] shrink-0 flex-col rounded-card border border-border bg-surface-muted/60"
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverColumn(col.status);
            }}
            onDragLeave={() => setDragOverColumn(null)}
            onDrop={(e) => {
              e.preventDefault();
              const taskId = e.dataTransfer.getData('text/task-id');
              if (taskId) onMoveTask(taskId, col.status, tasks.length);
              setDragOverColumn(null);
            }}
          >
            <div className="flex items-center justify-between px-3.5 pt-3.5">
              <div className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                <h2 className="text-sm font-semibold text-text-primary">
                  {col.status}
                </h2>
                <span className="rounded-full bg-surface px-1.5 py-0.5 text-[11px] font-medium text-text-muted">
                  {tasks.length}
                </span>
              </div>
              <div className="flex items-center gap-0.5">
                <button
                  onClick={() => onAddTask(col.status)}
                  className="rounded-md p-1 text-text-muted hover:bg-surface hover:text-text-secondary"
                >
                  <Plus className="h-4 w-4" />
                </button>
                <button className="rounded-md p-1 text-text-muted hover:bg-surface hover:text-text-secondary">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div
              className={`mt-3 flex flex-1 flex-col gap-2.5 overflow-y-auto px-3.5 pb-3.5 transition-colors ${
                dragOverColumn === col.status ? 'bg-accent-50/40 dark:bg-accent-500/5' : ''
              }`}
            >
              {tasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  draggable
                  onDragStart={(e) =>
                    e.dataTransfer.setData('text/task-id', task.id)
                  }
                  onClick={() => onTaskClick(task)}
                />
              ))}

              <button
                onClick={() => onAddTask(col.status)}
                className="flex items-center gap-1.5 rounded-card px-2 py-2 text-left text-sm text-text-muted transition-colors hover:bg-surface hover:text-text-secondary"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Task
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
