<template>
  <UPopover v-model:open="isOpen" :content="popoverContent">
    <button
      ref="triggerRef"
      type="button"
      :class="ui.trigger"
      :disabled="disabled"
      :aria-label="displayedUrl ? ui.copy.editAria : ui.copy.add"
    >
      <template v-if="displayedUrl">
        <img
          :src="displayedUrl"
          :alt="alt"
          width="900"
          height="600"
          :class="ui.image"
          decoding="async"
        />
        <span :class="ui.overlay" aria-hidden="true">
          <UIcon name="i-ph-pencil-simple-duotone" :class="ui.overlayIcon" />
          {{ ui.copy.edit }}
        </span>
      </template>
      <span v-else :class="ui.placeholder">
        <UIcon name="i-ph-image-duotone" :class="ui.placeholderIcon" />
        {{ ui.copy.add }}
      </span>
    </button>

    <template #content>
      <div :class="ui.panel">
        <UTabs
          v-model="activeTab"
          :items="tabs"
          size="sm"
          variant="link"
          :class="ui.tabs"
        >
          <template #upload>
            <div :class="ui.tabBody">
              <label
                :class="[ui.dropZone, isDragging ? ui.dropZoneActive : '']"
                @dragover.prevent="isDragging = true"
                @dragleave="isDragging = false"
                @drop.prevent="dropFile"
              >
                <UIcon name="i-ph-upload-simple-duotone" class="size-7" />
                <span :class="ui.dropTitle">{{ ui.copy.chooseFile }}</span>
                <span :class="ui.dropHint">{{ ui.copy.fileHint }}</span>
                <input
                  type="file"
                  class="sr-only"
                  :accept="PROMOTION_PICTURE_ACCEPT"
                  @change="pickFile"
                />
              </label>
              <p v-if="pendingFile" :class="ui.pendingNote">
                <UIcon name="i-ph-clock-duotone" class="size-4 shrink-0" />
                <span>
                  <strong>{{ pendingFile.name }}</strong>
                  {{ ui.copy.pendingNote }}
                </span>
              </p>
              <p v-if="fileError" :class="ui.error" role="alert">
                {{ fileError }}
              </p>
            </div>
          </template>

          <template #gallery>
            <FeaturedEventGalleryPicker
              :selected-url="pendingFile ? '' : url"
              @select="selectGalleryPicture"
            />
          </template>

          <template #link>
            <form :class="ui.linkForm" @submit.prevent="applyLink">
              <UFormField :label="ui.copy.link" :hint="ui.copy.linkHint">
                <div :class="ui.row">
                  <UInput
                    v-model="urlDraft"
                    size="sm"
                    type="url"
                    class="w-full"
                    :aria-invalid="linkError !== ''"
                  />
                  <UButton
                    type="submit"
                    color="primary"
                    variant="soft"
                    size="sm"
                    icon="i-ph-check-bold"
                    :aria-label="ui.copy.applyLink"
                  />
                </div>
              </UFormField>
              <p v-if="linkError" :class="ui.error" role="alert">
                {{ linkError }}
              </p>
            </form>
          </template>
        </UTabs>

        <USeparator />

        <UFormField
          :label="ui.copy.alt"
          :hint="
            displayedUrl && alt.trim() === '' ? ui.copy.altMissing : undefined
          "
        >
          <UInput v-model="alt" size="sm" class="w-full" />
        </UFormField>

        <div v-if="displayedUrl" :class="ui.actions">
          <UButton
            type="button"
            color="error"
            variant="ghost"
            size="sm"
            icon="i-ph-trash-duotone"
            :label="ui.copy.remove"
            @click="removePicture"
          />
        </div>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type { TabsItem } from "@nuxt/ui";
import FeaturedEventGalleryPicker from "~/components/home/FeaturedEventGalleryPicker.vue";
import { featuredEventImageUrlSchema } from "~~/shared/website/featured-event.schema";
import {
  isAcceptedPromotionPictureType,
  PROMOTION_PICTURE_ACCEPT,
  PROMOTION_PICTURE_MAX_BYTES,
} from "~~/shared/website/promotion-picture";

/**
 * The event's picture, edited where it sits: a click opens a panel to send a
 * new picture, pick one from the gallery or paste a link, and to describe it.
 * A sent picture is only uploaded when the event is saved: it replaces the live
 * promotion picture, which must not change if the edit is cancelled.
 */
defineProps<{
  disabled?: boolean;
}>();

const url = defineModel<string>("url", { required: true });
const alt = defineModel<string>("alt", { required: true });
/** Picture chosen on this device, uploaded on save. Takes over from `url`. */
const pendingFile = defineModel<File | null>("pendingFile", {
  required: true,
});

