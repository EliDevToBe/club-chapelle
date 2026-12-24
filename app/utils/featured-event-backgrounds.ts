import type { FeaturedEventBackground } from "~~/shared/website/featured-event.schema";
import type { TextColorPreset } from "~~/shared/website/rich-text.schema";

type FeaturedEventBackgroundStyle = {
  label: string;
  /** Band colour, from the shared section tones. */
  tone: "white" | "muted";
  /** Extra classes on the section, such as a texture. */
  sectionClass: string;
  /** Published text, and the editor surface while editing. */
  textClass: string;
  /** Overrides on the outline button. */
  ctaClass: string;
  /** Ring of the editing surface, readable on the band. */
  editorRingClass: string;
  /** Text colour that would not show on this band. */
  hiddenColors: TextColorPreset[];
  /** Swatch in the edit bar. */
  swatchClass: string;
};

/**
 * The texture is tiled at its own size, in its own colours: the brand orange is
 * kept as supplied, with no darkening layer. White text on it is about 3.3:1 on
 * average and 3:1 on its lightest grain, below the 4.5:1 AA level for body text.
 */
const ORANGE_TEXTURE_CLASS =
  "bg-[url('/textures/orange-texture350-zoom.webp')] bg-repeat bg-size-[125px_125px]";

export const FEATURED_EVENT_BACKGROUND_STYLES: Record<
  FeaturedEventBackground,
  FeaturedEventBackgroundStyle
> = {
  white: {
    label: "Blanc",
    tone: "white",
    sectionClass: "",
    textClass: "text-primary font-medium",
    ctaClass: "",
    editorRingClass: "",
    hiddenColors: ["white"],
    swatchClass: "bg-white",
  },
  light_grey: {
    label: "Gris clair",
    tone: "muted",
    sectionClass: "",
    textClass: "text-highlighted font-medium",
    ctaClass: "",
    editorRingClass: "ring-arc-grey-400",
    hiddenColors: ["white"],
    swatchClass: "bg-muted",
  },
  orange_texture: {
    label: "Orange texturé",
    tone: "white",
    sectionClass: ORANGE_TEXTURE_CLASS,
    textClass: "text-white font-medium",
    ctaClass: "text-white ring-white hover:bg-white/10",
    editorRingClass: "ring-white/60 focus:ring-white",
    hiddenColors: ["primary"],
    swatchClass: ORANGE_TEXTURE_CLASS,
  },
};
