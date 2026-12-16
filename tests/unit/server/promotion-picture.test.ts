import type { MultiPartData } from "h3";
import { describe, expect, it } from "vitest";
import {
  assertPromotionPictureRequestSize,
  detectPromotionPictureExtension,
  parsePromotionPicturePart,
} from "~~/server/utils/promotion-picture";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import {
  PROMOTION_PICTURE_MAX_BYTES,
  promotionPictureDirectory,
} from "~~/shared/website/promotion-picture";

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const WEBP = Buffer.concat([
  Buffer.from("RIFF"),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from("WEBPVP8 "),
]);
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');

const filePart = (data: Buffer, overrides: Partial<MultiPartData> = {}) => {
  return {
    name: "file",
    filename: "affiche.jpg",
    type: "image/jpeg",
    data,
    ...overrides,
  } as MultiPartData;
};

const expectReason = (run: () => unknown, reason: string): void => {
  expect(run).toThrow(
    expect.objectContaining({ data: expect.objectContaining({ reason }) }),
  );
};

describe("promotionPictureDirectory", () => {
  it("puts marketing/ under the site folder", () => {
    expect(promotionPictureDirectory("/test")).toBe("/test/marketing");
    expect(promotionPictureDirectory("/chapelle")).toBe("/chapelle/marketing");
  });

  it("tolerates missing or extra slashes", () => {
    expect(promotionPictureDirectory("chapelle/")).toBe("/chapelle/marketing");
    expect(promotionPictureDirectory(" /chapelle// ")).toBe(
      "/chapelle/marketing",
    );
  });
});

describe("detectPromotionPictureExtension", () => {
  it.each([
    [JPEG, "jpg"],
    [PNG, "png"],
    [WEBP, "webp"],
  ])("reads the format from the first bytes", (data, extension) => {
    expect(detectPromotionPictureExtension(data)).toBe(extension);
  });

  it.each([
    SVG,
    Buffer.from("GIF89a"),
    Buffer.from("RIFF0000WAVE"),
    Buffer.alloc(0),
  ])("rejects anything else", (data) => {
    expect(detectPromotionPictureExtension(data)).toBeNull();
  });
});

describe("parsePromotionPicturePart", () => {
  it("returns the file with the format read from its bytes", () => {
    expect(
      parsePromotionPicturePart([
        filePart(PNG, { filename: "affiche.jpg", type: "image/jpeg" }),
      ]),
    ).toEqual({ data: PNG, extension: "png", contentType: "image/png" });
  });

  it("ignores other form fields", () => {
    expect(
      parsePromotionPicturePart([
        { name: "note", data: Buffer.from("x") } as MultiPartData,
        filePart(WEBP),
      ]).extension,
    ).toBe("webp");
  });

  it("requires a file", () => {
    expectReason(() => {
      return parsePromotionPicturePart(undefined);
    }, API_ERROR_REASON.website.no_files_provided);
    expectReason(() => {
      return parsePromotionPicturePart([
        { name: "file", data: JPEG } as MultiPartData,
      ]);
    }, API_ERROR_REASON.website.no_files_provided);
  });

  it("accepts a single file only", () => {
    expectReason(() => {
      return parsePromotionPicturePart([filePart(JPEG), filePart(PNG)]);
    }, API_ERROR_REASON.website.invalid_picture);
  });

  it("rejects a file that is not a JPEG, PNG or WebP, whatever its name", () => {
    expectReason(() => {
      return parsePromotionPicturePart([
        filePart(SVG, { filename: "affiche.png", type: "image/png" }),
      ]);
    }, API_ERROR_REASON.website.invalid_picture);
  });

  it("rejects a file over the size limit", () => {
    const tooLarge = Buffer.concat([
      JPEG,
      Buffer.alloc(PROMOTION_PICTURE_MAX_BYTES),
    ]);

    expectReason(() => {
      return parsePromotionPicturePart([filePart(tooLarge)]);
    }, API_ERROR_REASON.website.picture_too_large);
  });
});

describe("assertPromotionPictureRequestSize", () => {
  it("lets through a request within the limit or without a length", () => {
    expect(() => {
      assertPromotionPictureRequestSize(String(PROMOTION_PICTURE_MAX_BYTES));
      assertPromotionPictureRequestSize(undefined);
    }).not.toThrow();
  });

  it("rejects a request announcing more than the limit", () => {
    expectReason(() => {
      assertPromotionPictureRequestSize(
        String(PROMOTION_PICTURE_MAX_BYTES * 2),
      );
    }, API_ERROR_REASON.website.picture_too_large);
  });
});
