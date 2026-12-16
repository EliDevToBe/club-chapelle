import { z } from "zod";
import {
  absoluteHttpUrlSchema,
  mailtoUrlSchema,
  siteRelativePathSchema,
} from "~~/shared/website/link-url.schema";

/**
 * Text colours an Admin may apply. Stored as semantic names, never CSS values, so
 * a theme change recolours existing content.
 */
export const TEXT_COLOR_PRESETS = ["primary", "highlighted", "white"] as const;

export type TextColorPreset = (typeof TEXT_COLOR_PRESETS)[number];

/** A stretch of paragraph text sharing the same inline formatting. */
export type RichTextRun = {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  highlight?: boolean;
  color?: TextColorPreset;
  /** Link target: absolute http(s) URL, `mailto:` address, or site path. */
  href?: string;
};

/** One paragraph: its runs in reading order. */
export type RichParagraph = RichTextRun[];

const LINK_HREF_ERROR =
  "Le lien doit commencer par https://, http://, mailto: ou / (chemin du site)";

/**
 * The message is repeated on each option because Zod reports the closest
 * option's issue rather than the union's.
 */
export const richTextLinkHrefSchema = z.union(
  [
    absoluteHttpUrlSchema(LINK_HREF_ERROR),
    mailtoUrlSchema(LINK_HREF_ERROR),
    siteRelativePathSchema(LINK_HREF_ERROR),
  ],
  { error: LINK_HREF_ERROR },
);

export const richTextRunSchema = z.object({
  text: z.string().min(1),
  bold: z.boolean().optional(),
  italic: z.boolean().optional(),
  underline: z.boolean().optional(),
  highlight: z.boolean().optional(),
  color: z.enum(TEXT_COLOR_PRESETS).optional(),
  href: richTextLinkHrefSchema.optional(),
});

export const richParagraphSchema = z.array(richTextRunSchema).min(1);

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null;
};

export const isTextColorPreset = (value: unknown): value is TextColorPreset => {
  return TEXT_COLOR_PRESETS.some((preset) => {
    return preset === value;
  });
};

const prepareRun = (raw: unknown): RichTextRun => {
  const record = isRecord(raw) ? raw : {};
  const run: RichTextRun = {
    text: typeof record.text === "string" ? record.text : "",
  };

  if (record.bold === true) {
    run.bold = true;
  }

  if (record.italic === true) {
    run.italic = true;
  }

  if (record.underline === true) {
    run.underline = true;
  }

  if (record.highlight === true) {
    run.highlight = true;
  }

  if (isTextColorPreset(record.color)) {
    run.color = record.color;
  }

  if (typeof record.href === "string" && record.href.trim().length > 0) {
    run.href = record.href.trim();
  }

  return run;
};

const hasSameFormatting = (left: RichTextRun, right: RichTextRun): boolean => {
  return (
    left.bold === right.bold &&
    left.italic === right.italic &&
    left.underline === right.underline &&
    left.highlight === right.highlight &&
    left.color === right.color &&
    left.href === right.href
  );
};

const mergeAdjacentRuns = (runs: RichTextRun[]): RichTextRun[] => {
  const merged: RichTextRun[] = [];

  for (const run of runs) {
    const previous = merged.at(-1);

    if (previous && hasSameFormatting(previous, run)) {
      previous.text += run.text;
    } else {
      merged.push({ ...run });
    }
  }

  return merged;
};

/** Trims the paragraph's outer whitespace; inner spacing between runs is kept. */
const trimParagraphEdges = (runs: RichTextRun[]): RichTextRun[] => {
  const trimmed = runs.map((run) => {
    return { ...run };
  });

  while (trimmed.length > 0) {
    const first = trimmed[0] as RichTextRun;
    first.text = first.text.trimStart();

    if (first.text.length > 0) {
      break;
    }

    trimmed.shift();
  }

  while (trimmed.length > 0) {
    const last = trimmed.at(-1) as RichTextRun;
    last.text = last.text.trimEnd();

    if (last.text.length > 0) {
      break;
    }

    trimmed.pop();
  }

  return trimmed;
};

/**
 * Normalises one stored or submitted paragraph. A plain string (the pre-rich-text
 * format) becomes a single unformatted run. Returns an empty array for a blank
 * paragraph so callers can drop it.
 */
export const prepareRichParagraph = (raw: unknown): RichParagraph => {
  if (typeof raw === "string") {
    const text = raw.trim();

    return text.length > 0 ? [{ text }] : [];
  }

  if (!Array.isArray(raw)) {
    return [];
  }

  const runs = raw
    .map((run) => {
      return prepareRun(run);
    })
    .filter((run) => {
      return run.text.length > 0;
    });

  return trimParagraphEdges(mergeAdjacentRuns(runs));
};

/**
 * Normalises a stored or submitted block of paragraphs and drops blank ones. A
 * plain string (the pre-rich-text format) becomes one unformatted paragraph.
 */
export const prepareRichParagraphs = (raw: unknown): RichParagraph[] => {
  const paragraphs = typeof raw === "string" ? [raw] : raw;

  if (!Array.isArray(paragraphs)) {
    return [];
  }

  return paragraphs
    .map((paragraph) => {
      return prepareRichParagraph(paragraph);
    })
    .filter((paragraph) => {
      return paragraph.length > 0;
    });
};

/**
 * Joins paragraphs into one, with a space between them: for single-line fields,
 * where a pasted line break must not split the content.
 */
export const joinRichParagraphs = (
  paragraphs: RichParagraph[],
): RichParagraph => {
  const runs = paragraphs.flatMap((paragraph, index) => {
    return index === 0 ? paragraph : [{ text: " " }, ...paragraph];
  });

  return prepareRichParagraph(runs);
};

export const cloneRichParagraph = (paragraph: RichParagraph): RichParagraph => {
  return paragraph.map((run) => {
    return { ...run };
  });
};

export const cloneRichParagraphs = (
  paragraphs: RichParagraph[],
): RichParagraph[] => {
  return paragraphs.map((paragraph) => {
    return cloneRichParagraph(paragraph);
  });
};
