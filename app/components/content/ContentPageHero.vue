<template>
  <SiteSection tone="base" inner-class="pt-6 md:pt-10">
    <div :class="ui.grid">
      <p v-if="sideLabel" :class="ui.sideLabel">{{ sideLabel }}</p>

      <img
        :src="image.src"
        :alt="image.alt"
        width="1600"
        height="900"
        :class="ui.image"
        fetchpriority="high"
        decoding="async"
      />

      <h1 :class="ui.title">
        <span v-for="line in titleLines" :key="line" class="block">
          {{ line }}
        </span>
      </h1>

      <p :class="ui.kicker">{{ kicker }}</p>
      <p :class="ui.intro">{{ intro }}</p>
    </div>
  </SiteSection>
</template>

<script setup lang="ts">
import type { ContentImage } from "~/components/content/content-story";
import SiteSection from "~/components/layout/SiteSection.vue";

defineProps<{
  /** One entry per line of the display title; lines never wrap. */
  titleLines: string[];
  kicker: string;
  intro: string;
  image: ContentImage;
  /** Small label set vertically beside the photo on desktop. */
  sideLabel?: string;
}>();

const ui = {
  grid: [
    "grid grid-cols-1 md:grid-cols-6 md:gap-x-2.5",
    "[--page-title-size:clamp(3.5rem,13vw,12rem)]",
  ],
  sideLabel: [
    "max-md:hidden md:col-start-1 md:row-start-1 md:self-start md:justify-self-start",
    "[writing-mode:vertical-rl] rotate-180",
    "font-label text-sm font-bold uppercase tracking-[0.3em] text-muted",
  ],
  // Mobile: tall photo off the right edge. Desktop: wide photo, one column in from the left.
  image: [
    "col-start-1 row-start-1 w-5/6 justify-self-end -mr-(--container-gutter) aspect-[4/5] object-cover",
    "md:col-start-2 md:col-span-5 md:mr-0 md:w-full md:aspect-[16/9]",
  ],
  // The photo's bottom edge cuts the capitals of the last line in half: the title hangs 0.55em
  // below it, as capitals sit 0.11em above the middle of their 0.875em line.
  title: [
    "relative z-10 col-start-1 row-start-1 self-end -mb-[0.55em] md:col-start-1 md:col-span-6",
    "font-serif font-light uppercase whitespace-nowrap text-primary-500",
    "text-(length:--page-title-size) leading-[0.875]",
  ],
  // Both sit under the title's overhang.
  kicker: [
    "mt-[calc(var(--page-title-size)_*_0.55_+_2.5rem)] md:col-start-1 md:col-span-2 md:row-start-2",
    "font-label text-sm font-bold uppercase tracking-[0.3em] text-muted",
  ],
  intro: [
    "mt-6 md:mt-[calc(var(--page-title-size)_*_0.55_+_2.5rem)] md:col-start-4 md:col-span-3 md:row-start-2",
    "text-lg font-medium leading-relaxed text-primary md:text-xl",
  ],
};
</script>
