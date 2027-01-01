import { ArrowUpRight, Headphones } from "@phosphor-icons/react";
import { useLang } from "../i18n.jsx";
import { withDemoLang } from "../demoLinks.js";

// A homepage preview only. The full stories, artwork and music remain in Arts.
// Reuse room covers, including the Helsinki rendered scene, without loading any 3D scene.
const posters = [
  "/prototype/roomverse-3d/poster-desktop.webp",
  "/prototype/roomverse-3d/bedroom/poster-night-desktop.webp",
  "/prototype/roomverse-3d/kitchen/poster-bay-desktop.webp",
  "/prototype/roomverse-3d/cafe/poster-shanghai-desktop.webp",
  "/prototype/roomverse-3d/helsinki/poster-thumb.webp",
];
const copy = {
  zh: {
    title: "沉浸典藏",
    firstRoom: "台北客廳",
    intro: "五間城市房間，五種生活光景。走進 3D 空間，感受光影變化，也能聆聽 Paul 與 AI 合作的原創音樂。",
    entrance: "進入房間",
    music: "音樂廳",
    musicDetail: "從房間走進音樂，選一首想聽的曲子。",
    note: "房間封面 · 點擊進入互動作品",
  },
  en: {
    title: "Immersive Collection",
    firstRoom: "Taipei Living Room",
    intro: "Five rooms, five city rhythms. Step inside a 3D space, watch the light change, or listen to original music created by Paul and AI.",
    entrance: "Step inside",
    music: "Music Lounge",
    musicDetail: "From the rooms to the music: choose a track to listen to.",
    note: "Room covers · Open a room to explore it",
  },
};

export default function ImmersiveTeaser() {
  const { lang, t } = useLang();
  const c = copy[lang];
  const rooms = t.showcase.items.find((item) => item.rooms)?.rooms || [];
  return (
    <section id="home-immersive-collection" aria-labelledby="home-immersive-heading" data-no-reveal className="home-immersive scroll-mt-24 px-4 py-9 md:px-6 md:py-12">
      <div className="mx-auto max-w-[1232px]">
        <div className="home-immersive-intro">
          <div>
            <p className="home-immersive-eyebrow">THE LIVING COLLECTION　/　ROOMVERSE 01–05</p>
            <h2 id="home-immersive-heading">{c.title}</h2>
            <p className="home-immersive-lead">{c.intro}</p>
            <a className="sig-walks" href={`/?lang=${lang}&view=arts#showcase-moods`}>
              {lang === "zh" ? "跟著心情逛四條路線" : "Explore four paths by mood"} <ArrowUpRight size={17} aria-hidden />
            </a>
          </div>
          <p className="home-immersive-note">{c.note}</p>
        </div>
        <ul className="home-immersive-grid" aria-label={c.title}>
          {rooms.map((room, index) => (
            <li key={room.no}>
              <a href={withDemoLang(room.href, lang)} className="home-immersive-room" aria-label={`${c.entrance}: ${index === 0 ? c.firstRoom : room.name}`}>
                <img src={posters[index]} alt="" width="800" height="450" loading="lazy" decoding="async" />
                <span className="home-immersive-caption">
                  <span className="home-immersive-room-no">{room.no}</span>
                  <span className="home-immersive-room-name">{index === 0 ? c.firstRoom : room.name}</span>
                  <ArrowUpRight size={18} aria-hidden="true" className="home-immersive-arrow" />
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a href={withDemoLang("/music-lounge/", lang)} className="home-immersive-music">
          <span className="home-immersive-music-icon"><Headphones size={23} aria-hidden="true" /></span>
          <span className="home-immersive-music-copy">
            <strong>{c.music}{lang === "zh" && <span> · Music Lounge</span>}</strong>
            <span>{c.musicDetail}</span>
          </span>
          <ArrowUpRight size={21} aria-hidden="true" className="home-immersive-arrow" />
        </a>
      </div>
    </section>
  );
}
