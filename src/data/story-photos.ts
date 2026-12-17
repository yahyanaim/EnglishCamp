import { STORY_PHOTO_CREDITS } from "./story-photo-credits";

/** The three photos of a picture story, in order, each with its description and its photographer. */
export const storyPhotos = (id: string, alts: readonly [string, string, string]) =>
  alts.map((alt, i) => ({ src: `/images/writing-stories/photos/${id}-${i + 1}.jpg`, alt, credit: STORY_PHOTO_CREDITS[`${id}-${i + 1}`] }));
