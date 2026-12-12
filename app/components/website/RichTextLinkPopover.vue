<template>
  <!--
    Rendered in place (no portal) so the bubble toolbar stays open while the
    field has focus. The popover focuses the field on open and closes on Escape.
  -->
  <UPopover
    v-model:open="isOpen"
    :portal="false"
    :content="{ side: 'bottom', align: 'start' }"
  >
    <UTooltip :text="ui.copy.link">
      <UButton
        icon="i-ph-link-bold"
        color="neutral"
        variant="ghost"
        active-color="primary"
        active-variant="soft"
        size="sm"
        :active="hasLink"
        :disabled="isDisabled"
        :aria-label="ui.copy.link"
      />
    </UTooltip>

    <template #content>
      <form :class="ui.form" @submit.prevent="applyLink">
        <div :class="ui.row">
          <UInput
            v-model="url"
            size="sm"
            :class="ui.input"
            :placeholder="ui.copy.placeholder"
            :aria-label="ui.copy.inputAria"
            :aria-invalid="errorMessage !== ''"
          />
          <UButton
            type="submit"
            icon="i-ph-check-bold"
            color="primary"
            variant="soft"
            size="sm"
            :aria-label="ui.copy.apply"
          />
          <UButton
            v-if="hasLink"
            type="button"
            icon="i-ph-link-break-bold"
            color="error"
            variant="ghost"
            size="sm"
            :aria-label="ui.copy.remove"
            @click="removeLink"
          />
        </div>
        <p v-if="errorMessage" :class="ui.error" role="alert">
          {{ errorMessage }}
        </p>
      </form>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type { Editor } from "@tiptap/core";
import {
  isAllowedLinkHref,
  LINK_MARK,
  normaliseLinkInput,
} from "~/utils/rich-text-editor";

const props = defineProps<{
  editor: Editor;
}>();

const ui = {
  form: "flex flex-col gap-1 p-1",
  row: "flex items-center gap-1",
  input: "w-64",
  error: "max-w-72 px-1 text-xs text-error",
  copy: {
    link: "Lien",
    placeholder: "https://…, /page ou adresse e-mail",
    inputAria: "Adresse du lien",
    apply: "Appliquer le lien",
    remove: "Retirer le lien",
    invalid:
      "Le lien doit commencer par https://, http://, mailto: ou / (chemin du site).",
  },
};

const isOpen = ref(false);
const url = ref("");
const errorMessage = ref("");

const hasLink = computed((): boolean => {
  return props.editor.isActive(LINK_MARK);
});

const isDisabled = computed((): boolean => {
  return (
    !props.editor.isEditable ||
    (props.editor.state.selection.empty && !hasLink.value)
  );
});

watch(isOpen, (opened) => {
  if (!opened) {
    return;
  }

  const currentHref: unknown = props.editor.getAttributes(LINK_MARK).href;
  url.value = typeof currentHref === "string" ? currentHref : "";
  errorMessage.value = "";
});

const removeLink = (): void => {
  props.editor.chain().focus().extendMarkRange(LINK_MARK).unsetLink().run();
  isOpen.value = false;
};

const applyLink = (): void => {
  const href = normaliseLinkInput(url.value);

  if (href === "") {
    removeLink();
    return;
  }

  if (!isAllowedLinkHref(href)) {
    errorMessage.value = ui.copy.invalid;
    return;
  }

  props.editor
    .chain()
    .focus()
    .extendMarkRange(LINK_MARK)
    .setLink({ href })
    .run();
  isOpen.value = false;
};
</script>
