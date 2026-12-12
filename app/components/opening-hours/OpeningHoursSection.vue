<template>
  <EditableChapSection
    enable-subtitle
    :title="openingHours.title"
    v-model:title-draft="formState.title"
    :subtitle="openingHours.subtitle"
    v-model:subtitle-draft="formState.subtitle"
    :is-editing="isEditing"
    :is-admin="isAdmin === true"
    :pending="pending"
    :is-saving="isSaving"
    :edit-aria="ui.copy.editAria"
    @enter-edit="enterEdit"
    @cancel="cancelEdit"
    @save="saveEdit"
  >
    <ContentTextWrapper>
      <EditableRichParagraphs
        v-model="formState.intro"
        :is-editing="isEditing"
        :view-paragraphs="openingHours.intro"
        :disabled="isSaving"
        :placeholder="ui.copy.introPlaceholder"
        :aria-label="ui.copy.introAria"
        has-reversed-color
      />

      <StructuredListBody
        v-model:items="formState.slots"
        :is-editing="isEditing"
        :is-saving="isSaving"
        :view-items="openingHours.slots"
        :add-label="ui.copy.addSlot"
        @add="addSlot"
      >
        <template #item="{ item: slot, index: slotIndex }">
          <EditableChapListItem
            :is-editing="isEditing"
            :disabled="isSaving"
            :reorder-aria="`${ui.copy.reorderAria} ${slotIndex + 1}`"
            :remove-aria="`${ui.copy.removeAria} ${slotIndex + 1}`"
            :bullet="false"
            @remove="removeSlot(slotIndex)"
          >
            <template v-if="isEditing">
              <input
                v-model="slot.title"
                type="text"
                :class="[LIST_ITEM_LABEL, ui.titleInput, titleClass(slot)]"
                :disabled="isSaving"
                :aria-label="`${ui.copy.titleAria} ${slotIndex + 1}`"
                :placeholder="ui.copy.titlePlaceholder"
              />
              <span :class="[LIST_ITEM_DETAIL, ui.detailEditLine]">
                <UIcon :name="ui.detailIcon" :class="ui.detailIconClass" />
                <RichParagraphEditor
                  :model-value="toEditorParagraphs(slot.detail)"
                  single-line
                  :disabled="isSaving"
                  :aria-label="`${ui.copy.detailAria} ${slotIndex + 1}`"
                  :placeholder="ui.copy.detailPlaceholder"
                  @update:model-value="slot.detail = $event[0] ?? []"
                />
              </span>
            </template>
            <template v-else>
              <div class="flex flex-col gap-1">
                <span :class="[LIST_ITEM_LABEL, titleClass(slot)]">
                  {{ slot.title }}
                </span>
                <span v-if="slot.detail.length > 0" :class="LIST_ITEM_DETAIL">
                  <UIcon :name="ui.detailIcon" :class="ui.detailIconClass" />
                  <RichParagraph tag="span" :paragraph="slot.detail" />
                </span>
              </div>
            </template>

            <template v-if="isEditing" #trailing>
              <USwitch
                v-model="slot.highlight"
                size="sm"
                :disabled="isSaving"
                :label="ui.copy.highlight"
                :ui="{ root: 'flex-col gap-1 items-center' }"
              />
            </template>
          </EditableChapListItem>
        </template>
      </StructuredListBody>

      <EditableRichParagraphs
        v-model="formState.epilogue"
        :is-editing="isEditing"
        :view-paragraphs="openingHours.epilogue"
        :disabled="isSaving"
        :placeholder="ui.copy.epiloguePlaceholder"
        :aria-label="ui.copy.epilogueAria"
        has-reversed-color
      />
    </ContentTextWrapper>
  </EditableChapSection>
</template>

