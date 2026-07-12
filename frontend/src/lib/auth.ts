export interface SessionUser {
  id: string;
  email: string;
  fullName: string;
  role: 'owner' | 'member';
}

export interface SessionTenant {
  id: string;
  slug: string;
  name: string;
  plan: string;
}

export interface Session {
  accessToken: string;
  user: SessionUser;
  tenant: SessionTenant;
}

// Prototiple ayni anahtar: gecis doneminde iki frontend ayni oturumu paylasir.
const STORAGE_KEY = 'depoSaas.session';

export function getSession(): Session | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

export function getToken(): string | null {
  return getSession()?.accessToken ?? null;
}

export function getTenant(): SessionTenant | null {
  return getSession()?.tenant ?? null;
}

export function setSession(session: Session): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function requireSession(): Session {
  const session = getSession();
  if (!session) {
    window.location.href = './login.html';
    throw new Error('Oturum yok; girise yonlendirildi.');
  }
  return session;
}
