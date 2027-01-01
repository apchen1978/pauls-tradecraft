// Static hosting serves the same index for every collection. Keep old bookmarks working.
export const collections = [
  { id: "business", zh: ["商務工具", "比較買家、試算利潤，評估供應商。"], en: ["Business tools", "Compare buyers, estimate margins, and assess suppliers."] },
  { id: "lab", zh: ["AI Lab", "先判斷哪些資料能交給 AI，再試茶行客服。"], en: ["AI Lab", "Decide what AI can see, then try the tea shop assistant."] },
  { id: "english", zh: ["Well Said", "從點餐、問路到敘舊，和老朋友一起練生活英文。"], en: ["Well Said", "Practise everyday English, from ordering breakfast to catching up with a friend."] },
  { id: "arts", zh: ["AI 藝文特區", "選一種心情，逛四座城市，再看我和 AI 如何把一幅畫變成一間房。"], en: ["AI Arts", "Explore four cities by mood, then see how AI and I turned a painting into a room."] },
  { id: "more", zh: ["更多作品", "體驗《還夠用幾天？》等日常工具，探索更多商務故事。"], en: ["More projects", "Try everyday tools like How many days are left? and explore more business stories."] },
];

// Entries rendered under #explore-work ("All collections" / "所有分館").
export const exploreCollections = [
  ...collections.slice(0, 4).map((item) => ({ ...item, key: item.id, hash: "" })),
  {
    key: "playground",
    id: "more",
    hash: "#garage-branch-light-tech",
    zh: ["互動遊樂場", "先跟我的桌面寵物 MG 打聲招呼，再玩拼字、節奏和其他輕鬆小遊戲。"],
    en: ["Interactive Playground", "Start with MG, my desktop pet, then try word, rhythm, and light-tech games."],
  },
  ...collections.slice(4).map((item) => ({ ...item, key: item.id, hash: "" })),
];

export function pageForHash(hash) {
  if (/^#(showcase|feature-listen|immersive-teaser)/.test(hash)) return "arts";
  if (/^#(animated-stories|ai-lab|ai-collaboration|human-ai-model|practical-|brand-spaces|mori-soft|feature-quiet|ag-example)/.test(hash)) return "lab";
  if (/^#(garage|mg-|gaming-world|everyday-workshop|workshop-|more-projects|more-featured)/.test(hash)) return "more";
  if (/^#well-said/.test(hash)) return "english";
  if (/^#(top|main|signature-story|selected-works|business-stories|trade-radar|multi-agent-run|before-sailing|four-decisions|sail-title|about|home-well-said|home-immersive-collection|explore-work|contact)/.test(hash)) return "home";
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
