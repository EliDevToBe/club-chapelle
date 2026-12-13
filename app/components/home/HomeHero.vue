<template>
  <SiteSection tone="base" inner-class="pt-6 md:pt-10">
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
          muted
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
  // Mobile: one column where the photo slides up under the title, as the desktop overlap does.
  // --hero-title is the mobile title size, sized from the width between the gutters so "LES ARCHERS",
  // the longest line, fits with a little room to spare. The photo's overlap is derived from it.
  grid: "flex flex-col gap-10 md:grid md:grid-cols-6 md:gap-x-2.5 [--hero-title:min((100vw_-_2*var(--container-gutter))/7.2,3.75rem)]",
  // On mobile the column dissolves so the title, photo and welcome text can be ordered apart.
  textColumn:
    "max-md:contents relative z-10 flex flex-col gap-10 md:col-span-3 md:row-start-1 md:gap-16 md:pt-20",
  title: [
    "relative z-10 max-md:-order-2",
    "font-serif font-light uppercase whitespace-nowrap text-primary-500",
    "text-(length:--hero-title) md:text-[clamp(2.75rem,8.25vw,6.75rem)] leading-[0.875]",
  ],
  welcome: "md:max-w-md",
  image: [
    "w-full aspect-[5/7] object-cover",
    // Mobile: uncropped portrait, three quarters wide, tucked under the title and off the right edge.
    // Its top sits just below the title's first line, whatever the title size: it rises by the
    // two lower lines (2 x 0.875 line height, less a little) plus the 2.5rem column gap.
    "max-md:-order-1 max-md:w-3/4 max-md:self-end max-md:mt-[calc(-1.64*var(--hero-title)_-_2.5rem)] max-md:-mr-(--container-gutter)",
    "md:col-span-3 md:col-start-4 md:row-start-1",
  ],
};
</script>
