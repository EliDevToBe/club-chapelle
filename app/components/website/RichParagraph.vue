<template>
  <component :is="tag"><RunNodes /></component>
</template>

<script setup lang="ts">
import { h, type VNode } from "vue";
import {
  RICH_TEXT_BOLD_CLASS,
  RICH_TEXT_HIGHLIGHT_CLASS,
  RICH_TEXT_ITALIC_CLASS,
  RICH_TEXT_LINK_CLASS,
  RICH_TEXT_UNDERLINE_CLASS,
  TEXT_COLOR_PRESET_OPTIONS,
} from "~/utils/rich-text-styles";
import type {
  RichParagraph,
  RichTextRun,
} from "~~/shared/website/rich-text.schema";

const props = withDefaults(
  defineProps<{
    paragraph: RichParagraph;
    /** `span` to render the runs inside a line rather than as a paragraph. */
    tag?: "p" | "span";
  }>(),
  { tag: "p" },
);

// External sites open in a new tab; site paths and mailto: stay in this one.
const EXTERNAL_LINK_PATTERN = /^https?:\/\//i;

/**
 * Text is passed as a child, never as HTML: Vue escapes it. `href` was checked
 * against the allowed forms when the section was saved.
 */
const renderRun = (run: RichTextRun): VNode | string => {
  let node: VNode | string = run.text;

  if (run.color) {
    node = h(
      "span",
      { class: TEXT_COLOR_PRESET_OPTIONS[run.color].textClass },
      [node],
    );
  }

  if (run.italic) {
    node = h("em", { class: RICH_TEXT_ITALIC_CLASS }, [node]);
  }

  if (run.underline) {
    node = h("u", { class: RICH_TEXT_UNDERLINE_CLASS }, [node]);
  }

  if (run.bold) {
    node = h("strong", { class: RICH_TEXT_BOLD_CLASS }, [node]);
  }

  if (run.highlight) {
    node = h("mark", { class: RICH_TEXT_HIGHLIGHT_CLASS }, [node]);
  }

  if (run.href) {
    const isExternal = EXTERNAL_LINK_PATTERN.test(run.href);
    node = h(
      "a",
      {
        href: run.href,
        class: RICH_TEXT_LINK_CLASS,
        ...(isExternal && { target: "_blank", rel: "noopener noreferrer" }),
      },
      [node],
    );
  }

  return node;
};

const RunNodes = (): (VNode | string)[] => {
  return props.paragraph.map((run) => {
    return renderRun(run);
  });
};
</script>
