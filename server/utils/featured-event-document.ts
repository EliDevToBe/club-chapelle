import type { MultiPartData } from "h3";
import { ApiError } from "~~/server/utils/api-error";
import { detectPromotionPictureExtension } from "~~/server/utils/promotion-picture";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import {
  FEATURED_EVENT_DOCUMENT_FIELD,
  FEATURED_EVENT_DOCUMENT_FORMATS,
  FEATURED_EVENT_DOCUMENT_MAX_BYTES,
  type FeaturedEventDocumentExtension,
} from "~~/shared/website/featured-event-document";

export type FeaturedEventDocumentFile = {
  data: Buffer;
  extension: FeaturedEventDocumentExtension;
  contentType: string;
};

const PDF_SIGNATURE = Buffer.from("%PDF-");

/**
 * Reads the format from the file's first bytes, never from its name or the
 * browser's content type, which the sender controls.
 */
export const detectFeaturedEventDocumentExtension = (
  data: Buffer,
): FeaturedEventDocumentExtension | null => {
  if (data.subarray(0, PDF_SIGNATURE.length).equals(PDF_SIGNATURE)) {
    return "pdf";
  }

  return detectPromotionPictureExtension(data);
};

/** Rejects a request announcing more than the size limit before reading it. */
export const assertFeaturedEventDocumentRequestSize = (
  contentLength: string | undefined,
): void => {
  const length = Number(contentLength);

  // Leaves room for the multipart boundaries and headers around the file.
  if (
    Number.isFinite(length) &&
    length > FEATURED_EVENT_DOCUMENT_MAX_BYTES + 64_000
  ) {
    throw ApiError(API_ERROR_REASON.website.document_too_large);
  }
};

export const parseFeaturedEventDocumentPart = (
  parts: MultiPartData[] | undefined,
): FeaturedEventDocumentFile => {
  const files = (parts ?? []).filter((part) => {
    return (
      part.name === FEATURED_EVENT_DOCUMENT_FIELD && part.filename !== undefined
    );
  });

  if (files.length === 0) {
    throw ApiError(API_ERROR_REASON.website.no_files_provided);
  }

  const [file] = files;

  if (files.length > 1 || !file) {
    throw ApiError(API_ERROR_REASON.website.invalid_document);
  }

  if (file.data.byteLength > FEATURED_EVENT_DOCUMENT_MAX_BYTES) {
    throw ApiError(API_ERROR_REASON.website.document_too_large);
  }

  const extension = detectFeaturedEventDocumentExtension(file.data);
  const format = FEATURED_EVENT_DOCUMENT_FORMATS.find((candidate) => {
    return candidate.extension === extension;
  });

  if (!format) {
    throw ApiError(API_ERROR_REASON.website.invalid_document);
  }

  return {
    data: file.data,
    extension: format.extension,
    contentType: format.contentType,
  };
};
