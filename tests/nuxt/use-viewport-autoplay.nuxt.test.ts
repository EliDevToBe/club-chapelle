import { mountSuspended } from "@nuxt/test-utils/runtime";
import type { EmblaCarouselType } from "embla-carousel";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { defineComponent, h, nextTick, shallowRef } from "vue";
import {
  type AutoplayCarouselHandle,
  useViewportAutoplay,
} from "~/composables/useViewportAutoplay";

type IntersectionCallback = (
  entries: Partial<IntersectionObserverEntry>[],
) => void;

const browser = vi.hoisted(() => {
  return {
    intersectionCallback: undefined as IntersectionCallback | undefined,
    motionPreference: "no-preference" as "reduce" | "no-preference",
  };
});

vi.mock("@vueuse/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@vueuse/core")>();
  return {
    ...actual,
    useIntersectionObserver: (
      _target: unknown,
      callback: IntersectionCallback,
    ) => {
      browser.intersectionCallback = callback;
      return {
        isSupported: true,
        isActive: true,
        pause: vi.fn(),
        resume: vi.fn(),
        stop: vi.fn(),
      };
    },
    usePreferredReducedMotion: () => {
      return { value: browser.motionPreference };
    },
  };
});

const createFakeEmbla = (slideCount = 3) => {
  const autoplayPlugin = { play: vi.fn(), stop: vi.fn() };
  const listeners = new Map<string, () => void>();
  const api = {
    plugins: () => {
      return { autoplay: autoplayPlugin };
    },
    scrollSnapList: () => {
      return Array.from({ length: slideCount }, (_, index) => {
        return index;
      });
    },
    rootNode: () => {
      return document.createElement("div");
    },
    on: (event: string, listener: () => void) => {
      listeners.set(event, listener);
      return api;
    },
    off: (event: string) => {
      listeners.delete(event);
      return api;
    },
  };

  return {
    emblaApi: api as unknown as EmblaCarouselType,
    autoplayPlugin,
    emitReInit: () => {
      listeners.get("reInit")?.();
    },
  };
};

const mountAutoplay = async (delay = 4500) => {
  const carousel = shallowRef<AutoplayCarouselHandle | null>(null);
  let settings: ReturnType<typeof useViewportAutoplay> | undefined;

  await mountSuspended(
    defineComponent({
      setup() {
        settings = useViewportAutoplay(carousel, delay);
        return () => {
          return h("div");
        };
      },
    }),
  );

  const attach = async (embla: ReturnType<typeof createFakeEmbla>) => {
    carousel.value = { emblaApi: embla.emblaApi };
    await nextTick();
  };

  return { settings, attach };
};

const scrollIntoView = (isIntersecting: boolean) => {
  browser.intersectionCallback?.([{ isIntersecting }]);
};

describe("useViewportAutoplay", () => {
  beforeEach(() => {
    browser.intersectionCallback = undefined;
    browser.motionPreference = "no-preference";
  });

  it("asks the carousel to wait before playing, with a slower slide", async () => {
    const { settings } = await mountAutoplay(5200);

    expect(settings?.autoplay.value).toEqual({
      delay: 5200,
      playOnInit: false,
    });
    expect(settings?.duration).toBe(40);
  });

  it("turns autoplay off when the visitor prefers reduced motion", async () => {
    browser.motionPreference = "reduce";
    const { settings } = await mountAutoplay();

    expect(settings?.autoplay.value).toBe(false);
  });

  it("plays only while the carousel is on screen", async () => {
    const { attach } = await mountAutoplay();
    const embla = createFakeEmbla();
    await attach(embla);

    expect(embla.autoplayPlugin.play).not.toHaveBeenCalled();

    scrollIntoView(true);
    expect(embla.autoplayPlugin.play).toHaveBeenCalledTimes(1);

    scrollIntoView(false);
    expect(embla.autoplayPlugin.stop).toHaveBeenCalled();
  });

  it("plays again each time the carousel comes back into view", async () => {
    const { attach } = await mountAutoplay();
    const embla = createFakeEmbla();
    await attach(embla);

    scrollIntoView(true);
    scrollIntoView(false);
    scrollIntoView(true);

    expect(embla.autoplayPlugin.play).toHaveBeenCalledTimes(2);
  });

  it("plays again when the plugin is set up anew while on screen", async () => {
    const { attach } = await mountAutoplay();
    const embla = createFakeEmbla();
    await attach(embla);
    scrollIntoView(true);

    embla.emitReInit();

    expect(embla.autoplayPlugin.play).toHaveBeenCalledTimes(2);
  });

  it("never plays a carousel with a single slide", async () => {
    const { attach } = await mountAutoplay();
    const embla = createFakeEmbla(1);
    await attach(embla);

    scrollIntoView(true);

    expect(embla.autoplayPlugin.play).not.toHaveBeenCalled();
  });
});
