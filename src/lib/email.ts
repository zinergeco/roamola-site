export const emailOn = () => !!process.env.RESEND_API_KEY;
/** Sends plain text email. Returns false when email is off or fails; nothing is lost because everything is stored first. */
export async function send(to: string, subject: string, text: string, replyTo?: string) {
  if (!emailOn() || !to) return false;
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "Roamola <hello@roamola.com>", to: [to], subject: subject.replace(/[\r\n]+/g, " ").slice(0, 150), text, ...(replyTo ? { reply_to: replyTo } : {}) }), signal: AbortSignal.timeout(8000) });
    if (!r.ok) console.error("email failed", r.status); return r.ok;
  } catch { console.error("email failed"); return false; }
}
