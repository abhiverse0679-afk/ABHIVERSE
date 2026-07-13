import { Resend } from "resend";
import type { ContactInput } from "@/lib/validation";
import { ownerNotification, autoReply } from "@/emails/templates";

type Data = Pick<ContactInput, "name" | "email" | "phone" | "subject" | "message">;

function getResendClient(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key) throw new Error("Missing environment variable: RESEND_API_KEY");
  return new Resend(key);
}

function getEmailConfig(): { from: string; to: string } {
  const from = process.env.CONTACT_FROM_EMAIL;
  const to = process.env.CONTACT_TO_EMAIL;
  if (!from || !to) throw new Error("Missing CONTACT_FROM_EMAIL or CONTACT_TO_EMAIL");
  return { from, to };
}

export async function sendContactEmails(data: Data) {
  const resend = getResendClient();
  const { from, to } = getEmailConfig();

  const owner = await resend.emails.send({
    from,
    to,
    replyTo: data.email,
    subject: `New contact: ${data.subject?.trim() || data.name}`,
    html: ownerNotification(data),
  });
  if (owner.error) throw new Error(`Resend (owner): ${owner.error.message}`);

  const reply = await resend.emails.send({
    from,
    to: data.email,
    subject: `Thanks for reaching out — Abhishek Yadav`,
    html: autoReply(data),
  });
  if (reply.error) throw new Error(`Resend (auto-reply): ${reply.error.message}`);

  return { ownerId: owner.data?.id, replyId: reply.data?.id };
}
