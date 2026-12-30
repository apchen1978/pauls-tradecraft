import "./index.css";
import "./components/Nav.css";
import "./components/Hero.css";
import "./HomeTheme.css";
import { currentPage } from "./portfolioPages.js";
import { homeIntro } from "./homeIntro.js";

const root = document.getElementById("root");
// Give the pre-React intro and the mounted page the same font metrics.
root.classList.toggle("portfolio-home", currentPage === "home");
const lang = new URLSearchParams(location.search).get("lang") === "en" ? "en" : "zh";
document.documentElement.lang = lang === "en" ? "en" : "zh-Hant";

// Paint working links while React and the application download. Avoid painting
// the homepage on collection URLs or interrupting a deep link.
if (currentPage === "home" && (!location.hash || location.hash === "#top")) {
  const intro = document.getElementById("home-intro").content.cloneNode(true);
  const copy = homeIntro[lang];
  const title = intro.querySelector("h1");
  const split = copy.headline.indexOf(lang === "en" ? "." : "，") + 1;
  title.querySelector("span").textContent = copy.headline.slice(split);
  title.prepend(copy.headline.slice(0, split));
  const native = intro.querySelector(".hero-native");
  native.firstChild.textContent = copy.native[0] + " ";
  native.lastChild.textContent = " " + copy.native[1];
  for (const node of intro.querySelectorAll("[data-copy]")) {
    node.textContent = copy[node.dataset.copy];
  }
  intro.querySelector(".hero-start").href = `/prototype/trade-radar/?lang=${lang}`;
  intro.querySelector(".hero-proof").href = `/ai-lab/orchestration/?lang=${lang}#orch-summary-title`;
  root.append(intro);
}

// Section pages (?view=…) need the collection code as well; fetch it alongside the app
// instead of after it, so the loading line is shown for less time.
if (currentPage !== "home") import("./CollectionPage.jsx").catch(() => {});

import("./mount.jsx").then(({ mount }) => mount(root)).catch(error => {
  console.error(error);
  const retry = document.createElement("button");
  retry.className = "m-6 min-h-11 text-gold underline";
  retry.textContent = lang === "en" ? "Reload the portfolio" : "重新載入作品集";
  retry.onclick = () => location.reload();
  root.append(retry);
});
