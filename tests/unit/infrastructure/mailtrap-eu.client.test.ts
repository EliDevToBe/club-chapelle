import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  MailtrapEuClient,
  type MailtrapEuClientConfig,
  MailtrapEuError,
  type MailtrapEuTemplateMail,
} from "~~/infrastructure/mail/mailtrap-eu.client";

const TOKEN = "eu-secret-token-1234";

const templateMail: MailtrapEuTemplateMail = {
  from: { email: "noreply@example.com", name: "Club" },
  to: [{ email: "sam@example.com", name: "Sam" }],
  template_uuid: "4c226edb-5687-4870-88b4-aea6c6a572a8",
  template_variables: { user_name: "Sam" },
};

const jsonResponse = (status: number, body: unknown): Response => {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
};

const captureError = async (
  promise: Promise<unknown>,
): Promise<MailtrapEuError> => {
  try {
    await promise;
  } catch (error) {
    if (error instanceof MailtrapEuError) {
      return error;
    }
    throw error;
  }
  throw new Error("Expected a MailtrapEuError");
};

describe("MailtrapEuClient", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let productionConfig: MailtrapEuClientConfig;
  let sandboxConfig: MailtrapEuClientConfig;

  beforeEach(() => {
    fetchMock = vi
      .fn()
      .mockResolvedValue(
        jsonResponse(200, { success: true, message_ids: ["id-1"] }),
      );
    vi.stubGlobal("fetch", fetchMock);
    productionConfig = { token: TOKEN, sandbox: false };
    sandboxConfig = { token: TOKEN, sandbox: true, sandboxId: 2564102 };
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("posts to the EU send host in production mode", async () => {
    await new MailtrapEuClient(productionConfig).send(templateMail);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://send.api.eu.mailtrap.io/api/send",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("posts to the EU sandbox host with the sandbox ID in sandbox mode", async () => {
    await new MailtrapEuClient(sandboxConfig).send(templateMail);

    expect(fetchMock).toHaveBeenCalledWith(
      "https://sandbox.api.eu.mailtrap.io/api/send/2564102",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it.each([
    undefined,
    0,
    -3,
    1.5,
  ])("rejects sandbox mode with sandbox ID %s before any request", (sandboxId) => {
    expect(() => {
      return new MailtrapEuClient({ ...sandboxConfig, sandboxId });
    }).toThrow(MailtrapEuError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the token as a bearer header and the mail unchanged as JSON", async () => {
    await new MailtrapEuClient(productionConfig).send(templateMail);

    const [, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(init.headers).toMatchObject({
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json",
    });
    expect(JSON.parse(init.body as string)).toEqual(templateMail);
    expect(init.signal).toBeInstanceOf(AbortSignal);
  });

  it("throws a MailtrapEuError with Mailtrap's messages on a 4xx response", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(401, { success: false, errors: ["Unauthorized"] }),
    );

    const error = await captureError(
      new MailtrapEuClient(productionConfig).send(templateMail),
    );

    expect(error.status).toBe(401);
    expect(error.errors).toEqual(["Unauthorized"]);
    expect(error.message).toContain("401");
    expect(error.message).toContain("Unauthorized");
  });

  it("never exposes the token in a thrown error", async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, { success: false, errors: ["'to' is invalid"] }),
    );

    const error = await captureError(
      new MailtrapEuClient(productionConfig).send(templateMail),
    );

    const serialised = [
      error.message,
      error.stack ?? "",
      JSON.stringify(error),
      JSON.stringify(Object.entries(error)),
    ].join("\n");
    expect(serialised).not.toContain(TOKEN);
  });

  it("reports the status alone when the error body is not JSON", async () => {
    fetchMock.mockResolvedValue(new Response("Bad gateway", { status: 502 }));

    const error = await captureError(
      new MailtrapEuClient(productionConfig).send(templateMail),
    );

    expect(error.status).toBe(502);
    expect(error.errors).toEqual([]);
  });

  it("throws a timeout MailtrapEuError when the request times out", async () => {
    fetchMock.mockRejectedValue(
      new DOMException("The operation timed out.", "TimeoutError"),
    );

    const error = await captureError(
      new MailtrapEuClient({ ...productionConfig, timeoutMs: 500 }).send(
        templateMail,
      ),
    );

    expect(error.message).toContain("timed out after 500 ms");
    expect(error.status).toBeUndefined();
  });

  it("wraps network failures in a MailtrapEuError", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));

    const error = await captureError(
      new MailtrapEuClient(productionConfig).send(templateMail),
    );

    expect(error.message).toBe("Mailtrap EU request failed");
    expect(error.cause).toBeInstanceOf(TypeError);
  });

  it("keeps the token out of a serialised client", () => {
    const client = new MailtrapEuClient(productionConfig);

    expect(JSON.stringify(client)).not.toContain(TOKEN);
    expect(Object.values(client)).not.toContain(TOKEN);
  });
});
