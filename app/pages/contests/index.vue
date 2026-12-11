<template>
  <div>
    <ContentPageHero
      :title-lines="['Les', 'concours']"
      kicker="Découvrir"
      side-label="Saison 2026 — 2027"
      :intro="LOREM_INTRO"
      :image="HERO_IMAGE"
    />

    <ContentStoryList :stories="STORIES" />
  </div>
</template>

<script setup lang="ts">
import competitionThumbnail from "~/assets/competition_thumbnail.webp";
import ContentPageHero from "~/components/content/ContentPageHero.vue";
import ContentStoryList from "~/components/content/ContentStoryList.vue";
import type {
  ContentImage,
  ContentStory,
} from "~/components/content/content-story";

definePageMeta({
  layout: "default",
  compactFooter: true,
});

useHead({
  title: "Les concours - Arc18",
});

const HERO_IMAGE: ContentImage = {
  src: competitionThumbnail,
  alt: "Archers sur le pas de tir lors d'un concours",
};

/*
 * Placeholder content while the layout is explored: lorem ipsum copy, and Unsplash photos,
 * most of them served by Lorem Picsum (https://picsum.photos) and not archery pictures.
 */
const LOREM_INTRO =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus, suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor.";

const LOREM_PARAGRAPHS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor. Cras elementum ultrices diam.",
  "Maecenas ligula massa, varius a, semper congue, euismod non, mi. Proin porttitor, orci nec nonummy molestie, enim est eleifend mi, non fermentum diam nisl sit amet erat.",
];

type PlaceholderSize = [width: number, height: number];

const PORTRAIT_SOURCE: PlaceholderSize = [1200, 1600];
const LANDSCAPE_SOURCE: PlaceholderSize = [1600, 1000];
const SQUARE_SOURCE: PlaceholderSize = [1400, 1400];

/* Sources with the exact ratio of a layout's frame, so at least one slide fills it. */
const PANORAMA_FRAME_SOURCE: PlaceholderSize = [2100, 900];
const MOBILE_PANORAMA_FRAME_SOURCE: PlaceholderSize = [1600, 1200];
const NIGHT_FRAME_SOURCE: PlaceholderSize = [1500, 1000];

/** Source photos come in several ratios, to see how each frame crops them. */
const placeholderImage = (
  photoId: number,
  [width, height]: PlaceholderSize = LANDSCAPE_SOURCE,
): ContentImage => {
  return {
    src: `https://picsum.photos/id/${photoId}/${width}/${height}`,
    alt: "",
  };
};

/**
 * Same archery placeholders as the home carousel (Unsplash License). The first one is cropped
 * to 5:7 by the image service, so it fills the portrait frame.
 */
const ARCHERY_IMAGES: ContentImage[] = [
  {
    src: "https://images.unsplash.com/photo-1686445921828-d9c22e714f24?q=80&w=1000&h=1400&auto=format&fit=crop",
    alt: "Archère en pleine visée sur un terrain de tir extérieur",
  },
  {
    src: "https://images.unsplash.com/photo-1634188091931-6cb1aa2752db?q=80&w=1600&auto=format&fit=crop",
    alt: "Archer à l'arc à poulies en pleine visée dans un jardin",
  },
  {
    src: "https://images.unsplash.com/photo-1681752987706-e7345626a5da?q=80&w=1600&auto=format&fit=crop",
    alt: "Trois cibles de tir à l'arc dans une salle",
  },
  {
    src: "https://images.unsplash.com/photo-1641531105535-1ead3c1784ab?q=80&w=1600&auto=format&fit=crop",
    alt: "Jeune archer visant une cible en extérieur",
  },
];

/* A mix to test the layout: carousels of two to four photos, single photos, and frame ratios of their own. */
const STORIES: ContentStory[] = [
  {
    title: "Lorem ipsum dolor",
    kicker: "Salle",
    publishedOn: "2026-11-28",
    paragraphs: LOREM_PARAGRAPHS,
    images: ARCHERY_IMAGES,
  },
  {
    title: "Sed non risus",
    kicker: "Championnat",
    publishedOn: "2026-11-14",
    paragraphs: LOREM_PARAGRAPHS,
    images: [
      placeholderImage(196, PANORAMA_FRAME_SOURCE),
      placeholderImage(110, MOBILE_PANORAMA_FRAME_SOURCE),
      placeholderImage(141, SQUARE_SOURCE),
      placeholderImage(62, PORTRAIT_SOURCE),
    ],
  },
  {
    title: "Cras elementum",
    kicker: "Extérieur",
    publishedOn: "2026-10-03",
    paragraphs: LOREM_PARAGRAPHS,
    images: [placeholderImage(22)],
  },
  {
    title: "Ultrices diam",
    kicker: "Nocturne",
    publishedOn: "2026-09-19",
    paragraphs: LOREM_PARAGRAPHS,
    images: [
      placeholderImage(184, NIGHT_FRAME_SOURCE),
      placeholderImage(177, PORTRAIT_SOURCE),
    ],
  },
  {
    title: "Maecenas ligula",
    kicker: "Salle",
    publishedOn: "2026-06-27",
    paragraphs: LOREM_PARAGRAPHS,
    images: [
      placeholderImage(27, SQUARE_SOURCE),
      placeholderImage(173),
      placeholderImage(110, PORTRAIT_SOURCE),
    ],
    imageRatio: "square",
  },
  {
    title: "Varius a semper",
    kicker: "Championnat",
    publishedOn: "2026-06-06",
    paragraphs: LOREM_PARAGRAPHS,
    images: [placeholderImage(141)],
  },
  {
    title: "Proin porttitor",
    kicker: "Extérieur",
    publishedOn: "2026-05-16",
    paragraphs: LOREM_PARAGRAPHS,
    images: [
      placeholderImage(173, PORTRAIT_SOURCE),
      placeholderImage(203),
      placeholderImage(129, SQUARE_SOURCE),
    ],
    imageRatio: "square",
  },
  {
    title: "Orci nec nonummy",
    kicker: "Nocturne",
    publishedOn: "2026-04-25",
    paragraphs: LOREM_PARAGRAPHS,
    images: [placeholderImage(62)],
    imageRatio: "wide",
  },
];
</script>
