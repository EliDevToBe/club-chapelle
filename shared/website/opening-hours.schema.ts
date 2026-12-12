import { z } from "zod";
import {
  asNonEmptyString,
  asTrimmedString,
} from "~~/shared/utils/base-string.helper";
import {
  cloneRichParagraph,
  cloneRichParagraphs,
  prepareRichParagraph,
  prepareRichParagraphs,
  type RichParagraph,
  type RichTextRun,
  richParagraphSchema,
  richTextRunSchema,
} from "~~/shared/website/rich-text.schema";

export type OpeningHoursSlot = {
  id: string;
  /** Day and hours, e.g. "le lundi soir de 19h30 à minuit". */
  title: string;
  /** One rich-text line under the title; may be empty. */
  detail: RichParagraph;
  /** Shows the title in the accent colour. */
  highlight: boolean;
};

export type OpeningHours = {
  title: string;
  subtitle: string;
  /** Rich-text paragraphs above the slots; may be empty. */
  intro: RichParagraph[];
  slots: OpeningHoursSlot[];
  /** Rich-text paragraphs below the slots; may be empty. */
  epilogue: RichParagraph[];
};

export const OPENING_HOURS_FIELD_KEYS = [
  "title",
  "subtitle",
  "intro",
  "slots",
  "epilogue",
] as const satisfies ReadonlyArray<keyof OpeningHours>;

export const openingHoursSlotSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1, "Le titre du créneau est requis"),
  detail: z.array(richTextRunSchema),
  highlight: z.boolean(),
});

export const openingHoursSchema = z.object({
  title: z.string().min(1, "Le titre est requis"),
  subtitle: z.string(),
  intro: z.array(richParagraphSchema),
  slots: z.array(openingHoursSlotSchema),
  epilogue: z.array(richParagraphSchema),
});

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

/**
 * Slots used to store the day (`label`) and the hours (`time_range`) apart,
 * shown as "{label} de {time_range}".
 */
const prepareSlotTitle = (record: Record<string, unknown>): string => {
  if (typeof record.title === "string") {
    return asTrimmedString(record.title);
  }

  return [asTrimmedString(record.label), asTrimmedString(record.time_range)]
    .filter((part) => {
      return part.length > 0;
    })
    .join(" de ");
};

/**
 * Slots used to store the audience and, for a highlighted slot, an underlined
 * text shown before it (`highlight_text`), as plain strings.
 */
const prepareSlotDetail = (record: Record<string, unknown>): RichParagraph => {
  if (record.detail !== undefined) {
    return prepareRichParagraph(record.detail);
  }

  const runs: RichTextRun[] = [];
  const highlightText = asTrimmedString(record.highlight_text);
  const audience = asTrimmedString(record.audience);

  if (record.highlight === true && highlightText.length > 0) {
    runs.push({ text: highlightText, underline: true, color: "highlighted" });
  }

  if (audience.length > 0) {
    runs.push({ text: runs.length > 0 ? ` ${audience}` : audience });
  }

  return prepareRichParagraph(runs);
};

const prepareOpeningHoursSlot = (
  raw: unknown,
  index: number,
): Record<string, unknown> => {
  const record = isRecord(raw) ? raw : {};

  return {
    id: asNonEmptyString(record.id) ?? `opening-hours-slot-${index}`,
    title: prepareSlotTitle(record),
    detail: prepareSlotDetail(record),
    highlight: record.highlight === true,
  };
};

/**
 * Intro and epilogue were plain strings before rich text, and a blank string
 * then showed the seed text: keep that for legacy values. A stored paragraph
 * list is the Admin's choice and is kept even when empty.
 */
const resolveRichBlock = (
  raw: unknown,
  seed: RichParagraph[],
): RichParagraph[] => {
  if (Array.isArray(raw)) {
    return prepareRichParagraphs(raw);
  }

  const prepared = prepareRichParagraphs(raw);

  return prepared.length > 0 ? prepared : seed;
};

const prepareOpeningHoursRecord = (
  record: Record<string, unknown>,
): Record<string, unknown> => {
  const slotsRaw = record.slots;

  return {
    title: asTrimmedString(record.title),
    subtitle: asTrimmedString(record.subtitle),
    intro: prepareRichParagraphs(record.intro),
    epilogue: prepareRichParagraphs(record.epilogue),
    slots: Array.isArray(slotsRaw)
      ? slotsRaw.map((slot, index) => {
          return prepareOpeningHoursSlot(slot, index);
        })
      : [],
  };
};

export const defaultOpeningHours = (seed: OpeningHours): OpeningHours => {
  return openingHoursSchema.parse(prepareOpeningHoursRecord(seed));
};

export const cloneOpeningHours = (value: OpeningHours): OpeningHours => {
  return {
    title: value.title,
    subtitle: value.subtitle,
    intro: cloneRichParagraphs(value.intro),
    epilogue: cloneRichParagraphs(value.epilogue),
    slots: value.slots.map((slot) => {
      return { ...slot, detail: cloneRichParagraph(slot.detail) };
    }),
  };
};

export const normaliseOpeningHours = (
  raw: unknown,
  seed: OpeningHours,
): OpeningHours => {
  if (!isRecord(raw)) {
    return defaultOpeningHours(seed);
  }

  const slotsRaw = raw.slots;
  const merged: Record<string, unknown> = {
    title: asNonEmptyString(raw.title) ?? seed.title,
    subtitle:
      typeof raw.subtitle === "string"
        ? asTrimmedString(raw.subtitle)
        : seed.subtitle,
    intro: resolveRichBlock(raw.intro, seed.intro),
    epilogue: resolveRichBlock(raw.epilogue, seed.epilogue),
    slots: Array.isArray(slotsRaw)
      ? slotsRaw.map((slot, index) => {
          return prepareOpeningHoursSlot(slot, index);
        })
      : seed.slots,
  };

  try {
    return openingHoursSchema.parse(merged);
  } catch {
    return defaultOpeningHours(seed);
  }
};

export const parseOpeningHours = (raw: unknown): OpeningHours => {
  const record = isRecord(raw) ? raw : {};

  return openingHoursSchema.parse(prepareOpeningHoursRecord(record));
};

export const hasOpeningHoursDocumentFields = (
  patch: Record<string, unknown>,
): boolean => {
  return OPENING_HOURS_FIELD_KEYS.every((key) => {
    return Object.hasOwn(patch, key);
  });
};
