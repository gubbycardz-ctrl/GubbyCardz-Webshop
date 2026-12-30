import "server-only";
import nodemailer from "nodemailer";
import type { MailSender } from "./mail-sender";
import { readSmtpConfig, type SmtpConfig } from "./smtp-config";

const IMPLICIT_TLS_PORT = 465;
const SOCKET_TIMEOUT_MS = 15_000;

export function createSmtpSender(config: SmtpConfig): MailSender {
  const transport = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    // Port 465 is TLS from the first byte; other ports (587) upgrade with STARTTLS.
    secure: config.port === IMPLICIT_TLS_PORT,
    auth: { user: config.user, pass: config.password },
    connectionTimeout: SOCKET_TIMEOUT_MS,
    greetingTimeout: SOCKET_TIMEOUT_MS,
    socketTimeout: SOCKET_TIMEOUT_MS,
  });
  return {
    async send(message) {
      await transport.sendMail({ from: config.from, replyTo: config.replyTo, ...message });
    },
  };
}

let cached: MailSender | null | undefined;

/** The configured mail service, or null when mail is not set up. */
export function getMailSender(): MailSender | null {
  if (cached === undefined) {
    const config = readSmtpConfig(process.env);
    cached = config ? createSmtpSender(config) : null;
  }
  return cached;
}
