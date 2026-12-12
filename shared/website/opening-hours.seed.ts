import type { OpeningHours } from "~~/shared/website/opening-hours.schema";

const CONFIRMED_ONLY = [
  { text: "ouvert uniquement aux archer·e·s confirmé·e·s" },
];

export const DEFAULT_OPENING_HOURS: OpeningHours = {
  title: "Les créneaux",
  subtitle: "",
  intro: [
    [
      {
        text: "Actuellement nous bénéficions de quatre créneaux au gymnase Tristan Tzara dans le 18ème :",
      },
    ],
  ],
  slots: [
    {
      id: "creneau-lundi",
      title: "le lundi soir de 19h30 à minuit",
      detail: CONFIRMED_ONLY,
      highlight: false,
    },
    {
      id: "creneau-mercredi",
      title: "le mercredi soir de 19h30 à minuit",
      detail: [
        { text: "dédié à l'initiation", underline: true, color: "highlighted" },
        { text: " mais ouvert à toutes et tous" },
      ],
      highlight: true,
    },
    {
      id: "creneau-jeudi",
      title: "le jeudi soir de 18h à 20h",
      detail: CONFIRMED_ONLY,
      highlight: false,
    },
    {
      id: "creneau-dimanche",
      title: "le dimanche matin de 9h à 11h",
      detail: CONFIRMED_ONLY,
      highlight: false,
    },
  ],
  epilogue: [
    [
      {
        text: "Nous pratiquons plusieurs types de tir au sein du club. La plupart d'entre nous participent à des compétitions mais le mot d'ordre de notre association est d'échanger autour de ce sport et de passer un moment agréable et convivial.",
      },
    ],
  ],
};
