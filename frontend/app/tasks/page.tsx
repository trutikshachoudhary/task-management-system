'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, Task, TaskStatus, User } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { TaskBoard } from '@/components/TaskBoard';
import { TaskList } from '@/components/TaskList';
import { TaskModal, TaskFormValues } from '@/components/TaskModal';
import { FieldKey } from '@/components/FieldsDropdown';
import { applyTaskFilters, EMPTY_FILTERS, TaskFilters } from '@/components/FilterDropdown';

const EMPTY_BOARD: Record<TaskStatus, Task[]> = {
  Backlog: [],
  'To Do': [],
  Doing: [],
  Completed: [],
  'On Hold': [],
};

const DEFAULT_FIELDS: Record<FieldKey, boolean> = {
  priority: true,
  members: true,
  dueDate: true,
  labels: false,
  status: false,
  reporter: false,
};

export default function TasksPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [board, setBoard] = useState<Record<TaskStatus, Task[]>>(EMPTY_BOARD);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [view, setView] = useState<'list' | 'board'>('board');
  const [visibleFields, setVisibleFields] =
    useState<Record<FieldKey, boolean>>(DEFAULT_FIELDS);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TaskFilters>(EMPTY_FILTERS);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState<TaskStatus>('To Do');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const loadBoard = useCallback(async () => {
    setLoading(true);
    try {
      const [data, userList] = await Promise.all([
        api.tasks.board(),
        api.users.list(),
      ]);
      setBoard({ ...EMPTY_BOARD, ...data });
      setUsers(userList);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) loadBoard();
  }, [user, loadBoard]);

  // ⌘F / Ctrl+F focuses search instead of the browser's find bar
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'f') {
        e.preventDefault();
        document
          .querySelector<HTMLInputElement>('input[placeholder*="Search"]')
          ?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const allTasks = useMemo(() => Object.values(board).flat(), [board]);

  const filteredBoard = useMemo(() => {
    const q = search.toLowerCase().trim();
    const filtered = {} as Record<TaskStatus, Task[]>;
    for (const status of Object.keys(board) as TaskStatus[]) {
      let tasks = board[status];
      if (q) tasks = tasks.filter((t) => t.title.toLowerCase().includes(q));
      tasks = applyTaskFilters(tasks, filters);
      filtered[status] = tasks;
    }
    return filtered;
  }, [board, search, filters]);

  const openCreateModal = (status: TaskStatus) => {
    setModalStatus(status);
    setModalOpen(true);
  };

  const handleSave = async (values: TaskFormValues) => {
    await api.tasks.create(values);
    await loadBoard();
  };

  const handleMoveTask = async (
    taskId: string,
    status: TaskStatus,
    position: number,
  ) => {
    setBoard((prev) => {
      const next: Record<TaskStatus, Task[]> = { ...prev };
      let moved: Task | undefined;
      for (const s of Object.keys(next) as TaskStatus[]) {
        const idx = next[s].findIndex((t) => t.id === taskId);
        if (idx !== -1) {
          moved = { ...next[s][idx], status };
          next[s] = next[s].filter((t) => t.id !== taskId);
        }
      }
      if (moved) next[status] = [...next[status], moved];
      return next;
    });
    await api.tasks.reorder(taskId, status, position);
    await loadBoard();
  };

  const toggleField = (field: FieldKey) =>
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));

  if (authLoading || !user) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <TopBar
          title="Tasks"
          view={view}
          onViewChange={setView}
          visibleFields={visibleFields}
          onToggleField={toggleField}
          search={search}
          onSearchChange={setSearch}
          onAddTask={() => openCreateModal('To Do')}
          onMenuClick={() => setSidebarOpen(true)}
          filters={filters}
          onFiltersChange={setFilters}
          tasks={allTasks}
          users={users}
        />

        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {loading ? (
            <BoardSkeleton />
          ) : view === 'board' ? (
            <TaskBoard
              tasksByStatus={filteredBoard}
              onAddTask={openCreateModal}
              onTaskClick={(task) => router.push(`/tasks/${task.id}`)}
              onMoveTask={handleMoveTask}
            />
          ) : (
            <TaskList
              tasksByStatus={filteredBoard}
              visibleFields={visibleFields}
              onAddTask={openCreateModal}
              onTaskClick={(task) => router.push(`/tasks/${task.id}`)}
            />
          )}
        </main>
      </div>

      {modalOpen && (
        <TaskModal
          initialStatus={modalStatus}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function BoardSkeleton() {
  return (
    <div className="flex gap-4">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className="h-[70vh] w-[300px] shrink-0 animate-pulse rounded-card bg-surface-muted"
        />
      ))}
    </div>
  );
}
