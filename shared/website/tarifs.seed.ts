import type { Tarifs } from "~~/shared/website/tarifs.schema";

export const DEFAULT_TARIFS: Tarifs = {
  title: "Tarifs",
  subtitle: "",
  intro:
    "Nos tarifs pour une saison pour l'inscription et la licence ffta sont :",
  items: [
    {
      id: "tarif-adultes",
      label: "adultes",
      amount: "195 euros",
    },
    {
      id: "tarif-mineurs",
      label: "mineur·e·s, étudiant·e·s, demandeur·euse·s d'emploi et 70+ ans",
      amount: "170 euros",
    },
  ],
};
