<template>
  <span :class="[ui.placeholder, compact ? ui.compactFrame : ui.frame]">
    <UIcon
      name="i-ph-image-duotone"
      :class="compact ? ui.compactIcon : ui.icon"
    />
    {{ ui.copy.add }}
  </span>
</template>

<script setup lang="ts">
/**
 * The dashed frame that stands for the event's missing picture. Shown to
 * Admins only: inside the picture editor, and, `compact`, on the hidden
 * event's preview.
 */
defineProps<{
  compact?: boolean;
}>();

const ui = {
  placeholder:
    "flex w-full flex-col items-center justify-center gap-2 border-2 border-dashed border-current font-medium opacity-80 group-hover:opacity-100",
  frame: "aspect-[3/2]",
  compactFrame: "aspect-[2/1] text-sm",
  icon: "size-10",
  compactIcon: "size-8",
  copy: {
    add: "Ajouter une image",
  },
};
</script>
