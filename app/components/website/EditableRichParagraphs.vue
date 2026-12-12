<template>
  <RichParagraphEditor
    v-if="isEditing"
    v-model="paragraphs"
    :disabled="disabled"
    :placeholder="placeholder"
    :aria-label="ariaLabel"
    :has-reversed-color="hasReversedColor"
  />
  <template v-else>
    <RichParagraph
      v-for="(paragraph, paragraphIndex) in viewParagraphs"
      :key="`paragraph-${paragraphIndex}`"
      :paragraph="paragraph"
    />
  </template>
</template>

<script setup lang="ts">
import RichParagraph from "~/components/website/RichParagraph.vue";
import type { RichParagraph as RichParagraphContent } from "~~/shared/website/rich-text.schema";

/**
 * A free-text block (one or more paragraphs) inside a structured section: read
 * view for visitors, a single rich-text editor while an Admin edits. Enter in
 * the editor starts a new paragraph.
 */
defineProps<{
  isEditing: boolean;
  viewParagraphs: RichParagraphContent[];
  disabled?: boolean;
  placeholder?: string;
  ariaLabel?: string;
  /** Darker editing surface, for blocks placed in a light box. */
  hasReversedColor?: boolean;
}>();

const paragraphs = defineModel<RichParagraphContent[]>({ required: true });

// The TipTap editor is only downloaded once an Admin starts editing.
const RichParagraphEditor = defineAsyncComponent(() => {
  return import("~/components/website/RichParagraphEditor.vue");
});
</script>
