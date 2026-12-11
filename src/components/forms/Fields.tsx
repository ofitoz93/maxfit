"use client";

import Link from "next/link";
import { useState } from "react";
import { href } from "@/i18n/config";
import { useI18n } from "../I18nProvider";
import type { FormResult } from "@/app/actions/public";

export function Field({
  name,
  label,
  type = "text",
  required = false,
  invalid = false,
  autoComplete,
  textarea = false,
  defaultValue,
  rows = 4,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  invalid?: boolean;
  autoComplete?: string;
  textarea?: boolean;
  defaultValue?: string;
  rows?: number;
}) {
  const { m } = useI18n();
  const id = `f-${name}`;
  const cls = `mt-1.5 w-full rounded-lg border bg-white px-3.5 py-3 text-base outline-none transition focus:border-orange focus:ring-2 focus:ring-orange/30 ${
    invalid ? "border-red-600" : "border-line"
  }`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
        {required ? (
          <span className="text-orange-text" aria-hidden>
            {" "}
            *
          </span>
        ) : null}
        {required && <span className="sr-only"> ({m.common.required})</span>}
      </label>
      {textarea ? (
        <textarea id={id} name={name} rows={rows} required={required} aria-invalid={invalid || undefined} defaultValue={defaultValue} className={cls} />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          required={required}
          autoComplete={autoComplete}
          aria-invalid={invalid || undefined}
          defaultValue={defaultValue}
          className={cls}
        />
      )}
    </div>
  );
}

/** Gizli bal küpü alanı (botlar doldurur, insanlar görmez). */
export function Honeypot() {
  return (
    <div aria-hidden="true" className="absolute -start-[9999px] h-px w-px overflow-hidden">
      <label>
        Website
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </label>
    </div>
  );
}

export function Consent({ invalid }: { invalid?: boolean }) {
  const { locale, m } = useI18n();
  const [before, after] = m.quote.consent.split("{link}");
  return (
    <label className={`flex items-start gap-3 text-sm ${invalid ? "text-red-700" : "text-steel"}`}>
      <input type="checkbox" name="onay" required className="mt-1 h-4 w-4 shrink-0 accent-[#f27916]" aria-invalid={invalid || undefined} />
      <span>
        {before}
        <Link href={href(locale, "privacy")} target="_blank" className="font-semibold text-ink underline underline-offset-2">
          {m.quote.consentLink}
        </Link>
        {after}
      </span>
    </label>
  );
}

/** Ortak form gönderim yardımcısı. */
export function useFormSubmit(action: (input: unknown) => Promise<FormResult>) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [bad, setBad] = useState<string[]>([]);
  const [startedAt] = useState(() => Date.now());

  async function submit(form: HTMLFormElement, extra: Record<string, unknown> = {}) {
    const fd = new FormData(form);
    const data: Record<string, unknown> = { t: startedAt, ...extra };
    for (const [k, v] of fd.entries()) data[k] = typeof v === "string" ? v : "";
    data.onay = fd.get("onay") === "on";
    setState("sending");
    try {
      const r = await action(data);
      if (r.ok) {
        setState("done");
        setBad([]);
      } else {
        setBad(r.fields ?? []);
        setState("error");
      }
      return r;
    } catch {
      setState("error");
      return { ok: false, error: "server" } as FormResult;
    }
  }
  return { state, bad, submit };
}
