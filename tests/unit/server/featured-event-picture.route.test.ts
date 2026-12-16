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
  uploadImagesMock,
  listImagesInDirectoryMock,
  deleteImagesMock,
  findByKeyMock,
  SirvGallerySourceMock,
} = vi.hoisted(() => {
  const uploadImages = vi.fn();
  const listImagesInDirectory = vi.fn();
  const deleteImages = vi.fn();

  return {
    useRuntimeConfigMock: vi.fn(),
    readMultipartFormDataMock: vi.fn(),
    getRequestHeaderMock: vi.fn(),
    uploadImagesMock: uploadImages,
    listImagesInDirectoryMock: listImagesInDirectory,
    deleteImagesMock: deleteImages,
    findByKeyMock: vi.fn(),
    SirvGallerySourceMock: vi.fn().mockImplementation(() => ({
      uploadImages,
      listImagesInDirectory,
      deleteImages,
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

let uploadPictureHandler: (event: H3Event) => Promise<unknown>;

const eventWithRoles = (roles: string[]): H3Event => {
  return {
    context: {
      authUser: { id: "u-1", name: "User", roles, authenticated: true },
    },
  } as unknown as H3Event;
};

const anonymousEvent = { context: {} } as unknown as H3Event;

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0]);

const expectReason = async (
  promise: Promise<unknown>,
  reason: string,
): Promise<void> => {
  await expect(promise).rejects.toMatchObject({ data: { reason } });
};

beforeAll(async () => {
  const module = await import(
    "~~/server/api/admin/website-config/featured-event/picture.post"
  );
  uploadPictureHandler = module.default as (event: H3Event) => Promise<unknown>;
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
    { name: "file", filename: "affiche.jpg", type: "image/jpeg", data: JPEG },
  ]);
  uploadImagesMock.mockResolvedValue([
    {
      filename: "promotion_picture.jpg",
      success: true,
      image: {
        path: "/chapelle/marketing/promotion_picture.jpg",
        label: "Promotion picture",
        url: "https://cdn.example.com/chapelle/marketing/promotion_picture.jpg",
        preview_url:
          "https://cdn.example.com/chapelle/marketing/promotion_picture.jpg?w=240",
        width: 1200,
        height: 800,
        mtime: null,
        mimetype: "image/jpeg",
        size: 4,
      },
    },
  ]);
  listImagesInDirectoryMock.mockResolvedValue([]);
  deleteImagesMock.mockResolvedValue([]);
  findByKeyMock.mockResolvedValue(null);
});

describe("POST /api/admin/website-config/featured-event/picture", () => {
  it("rejects visitors", async () => {
    await expect(uploadPictureHandler(anonymousEvent)).rejects.toMatchObject({
      statusCode: 401,
    });
    expect(uploadImagesMock).not.toHaveBeenCalled();
  });

  it.each([
    [["member"]],
    [["manager"]],
    [["developer"]],
  ])("rejects non-Admins %j", async (roles) => {
    await expect(
      uploadPictureHandler(eventWithRoles(roles)),
    ).rejects.toMatchObject({ statusCode: 403 });
    expect(readMultipartFormDataMock).not.toHaveBeenCalled();
    expect(uploadImagesMock).not.toHaveBeenCalled();
  });

  it("uploads under the site folder, in marketing/, and returns a versioned URL", async () => {
    const result = (await uploadPictureHandler(eventWithRoles(["admin"]))) as {
      url: string;
    };

    expect(uploadImagesMock).toHaveBeenCalledWith("/chapelle/marketing", [
      {
        filename: "promotion_picture.jpg",
        data: JPEG,
        contentType: "image/jpeg",
      },
    ]);
    expect(result.url).toMatch(
      /^https:\/\/cdn\.example\.com\/chapelle\/marketing\/promotion_picture\.jpg\?v=\d+$/,
    );
  });

  it("keeps the picture the saved event shows when cleaning up other formats", async () => {
    findByKeyMock.mockResolvedValue({
      key: "featured_event",
      settings: {
        image_url:
          "https://cdn.example.com/chapelle/marketing/promotion_picture.png?v=1700000000000",
      },
      createdAt: new Date("2026-10-01T00:00:00Z"),
      updatedAt: new Date("2026-10-01T00:00:00Z"),
    });
    const listed = (path: string) => ({
      path,
      label: "Promotion picture",
      url: `https://cdn.example.com${path}`,
      preview_url: `https://cdn.example.com${path}?w=240`,
      width: 1200,
      height: 800,
      mtime: null,
      mimetype: "image/png",
      size: 4,
    });
    listImagesInDirectoryMock.mockResolvedValue([
      listed("/chapelle/marketing/promotion_picture.jpg"),
      listed("/chapelle/marketing/promotion_picture.png"),
      listed("/chapelle/marketing/promotion_picture.webp"),
    ]);

    await uploadPictureHandler(eventWithRoles(["admin"]));

    expect(deleteImagesMock).toHaveBeenCalledWith("/chapelle/marketing", [
      "/chapelle/marketing/promotion_picture.webp",
    ]);
  });

  it("fails when Sirv is not configured", async () => {
    useRuntimeConfigMock.mockImplementation(() => ({}));

    await expectReason(
      uploadPictureHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.sirv_not_configured,
    );
  });

  it("fails when the site's Sirv folder is not set", async () => {
    useRuntimeConfigMock.mockImplementation(() => ({
      sirvApiClientId: "client-id",
      sirvApiClientSecret: "client-secret",
      sirvCdnDomain: "https://cdn.example.com",
    }));

    await expectReason(
      uploadPictureHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.sirv_not_configured,
    );
    expect(uploadImagesMock).not.toHaveBeenCalled();
  });

  it("refuses an oversized request before reading it", async () => {
    getRequestHeaderMock.mockReturnValue(String(50 * 1024 * 1024));

    await expectReason(
      uploadPictureHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.picture_too_large,
    );
    expect(readMultipartFormDataMock).not.toHaveBeenCalled();
  });

  it("refuses a file that is not a picture", async () => {
    readMultipartFormDataMock.mockResolvedValue([
      {
        name: "file",
        filename: "affiche.jpg",
        type: "image/jpeg",
        data: Buffer.from("<html></html>"),
      },
    ]);

    await expectReason(
      uploadPictureHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.invalid_picture,
    );
    expect(uploadImagesMock).not.toHaveBeenCalled();
  });

  it("reports a Sirv refusal as picture_upload_failed", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    uploadImagesMock.mockResolvedValue([
      {
        filename: "promotion_picture.jpg",
        success: false,
        image: null,
        error: "Quota exceeded",
      },
    ]);

    await expectReason(
      uploadPictureHandler(eventWithRoles(["admin"])),
      API_ERROR_REASON.website.picture_upload_failed,
    );
  });
});
