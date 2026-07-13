import type { ContactInput } from "@/lib/validation";

/** Escape user input before placing it in HTML to avoid injection in email clients. */
function esc(value = ""): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Data = Pick<ContactInput, "name" | "email" | "phone" | "subject" | "message">;

const BRAND = "Abhishek Yadav";
const GOLD = "#c9a24b";
const BG = "#0b0d0b";
const CARD = "#12150f";

/** Email sent to YOU whenever someone submits the form. */
export function ownerNotification(d: Data): string {
  const rows = [
    ["Name", esc(d.name)],
    ["Email", esc(d.email)],
    ["Phone", esc(d.phone || "—")],
    ["Subject", esc(d.subject || "—")],
  ]
    .map(
      ([label, val]) => `
      <tr>
        <td style="padding:8px 0;color:#9aa39b;font-size:13px;width:90px;vertical-align:top;">${label}</td>
        <td style="padding:8px 0;color:#f4f6f2;font-size:14px;">${val}</td>
      </tr>`
    )
    .join("");

  return `
  <div style="background:${BG};padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:${CARD};border:1px solid rgba(201,162,75,.25);border-radius:14px;overflow:hidden;">
      <div style="padding:20px 26px;border-bottom:1px solid rgba(255,255,255,.06);">
        <span style="color:${GOLD};font-size:12px;letter-spacing:.18em;text-transform:uppercase;">New contact message</span>
        <h1 style="margin:6px 0 0;color:#fff;font-size:20px;">${esc(d.subject || d.name)}</h1>
      </div>
      <div style="padding:22px 26px;">
        <table style="width:100%;border-collapse:collapse;">${rows}</table>
        <div style="margin-top:18px;padding-top:16px;border-top:1px solid rgba(255,255,255,.06);">
          <div style="color:#9aa39b;font-size:13px;margin-bottom:6px;">Message</div>
          <div style="color:#f4f6f2;font-size:14px;line-height:1.7;white-space:pre-wrap;">${esc(d.message)}</div>
        </div>
      </div>
      <div style="padding:14px 26px;background:rgba(0,0,0,.25);color:#6b736c;font-size:12px;">
        Reply directly to this email to respond to ${esc(d.name)}.
      </div>
    </div>
  </div>`;
}

/** Auto-reply sent to the PERSON who contacted you. */
export function autoReply(d: Data): string {
  return `
  <div style="background:${BG};padding:32px 16px;font-family:Arial,Helvetica,sans-serif;">
    <div style="max-width:560px;margin:0 auto;background:${CARD};border:1px solid rgba(201,162,75,.25);border-radius:14px;overflow:hidden;">
      <div style="padding:26px;">
        <h1 style="margin:0 0 12px;color:#fff;font-size:22px;">Thanks for reaching out, ${esc(d.name)} 👋</h1>
        <p style="color:#cfd4cd;font-size:15px;line-height:1.7;margin:0 0 16px;">
          I've received your message and will get back to you within 24–48 hours.
          Here's a copy of what you sent:
        </p>
        <div style="padding:14px 16px;border-left:3px solid ${GOLD};background:rgba(201,162,75,.06);border-radius:6px;color:#e7eae5;font-size:14px;line-height:1.7;white-space:pre-wrap;">${esc(d.message)}</div>
        <p style="color:#cfd4cd;font-size:15px;line-height:1.7;margin:20px 0 0;">
          Best,<br/><strong style="color:${GOLD};">${BRAND}</strong><br/>
          <span style="color:#8b938b;font-size:13px;">Web Developer · Video Editor · Digital Creator</span>
        </p>
      </div>
    </div>
  </div>`;
}
