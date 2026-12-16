import {
  defineEventHandler,
  getRequestHeader,
  readMultipartFormData,
} from "h3";
import { useRuntimeConfig } from "nitropack/runtime";
import {
  PromotionPictureUploadError,
  UploadPromotionPicture,
} from "~~/application/website/upload-promotion-picture.use-case";
import { SirvGallerySource } from "~~/infrastructure/sirv/sirv-gallery.source";
import { ApiError } from "~~/server/utils/api-error";
import {
  assertPromotionPictureRequestSize,
  parsePromotionPicturePart,
} from "~~/server/utils/promotion-picture";
import { requireRoles } from "~~/server/utils/rbac";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";

/**
 * Admin only: replaces the featured event's picture on Sirv and returns its URL.
 * It does not change `featured_event`: the page saves the URL with the rest of
 * the event.
 */
export default defineEventHandler(async (event) => {
  requireRoles(event, ["admin"]);

  const config = useRuntimeConfig(event);
  const clientId = config.sirvApiClientId;
  const clientSecret = config.sirvApiClientSecret;
  const cdnDomain = config.sirvCdnDomain;

  if (!clientId || !clientSecret || !cdnDomain) {
    throw ApiError(API_ERROR_REASON.website.sirv_not_configured);
  }

  assertPromotionPictureRequestSize(getRequestHeader(event, "content-length"));

  const picture = parsePromotionPicturePart(await readMultipartFormData(event));
  const uploadPromotionPictureHandler = new UploadPromotionPicture(
    new SirvGallerySource({ clientId, clientSecret, cdnDomain }),
  );

  try {
    return await uploadPromotionPictureHandler.upload(picture);
  } catch (error) {
    if (error instanceof PromotionPictureUploadError) {
      console.error("[featured-event/picture] Upload failed:", error.message);
      throw ApiError(API_ERROR_REASON.website.picture_upload_failed);
    }

    throw error;
  }
});
