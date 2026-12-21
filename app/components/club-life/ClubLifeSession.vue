<template>
  <SiteSection tone="white">
    <div :class="ui.heading">
      <h2 :class="[MAIN_SECTION_TITLE, 'text-balance']">{{ title }}</h2>
      <p :class="ui.text">{{ text }}</p>
    </div>

    <div :class="ui.track">
      <div :class="ui.range" aria-hidden="true">
        <div :class="ui.flight" class="arrow-flight">
          <svg viewBox="0 0 176 16" :class="ui.arrow" aria-hidden="true">
            <!-- Feathers, shaft, then tip. -->
            <path d="M0 1h20l8 7H8zM0 15h20l8-7H8z" />
            <path d="M8 7h152v2H8z" />
            <path d="M156 2l20 6-20 6 5-6z" />
          </svg>
        </div>
        <span :class="ui.target">
          <span :class="ui.targetRing">
            <span :class="ui.targetCentre" />
          </span>
        </span>
      </div>

      <ol :class="ui.steps">
        <li v-for="step in steps" :key="step.title" :class="ui.step">
          <h3 :class="ui.stepTitle">{{ step.title }}</h3>
          <p :class="ui.text">{{ step.text }}</p>
        </li>
      </ol>
    </div>
  </SiteSection>
</template>

<script setup lang="ts">
import type { ClubLifeStep } from "~/components/club-life/club-life";
import SiteSection from "~/components/layout/SiteSection.vue";
import { MAIN_SECTION_TITLE } from "~/components/ui/style";

defineProps<{
  title: string;
  text: string;
  /** Four steps, one per column on desktop. */
  steps: ClubLifeStep[];
}>();

const ui = {
  heading:
    "flex flex-col gap-6 md:grid md:grid-cols-2 md:items-end md:gap-x-2.5",
  text: "text-base leading-body text-default md:text-lg",
  track: "relative mt-12 md:mt-20",
  // Desktop only: the path of the arrow, from the left edge of the screen to the target.
  range: "absolute top-0 right-0 left-[calc(50%_-_50vw)] h-20 max-md:hidden",
  // Ends in the middle of the target, where the arrow's tip lands.
  flight: "absolute inset-y-0 right-10 left-0 flex items-center justify-end",
  arrow: "h-4 w-44 fill-primary-500",
  target:
    "absolute top-0 right-0 flex size-20 items-center justify-center rounded-full border-2 border-highlighted",
  targetRing:
    "flex size-12 items-center justify-center rounded-full border-2 border-highlighted",
  targetCentre: "size-4 rounded-full border-2 border-highlighted",
  // Mobile: a line down the left side ties the steps together instead.
  steps: [
    "grid grid-cols-1 gap-10 border-l-2 border-primary-500 pl-6",
    "md:grid-cols-4 md:gap-x-2.5 md:border-l-0 md:pt-28 md:pl-0",
  ],
  step: "flex flex-col gap-3 md:pr-8",
  stepTitle:
    "font-label text-lg font-bold uppercase tracking-wide text-highlighted md:text-xl",
};
</script>

<style scoped>
/* The arrow flies in as the section scrolls into view; elsewhere it is simply in the target. */
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .arrow-flight {
      animation: arrow-flight linear both;
      animation-timeline: view();
      animation-range: entry 100% cover 55%;
    }
  }
}

@keyframes arrow-flight {
  from {
    transform: translateX(-100%);
  }
}
</style>
