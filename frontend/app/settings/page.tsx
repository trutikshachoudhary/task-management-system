'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Search,
  User as UserIcon,
  Sun,
  Square,
  Pencil,
  Check,
} from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '@/lib/auth-context';
import { ACCENT_COLORS, useTheme } from '@/lib/theme-context';
import { Avatar } from '@/components/Avatar';
import { api } from '@/lib/api';

const NAV_ITEMS = [
  { key: 'profile', label: 'Profile', icon: UserIcon },
  { key: 'theme', label: 'Theme', icon: Sun },
  { key: 'color', label: 'Color', icon: Square },
] as const;

type NavKey = (typeof NAV_ITEMS)[number]['key'];

export default function SettingsPage() {
  const { user, loading: authLoading, logout, refresh } = useAuth();
  const router = useRouter();
  const [tab, setTab] = useState<NavKey>('profile');
  const [navSearch, setNavSearch] = useState('');
  const { accent } = useTheme();

  useEffect(() => {
    if (!authLoading && !user) router.push('/login');
  }, [authLoading, user, router]);

  const visibleItems = useMemo(() => {
    const q = navSearch.toLowerCase().trim();
    if (!q) return NAV_ITEMS;
    return NAV_ITEMS.filter((i) => i.label.toLowerCase().includes(q));
  }, [navSearch]);

  const activeAccentHex = ACCENT_COLORS.find((c) => c.value === accent)?.hex;

  if (authLoading || !user) return null;

  return (
    <div className="flex h-screen overflow-hidden bg-canvas">
      {/* Sidebar */}
      <aside className="flex w-56 shrink-0 flex-col border-r border-border bg-surface">
        <div className="px-3 pt-4">
          <button
            onClick={() => router.push('/tasks')}
            className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-text-secondary hover:bg-surface-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to app
          </button>
        </div>

        <div className="px-3 pt-3">
          <div className="flex items-center gap-2 rounded-md border border-border bg-canvas px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-text-muted" />
            <input
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              placeholder="Search"
              className="w-full bg-transparent text-sm text-text-primary outline-none placeholder:text-text-muted"
            />
          </div>
        </div>

        <nav className="mt-3 flex flex-col gap-0.5 px-3">
          {visibleItems.map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={clsx(
                  'flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-left text-sm font-medium transition-colors',
                  active
                    ? 'bg-surface-muted text-text-primary'
                    : 'text-text-secondary hover:bg-surface-muted',
                )}
              >
                {item.key === 'color' ? (
                  <span
                    className="h-3.5 w-3.5 rounded-sm"
                    style={{ backgroundColor: activeAccentHex }}
                  />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
                {item.label}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-2xl px-8 py-10">
          {tab === 'profile' && <ProfileTab onSaved={refresh} />}
          {tab === 'theme' && <ThemeTab />}
          {tab === 'color' && <ColorTab />}
        </div>
      </main>
    </div>
  );
}

function ProfileTab({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [title, setTitle] = useState(user?.title ?? '');
  const [username, setUsername] = useState(user?.username ?? '');
  const [editingEmail, setEditingEmail] = useState(false);
  const [email, setEmail] = useState(user?.email ?? '');

  useEffect(() => {
    setName(user?.name ?? '');
    setTitle(user?.title ?? '');
    setUsername(user?.username ?? '');
    setEmail(user?.email ?? '');
  }, [user]);

  // auto-save on blur, so the fields behave like the reference design
  // (no explicit Save button — matches the "click to edit" feel of the card)
  const saveField = async (data: Partial<{ name: string; title: string; username: string }>) => {
    await api.users.updateMe(data);
    onSaved();
  };

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-text-primary">Profile</h1>

      <div className="overflow-hidden rounded-card border border-border bg-surface">
        <Row label="Profile picture">
          <Avatar name={user?.name} size={40} />
        </Row>

        <Row label="Email">
          {editingEmail ? (
            <input
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEditingEmail(false)}
              onKeyDown={(e) => e.key === 'Enter' && setEditingEmail(false)}
              className="w-56 rounded-md border border-border bg-canvas px-2.5 py-1.5 text-right text-sm text-text-primary outline-none focus:border-accent-500"
            />
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-primary">
                {email || 'Not connected'}
              </span>
              <button
                onClick={() => setEditingEmail(true)}
                className="rounded p-1 text-text-muted hover:bg-surface-muted hover:text-text-secondary"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </Row>

        <Row label="Full name">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => saveField({ name })}
            className="w-56 rounded-md border border-border bg-surface-muted px-2.5 py-1.5 text-right text-sm text-text-secondary outline-none focus:border-accent-500 focus:bg-surface focus:text-text-primary"
          />
        </Row>

        <Row label="Title" sublabel="Your job title or role">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => saveField({ title })}
            placeholder="Designer"
            className="w-56 rounded-md border border-border bg-surface-muted px-2.5 py-1.5 text-right text-sm text-text-secondary outline-none placeholder:text-text-muted focus:border-accent-500 focus:bg-surface focus:text-text-primary"
          />
        </Row>

        <Row
          label="Username"
          sublabel="One word, like a nickname or first name"
          last
        >
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            onBlur={() => saveField({ username })}
            placeholder="Dexuser"
            className="w-56 rounded-md border border-border bg-surface-muted px-2.5 py-1.5 text-right text-sm text-text-secondary outline-none placeholder:text-text-muted focus:border-accent-500 focus:bg-surface focus:text-text-primary"
          />
        </Row>
      </div>

      <h2 className="mb-3 mt-8 text-base font-semibold text-text-primary">
        Workspace access
      </h2>
      <div className="flex items-center justify-between rounded-card border border-border bg-surface px-5 py-4">
        <p className="text-sm text-text-muted">
          Remove yourself from the workspace
        </p>
        <LeaveWorkspaceButton />
      </div>
    </div>
  );
}

function LeaveWorkspaceButton() {
  const { logout } = useAuth();
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => setConfirming(false)}
          className="rounded-full border border-border px-3 py-1.5 text-xs font-medium text-text-secondary hover:bg-surface-muted"
        >
          Cancel
        </button>
        <button
          onClick={logout}
          className="rounded-full bg-priority-high px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
        >
          Confirm
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={() => setConfirming(true)}
      className="rounded-full bg-priority-high/10 px-3.5 py-1.5 text-xs font-medium text-priority-high hover:bg-priority-high/20"
    >
      Leave Workspace
    </button>
  );
}

