<template>
  <section :class="ui.root" :style="gridStyle">
    <article
      v-for="(chapter, chapterIndex) in chapters"
      :key="chapter.title"
      :class="ui.chapter"
    >
      <img
        :src="chapter.image.src"
        :alt="chapter.image.alt"
        width="1200"
        height="1400"
        :class="[ui.image, chapter.imageFocusClass]"
        :style="{ '--chapter-row': chapterIndex + 1 }"
        loading="lazy"
        decoding="async"
      />

      <div :class="ui.panel" :style="{ '--chapter-row': chapterIndex + 1 }">
        <div v-reveal :class="ui.text">
          <p :class="ui.kicker">{{ chapter.kicker }}</p>
          <h2 :class="[MAIN_SECTION_TITLE, 'text-balance']">{{ chapter.title }}</h2>

          <div :class="ui.paragraphs">
            <p
              v-for="(paragraph, paragraphIndex) in chapter.paragraphs"
              :key="`chapter-paragraph-${paragraphIndex}`"
            >
              {{ paragraph }}
            </p>
          </div>
        </div>
      </div>
    </article>
  </section>
</template>

<script setup lang="ts">
import type { ClubLifeChapter } from "~/components/club-life/club-life";
import { MAIN_SECTION_TITLE } from "~/components/ui/style";

const props = defineProps<{
  chapters: ClubLifeChapter[];
}>();

const gridStyle = computed(() => {
  return { "--chapter-count": props.chapters.length };
});

const ui = {
  // Desktop: a split screen, one screen-high row per chapter.
  root: [
    "bg-muted md:grid md:grid-cols-2",
    "[--chapter-height:min(100dvh_-_var(--ui-header-height),56rem)]",
    "md:grid-rows-[repeat(var(--chapter-count),minmax(var(--chapter-height),auto))]",
  ],
  // The article gives its photo and text straight to the split screen's two columns.
  chapter: "md:contents",
  // Each photo sticks under the header down to the last row, so the next one slides over it.
  image: [
    "w-full aspect-[4/3] object-cover",
    "md:sticky md:top-(--ui-header-height) md:col-start-1 md:row-start-(--chapter-row) md:row-end-[-1]",
    "md:aspect-auto md:h-(--chapter-height) md:self-start",
  ],
  panel: [
    "flex items-center px-(--container-gutter) pt-8 pb-16",
    "md:col-start-2 md:row-start-(--chapter-row) md:py-16 md:pl-12 lg:pl-24",
  ],
  text: "flex max-w-md flex-col gap-5",
  kicker: "font-label text-sm font-bold uppercase tracking-[0.2em] text-muted",
  paragraphs: "space-y-3 text-base leading-body text-default md:text-lg",
};
</script>
