import {
  defineEventHandler,
  getRequestHeader,
  readMultipartFormData,
} from "h3";
import { useRuntimeConfig } from "nitropack/runtime";
import { GetFeaturedEvent } from "~~/application/website/get-featured-event.use-case";
import {
  FeaturedEventDocumentUploadError,
  UploadFeaturedEventDocument,
} from "~~/application/website/upload-featured-event-document.use-case";
import { getRepositories } from "~~/infrastructure/persistence/repositories.provider";
import { SirvGallerySource } from "~~/infrastructure/sirv/sirv-gallery.source";
import { ApiError } from "~~/server/utils/api-error";
import {
  assertFeaturedEventDocumentRequestSize,
  parseFeaturedEventDocumentPart,
} from "~~/server/utils/featured-event-document";
import { requireRoles } from "~~/server/utils/rbac";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import { DEFAULT_FEATURED_EVENT } from "~~/shared/website/featured-event.seed";
import { featuredEventDocumentDirectory } from "~~/shared/website/featured-event-document";

/**
 * Admin only: replaces the file the featured event's button points to on Sirv
 * and returns its URL. It does not change `featured_event`: the page saves the
 * URL as the button link with the rest of the event.
 */
export default defineEventHandler(async (event) => {
  requireRoles(event, ["admin"]);

  const config = useRuntimeConfig(event);
  const clientId = config.sirvApiClientId;
  const clientSecret = config.sirvApiClientSecret;
  const cdnDomain = config.sirvCdnDomain;
  const directory = config.sirvDirectory;

  if (!clientId || !clientSecret || !cdnDomain || !directory) {
    throw ApiError(API_ERROR_REASON.website.sirv_not_configured);
  }

  assertFeaturedEventDocumentRequestSize(
    getRequestHeader(event, "content-length"),
  );

  const document = parseFeaturedEventDocumentPart(
    await readMultipartFormData(event),
  );
  // The file the saved button links to must survive the clean-up: see the use case.
  const { websiteConfigRepository } = getRepositories();
  const liveEvent = await new GetFeaturedEvent(
    websiteConfigRepository,
    DEFAULT_FEATURED_EVENT,
  ).get();
  const uploadDocumentHandler = new UploadFeaturedEventDocument(
    new SirvGallerySource({ clientId, clientSecret, cdnDomain }),
    featuredEventDocumentDirectory(directory),
  );

  try {
    return await uploadDocumentHandler.upload(document, liveEvent.cta_url);
  } catch (error) {
    if (error instanceof FeaturedEventDocumentUploadError) {
      console.error("[featured-event/document] Upload failed:", error.message);
      throw ApiError(API_ERROR_REASON.website.document_upload_failed);
    }

    throw error;
  }
});
