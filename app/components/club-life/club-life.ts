import type { ContentImage } from "~/components/content/content-story";

export type ClubLifeChapter = {
  /** Short theme shown above the title. */
  kicker: string;
  title: string;
  paragraphs: string[];
  image: ContentImage;
  /** Object-position class: the part of the photo to keep when a narrow frame crops it. */
  imageFocusClass: string;
};

export type ClubLifeValue = {
  label: string;
  text: string;
};

export type ClubLifeStep = {
  title: string;
  text: string;
};

export type ClubLifeMoment = {
  title: string;
  text: string;
  image: ContentImage;
};
