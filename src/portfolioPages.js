// Static hosting serves the same index for every collection. Keep old bookmarks working.
export const collections = [
  { id: "business", zh: ["商務工具", "比較買家、試算利潤，評估供應商。"], en: ["Business tools", "Compare buyers, estimate margins, and assess suppliers."] },
  { id: "lab", zh: ["AI Lab", "從茶行客服到軟裝選品，看 AI 怎麼協助接待客戶。"], en: ["AI Lab", "See how AI helps customers choose tea and home furnishings."] },
  { id: "english", zh: ["Well Said", "生活與商務英文，從一句話開始。"], en: ["Well Said", "Everyday and business English, one sentence at a time."] },
  { id: "arts", zh: ["藝文典藏", "工作之外，我也和 AI 一起創作音樂、短片與立體空間。"], en: ["Arts collection", "Beyond work, I create music, short films, and 3D spaces with AI."] },
  { id: "more", zh: ["更多作品", "認識桌寵 MG，探索互動遊戲和生活工具。"], en: ["More projects", "Meet MG, my desktop pet, and explore games and everyday tools."] },
];

export function pageForHash(hash) {
  if (/^#(showcase|feature-listen|immersive-teaser)/.test(hash)) return "arts";
  if (/^#(animated-stories|ai-lab|ai-collaboration|human-ai-model|practical-|brand-spaces|mori-soft|feature-quiet|ag-example)/.test(hash)) return "lab";
  if (/^#(garage|mg-|gaming-world|everyday-workshop|workshop-|more-projects|more-featured)/.test(hash)) return "more";
  if (/^#well-said/.test(hash)) return "english";
  if (/^#(top|main|selected-works|business-stories|trade-radar|multi-agent-run|before-sailing|four-decisions|sail-title|about|explore-work|contact)/.test(hash)) return "home";
  return "business";
}

export function pageUrl(page, lang, hash = "") {
  // A legacy /#showcase URL and /#top share a document. Force navigation
  // back to the homepage even when arriving from a hash-only bookmark.
  const legacy = currentPage !== "home" && !view;
  return "/?lang=" + lang + (page === "home" && !legacy ? "" : "&view=" + page) + hash;
}

const view = new URLSearchParams(location.search).get("view");
// Animated stories moved from Arts to AI Lab; old explicit Arts bookmarks still land on the stories.
export const currentPage = view === "arts" && /^#animated-stories/.test(location.hash) ? "lab" : view === "home" ? "home" : collections.some(({ id }) => id === view)
  ? view : location.hash.length > 1 ? pageForHash(location.hash) : "home";
