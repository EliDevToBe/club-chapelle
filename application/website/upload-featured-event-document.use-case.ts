import type { WebsiteFileStore } from "~~/application/ports/website-file-store.port";
import {
  FEATURED_EVENT_DOCUMENT_BASENAME,
  type FeaturedEventDocumentExtension,
  type FeaturedEventDocumentUploadResponse,
} from "~~/shared/website/featured-event-document";

export type FeaturedEventDocumentInput = {
  data: Buffer;
  extension: FeaturedEventDocumentExtension;
  contentType: string;
};

export class FeaturedEventDocumentUploadError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FeaturedEventDocumentUploadError";
  }
}

const documentPath = (directory: string, extension: string): string => {
  return `${directory}/${FEATURED_EVENT_DOCUMENT_BASENAME}.${extension}`;
};

const isDocumentPath = (directory: string, path: string): boolean => {
  const fileName = path.split("/").at(-1) ?? "";
  const pathDirectory = path.slice(0, path.length - fileName.length - 1);

  return (
    pathDirectory === directory &&
    fileName.replace(/\.[^.]+$/, "") === FEATURED_EVENT_DOCUMENT_BASENAME
  );
};

/** Path of a URL, without host or query; empty when it is not an absolute URL. */
const urlPath = (url: string): string => {
  try {
    return new URL(url).pathname;
  } catch {
    return "";
  }
};

/**
 * Replaces the file the featured event's button points to: uploads it as
 * `<directory>/featured_event_document.<ext>`, then deletes copies left in
 * another format. The copy the saved button still links to is kept: the new
 * link is only saved with the event afterwards, and that save may fail or be
 * cancelled. It goes at the next upload, once the button no longer uses it.
 */
export class UploadFeaturedEventDocument {
  constructor(
    private readonly store: WebsiteFileStore,
    /** Where the file lives, e.g. `/chapelle/document`. */
    private readonly directory: string,
    private readonly now: () => Date = () => {
      return new Date();
    },
  ) {}

  public upload = async (
    document: FeaturedEventDocumentInput,
    /** The button link of the event as saved now. */
    liveCtaUrl: string,
  ): Promise<FeaturedEventDocumentUploadResponse> => {
    let url: string;

    try {
      url = await this.store.uploadFile(this.directory, {
        filename: `${FEATURED_EVENT_DOCUMENT_BASENAME}.${document.extension}`,
        data: document.data,
        contentType: document.contentType,
      });
    } catch (error) {
      throw new FeaturedEventDocumentUploadError(
        error instanceof Error ? error.message : "Document upload failed",
      );
    }

    await this.removeOtherFormats(document.extension, urlPath(liveCtaUrl));

    return { url: this.withVersion(url) };
  };

  /** Best effort: the new file is already in place if this fails. */
  private removeOtherFormats = async (
    keptExtension: FeaturedEventDocumentExtension,
    livePath: string,
  ): Promise<void> => {
    const keptPath = documentPath(this.directory, keptExtension);

    try {
      const stalePaths = (
        await this.store.listFilePaths(this.directory)
      ).filter((path) => {
        return (
          path !== keptPath &&
          path !== livePath &&
          isDocumentPath(this.directory, path)
        );
      });

      if (stalePaths.length === 0) {
        return;
      }

      const results = await this.store.deleteFiles(this.directory, stalePaths);

      for (const deletion of results) {
        if (!deletion.success) {
          console.warn(
            "[UploadFeaturedEventDocument] Could not delete",
            deletion.path,
            deletion.error,
          );
        }
      }
    } catch (error) {
      console.warn(
        "[UploadFeaturedEventDocument] Could not clean up other formats",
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
