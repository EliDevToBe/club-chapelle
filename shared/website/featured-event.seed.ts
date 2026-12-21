import {
  DEFAULT_FEATURED_EVENT_BACKGROUND,
  type FeaturedEvent,
} from "~~/shared/website/featured-event.schema";

export const DEFAULT_FEATURED_EVENT: FeaturedEvent = {
  enabled: false,
  background: DEFAULT_FEATURED_EVENT_BACKGROUND,
  title: "T.E.A.M - Tournoi par équipe d'archers mixte",
  image_url: "",
  image_alt: "",
  paragraphs: [
    [
      {
        text: "Le club organise son Tournoi par Équipe d'Archers Mixte : un rendez-vous convivial ouvert à toustes. Retrouvez les informations pratiques et le mandat de la compétition.",
      },
    ],
  ],
  cta_label: "Infos & mandat",
  cta_url: "",
};
