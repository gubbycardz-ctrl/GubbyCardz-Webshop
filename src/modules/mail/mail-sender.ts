// What the shop needs from an e-mail service. The provider (Strato SMTP today) hides behind this,
// like the payment provider, so it can be swapped without touching the order logic.
export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
};

export interface MailSender {
  /** Rejects when the mail could not be handed to the service. */
  send(message: MailMessage): Promise<void>;
}
