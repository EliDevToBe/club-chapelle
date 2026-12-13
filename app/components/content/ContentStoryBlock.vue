<template>
  <SiteSection :tone="variantUi.tone" :class="variantUi.section">
    <article :class="[ui.grid, variantUi.grid]">
      <figure
        :class="[
          ui.figure,
          variantUi.figure,
          isCarousel ? '' : (variantUi.singleImageShade ?? ''),
        ]"
      >
        <ContentStoryMedia
          :images="story.images"
          :image-class="[ui.image, aspectClass, variantUi.imageEffect ?? '']"
          :slide-anchor-class="variantUi.slideAnchor"
          :arrows-class="variantUi.arrows"
          :autoplay-delay="autoplayDelay"
        />
      </figure>

      <h2 :class="[ui.title, variantUi.title]">{{ story.title }}</h2>

      <div :class="variantUi.body">
        <p :class="[ui.meta, variantUi.meta]">
          <span :class="ui.number">{{ number }}</span>
          <span>{{ story.kicker }}</span>
          <span aria-hidden="true">{{ MEDIAN_PT }}</span>
          <time :datetime="story.publishedOn">{{ publishedOnLabel }}</time>
        </p>

        <div :class="[ui.text, variantUi.text]">
          <p
            v-for="(paragraph, paragraphIndex) in story.paragraphs"
            :key="`story-paragraph-${paragraphIndex}`"
          >
            {{ paragraph }}
          </p>
        </div>
      </div>
    </article>
  </SiteSection>
</template>

<script setup lang="ts">
import ContentStoryMedia from "~/components/content/ContentStoryMedia.vue";
import type {
  ContentImageRatio,
  ContentStory,
  ContentStoryVariant,
} from "~/components/content/content-story";
import SiteSection from "~/components/layout/SiteSection.vue";
import { MEDIAN_PT } from "~/components/ui/style";

type VariantUi = {
  tone: "base" | "muted" | "white";
  section?: string;
  grid?: string;
  figure: string;
  /** Ratio of the photo frame, unless the story sets its own. */
  aspect: string;
  imageEffect?: string;
  /** Shade laid over a single photo; carousel photos may leave part of the frame empty. */
  singleImageShade?: string;
  /**
   * Where carousel photos sit when their ratio differs from the frame's: always against the
   * left side, and top to bottom towards the title.
   */
  slideAnchor: string;
  /** Corner of the photo that holds the carousel arrows, away from the title. */
  arrows: string;
  title: string;
  body: string;
  meta?: string;
  text?: string;
};

const props = defineProps<{
  story: ContentStory;
  /** Position in the list, starting at 0; shown as a two-digit number. */
  index: number;
  variant: ContentStoryVariant;
}>();

const ui = {
  // Title and photo share the first row so the title can be laid over the photo. Every `md:col-span-*`
  // below comes with a `md:col-start-*` (and row spans with a row start): a span alone would reset
  // the mobile `col-start-1` / `row-start-1`.
  grid: [
    "grid grid-cols-1 md:grid-cols-6 md:gap-x-2.5",
    "[--story-title-size:clamp(2.5rem,7vw,6rem)]",
  ],
  figure: "col-start-1 row-start-1",
  image: "w-full",
  // Lines are 0.875em tall and capitals sit 0.11em above their middle: the variants use this
  // to cut a line in half on a photo edge (0.33em above, 0.55em below) or to stand on it (0.21em).
  // Clicks pass through the title, so the carousel arrows under it stay usable.
  title: [
    "pointer-events-none relative z-10 col-start-1 row-start-1",
    "font-serif font-light uppercase wrap-break-word text-primary-500",
    "text-(length:--story-title-size) leading-[0.875]",
  ],
  meta: "flex flex-wrap items-baseline gap-x-3 font-label text-sm font-bold uppercase tracking-[0.2em] text-muted",
  number: "text-primary",
  text: "space-y-3 text-base leading-body text-default md:text-lg",
};

