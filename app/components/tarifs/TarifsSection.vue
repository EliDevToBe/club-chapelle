<template>
  <EditableChapSection
    enable-subtitle
    :title="tarifs.title"
    v-model:title-draft="formState.title"
    :subtitle="tarifs.subtitle"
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
      <UTextarea
        v-if="isEditing"
        v-model="formState.intro"
        :rows="2"
        :class="ui.introInput"
        :disabled="isSaving"
        :placeholder="ui.copy.introPlaceholder"
        autoresize
        :ui="{ base: 'text-muted text-base!' }"
      />
      <p v-else-if="tarifs.intro">
        {{ tarifs.intro }}
      </p>

      <StructuredListBody
        v-model:items="formState.items"
        :is-editing="isEditing"
        :is-saving="isSaving"
        :view-items="tarifs.items"
        :add-label="ui.copy.addItem"
        @add="addItem"
      >
        <template #item="{ item, index: itemIndex }">
          <EditableChapListItem
            :is-editing="isEditing"
            :disabled="isSaving"
            :reorder-aria="`${ui.copy.reorderItemAria} ${itemIndex + 1}`"
            :remove-aria="`${ui.copy.removeItemAria} ${itemIndex + 1}`"
            :bullet="false"
            @remove="removeItem(itemIndex)"
          >
            <span v-if="isEditing" :class="ui.editLine">
              <input
                v-model="item.label"
                type="text"
                :class="[ui.inlineInput, ui.labelInput]"
                :disabled="isSaving"
                :aria-label="ui.copy.labelAria"
                :placeholder="ui.copy.labelPlaceholder"
              />
              <span :class="ui.labelInput">:</span>
              <input
                v-model="item.amount"
                type="text"
                :class="[ui.inlineInput, ui.amountInput]"
                :disabled="isSaving"
                :aria-label="ui.copy.amountAria"
                :placeholder="ui.copy.amountPlaceholder"
              />
            </span>
            <template v-else>
              <div class="flex flex-col gap-1">
                <span :class="LIST_ITEM_LABEL">{{ item.label }}</span>
                <span :class="LIST_ITEM_DETAIL">
                  <UIcon
                    name="i-ph-arrow-right-bold"
                    class="text-arc-grey-400"
                  />
                  {{ item.amount }}
                </span>
              </div>
            </template>
          </EditableChapListItem>
        </template>
      </StructuredListBody>
    </ContentTextWrapper>
  </EditableChapSection>
</template>

<script setup lang="ts">
import ContentTextWrapper from "~/components/layout/ContentTextWrapper.vue";
import EditableChapListItem from "~/components/ui/EditableChapListItem.vue";
import EditableChapSection from "~/components/ui/EditableChapSection.vue";
import { LIST_ITEM_DETAIL, LIST_ITEM_LABEL } from "~/components/ui/style";
import StructuredListBody from "~/components/website/StructuredListBody.vue";
import { useChapToast } from "~/composables/useChapToasts";
import { useTarifs } from "~/composables/useTarifs";
import { useZod } from "~/composables/useZod";
import {
  cloneTarifs,
  parseTarifs,
  type Tarifs,
  type TarifsItem,
} from "~~/shared/website/tarifs.schema";

const ui = {
  editLine: "flex flex-wrap items-baseline gap-x-1 gap-y-1",
  inlineInput:
    "min-w-[6ch] max-w-full bg-transparent border-0 border-b border-dashed border-muted px-0.5 py-0 leading-body focus:outline-none focus:border-primary",
  labelInput: "font-semibold text-highlighted",
  amountInput: "text-primary font-semibold min-w-[8ch]",
  introInput: "w-full bg-transparent text-muted text-base md:text-lg",
  copy: {
    editAria: "Modifier les tarifs",
    reorderItemAria: "Réordonner le tarif",
    removeItemAria: "Supprimer le tarif",
    labelAria: "Libellé",
    amountAria: "Montant",
    labelPlaceholder: "adultes",
    amountPlaceholder: "195 euros",
    introPlaceholder: "Introduction des tarifs",
    addItem: "Ajouter un tarif",
  },
};

const { addToastError, addToastSuccess } = useChapToast();
const { getZodIssues } = useZod();
const { isAdmin, hydrateIfNeeded } = useAuthUser();
const { tarifs, saveTarifs, isSaving, pending } = await useTarifs();

const isEditing = ref(false);
const formState = reactive<Tarifs>({
  title: "",
  subtitle: "",
  intro: "",
  items: [],
});

const hydrateForm = (nextTarifs: Tarifs): void => {
  const cloned = cloneTarifs(nextTarifs);
  formState.title = cloned.title;
  formState.subtitle = cloned.subtitle;
  formState.intro = cloned.intro;
  formState.items = cloned.items;
};

const enterEdit = (): void => {
  hydrateForm(tarifs.value);
  isEditing.value = true;
};

const cancelEdit = (): void => {
  hydrateForm(tarifs.value);
  isEditing.value = false;
};

const createEmptyTarifsItem = (): TarifsItem => {
  return {
    id: crypto.randomUUID(),
    label: "",
    amount: "",
  };
};

const addItem = (): void => {
  formState.items.push(createEmptyTarifsItem());
};

const removeItem = (itemIndex: number): void => {
  formState.items.splice(itemIndex, 1);
};

const saveEdit = async (): Promise<void> => {
  let validatedTarifs: Tarifs;

  try {
    validatedTarifs = parseTarifs(formState);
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
    await saveTarifs(validatedTarifs);
    isEditing.value = false;
    addToastSuccess({
      title: "Tarifs enregistrés",
      description: "Les tarifs publics ont été mis à jour.",
    });
  } catch (submitError) {
    console.error(submitError);
    addToastError({
      title: "Échec de mise à jour",
      description: "Les tarifs n'ont pas pu être enregistrés.",
    });
  }
};

try {
  await hydrateIfNeeded();
} catch {
  // Stay in visitor view if the session cannot be resolved.
}
</script>
