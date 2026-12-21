<template>
  <SiteSection :class="ui.root">
    <div :class="ui.grid">
      <div :class="ui.heading">
        <h2 :class="ui.title">{{ title }}</h2>
        <p :class="ui.text">{{ text }}</p>
      </div>

      <dl :class="ui.values">
        <div v-for="value in values" :key="value.label" :class="ui.value">
          <dt :class="ui.valueLabel">{{ value.label }}</dt>
          <dd :class="ui.text">{{ value.text }}</dd>
        </div>
      </dl>
    </div>
  </SiteSection>
</template>

<script setup lang="ts">
import type { ClubLifeValue } from "~/components/club-life/club-life";
import SiteSection from "~/components/layout/SiteSection.vue";

defineProps<{
  title: string;
  text: string;
  values: ClubLifeValue[];
}>();

const ui = {
  // Black text on the brand orange, as on solid buttons: white is too light on it for body copy.
  root: "bg-primary-500! text-arc-grey-950",
  grid: "grid grid-cols-1 gap-12 md:grid-cols-6 md:gap-x-2.5",
  heading: "flex flex-col gap-6 md:col-span-3 md:pr-10 lg:pr-20",
  title: "font-serif text-4xl font-normal uppercase leading-none text-balance md:text-5xl",
  text: "text-base font-medium leading-body md:text-lg",
  values: "md:col-span-3 md:col-start-4",
  value: [
    "grid grid-cols-1 gap-2 border-t border-arc-grey-950/40 py-6 last:border-b",
    "lg:grid-cols-3 lg:gap-x-2.5",
    "lg:[&>dd]:col-span-2",
  ],
  valueLabel: "font-label text-lg font-bold uppercase tracking-wide",
};
</script>
