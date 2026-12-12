import type { TextColorPreset } from "~~/shared/website/rich-text.schema";

/**
 * Classes for rich-text formatting, shared by the public renderer and the editor
 * so both look the same. Kept free of TipTap imports: visitors load this file,
 * the editor is only loaded for Admins.
 */
export const RICH_TEXT_HIGHLIGHT_CLASS =
  "bg-primary/15 text-highlighted box-decoration-clone";

export const RICH_TEXT_BOLD_CLASS = "font-bold";

export const RICH_TEXT_ITALIC_CLASS = "italic";

/** Always underlined so links are not told apart by colour alone. */
export const RICH_TEXT_LINK_CLASS =
  "text-primary underline underline-offset-4 decoration-1 hover:text-primary-800";

export const TEXT_COLOR_PRESET_OPTIONS: Record<
  TextColorPreset,
  { label: string; textClass: string }
> = {
  primary: { label: "Orange", textClass: "text-primary" },
  highlighted: { label: "Noir", textClass: "text-highlighted" },
};
