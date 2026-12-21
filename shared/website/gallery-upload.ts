/**
 * 4 MiB: the pictures go through the site's server, and Vercel refuses request
 * bodies over 4.5 MB. The server applies it to the whole request, so the admin
 * page sends one picture per request.
 */
export const GALLERY_PICTURE_MAX_BYTES = 4 * 1024 * 1024;

export const splitGalleryPicturesBySize = <Picture extends { size: number }>(
  pictures: Picture[],
): { accepted: Picture[]; tooLarge: Picture[] } => {
  return {
    accepted: pictures.filter((picture) => {
      return picture.size <= GALLERY_PICTURE_MAX_BYTES;
    }),
    tooLarge: pictures.filter((picture) => {
      return picture.size > GALLERY_PICTURE_MAX_BYTES;
    }),
  };
};
