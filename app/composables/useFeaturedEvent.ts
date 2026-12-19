import {
  cloneFeaturedEvent,
  type FeaturedEvent,
} from "~~/shared/website/featured-event.schema";
import { DEFAULT_FEATURED_EVENT } from "~~/shared/website/featured-event.seed";
import {
  FEATURED_EVENT_DOCUMENT_FIELD,
  FEATURED_EVENT_DOCUMENT_UPLOAD_ENDPOINT,
  type FeaturedEventDocumentUploadResponse,
} from "~~/shared/website/featured-event-document";
import {
  PROMOTION_PICTURE_FIELD,
  PROMOTION_PICTURE_UPLOAD_ENDPOINT,
  type PromotionPictureUploadResponse,
} from "~~/shared/website/promotion-picture";
import type { FeaturedEventDto } from "~~/shared/website/website-config.dto";
import {
  WEBSITE_CONFIG_API_ENDPOINTS,
  WEBSITE_CONFIG_PUBLIC_ENDPOINTS,
} from "~~/shared/website/website-config.keys";

type FeaturedEventResponse = {
  settings: FeaturedEventDto;
};

/**
 * Visitors read the public endpoint, which hides a disabled event's content;
 * Admins read the Admin endpoint so they can still see and edit it.
 */
export const useFeaturedEvent = async (options: { asAdmin?: boolean } = {}) => {
  const isSaving = ref(false);
  const seed = cloneFeaturedEvent(DEFAULT_FEATURED_EVENT);
  const asAdmin = options.asAdmin === true;
  // On SSR, plain `$fetch` drops the visitor's cookies, so the Admin endpoint
  // answers 401 and the seed gets hydrated. This forwards them.
  const requestFetch = useRequestFetch();

  const { data, pending, error, refresh } =
    await useAsyncData<FeaturedEventResponse>(
      asAdmin ? "featured-event-admin" : "featured-event",
      async () => {
        if (asAdmin) {
          return requestFetch<FeaturedEventResponse>(
            WEBSITE_CONFIG_API_ENDPOINTS.featuredEvent,
            { credentials: "include" },
          );
        }

        return $fetch<FeaturedEventResponse>(
          WEBSITE_CONFIG_PUBLIC_ENDPOINTS.featuredEvent,
        );
      },
    );

  const featuredEvent = computed((): FeaturedEvent => {
    return data.value?.settings ?? seed;
  });

  const saveFeaturedEvent = async (
    settings: FeaturedEventDto,
  ): Promise<void> => {
    isSaving.value = true;

    try {
      await $fetch(WEBSITE_CONFIG_API_ENDPOINTS.featuredEvent, {
        method: "PATCH",
        credentials: "include",
        body: {
          settings,
        },
      });

      await refresh();
    } finally {
      isSaving.value = false;
    }
  };

  /**
   * Replaces the promotion picture on Sirv and returns its versioned URL. The
   * event itself is unchanged until it is saved with that URL.
   */
  const uploadPromotionPicture = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append(PROMOTION_PICTURE_FIELD, file, file.name);

    const response = await $fetch<PromotionPictureUploadResponse>(
      PROMOTION_PICTURE_UPLOAD_ENDPOINT,
      {
        method: "POST",
        body: formData,
        credentials: "include",
      },
    );

    return response.url;
  };

  /**
   * Replaces the file the button can point to on Sirv and returns its
   * versioned URL. The event itself is unchanged until it is saved with that URL.
   */
  const uploadFeaturedEventDocument = async (file: File): Promise<string> => {
    const formData = new FormData();
    formData.append(FEATURED_EVENT_DOCUMENT_FIELD, file, file.name);

    const response = await $fetch<FeaturedEventDocumentUploadResponse>(
      FEATURED_EVENT_DOCUMENT_UPLOAD_ENDPOINT,
      {
        method: "POST",
        body: formData,
        credentials: "include",
      },
    );

    return response.url;
  };

  return {
    featuredEvent,
    saveFeaturedEvent,
    uploadPromotionPicture,
    uploadFeaturedEventDocument,
    isSaving,
    pending,
    error,
    refresh,
    seed,
  };
};
