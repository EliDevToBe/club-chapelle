<template>
  <div :class="ui.root">
    <div v-if="status === 'loading'" :class="ui.state">
      <UIcon name="i-ph-spinner-gap-bold" class="size-5 animate-spin" />
      {{ ui.copy.loading }}
    </div>

    <div v-else-if="status === 'error'" :class="ui.state" role="alert">
      {{ ui.copy.error }}
      <UButton
        size="xs"
        variant="ghost"
        color="neutral"
        :label="ui.copy.retry"
        @click="loadImages"
      />
    </div>

    <p v-else-if="images.length === 0" :class="ui.state">
      {{ ui.copy.empty }}
    </p>

    <ul v-else :class="ui.grid" :aria-label="ui.copy.listAria">
      <li v-for="image in images" :key="image.path">
        <button
          type="button"
          :aria-pressed="isSelected(image)"
          :aria-label="image.label"
          :title="image.label"
          :class="[ui.thumb, isSelected(image) ? ui.thumbSelected : '']"
          @click="emit('select', image.url)"
        >
          <img
            :src="image.preview_url"
            alt=""
            width="120"
            height="80"
            loading="lazy"
            decoding="async"
            :class="ui.thumbImage"
          />
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { WebsiteGalleryImageDto } from "~~/shared/website/website-config.dto";

/**
 * The site's picture library on Sirv (the carousel's folder): a click picks one
 * as the event's picture.
 */
const props = defineProps<{
  /** The event's current picture URL, to mark it in the grid. */
  selectedUrl: string;
}>();

const emit = defineEmits<{
  select: [url: string];
}>();

const GALLERY_ENDPOINT = "/api/admin/website/gallery/gallery";

const ui = {
  root: "max-h-64 overflow-y-auto",
  state: "flex items-center gap-2 py-6 text-sm text-muted justify-center",
  grid: "grid grid-cols-3 gap-2",
  thumb:
    "block w-full cursor-pointer overflow-hidden ring-1 ring-accented transition hover:ring-2 hover:ring-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  thumbSelected: "ring-2 ring-primary",
  thumbImage: "aspect-[3/2] w-full object-cover",
  copy: {
    loading: "Chargement de la galerie…",
    error: "La galerie n'a pas pu être chargée.",
    retry: "Réessayer",
    empty: "La galerie est vide.",
    listAria: "Images de la galerie",
  },
};

const images = ref<WebsiteGalleryImageDto[]>([]);
const status = ref<"loading" | "error" | "ready">("loading");

const loadImages = async (): Promise<void> => {
  status.value = "loading";

  try {
    const response = await $fetch<{ images: WebsiteGalleryImageDto[] }>(
      GALLERY_ENDPOINT,
      { credentials: "include" },
    );
    images.value = response.images;
    status.value = "ready";
  } catch (error) {
    console.error(error);
    status.value = "error";
  }
};

// The stored URL may carry a version or size query: compare without it.
const withoutQuery = (url: string): string => {
  return url.split("?")[0] ?? url;
};

const isSelected = (image: WebsiteGalleryImageDto): boolean => {
  return (
    props.selectedUrl !== "" &&
    withoutQuery(image.url) === withoutQuery(props.selectedUrl)
  );
};

onMounted(loadImages);
</script>
