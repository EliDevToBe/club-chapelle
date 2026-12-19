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
            :model-value="documentDraft ? documentDraft.name : urlDraft"
            size="sm"
            class="w-full"
            :disabled="documentDraft !== null"
            :aria-invalid="errorMessage !== ''"
            @update:model-value="urlDraft = String($event)"
          />
        </UFormField>
        <div :class="ui.document">
          <div :class="ui.row">
            <UButton
              type="button"
              color="neutral"
              variant="outline"
              size="sm"
              icon="i-ph-upload-simple-duotone"
              :label="documentDraft ? ui.copy.replaceFile : ui.copy.chooseFile"
              @click="fileInput?.click()"
            />
            <UButton
              v-if="documentDraft"
              type="button"
              color="neutral"
              variant="ghost"
              size="sm"
              icon="i-ph-x-bold"
              :label="ui.copy.removeFile"
              @click="documentDraft = null"
            />
          </div>
          <input
            ref="fileInput"
            type="file"
            class="hidden"
            :accept="FEATURED_EVENT_DOCUMENT_ACCEPT"
            @change="pickFile"
          />
          <p :class="ui.note">
            <template v-if="documentDraft">
              <UIcon name="i-ph-clock-duotone" class="size-4 shrink-0" />
              <span>
                <strong>{{ documentDraft.name }}</strong>
                {{ ui.copy.pendingNote }}
              </span>
            </template>
            <span v-else>{{ ui.copy.fileHint }}</span>
          </p>
        </div>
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
import {
  FEATURED_EVENT_DOCUMENT_ACCEPT,
  FEATURED_EVENT_DOCUMENT_MAX_BYTES,
  isAcceptedFeaturedEventDocumentType,
} from "~~/shared/website/featured-event-document";

/**
 * The event's button, edited where it sits: a click opens its label and link.
 * Both are set together, since the button only shows with both. The link may
 * instead be a file from this device: it is uploaded on save, and its URL then
 * becomes the link.
 */
defineProps<{
  disabled?: boolean;
  /** Colour overrides for the current background. */
  buttonClass?: string;
}>();

const label = defineModel<string>("label", { required: true });
const url = defineModel<string>("url", { required: true });
/** File chosen on this device, uploaded on save. Takes over from `url`. */
const pendingDocument = defineModel<File | null>("pendingDocument", {
  required: true,
});

const ui = {
  button: "min-h-10 w-fit",
  placeholder: "border border-dashed border-current ring-0",
  form: "flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3",
  document: "flex flex-col gap-1.5",
  row: "flex flex-wrap items-center gap-2",
  note: "flex items-start gap-1.5 text-xs text-muted",
  error: "text-xs text-error",
  actions: "flex justify-end gap-2",
  copy: {
    editAria: "Modifier le bouton",
    add: "Ajouter un bouton",
    label: "Libellé du bouton",
    url: "Lien du bouton",
    urlHint: "https://… ou /chemin",
    chooseFile: "Envoyer un fichier",
    replaceFile: "Changer de fichier",
    removeFile: "Retirer le fichier",
    fileHint:
      "Ou envoyez un fichier : PDF, JPEG, PNG ou WebP, 4 Mo maximum. Il remplace le précédent.",
    pendingNote:
      "sera envoyé à l'enregistrement de l'événement, et deviendra le lien du bouton.",
    remove: "Retirer",
    apply: "Appliquer",
    bothRequired: "Renseignez le libellé et le lien, ou aucun des deux.",
    labelRequired: "Renseignez le libellé du bouton.",
    invalidUrl:
      "Le lien du bouton doit commencer par https://, http:// ou / (chemin du site).",
    wrongType:
      "Format non pris en charge : choisissez un PDF, JPEG, PNG ou WebP.",
    tooLarge: "Fichier trop lourd : 4 Mo maximum.",
  },
};

const isOpen = ref(false);
const labelDraft = ref("");
const urlDraft = ref("");
const documentDraft = ref<File | null>(null);
const errorMessage = ref("");
const fileInput = useTemplateRef<HTMLInputElement>("fileInput");

const hasButton = computed((): boolean => {
  return (
    label.value !== "" && (url.value !== "" || pendingDocument.value !== null)
  );
});

watch(isOpen, (opened) => {
  if (!opened) {
    return;
  }

  labelDraft.value = label.value;
  urlDraft.value = url.value;
  documentDraft.value = pendingDocument.value;
  errorMessage.value = "";
});

const pickFile = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  // Lets the same file be picked again after a removal.
  input.value = "";

  if (!file) {
    return;
  }

  if (!isAcceptedFeaturedEventDocumentType(file.type)) {
    errorMessage.value = ui.copy.wrongType;
    return;
  }

  if (file.size > FEATURED_EVENT_DOCUMENT_MAX_BYTES) {
    errorMessage.value = ui.copy.tooLarge;
    return;
  }

  errorMessage.value = "";
  documentDraft.value = file;
};

const remove = (): void => {
  label.value = "";
  url.value = "";
  pendingDocument.value = null;
  isOpen.value = false;
};

const apply = (): void => {
  const nextLabel = labelDraft.value.trim();

  if (documentDraft.value) {
    if (nextLabel === "") {
      errorMessage.value = ui.copy.labelRequired;
      return;
    }

    label.value = nextLabel;
    pendingDocument.value = documentDraft.value;
    isOpen.value = false;
    return;
  }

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
  pendingDocument.value = null;
  isOpen.value = false;
};
</script>
