<template>
  <div :class="ui.root">
    <USwitch
      v-model="enabled"
      :label="ui.copy.enabled"
      :disabled="isSaving"
    />

    <div role="group" :aria-label="ui.copy.background" :class="ui.swatches">
      <span :class="ui.swatchesLabel" aria-hidden="true">
        {{ ui.copy.background }}
      </span>
      <UTooltip
        v-for="option in backgroundOptions"
        :key="option.value"
        :text="option.label"
      >
        <button
          type="button"
          :aria-pressed="background === option.value"
          :aria-label="option.label"
          :disabled="isSaving"
          :class="[
            ui.swatch,
            option.swatchClass,
            background === option.value ? ui.swatchActive : '',
          ]"
          @click="background = option.value"
        />
      </UTooltip>
    </div>

    <UFormField :label="ui.copy.title" required :class="ui.titleField">
      <UInput
        v-model="title"
        size="sm"
        :disabled="isSaving"
        class="w-full"
      />
    </UFormField>

    <div :class="ui.actions">
      <UButton
        color="neutral"
        variant="ghost"
        :label="ui.copy.cancel"
        :disabled="isSaving"
        @click="emit('cancel')"
      />
      <UButton
        color="primary"
        icon="i-ph-floppy-disk-duotone"
        :label="ui.copy.save"
        :loading="isSaving"
        :disabled="isSaving"
        @click="emit('save')"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { FEATURED_EVENT_BACKGROUND_STYLES } from "~/utils/featured-event-backgrounds";
import {
  FEATURED_EVENT_BACKGROUNDS,
  type FeaturedEventBackground,
} from "~~/shared/website/featured-event.schema";

/**
 * The settings that have no place in the section's layout, on a solid white
 * strip so they stay readable on any background.
 */
defineProps<{
  isSaving: boolean;
}>();

const emit = defineEmits<{
  cancel: [];
  save: [];
}>();

const enabled = defineModel<boolean>("enabled", { required: true });
const background = defineModel<FeaturedEventBackground>("background", {
  required: true,
});
const title = defineModel<string>("title", { required: true });

const ui = {
  root: "mb-8 flex flex-wrap items-end gap-x-6 gap-y-4 bg-white p-4 text-default shadow-sm ring ring-accented",
  swatches: "flex items-center gap-2",
  swatchesLabel: "text-sm text-muted",
  swatch:
    "size-7 rounded-full ring ring-arc-grey-400 transition-shadow disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
  swatchActive: "ring-2 ring-primary ring-offset-2",
  titleField: "min-w-56 flex-1",
  actions: "ml-auto flex gap-2",
  copy: {
    enabled: "Afficher sur la page d'accueil",
    background: "Fond",
    title: "Titre (lu par les lecteurs d'écran)",
    cancel: "Annuler",
    save: "Enregistrer",
  },
};

const backgroundOptions = FEATURED_EVENT_BACKGROUNDS.map((value) => {
  return {
    value,
    label: FEATURED_EVENT_BACKGROUND_STYLES[value].label,
    swatchClass: FEATURED_EVENT_BACKGROUND_STYLES[value].swatchClass,
  };
});
</script>
