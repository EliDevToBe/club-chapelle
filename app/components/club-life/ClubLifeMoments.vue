<template>
  <SiteSection tone="base">
    <div :class="ui.grid">
      <div :class="ui.heading">
        <h2 :class="[MAIN_SECTION_TITLE, 'text-balance']">{{ title }}</h2>
        <p :class="ui.text">{{ text }}</p>
      </div>

      <figure
        v-for="(moment, momentIndex) in moments"
        :key="moment.title"
        :class="[ui.moment, frameAt(momentIndex).figure]"
      >
        <img
          :src="moment.image.src"
          :alt="moment.image.alt"
          width="1200"
          height="900"
          :class="[ui.image, frameAt(momentIndex).image]"
          loading="lazy"
          decoding="async"
        />
        <figcaption :class="ui.caption">
          <span :class="ui.momentTitle">{{ moment.title }}</span>
          <span :class="ui.text">{{ moment.text }}</span>
        </figcaption>
      </figure>
    </div>
  </SiteSection>
</template>

<script setup lang="ts">
import type { ClubLifeMoment } from "~/components/club-life/club-life";
import SiteSection from "~/components/layout/SiteSection.vue";
import { MAIN_SECTION_TITLE } from "~/components/ui/style";

defineProps<{
  title: string;
  text: string;
  /** Four moments, laid out as album pages: a large photo, then three smaller ones. */
  moments: ClubLifeMoment[];
}>();

type MomentFrame = {
  figure: string;
  image: string;
};

const LARGE_FRAME: MomentFrame = {
  figure: "col-span-2 md:col-span-4 md:col-start-3",
  image: "aspect-[3/2]",
};

const MOMENT_FRAMES: MomentFrame[] = [
  LARGE_FRAME,
  { figure: "md:col-span-2", image: "aspect-[3/4]" },
  { figure: "md:col-span-2", image: "aspect-[3/4] md:aspect-square" },
  {
    figure: "col-span-2 md:col-span-2",
    image: "aspect-[3/2] md:aspect-[3/4]",
  },
];

const frameAt = (momentIndex: number): MomentFrame => {
  return MOMENT_FRAMES[momentIndex % MOMENT_FRAMES.length] ?? LARGE_FRAME;
};

const ui = {
  grid: "grid grid-cols-2 gap-x-2.5 gap-y-10 md:grid-cols-6 md:gap-y-16",
  // Desktop: beside the large photo, its text level with the photo's bottom edge.
  heading:
    "col-span-2 flex flex-col gap-6 md:col-span-2 md:justify-between md:pr-8",
  text: "text-base leading-body text-default md:text-lg",
  moment: "flex flex-col gap-4",
  image: "w-full object-cover",
  caption: "flex flex-col gap-1 md:pr-8",
  momentTitle:
    "font-label text-base font-bold uppercase leading-tight tracking-wide text-highlighted md:text-xl",
};
</script>
