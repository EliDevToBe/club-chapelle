import type { MultiPartData } from "h3";
import { ApiError } from "~~/server/utils/api-error";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import {
  PROMOTION_PICTURE_FIELD,
  PROMOTION_PICTURE_FORMATS,
  PROMOTION_PICTURE_MAX_BYTES,
  type PromotionPictureExtension,
} from "~~/shared/website/promotion-picture";

export type PromotionPictureFile = {
  data: Buffer;
  extension: PromotionPictureExtension;
  contentType: string;
};

const startsWithBytes = (
  data: Buffer,
  bytes: number[],
  offset = 0,
): boolean => {
  return bytes.every((byte, index) => {
    return data[offset + index] === byte;
  });
};

const asciiBytes = (text: string): number[] => {
  return [...text].map((character) => {
    return character.charCodeAt(0);
  });
};

/**
 * Reads the format from the file's first bytes, never from its name or the
 * browser's content type, which the sender controls.
 */
export const detectPromotionPictureExtension = (
  data: Buffer,
): PromotionPictureExtension | null => {
  if (startsWithBytes(data, [0xff, 0xd8, 0xff])) {
    return "jpg";
  }

  if (startsWithBytes(data, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return "png";
  }

  if (
    startsWithBytes(data, asciiBytes("RIFF")) &&
    startsWithBytes(data, asciiBytes("WEBP"), 8)
  ) {
    return "webp";
  }

  return null;
};

/** Rejects a request announcing more than the size limit before reading it. */
export const assertPromotionPictureRequestSize = (
  contentLength: string | undefined,
): void => {
  const length = Number(contentLength);

  // Leaves room for the multipart boundaries and headers around the file.
  if (
    Number.isFinite(length) &&
    length > PROMOTION_PICTURE_MAX_BYTES + 64_000
  ) {
    throw ApiError(API_ERROR_REASON.website.picture_too_large);
  }
};

export const parsePromotionPicturePart = (
  parts: MultiPartData[] | undefined,
): PromotionPictureFile => {
  const files = (parts ?? []).filter((part) => {
    return part.name === PROMOTION_PICTURE_FIELD && part.filename !== undefined;
  });

  if (files.length === 0) {
    throw ApiError(API_ERROR_REASON.website.no_files_provided);
  }

  const [file] = files;

  if (files.length > 1 || !file) {
    throw ApiError(API_ERROR_REASON.website.invalid_picture);
  }

  if (file.data.byteLength > PROMOTION_PICTURE_MAX_BYTES) {
    throw ApiError(API_ERROR_REASON.website.picture_too_large);
  }

  const extension = detectPromotionPictureExtension(file.data);
  const format = PROMOTION_PICTURE_FORMATS.find((candidate) => {
    return candidate.extension === extension;
  });

  if (!format) {
    throw ApiError(API_ERROR_REASON.website.invalid_picture);
  }

  return {
    data: file.data,
    extension: format.extension,
    contentType: format.contentType,
  };
};
