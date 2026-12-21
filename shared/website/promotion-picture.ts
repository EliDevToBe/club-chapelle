/**
 * The featured event's uploaded picture. There is only ever one: each upload
 * replaces it at the same Sirv path, `<site folder>/marketing/promotion_picture.<ext>`,
 * where the site folder is `SIRV_DIRECTORY` (`/test` locally, `/chapelle` in
 * production), the folder that also holds the carousel gallery.
 */
export const PROMOTION_PICTURE_FOLDER = "marketing";

/** `/chapelle` → `/chapelle/marketing`; tolerates missing or extra slashes. */
export const promotionPictureDirectory = (siteDirectory: string): string => {
  const site = siteDirectory.trim().replace(/^\/+|\/+$/g, "");

  return site === ""
    ? `/${PROMOTION_PICTURE_FOLDER}`
    : `/${site}/${PROMOTION_PICTURE_FOLDER}`;
};

/** Admin only: POST the picture as multipart form data. */
export const PROMOTION_PICTURE_UPLOAD_ENDPOINT =
  "/api/admin/website-config/featured-event/picture";

export const PROMOTION_PICTURE_BASENAME = "promotion_picture";

/**
 * 4 MiB: the picture goes through the site's server, and Vercel refuses request
 * bodies over 4.5 MB.
 */
export const PROMOTION_PICTURE_MAX_BYTES = 4 * 1024 * 1024;

/** Multipart field the picture is sent in. */
export const PROMOTION_PICTURE_FIELD = "file";

export const PROMOTION_PICTURE_FORMATS = [
  { extension: "jpg", contentType: "image/jpeg" },
  { extension: "png", contentType: "image/png" },
  { extension: "webp", contentType: "image/webp" },
] as const;

export type PromotionPictureExtension =
  (typeof PROMOTION_PICTURE_FORMATS)[number]["extension"];

/** For the file input's `accept` attribute. */
export const PROMOTION_PICTURE_ACCEPT = PROMOTION_PICTURE_FORMATS.map(
  (format) => {
    return format.contentType;
  },
).join(",");

export const isAcceptedPromotionPictureType = (
  contentType: string,
): boolean => {
  return PROMOTION_PICTURE_FORMATS.some((format) => {
    return format.contentType === contentType;
  });
};

export type PromotionPictureUploadResponse = {
  /** CDN URL with a version parameter, so browsers fetch the new file. */
  url: string;
};
