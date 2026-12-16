import { beforeEach, describe, expect, it, vi } from "vitest";
import type { WebsiteGallerySource } from "~~/application/ports/website-gallery-source.port";
import {
  PromotionPictureUploadError,
  UploadPromotionPicture,
} from "~~/application/website/upload-promotion-picture.use-case";
import type { WebsiteGalleryImageDto } from "~~/shared/website/website-config.dto";

const image = (path: string): WebsiteGalleryImageDto => {
  return {
    path,
    label: "Promotion picture",
    url: `https://cdn.example.com${path}`,
    preview_url: `https://cdn.example.com${path}?w=240&h=160`,
    width: 1200,
    height: 800,
    mtime: null,
    mimetype: "image/png",
    size: 100,
  };
};

const NOW = new Date("2026-12-16T10:00:00.000Z");

describe("UploadPromotionPicture", () => {
  let source: WebsiteGallerySource;

  beforeEach(() => {
    source = {
      listImagesInDirectory: vi.fn().mockResolvedValue([]),
      getStorageInfo: vi.fn(),
      uploadImages: vi.fn().mockResolvedValue([
        {
          filename: "promotion_picture.png",
          success: true,
          image: image("/chapelle/marketing/promotion_picture.png"),
        },
      ]),
      renameImage: vi.fn(),
      deleteImages: vi.fn().mockResolvedValue([]),
    };
  });

  const upload = (liveImageUrl = "") => {
    return new UploadPromotionPicture(source, "/chapelle/marketing", () => {
      return NOW;
    }).upload(
      {
        data: Buffer.from([1]),
        extension: "png",
        contentType: "image/png",
      },
      liveImageUrl,
    );
  };

  it("uploads the picture as <directory>/promotion_picture.<ext>", async () => {
    await upload();

    expect(source.uploadImages).toHaveBeenCalledWith("/chapelle/marketing", [
      {
        filename: "promotion_picture.png",
        data: Buffer.from([1]),
        contentType: "image/png",
      },
    ]);
  });

  it("returns the CDN URL with a version parameter", async () => {
    await expect(upload()).resolves.toEqual({
      url: `https://cdn.example.com/chapelle/marketing/promotion_picture.png?v=${NOW.getTime()}`,
    });
  });

  it("deletes the promotion picture left in another format only", async () => {
    source.listImagesInDirectory = vi
      .fn()
      .mockResolvedValue([
        image("/chapelle/marketing/promotion_picture.png"),
        image("/chapelle/marketing/promotion_picture.jpg"),
        image("/chapelle/marketing/promotion_picture_old.jpg"),
        image("/chapelle/marketing/flyer.webp"),
      ]);

    await upload();

    expect(source.deleteImages).toHaveBeenCalledWith("/chapelle/marketing", [
      "/chapelle/marketing/promotion_picture.jpg",
    ]);
  });

  it("keeps the copy the saved event still shows, until the next upload", async () => {
    source.listImagesInDirectory = vi
      .fn()
      .mockResolvedValue([
        image("/chapelle/marketing/promotion_picture.png"),
        image("/chapelle/marketing/promotion_picture.jpg"),
        image("/chapelle/marketing/promotion_picture.webp"),
      ]);

    await upload(
      "https://cdn.example.com/chapelle/marketing/promotion_picture.jpg?v=1700000000000",
    );

    expect(source.deleteImages).toHaveBeenCalledWith("/chapelle/marketing", [
      "/chapelle/marketing/promotion_picture.webp",
    ]);
  });

  it("deletes nothing when the only other format is the saved one", async () => {
    source.listImagesInDirectory = vi
      .fn()
      .mockResolvedValue([
        image("/chapelle/marketing/promotion_picture.png"),
        image("/chapelle/marketing/promotion_picture.jpg"),
      ]);

    await upload(
      "https://cdn.example.com/chapelle/marketing/promotion_picture.jpg",
    );

    expect(source.deleteImages).not.toHaveBeenCalled();
  });

  it("deletes nothing when no other format exists", async () => {
    source.listImagesInDirectory = vi
      .fn()
      .mockResolvedValue([image("/chapelle/marketing/promotion_picture.png")]);

    await upload();

    expect(source.deleteImages).not.toHaveBeenCalled();
  });

  it("still succeeds when the clean-up fails", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    source.listImagesInDirectory = vi
      .fn()
      .mockRejectedValue(new Error("Sirv down"));

    await expect(upload()).resolves.toHaveProperty("url");
  });

  it("throws when Sirv refuses the upload", async () => {
    source.uploadImages = vi.fn().mockResolvedValue([
      {
        filename: "promotion_picture.png",
        success: false,
        image: null,
        error: "Quota exceeded",
      },
    ]);

    await expect(upload()).rejects.toBeInstanceOf(PromotionPictureUploadError);
    expect(source.listImagesInDirectory).not.toHaveBeenCalled();
  });
});
