<template>
  <SiteSection id="decouvrir" tone="muted">
    <div :class="ui.stack">
      <h2 :class="MAIN_SECTION_TITLE">Découvrir</h2>

      <ul :class="ui.grid">
        <li v-for="card in cards" :key="card.label">
          <NuxtLink
            :to="card.to"
            :target="card.isExternal ? '_blank' : undefined"
            :rel="card.isExternal ? 'noopener noreferrer' : undefined"
            :class="ui.card"
          >
            <span :class="ui.imageFrame">
              <img
                :src="card.image"
                alt=""
                width="900"
                height="600"
                :class="[ui.image, card?.shiftingClass]"
                loading="lazy"
                decoding="async"
              />
            </span>
            <span :class="ui.label">
              {{ card.label }}
              <span v-if="card.isExternal" class="sr-only"
                >(nouvel onglet)</span
              >
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </SiteSection>
</template>

<script setup lang="ts">
import competitionThumbnail from "~/assets/competition_thumbnail.webp";
import heroClubLifeThumbnail from "~/assets/hero_clublife_thumbnail.webp";
import instagramThumbnail from "~/assets/instagram_thumbnail.webp";
import SiteSection from "~/components/layout/SiteSection.vue";
import { MAIN_SECTION_TITLE } from "~/components/ui/style";
import { useAuthUser } from "~/composables/useAuthUser";
import { useSiteSettings } from "~/composables/useSiteSettings";

type DiscoverCard = {
  label: string;
  to: string;
  /** External cards open the club's social pages in a new tab. */
  isExternal: boolean;
  image: string;
  shiftingClass?: string;
};

const { instagramUrl, facebookUrl } = await useSiteSettings();
// The session is already resolved by the global auth middleware.
const { user } = useAuthUser();

/** Logged-in users get the contests page; visitors keep the club's Facebook page. */
const contestsLink = computed<Pick<DiscoverCard, "to" | "isExternal">>(() => {
  if (user.value) {
    return { to: "/contests", isExternal: false };
  }

  return { to: facebookUrl.value, isExternal: true };
});

/** Images are landscape placeholders (Unsplash License); cards without a page of their own point to the club's social pages for now. */
const cards = computed<DiscoverCard[]>(() => {
  return [
    {
      label: "La vie du club",
      to: facebookUrl.value,
      isExternal: true,
      image: heroClubLifeThumbnail,
    },
    {
      label: "Les concours",
      ...contestsLink.value,
      image: competitionThumbnail,
      // 2× crop toward the right of the photo, written as a `transform` around the centre so the shared
      // hover `scale` still zooms from the frame centre. Shifts are percentages of the frame: a fixed pixel
      // shift left the bottom of the frame empty once the cards narrowed (640–1030px). -28.4% gives the
      // same framing as before at full container width; mobile frames are wider, hence their own value.
      // A vertical shift must stay within ±50% or the 2× photo no longer covers the frame.
      shiftingClass:
        "max-sm:[transform:translate(-45%,-34%)_scale(2)] sm:[transform:translate(-45%,-28.4%)_scale(2)]",
    },
    {
      label: "L'actu Instagram",
      to: instagramUrl.value,
      isExternal: true,
      image: instagramThumbnail,
      shiftingClass: "object-[center_-42px]",
    },
  ];
});

const ui = {
  stack: "flex flex-col gap-10",
  grid: "grid grid-cols-1 gap-8 sm:grid-cols-3 sm:gap-2.5 object",
  // Mobile: the stacked cards are a little narrower than the column and centred in it.
  card: "group flex flex-col gap-2 max-sm:mx-auto max-sm:w-5/6 sm:gap-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary",
  imageFrame: "block overflow-hidden",
  image:
    "aspect-[3/2] w-full object-cover transition-transform duration-500 group-hover:scale-105",
  label: [
    "px-2 font-label font-bold uppercase leading-tight text-primary-500",
    "text-lg sm:text-2xl lg:text-3xl group-hover:underline underline-offset-6 decoration-2",
  ],
};
</script>
