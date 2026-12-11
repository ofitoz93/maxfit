/** "0 (850) 307 04 47" -> "tel:+908503070447" */
export function telHref(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "#";
  if (digits.startsWith("90")) return `tel:+${digits}`;
  if (digits.startsWith("0")) return `tel:+9${digits}`;
  return `tel:+90${digits}`;
}

/** WhatsApp numarasını wa.me formatına çevirir (ülke kodu yoksa 90 eklenir). */
export function waHref(phone: string, text?: string) {
  let d = phone.replace(/\D/g, "");
  if (!d) return null;
  if (d.startsWith("0")) d = "9" + d;
  else if (!d.startsWith("90") && d.length === 10) d = "90" + d;
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
