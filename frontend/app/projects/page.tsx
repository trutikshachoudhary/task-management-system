'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Plus, Search } from 'lucide-react';
import { api, Project, TaskPriority, User } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/Sidebar';
import { Avatar } from '@/components/Avatar';
import { PriorityBadge } from '@/components/Badges';
import { ThemeToggle } from '@/components/ThemeToggle';
import { formatFullDate } from '@/lib/utils';
import { ProjectModal, ProjectFormValues } from '@/components/ProjectModal';

export default function ProjectsPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, u] = await Promise.all([api.projects.list(), api.users.list()]);
      setProjects(p);
      setUsers(u);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return projects;
    return projects.filter((p) => p.name.toLowerCase().includes(q));
  }, [projects, search]);

  const handleCreate = async (values: ProjectFormValues) => {
    await api.projects.create(values);
    await load();
  };

  if (authLoading || !user) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex items-center justify-between border-b border-border bg-surface px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-md p-1.5 text-text-secondary hover:bg-surface-muted md:hidden"
            >
              ☰
            </button>
            <h1 className="text-base font-semibold text-text-primary">
              Projects
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {searchOpen ? (
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onBlur={() => !search && setSearchOpen(false)}
                placeholder="Search projects…"
                className="h-9 w-48 rounded-md border border-border bg-canvas px-3 text-sm text-text-primary outline-none focus:border-accent-500"
              />
            ) : (
              <button
                onClick={() => setSearchOpen(true)}
                className="flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-text-secondary hover:bg-surface-muted"
              >
                <Search className="h-4 w-4" />
              </button>
            )}
            <ThemeToggle />
            <button
              onClick={() => setModalOpen(true)}
              className="flex h-9 items-center gap-1.5 rounded-md bg-text-primary px-3 text-sm font-medium text-canvas hover:opacity-90"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Add Project</span>
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-4 sm:p-6">
          {loading ? (
            <div className="h-64 animate-pulse rounded-card bg-surface-muted" />
          ) : filtered.length === 0 ? (
            <p className="text-sm text-text-muted">No projects yet.</p>
          ) : (
            <div className="overflow-hidden rounded-card border border-border">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-surface-muted text-left text-xs font-medium text-text-muted">
                    <th className="px-4 py-2.5 font-medium">Projects</th>
                    <th className="px-4 py-2.5 font-medium">Priority</th>
                    <th className="px-4 py-2.5 font-medium">Lead</th>
                    <th className="px-4 py-2.5 font-medium">Due Date</th>
                    <th className="w-16 px-4 py-2.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((project) => (
                    <tr
                      key={project.id}
                      onClick={() => router.push(`/projects/${project.id}`)}
                      className="cursor-pointer border-t border-border bg-surface transition-colors hover:bg-surface-muted"
                    >
                      <td className="px-4 py-3">
                        <span className="flex items-center gap-2 font-medium text-text-primary">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: project.color ?? '#6D4AFF' }}
                          />
                          {project.name}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <PriorityBadge priority={project.priority as TaskPriority} />
                      </td>
                      <td className="px-4 py-3">
                        {project.lead ? (
                          <Avatar name={project.lead.name} size={22} />
                        ) : (
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-dashed border-border text-text-muted">
                            <Plus className="h-3 w-3" />
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-text-secondary">
                        {formatFullDate(project.dueDate) || (
                          <span className="text-text-muted">—</span>
                        )}
                      </td>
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
                </tbody>
              </table>
            </div>
          )}
        </main>
      </div>

      {modalOpen && (
        <ProjectModal
          users={users}
          onClose={() => setModalOpen(false)}
          onSave={handleCreate}
        />
      )}
    </div>
  );
}
