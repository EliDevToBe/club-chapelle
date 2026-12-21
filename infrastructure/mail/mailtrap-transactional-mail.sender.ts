import type {
  SendTemplateEmailInput,
  SendTransactionalEmailInput,
  TransactionalMailPort,
} from "~~/application/ports/transactional-mail.port";
import {
  MailtrapEuClient,
  type MailtrapEuMail,
} from "~~/infrastructure/mail/mailtrap-eu.client";

export type MailtrapTransactionalMailConfig = {
  apiKey: string;
  sandbox: boolean;
  sandboxId?: number;
};

/** The one call the sender needs; lets tests pass a fake client. */
export type MailtrapSendClient = {
  send: (mail: MailtrapEuMail) => Promise<void>;
};

export const MAILTRAP_TEMPLATES_IDS = {
  forgotPassword: "2a06a10b-c4dd-4489-967e-b9be75d71e37",
  invitation: "bd3e5778-0b40-41ca-8fc2-318230ba598a",
  contact: "c8930342-a0e9-46e5-816e-480efd7cf182",
  changeEmail: "4d1bdd16-2c7f-4bf1-8f08-dcb7439ffc90",
  passwordChanged: "f7784c39-4ff3-4a58-a578-fd0c08093173",
} as const;

export class MailtrapTransactionalMailSender implements TransactionalMailPort {
  constructor(private readonly client: MailtrapSendClient) {}

  public sendTransactionalEmail = async (
    input: SendTransactionalEmailInput,
  ): Promise<void> => {
    await this.client.send({
      category: input.kind,
      from: input.from,
      to: input.to,
      subject: input.subject,
      text: input.text,
      ...(input.html !== undefined ? { html: input.html } : {}),
      ...(input.replyTo !== undefined ? { reply_to: input.replyTo } : {}),
    });
  };

  public sendTemplateEmail = async (
    input: SendTemplateEmailInput,
  ): Promise<void> => {
    await this.client.send({
      template_uuid: input.templateId,
      template_variables: input.variables,
      to: input.to,
      from: input.from,
      ...(input.replyTo !== undefined ? { reply_to: input.replyTo } : {}),
    });
  };
}

export const createMailtrapTransactionalMailSender = (
  config: MailtrapTransactionalMailConfig,
): TransactionalMailPort => {
  const client = new MailtrapEuClient({
    token: config.apiKey,
    sandbox: config.sandbox,
    sandboxId: config.sandbox ? config.sandboxId : undefined,
  });
  return new MailtrapTransactionalMailSender(client);
};
