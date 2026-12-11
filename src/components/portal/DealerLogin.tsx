"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginDealer } from "@/app/actions/dealer";
import { useI18n } from "../I18nProvider";

export function DealerLogin() {
  const { m } = useI18n();
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "invalid" | "locked">("idle");
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setState("busy");
        const r = await loginDealer({ email: String(fd.get("email")), password: String(fd.get("password")) });
        if (r === "ok") router.refresh();
        else setState(r);
      }}
    >
      <div>
        <label htmlFor="d-email" className="text-sm font-semibold">
          {m.portal.email}
        </label>
        <input id="d-email" name="email" type="email" required autoComplete="username" className="mt-1.5 w-full rounded-lg border border-line px-3.5 py-3 outline-none focus:border-orange" />
      </div>
      <div>
        <label htmlFor="d-pass" className="text-sm font-semibold">
          {m.portal.password}
        </label>
        <input id="d-pass" name="password" type="password" required autoComplete="current-password" className="mt-1.5 w-full rounded-lg border border-line px-3.5 py-3 outline-none focus:border-orange" />
      </div>
      {(state === "invalid" || state === "locked") && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
          {state === "locked" ? m.common.error : m.portal.invalid}
        </p>
      )}
      <button type="submit" disabled={state === "busy"} className="h-12 w-full rounded-lg bg-orange font-bold text-ink hover:bg-orange-hover disabled:opacity-60">
        {m.portal.login}
      </button>
    </form>
  );
}
