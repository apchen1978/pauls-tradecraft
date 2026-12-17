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
      {/* Paul 2026-12-17: on a wide card the cover is the designed MG cover card — the same art as the share card and
          the OG image (party-hat MG at the sunlit desk, the eight moods, and the compact editorial title). */}
      <picture className="editorial-cover__pet-art">
        <source media="(min-width: 840px)" srcSet="/images/cover-mg-desktop-pet.webp" type="image/webp" />
        <img
          src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
          width="1440"
          height="810"
          alt={lang === "zh" ? "MG 封面：戴著派對帽的橘色小貓坐在暖陽木桌前，旁邊是八種光影的小卡" : "MG cover: the orange kitten in a party hat at the sunlit desk, with cards for the eight moods"}
          loading="lazy"
          decoding="async"
        />
      </picture>
      {/* A narrow card (phone) keeps the compact editorial strip. */}
      <div className="editorial-cover__pet-compact" aria-hidden="true">
        <div className="editorial-cover__brand">Paul’s Tradecraft<span /></div>
        <div className="editorial-cover__pet">
          <div>
            <p className="editorial-cover__mg">MG<span>.</span></p>
            <p className="editorial-cover__pet-name">Desktop Pet</p>
            <p className="editorial-cover__pet-note">{lang === "zh" ? "桌上的小夥伴" : "A little companion on your desktop"}</p>
          </div>
          <picture>
            <source media="(min-width: 769px)" srcSet="/images/mg-editorial-character.webp" type="image/webp" />
            <img src="/images/mg-editorial-character-800.webp" width="800" height="800" alt="" loading="lazy" />
          </picture>
        </div>
      </div>
    </div>
  );
}
