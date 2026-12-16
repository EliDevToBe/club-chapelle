import { z } from "zod";
import {
  asNonEmptyString,
  asTrimmedString,
} from "~~/shared/utils/base-string.helper";
import {
  absoluteHttpUrlSchema,
  siteRelativePathSchema,
} from "~~/shared/website/link-url.schema";
import {
  cloneRichParagraphs,
  prepareRichParagraphs,
  type RichParagraph,
  richParagraphSchema,
} from "~~/shared/website/rich-text.schema";

/**
 * Section backgrounds an Admin may pick. Stored by name, never as a CSS value or
 * image URL: each name comes with text and button colours chosen to stay
 * readable on it.
 */
export const FEATURED_EVENT_BACKGROUNDS = [
  "white",
  "light_grey",
  "orange_texture",
] as const;

export type FeaturedEventBackground =
  (typeof FEATURED_EVENT_BACKGROUNDS)[number];

/** Events stored before the background choice keep the original look. */
export const DEFAULT_FEATURED_EVENT_BACKGROUND: FeaturedEventBackground =
  "white";

export const isFeaturedEventBackground = (
  value: unknown,
): value is FeaturedEventBackground => {
  return FEATURED_EVENT_BACKGROUNDS.some((background) => {
    return background === value;
  });
};

export type FeaturedEvent = {
  enabled: boolean;
  background: FeaturedEventBackground;
  title: string;
  image_url: string;
  image_alt: string;
  paragraphs: RichParagraph[];
  cta_label: string;
  cta_url: string;
};

export const FEATURED_EVENT_FIELD_KEYS = [
  "enabled",
  "background",
  "title",
  "image_url",
  "image_alt",
  "paragraphs",
  "cta_label",
  "cta_url",
] as const satisfies ReadonlyArray<keyof FeaturedEvent>;

const IMAGE_URL_ERROR =
  "L'URL de l'image doit commencer par https:// ou http://";

const CTA_URL_ERROR =
  "Le lien du bouton doit commencer par https://, http:// ou / (chemin du site)";

/**
 * Both URLs end up in `href` / `src` attributes, so only `http:` / `https:`
 * absolute URLs (and, for the CTA, site-relative paths) are accepted: no
 * `javascript:`, `data:`, protocol-relative `//host`, or any other scheme.
 * The message is repeated on each option because Zod reports the closest
 * option's issue rather than the union's when only one option is a string
 * format check.
 */
export const featuredEventImageUrlSchema = z.union(
  [
    z.literal("", { error: IMAGE_URL_ERROR }),
    absoluteHttpUrlSchema(IMAGE_URL_ERROR),
  ],
  { error: IMAGE_URL_ERROR },
);

export const featuredEventCtaUrlSchema = z.union(
  [
    z.literal("", { error: CTA_URL_ERROR }),
    absoluteHttpUrlSchema(CTA_URL_ERROR),
    siteRelativePathSchema(CTA_URL_ERROR),
  ],
  { error: CTA_URL_ERROR },
);

export const featuredEventSchema = z.object({
  enabled: z.boolean({ error: "L'état d'affichage est invalide" }),
  background: z.enum(FEATURED_EVENT_BACKGROUNDS, {
    error: "Le fond choisi est invalide",
  }),
  title: z.string().min(1, "Le titre est requis"),
  image_url: featuredEventImageUrlSchema,
  image_alt: z.string(),
  paragraphs: z.array(richParagraphSchema),
  cta_label: z.string(),
  cta_url: featuredEventCtaUrlSchema,
});

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

/** Plain-string paragraphs (the pre-rich-text format) become unformatted runs. */
const prepareParagraphs = (raw: unknown[]): RichParagraph[] => {
  return prepareRichParagraphs(raw);
};

const prepareFeaturedEventRecord = (
  record: Record<string, unknown>,
): Record<string, unknown> => {
  const paragraphsRaw = record.paragraphs;

  return {
    enabled: record.enabled,
    background: record.background,
    title: asTrimmedString(record.title),
    image_url: asTrimmedString(record.image_url),
    image_alt: asTrimmedString(record.image_alt),
    paragraphs: Array.isArray(paragraphsRaw)
      ? prepareParagraphs(paragraphsRaw)
      : [],
    cta_label: asTrimmedString(record.cta_label),
    cta_url: asTrimmedString(record.cta_url),
  };
};

export const defaultFeaturedEvent = (seed: FeaturedEvent): FeaturedEvent => {
  return featuredEventSchema.parse(prepareFeaturedEventRecord(seed));
};

export const cloneFeaturedEvent = (value: FeaturedEvent): FeaturedEvent => {
  return {
    enabled: value.enabled,
    background: value.background,
    title: value.title,
    image_url: value.image_url,
    image_alt: value.image_alt,
    paragraphs: cloneRichParagraphs(value.paragraphs),
    cta_label: value.cta_label,
    cta_url: value.cta_url,
  };
};

const stringOrSeed = (value: unknown, fallback: string): string => {
  if (typeof value !== "string") {
    return fallback;
  }

  return value.trim();
};

export const normaliseFeaturedEvent = (
  raw: unknown,
  seed: FeaturedEvent,
): FeaturedEvent => {
  if (!isRecord(raw)) {
    return defaultFeaturedEvent(seed);
  }

  const paragraphsRaw = raw.paragraphs;
  const merged: Record<string, unknown> = {
    enabled: typeof raw.enabled === "boolean" ? raw.enabled : seed.enabled,
    background: isFeaturedEventBackground(raw.background)
      ? raw.background
      : seed.background,
    title: asNonEmptyString(raw.title) ?? seed.title,
    image_url: stringOrSeed(raw.image_url, seed.image_url),
    image_alt: stringOrSeed(raw.image_alt, seed.image_alt),
    paragraphs: Array.isArray(paragraphsRaw)
      ? prepareParagraphs(paragraphsRaw)
      : seed.paragraphs,
    cta_label: stringOrSeed(raw.cta_label, seed.cta_label),
    cta_url: stringOrSeed(raw.cta_url, seed.cta_url),
  };

  try {
    return featuredEventSchema.parse(merged);
  } catch {
    return defaultFeaturedEvent(seed);
  }
};

export const parseFeaturedEvent = (raw: unknown): FeaturedEvent => {
  const record = isRecord(raw) ? raw : {};

  return featuredEventSchema.parse(prepareFeaturedEventRecord(record));
};

/** What visitors receive: a hidden event exposes no content in the public API or SSR payload. */
export const toPublicFeaturedEvent = (event: FeaturedEvent): FeaturedEvent => {
  if (event.enabled) {
    return cloneFeaturedEvent(event);
  }

  return {
    enabled: false,
    background: DEFAULT_FEATURED_EVENT_BACKGROUND,
    title: "",
    image_url: "",
    image_alt: "",
    paragraphs: [],
    cta_label: "",
    cta_url: "",
  };
};

export const hasFeaturedEventDocumentFields = (
  patch: Record<string, unknown>,
): boolean => {
  return FEATURED_EVENT_FIELD_KEYS.every((key) => {
    return Object.hasOwn(patch, key);
  });
};
