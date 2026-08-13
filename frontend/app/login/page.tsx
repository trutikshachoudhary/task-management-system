'use client';

import { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

export default function LoginPage() {
  const { loginAsGuest } = useAuth();
  const [loading, setLoading] = useState<'guest' | 'google' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGuest = async () => {
    setLoading('guest');
    setError(null);
    try {
      await loginAsGuest();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong');
    } finally {
      setLoading(null);
    }
  };

  const handleGoogle = () => {
    // Google OAuth requires a configured GOOGLE_CLIENT_ID on the backend
    // and a client-side identity flow (e.g. Google Identity Services).
    // Wired here as a stub so the flow/UI is complete per the design.
    setError(
      'Google login needs a GOOGLE_CLIENT_ID configured — see README. Try "Continue as Guest" instead.',
    );
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-4">
      {/* ambient background accents */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-accent-500/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-accent-500/10 blur-3xl" />

      <div className="absolute left-6 top-6 flex items-center gap-2 text-sm font-medium text-text-secondary">
        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-text-primary text-canvas">
          <CheckCircle2 className="h-3.5 w-3.5" />
        </span>
        Pyramid
      </div>

      <div className="animate-fade-in w-full max-w-sm rounded-card border border-border bg-surface p-8 shadow-card">
        <div className="mb-7 text-center">
          <h1 className="text-xl font-semibold text-text-primary">
            Let&apos;s get back on track
          </h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            Enter your email below to login to your account.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <button
            onClick={handleGuest}
            disabled={loading !== null}
            className="flex h-11 items-center justify-center rounded-full bg-text-primary text-sm font-medium text-canvas transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading === 'guest' ? 'Signing in…' : 'Continue as Guest'}
          </button>

          <button
            onClick={handleGoogle}
            disabled={loading !== null}
            className="flex h-11 items-center justify-center gap-2 rounded-full border border-border bg-surface text-sm font-medium text-text-primary transition-colors hover:bg-surface-muted disabled:opacity-60"
          >
            <GoogleIcon />
            Login with Google
          </button>
        </div>

        {error && (
          <p className="mt-4 text-center text-xs text-priority-high">{error}</p>
        )}

        <p className="mt-6 text-center text-xs leading-relaxed text-text-muted">
          By clicking continue, you agree to
          <br />
          our{' '}
          <a href="#" className="underline hover:text-text-secondary">
            Terms of Service
          </a>{' '}
          and{' '}
          <a href="#" className="underline hover:text-text-secondary">
            Privacy Policy
          </a>
        </p>
      </div>
    </main>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47c-.28 1.5-1.13 2.77-2.4 3.62v3h3.88c2.27-2.09 3.57-5.17 3.57-8.81z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.92l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.11C3.25 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.27a7.2 7.2 0 010-4.54v-3.1H1.27a12 12 0 000 10.75l4-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.6 4.58 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0 7.31 0 3.25 2.7 1.27 6.63l4 3.1C6.22 6.88 8.87 4.77 12 4.77z"
      />
    </svg>
  );
}