function ThemeTab() {
  const { theme, setTheme } = useTheme();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-text-primary">Theme</h1>
      <div className="rounded-card border border-border bg-surface p-5">
        <p className="mb-4 text-sm text-text-muted">
          Choose how the workspace looks on this device.
        </p>
        <div className="flex gap-3">
          {(['light', 'dark'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={clsx(
                'flex flex-1 flex-col items-center gap-2 rounded-card border p-4 text-sm font-medium capitalize',
                theme === t
                  ? 'border-accent-500 ring-1 ring-accent-500'
                  : 'border-border hover:bg-surface-muted',
              )}
            >
              <span
                className={clsx(
                  'h-12 w-full rounded-md border border-border',
                  t === 'light' ? 'bg-white' : 'bg-[#1b1b22]',
                )}
              />
              {t}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function ColorTab() {
  const { accent, setAccent } = useTheme();
  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold text-text-primary">Color</h1>
      <div className="rounded-card border border-border bg-surface p-5">
        <p className="mb-4 text-sm text-text-muted">
          Pick an accent color for buttons, links, and highlights.
        </p>
        <div className="grid grid-cols-3 gap-3">
          {ACCENT_COLORS.map((c) => (
            <button
              key={c.value}
              onClick={() => setAccent(c.value)}
              className={clsx(
                'flex flex-col items-center gap-2 rounded-card border p-3 text-xs font-medium',
                accent === c.value
                  ? 'border-accent-500 ring-1 ring-accent-500'
                  : 'border-border hover:bg-surface-muted',
              )}
            >
              <span
                className="flex h-8 w-8 items-center justify-center rounded-full"
                style={{ backgroundColor: c.hex }}
              >
                {accent === c.value && <Check className="h-4 w-4 text-white" />}
              </span>
              {c.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  sublabel,
  children,
  last = false,
}: {
  label: string;
  sublabel?: string;
  children: React.ReactNode;
  last?: boolean;
}) {
  return (
    <div
      className={clsx(
        'flex items-center justify-between px-5 py-4',
        !last && 'border-b border-border',
      )}
    >
      <div>
        <p className="text-sm text-text-primary">{label}</p>
        {sublabel && <p className="mt-0.5 text-xs text-text-muted">{sublabel}</p>}
      </div>
      {children}
    </div>
  );
}
