<template>
  <UEditor
    ref="editorRef"
    v-slot="{ editor }"
    v-model="doc"
    content-type="json"
    :starter-kit="starterKit"
    :extensions="extensions"
    :handlers="richTextToolbarHandlers"
    :image="false"
    :mention="false"
    :enable-input-rules="false"
    :enable-paste-rules="false"
    :editable="!disabled"
    :placeholder="placeholder"
    :aria-label="ariaLabel"
    :ui="{
      root: ui.root,
      base: [
        ui.base,
        singleLine ? ui.singleLineBase : ui.multiLineBase,
        hasReversedColor ? ui.reversedBase : '',
        surfaceClass ?? '',
      ],
    }"
  >
    <UEditorToolbar :editor="editor" :items="toolbarItems" layout="bubble">
      <template #link>
        <RichTextLinkPopover :editor="editor" />
      </template>
    </UEditorToolbar>
  </UEditor>
</template>

<script setup lang="ts">
import type { EditorToolbarItem } from "@nuxt/ui";
import type { JSONContent } from "@tiptap/core";
import RichTextLinkPopover from "~/components/website/RichTextLinkPopover.vue";
import {
  HighlightMark,
  isAllowedLinkHref,
  NON_BREAKING_SPACE_ACTION,
  NonBreakingSpace,
  richParagraphsToTiptapDoc,
  richTextToolbarHandlers,
  SingleLineKeymap,
  TEXT_COLOR_MARK,
  TextColorMark,
  tiptapDocToRichParagraphs,
  UNDERLINE_MARK,
} from "~/utils/rich-text-editor";
import {
  RICH_TEXT_LINK_CLASS,
  RICH_TEXT_UNDERLINE_CLASS,
  TEXT_COLOR_PRESET_OPTIONS,
} from "~/utils/rich-text-styles";
import {
  joinRichParagraphs,
  type RichParagraph,
  TEXT_COLOR_PRESETS,
  type TextColorPreset,
} from "~~/shared/website/rich-text.schema";

const props = defineProps<{
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  /** Darker editing surface, for editors placed in a light box. */
  hasReversedColor?: boolean;
  /** One line only: Enter adds nothing and the content stays one paragraph. */
  singleLine?: boolean;
  /**
   * Extra classes for the editing surface (text colour, ring), applied last so
   * the text looks as it will once published, e.g. white on a coloured band.
   */
  surfaceClass?: string;
  /** Colours left out of the colour menu, such as one that would not show on the background. */
  hiddenColors?: TextColorPreset[];
}>();

/**
 * Stored paragraphs for this row. Usually one; pressing Enter splits it, and the
 * extra paragraphs become their own rows on the next edit. With `singleLine`, at
 * most one.
 */
const paragraphs = defineModel<RichParagraph[]>({ required: true });

// Seeded once: the row is re-created (new key) whenever the form is re-hydrated.
const doc = ref<JSONContent>(richParagraphsToTiptapDoc(paragraphs.value));

watch(doc, (nextDoc) => {
  const nextParagraphs = tiptapDocToRichParagraphs(nextDoc);

  if (!props.singleLine || nextParagraphs.length <= 1) {
    paragraphs.value = nextParagraphs;
    return;
  }

  paragraphs.value = [joinRichParagraphs(nextParagraphs)];
});

const ui = {
  root: "w-full min-w-0",
  base: [
    "px-2.5 py-1.5 sm:px-2.5 text-base",
    "rounded-md ring ring-inset ring-accented focus:ring-2 focus:ring-primary",
    "[&_p]:leading-body",
  ].join(" "),
  multiLineBase: "min-h-16",
  singleLineBase: "py-0.5 sm:py-0.5",
  reversedBase: "bg-arc-grey-200",
  copy: {
    bold: "Gras",
    italic: "Italique",
    underline: "Souligné",
    highlight: "Surligner",
    color: "Couleur du texte",
    defaultColor: "Couleur par défaut",
    nonBreakingSpace: "Ne pas couper entre ces mots (Ctrl+Maj+Espace)",
  },
};

