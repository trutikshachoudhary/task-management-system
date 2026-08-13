'use client';

import { useState } from 'react';
import { ChevronDown, MoreHorizontal, Plus } from 'lucide-react';
import clsx from 'clsx';
import { Task, TaskStatus } from '@/lib/api';
import { Avatar, AvatarStack } from './Avatar';
import { PriorityBadge } from './Badges';
import { formatFullDate } from '@/lib/utils';
import { FieldKey } from './FieldsDropdown';

const GROUPS: TaskStatus[] = ['To Do', 'Doing', 'Completed', 'On Hold'];

export function TaskList({
  tasksByStatus,
  visibleFields,
  onAddTask,
  onTaskClick,
}: {
  tasksByStatus: Record<TaskStatus, Task[]>;
  visibleFields: Record<FieldKey, boolean>;
  onAddTask: (status: TaskStatus) => void;
  onTaskClick: (task: Task) => void;
}) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <div className="flex flex-col gap-6">
      {GROUPS.map((status) => {
        const tasks = tasksByStatus[status] ?? [];
        const isCollapsed = collapsed[status];
        return (
          <div key={status}>
            <button
              onClick={() =>
                setCollapsed((prev) => ({ ...prev, [status]: !prev[status] }))
              }
              className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-text-primary"
            >
              <ChevronDown
                className={clsx(
                  'h-4 w-4 text-text-muted transition-transform',
                  isCollapsed && '-rotate-90',
                )}
              />
              {status}
              <span className="ml-1 text-xs font-normal text-text-muted">
                {tasks.length}
              </span>
            </button>

            {!isCollapsed && (
              <div className="animate-fade-in overflow-hidden rounded-card border border-border">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="bg-surface-muted text-left text-xs font-medium text-text-muted">
                      <th className="px-4 py-2.5 font-medium">Task</th>
                      {visibleFields.priority && (
                        <th className="px-4 py-2.5 font-medium">Priority</th>
                      )}
                      {visibleFields.members && (
                        <th className="px-4 py-2.5 font-medium">Members</th>
                      )}
                      {visibleFields.dueDate && (
                        <th className="px-4 py-2.5 font-medium">Due Date</th>
                      )}
                      {visibleFields.reporter && (
                        <th className="px-4 py-2.5 font-medium">Reporter</th>
                      )}
                      <th className="w-16 px-4 py-2.5 font-medium">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map((task) => (
                      <tr
                        key={task.id}
                        onClick={() => onTaskClick(task)}
                        className="cursor-pointer border-t border-border bg-surface transition-colors hover:bg-surface-muted"
                      >
                        <td className="px-4 py-3 font-medium text-text-primary">
                          {task.title}
                        </td>
                        {visibleFields.priority && (
                          <td className="px-4 py-3">
                            <PriorityBadge priority={task.priority} />
                          </td>
                        )}
                        {visibleFields.members && (
                          <td className="px-4 py-3">
                            {task.assignee ? (
                              <AvatarStack
                                names={[
                                  task.assignee.name,
                                  ...(task.members?.map((m) => m.name) ?? []),
                                ]}
                              />
                            ) : (
                              <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-border text-text-muted">
                                <Plus className="h-3 w-3" />
                              </span>
                            )}
                          </td>
                        )}
                        {visibleFields.dueDate && (
                          <td className="px-4 py-3 text-text-secondary">
                            {formatFullDate(task.dueDate) || (
                              <span className="text-text-muted">—</span>
                            )}
                          </td>
                        )}
                        {visibleFields.reporter && (
                          <td className="px-4 py-3">
                            {task.reporter ? (
                              <Avatar name={task.reporter.name} size={22} />
                            ) : (
                              <span className="text-text-muted">—</span>
                            )}
                          </td>
                        )}
                        <td
                          className="px-4 py-3 text-text-muted"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button className="rounded p-1 hover:bg-surface-muted">
                            <MoreHorizontal className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr className="border-t border-border bg-surface">
                      <td
                        colSpan={6}
                        className="px-4 py-2.5 text-text-muted"
                      >
                        <button
                          onClick={() => onAddTask(status)}
                          className="flex items-center gap-1.5 text-sm hover:text-text-secondary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add Task
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
