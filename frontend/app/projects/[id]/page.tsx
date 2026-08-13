'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight, Menu, PanelLeft } from 'lucide-react';
import { api, Project, Task, TaskStatus, User } from '@/lib/api';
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

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [board, setBoard] = useState<Record<TaskStatus, Task[]>>(EMPTY_BOARD);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [view, setView] = useState<'list' | 'board'>('list');
  const [visibleFields, setVisibleFields] =
    useState<Record<FieldKey, boolean>>(DEFAULT_FIELDS);
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState<TaskFilters>(EMPTY_FILTERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState<TaskStatus>('To Do');

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const load = useCallback(async () => {
    if (!params.id) return;
    setLoading(true);
    try {
      const [p, b, u] = await Promise.all([
        api.projects.get(params.id),
        api.tasks.board(params.id),
        api.users.list(),
      ]);
      setProject(p);
      setBoard({ ...EMPTY_BOARD, ...b });
      setUsers(u);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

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
    if (!project) return;
    await api.tasks.create({ ...values, projectId: project.id });
    await load();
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
    await load();
  };

  const toggleField = (field: FieldKey) =>
    setVisibleFields((prev) => ({ ...prev, [field]: !prev[field] }));

  if (authLoading || !user) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-border bg-surface px-4 py-2.5 sm:px-6">
          <button
            onClick={() => setSidebarOpen(true)}
            className="rounded-md p-1.5 text-text-secondary hover:bg-surface-muted md:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>
          <PanelLeft className="hidden h-4 w-4 text-text-muted md:block" />
          <nav className="flex items-center gap-1.5 text-sm text-text-muted">
            <Link href="/projects" className="hover:text-text-secondary">
              Projects
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-text-primary">
              {project?.name ?? '…'}
            </span>
          </nav>
        </div>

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
            <div className="h-64 animate-pulse rounded-card bg-surface-muted" />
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
