import type { WebsiteGallerySource } from "~~/application/ports/website-gallery-source.port";
import {
  PROMOTION_PICTURE_BASENAME,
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

const promotionPicturePath = (directory: string, extension: string): string => {
  return `${directory}/${PROMOTION_PICTURE_BASENAME}.${extension}`;
};

const isPromotionPicturePath = (directory: string, path: string): boolean => {
  const fileName = path.split("/").at(-1) ?? "";
  const pathDirectory = path.slice(0, path.length - fileName.length - 1);

  return (
    pathDirectory === directory &&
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
 * `<directory>/promotion_picture.<ext>`, then deletes copies left in another
 * format. The copy the saved event still shows is kept: the new picture is
 * only saved with the event afterwards, and that save may fail or be
 * cancelled. It goes at the next upload, once the event no longer uses it.
 */
export class UploadPromotionPicture {
  constructor(
    private readonly source: WebsiteGallerySource,
    /** Where the picture lives, e.g. `/chapelle/marketing`. */
    private readonly directory: string,
    private readonly now: () => Date = () => {
      return new Date();
    },
  ) {}

  public upload = async (
    picture: PromotionPictureInput,
    /** The picture URL of the event as saved now. */
    liveImageUrl: string,
  ): Promise<PromotionPictureUploadResponse> => {
    const [result] = await this.source.uploadImages(this.directory, [
      {
        filename: `${PROMOTION_PICTURE_BASENAME}.${picture.extension}`,
        data: picture.data,
        contentType: picture.contentType,
      },
    ]);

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
    const keptPath = promotionPicturePath(this.directory, keptExtension);

    try {
      const images = await this.source.listImagesInDirectory(this.directory);
      const stalePaths = images
        .map((image) => {
          return image.path;
        })
        .filter((path) => {
          return (
            path !== keptPath &&
            path !== livePath &&
            isPromotionPicturePath(this.directory, path)
          );
        });

      if (stalePaths.length === 0) {
        return;
      }

      const results = await this.source.deleteImages(
        this.directory,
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
