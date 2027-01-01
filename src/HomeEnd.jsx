import { useEffect } from "react";
import { MotionConfig } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { exploreCollections, pageUrl } from "./portfolioPages.js";
import ImmersiveTeaser from "./components/ImmersiveTeaser.jsx";
import WellSaidTeaser from "./components/WellSaidTeaser.jsx";
import { Expressions } from "./components/SignatureCollection.jsx";
import About from "./components/About.jsx";
import FlowLine from "./components/FlowLine.jsx";
import Contact from "./components/Contact.jsx";

function CollectionIndex({ lang }) {
  return (
    <section id="explore-work" aria-labelledby="explore-heading" className="scroll-mt-24 px-4 py-10 md:px-6 md:py-16">
      <div className="mx-auto max-w-[1232px]">
        <h2 id="explore-heading">{lang === "en" ? "Explore more work" : "探索更多作品"}</h2>
        <ul className="mt-6 grid gap-x-12 md:grid-cols-2">
          {exploreCollections.map(({ key, id, hash, [lang]: [title, description] }) => (
            <li key={key} className="border-t border-gold/25 md:last:odd:col-span-full">
              <a href={pageUrl(id, lang, hash)} className="home-row group flex items-center justify-between gap-4 py-5 focus-visible:outline-2 focus-visible:outline-gold">
                <span>
                  <strong className="home-row-title text-lg group-hover:underline">{title}</strong>
                  <span className="mt-1 block text-sm leading-relaxed text-ondark">{description}</span>
                </span>
                <ArrowUpRight className="shrink-0 text-gold" size={20} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function HomeEnd({ lang, onReady }) {
  useEffect(onReady, [onReady]);
  return (
    <MotionConfig reducedMotion="user">
      <About />
      <Expressions lang={lang} />
      <WellSaidTeaser />
      <ImmersiveTeaser />
      <CollectionIndex lang={lang} />
      <FlowLine />
      <Contact />
    </MotionConfig>
  );
}
