/** Share of the viewport height, from the top, at which a section counts as the one being read. */
const READING_LINE_RATIO = 1 / 3;

/** Tolerance for "scrolled to the very bottom", where sub-pixel rounding can leave a gap. */
const PAGE_END_TOLERANCE_PX = 2;

const findActiveAnchor = (anchorIds: readonly string[]): string | null => {
  const anchors = anchorIds
    .map((anchorId) => {
      return document.getElementById(anchorId);
    })
    .filter((anchor) => {
      return anchor !== null;
    });

  // The last anchor can be too short to ever reach the reading line, so the page end selects it.
  const pageEnd = document.documentElement.scrollHeight - PAGE_END_TOLERANCE_PX;
  const lastAnchor = anchors.at(-1);
  if (
    lastAnchor &&
    window.scrollY > 0 &&
    window.scrollY + window.innerHeight >= pageEnd &&
    lastAnchor.getBoundingClientRect().top < window.innerHeight
  ) {
    return lastAnchor.id;
  }

  const readingLine = window.innerHeight * READING_LINE_RATIO;
  const activeAnchor = anchors.find((anchor) => {
    const bounds = anchor.getBoundingClientRect();

    return bounds.top <= readingLine && bounds.bottom > readingLine;
  });

  return activeAnchor?.id ?? null;
};

/**
 * Keeps the URL hash in step with the anchored section being read while the page scrolls, and
 * clears it when none is (the hero, or a section without an anchor).
 *
 * The address is rewritten in place: no history entry is added, and the router is left out so its
 * scroll behaviour does not move the page.
 */
export const useScrollHashSync = (anchorIds: readonly string[]): void => {
  // The page that owns the anchors. During back/forward navigation the browser changes the address
  // before this page is unmounted, so a late scroll event must not write a hash on another page.
  const ownPath = useRoute().path;
  let pendingFrame: number | null = null;

  const syncHash = (): void => {
    pendingFrame = null;

    if (window.location.pathname !== ownPath) {
      return;
    }

    const activeAnchor = findActiveAnchor(anchorIds);
    const hash = activeAnchor ? `#${activeAnchor}` : "";
    if (hash === window.location.hash) {
      return;
    }

    const { pathname, search } = window.location;
    window.history.replaceState(
      window.history.state,
      "",
      `${pathname}${search}${hash}`,
    );
  };

  const scheduleSync = (): void => {
    if (pendingFrame === null) {
      pendingFrame = requestAnimationFrame(syncHash);
    }
  };

  onMounted(() => {
    window.addEventListener("scroll", scheduleSync, { passive: true });
  });

  onBeforeUnmount(() => {
    window.removeEventListener("scroll", scheduleSync);
    if (pendingFrame !== null) {
      cancelAnimationFrame(pendingFrame);
    }
  });
};
