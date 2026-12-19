import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WebsiteFileStore } from "~~/application/ports/website-file-store.port";
import {
  FeaturedEventDocumentUploadError,
  UploadFeaturedEventDocument,
} from "~~/application/website/upload-featured-event-document.use-case";

const NOW = new Date("2026-12-19T10:00:00.000Z");
const DIRECTORY = "/chapelle/document";

describe("UploadFeaturedEventDocument", () => {
  let store: WebsiteFileStore;

  beforeEach(() => {
    store = {
      uploadFile: vi
        .fn()
        .mockResolvedValue(
          "https://cdn.example.com/chapelle/document/featured_event_document.pdf",
        ),
      listFilePaths: vi.fn().mockResolvedValue([]),
      deleteFiles: vi.fn().mockResolvedValue([]),
    };
  });

  const upload = (liveCtaUrl = "") => {
    return new UploadFeaturedEventDocument(store, DIRECTORY, () => {
      return NOW;
    }).upload(
      {
        data: Buffer.from("%PDF-"),
        extension: "pdf",
        contentType: "application/pdf",
      },
      liveCtaUrl,
    );
  };

  it("uploads the file as <directory>/featured_event_document.<ext>", async () => {
    await upload();

    expect(store.uploadFile).toHaveBeenCalledWith(DIRECTORY, {
      filename: "featured_event_document.pdf",
      data: Buffer.from("%PDF-"),
      contentType: "application/pdf",
    });
  });

  it("returns the CDN URL with a version parameter", async () => {
    await expect(upload()).resolves.toEqual({
      url: `https://cdn.example.com/chapelle/document/featured_event_document.pdf?v=${NOW.getTime()}`,
    });
  });

  it("deletes the document left in another format only", async () => {
    store.listFilePaths = vi
      .fn()
      .mockResolvedValue([
        `${DIRECTORY}/featured_event_document.pdf`,
        `${DIRECTORY}/featured_event_document.png`,
        `${DIRECTORY}/reglement.pdf`,
        "/chapelle/featured_event_document.jpg",
      ]);

    await upload();

    expect(store.deleteFiles).toHaveBeenCalledWith(DIRECTORY, [
      `${DIRECTORY}/featured_event_document.png`,
    ]);
  });

  it("keeps the file the saved button still links to", async () => {
    store.listFilePaths = vi
      .fn()
      .mockResolvedValue([
        `${DIRECTORY}/featured_event_document.pdf`,
        `${DIRECTORY}/featured_event_document.png`,
        `${DIRECTORY}/featured_event_document.webp`,
      ]);

    await upload(
      `https://cdn.example.com${DIRECTORY}/featured_event_document.png?v=1700000000000`,
    );

    expect(store.deleteFiles).toHaveBeenCalledWith(DIRECTORY, [
      `${DIRECTORY}/featured_event_document.webp`,
    ]);
  });

  it("deletes nothing when no other format is left", async () => {
    store.listFilePaths = vi
      .fn()
      .mockResolvedValue([`${DIRECTORY}/featured_event_document.pdf`]);

    await upload("/inscriptions");

    expect(store.deleteFiles).not.toHaveBeenCalled();
  });

  it("still returns the URL when the clean-up fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    store.listFilePaths = vi.fn().mockRejectedValue(new Error("Sirv down"));

    await expect(upload()).resolves.toEqual({
      url: expect.stringContaining("featured_event_document.pdf?v="),
    });
  });

  it("reports a refused upload as a FeaturedEventDocumentUploadError", async () => {
    store.uploadFile = vi.fn().mockRejectedValue(new Error("Quota exceeded"));

    await expect(upload()).rejects.toBeInstanceOf(
      FeaturedEventDocumentUploadError,
    );
    expect(store.listFilePaths).not.toHaveBeenCalled();
  });
});
