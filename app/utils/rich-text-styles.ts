import type { TextColorPreset } from "~~/shared/website/rich-text.schema";

/**
 * Classes for rich-text formatting, shared by the public renderer and the editor
 * so both look the same. Kept free of TipTap imports: visitors load this file,
 * the editor is only loaded for Admins.
 */
export const RICH_TEXT_HIGHLIGHT_CLASS =
  "bg-primary/15 text-highlighted box-decoration-clone";

/**
 * Editor only: a small arc under each non-breaking space and each bound hyphen
 * (the « keep together » mark of proofreading), so an Admin can see where words
 * are bound. A drawn shape, not a character, so it cannot be mistaken for text
 * such as the middle dot of « archers·ères ». Positioned absolutely, so it does
 * not move the text.
 */
export const BINDING_MARKER_CLASS =
  "relative after:pointer-events-none after:absolute after:-inset-x-[0.08em] after:-bottom-[0.1em] after:h-[0.3em] after:rounded-b-full after:border-b-[1.5px] after:border-primary/60 after:content-['']";

export const RICH_TEXT_BOLD_CLASS = "font-bold";

export const RICH_TEXT_ITALIC_CLASS = "italic";

/** Always visible, unlike links, which are only underlined on hover or focus. */
export const RICH_TEXT_UNDERLINE_CLASS = "underline";

/** Underlined on hover, and on keyboard focus so tabbing shows the same cue. */
export const RICH_TEXT_LINK_CLASS =
  "text-primary underline-offset-4 decoration-1.5 hover:underline hover:text-primary-800 focus-visible:underline font-bold";

/**
 * `swatchClass` colours the dot in the editor's colour menu: the white dot gets a
 * thin dark outline so it shows on the white menu.
 */
export const TEXT_COLOR_PRESET_OPTIONS: Record<
  TextColorPreset,
  { label: string; textClass: string; swatchClass: string }
> = {
  primary: {
    label: "Orange",
    textClass: "text-primary",
    swatchClass: "text-primary",
  },
  highlighted: {
    label: "Noir",
    textClass: "text-highlighted",
    swatchClass: "text-highlighted",
  },
  white: {
    label: "Blanc",
    textClass: "text-white",
    swatchClass: "text-white drop-shadow-[0_0_1px_rgb(0_0_0/0.7)]",
  },
};
