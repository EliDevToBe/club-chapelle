export type ContentImage = {
  src: string;
  alt: string;
};

export type ContentImageRatio = "portrait" | "square" | "landscape" | "wide";

export type ContentStory = {
  title: string;
  /** Short category shown in the meta line, e.g. "Salle" or "Championnat". */
  kicker: string;
  /** ISO date (YYYY-MM-DD). */
  publishedOn: string;
  paragraphs: string[];
  /** At least one image; several are shown as a carousel. */
  images: ContentImage[];
  /** Overrides the photo frame's ratio, which otherwise comes from the story's variant. */
  imageRatio?: ContentImageRatio;
};

/**
 * The editorial pattern of a content page: each story takes the next variant, and the
 * sequence starts again after the last one.
 */
export const CONTENT_STORY_VARIANTS = [
  "portrait",
  "panorama",
  "offset",
  "night",
] as const;

export type ContentStoryVariant = (typeof CONTENT_STORY_VARIANTS)[number];
