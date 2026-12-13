<template>
  <div class="group/media">
    <UCarousel
      v-if="images.length > 1"
      ref="carousel"
      v-slot="{ item }"
      loop
      arrows
      wheel-gestures
      prev-icon="i-ph-caret-left"
      next-icon="i-ph-caret-right"
      :prev="ARROW_BUTTON"
      :next="ARROW_BUTTON"
      :items="images"
      :ui="carouselUi"
      :autoplay="autoplay"
      :duration="duration"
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
import {
  type AutoplayCarouselHandle,
  useViewportAutoplay,
} from "~/composables/useViewportAutoplay";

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
  /** Time each slide stays before the carousel moves on, while it is on screen. */
  autoplayDelay: number;
}>();

const carousel = useTemplateRef<AutoplayCarouselHandle>("carousel");
const { autoplay, duration } = useViewportAutoplay(
  carousel,
  props.autoplayDelay,
);

const ui = {
  // Carousel photos are shown whole inside the frame, whatever their ratio; a single photo fills it.
  slideImage: "object-contain",
  singleImage: "object-cover",
};

/** Brand-orange chevrons, without an arrow shaft, each on a dark translucent disc. */
const ARROW_BUTTON = {
  color: "primary",
  variant: "link",
  size: "xl",
  ui: { leadingIcon: "size-6" },
} as const;

const ARROW_CLASS = [
  "static translate-y-0 size-10 justify-center rounded-full p-0",
  "bg-arc-grey-950/50 text-primary-500 backdrop-blur-xs",
  "hover:bg-arc-grey-950/70 hover:text-primary-400 active:text-primary-600",
].join(" ");

/**
 * No arrows on mobile, where the carousel plays on its own and a swipe still changes the
 * photo. From tablet width up, they show on hover or keyboard focus, and stay visible on
 * devices that cannot hover.
 */
const ARROWS_VISIBILITY = [
  "hidden md:flex",
  "transition-opacity duration-200 [@media(hover:hover)]:opacity-0",
  "group-hover/media:opacity-100 group-focus-within/media:opacity-100",
].join(" ");

const firstImage = computed(() => {
  return props.images[0];
});

const carouselUi = computed(() => {
  return {
    container: "ms-0",
    item: "ps-0",
    // Both arrows sit side by side in one corner, above the story title.
    arrows: [
      "absolute z-20 m-3 gap-2",
      ARROWS_VISIBILITY,
      props.arrowsClass,
    ].join(" "),
    prev: ARROW_CLASS,
    next: ARROW_CLASS,
  };
});
</script>
