const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const TOKEN_KEY = 'tms-token';

// Cross-domain deployments (frontend on Vercel, backend on Render) can't
// reliably depend on cookies — modern browsers increasingly block or
// restrict cross-site cookies regardless of SameSite/Secure. So the token
// returned at login is also kept client-side and sent as a Bearer header,
// which works everywhere. The cookie is still set as a same-origin
// convenience (harmless, just not load-bearing in production).
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token);
  else window.localStorage.removeItem(TOKEN_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      message = body.message ?? message;
    } catch {
      /* ignore parse errors */
    }
    throw new Error(Array.isArray(message) ? message.join(', ') : message);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export interface User {
  id: string;
  name: string;
  email?: string;
  avatarUrl?: string;
  title?: string;
  username?: string;
  provider: 'guest' | 'google';
}

export type TaskStatus =
  | 'Backlog'
  | 'To Do'
  | 'Doing'
  | 'Completed'
  | 'On Hold';

export type TaskPriority = 'No Priority' | 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Resource {
  label: string;
  url: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: string[];
  resources: Resource[];
  startDate?: string;
  dueDate?: string;
  position: number;
  projectId?: string;
  parentId?: string;
  subtasks?: Task[];
  assignee?: User;
  reporter?: User;
  members?: User[];
  createdAt: string;
  updatedAt: string;
}

export interface TaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  labels?: string[];
  resources?: Resource[];
  startDate?: string;
  dueDate?: string;
  projectId?: string;
  parentId?: string;
  assigneeId?: string;
  reporterId?: string;
  memberIds?: string[];
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color?: string;
  priority: TaskPriority;
  lead?: User;
  leadId?: string;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = 'comment' | 'update';

export interface Activity {
  id: string;
  taskId: string;
  user?: User;
  type: ActivityType;
  content: string;
  createdAt: string;
}

export const api = {
  auth: {
    guestLogin: () =>
      request<{ user: User; token: string }>('/auth/guest', { method: 'POST' }),
    googleLogin: (idToken: string) =>
      request<{ user: User; token: string }>('/auth/google', {
        method: 'POST',
        body: JSON.stringify({ idToken }),
      }),
    logout: () => request('/auth/logout', { method: 'POST' }),
    me: () => request<User>('/auth/me'),
  },
  users: {
    list: () => request<User[]>('/users'),
    updateMe: (data: Partial<Pick<User, 'name' | 'title' | 'username'>>) =>
      request<User>('/users/me', { method: 'PATCH', body: JSON.stringify(data) }),
  },
  tasks: {
    board: (projectId?: string) =>
      request<Record<TaskStatus, Task[]>>(
        `/tasks/board${projectId ? `?projectId=${projectId}` : ''}`,
      ),
    list: (projectId?: string) =>
      request<Task[]>(`/tasks${projectId ? `?projectId=${projectId}` : ''}`),
    get: (id: string) => request<Task>(`/tasks/${id}`),
    create: (data: TaskInput) =>
      request<Task>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
    createSubtask: (parentId: string, data: TaskInput) =>
      request<Task>(`/tasks/${parentId}/subtasks`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: TaskInput) =>
      request<Task>(`/tasks/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    reorder: (id: string, status: TaskStatus, position: number) =>
      request<Task>(`/tasks/${id}/reorder`, {
        method: 'PATCH',
        body: JSON.stringify({ status, position }),
      }),
    remove: (id: string) => request(`/tasks/${id}`, { method: 'DELETE' }),
    activity: (id: string) => request<Activity[]>(`/tasks/${id}/activity`),
    addComment: (id: string, content: string) =>
      request<Activity>(`/tasks/${id}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content }),
      }),
  },
  projects: {
    list: () => request<Project[]>('/projects'),
    get: (id: string) => request<Project>(`/projects/${id}`),
    create: (data: Partial<Project>) =>
      request<Project>('/projects', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<Project>) =>
      request<Project>(`/projects/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    remove: (id: string) => request(`/projects/${id}`, { method: 'DELETE' }),
  },
};