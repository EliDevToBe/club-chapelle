<template>
  <SiteSection
    v-if="featuredEvent.enabled || isAdmin"
    id="evenement"
    :tone="backgroundStyle.tone"
    :class="backgroundStyle.sectionClass"
  >
    <div :class="ui.root">
      <FeaturedEventEditBar
        v-if="isEditing"
        v-model:enabled="formState.enabled"
        v-model:background="formState.background"
        v-model:title="formState.title"
        :is-saving="isSaving || isUploadingPicture || isUploadingDocument"
        @cancel="requestCancel"
        @save="saveEdit"
      />
      <div v-else-if="isAdmin" :class="ui.adminBar">
        <span v-if="!featuredEvent.enabled" :class="ui.hiddenNotice">
          {{ ui.copy.hiddenNotice }}
        </span>
        <UButton
          color="neutral"
          variant="ghost"
          size="sm"
          icon="i-ph-gear-duotone"
          :aria-label="ui.copy.editAria"
          :disabled="pending"
          @click="enterEdit"
        />
      </div>

      <div
        :class="[
          ui.grid,
          { 'opacity-50': !isEditing && !featuredEvent.enabled },
        ]"
      >
        <h2 class="sr-only">{{ featuredEvent.title }}</h2>

        <FeaturedEventPictureEditor
          v-if="isEditing"
          ref="pictureEditorRef"
          v-model:url="formState.image_url"
          v-model:alt="formState.image_alt"
          v-model:pending-file="pendingPicture"
          :disabled="isSaving || isUploadingPicture"
        />
        <img
          v-else-if="featuredEvent.image_url"
          :src="featuredEvent.image_url"
          :alt="featuredEvent.image_alt"
          width="900"
          height="600"
          :class="ui.image"
          loading="lazy"
          decoding="async"
        />
        <!--
          Hidden event only: the visible one shows Admins what visitors see.
        -->
        <button
          v-else-if="isAdmin && !featuredEvent.enabled"
          type="button"
          :class="ui.picturePlaceholder"
          :aria-label="ui.copy.addPictureAria"
          :disabled="pending"
          @click="editPicture"
        >
          <FeaturedEventPicturePlaceholder compact />
        </button>

        <div :class="ui.body">
          <ContentTextWrapper :class="backgroundStyle.textClass">
            <!--
              Keyed by background: the editor reads its surface classes once,
              when created. The text lives in the form, so nothing is lost.
            -->
            <RichParagraphEditor
              v-if="isEditing"
              :key="formState.background"
              v-model="formState.paragraphs"
              :disabled="isSaving"
              :placeholder="ui.copy.paragraphsPlaceholder"
              :aria-label="ui.copy.paragraphs"
              :surface-class="editorSurfaceClass"
              :hidden-colors="backgroundStyle.hiddenColors"
            />
            <template v-else>
              <RichParagraph
                v-for="(paragraph, paragraphIndex) in featuredEvent.paragraphs"
                :key="`featured-paragraph-${paragraphIndex}`"
                :paragraph="paragraph"
              />
            </template>
          </ContentTextWrapper>

          <FeaturedEventCtaEditor
            v-if="isEditing"
            v-model:label="formState.cta_label"
            v-model:url="formState.cta_url"
            v-model:pending-document="pendingDocument"
            :disabled="isSaving"
            :button-class="backgroundStyle.ctaClass"
          />
          <ChapButton
            v-else-if="featuredEvent.cta_label && featuredEvent.cta_url"
            :to="featuredEvent.cta_url"
            :target="isExternalLink ? '_blank' : undefined"
            :label="featuredEvent.cta_label"
            variant="outline"
            :additional-class="['w-fit', backgroundStyle.ctaClass].join(' ')"
          />
        </div>
      </div>
    </div>

    <ChapConfirmModal
      v-model:open="isDiscardConfirmOpen"
      :title="ui.copy.discardTitle"
      :description="ui.copy.discardDescription"
      @on-confirm="cancelEdit"
    />
  </SiteSection>
</template>

<script setup lang="ts">
import FeaturedEventCtaEditor from "~/components/home/FeaturedEventCtaEditor.vue";
import FeaturedEventEditBar from "~/components/home/FeaturedEventEditBar.vue";
import FeaturedEventPictureEditor from "~/components/home/FeaturedEventPictureEditor.vue";
import FeaturedEventPicturePlaceholder from "~/components/home/FeaturedEventPicturePlaceholder.vue";
import ContentTextWrapper from "~/components/layout/ContentTextWrapper.vue";
import SiteSection from "~/components/layout/SiteSection.vue";
import ChapButton from "~/components/ui/ChapButton.vue";
import ChapConfirmModal from "~/components/ui/ChapConfirmModal.vue";
import RichParagraph from "~/components/website/RichParagraph.vue";
import { useChapToast } from "~/composables/useChapToasts";
import { useFeaturedEvent } from "~/composables/useFeaturedEvent";
import { useZod } from "~/composables/useZod";
import { FEATURED_EVENT_BACKGROUND_STYLES } from "~/utils/featured-event-backgrounds";
import { API_ERROR_REASON } from "~~/shared/api-error-reasons";
import { readApiErrorReason } from "~~/shared/utils/read-api-error.helper";
import {
  DEFAULT_FEATURED_EVENT_BACKGROUND,
  type FeaturedEvent,
  parseFeaturedEvent,
} from "~~/shared/website/featured-event.schema";
import { cloneRichParagraphs } from "~~/shared/website/rich-text.schema";

