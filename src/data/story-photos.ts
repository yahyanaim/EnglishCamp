import { STORY_PHOTO_CREDITS } from "./story-photo-credits";

/**
 * The three photos of a picture story, in order, each with its description and its photographer. Each photo is a 3:2
 * WebP in two widths: 480 px for phones, 960 px for wide or sharp screens (`srcSet`).
 */
const photo = (name: string, w: 480 | 960) => `/images/writing-stories/photos/${name}-${w}.webp`;
export const storyPhotos = (id: string, alts: readonly [string, string, string]) =>
  alts.map((alt, i) => {
    const name = `${id}-${i + 1}`;
    return { src: photo(name, 960), srcSet: `${photo(name, 480)} 480w, ${photo(name, 960)} 960w`, alt, credit: STORY_PHOTO_CREDITS[name] };
  });
