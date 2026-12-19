/**
 * The file the featured event's button can point to (a PDF flyer, a picture).
 * There is only ever one: each upload replaces it at the same Sirv path,
 * `<site folder>/document/featured_event_document.<ext>`, where the site folder
 * is `SIRV_DIRECTORY` (`/test` locally, `/chapelle` in production).
 */
export const FEATURED_EVENT_DOCUMENT_FOLDER = "document";

/** `/chapelle` → `/chapelle/document`; tolerates missing or extra slashes. */
export const featuredEventDocumentDirectory = (
  siteDirectory: string,
): string => {
  const site = siteDirectory.trim().replace(/^\/+|\/+$/g, "");

  return site === ""
    ? `/${FEATURED_EVENT_DOCUMENT_FOLDER}`
    : `/${site}/${FEATURED_EVENT_DOCUMENT_FOLDER}`;
};

/** Admin only: POST the file as multipart form data. */
export const FEATURED_EVENT_DOCUMENT_UPLOAD_ENDPOINT =
  "/api/admin/website-config/featured-event/document";

export const FEATURED_EVENT_DOCUMENT_BASENAME = "featured_event_document";

/**
 * 4 MiB: the file goes through the site's server, and Vercel refuses request
 * bodies over 4.5 MB.
 */
export const FEATURED_EVENT_DOCUMENT_MAX_BYTES = 4 * 1024 * 1024;

/** Multipart field the file is sent in. */
export const FEATURED_EVENT_DOCUMENT_FIELD = "file";

/** A closed list: Sirv serves these as they are, and nothing else is hosted. */
export const FEATURED_EVENT_DOCUMENT_FORMATS = [
  { extension: "pdf", contentType: "application/pdf" },
  { extension: "jpg", contentType: "image/jpeg" },
  { extension: "png", contentType: "image/png" },
  { extension: "webp", contentType: "image/webp" },
] as const;

export type FeaturedEventDocumentExtension =
  (typeof FEATURED_EVENT_DOCUMENT_FORMATS)[number]["extension"];

/** For the file input's `accept` attribute. */
export const FEATURED_EVENT_DOCUMENT_ACCEPT =
  FEATURED_EVENT_DOCUMENT_FORMATS.map((format) => {
    return format.contentType;
  }).join(",");

export const isAcceptedFeaturedEventDocumentType = (
  contentType: string,
): boolean => {
  return FEATURED_EVENT_DOCUMENT_FORMATS.some((format) => {
    return format.contentType === contentType;
  });
};

export type FeaturedEventDocumentUploadResponse = {
  /** CDN URL with a version parameter, so browsers fetch the new file. */
  url: string;
};