const ui = {
  trigger:
    "group relative block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-not-allowed md:col-span-7",
  image: "w-full max-h-96 object-contain",
  overlay:
    "absolute inset-0 flex items-center justify-center gap-2 bg-black/40 font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
  overlayIcon: "size-6",
  placeholder:
    "flex aspect-[3/2] w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-current font-medium opacity-80 group-hover:opacity-100",
  placeholderIcon: "size-10",
  panel: "flex w-96 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3",
  tabs: "w-full",
  tabBody: "flex flex-col gap-2",
  dropZone:
    "flex cursor-pointer flex-col items-center gap-1 border-2 border-dashed border-accented px-4 py-6 text-center text-muted transition-colors hover:border-primary hover:text-primary focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary",
  dropZoneActive: "border-primary bg-primary/5 text-primary",
  dropTitle: "font-medium text-default",
  dropHint: "text-xs",
  pendingNote: "flex items-start gap-1.5 text-xs text-muted",
  linkForm: "flex flex-col gap-1",
  row: "flex items-center gap-1",
  error: "text-xs text-error",
  actions: "flex justify-end",
  copy: {
    upload: "Envoyer",
    gallery: "Galerie",
    linkTab: "Lien",
    chooseFile: "Choisir une image ou la glisser ici",
    fileHint: "JPEG, PNG ou WebP, 5 Mo maximum",
    pendingNote:
      "sera envoyée à l'enregistrement et remplacera l'image promotionnelle.",
    wrongType: "Format non pris en charge : choisissez un JPEG, PNG ou WebP.",
    tooLarge: "Image trop lourde : 5 Mo maximum.",
    edit: "Modifier l'image",
    editAria: "Modifier l'image de l'événement",
    add: "Ajouter une image",
    link: "Lien de l'image",
    linkHint: "https://…",
    applyLink: "Utiliser ce lien",
    alt: "Description de l'image",
    altMissing: "Conseillée pour les lecteurs d'écran",
    remove: "Retirer l'image",
    invalidUrl: "L'URL de l'image doit commencer par https:// ou http://",
  },
};

const tabs = [
  { label: ui.copy.upload, value: "upload", slot: "upload" },
  { label: ui.copy.gallery, value: "gallery", slot: "gallery" },
  { label: ui.copy.linkTab, value: "link", slot: "link" },
] satisfies TabsItem[];

const isOpen = ref(false);
const triggerRef = useTemplateRef<HTMLButtonElement>("triggerRef");

/** The panel's `w-96`, plus the gap to the picture and a margin to the edge. */
const PANEL_ROOM_PX = 384 + 8 + 16;

/**
 * Right of the picture when the panel fits there (desktop), below it
 * otherwise (mobile, narrow windows). Below, it never flips above: over a tall
 * picture that would cover the page.
 */
const popoverSide = ref<"right" | "bottom">("bottom");

const popoverContent = computed(() => {
  return popoverSide.value === "right"
    ? { side: "right" as const, align: "start" as const, sideOffset: 8 }
    : {
        side: "bottom" as const,
        align: "start" as const,
        avoidCollisions: false,
      };
});

const pickPopoverSide = (): void => {
  const trigger = triggerRef.value;

  if (!trigger) {
    return;
  }

  const roomOnRight = window.innerWidth - trigger.getBoundingClientRect().right;
  popoverSide.value = roomOnRight >= PANEL_ROOM_PX ? "right" : "bottom";
};
const activeTab = ref("upload");
const urlDraft = ref("");
const linkError = ref("");
const fileError = ref("");
const isDragging = ref(false);

/** Local preview of the pending file, released when no longer shown. */
const pendingPreviewUrl = ref("");

watch(
  pendingFile,
  (file) => {
    if (pendingPreviewUrl.value) {
      URL.revokeObjectURL(pendingPreviewUrl.value);
    }

    pendingPreviewUrl.value = file ? URL.createObjectURL(file) : "";
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (pendingPreviewUrl.value) {
    URL.revokeObjectURL(pendingPreviewUrl.value);
  }
});

const displayedUrl = computed((): string => {
  return pendingPreviewUrl.value || url.value;
});

watch(isOpen, (opened) => {
  if (!opened) {
    return;
  }

  pickPopoverSide();

  urlDraft.value = url.value;
  linkError.value = "";
  fileError.value = "";
});

/** Checked here for a quick answer; the server checks the file's real format again. */
const useFile = (file: File | undefined): void => {
  isDragging.value = false;

  if (!file) {
    return;
  }

  if (!isAcceptedPromotionPictureType(file.type)) {
    fileError.value = ui.copy.wrongType;
    return;
  }

  if (file.size > PROMOTION_PICTURE_MAX_BYTES) {
    fileError.value = ui.copy.tooLarge;
    return;
  }

  fileError.value = "";
  pendingFile.value = file;
};

const pickFile = (event: Event): void => {
  const input = event.target as HTMLInputElement;
  useFile(input.files?.[0]);
  // Lets the same file be picked again after a removal.
  input.value = "";
};

const dropFile = (event: DragEvent): void => {
  useFile(event.dataTransfer?.files[0]);
};

const applyLink = (): void => {
  const nextUrl = urlDraft.value.trim();

  if (!featuredEventImageUrlSchema.safeParse(nextUrl).success) {
    linkError.value = ui.copy.invalidUrl;
    return;
  }

  pendingFile.value = null;
  url.value = nextUrl;
  linkError.value = "";
};

const selectGalleryPicture = (pictureUrl: string): void => {
  pendingFile.value = null;
  url.value = pictureUrl;
  urlDraft.value = pictureUrl;
  linkError.value = "";
};

const removePicture = (): void => {
  pendingFile.value = null;
  url.value = "";
  urlDraft.value = "";
  isOpen.value = false;
};
</script>
