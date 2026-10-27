// Client-side auth session for Supabase password sign-in.
// Stored in sessionStorage: cleared when the tab closes, never sent to any host except Supabase.
// The app's data endpoints are public, so this gate controls UI access only.

declare global {
  interface ImportMeta {
    readonly env: Record<string, string | undefined>;
  }
}

const KEY = 'ua.auth';
const LEGACY_FLAG_KEY = 'ua.session';

export interface AuthSession {
  accessToken: string;
  refreshToken: string | null;
  expiresAt: number; // epoch milliseconds
}

export const clearSession = (): void => {
  try {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(LEGACY_FLAG_KEY);
  } catch {
    // storage unavailable
  }
};

export const saveSession = (session: AuthSession): void => {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(session));
  } catch {
    // storage unavailable: the user stays signed out
  }
};

export const loadSession = (): AuthSession | null => {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as Partial<AuthSession>;
    if (typeof session.accessToken !== 'string' || typeof session.expiresAt !== 'number') {
      clearSession();
      return null;
    }
    if (session.expiresAt <= Date.now()) {
      clearSession();
      return null;
    }
    return session as AuthSession;
  } catch {
    return null;
  }
};

export const isSignedIn = (): boolean => loadSession() !== null;

// Clears the local session first, then revokes the token at Supabase on a best-effort basis.
export const endSession = async (): Promise<void> => {
  const session = loadSession();
  clearSession();
  const baseUrl = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '');
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!session || !baseUrl || !anonKey) return;
  try {
    await fetch(`${baseUrl}/auth/v1/logout`, {
      method: 'POST',
      headers: { apikey: anonKey, Authorization: `Bearer ${session.accessToken}` },
    });
  } catch {
    // the local session is already cleared
  }
};
