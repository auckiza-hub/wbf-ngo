"use client";

import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "@/components/icons";

const posters = Array.from({ length: 24 }, (_, index) =>
  `/images/happy-interns/certificate-${String(index + 1).padStart(2, "0")}.webp`,
);

export function HappyInterns() {
  const [viewportRef, carousel] = useEmblaCarousel({ loop: true, align: "start" });
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interacting, setInteracting] = useState(false);

  useEffect(() => {
    if (!carousel) return;
    const update = () => setSelected(carousel.selectedScrollSnap());
    carousel.on("select", update);
    carousel.on("reInit", update);
    return () => {
      carousel.off("select", update);
      carousel.off("reInit", update);
    };
  }, [carousel]);

  useEffect(() => {
    if (!carousel || paused || interacting) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!document.hidden && !reducedMotion.matches) carousel.scrollNext();
    }, 4000);
    return () => window.clearInterval(timer);
  }, [carousel, paused, interacting]);

  return (
    <section className="happy-interns" id="happy-interns" aria-labelledby="happy-interns-title">
      <div className="container">
        <div className="happy-interns-heading">
          <div>
            <p className="eyebrow">LEARNING. CONTRIBUTING. GROWING.</p>
            <h2 id="happy-interns-title">Our Happy Interns</h2>
            <p>Celebrating the dedication, learning and achievements of our interns.</p>
          </div>
          <a className="happy-interns-link" href="/internships/">
            Become an intern <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </div>

        <div
          className="happy-interns-carousel"
          role="region"
          aria-roledescription="carousel"
          aria-label="Intern certificate celebrations"
          onMouseEnter={() => setInteracting(true)}
          onMouseLeave={() => setInteracting(false)}
          onFocusCapture={() => setInteracting(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setInteracting(false);
          }}
        >
          <div
            className="happy-interns-viewport"
            ref={viewportRef}
            tabIndex={0}
            aria-label="Certificate photos. Use left and right arrow keys to browse."
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                if (event.key === "ArrowLeft") carousel?.scrollPrev();
                else carousel?.scrollNext();
              }
            }}
          >
            <div className="happy-interns-track">
              {posters.map((src, index) => (
                <div className="happy-interns-slide" key={src} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${posters.length}`}>
                  <img src={src} width={1080} height={1350} loading="lazy" decoding="async" draggable={false} alt={`WBF intern receiving a certificate of appreciation — celebration ${index + 1}`} />
                </div>
              ))}
            </div>
          </div>
          <div className="happy-interns-footer">
            <p>A little recognition. A lasting memory.</p>
            <div className="happy-interns-controls">
              <span className="happy-interns-count" aria-live={paused || interacting ? "polite" : "off"}>{String(selected + 1).padStart(2, "0")} <span>/ {posters.length}</span></span>
              <button type="button" onClick={() => carousel?.scrollPrev()} aria-label="Previous intern photo"><ArrowLeft size={20} /></button>
              <button type="button" onClick={() => carousel?.scrollNext()} aria-label="Next intern photo"><ArrowRight size={20} /></button>
              <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? "Resume intern slideshow" : "Pause intern slideshow"}>{paused ? <Play size={17} /> : <Pause size={17} />}</button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
