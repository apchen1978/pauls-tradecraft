// Selected Works (Portfolio) data — bilingual (zh-Hant / en).
// Note for maintainers: to swap any cover image later, place a 16:9 WebP in `public/images/portfolio/`
// and update `coverSrc` below. Never render placeholder badges or file paths on the live UI.

export const selectedWorksContent = {
  zh: {
    eyebrow: "品牌與空間",
    headline: "走進 3D 展間",
    lead: "上面第 1 步的 MORI 讓客人挑材質；這裡走進 ROOMVERSE，看軟裝放進空間的樣子。",
    hoverPreviewCta: "查看作品詳情",
    items: [
      {
        id: "portfolio-roomverse",
        index: "01",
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
    headline: "Step into a 3D showroom",
    lead: "MORI in step 1 above helps shoppers pick materials. Here, step inside ROOMVERSE to see how a room comes together.",
    hoverPreviewCta: "Preview Work",
    items: [
      {
        id: "portfolio-roomverse",
        index: "01",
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
