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
  ui: { leadingIcon: "size-4 md:size-6" },
} as const;

// Smaller on mobile, where the photo is small too: a 28px disc inside a 40px tap area, the
// difference being transparent padding that the background does not paint. The tap areas
// overlap slightly so the two discs stay 8px apart.
const ARROW_CLASS = [
  "static translate-y-0 size-10 justify-center rounded-full bg-clip-content p-1.5 -mx-0.5",
  "md:mx-0 md:size-10 md:bg-clip-border md:p-0",
  // The blur covers the whole button, padding included, so it is kept for desktop only, where
  // the button and the disc are the same size.
  "bg-arc-grey-950/50 text-primary-500 md:backdrop-blur-xs",
  "hover:bg-arc-grey-950/70 hover:text-primary-400 active:text-primary-600",
].join(" ");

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
    arrows: [
      "absolute z-20 m-1 flex md:m-3 md:gap-2",
      ARROWS_VISIBILITY,
      props.arrowsClass,
    ].join(" "),
    prev: ARROW_CLASS,
    next: ARROW_CLASS,
  };
});
</script>
