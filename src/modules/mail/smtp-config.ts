import { z } from "zod";

// SMTP settings come from the environment: host, port, user and sender are plain settings
// (apphosting.yaml), the password is a secret. Without all of them no mail is sent.
const smtpConfigSchema = z.object({
  host: z.string().min(1),
  port: z.coerce.number().int().min(1).max(65535),
  user: z.string().min(1),
  password: z.string().min(1),
  from: z.string().min(1),
  /** Where customers' replies go; defaults to the sender. */
  replyTo: z.string().min(1).optional(),
});

export type SmtpConfig = z.infer<typeof smtpConfigSchema>;

/** The configuration, or null when mail is not (fully) set up – then the shop works without it. */
export function readSmtpConfig(env: Record<string, string | undefined>): SmtpConfig | null {
  const parsed = smtpConfigSchema.safeParse({
    host: env.MAIL_SMTP_HOST,
    port: env.MAIL_SMTP_PORT,
    user: env.MAIL_SMTP_USER,
    password: env.MAIL_SMTP_PASSWORD,
    from: env.MAIL_FROM,
    replyTo: env.MAIL_REPLY_TO || undefined,
  });
  return parsed.success ? parsed.data : null;
}
