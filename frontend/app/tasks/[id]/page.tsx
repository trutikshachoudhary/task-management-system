'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  Lock,
  Eye,
  Share2,
  MoreHorizontal,
  PanelRight,
  ChevronDown,
  Plus,
  Settings2,
  Paperclip,
  Send,
  Link2,
  X,
  Menu,
} from 'lucide-react';
import { api, Activity, Task, TaskPriority, TaskStatus, User } from '@/lib/api';
import { useAuth } from '@/lib/auth-context';
import { Sidebar } from '@/components/Sidebar';
import { Avatar } from '@/components/Avatar';
import { LabelChip, PriorityBadge } from '@/components/Badges';
import { PriorityPicker, StatusPicker, UserPicker, MembersPicker } from '@/components/Pickers';
import { formatFullDate } from '@/lib/utils';

export default function TaskDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [task, setTask] = useState<Task | null>(null);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [updatesOpen, setUpdatesOpen] = useState(true);
  const [subtasksOpen, setSubtasksOpen] = useState(true);
  const [comment, setComment] = useState('');
  const [newSubtask, setNewSubtask] = useState('');
  const [newLabel, setNewLabel] = useState('');
  const [newResource, setNewResource] = useState('');
  const [savingComment, setSavingComment] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const load = useCallback(async () => {
    if (!params.id) return;
    setLoading(true);
    try {
      const [t, a, u] = await Promise.all([
        api.tasks.get(params.id),
        api.tasks.activity(params.id),
        api.users.list(),
      ]);
      setTask(t);
      setActivity(a);
      setUsers(u);
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const patch = async (data: import('@/lib/api').TaskInput) => {
    if (!task) return;
    const updated = await api.tasks.update(task.id, data);
    setTask(updated);
    // refresh activity, since status/priority changes auto-log an update
    api.tasks.activity(task.id).then(setActivity);
  };

  const comments = useMemo(
    () => activity.filter((a) => a.type === 'comment'),
    [activity],
  );
  const updates = useMemo(
    () => activity.filter((a) => a.type === 'update'),
    [activity],
  );

  const handleAddComment = async () => {
    if (!task || !comment.trim()) return;
    setSavingComment(true);
    try {
      await api.tasks.addComment(task.id, comment.trim());
      setComment('');
      const a = await api.tasks.activity(task.id);
      setActivity(a);
    } finally {
      setSavingComment(false);
    }
  };

  const handleAddSubtask = async () => {
    if (!task || !newSubtask.trim()) return;
    await api.tasks.createSubtask(task.id, { title: newSubtask.trim() });
    setNewSubtask('');
    load();
  };

  const handleAddLabel = async () => {
    if (!task || !newLabel.trim()) return;
    const labels = [...(task.labels ?? []), newLabel.trim()];
    setNewLabel('');
    await patch({ labels });
  };

  const handleAddResource = async () => {
    if (!task || !newResource.trim()) return;
    const resources = [
      ...(task.resources ?? []),
      { label: newResource.trim(), url: newResource.trim() },
    ];
    setNewResource('');
    await patch({ resources });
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
              <Menu className="h-4.5 w-4.5" />
            </button>
            <button
              onClick={() => router.back()}
              className="rounded-md p-1.5 text-text-secondary hover:bg-surface-muted"
            >
              <PanelRight className="h-4 w-4" />
            </button>
          </div>
          {task && (
            <div className="flex items-center gap-1.5">
              <IconButton title="Private task">
                <Lock className="h-4 w-4" />
              </IconButton>
              <IconButton title="Watchers">
                <span className="flex items-center gap-1 text-xs">
                  <Eye className="h-4 w-4" /> 1
                </span>
              </IconButton>
              <IconButton title="Share">
                <Share2 className="h-4 w-4" />
              </IconButton>
              <IconButton title="More">
                <MoreHorizontal className="h-4 w-4" />
              </IconButton>
              <button
                onClick={() => setDetailsOpen((v) => !v)}
                title="Toggle details panel"
                className="ml-1 flex h-8 w-8 items-center justify-center rounded-md border border-border bg-surface text-text-muted hover:bg-surface-muted lg:hidden"
              >
                <PanelRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </header>

        {loading || !task ? (
          <div className="flex-1 animate-pulse p-8">
            <div className="h-6 w-1/3 rounded bg-surface-muted" />
            <div className="mt-3 h-4 w-2/3 rounded bg-surface-muted" />
          </div>
        ) : (
          <main className="flex flex-1 overflow-hidden">
            {/* Main content */}
            <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-10">
              <EditableTitle
                value={task.title}
                onChange={(title) => patch({ title })}
              />
              <EditableDescription
                value={task.description ?? ''}
                onChange={(description) => patch({ description })}
              />

              {/* Properties */}
              <Section label="Properties">
                <div className="flex flex-wrap items-center gap-2">
                  <PropertyChip>
                    <UserPicker
                      value={task.assignee}
                      users={users}
                      onChange={(u) => patch({ assigneeId: u?.id })}
                      placeholder="Assignee"
                    />
                  </PropertyChip>
                  {task.dueDate && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-priority-high/10 px-2 py-1 text-xs font-medium text-priority-high">
                      {formatFullDate(task.dueDate)}
                    </span>
                  )}
                </div>
              </Section>

              {/* Labels */}
              <Section label="Labels">
                <div className="flex flex-wrap items-center gap-1.5">
                  {task.labels?.map((label) => (
                    <span key={label} className="group relative">
                      <LabelChip label={label} />
                      <button
                        onClick={() =>
                          patch({
                            labels: task.labels.filter((l) => l !== label),
                          })
                        }
                        className="absolute -right-1 -top-1 hidden h-3.5 w-3.5 items-center justify-center rounded-full bg-text-primary text-canvas group-hover:flex"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                  <input
                    value={newLabel}
                    onChange={(e) => setNewLabel(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddLabel()}
                    placeholder="+ Add label"
                    className="w-28 rounded-md border border-dashed border-border bg-transparent px-2 py-0.5 text-xs text-text-secondary outline-none focus:border-accent-500"
                  />
                </div>
              </Section>

              {/* Resources */}
              <Section label="Resources">
                <div className="flex flex-col gap-1.5">
                  {task.resources?.map((r, i) => (
                    <a
                      key={i}
                      href={r.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-1.5 text-sm text-accent-600 hover:underline"
                    >
                      <Link2 className="h-3.5 w-3.5" />
                      {r.label}
                    </a>
                  ))}
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <Paperclip className="h-3.5 w-3.5" />
                    <input
                      value={newResource}
                      onChange={(e) => setNewResource(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddResource()}
                      placeholder="Add document or link…"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-text-muted"
                    />
                  </div>
                </div>
              </Section>

              {/* Subtasks */}
              <div className="mt-6">
                <button
                  onClick={() => setSubtasksOpen((v) => !v)}
                  className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-text-primary"
                >
                  <ChevronDown
                    className={`h-4 w-4 text-text-muted transition-transform ${!subtasksOpen && '-rotate-90'}`}
                  />
                  Subtasks
                  <span className="text-xs font-normal text-text-muted">
                    {task.subtasks?.length ?? 0}
                  </span>
                </button>
                {subtasksOpen && (
                  <div className="overflow-hidden rounded-card border border-border">
                    <table className="w-full border-collapse text-sm">
                      <thead>
                        <tr className="bg-surface-muted text-left text-xs font-medium text-text-muted">
                          <th className="px-3 py-2 font-medium">Task</th>
                          <th className="px-3 py-2 font-medium">Priority</th>
                          <th className="px-3 py-2 font-medium">Members</th>
                          <th className="px-3 py-2 font-medium">Due Date</th>
                          <th className="w-14 px-3 py-2 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {task.subtasks?.map((st) => (
                          <tr
                            key={st.id}
                            className="cursor-pointer border-t border-border bg-surface hover:bg-surface-muted"
                            onClick={() => router.push(`/tasks/${st.id}`)}
                          >
                            <td className="px-3 py-2.5 font-medium text-text-primary">
                              {st.title}
                            </td>
                            <td className="px-3 py-2.5">
                              <PriorityBadge priority={st.priority} />
                            </td>
                            <td className="px-3 py-2.5">
                              {st.assignee ? (
                                <Avatar name={st.assignee.name} size={20} />
                              ) : (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full border border-dashed border-border text-text-muted">
                                  <Plus className="h-3 w-3" />
                                </span>
                              )}
                            </td>
                            <td className="px-3 py-2.5 text-text-secondary">
                              {formatFullDate(st.dueDate) || '—'}
                            </td>
                            <td
                              className="px-3 py-2.5 text-text-muted"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </td>
                          </tr>
                        ))}
                        <tr className="border-t border-border bg-surface">
                          <td colSpan={5} className="px-3 py-2">
                            <div className="flex items-center gap-1.5">
                              <Plus className="h-3.5 w-3.5 text-text-muted" />
                              <input
                                value={newSubtask}
                                onChange={(e) => setNewSubtask(e.target.value)}
                                onKeyDown={(e) =>
                                  e.key === 'Enter' && handleAddSubtask()
                                }
                                placeholder="Add Subtasks"
                                className="flex-1 bg-transparent text-sm text-text-secondary outline-none placeholder:text-text-muted"
                              />
                            </div>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Comments */}
              <div className="mt-8">
                <h3 className="mb-3 text-sm font-semibold text-text-primary">
                  Activity
                </h3>
                <div className="flex flex-col gap-4">
                  {comments.map((c) => (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar name={c.user?.name} size={28} />
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2">
                          <span className="text-sm font-medium text-text-primary">
                            {c.user?.name ?? 'Someone'}
                          </span>
                          <span className="text-xs text-text-muted">
                            {new Date(c.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-0.5 text-sm text-text-secondary">
                          {c.content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-start gap-2.5">
                  <Avatar name={user.name} size={28} />
                  <div className="flex flex-1 items-center gap-2 rounded-md border border-border bg-surface px-3 py-2">
                    <input
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleAddComment()}
                      placeholder="Leave a reply…"
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-text-muted"
                    />
                    <Paperclip className="h-4 w-4 text-text-muted" />
                    <button
                      onClick={handleAddComment}
                      disabled={savingComment || !comment.trim()}
                      className="text-accent-500 disabled:opacity-40"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Details side panel */}
            {detailsOpen && (
              <aside className="hidden w-72 shrink-0 overflow-y-auto border-l border-border bg-surface p-4 lg:block">
                <div className="mb-4">
                  <button
                    onClick={() => setDetailsOpen((v) => !v)}
                    className="mb-2 flex w-full items-center justify-between text-sm font-semibold text-text-primary"
                  >
                    <span className="flex items-center gap-1.5">
                      <ChevronDown className="h-4 w-4 text-text-muted" />
                      Details
                    </span>
                    <span className="flex items-center gap-1 text-text-muted">
                      <Plus className="h-3.5 w-3.5" />
                      <Settings2 className="h-3.5 w-3.5" />
                    </span>
                  </button>

                  <div className="flex flex-col gap-2.5">
                    <DetailRow label="Status">
                      <StatusPicker
                        value={task.status}
                        onChange={(status) => patch({ status })}
                      />
                    </DetailRow>
                    <DetailRow label="Priority">
                      <PriorityPicker
                        value={task.priority}
                        onChange={(priority) => patch({ priority })}
                      />
                    </DetailRow>
                    <DetailRow label="Members">
                      <MembersPicker
                        values={task.members ?? []}
                        users={users}
                        onChange={(members) =>
                          patch({ memberIds: members.map((m) => m.id) })
                        }
                      />
                    </DetailRow>
                    <DetailRow label="Dates">
                      <input
                        type="date"
                        value={task.dueDate ?? ''}
                        onChange={(e) => patch({ dueDate: e.target.value })}
                        className="rounded-md border-none bg-transparent text-sm text-text-primary outline-none"
                      />
                    </DetailRow>
                    <DetailRow label="Reporter">
                      <UserPicker
                        value={task.reporter}
                        users={users}
                        onChange={(u) => patch({ reporterId: u?.id ?? undefined })}
                        placeholder="Add reporter"
                      />
                    </DetailRow>
                  </div>
                </div>

                <div>
                  <button
                    onClick={() => setUpdatesOpen((v) => !v)}
                    className="mb-2 flex w-full items-center gap-1.5 text-sm font-semibold text-text-primary"
                  >
                    <ChevronDown
                      className={`h-4 w-4 text-text-muted transition-transform ${!updatesOpen && '-rotate-90'}`}
                    />
                    Updates
                  </button>
                  {updatesOpen && (
                    <div className="flex flex-col gap-3">
                      {updates.length === 0 && (
                        <p className="text-xs text-text-muted">No updates yet.</p>
                      )}
                      {updates.map((u) => (
                        <div key={u.id} className="flex gap-2">
                          <Avatar name={u.user?.name} size={22} />
                          <div>
                            <p className="text-xs text-text-secondary">
                              <span className="font-medium text-text-primary">
                                {u.user?.name ?? 'Someone'}
                              </span>{' '}
                              {u.content}
                            </p>
                            <p className="text-[11px] text-text-muted">
                              {new Date(u.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </aside>
            )}
          </main>
        )}
      </div>
    </div>
  );
}

function IconButton({
  children,
  title,
}: {
  children: React.ReactNode;
  title: string;
}) {
  return (
    <button
      title={title}
      className="flex h-8 items-center gap-1 rounded-md border border-border bg-surface px-2 text-text-secondary hover:bg-surface-muted"
    >
      {children}
    </button>
  );
}

function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-4 flex items-start gap-4">
      <span className="w-24 shrink-0 pt-1 text-sm text-text-muted">
        {label}
      </span>
      <div className="flex-1">{children}</div>
    </div>
  );
}

function PropertyChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-border bg-surface-muted px-1.5 py-0.5 text-xs">
      {children}
    </span>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-text-muted">{label}</span>
      {children}
    </div>
  );
}

function EditableTitle({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <input
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={() => local !== value && onChange(local)}
      className="w-full bg-transparent text-2xl font-semibold text-text-primary outline-none"
    />
  );
}

function EditableDescription({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [local, setLocal] = useState(value);
  useEffect(() => setLocal(value), [value]);
  return (
    <textarea
      value={local}
      onChange={(e) => setLocal(e.target.value)}
      onBlur={() => local !== value && onChange(local)}
      placeholder="Add a description…"
      rows={2}
      className="mt-1.5 w-full resize-none bg-transparent text-sm text-text-secondary outline-none placeholder:text-text-muted"
    />
  );
}
