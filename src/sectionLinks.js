import { scrollToElement } from "./calmScroll.js";

// The Garage section hides most experiments in a <details>; open it before scrolling
// so anchor links land on visible content.
export function openGarageThenScroll() {
  const garage = document.getElementById("garage");
  const collection = garage?.closest("details[data-collection]");
  if (collection) collection.open = true;
  const moreExperiments = document.getElementById("garage-more");
  if (moreExperiments) moreExperiments.open = true;
  requestAnimationFrame(() => {
    if (garage) scrollToElement(garage);
  });
}
