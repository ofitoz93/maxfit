"use client";

import { useSearchParams } from "next/navigation";
import { submitContact, submitDealerApplication } from "@/app/actions/public";
import { useI18n } from "../I18nProvider";
import { Consent, Field, Honeypot, useFormSubmit } from "./Fields";
import { ErrorLine, SuccessBox } from "./FormStatus";

export function ContactForm() {
  const { locale, m } = useI18n();
  const sp = useSearchParams();
  const { state, bad, submit } = useFormSubmit(submitContact);
  if (state === "done") return <SuccessBox title={m.contact.successTitle} text={m.contact.successText} />;
  return (
    <form
      className="relative space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget, { dil: locale });
      }}
    >
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="ad" label={m.quote.name} required autoComplete="name" invalid={bad.includes("ad")} />
        <Field name="firma" label={m.quote.company} autoComplete="organization" />
        <Field name="eposta" type="email" label={m.quote.email} required autoComplete="email" invalid={bad.includes("eposta")} />
        <Field name="telefon" type="tel" label={m.quote.phone} required autoComplete="tel" invalid={bad.includes("telefon")} />
      </div>
      <Field name="konu" label={m.contact.subject} defaultValue={sp.get("konu") ?? ""} />
      <Field name="mesaj" label={m.quote.message} textarea rows={5} required invalid={bad.includes("mesaj")} />
      <Consent invalid={bad.includes("onay")} />
      <ErrorLine show={state === "error"} />
      <button type="submit" disabled={state === "sending"} className="h-12 w-full rounded-lg bg-orange font-bold text-ink hover:bg-orange-hover disabled:opacity-60 sm:w-auto sm:px-10">
        {state === "sending" ? m.common.sending : m.common.send}
      </button>
    </form>
  );
}

export function DealerForm() {
  const { locale, m } = useI18n();
  const { state, bad, submit } = useFormSubmit(submitDealerApplication);
  if (state === "done") return <SuccessBox title={m.dealerApply.successTitle} text={m.dealerApply.successText} />;
  return (
    <form
      className="relative space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget, { dil: locale });
      }}
    >
      <Honeypot />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field name="firma" label={m.quote.company} required autoComplete="organization" invalid={bad.includes("firma")} />
        <Field name="ad" label={m.quote.name} required autoComplete="name" invalid={bad.includes("ad")} />
        <Field name="eposta" type="email" label={m.quote.email} required autoComplete="email" invalid={bad.includes("eposta")} />
        <Field name="telefon" type="tel" label={m.quote.phone} required autoComplete="tel" invalid={bad.includes("telefon")} />
        <Field name="sehir" label={m.quote.city} required autoComplete="address-level2" invalid={bad.includes("sehir")} />
        <Field name="vergi" label={m.dealerApply.taxOffice} />
      </div>
      <Field name="faaliyet" label={m.dealerApply.activity} />
      <Field name="mesaj" label={m.quote.message} textarea rows={4} />
      <Consent invalid={bad.includes("onay")} />
      <ErrorLine show={state === "error"} />
      <button type="submit" disabled={state === "sending"} className="h-12 w-full rounded-lg bg-orange font-bold text-ink hover:bg-orange-hover disabled:opacity-60 sm:w-auto sm:px-10">
        {state === "sending" ? m.common.sending : m.dealerApply.submit}
      </button>
    </form>
  );
}