<script setup lang="ts">
import ContentTextWrapper from "~/components/layout/ContentTextWrapper.vue";
import EditableChapListItem from "~/components/ui/EditableChapListItem.vue";
import EditableChapSection from "~/components/ui/EditableChapSection.vue";
import { LIST_ITEM_DETAIL, LIST_ITEM_LABEL } from "~/components/ui/style";
import EditableRichParagraphs from "~/components/website/EditableRichParagraphs.vue";
import RichParagraph from "~/components/website/RichParagraph.vue";
import StructuredListBody from "~/components/website/StructuredListBody.vue";
import { useChapToast } from "~/composables/useChapToasts";
import { useOpeningHours } from "~/composables/useOpeningHours";
import { useZod } from "~/composables/useZod";
import {
  cloneOpeningHours,
  type OpeningHours,
  type OpeningHoursSlot,
  parseOpeningHours,
} from "~~/shared/website/opening-hours.schema";
import type { RichParagraph as RichParagraphContent } from "~~/shared/website/rich-text.schema";

// The TipTap editor is only downloaded once an Admin starts editing.
const RichParagraphEditor = defineAsyncComponent(() => {
  return import("~/components/website/RichParagraphEditor.vue");
});

const ui = computed(() => {
  return {
    titleInput:
      "w-full bg-transparent border-0 border-b border-dashed border-muted px-0.5 py-0 leading-body focus:outline-none focus:border-primary",
    detailEditLine: "mt-1",
    detailIcon: "i-ph-arrow-right-bold",
    detailIconClass: "shrink-0 text-arc-grey-400",
    copy: {
      editAria: "Modifier les créneaux",
      reorderAria: "Réordonner le créneau",
      removeAria: "Supprimer le créneau",
      titleAria: "Titre du créneau",
      titlePlaceholder: "le lundi soir de 19h30 à minuit",
      detailAria: "Détail du créneau",
      detailPlaceholder: "ouvert à toutes et tous",
      introPlaceholder: "Introduction des créneaux",
      introAria: "Introduction des créneaux",
      epiloguePlaceholder: "Texte sous la liste",
      epilogueAria: "Texte sous la liste des créneaux",
      highlight: "Mise en avant",
      addSlot: "Ajouter un créneau",
    },
  };
});

const { addToastError, addToastSuccess } = useChapToast();
const { getZodIssues } = useZod();
const { isAdmin, hydrateIfNeeded } = useAuthUser();
const { openingHours, saveOpeningHours, isSaving, pending } =
  await useOpeningHours();
const isEditing = defineModel<boolean>("isEditing", { default: false });
const formState = reactive<OpeningHours>({
  title: "",
  subtitle: "",
  intro: [],
  epilogue: [],
  slots: [],
});

const titleClass = (slot: OpeningHoursSlot): string | undefined => {
  if (slot.highlight) {
    return "text-primary";
  }

  return undefined;
};

const hydrateForm = (nextHours: OpeningHours): void => {
  const cloned = cloneOpeningHours(nextHours);
  formState.title = cloned.title;
  formState.subtitle = cloned.subtitle;
  formState.intro = cloned.intro;
  formState.epilogue = cloned.epilogue;
  formState.slots = cloned.slots;
};

const enterEdit = (): void => {
  hydrateForm(openingHours.value);
  isEditing.value = true;
};

const cancelEdit = (): void => {
  hydrateForm(openingHours.value);
  isEditing.value = false;
};

const createEmptyOpeningHoursSlot = (): OpeningHoursSlot => {
  return {
    id: crypto.randomUUID(),
    title: "",
    detail: [],
    highlight: false,
  };
};

// The editor works on a list of paragraphs; a slot detail is a single line.
const toEditorParagraphs = (
  detail: RichParagraphContent,
): RichParagraphContent[] => {
  return detail.length > 0 ? [detail] : [];
};

const addSlot = (): void => {
  formState.slots.push(createEmptyOpeningHoursSlot());
};

const removeSlot = (slotIndex: number): void => {
  formState.slots.splice(slotIndex, 1);
};

const saveEdit = async (): Promise<void> => {
  let validatedHours: OpeningHours;

  try {
    validatedHours = parseOpeningHours(formState);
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
    await saveOpeningHours(validatedHours);
    isEditing.value = false;
    addToastSuccess({
      title: "Créneaux enregistrés",
      description: "Les horaires publics ont été mis à jour.",
    });
  } catch (submitError) {
    console.error(submitError);
    addToastError({
      title: "Échec de mise à jour",
      description: "Les créneaux n'ont pas pu être enregistrés.",
    });
  }
};

try {
  await hydrateIfNeeded();
} catch {
  // Stay in visitor view if the session cannot be resolved.
}
</script>
