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
  // The title size is a variable so the photo can be offset by a number of title lines.
  grid: "flex flex-col gap-10 md:grid md:grid-cols-6 md:gap-x-2.5 [--hero-title-size:clamp(2.75rem,8.25vw,6.75rem)]",
  // On mobile the column dissolves so the title, photo and welcome text can be ordered apart.
  textColumn:
    "max-md:contents relative z-10 flex flex-col gap-10 md:col-span-3 md:row-start-1 md:gap-16 md:pt-20",
  title: [
    "relative z-10 max-md:-order-2",
    "font-serif font-light uppercase whitespace-nowrap text-primary-500",
    "text-(length:--hero-title-size) leading-[0.875]",
  ],
  welcome: "text-primary font-medium md:max-w-md",
  image: [
    "w-full aspect-[5/7] object-cover",
    // Mobile: uncropped portrait, three quarters wide, off the right edge. Its top edge cuts the
    // first title line's capitals in half: pulled up by the gap plus 2.3em of title, i.e. 2.5 of
    // the 3 lines (0.875em each) and 0.11em more, as capitals sit above the middle of their line.
    "max-md:-order-1 max-md:w-3/4 max-md:self-end max-md:-mr-(--container-gutter)",
    "max-md:mt-[calc(-2.5rem_-_var(--hero-title-size)_*_2.3)]",
    "md:col-span-3 md:col-start-4 md:row-start-1",
  ],
};
</script>
