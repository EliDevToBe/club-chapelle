import type { MultiPartData } from "h3";
import { describe, expect, it } from "vitest";
import {
  assertFeaturedEventDocumentRequestSize,
  detectFeaturedEventDocumentExtension,
  parseFeaturedEventDocumentPart,
} from "~~/server/utils/featured-event-document";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import {
  FEATURED_EVENT_DOCUMENT_MAX_BYTES,
  featuredEventDocumentDirectory,
  isAcceptedFeaturedEventDocumentType,
} from "~~/shared/website/featured-event-document";

const PDF = Buffer.from("%PDF-1.7\n%âãÏÓ\n");
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const WEBP = Buffer.concat([
  Buffer.from("RIFF"),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from("WEBPVP8 "),
]);
const HTML = Buffer.from("<html><script>alert(1)</script></html>");
const SVG = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
const DOCX = Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);

const filePart = (data: Buffer, overrides: Partial<MultiPartData> = {}) => {
  return {
    name: "file",
    filename: "flyer.pdf",
    type: "application/pdf",
    data,
    ...overrides,
  } as MultiPartData;
};

const expectReason = (run: () => unknown, reason: string): void => {
  expect(run).toThrow(
    expect.objectContaining({ data: expect.objectContaining({ reason }) }),
  );
};

describe("featuredEventDocumentDirectory", () => {
  it.each([
    ["/chapelle", "/chapelle/document"],
    ["test", "/test/document"],
    ["/test/", "/test/document"],
    ["", "/document"],
  ])("puts document/ under the site folder %j", (site, expected) => {
    expect(featuredEventDocumentDirectory(site)).toBe(expected);
  });
});

describe("isAcceptedFeaturedEventDocumentType", () => {
  it.each([
    ["application/pdf", true],
    ["image/jpeg", true],
    ["image/png", true],
    ["image/webp", true],
    ["image/svg+xml", false],
    ["text/html", false],
    [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      false,
    ],
  ])("%s → %s", (contentType, expected) => {
    expect(isAcceptedFeaturedEventDocumentType(contentType)).toBe(expected);
  });
});

describe("detectFeaturedEventDocumentExtension", () => {
  it.each([
    [PDF, "pdf"],
    [JPEG, "jpg"],
    [PNG, "png"],
    [WEBP, "webp"],
    [HTML, null],
    [SVG, null],
    [DOCX, null],
    [Buffer.from(""), null],
  ])("reads the format from the bytes (%#)", (data, expected) => {
    expect(detectFeaturedEventDocumentExtension(data)).toBe(expected);
  });
});

describe("assertFeaturedEventDocumentRequestSize", () => {
  it("lets a request within the limit through", () => {
    expect(() => {
      assertFeaturedEventDocumentRequestSize(
        String(FEATURED_EVENT_DOCUMENT_MAX_BYTES),
      );
    }).not.toThrow();
  });

  it("lets a request without a length through, for the parser to check", () => {
    expect(() => {
      assertFeaturedEventDocumentRequestSize(undefined);
    }).not.toThrow();
  });

  it("refuses a request announcing more than the limit", () => {
    expectReason(() => {
      assertFeaturedEventDocumentRequestSize(
        String(FEATURED_EVENT_DOCUMENT_MAX_BYTES + 1_000_000),
      );
    }, API_ERROR_REASON.website.document_too_large);
  });
});

describe("parseFeaturedEventDocumentPart", () => {
  it("accepts a PDF, whatever its name says", () => {
    expect(
      parseFeaturedEventDocumentPart([
        filePart(PDF, { filename: "flyer.png", type: "image/png" }),
      ]),
    ).toEqual({ data: PDF, extension: "pdf", contentType: "application/pdf" });
  });

  it("accepts a picture", () => {
    expect(
      parseFeaturedEventDocumentPart([
        filePart(PNG, { filename: "affiche.png", type: "image/png" }),
      ]),
    ).toEqual({ data: PNG, extension: "png", contentType: "image/png" });
  });

  it("refuses a request without a file", () => {
    expectReason(() => {
      parseFeaturedEventDocumentPart([]);
    }, API_ERROR_REASON.website.no_files_provided);
  });

  it("refuses more than one file", () => {
    expectReason(() => {
      parseFeaturedEventDocumentPart([filePart(PDF), filePart(PDF)]);
    }, API_ERROR_REASON.website.invalid_document);
  });

  it.each([
    [HTML],
    [SVG],
    [DOCX],
  ])("refuses a format outside the list (%#)", (data) => {
    expectReason(() => {
      parseFeaturedEventDocumentPart([filePart(data)]);
    }, API_ERROR_REASON.website.invalid_document);
  });

  it("refuses a file over 4 MiB", () => {
    const oversized = Buffer.concat([
      PDF,
      Buffer.alloc(FEATURED_EVENT_DOCUMENT_MAX_BYTES),
    ]);

    expectReason(() => {
      parseFeaturedEventDocumentPart([filePart(oversized)]);
    }, API_ERROR_REASON.website.document_too_large);
  });
});
