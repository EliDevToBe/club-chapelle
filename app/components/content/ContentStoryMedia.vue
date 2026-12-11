<template>
  <div class="group/media">
    <UCarousel
      v-if="images.length > 1"
      v-slot="{ item }"
      loop
      arrows
      prev-icon="i-ph-arrow-left"
      next-icon="i-ph-arrow-right"
      :prev="ARROW_BUTTON"
      :next="ARROW_BUTTON"
      :items="images"
      :ui="carouselUi"
    >
      <img
        :src="item.src"
        :alt="item.alt"
        width="1600"
        height="1200"
        :class="[imageClass, ui.slideImage, slideAnchorClass]"
        loading="lazy"
        decoding="async"
      />
    </UCarousel>

    <img
      v-else-if="firstImage"
      :src="firstImage.src"
      :alt="firstImage.alt"
      width="1600"
      height="1200"
      :class="[imageClass, ui.singleImage]"
      loading="lazy"
      decoding="async"
    />
  </div>
</template>

<script setup lang="ts">
import type { ContentImage } from "~/components/content/content-story";

const props = defineProps<{
  /** One image is shown as is; several become a carousel with arrows. */
  images: ContentImage[];
  /** Frame ratio and effects, shared by every slide so the layout never jumps. */
  imageClass: string | string[];
  /**
   * Where a carousel photo sits when its ratio differs from the frame's: against the left
   * side, and top to bottom towards the story title.
   */
  slideAnchorClass: string;
  /** Corner of the photo that holds the arrows, kept clear of the story title. */
  arrowsClass: string;
}>();

const ui = {
  // Carousel photos are shown whole inside the frame, whatever their ratio; a single photo fills it.
  slideImage: "object-contain",
  singleImage: "object-cover",
};

const ARROW_BUTTON = {
  color: "neutral",
  variant: "solid",
  size: "lg",
} as const;

/**
 * Arrows show on hover or keyboard focus. They stay visible on small screens and on
 * devices that cannot hover.
 */
const ARROWS_VISIBILITY = [
  "transition-opacity duration-200 md:[@media(hover:hover)]:opacity-0",
  "md:group-hover/media:opacity-100 md:group-focus-within/media:opacity-100",
].join(" ");

const firstImage = computed(() => {
  return props.images[0];
});

const carouselUi = computed(() => {
  return {
    container: "ms-0",
    item: "ps-0",
    // Both arrows sit side by side in one corner, above the story title.
    arrows: ["absolute z-20 flex gap-px", ARROWS_VISIBILITY, props.arrowsClass].join(
      " ",
    ),
    prev: "static translate-y-0 rounded-none",
    next: "static translate-y-0 rounded-none",
  };
});
</script>
