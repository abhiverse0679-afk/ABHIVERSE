import { z } from "zod";

/**
 * Server-side validation schema.
 * Never trust the client — validate every field again here.
 *
 * `company` is a honeypot field: real users never see it, but bots tend to
 * fill every input. If it arrives non-empty we silently drop the submission.
 */
export const contactSchema = z.object({
  name: z
    .string({ required_error: "Name is required" })
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name is too long"),

  email: z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Enter a valid email address")
    .max(200, "Email is too long"),

  phone: z
    .string()
    .trim()
    .regex(/^[\d\s+\-().]*$/, "Phone number contains invalid characters")
    .max(40, "Phone number is too long")
    .optional()
    .or(z.literal("")),

  subject: z
    .string()
    .trim()
    .max(150, "Subject is too long")
    .optional()
    .or(z.literal("")),

  message: z
    .string({ required_error: "Message is required" })
    .trim()
    .min(10, "Message must be at least 10 characters")
    .max(5000, "Message is too long"),

  // Honeypot — must stay empty.
  company: z.string().max(0).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
