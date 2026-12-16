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
        :is-saving="isSaving"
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
          v-model:url="formState.image_url"
          v-model:alt="formState.image_alt"
          :disabled="isSaving"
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
import ContentTextWrapper from "~/components/layout/ContentTextWrapper.vue";
import SiteSection from "~/components/layout/SiteSection.vue";
import ChapButton from "~/components/ui/ChapButton.vue";
import ChapConfirmModal from "~/components/ui/ChapConfirmModal.vue";
import RichParagraph from "~/components/website/RichParagraph.vue";
import { useChapToast } from "~/composables/useChapToasts";
import { useFeaturedEvent } from "~/composables/useFeaturedEvent";
import { useZod } from "~/composables/useZod";
import { FEATURED_EVENT_BACKGROUND_STYLES } from "~/utils/featured-event-backgrounds";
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
  grid: "grid grid-cols-1 items-center gap-10 md:grid-cols-6 md:gap-x-2.5",
  image: "w-full max-h-96 object-contain md:col-span-3",
  body: "flex flex-col gap-6 md:col-span-3 md:col-start-4 lg:col-span-2 lg:col-start-5",
  editorSurface: "bg-transparent",
  copy: {
    editAria: "Modifier l'événement à la une",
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

const { featuredEvent, saveFeaturedEvent, isSaving, pending } =
  await useFeaturedEvent({ asAdmin: isAdmin.value === true });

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

const isDirty = computed((): boolean => {
  return isEditing.value && JSON.stringify(formState) !== savedFormSnapshot.value;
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
  savedFormSnapshot.value = JSON.stringify(formState);
  isEditing.value = true;
};

const cancelEdit = (): void => {
  hydrateForm(featuredEvent.value);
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

const saveEdit = async (): Promise<void> => {
  let validatedEvent: FeaturedEvent;

  try {
    validatedEvent = parseFeaturedEvent({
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
      description: "L'événement n'a pas pu être enregistré.",
    });
  }
};
</script>