/**
 * Only paragraphs, text, bold, italic, underline and links stay on: anything
 * else typed or pasted would be dropped on save anyway, so the editor should
 * not offer it.
 * Links only accept the forms the server allows, and are never created from
 * typed or pasted URLs: an Admin adds them with the toolbar.
 */
const starterKit = {
  blockquote: false,
  bulletList: false,
  code: false,
  codeBlock: false,
  dropcursor: false,
  gapcursor: false,
  hardBreak: false,
  heading: false,
  horizontalRule: false,
  link: {
    autolink: false,
    linkOnPaste: false,
    openOnClick: false,
    isAllowedUri: (url: string) => {
      return isAllowedLinkHref(url);
    },
    HTMLAttributes: {
      target: null,
      rel: null,
      class: RICH_TEXT_LINK_CLASS,
    },
  },
  listItem: false,
  listKeymap: false,
  orderedList: false,
  strike: false,
  trailingNode: false,
  underline: {
    HTMLAttributes: { class: RICH_TEXT_UNDERLINE_CLASS },
  },
} as const;

const extensions = props.singleLine
  ? [HighlightMark, TextColorMark, NonBreakingSpace, SingleLineKeymap]
  : [HighlightMark, TextColorMark, NonBreakingSpace];

const toolbarItems: EditorToolbarItem<typeof richTextToolbarHandlers>[][] = [
  [
    {
      kind: "mark",
      mark: "bold",
      icon: "i-ph-text-b-bold",
      "aria-label": ui.copy.bold,
      tooltip: { text: ui.copy.bold },
    },
    {
      kind: "mark",
      mark: "italic",
      icon: "i-ph-text-italic-bold",
      "aria-label": ui.copy.italic,
      tooltip: { text: ui.copy.italic },
    },
    {
      kind: "mark",
      mark: UNDERLINE_MARK,
      icon: "i-ph-text-underline-bold",
      "aria-label": ui.copy.underline,
      tooltip: { text: ui.copy.underline },
    },
    { slot: "link" },
    {
      kind: "highlight",
      icon: "i-ph-highlighter-circle-bold",
      "aria-label": ui.copy.highlight,
      tooltip: { text: ui.copy.highlight },
    },
    {
      kind: NON_BREAKING_SPACE_ACTION,
      icon: "i-ph-arrows-in-line-horizontal-bold",
      "aria-label": ui.copy.nonBreakingSpace,
      tooltip: { text: ui.copy.nonBreakingSpace },
    },
  ],
  [
    {
      icon: "i-ph-palette-bold",
      "aria-label": ui.copy.color,
      tooltip: { text: ui.copy.color },
      content: { align: "start" },
      items: [
        ...TEXT_COLOR_PRESETS.filter((preset) => {
          return !props.hiddenColors?.includes(preset);
        }).map((preset) => {
          return {
            kind: TEXT_COLOR_MARK,
            color: preset,
            label: TEXT_COLOR_PRESET_OPTIONS[preset].label,
            icon: "i-ph-circle-fill",
            ui: {
              itemLeadingIcon: TEXT_COLOR_PRESET_OPTIONS[preset].swatchClass,
            },
          };
        }),
        {
          kind: TEXT_COLOR_MARK,
          color: null,
          label: ui.copy.defaultColor,
          icon: "i-ph-eraser-bold",
        },
      ],
    },
  ],
];

type EditorRef = {
  editor?: { setEditable: (editable: boolean) => void };
};

const editorRef = useTemplateRef<EditorRef>("editorRef");

// `editable` is only read when the editor is created; keep it in sync while saving.
watch(
  () => {
    return props.disabled;
  },
  (disabled) => {
    editorRef.value?.editor?.setEditable(!disabled);
  },
);
</script>
