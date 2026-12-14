import type { TextColorPreset } from "~~/shared/website/rich-text.schema";

/**
 * Classes for rich-text formatting, shared by the public renderer and the editor
 * so both look the same. Kept free of TipTap imports: visitors load this file,
 * the editor is only loaded for Admins.
 */
export const RICH_TEXT_HIGHLIGHT_CLASS =
  "bg-primary/15 text-highlighted box-decoration-clone";

/**
 * Editor only: a faint dot over each non-breaking space, so an Admin can see
 * where words are bound. Positioned absolutely, so it does not move the text.
 */
export const NON_BREAKING_SPACE_MARKER_CLASS =
  "relative after:pointer-events-none after:absolute after:inset-x-0 after:text-center after:text-dimmed after:content-['·']";

export const RICH_TEXT_BOLD_CLASS = "font-bold";

export const RICH_TEXT_ITALIC_CLASS = "italic";

/** Always visible, unlike links, which are only underlined on hover or focus. */
export const RICH_TEXT_UNDERLINE_CLASS = "underline";

/** Underlined on hover, and on keyboard focus so tabbing shows the same cue. */
export const RICH_TEXT_LINK_CLASS =
  "text-primary underline-offset-4 decoration-1.5 hover:underline hover:text-primary-800 focus-visible:underline font-bold";

export const TEXT_COLOR_PRESET_OPTIONS: Record<
  TextColorPreset,
  { label: string; textClass: string }
> = {
  primary: { label: "Orange", textClass: "text-primary" },
  highlighted: { label: "Noir", textClass: "text-highlighted" },
};
