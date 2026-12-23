"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { authClient } from "@/lib/auth-client";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get("email"));
    const password = String(f.get("password"));
    setPending(true);
    setError(null);
    const res = mode === "login"
      ? await authClient.signIn.email({ email, password })
      : await authClient.signUp.email({ email, password, name: String(f.get("name")) });
    setPending(false);
    if (res.error) return setError(res.error.message ?? t("genericError"));
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {mode === "register" && (
        <div>
          <label className="label" htmlFor="name">{t("name")}</label>
          <input id="name" name="name" required className="input" autoComplete="name" />
        </div>
      )}
      <div>
        <label className="label" htmlFor="email">{t("email")}</label>
        <input id="email" name="email" type="email" required className="input" autoComplete="email" />
      </div>
      <div>
        <label className="label" htmlFor="password">{t("password")}</label>
        <input
          id="password" name="password" type="password" required minLength={8} className="input"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
        />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={pending} className="btn-primary w-full">
        {pending ? t("wait") : mode === "login" ? t("signIn") : t("createAccount")}
      </button>
      <p className="text-center text-sm text-muted">
        {mode === "login" ? (
          <Link href="/register" className="text-gold underline-offset-4 hover:underline">{t("noAccount")}</Link>
        ) : (
          <Link href="/login" className="text-gold underline-offset-4 hover:underline">{t("haveAccount")}</Link>
        )}
      </p>
    </form>
  );
}
