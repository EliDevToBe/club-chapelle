<template>
  <SiteSection tone="white">
    <div :class="ui.heading">
      <h2 :class="[MAIN_SECTION_TITLE, 'text-balance']">{{ title }}</h2>
      <p :class="ui.text">{{ text }}</p>
    </div>

    <div :class="ui.track">
      <div :class="ui.range" aria-hidden="true">
        <!-- Before the arrow, so that the arrow is drawn over the rings. -->
        <span :class="ui.target">
          <span :class="ui.targetRing">
            <span :class="ui.targetCentre" />
          </span>
        </span>
        <div
          ref="flight"
          :class="[ui.flight, { 'arrow-flight': !hasLanded }]"
          @animationstart="trackFlight"
          @animationend="trackFlight"
        >
          <svg viewBox="0 0 176 16" :class="ui.arrow" aria-hidden="true">
            <!-- Feathers, shaft, then tip. -->
            <path d="M0 1h20l8 7H8zM0 15h20l8-7H8z" />
            <path d="M8 7h152v2H8z" />
            <path d="M156 2l20 6-20 6 5-6z" />
          </svg>
        </div>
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

const flight = useTemplateRef<HTMLElement>("flight");

/** Once in the target, the arrow stays there until the page is opened again. */
const hasLanded = ref(false);

/**
 * Coming from another page, this one first shows at the previous scroll position, then glides to the
 * top. If that position is below the section, the flight starts out finished: that is no landing, so
 * the arrow has to be seen before the target first. A reload keeps its scroll position, so there the
 * arrow may start in the target.
 */
let canLand = useNuxtApp().isHydrating === true;

/** Runs on both animation events, which fire whichever way the visitor scrolls. */
const trackFlight = (): void => {
  const isFlightOver = flight.value?.getAnimations().some((animation) => {
    return animation.playState === "finished";
  });

  if (!isFlightOver) {
    canLand = true;
    return;
  }

  if (canLand) {
    hasLanded.value = true;
  }
};

onMounted(() => {
  // On a reload the flight may be over before Vue listens for it. Otherwise it is too early to
  // tell: the browser has not placed the arrow yet.
  if (canLand) {
    trackFlight();
  }
});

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
/*
 * The arrow flies in as the section scrolls into view. Without this class (once landed) or without
 * support for it, the arrow is simply in the target.
 */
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
