import type { MultiPartData } from "h3";
import type { WebsiteGalleryUploadInput } from "~~/application/ports/website-gallery-source.port";
import type { DeleteGalleryImagesBody } from "~~/application/website/delete-website-gallery-images.use-case";
import { ApiError } from "~~/server/utils/api-error";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import { asTrimmedString } from "~~/shared/utils/base-string.helper";
import { GALLERY_PICTURE_MAX_BYTES } from "~~/shared/website/gallery-upload";

type RenameGalleryImageBody = {
  path?: unknown;
  newName?: unknown;
};

/** Rejects a request announcing more than the size limit before reading it. */
export const assertGalleryUploadRequestSize = (
  contentLength: string | undefined,
): void => {
  const length = Number(contentLength);

  // Leaves room for the multipart boundaries and headers around the files.
  if (Number.isFinite(length) && length > GALLERY_PICTURE_MAX_BYTES + 64_000) {
    throw ApiError(API_ERROR_REASON.website.picture_too_large);
  }
};

export const parseGalleryUploadParts = (
  parts: MultiPartData[] | undefined,
): WebsiteGalleryUploadInput[] => {
  if (!parts || parts.length === 0) {
    throw ApiError(API_ERROR_REASON.website.no_files_provided);
  }

  const files: WebsiteGalleryUploadInput[] = [];

  for (const part of parts) {
    if (part.name === "files") {
      files.push({
        filename: part.filename ?? "image",
        data: part.data,
        contentType: part.type,
      });
    }
  }

  if (files.length === 0) {
    throw ApiError(API_ERROR_REASON.website.no_valid_files);
  }

  const totalBytes = files.reduce((total, file) => {
    return total + file.data.byteLength;
  }, 0);

  if (totalBytes > GALLERY_PICTURE_MAX_BYTES) {
    throw ApiError(API_ERROR_REASON.website.picture_too_large);
  }

  return files;
};

export const parseRenameGalleryImageBody = (
  body: RenameGalleryImageBody | null | undefined,
): { path: string; newName: string } => {
  const path = asTrimmedString(body?.path);
  const newName = asTrimmedString(body?.newName);

  if (path.length === 0 || newName.length === 0) {
    throw ApiError(API_ERROR_REASON.common.invalid_request);
  }

  return { path, newName };
};

export const parseDeleteGalleryImagesBody = (
  body: DeleteGalleryImagesBody | null | undefined,
): { filenames: string[] } => {
  const rawFilenames = Array.isArray(body?.filenames) ? body.filenames : null;

  if (!rawFilenames) {
    throw ApiError(API_ERROR_REASON.common.invalid_request);
  }

  const filenames = [...new Set(rawFilenames)]
    .map((entry) => {
      return asTrimmedString(entry);
    })
    .filter((entry) => {
      return entry.length > 0;
    });

  if (filenames.length === 0) {
    throw ApiError(API_ERROR_REASON.common.invalid_request);
  }

  return { filenames };
};
