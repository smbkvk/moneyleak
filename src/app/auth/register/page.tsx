"use client";

import { ArrowRight, UserPlus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { getSupabaseClient } from "../../../lib/supabase/client";
import { isSupabaseConfigured } from "../../../lib/supabase/isSupabaseConfigured";

function authError(message: string) {
  if (message.includes("User already registered")) return "Пользователь с такой почтой уже зарегистрирован.";
  if (message.includes("Password should be")) return "Пароль слишком короткий.";
  return message || "Не удалось зарегистрироваться. Попробуйте ещё раз.";
}

export default function RegisterPage() {
  const configured = isSupabaseConfigured();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!configured) return;
    setLoading(true);
    setError("");
    setSuccess("");
    const supabase = getSupabaseClient();
    const { error: signUpError } = await supabase!.auth.signUp({ email, password });
    setLoading(false);
    if (signUpError) {
      setError(authError(signUpError.message));
      return;
    }
    setSuccess("Аккаунт создан. Если Supabase требует подтверждение email, проверьте почту.");
    window.setTimeout(() => router.push("/dashboard"), 1200);
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <Link href="/" className="auth-logo">Money<span>Leak</span></Link>
        <div className="auth-heading"><span>Новый аккаунт</span><h1>Регистрация</h1><p>Создайте аккаунт, чтобы позже синхронизировать локальные данные.</p></div>
        {!configured && <div className="auth-demo-note">Supabase пока не настроен. Приложение работает в демо-режиме.</div>}
        <form onSubmit={submit}>
          <label><span>Email</span><input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" disabled={!configured || loading} /></label>
          <label><span>Пароль</span><input type="password" required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Минимум 6 символов" disabled={!configured || loading} /></label>
          {error && <p className="auth-error">{error}</p>}
          {success && <p className="auth-success">{success}</p>}
          <button disabled={!configured || loading} type="submit"><UserPlus />{loading ? "Создаём..." : "Создать аккаунт"}<ArrowRight /></button>
        </form>
        <p className="auth-switch">Уже есть аккаунт? <Link href="/auth/login">Войти</Link></p>
        <Link href="/dashboard" className="auth-demo-link">Продолжить в демо-режиме</Link>
      </section>
    </main>
  );
}
