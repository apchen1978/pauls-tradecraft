// Selected Works (Portfolio) data — bilingual (zh-Hant / en).
// Note for maintainers: to swap any cover image later, place a 16:9 WebP in `public/images/portfolio/`
// and update `coverSrc` below. Never render placeholder badges or file paths on the live UI.

export const selectedWorksContent = {
  zh: {
    eyebrow: "品牌與空間",
    headline: "從軟裝官網到 3D 展間",
    lead: "在 MORI 看材質怎麼選，走進 ROOMVERSE 看它們放在一起的樣子。",
    hoverPreviewCta: "查看作品詳情",
    items: [
      {
        id: "portfolio-mori",
        index: "01",
        category: "Brand Landing Page",
        title: "MORI 軟裝品牌官網",
        subtitle: "軟裝品牌官網 · 從第一眼到詢價",
        description:
          "窗簾與軟裝的品牌示範頁：低飽和的窗邊畫面、日照與遮光對比，以及只留在瀏覽器的空間需求 Brief。示範／成效未驗證。",
        tags: ["品牌官網", "窗簾軟裝", "空間 Brief"],
        coverSrc: "/images/cover-mori-soft-furnishing.webp?v=4",
        coverAlt: "MORI v2 客廳裡的深綠窗簾、白紗與單椅",
        visualTheme: "mori",
        href: "https://apchen1978.github.io/mori-soft-furnishing-v2/",
        external: true,
        cta: "開啟示範頁",
      },
      {
        id: "portfolio-roomverse",
        index: "02",
        category: "3D Web Experience",
        title: "ROOMVERSE 3D 空間幻境",
        subtitle: "3D 空間習作 · 讓買家在瀏覽器先感受空間與產品氛圍",
        description:
          "給需要展示質感與空間氛圍的負責人看：用即時光影與材質切換，把高單價軟裝與產品從規格表轉成可走進去的數位展間。插畫示意 · 人機協作，非實際販售商品。",
        tags: ["插畫示意 · 人機協作", "品牌空間展示", "即時光影"],
        coverSrc: "/prototype/roomverse-3d/showcase-roomverse-3d-v5.webp?v=5",
        coverAlt: "ROOMVERSE 3D 互動空間展間實景截圖",
        visualTheme: "roomverse",
        href: "/prototype/roomverse-3d/?from=brand",
        external: false,
        cta: "走進 3D 展間",
      },
    ],
  },
  en: {
    eyebrow: "Brand & space",
    headline: "From a design site to a 3D showroom",
    lead: "Explore material choices at MORI, then step inside ROOMVERSE to see how a room comes together.",
    hoverPreviewCta: "Preview Work",
    items: [
      {
        id: "portfolio-mori",
        index: "01",
        category: "Brand Landing Page",
        title: "MORI Soft-Furnishing Site",
        subtitle: "Soft-Furnishing Brand Site · From First Look to Inquiry",
        description:
          "A soft-furnishing brand demo: a quiet window scene, a daylight and blackout comparison, and a space brief that stays in the browser. Demo; outcomes not verified.",
        tags: ["Brand Site", "Soft Furnishing", "Space Brief"],
        coverSrc: "/images/cover-mori-soft-furnishing.webp?v=4",
        coverAlt: "MORI v2 living room with deep green drapes, sheer curtains, and a chair",
        visualTheme: "mori",
        href: "https://apchen1978.github.io/mori-soft-furnishing-v2/",
        external: true,
        cta: "Open the Demo",
      },
      {
        id: "portfolio-roomverse",
        index: "02",
        category: "3D Web Experience",
        title: "ROOMVERSE 3D Showroom",
        subtitle: "3D spatial study · letting buyers feel the room before reading a spec sheet",
        description:
          "For decision-makers selling products where feel drives value: an interactive browser room that shifts light and materials so buyers can step into the setting first. Illustrated study · human-AI build; not a commercial catalog.",
        tags: ["Illustrated · Human-AI", "Brand Showcase", "Real-Time Light"],
        coverSrc: "/prototype/roomverse-3d/showcase-roomverse-3d-v5.webp?v=5",
        coverAlt: "ROOMVERSE interactive 3D showroom preview",
        visualTheme: "roomverse",
        href: "/prototype/roomverse-3d/?from=brand&lang=en",
        external: false,
        cta: "Step into the 3D room",
      },
    ],
  },
};
