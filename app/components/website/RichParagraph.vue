<template>
  <p><RunNodes /></p>
</template>

<script setup lang="ts">
import { h, type VNode } from "vue";
import {
  RICH_TEXT_BOLD_CLASS,
  RICH_TEXT_HIGHLIGHT_CLASS,
  RICH_TEXT_ITALIC_CLASS,
  TEXT_COLOR_PRESET_OPTIONS,
} from "~/utils/rich-text-styles";
import type {
  RichParagraph,
  RichTextRun,
} from "~~/shared/website/rich-text.schema";

const props = defineProps<{
  paragraph: RichParagraph;
}>();

/** Text is passed as a child, never as HTML: Vue escapes it. */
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

  if (run.bold) {
    node = h("strong", { class: RICH_TEXT_BOLD_CLASS }, [node]);
  }

  if (run.highlight) {
    node = h("mark", { class: RICH_TEXT_HIGHLIGHT_CLASS }, [node]);
  }

  return node;
};

const RunNodes = (): (VNode | string)[] => {
  return props.paragraph.map((run) => {
    return renderRun(run);
  });
};
</script>
