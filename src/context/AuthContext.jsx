import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { login as apiLogin, logout as apiLogout, getSession, onAuthChange } from '../services/authApi';
import { getMyProfile } from '../services/profilesApi';

const AuthContext = createContext(null);

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 2;
const ADMIN_ROLES = ['admin_principal', 'admin', 'empleado'];

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attempts, setAttempts] = useState(0);
  const [lockedUntil, setLockedUntil] = useState(null);

  const loadProfile = useCallback(async () => {
    try {
      const p = await getMyProfile();
      setProfile(p);
      return p;
    } catch {
      setProfile(null);
      return null;
    }
  }, []);

  useEffect(() => {
    getSession()
      .then(async (s) => {
        setSession(s);
        if (s) await loadProfile();
      })
      .catch(() => setSession(null))
      .finally(() => setLoading(false));

    const unsubscribe = onAuthChange(async (s) => {
      setSession(s);
      if (s) await loadProfile();
      else setProfile(null);
    });
    return unsubscribe;
  }, [loadProfile]);

  const isLocked = lockedUntil ? Date.now() < lockedUntil : false;

  const signIn = useCallback(
    async (email, password) => {
      if (isLocked) {
        const secondsLeft = Math.ceil((lockedUntil - Date.now()) / 1000);
        throw new Error(`Demasiados intentos. Intenta de nuevo en ${secondsLeft}s.`);
      }
      try {
        const s = await apiLogin(email, password);
        setSession(s);
        const p = await loadProfile();
        setAttempts(0);
        setLockedUntil(null);
        return { session: s, profile: p };
      } catch (err) {
        const next = attempts + 1;
        setAttempts(next);
        if (next >= MAX_ATTEMPTS) {
          setLockedUntil(Date.now() + LOCK_MINUTES * 60 * 1000);
        }
        throw err;
      }
    },
    [attempts, isLocked, lockedUntil, loadProfile]
  );

  const signOut = useCallback(async () => {
    await apiLogout();
    setSession(null);
    setProfile(null);
  }, []);

  const role = profile?.role || null;

  const value = {
    session,
    profile,
    role,
    isAuthenticated: Boolean(session),
    // isAdmin ahora depende del ROL guardado en la base de datos, no solo
    // de tener una sesión activa — así un cliente registrado nunca puede
    // entrar al dashboard solo por haber iniciado sesión.
    isAdmin: ADMIN_ROLES.includes(role),
    loading,
    signIn,
    signOut,
    reloadProfile: loadProfile,
    isLocked,
    attemptsLeft: Math.max(0, MAX_ATTEMPTS - attempts),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
