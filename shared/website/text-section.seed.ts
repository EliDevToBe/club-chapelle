import type { TextSection } from "~~/shared/website/text-section.schema";
import {
  TEXT_SECTION_KEYS,
  type TextSectionKey,
} from "~~/shared/website/website-config.keys";

export const DEFAULT_HOMEPAGE_WELCOME: TextSection = {
  title: "Bienvenue aux Archers de La Chapelle",
  subtitle: "",
  paragraphs: [
    [
      {
        text: "Nous sommes un club de tir à l’arc à Paris 18e arrondissement affilié à la Fédération Française de\u00A0Tir\u00A0à\u00A0l’Arc.",
      },
    ],
    [
      {
        text: "Depuis 2013 nous pratiquons et enseignons le tir à l’arc lors d’entraînements intérieurs et extérieurs.",
      },
    ],
    [
      {
        text: "Le club compte une cinquantaine d’archers·ères de tout âge, compétiteurs ou loisirs. Convivialité, entraide et\u00A0fair-\u2060play sont à\u00A0l’honneur\u00A0!",
      },
    ],
  ],
};

export const DEFAULT_INFOS_INTRODUCTION: TextSection = {
  title: "Informations",
  subtitle: "À propos de nous !",
  paragraphs: [
    [
      {
        text: "Nous pratiquons plusieurs types de tir au sein du club. La plupart d’entre nous participent à des compétitions mais le mot d’ordre de notre association est d’échanger autour de ce sport et de passer un moment agréable et convivial.",
      },
    ],
    [
      {
        text: "La demande étant forte, envoyez-nous un mail à ",
        highlight: true,
      },
      {
        text: "archerschapelle@gmail.com",
        bold: true,
        highlight: true,
        color: "primary",
        href: "mailto:archerschapelle@gmail.com",
      },
      {
        text: " afin de savoir si une place est disponible pour nous rencontrer et tester notre activité (deux séances d’essai sont possibles) avec nos entraîneurs !",
      },
    ],
  ],
};

export const DEFAULT_CLUB_PHILOSOPHY: TextSection = {
  title: "Philosophie du club",
  subtitle: "",
  paragraphs: [
    [
      {
        text: "Que ce soit dans notre gouvernance, nos projets, mais aussi nos évènements, notre association se veut de garantir un espace de confiance et en toute sécurité pour chacun·e·s d’entre nous quelque soit notre genre, âge, notre orientation sexuelle, notre origine ethnique, notre origine sociale ou encore notre corps.",
        italic: true,
      },
    ],
    [
      {
        text: "Notre association s’engage contre toute forme de rejet de l’autre alors mettons ces valeurs en application. Nous sommes intransigeant·e·s sur les actes racistes, sexistes et toutes les -phobies qui existent et qui sont, pour rappel, répréhensibles par la loi.",
        italic: true,
      },
    ],
  ],
};

export const TEXT_SECTION_SEEDS: Record<TextSectionKey, TextSection> = {
  [TEXT_SECTION_KEYS.homepageWelcome]: DEFAULT_HOMEPAGE_WELCOME,
  [TEXT_SECTION_KEYS.infosIntroduction]: DEFAULT_INFOS_INTRODUCTION,
  [TEXT_SECTION_KEYS.clubPhilosophy]: DEFAULT_CLUB_PHILOSOPHY,
};

export const getTextSectionSeed = (sectionKey: TextSectionKey): TextSection => {
  return TEXT_SECTION_SEEDS[sectionKey];
};
