import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

// Session locale du prototype : le vrai branchement OAuth/serveur reste une phase ultérieure (voir architecture.md).
const STORAGE_KEY = "ariary-session-v1";

export interface Session {
  identifier: string;
  displayName: string;
}

type SessionContextValue = {
  session: Session | null;
  hydrated: boolean;
  signIn: (input: { identifier: string; displayName?: string; rememberMe: boolean }) => void;
  signOut: () => void;
  updateDisplayName: (name: string) => void;
};

const SessionContext = createContext<SessionContextValue | null>(null);

function deriveDisplayName(identifier: string): string {
  const prefix = identifier.split("@")[0]?.trim() ?? "";
  if (!prefix || !/[a-zA-ZÀ-ÿ]/.test(prefix)) return "Utilisateur Ariary";
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (cancelled || !raw) return;
        try {
          const parsed = JSON.parse(raw) as Session;
          if (parsed.identifier) setSession(parsed);
        } catch {
          // Session illisible : on repart sur l'écran de bienvenue.
        }
      })
      .catch(() => undefined)
      .finally(() => { if (!cancelled) setHydrated(true); });
    return () => { cancelled = true; };
  }, []);

  const signIn = useCallback<SessionContextValue["signIn"]>(({ identifier, displayName, rememberMe }) => {
    const next: Session = {
      identifier: identifier.trim(),
      displayName: displayName?.trim() || deriveDisplayName(identifier),
    };
    setSession(next);
    if (rememberMe) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => undefined);
  }, []);

  const signOut = useCallback(() => {
    setSession(null);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
  }, []);

  const updateDisplayName = useCallback((name: string) => {
    setSession((current) => {
      if (!current) return current;
      const next = { ...current, displayName: name.trim() || current.displayName };
      AsyncStorage.getItem(STORAGE_KEY)
        .then((raw) => { if (raw) return AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)); })
        .catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ session, hydrated, signIn, signOut, updateDisplayName }),
    [session, hydrated, signIn, signOut, updateDisplayName],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) throw new Error("useSession doit être utilisé dans SessionProvider");
  return context;
}
