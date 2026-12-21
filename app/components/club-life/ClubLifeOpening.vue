<template>
  <section :class="ui.root">
    <UContainer :class="ui.heading">
      <h1 :class="ui.title">{{ title }}</h1>
      <p :class="ui.intro">{{ intro }}</p>
    </UContainer>

    <div :class="ui.strip">
      <img
        v-for="(image, imageIndex) in images"
        :key="image.src"
        :src="image.src"
        :alt="image.alt"
        width="1200"
        height="900"
        :class="[ui.image, IMAGE_CLASSES[imageIndex % IMAGE_CLASSES.length]]"
        decoding="async"
      />
    </div>
  </section>
</template>

<script setup lang="ts">
import type { ContentImage } from "~/components/content/content-story";

defineProps<{
  title: string;
  intro: string;
  /** Four photos: landscape and portrait frames alternate. */
  images: ContentImage[];
}>();

/**
 * Staggered frames: two columns on mobile, a single edge-to-edge row on desktop, where the
 * landscape frames grow twice as much as the portrait ones.
 */
const IMAGE_CLASSES = [
  "aspect-square md:aspect-[4/3] md:grow-2",
  "aspect-[3/4] md:mt-20 md:grow",
  "aspect-[3/4] max-md:-mt-[calc(100%/3)] md:grow",
  "aspect-square md:mt-20 md:aspect-[4/3] md:grow-2",
];

const ui = {
  root: "overflow-x-clip bg-default pt-12 pb-16 md:pt-20 md:pb-24",
  heading: "flex flex-col items-center gap-6 text-center md:gap-8",
  title: [
    "font-serif font-light uppercase leading-none text-primary-500",
    "text-[clamp(2.25rem,6vw,5rem)]",
  ],
  intro: "max-w-2xl text-lg leading-body text-muted text-balance md:text-xl",
  strip:
    "mt-12 grid grid-cols-2 items-start gap-2.5 md:mt-16 md:flex md:gap-2.5",
  image: "w-full object-cover md:w-0 md:min-w-0",
};
</script>
