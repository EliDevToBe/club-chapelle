<template>
  <SiteSection tone="base" inner-class="pt-0 md:pt-10">
    <div :class="ui.grid">
      <div :class="ui.textColumn">
        <h1 :class="ui.title">
          <span class="block">Les Archers</span>
          <span class="block">de la</span>
          <span class="block">Chapelle</span>
        </h1>

        <TextContentSection
          :section-key="TEXT_SECTION_KEYS.homepageWelcome"
          hide-title
          :text-class="ui.welcome"
        />
      </div>

      <img
        :src="heroImage"
        :alt="HERO_IMAGE.alt"
        width="900"
        height="1260"
        :class="ui.image"
        fetchpriority="high"
        decoding="async"
      />
    </div>
  </SiteSection>
</template>

<script setup lang="ts">
import heroImage from "~/assets/zach_hero.webp";
import SiteSection from "~/components/layout/SiteSection.vue";
import TextContentSection from "~/components/website/TextContentSection.vue";
import { TEXT_SECTION_KEYS } from "~~/shared/website/website-config.keys";

const HERO_IMAGE = {
  alt: "Archer tirant à l'arc en extérieur",
};

const ui = {
  // Mobile: a column so the photo can stay sticky while the text sheet scrolls over it
  // (a sticky grid item could not leave its own row).
  grid: "flex flex-col md:grid md:grid-cols-6 md:gap-10 md:gap-x-2.5",
  textColumn: [
    "relative z-10 flex flex-col gap-10 md:col-span-3 md:row-start-1 md:gap-16 md:pt-20",
    // Mobile: a full-width sheet whose title peeks at the bottom of the photo, then covers it on scroll.
    "max-md:-mt-44 max-md:-mx-(--container-gutter) max-md:px-(--container-gutter) max-md:pt-8 max-md:bg-default",
  ],
  title: [
    "font-serif font-light uppercase whitespace-nowrap text-primary-500",
    "text-[clamp(2.75rem,8.25vw,6.75rem)] leading-[0.875]",
  ],
  welcome: "text-primary font-medium md:max-w-md",
  image: [
    "object-cover",
    // Mobile: edge-to-edge photo filling the screen under the header, held in place while the sheet
    // slides over it. Visitors who prefer reduced motion get a plain scrolling photo.
    "max-md:order-first max-md:-mx-(--container-gutter) max-md:w-[calc(100%+2*var(--container-gutter))] max-md:max-w-none",
    "max-md:h-[calc(100svh-var(--ui-header-height))] max-md:object-[60%_center]",
    "max-md:top-(--ui-header-height) max-md:motion-safe:sticky",
    "md:w-full md:aspect-[5/7] md:col-span-3 md:col-start-4 md:row-start-1",
  ],
};
</script>
