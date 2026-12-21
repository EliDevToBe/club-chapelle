import { describe, expect, it } from "vitest";
import {
  GALLERY_PICTURE_MAX_BYTES,
  splitGalleryPicturesBySize,
} from "~~/shared/website/gallery-upload";

describe("splitGalleryPicturesBySize", () => {
  it("keeps pictures up to the limit and sets heavier ones aside", () => {
    const atLimit = { name: "arc.jpg", size: GALLERY_PICTURE_MAX_BYTES };
    const overLimit = {
      name: "cible.jpg",
      size: GALLERY_PICTURE_MAX_BYTES + 1,
    };

    expect(splitGalleryPicturesBySize([overLimit, atLimit])).toEqual({
      accepted: [atLimit],
      tooLarge: [overLimit],
    });
  });
});
