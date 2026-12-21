/**
 * Minimal client for the Mailtrap EU region send API.
 *
 * The official `mailtrap` SDK hardcodes the global hosts and cannot target
 * the EU region, so this client talks to the EU REST API directly.
 * Docs: https://docs.mailtrap.io/developers/eu/readme.md
 */

const MAILTRAP_EU_SEND_HOST = "https://send.api.eu.mailtrap.io";
const MAILTRAP_EU_SANDBOX_HOST = "https://sandbox.api.eu.mailtrap.io";
const DEFAULT_TIMEOUT_MS = 10_000;

export type MailtrapEuClientConfig = {
  /** EU API token: global-region tokens are rejected by EU hosts. */
  token: string;
  sandbox: boolean;
  /** Required when `sandbox` is true. */
  sandboxId?: number;
  timeoutMs?: number;
};

export type MailtrapEuAddress = {
  email: string;
  name?: string;
};

type MailtrapEuMailBase = {
  from: MailtrapEuAddress;
  to: MailtrapEuAddress[];
  reply_to?: MailtrapEuAddress;
};

/** Template mails take subject and category from the template itself. */
export type MailtrapEuTemplateMail = MailtrapEuMailBase & {
  template_uuid: string;
  template_variables: Record<string, string>;
};

export type MailtrapEuPlainMail = MailtrapEuMailBase & {
  subject: string;
  text: string;
  html?: string;
  category?: string;
};

export type MailtrapEuMail = MailtrapEuTemplateMail | MailtrapEuPlainMail;

/** Never carries the API token or request headers. */
export class MailtrapEuError extends Error {
  public readonly status: number | undefined;
  public readonly errors: string[];

  constructor(
    message: string,
    options: { status?: number; errors?: string[]; cause?: unknown } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "MailtrapEuError";
    this.status = options.status;
    this.errors = options.errors ?? [];
  }
}

const readErrorMessages = (body: string): string[] => {
  try {
    const parsed: unknown = JSON.parse(body);
    if (
      typeof parsed === "object" &&
      parsed !== null &&
      "errors" in parsed &&
      Array.isArray(parsed.errors)
    ) {
      return parsed.errors.filter(
        (entry): entry is string => typeof entry === "string",
      );
    }
  } catch {
    // Non-JSON error body: report the status only.
  }
  return [];
};

const toRequestError = (error: unknown, timeoutMs: number): MailtrapEuError => {
  if (error instanceof Error && error.name === "TimeoutError") {
    return new MailtrapEuError(
      `Mailtrap EU request timed out after ${timeoutMs} ms`,
      { cause: error },
    );
  }
  return new MailtrapEuError("Mailtrap EU request failed", { cause: error });
};

export class MailtrapEuClient {
  // ES private field: keeps the token out of logs and JSON dumps of the client.
  readonly #token: string;
  readonly #url: string;
  readonly #timeoutMs: number;

  constructor(config: MailtrapEuClientConfig) {
    if (config.sandbox) {
      if (
        config.sandboxId === undefined ||
        !Number.isInteger(config.sandboxId) ||
        config.sandboxId <= 0
      ) {
        throw new MailtrapEuError(
          "Mailtrap EU sandbox mode needs a positive sandbox ID",
        );
      }
      this.#url = `${MAILTRAP_EU_SANDBOX_HOST}/api/send/${config.sandboxId}`;
    } else {
      this.#url = `${MAILTRAP_EU_SEND_HOST}/api/send`;
    }
    this.#token = config.token;
    this.#timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  }

  public send = async (mail: MailtrapEuMail): Promise<void> => {
    let response: Response;
    try {
      response = await fetch(this.#url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.#token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(mail),
        signal: AbortSignal.timeout(this.#timeoutMs),
      });
    } catch (error) {
      throw toRequestError(error, this.#timeoutMs);
    }

    if (!response.ok) {
      const body = await response.text().catch(() => {
        return "";
      });
      const errors = readErrorMessages(body);
      const details = errors.length > 0 ? `: ${errors.join("; ")}` : "";
      throw new MailtrapEuError(
        `Mailtrap EU send failed with status ${response.status}${details}`,
        { status: response.status, errors },
      );
    }
  };
}
