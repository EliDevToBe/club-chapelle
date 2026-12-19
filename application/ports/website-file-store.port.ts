import type { WebsiteGalleryUploadInput } from "~~/application/ports/website-gallery-source.port";
import type { WebsiteGalleryDeleteItemResultDto } from "~~/shared/website/website-config.dto";

/**
 * Any file on the site's storage, not only gallery pictures: the gallery source
 * lists and reads back images only, which would miss a PDF.
 */
export interface WebsiteFileStore {
  /** Stores the file in `directory` and returns its public URL. Throws on failure. */
  uploadFile: (
    directory: string,
    file: WebsiteGalleryUploadInput,
  ) => Promise<string>;
  /** Full paths of the files in `directory`, whatever their type. */
  listFilePaths: (directory: string) => Promise<string[]>;
  deleteFiles: (
    directory: string,
    paths: string[],
  ) => Promise<WebsiteGalleryDeleteItemResultDto[]>;
}
