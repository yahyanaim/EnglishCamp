import type { WritingPrompt } from "@/data/writing";

/** The three photos of a picture story, numbered in order, with the photographers credited underneath. */
export function StoryPictures({ pictures }: { pictures: NonNullable<WritingPrompt["pictures"]> }) {
  const credits = pictures.flatMap(p => (p.credit ? [p.credit] : []));
  return (
    <figure className="camp-writing-story">
      <ol className="camp-writing-pictures" aria-label="The three pictures of the story">
        {pictures.map((pic, i) => <li key={pic.src}><img src={pic.src} srcSet={pic.srcSet} sizes="(max-width: 639px) 92vw, 30vw" alt={pic.alt} width={960} height={640} loading="lazy" decoding="async" /><span aria-hidden="true">{i + 1}</span></li>)}
      </ol>
      {credits.length > 0 && (
        <figcaption className="camp-writing-credits">
          Photos:{" "}
          {credits.map((c, i) => <span key={`${c.url}-${i}`}>{i > 0 && ", "}<a href={c.url} target="_blank" rel="noopener noreferrer">{c.name}</a></span>)}
          {" "}on Unsplash
        </figcaption>
      )}
    </figure>
  );
}
