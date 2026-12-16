<template>
  <UPopover v-model:open="isOpen" :content="{ side: 'bottom', align: 'start' }">
    <button
      type="button"
      :class="ui.trigger"
      :disabled="disabled"
      :aria-label="url ? ui.copy.editAria : ui.copy.add"
    >
      <template v-if="url">
        <img
          :src="url"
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
          <template #gallery>
            <FeaturedEventGalleryPicker
              :selected-url="url"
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
                :aria-invalid="errorMessage !== ''"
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
          <p v-if="errorMessage" :class="ui.error" role="alert">
            {{ errorMessage }}
          </p>
        </form>
          </template>
        </UTabs>

        <USeparator />

        <UFormField
          :label="ui.copy.alt"
          :hint="url && alt.trim() === '' ? ui.copy.altMissing : undefined"
        >
          <UInput v-model="alt" size="sm" class="w-full" />
        </UFormField>

        <div v-if="url" :class="ui.actions">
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

/**
 * The event's picture, edited where it sits: a click opens a panel to change
 * it and its description.
 */
defineProps<{
  disabled?: boolean;
}>();

const url = defineModel<string>("url", { required: true });
const alt = defineModel<string>("alt", { required: true });

const ui = {
  trigger:
    "group relative block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary disabled:cursor-not-allowed md:col-span-3",
  image: "w-full max-h-96 object-contain",
  overlay:
    "absolute inset-0 flex items-center justify-center gap-2 bg-black/40 font-medium text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100",
  overlayIcon: "size-6",
  placeholder:
    "flex aspect-[3/2] w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-current font-medium opacity-80 group-hover:opacity-100",
  placeholderIcon: "size-10",
  panel: "flex w-96 max-w-[calc(100vw-2rem)] flex-col gap-3 p-3",
  tabs: "w-full",
  linkForm: "flex flex-col gap-1",
  row: "flex items-center gap-1",
  error: "text-xs text-error",
  actions: "flex justify-end",
  copy: {
    gallery: "Galerie",
    linkTab: "Lien",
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
  { label: ui.copy.gallery, value: "gallery", slot: "gallery" },
  { label: ui.copy.linkTab, value: "link", slot: "link" },
] satisfies TabsItem[];

const isOpen = ref(false);
const activeTab = ref("gallery");
const urlDraft = ref("");
const errorMessage = ref("");

watch(isOpen, (opened) => {
  if (!opened) {
    return;
  }

  urlDraft.value = url.value;
  errorMessage.value = "";
});

const applyLink = (): void => {
  const nextUrl = urlDraft.value.trim();

  if (!featuredEventImageUrlSchema.safeParse(nextUrl).success) {
    errorMessage.value = ui.copy.invalidUrl;
    return;
  }

  url.value = nextUrl;
  errorMessage.value = "";
};

const selectGalleryPicture = (pictureUrl: string): void => {
  url.value = pictureUrl;
  urlDraft.value = pictureUrl;
  errorMessage.value = "";
};

const removePicture = (): void => {
  url.value = "";
  urlDraft.value = "";
  isOpen.value = false;
};
</script>