const VARIANT_UI: Record<ContentStoryVariant, VariantUi> = {
  // Tall photo on the right; its top edge cuts the first title line in half. The title is not
  // balanced, so that its first line runs as far into the photo as it can.
  portrait: {
    tone: "base",
    grid: "md:grid-rows-[auto_1fr]",
    figure:
      "w-3/4 justify-self-end -mr-(--container-gutter) md:col-start-4 md:col-span-3 md:row-start-1 md:row-span-2 md:mr-0 md:w-full",
    aspect: "aspect-[5/7]",
    slideAnchor: "object-left-top",
    arrows: "top-0 right-0",
    title: "self-start -mt-[0.33em] md:col-start-1 md:col-span-5",
    body: "mt-10 flex flex-col gap-6 md:col-start-1 md:col-span-2 md:row-start-2 md:mt-0 md:self-end md:pr-6",
  },
  // Wide photo across the page; the title stands inside it, on a soft shade.
  panorama: {
    tone: "white",
    figure:
      "relative -mx-(--container-gutter) md:col-start-1 md:col-span-6 md:mx-0",
    singleImageShade:
      "after:pointer-events-none after:absolute after:inset-0 after:bg-linear-to-t after:from-arc-grey-950/60 after:to-transparent after:to-60%",
    aspect: "aspect-[4/3] md:aspect-[21/9]",
    slideAnchor: "object-left-top",
    arrows: "top-0 left-0",
    title:
      "self-end text-balance mb-[calc(1rem_-_0.21em)] md:col-start-1 md:col-span-5 md:ml-8 md:mb-[calc(2rem_-_0.21em)]",
    body: "mt-8 flex flex-col gap-6 md:col-start-1 md:col-span-6 md:row-start-2 md:mt-10 md:grid md:grid-cols-6 md:gap-x-2.5",
    meta: "md:col-span-2 md:self-start",
    text: "md:col-start-3 md:col-span-4 md:columns-2 md:gap-x-10",
  },
  // Half-width photo on the left; the title crosses its right edge at mid-height.
  offset: {
    tone: "muted",
    figure: "w-1/2 md:col-start-1 md:col-span-3 md:w-full",
    aspect: "aspect-[4/5]",
    // Centred top to bottom, to line up with the title at mid-height.
    slideAnchor: "object-left",
    arrows: "bottom-0 left-0",
    title:
      "self-center text-balance ml-[20%] md:col-start-2 md:col-span-5 md:ml-[10%]",
    body: "mt-10 flex flex-col gap-6 md:col-start-4 md:col-span-3 md:row-start-2 md:mt-14",
  },
  // Black band, black-and-white photo; its bottom edge cuts the last title line in half.
  night: {
    tone: "base",
    section: "dark",
    figure:
      "w-5/6 justify-self-end -mr-(--container-gutter) md:col-start-3 md:col-span-4 md:mr-0 md:w-full",
    aspect: "aspect-[3/2]",
    imageEffect: "grayscale",
    slideAnchor: "object-left-bottom",
    arrows: "top-0 right-0",
    title: "self-end text-balance -mb-[0.55em] md:col-start-1 md:col-span-5",
    body: "mt-[calc(var(--story-title-size)_*_0.55_+_2.5rem)] flex flex-col gap-6 md:col-start-1 md:col-span-3 md:row-start-2 lg:col-span-2",
  },
};

const AUTOPLAY_BASE_DELAY_MS = 4800;
const AUTOPLAY_DELAY_STEP_MS = 350;
const AUTOPLAY_DELAY_STEPS = 3;

const RATIO_CLASSES: Record<ContentImageRatio, string> = {
  portrait: "aspect-[4/5]",
  square: "aspect-square",
  landscape: "aspect-[3/2]",
  wide: "aspect-[21/9]",
};

const DATE_FORMATTER = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const variantUi = computed(() => {
  return VARIANT_UI[props.variant];
});

const isCarousel = computed(() => {
  return props.story.images.length > 1;
});

/**
 * Neighbouring stories wait a different time between slides, so carousels on screen together
 * do not all move at once.
 */
const autoplayDelay = computed(() => {
  return (
    AUTOPLAY_BASE_DELAY_MS +
    (props.index % AUTOPLAY_DELAY_STEPS) * AUTOPLAY_DELAY_STEP_MS
  );
});

const aspectClass = computed(() => {
  if (props.story.imageRatio) {
    return RATIO_CLASSES[props.story.imageRatio];
  }

  return variantUi.value.aspect;
});

const number = computed(() => {
  return String(props.index + 1).padStart(2, "0");
});

const publishedOnLabel = computed(() => {
  return DATE_FORMATTER.format(new Date(props.story.publishedOn));
});
</script>