// The TipTap editor is only downloaded once an Admin starts editing.
const RichParagraphEditor = defineAsyncComponent(() => {
  return import("~/components/website/RichParagraphEditor.vue");
});

const ui = {
  root: "relative",
  adminBar: "absolute -top-10 right-0 flex items-center gap-3",
  hiddenNotice: "text-sm text-muted",
  grid: "grid grid-cols-1 items-center gap-10 md:grid-cols-12 md:gap-x-2.5",
  image: "w-full max-h-96 object-contain md:col-span-7",
  picturePlaceholder:
    "group block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-not-allowed md:col-span-7",
  body: "flex flex-col gap-6 md:col-span-4 md:col-start-9 lg:col-span-4 lg:col-start-9",
  editorSurface: "bg-transparent",
  copy: {
    editAria: "Modifier l'événement à la une",
    addPictureAria: "Ajouter une image à l'événement",
    hiddenNotice: "Masqué pour les visiteurs",
    paragraphs: "Texte de l'événement",
    paragraphsPlaceholder: "Texte de l'événement…",
    discardTitle: "Abandonner les modifications ?",
    discardDescription: "Les modifications non enregistrées seront perdues.",
    leaveConfirm:
      "Les modifications de l'événement ne sont pas enregistrées. Quitter la page ?",
  },
};

const { addToastError, addToastSuccess } = useChapToast();
const { getZodIssues } = useZod();
const { isAdmin, hydrateIfNeeded } = useAuthUser();

try {
  await hydrateIfNeeded();
} catch {
  // Stay in visitor view if the session cannot be resolved.
}

const {
  featuredEvent,
  saveFeaturedEvent,
  uploadPromotionPicture,
  uploadFeaturedEventDocument,
  isSaving,
  pending,
} = await useFeaturedEvent({ asAdmin: isAdmin.value === true });

const isEditing = ref(false);
const formState = reactive<FeaturedEvent>({
  enabled: true,
  background: DEFAULT_FEATURED_EVENT_BACKGROUND,
  title: "",
  image_url: "",
  image_alt: "",
  paragraphs: [],
  cta_label: "",
  cta_url: "",
});

/** While editing, the band follows the background being picked. */
const backgroundStyle = computed(() => {
  return FEATURED_EVENT_BACKGROUND_STYLES[
    isEditing.value ? formState.background : featuredEvent.value.background
  ];
});

const editorSurfaceClass = computed((): string => {
  return [
    ui.editorSurface,
    backgroundStyle.value.textClass,
    backgroundStyle.value.editorRingClass,
  ].join(" ");
});

/** Snapshot of the form when editing started, to tell unsaved changes. */
const savedFormSnapshot = ref("");

/** A picture chosen on this device: uploaded on save, never before. */
const pendingPicture = ref<File | null>(null);
const isUploadingPicture = ref(false);

/** A file for the button, chosen on this device: uploaded on save, never before. */
const pendingDocument = ref<File | null>(null);
const isUploadingDocument = ref(false);

const isDirty = computed((): boolean => {
  return (
    isEditing.value &&
    (pendingPicture.value !== null ||
      pendingDocument.value !== null ||
      JSON.stringify(formState) !== savedFormSnapshot.value)
  );
});

const isDiscardConfirmOpen = ref(false);

const isExternalLink = computed(() => {
  return /^https?:\/\//i.test(featuredEvent.value.cta_url);
});

const hydrateForm = (event: FeaturedEvent): void => {
  formState.enabled = event.enabled;
  formState.background = event.background;
  formState.title = event.title;
  formState.image_url = event.image_url;
  formState.image_alt = event.image_alt;
  formState.paragraphs = cloneRichParagraphs(event.paragraphs);
  formState.cta_label = event.cta_label;
  formState.cta_url = event.cta_url;
};

const enterEdit = (): void => {
  hydrateForm(featuredEvent.value);
  pendingPicture.value = null;
  pendingDocument.value = null;
  savedFormSnapshot.value = JSON.stringify(formState);
  isEditing.value = true;
};

const pictureEditorRef = useTemplateRef<{ open: () => void }>(
  "pictureEditorRef",
);

/** Starts the edit with the picture panel open. */
const editPicture = async (): Promise<void> => {
  enterEdit();
  await nextTick();
  pictureEditorRef.value?.open();
};

