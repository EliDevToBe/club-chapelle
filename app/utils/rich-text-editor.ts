import {
  type Editor,
  Extension,
  type JSONContent,
  Mark,
  mergeAttributes,
} from "@tiptap/core";
import {
  RICH_TEXT_HIGHLIGHT_CLASS,
  TEXT_COLOR_PRESET_OPTIONS,
} from "~/utils/rich-text-styles";
import {
  isTextColorPreset,
  type RichParagraph,
  type RichTextRun,
  richTextLinkHrefSchema,
  type TextColorPreset,
} from "~~/shared/website/rich-text.schema";

/**
 * Editor-only rich-text helpers: TipTap marks for the formats an Admin may apply,
 * and the conversion between TipTap documents and stored paragraphs. Import this
 * only from the editor, never from public rendering.
 */

export const LINK_MARK = "link" as const;
export const UNDERLINE_MARK = "underline" as const;
export const HIGHLIGHT_MARK = "highlight" as const;
export const TEXT_COLOR_MARK = "textColor" as const;

export const HighlightMark = Mark.create({
  name: HIGHLIGHT_MARK,

  parseHTML() {
    return [{ tag: "mark" }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "mark",
      mergeAttributes(HTMLAttributes, { class: RICH_TEXT_HIGHLIGHT_CLASS }),
      0,
    ];
  },
});

/**
 * Only preset names are accepted, so colours pasted from elsewhere (inline
 * `style="color: …"`) are not picked up.
 */
export const TextColorMark = Mark.create({
  name: TEXT_COLOR_MARK,

  addAttributes() {
    return {
      color: {
        default: null,
        parseHTML: (element) => {
          const color = element.getAttribute("data-color");

          return isTextColorPreset(color) ? color : null;
        },
        renderHTML: () => {
          return {};
        },
      },
    };
  },

  parseHTML() {
    return [
      {
        tag: "span[data-color]",
        getAttrs: (element) => {
          return isTextColorPreset(element.getAttribute("data-color"))
            ? null
            : false;
        },
      },
    ];
  },

  renderHTML({ mark, HTMLAttributes }) {
    const color: unknown = mark.attrs.color;
    const attributes = isTextColorPreset(color)
      ? {
          "data-color": color,
          class: TEXT_COLOR_PRESET_OPTIONS[color].textClass,
        }
      : {};

    return ["span", mergeAttributes(HTMLAttributes, attributes), 0];
  },
});

/**
 * For single-line fields: Enter adds nothing. Pasted line breaks can still split
 * the document; `joinRichParagraphs` merges it back when it is read.
 */
export const SingleLineKeymap = Extension.create({
  name: "singleLineKeymap",

  addKeyboardShortcuts() {
    const ignore = () => {
      return true;
    };

    return { Enter: ignore, "Shift-Enter": ignore, "Mod-Enter": ignore };
  },
});

/** Same rule as the server, so a link the editor accepts is not refused on save. */
export const isAllowedLinkHref = (href: unknown): href is string => {
  return richTextLinkHrefSchema.safeParse(href).success;
};

// A bare address such as "club@example.com".
const BARE_EMAIL_PATTERN = /^[^\s@/\\:]+@[^\s@/\\]+\.[^\s@/\\]+$/;

// A bare domain such as "www.example.com" or "example.com/page".
const BARE_DOMAIN_PATTERN = /^[^\s/\\:@]+\.[^\s/\\:@]+(\/\S*)?$/;

/**
 * Completes what an Admin typically types in the link field: a bare e-mail
 * address gets `mailto:`, a bare domain gets `https://`. Anything else is kept
 * as typed and checked by `isAllowedLinkHref`.
 */
export const normaliseLinkInput = (input: string): string => {
  const trimmed = input.trim();

  if (BARE_EMAIL_PATTERN.test(trimmed)) {
    return `mailto:${trimmed}`;
  }

  if (BARE_DOMAIN_PATTERN.test(trimmed)) {
    return `https://${trimmed}`;
  }

  return trimmed;
};

