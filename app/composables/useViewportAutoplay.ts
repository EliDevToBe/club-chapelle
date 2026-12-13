import {
  useIntersectionObserver,
  usePreferredReducedMotion,
} from "@vueuse/core";
import type { EmblaCarouselType } from "embla-carousel";
// Types the `autoplay` entry of `emblaApi.plugins()`.
import type {} from "embla-carousel-autoplay";
import { computed, onBeforeUnmount, type Ref, ref, watch } from "vue";

/** What a `UCarousel` template ref exposes that autoplay needs. */
export type AutoplayCarouselHandle = {
  emblaApi?: EmblaCarouselType;
};

/**
 * The carousel plays once it reaches the middle part of the screen: the viewport is shrunk by
 * this much at the top and at the bottom.
 */
const VIEWPORT_MARGIN = "-20% 0px";

/** Slower than the default glide (25), so automatic slides move smoothly. */
const SLIDE_DURATION = 40;

/**
 * Plays a carousel's autoplay only while it is on screen.
 *
 * An arrow click, a drag or a keyboard focus stops it; it plays again the next time the
 * carousel comes back into view. No autoplay when the visitor prefers reduced motion.
 */
export const useViewportAutoplay = (
  carousel: Readonly<Ref<AutoplayCarouselHandle | null | undefined>>,
  delay: number,
) => {
  const prefersReducedMotion = usePreferredReducedMotion();
  const isInViewport = ref(false);

  const autoplay = computed(() => {
    if (prefersReducedMotion.value === "reduce") {
      return false;
    }

    return { delay, playOnInit: false };
  });

  const emblaApi = computed(() => {
    return carousel.value?.emblaApi;
  });

  const syncPlayback = () => {
    const api = emblaApi.value;
    const autoplayPlugin = api?.plugins().autoplay;
    if (!api || !autoplayPlugin) {
      return;
    }

    // The plugin sets itself up only with two slides or more; playing one slide would loop on itself.
    if (isInViewport.value && api.scrollSnapList().length > 1) {
      autoplayPlugin.play();
      return;
    }

    autoplayPlugin.stop();
  };

  // The autoplay plugin loads after the carousel starts, and is set up again whenever its
  // options change: each time, it waits to be told to play.
  watch(emblaApi, (api, previousApi) => {
    previousApi?.off("reInit", syncPlayback);
    api?.on("reInit", syncPlayback);
    syncPlayback();
  });

  onBeforeUnmount(() => {
    emblaApi.value?.off("reInit", syncPlayback);
  });

  useIntersectionObserver(
    () => {
      return emblaApi.value?.rootNode();
    },
    ([entry]) => {
      isInViewport.value = entry?.isIntersecting ?? false;
      syncPlayback();
    },
    { rootMargin: VIEWPORT_MARGIN },
  );

  return { autoplay, duration: SLIDE_DURATION };
};
