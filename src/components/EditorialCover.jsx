import "./EditorialCover.css";

export const editorialCoverIds = new Set([
  "overseas-lead-discovery", "commercial-decision-desk", "trade-profit-navigator", "mg-desktop-pet",
]);

const artwork = {
  "overseas-lead-discovery": "lead",
  "commercial-decision-desk": "decision",
  "trade-profit-navigator": "navigator",
};

export default function EditorialCover({ work, lang }) {
  const art = artwork[work.id];

  if (art) {
    return (
      <div className="editorial-cover editorial-cover--painting" lang={lang}>
        <picture>
          <source media="(min-width: 769px)" srcSet={`/images/cover-biz-${art}.webp`} type="image/webp" />
          <img src={`/images/cover-biz-${art}-800.webp`} width="800" height="356" alt="" loading="lazy" decoding="async" />
        </picture>
        <div className="editorial-cover__caption">
          <span>Paul’s Tradecraft</span>
          <p>{work[lang].title}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="editorial-cover editorial-cover--pet" lang={lang}>
      <div className="editorial-cover__pet-copy">
        <span className="editorial-cover__pet-brand">Paul’s Tradecraft</span>
        <p className="editorial-cover__mg">MG<span>.</span></p>
        <p className="editorial-cover__pet-name" lang="en">Cozy Desk Pet</p>
        <p className="editorial-cover__pet-note">{lang === "zh" ? "桌上的小夥伴" : "A little company at your desk"}</p>
        <p className="editorial-cover__pet-moods">{lang === "zh" ? "八種光影　·　換裝　·　接小魚乾" : "8 desk moods　·　Dress up　·　Catch fish"}</p>
      </div>
      <img
        src="/images/mg-harbour-320.webp"
        srcSet="/images/mg-harbour-320.webp 320w, /images/mg-harbour-800.webp 800w"
        sizes="(min-width: 1024px) 456px, (min-width: 768px) 36vw, 44vw"
        width="800"
        height="800"
        alt={lang === "zh" ? "港邊暮色中，橘貓 MG 在檯燈下托著腮。" : "MG rests his cheeks on his paws beside a desk lamp at dusk."}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
