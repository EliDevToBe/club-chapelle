import { z } from "zod";
import {
  asNonEmptyString,
  asTrimmedString,
} from "~~/shared/utils/base-string.helper";

export type TarifsItem = {
  id: string;
  label: string;
  amount: string;
};

export type Tarifs = {
  title: string;
  subtitle: string;
  intro: string;
  items: TarifsItem[];
};

export const TARIFS_FIELD_KEYS = [
  "title",
  "subtitle",
  "intro",
  "items",
] as const satisfies ReadonlyArray<keyof Tarifs>;

export const tarifsItemSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1, "Le libellé du tarif est requis"),
  amount: z.string().min(1, "Le montant est requis"),
});

export const tarifsSchema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  subtitle: z.string(),
  intro: z.string(),
  items: z.array(tarifsItemSchema),
});

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

const prepareTarifsItem = (
  raw: unknown,
  index: number,
): Record<string, unknown> => {
  const record = isRecord(raw) ? raw : {};

  return {
    id: asNonEmptyString(record.id) ?? `tarifs-item-${index}`,
    label: asTrimmedString(record.label),
    amount: asTrimmedString(record.amount),
  };
};

const prepareTarifsRecord = (
  record: Record<string, unknown>,
): Record<string, unknown> => {
  const itemsRaw = record.items;

  return {
    title: asTrimmedString(record.title),
    subtitle: asTrimmedString(record.subtitle),
    intro: asTrimmedString(record.intro),
    items: Array.isArray(itemsRaw)
      ? itemsRaw.map((item, index) => {
          return prepareTarifsItem(item, index);
        })
      : [],
  };
};

export const defaultTarifs = (seed: Tarifs): Tarifs => {
  return tarifsSchema.parse(prepareTarifsRecord(seed));
};

export const cloneTarifs = (value: Tarifs): Tarifs => {
  return {
    title: value.title,
    subtitle: value.subtitle,
    intro: value.intro,
    items: value.items.map((item) => {
      return { ...item };
    }),
  };
};

export const normaliseTarifs = (raw: unknown, seed: Tarifs): Tarifs => {
  if (!isRecord(raw)) {
    return defaultTarifs(seed);
  }

  const itemsRaw = raw.items;
  const merged: Record<string, unknown> = {
    title: asNonEmptyString(raw.title) ?? seed.title,
    subtitle:
      typeof raw.subtitle === "string"
        ? asTrimmedString(raw.subtitle)
        : seed.subtitle,
    intro: asNonEmptyString(raw.intro) ?? seed.intro,
    items: Array.isArray(itemsRaw)
      ? itemsRaw.map((item, index) => {
          return prepareTarifsItem(item, index);
        })
      : seed.items,
  };

  try {
    return tarifsSchema.parse(merged);
  } catch {
    return defaultTarifs(seed);
  }
};

export const parseTarifs = (raw: unknown): Tarifs => {
  const record = isRecord(raw) ? raw : {};

  return tarifsSchema.parse(prepareTarifsRecord(record));
};

export const hasTarifsDocumentFields = (
  patch: Record<string, unknown>,
): boolean => {
  return TARIFS_FIELD_KEYS.every((key) => {
    return Object.hasOwn(patch, key);
  });
};