const toRun = (node: JSONContent): RichTextRun | null => {
  if (node.type !== "text" || !node.text) {
    return null;
  }

  const run: RichTextRun = { text: node.text };

  for (const mark of node.marks ?? []) {
    if (mark.type === "bold") {
      run.bold = true;
    } else if (mark.type === "italic") {
      run.italic = true;
    } else if (mark.type === UNDERLINE_MARK) {
      run.underline = true;
    } else if (mark.type === HIGHLIGHT_MARK) {
      run.highlight = true;
    } else if (
      mark.type === TEXT_COLOR_MARK &&
      isTextColorPreset(mark.attrs?.color)
    ) {
      run.color = mark.attrs.color;
    } else if (mark.type === LINK_MARK && isAllowedLinkHref(mark.attrs?.href)) {
      run.href = mark.attrs.href;
    }
  }

  return run;
};

/**
 * Converts one editor document into stored paragraphs. Each top-level paragraph
 * node becomes its own paragraph (pressing Enter splits it); other nodes and
 * marks the stored format does not support are dropped.
 */
export const tiptapDocToRichParagraphs = (
  doc: JSONContent,
): RichParagraph[] => {
  return (doc.content ?? [])
    .filter((node) => {
      return node.type === "paragraph";
    })
    .map((paragraph) => {
      return (paragraph.content ?? [])
        .map((node) => {
          return toRun(node);
        })
        .filter((run): run is RichTextRun => {
          return run !== null;
        });
    })
    .filter((runs) => {
      return runs.length > 0;
    });
};

const toMarks = (run: RichTextRun): NonNullable<JSONContent["marks"]> => {
  const marks: NonNullable<JSONContent["marks"]> = [];

  if (run.bold) {
    marks.push({ type: "bold" });
  }

  if (run.italic) {
    marks.push({ type: "italic" });
  }

  if (run.underline) {
    marks.push({ type: UNDERLINE_MARK });
  }

  if (run.highlight) {
    marks.push({ type: HIGHLIGHT_MARK });
  }

  if (run.color) {
    marks.push({ type: TEXT_COLOR_MARK, attrs: { color: run.color } });
  }

  if (run.href) {
    marks.push({ type: LINK_MARK, attrs: { href: run.href } });
  }

  return marks;
};

const toParagraphNode = (paragraph: RichParagraph): JSONContent => {
  return {
    type: "paragraph",
    content: paragraph.map((run) => {
      const marks = toMarks(run);

      return marks.length > 0
        ? { type: "text", text: run.text, marks }
        : { type: "text", text: run.text };
    }),
  };
};

/** Builds an editor document; no paragraphs gives one empty line to type into. */
export const richParagraphsToTiptapDoc = (
  paragraphs: RichParagraph[],
): JSONContent => {
  return {
    type: "doc",
    content:
      paragraphs.length > 0
        ? paragraphs.map((paragraph) => {
            return toParagraphNode(paragraph);
          })
        : [{ type: "paragraph" }],
  };
};

/** Toolbar actions for the custom marks, in the shape `UEditor` expects. */
export const richTextToolbarHandlers = {
  [HIGHLIGHT_MARK]: {
    canExecute: (editor: Editor) => {
      return editor.can().toggleMark(HIGHLIGHT_MARK);
    },
    execute: (editor: Editor) => {
      return editor.chain().focus().toggleMark(HIGHLIGHT_MARK);
    },
    isActive: (editor: Editor) => {
      return editor.isActive(HIGHLIGHT_MARK);
    },
  },
  [TEXT_COLOR_MARK]: {
    canExecute: (editor: Editor, command?: TextColorCommand) => {
      return command?.color
        ? editor.can().setMark(TEXT_COLOR_MARK, { color: command.color })
        : editor.can().unsetMark(TEXT_COLOR_MARK);
    },
    execute: (editor: Editor, command?: TextColorCommand) => {
      return command?.color
        ? editor
            .chain()
            .focus()
            .setMark(TEXT_COLOR_MARK, { color: command.color })
        : editor.chain().focus().unsetMark(TEXT_COLOR_MARK);
    },
    isActive: (editor: Editor, command?: TextColorCommand) => {
      return command?.color
        ? editor.isActive(TEXT_COLOR_MARK, { color: command.color })
        : false;
    },
  },
};

type TextColorCommand = {
  /** `null` clears the colour back to the paragraph's default. */
  color: TextColorPreset | null;
};
