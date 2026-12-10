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
});

useHead({
  title: "Les concours - Arc18",
});

const HERO_IMAGE: ContentImage = {
  src: competitionThumbnail,
  alt: "Archers sur le pas de tir lors d'un concours",
};

/*
 * Placeholder content while the layout is explored: lorem ipsum copy, and Unsplash photos
 * served by Lorem Picsum (https://picsum.photos), which are not archery pictures.
 */
const LOREM_INTRO =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus, suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor.";

const LOREM_PARAGRAPHS = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non risus. Suspendisse lectus tortor, dignissim sit amet, adipiscing nec, ultricies sed, dolor. Cras elementum ultrices diam.",
  "Maecenas ligula massa, varius a, semper congue, euismod non, mi. Proin porttitor, orci nec nonummy molestie, enim est eleifend mi, non fermentum diam nisl sit amet erat.",
];

const placeholderImage = (photoId: number): ContentImage => {
  return {
    src: `https://picsum.photos/id/${photoId}/1600/1200`,
    alt: "",
  };
};

const STORIES: ContentStory[] = [
  {
    title: "Lorem ipsum dolor",
    kicker: "Salle",
    publishedOn: "2026-11-28",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(177),
  },
  {
    title: "Sed non risus",
    kicker: "Championnat",
    publishedOn: "2026-11-14",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(196),
  },
  {
    title: "Cras elementum",
    kicker: "Extérieur",
    publishedOn: "2026-10-03",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(22),
  },
  {
    title: "Ultrices diam",
    kicker: "Nocturne",
    publishedOn: "2026-09-19",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(184),
  },
  {
    title: "Maecenas ligula",
    kicker: "Salle",
    publishedOn: "2026-06-27",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(27),
  },
  {
    title: "Varius a semper",
    kicker: "Championnat",
    publishedOn: "2026-06-06",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(141),
  },
  {
    title: "Proin porttitor",
    kicker: "Extérieur",
    publishedOn: "2026-05-16",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(173),
  },
  {
    title: "Orci nec nonummy",
    kicker: "Nocturne",
    publishedOn: "2026-04-25",
    paragraphs: LOREM_PARAGRAPHS,
    image: placeholderImage(62),
  },
];
</script>