const cancelEdit = (): void => {
  hydrateForm(featuredEvent.value);
  pendingPicture.value = null;
  pendingDocument.value = null;
  isEditing.value = false;
};

const requestCancel = (): void => {
  if (isDirty.value) {
    isDiscardConfirmOpen.value = true;
    return;
  }

  cancelEdit();
};

// Unsaved changes: ask before closing the tab or leaving for another page.
const warnBeforeUnload = (event: BeforeUnloadEvent): void => {
  if (isDirty.value) {
    event.preventDefault();
  }
};

onMounted(() => {
  window.addEventListener("beforeunload", warnBeforeUnload);
});

onBeforeUnmount(() => {
  window.removeEventListener("beforeunload", warnBeforeUnload);
});

onBeforeRouteLeave(() => {
  if (isDirty.value && !window.confirm(ui.copy.leaveConfirm)) {
    return false;
  }

  return true;
});

const readFormEvent = (): FeaturedEvent | null => {
  try {
    return parseFeaturedEvent({
      enabled: formState.enabled,
      background: formState.background,
      title: formState.title,
      image_url: formState.image_url,
      image_alt: formState.image_alt,
      paragraphs: formState.paragraphs,
      cta_label: formState.cta_label,
      cta_url: formState.cta_url,
    });
  } catch (validationError) {
    const issues = getZodIssues(validationError);

    addToastError({
      title: "Champs invalides",
      description:
        issues?.[0]?.message ??
        "Veuillez vérifier que tous les champs sont correctement remplis.",
    });

    return null;
  }
};

const pictureUploadErrorMessage = (error: unknown): string => {
  switch (readApiErrorReason(error)) {
    case API_ERROR_REASON.website.picture_too_large:
      return "Image trop lourde : 4 Mo maximum.";
    case API_ERROR_REASON.website.invalid_picture:
      return "Format non pris en charge : choisissez un JPEG, PNG ou WebP.";
    case API_ERROR_REASON.website.sirv_not_configured:
      return "Le stockage des images n'est pas configuré.";
    default:
      return "L'image n'a pas pu être envoyée. L'image en ligne n'a pas changé.";
  }
};

/** Uploads the pending picture and puts its URL in the form. */
const uploadPendingPicture = async (): Promise<boolean> => {
  const file = pendingPicture.value;

  if (!file) {
    return true;
  }

  isUploadingPicture.value = true;

  try {
    formState.image_url = await uploadPromotionPicture(file);
    pendingPicture.value = null;

    return true;
  } catch (uploadError) {
    console.error(uploadError);
    addToastError({
      title: "Échec de l'envoi de l'image",
      description: pictureUploadErrorMessage(uploadError),
    });

    return false;
  } finally {
    isUploadingPicture.value = false;
  }
};

const documentUploadErrorMessage = (error: unknown): string => {
  switch (readApiErrorReason(error)) {
    case API_ERROR_REASON.website.document_too_large:
      return "Fichier trop lourd : 4 Mo maximum.";
    case API_ERROR_REASON.website.invalid_document:
      return "Format non pris en charge : choisissez un PDF, JPEG, PNG ou WebP.";
    case API_ERROR_REASON.website.sirv_not_configured:
      return "Le stockage des fichiers n'est pas configuré.";
    default:
      return "Le fichier n'a pas pu être envoyé. Le lien en ligne n'a pas changé.";
  }
};

/** Uploads the button's pending file and makes its URL the button link. */
const uploadPendingDocument = async (): Promise<boolean> => {
  const file = pendingDocument.value;

  if (!file) {
    return true;
  }

  isUploadingDocument.value = true;

  try {
    formState.cta_url = await uploadFeaturedEventDocument(file);
    pendingDocument.value = null;

    return true;
  } catch (uploadError) {
    console.error(uploadError);
    addToastError({
      title: "Échec de l'envoi du fichier",
      description: documentUploadErrorMessage(uploadError),
    });

    return false;
  } finally {
    isUploadingDocument.value = false;
  }
};

const saveEdit = async (): Promise<void> => {
  // Check the rest first: a refused form must not replace the live files.
  if (!readFormEvent()) {
    return;
  }

  const hasPendingUpload =
    pendingPicture.value !== null || pendingDocument.value !== null;

  if (!(await uploadPendingPicture())) {
    return;
  }

  if (!(await uploadPendingDocument())) {
    return;
  }

  const validatedEvent = readFormEvent();

  if (!validatedEvent) {
    return;
  }

  try {
    await saveFeaturedEvent(validatedEvent);
    isEditing.value = false;
    addToastSuccess({
      title: "Événement enregistré",
      description: "Le bloc de la page d'accueil a été mis à jour.",
    });
  } catch (submitError) {
    console.error(submitError);
    addToastError({
      title: "Échec de mise à jour",
      description: hasPendingUpload
        ? "Les fichiers ont été envoyés, mais l'événement n'a pas été enregistré. Réessayez d'enregistrer."
        : "L'événement n'a pas pu être enregistré.",
    });
  }
};
</script>
