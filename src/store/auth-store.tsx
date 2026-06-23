"use client";

import type { User } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getSupabaseClient } from "../lib/supabase/client";
import { isSupabaseConfigured } from "../lib/supabase/isSupabaseConfigured";

type AuthContextValue = {
  configured: boolean;
  user: User | null;
  email: string | null;
  ready: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function friendlyAuthError(message: string) {
  if (message.includes("Invalid login credentials")) return "Неверная почта или пароль.";
  if (message.includes("User already registered")) return "Пользователь с такой почтой уже зарегистрирован.";
  if (message.includes("Password should be")) return "Пароль слишком короткий.";
  return message || "Не удалось выполнить действие. Попробуйте ещё раз.";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(!configured);
  const supabase = getSupabaseClient();

  useEffect(() => {
    if (!configured || !supabase) return;
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setUser(data.session?.user ?? null);
      setReady(true);
    }).catch(() => {
      if (!mounted) return;
      setUser(null);
      setReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setReady(true);
    });
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [configured, supabase]);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase пока не настроен. Приложение работает в демо-режиме.");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendlyAuthError(error.message));
  }, [supabase]);

  const signUp = useCallback(async (email: string, password: string) => {
    if (!supabase) throw new Error("Supabase пока не настроен. Приложение работает в демо-режиме.");
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw new Error(friendlyAuthError(error.message));
  }, [supabase]);

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(friendlyAuthError(error.message));
    setUser(null);
  }, [supabase]);

  const value = useMemo<AuthContextValue>(() => ({
    configured,
    user,
    email: user?.email ?? null,
    ready,
    signIn,
    signUp,
    signOut,
  }), [configured, user, ready, signIn, signUp, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth должен использоваться внутри AuthProvider");
  return context;
}
