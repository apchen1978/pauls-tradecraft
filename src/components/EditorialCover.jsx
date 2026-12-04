import "./EditorialCover.css";

export const editorialCoverIds = new Set([
  "overseas-lead-discovery", "commercial-decision-desk", "trade-profit-navigator", "mg-desktop-pet",
]);

const artwork = {
  "overseas-lead-discovery": "lead",
  "commercial-decision-desk": "decision",
  "trade-profit-navigator": "profit",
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
      <div className="editorial-cover__brand" aria-hidden="true">Paul’s Tradecraft<span /></div>
      <div className="editorial-cover__pet">
        <div>
          <p className="editorial-cover__mg">MG<span>.</span></p>
          <p className="editorial-cover__pet-name">Desktop Pet</p>
          <p className="editorial-cover__pet-note">{lang === "zh" ? "桌上的小夥伴" : "A little companion on your desktop"}</p>
        </div>
        <picture>
          <source media="(min-width: 769px)" srcSet="/images/mg-editorial-character.webp" type="image/webp" />
          <img src="/images/mg-editorial-character-800.webp" width="800" height="800" alt={lang === "zh" ? "MG 橘色桌寵角色" : "MG orange desktop companion"} loading="lazy" />
        </picture>
      </div>
    </div>
  );
}
