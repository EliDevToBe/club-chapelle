import type { WebsiteGallerySource } from "~~/application/ports/website-gallery-source.port";
import {
  PROMOTION_PICTURE_BASENAME,
  PROMOTION_PICTURE_DIRECTORY,
  type PromotionPictureExtension,
  type PromotionPictureUploadResponse,
} from "~~/shared/website/promotion-picture";

export type PromotionPictureInput = {
  data: Buffer;
  extension: PromotionPictureExtension;
  contentType: string;
};

export class PromotionPictureUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "PromotionPictureUploadError";
  }
}

const promotionPicturePath = (extension: string): string => {
  return `${PROMOTION_PICTURE_DIRECTORY}/${PROMOTION_PICTURE_BASENAME}.${extension}`;
};

const isPromotionPicturePath = (path: string): boolean => {
  const fileName = path.split("/").at(-1) ?? "";
  const directory = path.slice(0, path.length - fileName.length - 1);

  return (
    directory === PROMOTION_PICTURE_DIRECTORY &&
    fileName.replace(/\.[^.]+$/, "") === PROMOTION_PICTURE_BASENAME
  );
};

/** Path of a CDN URL, without host or query; empty when it is not a URL. */
const urlPath = (url: string): string => {
  try {
    return new URL(url).pathname;
  } catch {
    return "";
  }
};

/**
 * Replaces the featured event's picture: uploads it as
 * `/marketing/promotion_picture.<ext>`, then deletes copies left in another
 * format. The copy the saved event still shows is kept: the new picture is
 * only saved with the event afterwards, and that save may fail or be
 * cancelled. It goes at the next upload, once the event no longer uses it.
 */
export class UploadPromotionPicture {
  constructor(
    private readonly source: WebsiteGallerySource,
    private readonly now: () => Date = () => {
      return new Date();
    },
  ) {}

  public upload = async (
    picture: PromotionPictureInput,
    /** The picture URL of the event as saved now. */
    liveImageUrl: string,
  ): Promise<PromotionPictureUploadResponse> => {
    const [result] = await this.source.uploadImages(
      PROMOTION_PICTURE_DIRECTORY,
      [
        {
          filename: `${PROMOTION_PICTURE_BASENAME}.${picture.extension}`,
          data: picture.data,
          contentType: picture.contentType,
        },
      ],
    );

    if (!result?.success || !result.image) {
      throw new PromotionPictureUploadError(
        result?.error ?? "Promotion picture upload failed",
      );
    }

    await this.removeOtherFormats(picture.extension, urlPath(liveImageUrl));

    return { url: this.withVersion(result.image.url) };
  };

  /** Best effort: the new picture is already in place if this fails. */
  private removeOtherFormats = async (
    keptExtension: PromotionPictureExtension,
    livePath: string,
  ): Promise<void> => {
    const keptPath = promotionPicturePath(keptExtension);

    try {
      const images = await this.source.listImagesInDirectory(
        PROMOTION_PICTURE_DIRECTORY,
      );
      const stalePaths = images
        .map((image) => {
          return image.path;
        })
        .filter((path) => {
          return (
            path !== keptPath &&
            path !== livePath &&
            isPromotionPicturePath(path)
          );
        });

      if (stalePaths.length === 0) {
        return;
      }

      const results = await this.source.deleteImages(
        PROMOTION_PICTURE_DIRECTORY,
        stalePaths,
      );

      for (const deletion of results) {
        if (!deletion.success) {
          console.warn(
            "[UploadPromotionPicture] Could not delete",
            deletion.path,
            deletion.error,
          );
        }
      }
    } catch (error) {
      console.warn(
        "[UploadPromotionPicture] Could not clean up other formats",
        error,
      );
    }
  };

  /** The file keeps its URL, so a version parameter makes browsers fetch the new one. */
  private withVersion = (url: string): string => {
    const versioned = new URL(url);
    versioned.searchParams.set("v", String(this.now().getTime()));

    return versioned.toString();
  };
}
