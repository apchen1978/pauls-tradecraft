import React from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import App from "./App.jsx";

export function mount(root) {
  const focused = document.activeElement;
  const link = root.contains(focused) && focused.closest("a");
  flushSync(() => {
    createRoot(root).render(
      <React.StrictMode>
        <App />
      </React.StrictMode>
    );
  });
  if (link) {
    root.querySelector(`#top a[href="${link.getAttribute("href")}"]`)?.focus({ preventScroll: true });
  }
}
