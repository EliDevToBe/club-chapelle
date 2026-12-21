<template>
  <div>
    <ClubLifeOpening
      title="La vie du club"
      :intro="INTRO"
      :images="OPENING_IMAGES"
    />

    <ClubLifeLookbook :chapters="CHAPTERS" />

    <ClubLifeValues
      title="L’esprit du club"
      :text="SPIRIT_TEXT"
      :values="VALUES"
    />
  </div>
</template>

<script setup lang="ts">
import competitionThumbnail from "~/assets/competition_thumbnail.webp";
import heroClubLifeThumbnail from "~/assets/hero_clublife_thumbnail.webp";
import homeHeroImage from "~/assets/zach_hero.webp";
import ClubLifeLookbook from "~/components/club-life/ClubLifeLookbook.vue";
import ClubLifeOpening from "~/components/club-life/ClubLifeOpening.vue";
import ClubLifeValues from "~/components/club-life/ClubLifeValues.vue";
import type {
  ClubLifeChapter,
  ClubLifeValue,
} from "~/components/club-life/club-life";
import type { ContentImage } from "~/components/content/content-story";

definePageMeta({
  layout: "default",
  compactFooter: true,
});

useHead({
  title: "La vie du club - Arc18",
});

/*
 * Static page: the copy is a first draft for the club to review, and the photos are placeholders
 * (Unsplash License, or home page thumbnails) until the club provides its own.
 */
const INTRO =
  "Un arc, une cible et, surtout, des gens. Depuis 2013, les Archers de la Chapelle font vivre le tir à l’arc dans le 18e\u00A0arrondissement, en salle comme en extérieur, avec le même plaisir de se retrouver.";

/** Asks the image service for the exact crop a frame needs, kept on faces when it finds any. */
const unsplashImage = (
  photoId: string,
  [width, height]: [width: number, height: number],
  alt: string,
): ContentImage => {
  return {
    src: `https://images.unsplash.com/photo-${photoId}?q=80&w=${width}&h=${height}&auto=format&fit=crop&crop=faces,center`,
    alt,
  };
};

const PHOTO_IDS = {
  outdoorArcher: "1686445921828-d9c22e714f24",
  compoundArcher: "1634188091931-6cb1aa2752db",
  indoorTargets: "1681752987706-e7345626a5da",
  youngArcher: "1641531105535-1ead3c1784ab",
};

const OPENING_IMAGES: ContentImage[] = [
  {
    src: heroClubLifeThumbnail,
    alt: "Archère du club en pleine visée dans un gymnase",
  },
  {
    src: homeHeroImage,
    alt: "Archer de dos, l’arc bandé, face à une cible en extérieur",
  },
  unsplashImage(
    PHOTO_IDS.compoundArcher,
    [900, 1200],
    "Archer à l’arc à poulies en pleine visée dans un jardin",
  ),
  unsplashImage(
    PHOTO_IDS.indoorTargets,
    [1200, 900],
    "Trois cibles de tir à l’arc dans une salle",
  ),
];

const CHAPTERS: ClubLifeChapter[] = [
  {
    kicker: "Les entraînements",
    title: "Un même pas de tir",
    paragraphs: [
      "On pose son sac, on monte son arc, on prend des nouvelles. Puis la ligne se forme et le silence s’installe\u00A0: chacun·e face à sa cible, toutes et tous au même rythme.",
      "Arc classique, arc nu ou arc à poulies, premières flèches ou saison de compétition en tête\u00A0: les pratiques et les niveaux se mélangent, et c’est ce qui fait le charme de nos séances.",
      "Entre deux volées, on marche ensemble jusqu’aux cibles. C’est souvent là que naissent les conseils, les fous rires et les amitiés.",
    ],
    image: unsplashImage(
      PHOTO_IDS.outdoorArcher,
      [1200, 1400],
      "Archère en pleine visée sur un terrain de tir extérieur",
    ),
    imageFocusClass: "object-left",
  },
  {
    kicker: "La transmission",
    title: "Apprendre ensemble",
    paragraphs: [
      "Personne ne naît un arc à la main. Nos entraîneurs accompagnent les premiers gestes avec patience\u00A0: se placer, respirer, viser, relâcher. Puis recommencer.",
      "Les plus expérimenté·e·s ne sont jamais loin. Un mot glissé au bon moment, un regard sur une posture, un coup de main pour un réglage\u00A0: ici, le savoir circule d’archer en archer.",
      "Et parce qu’on n’apprend bien qu’en confiance, chacun·e a sa place au club, quels que soient son genre, son âge, son orientation, son origine ou son corps.",
    ],
    image: unsplashImage(
      PHOTO_IDS.youngArcher,
      [1200, 1400],
      "Jeune archer visant une cible en extérieur",
    ),
    imageFocusClass: "object-[70%_center]",
  },
  {
    kicker: "Les moments partagés",
    title: "Après les flèches",
    paragraphs: [
      "Les arcs sont rangés, mais personne n’est pressé de partir. On refait le concours du week-end, on commente la flèche impossible, on prépare la prochaine sortie.",
      "La vie du club, ce sont aussi ces moments-là\u00A0: les déplacements à plusieurs, les encouragements au bord du terrain, les tablées qui s’allongent. On vient pour le sport, on revient pour l’ambiance.",
    ],
    image: {
      src: competitionThumbnail,
      alt: "Archers et cibles alignés sur un grand terrain lors d’un concours en extérieur",
    },
    imageFocusClass: "object-[60%_center]",
  },
];

const SPIRIT_TEXT =
  "Nous sommes une cinquantaine d’archers·ères de tout âge, en loisir ou en compétition, avec une même envie\u00A0: tirer ensemble. On progresse chacun·e à son rythme et on fait en sorte que tout le monde se sente à sa place.";

const VALUES: ClubLifeValue[] = [
  {
    label: "Convivialité",
    text: "Un accueil simple, un prénom retenu dès la première séance et toujours quelqu’un avec qui discuter derrière la ligne.",
  },
  {
    label: "Entraide",
    text: "Un réglage à revoir, une flèche à retrouver, un doute avant un concours\u00A0: on ne reste jamais seul·e avec son arc.",
  },
  {
    label: "Fair-play",
    text: "On applaudit les belles flèches, quelle que soit la cible. Le respect des autres passe avant le score.",
  },
];
</script>
