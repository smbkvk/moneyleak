"use client";

import { ArrowRight, LogIn } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getSupabaseClient } from "../../../lib/supabase/client";
import { isSupabaseConfigured } from "../../../lib/supabase/isSupabaseConfigured";

function authError(message: string) {
  if (message.includes("Invalid login credentials")) return "Неверная почта или пароль.";
  return message || "Не удалось войти. Попробуйте ещё раз.";
}

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!configured) return;
    setLoading(true);
    setError("");
    const supabase = getSupabaseClient();
    const { error: signInError } = await supabase!.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (signInError) {
      setError(authError(signInError.message));
      return;
    }
    router.push("/dashboard");
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-logo">Money<span>Leak</span></Link>
        <div className="auth-heading"><span>Аккаунт</span><h1>Войти</h1><p>Войдите, чтобы хранить расходы, цели и челленджи в Supabase.</p></div>
        {!configured && <div className="auth-demo-note">Supabase пока не настроен. Приложение работает в демо-режиме.</div>}
        <form onSubmit={submit}>
          <label><span>Email</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" disabled={!configured || loading} /></label>
          <label><span>Пароль</span><input type="password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="••••••••" disabled={!configured || loading} /></label>
          {error && <p className="auth-error">{error}</p>}
          <button disabled={!configured || loading} type="submit"><LogIn />{loading ? "Входим..." : "Войти"}<ArrowRight /></button>
        </form>
        <p className="auth-switch">Нет аккаунта? <Link href="/auth/register">Зарегистрироваться</Link></p>
        <Link href="/dashboard" className="auth-demo-link">Продолжить в демо-режиме</Link>
      </section>
    </main>
  );
}
