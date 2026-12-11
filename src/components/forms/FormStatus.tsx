"use client";

import { IconCheck } from "../Icons";
import { useI18n } from "../I18nProvider";

export function SuccessBox({ title, text }: { title: string; text: string }) {
  return (
    <div role="status" className="rounded-xl border border-green-700/30 bg-green-50 p-6 text-green-900">
      <p className="flex items-center gap-2 text-lg font-bold">
        <IconCheck className="h-6 w-6" /> {title}
      </p>
      <p className="mt-2">{text}</p>
    </div>
  );
}

export function ErrorLine({ show }: { show: boolean }) {
  const { m } = useI18n();
  if (!show) return null;
  return (
    <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm font-semibold text-red-800">
      {m.common.error}
    </p>
  );
}
