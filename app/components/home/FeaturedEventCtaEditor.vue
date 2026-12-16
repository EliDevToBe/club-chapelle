<template>
  <UPopover v-model:open="isOpen" :content="{ side: 'bottom', align: 'start' }">
    <UButton
      v-if="hasButton"
      variant="outline"
      size="lg"
      trailing-icon="i-ph-pencil-simple-duotone"
      :label="label"
      :disabled="disabled"
      :aria-label="`${ui.copy.editAria} : ${label}`"
      :class="[ui.button, buttonClass]"
    />
    <UButton
      v-else
      variant="outline"
      size="lg"
      icon="i-ph-plus-bold"
      :label="ui.copy.add"
      :disabled="disabled"
      :class="[ui.button, ui.placeholder, buttonClass]"
    />

    <template #content>
      <form :class="ui.form" @submit.prevent="apply">
        <UFormField :label="ui.copy.label">
          <UInput v-model="labelDraft" size="sm" class="w-full" />
        </UFormField>
        <UFormField :label="ui.copy.url" :hint="ui.copy.urlHint">
          <UInput
            v-model="urlDraft"
            size="sm"
            class="w-full"
            :aria-invalid="errorMessage !== ''"
          />
        </UFormField>
        <p v-if="errorMessage" :class="ui.error" role="alert">
          {{ errorMessage }}
        </p>
        <div :class="ui.actions">
          <UButton
            v-if="hasButton"
            type="button"
            color="error"
            variant="ghost"
            size="sm"
            icon="i-ph-trash-duotone"
            :label="ui.copy.remove"
            @click="remove"
          />
          <UButton
            type="submit"
            color="primary"
            size="sm"
            icon="i-ph-check-bold"
            :label="ui.copy.apply"
          />
        </div>
      </form>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import { featuredEventCtaUrlSchema } from "~~/shared/website/featured-event.schema";

/**
 * The event's button, edited where it sits: a click opens its label and link.
 * Both are set together, since the button only shows with both.
 */
defineProps<{
  disabled?: boolean;
  /** Colour overrides for the current background. */
  buttonClass?: string;
}>();

const label = defineModel<string>("label", { required: true });
const url = defineModel<string>("url", { required: true });

const ui = {
  button: "min-h-10 w-fit",
  placeholder: "border border-dashed border-current ring-0",
  form: "flex w-80 flex-col gap-3 p-3",
  error: "text-xs text-error",
  actions: "flex justify-end gap-2",
  copy: {
    editAria: "Modifier le bouton",
    add: "Ajouter un bouton",
    label: "Libellé du bouton",
    url: "Lien du bouton",
    urlHint: "https://… ou /chemin",
    remove: "Retirer",
    apply: "Appliquer",
    bothRequired: "Renseignez le libellé et le lien, ou aucun des deux.",
    invalidUrl:
      "Le lien du bouton doit commencer par https://, http:// ou / (chemin du site).",
  },
};

const isOpen = ref(false);
const labelDraft = ref("");
const urlDraft = ref("");
const errorMessage = ref("");

const hasButton = computed((): boolean => {
  return label.value !== "" && url.value !== "";
});

watch(isOpen, (opened) => {
  if (!opened) {
    return;
  }

  labelDraft.value = label.value;
  urlDraft.value = url.value;
  errorMessage.value = "";
});

const remove = (): void => {
  label.value = "";
  url.value = "";
  isOpen.value = false;
};

const apply = (): void => {
  const nextLabel = labelDraft.value.trim();
  const nextUrl = urlDraft.value.trim();

  if ((nextLabel === "") !== (nextUrl === "")) {
    errorMessage.value = ui.copy.bothRequired;
    return;
  }

  if (!featuredEventCtaUrlSchema.safeParse(nextUrl).success) {
    errorMessage.value = ui.copy.invalidUrl;
    return;
  }

  label.value = nextLabel;
  url.value = nextUrl;
  isOpen.value = false;
};
</script>
