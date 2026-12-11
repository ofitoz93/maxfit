"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "../actions";

const MSG = {
  invalid: "E-posta veya şifre hatalı.",
  locked: "Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.",
  unset: "Sunucuda ADMIN_EMAIL / ADMIN_PASSWORD ayarlanmamış (kurulum kılavuzuna bakın).",
};

export function LoginForm() {
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setBusy(true);
        const r = await loginAction({ email: String(fd.get("email")), password: String(fd.get("password")) });
        setBusy(false);
        if (r === "ok") router.replace("/yonetim");
        else setErr(MSG[r]);
      }}
    >
      <label className="block text-sm font-semibold">
        E-posta
        <input name="email" type="email" required autoComplete="username" className="mt-1 h-11 w-full rounded-lg border border-line px-3 font-normal outline-none focus:border-orange" />
      </label>
      <label className="block text-sm font-semibold">
        Şifre
        <input name="password" type="password" required autoComplete="current-password" className="mt-1 h-11 w-full rounded-lg border border-line px-3 font-normal outline-none focus:border-orange" />
      </label>
      {err && <p role="alert" className="rounded bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">{err}</p>}
      <button disabled={busy} className="h-11 w-full rounded-lg bg-orange font-bold text-ink hover:bg-orange-hover disabled:opacity-60">
        {busy ? "Giriş yapılıyor…" : "Giriş Yap"}
      </button>
    </form>
  );
}
