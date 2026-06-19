import nodemailer, { type Transporter } from "nodemailer";

// ---------------------------------------------------------------------------
// Outbound email. Currently wired to Zoho SMTP (the handyflow.ro mailbox), but
// the rest of the app only ever calls sendEmail() — swap the transport here to
// move to Resend / SES later without touching callers.
//
// Env:
//   ZOHO_SMTP_HOST  (default smtp.zoho.eu)
//   ZOHO_SMTP_PORT  (default 465)
//   ZOHO_SMTP_USER  e.g. noreply@handyflow.ro
//   ZOHO_SMTP_PASS  app-specific password (NOT the account password)
//   MAIL_FROM       e.g. "HandyFlow <noreply@handyflow.ro>" (defaults to USER)
// ---------------------------------------------------------------------------

const host = process.env.ZOHO_SMTP_HOST || "smtp.zoho.eu";
const port = Number(process.env.ZOHO_SMTP_PORT || 465);
const user = process.env.ZOHO_SMTP_USER;
const pass = process.env.ZOHO_SMTP_PASS;
const from = process.env.MAIL_FROM || (user ? `HandyFlow <${user}>` : undefined);

let cached: Transporter | null = null;

function getTransport(): Transporter | null {
  if (!user || !pass) return null;
  if (!cached) {
    cached = nodemailer.createTransport({
      host,
      port,
      secure: port === 465, // 465 = implicit TLS, 587 = STARTTLS
      auth: { user, pass },
    });
  }
  return cached;
}

export interface Mail {
  to: string;
  subject: string;
  html: string;
  /** Replies go to the client so the pro can answer them directly. */
  replyTo?: string;
}

/** Send one email. Returns true on success, false if SMTP isn't configured or send failed. */
export async function sendEmail(mail: Mail): Promise<boolean> {
  const t = getTransport();
  if (!t || !from) {
    console.warn("[email] SMTP not configured — skipping send to", mail.to);
    return false;
  }
  try {
    await t.sendMail({
      from,
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      replyTo: mail.replyTo,
    });
    return true;
  } catch (err) {
    console.error("[email] send failed:", err);
    return false;
  }
}

/**
 * Send the same message to many recipients (one email each, in parallel).
 * Returns how many were delivered. Recipients are de-duplicated.
 */
export async function sendBulk(
  recipients: string[],
  build: (to: string) => Mail
): Promise<number> {
  const unique = [...new Set(recipients.map((r) => r.trim().toLowerCase()).filter(Boolean))];
  const results = await Promise.allSettled(unique.map((to) => sendEmail(build(to))));
  return results.filter((r) => r.status === "fulfilled" && r.value).length;
}
