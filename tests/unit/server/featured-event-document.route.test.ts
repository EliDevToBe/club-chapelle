import type { H3Event } from "h3";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";

const {
  useRuntimeConfigMock,
  readMultipartFormDataMock,
  getRequestHeaderMock,
  uploadFileMock,
  listFilePathsMock,
  deleteFilesMock,
  findByKeyMock,
  SirvGallerySourceMock,
} = vi.hoisted(() => {
  const uploadFile = vi.fn();
  const listFilePaths = vi.fn();
  const deleteFiles = vi.fn();

  return {
    useRuntimeConfigMock: vi.fn(),
    readMultipartFormDataMock: vi.fn(),
    getRequestHeaderMock: vi.fn(),
    uploadFileMock: uploadFile,
    listFilePathsMock: listFilePaths,
    deleteFilesMock: deleteFiles,
    findByKeyMock: vi.fn(),
    SirvGallerySourceMock: vi.fn().mockImplementation(() => ({
      uploadFile,
      listFilePaths,
      deleteFiles,
    })),
  };
});

vi.mock("nitropack/runtime", () => ({
  useRuntimeConfig: useRuntimeConfigMock,
}));

vi.mock("h3", async () => {
  const actual = await vi.importActual<typeof import("h3")>("h3");
  return {
    ...actual,
    defineEventHandler: (handler: unknown) => handler,
    readMultipartFormData: readMultipartFormDataMock,
    getRequestHeader: getRequestHeaderMock,
  };
});

vi.mock("~~/infrastructure/sirv/sirv-gallery.source", () => ({
  SirvGallerySource: SirvGallerySourceMock,
}));

vi.mock("~~/infrastructure/persistence/repositories.provider", () => ({
  getRepositories: () => ({
    websiteConfigRepository: { findByKey: findByKeyMock, upsert: vi.fn() },
  }),
}));

let uploadDocumentHandler: (event: H3Event) => Promise<unknown>;

const eventWithRoles = (roles: string[]): H3Event => {
  return {
    context: {
      authUser: { id: "u-1", name: "User", roles, authenticated: true },
    },
  } as unknown as H3Event;
};

const anonymousEvent = { context: {} } as unknown as H3Event;

const PDF = Buffer.from("%PDF-1.7\n");
const DIRECTORY = "/chapelle/document";

const expectReason = async (
  promise: Promise<unknown>,
  reason: string,
): Promise<void> => {
  await expect(promise).rejects.toMatchObject({ data: { reason } });
};

beforeAll(async () => {
  const module = await import(
    "~~/server/api/admin/website-config/featured-event/document.post"
  );
  uploadDocumentHandler = module.default as (
    event: H3Event,
  ) => Promise<unknown>;
});

afterAll(() => {
  vi.resetAllMocks();
});

beforeEach(() => {
  vi.clearAllMocks();
  useRuntimeConfigMock.mockImplementation(() => ({
    sirvApiClientId: "client-id",
    sirvApiClientSecret: "client-secret",
    sirvCdnDomain: "https://cdn.example.com",
    sirvDirectory: "/chapelle",
  }));
  getRequestHeaderMock.mockReturnValue("1000");
  readMultipartFormDataMock.mockResolvedValue([
    { name: "file", filename: "flyer.pdf", type: "application/pdf", data: PDF },
  ]);
  uploadFileMock.mockResolvedValue(
    `https://cdn.example.com${DIRECTORY}/featured_event_document.pdf`,
  );
  listFilePathsMock.mockResolvedValue([]);
  deleteFilesMock.mockResolvedValue([]);
  findByKeyMock.mockResolvedValue(null);
});

describe("POST /api/admin/website-config/featured-event/document", () => {
  it("rejects visitors", async () => {
    await expect(uploadDocumentHandler(anonymousEvent)).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(uploadFileMock).not.toHaveBeenCalled();
  });

  it.each([
    [["member"]],
    [["manager"]],
    [["developer"]],
  ])("rejects non-Admins %j", async (roles) => {
    await expect(
      uploadDocumentHandler(eventWithRoles(roles)),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(readMultipartFormDataMock).not.toHaveBeenCalled();
    expect(uploadFileMock).not.toHaveBeenCalled();
  });

  it("uploads under the site folder, in document/, and returns a versioned URL", async () => {
    const result = (await uploadDocumentHandler(eventWithRoles(["admin"]))) as {
      url: string;
    };

    expect(uploadFileMock).toHaveBeenCalledWith(DIRECTORY, {
      filename: "featured_event_document.pdf",
      data: PDF,
      contentType: "application/pdf",
    });
    expect(result.url).toMatch(
      /^https:\/\/cdn\.example\.com\/chapelle\/document\/featured_event_document\.pdf\?v=\d+$/,
    );
  });

  it("keeps the file the saved button links to when cleaning up other formats", async () => {
    findByKeyMock.mockResolvedValue({
      key: "featured_event",
      settings: {
        cta_label: "Le programme",
        cta_url: `https://cdn.example.com${DIRECTORY}/featured_event_document.png?v=1700000000000`,
      },
      createdAt: new Date("2026-10-01T00:00:00Z"),
      updatedAt: new Date("2026-10-01T00:00:00Z"),
    });
    listFilePathsMock.mockResolvedValue([
      `${DIRECTORY}/featured_event_document.pdf`,
      `${DIRECTORY}/featured_event_document.png`,
      `${DIRECTORY}/featured_event_document.jpg`,
    ]);

    await uploadDocumentHandler(eventWithRoles(["admin"]));

    expect(deleteFilesMock).toHaveBeenCalledWith(DIRECTORY, [
      `${DIRECTORY}/featured_event_document.jpg`,
    ]);
  });

  it("fails when Sirv is not configured", async () => {
    useRuntimeConfigMock.mockImplementation(() => ({}));

    await expectReason(
      uploadDocumentHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.sirv_not_configured,
    );
    expect(uploadFileMock).not.toHaveBeenCalled();
  });

  it("refuses an oversized request before reading it", async () => {
    getRequestHeaderMock.mockReturnValue(String(50 * 1024 * 1024));

    await expectReason(
      uploadDocumentHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.document_too_large,
    );
    expect(readMultipartFormDataMock).not.toHaveBeenCalled();
  });

  it("refuses a file outside PDF, JPEG, PNG and WebP", async () => {
    readMultipartFormDataMock.mockResolvedValue([
      {
        name: "file",
        filename: "flyer.pdf",
        type: "application/pdf",
        data: Buffer.from("<html></html>"),
      },
    ]);

    await expectReason(
      uploadDocumentHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.invalid_document,
    );
    expect(uploadFileMock).not.toHaveBeenCalled();
  });

  it("reports a Sirv refusal as document_upload_failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    uploadFileMock.mockRejectedValue(new Error("Quota exceeded"));

    await expectReason(
      uploadDocumentHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.document_upload_failed,
    );
  });
});
