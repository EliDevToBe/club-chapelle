<template>
  <div>
    <ContentStoryBlock
      v-for="(story, storyIndex) in stories"
      :key="`${story.publishedOn}-${story.title}`"
      :story="story"
      :index="storyIndex"
      :variant="variantAt(storyIndex)"
    />
  </div>
</template>

<script setup lang="ts">
import ContentStoryBlock from "~/components/content/ContentStoryBlock.vue";
import {
  CONTENT_STORY_VARIANTS,
  type ContentStory,
  type ContentStoryVariant,
} from "~/components/content/content-story";

defineProps<{
  stories: ContentStory[];
}>();

/** The pattern starts again once every variant has been used. */
const variantAt = (storyIndex: number): ContentStoryVariant => {
  return (
    CONTENT_STORY_VARIANTS[storyIndex % CONTENT_STORY_VARIANTS.length] ??
    CONTENT_STORY_VARIANTS[0]
  );
};
</script>
