import "server-only";

/**
 * Resend ile e-posta bildirimi. RESEND_API_KEY yoksa e-posta gönderilmez,
 * sadece sunucu günlüğüne yazılır (talep yine de panele kaydedilir).
 */
export async function sendMail(opts: { to: string; subject: string; text: string; replyTo?: string }) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || "MAX-FİT Web <onboarding@resend.dev>";
  if (!key || !opts.to) {
    console.info(`[e-posta gönderilmedi: ${!key ? "RESEND_API_KEY yok" : "alıcı yok"}] ${opts.subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from,
        to: opts.to.split(",").map((s) => s.trim()).filter(Boolean),
        subject: opts.subject,
        text: opts.text,
        reply_to: opts.replyTo || undefined,
      }),
    });
    if (!res.ok) console.error("E-posta gönderilemedi:", res.status, await res.text());
    return res.ok;
  } catch (e) {
    console.error("E-posta gönderilemedi:", e);
    return false;
  }
}
