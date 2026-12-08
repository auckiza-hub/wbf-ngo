"use client";
import { useEffect } from "react";

const cards = ".portal-intro-card, .portal-feature-card, .portal-discovery-card, .portal-principle-grid article, .program-card, .work-focus-card, .story-card, .portal-event-card";
const reveals = `${cards}, .section-title, .portal-section-heading, .community-callout-copy`;

export function SiteMotion({ path }: { path: string }) {
  useEffect(() => {
    const site = document.querySelector<HTMLElement>(".glass-site");
    const main = site?.querySelector<HTMLElement>("#main-content");
    if (!site || !main || site.matches(".is-member, .is-auth") || !("IntersectionObserver" in window)) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const fine = matchMedia("(hover: hover) and (pointer: fine)");
    let cleanup = () => {};
    function setup() {
      cleanup();
      if (!site || !main || reduced.matches) return;
      site.classList.add("motion-enabled");
      const seen = new Set<HTMLElement>();
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          (entry.target as HTMLElement).dataset.motionReveal = "visible";
          observer.unobserve(entry.target);
        }
      }, { threshold: .08 });
      function discover() {
        main!.querySelectorAll<HTMLElement>(reveals).forEach((element) => {
          if (seen.has(element)) return;
          seen.add(element);
          if (element.matches(cards)) element.dataset.motionCard = "";
          observer.observe(element);
        });
      }
      discover();
      const mutations = new MutationObserver(discover);
      mutations.observe(main, { childList: true, subtree: true });
      let active: HTMLElement | null = null, frame = 0, pointerX = 0, pointerY = 0;
      function reset() {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!active) return;
        for (const property of ["--tilt-x", "--tilt-y", "--glow-x", "--glow-y"]) active.style.removeProperty(property);
        active.removeAttribute("data-motion-active");
        active = null;
      }
      function move(event: PointerEvent) {
        if (!fine.matches || event.pointerType !== "mouse" || event.buttons) { reset(); return; }
        const element = event.target instanceof Element ? event.target.closest<HTMLElement>("[data-motion-card]") : null;
        if (!element || !main!.contains(element)) { reset(); return; }
        if (element !== active) { reset(); active = element; }
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (!frame) frame = requestAnimationFrame(() => {
          frame = 0;
          if (!active) return;
          const box = active.getBoundingClientRect();
          const x = Math.max(0, Math.min(1, (pointerX - box.left) / box.width));
          const y = Math.max(0, Math.min(1, (pointerY - box.top) / box.height));
          active.style.setProperty("--tilt-x", `${(.5 - y) * 5}deg`);
          active.style.setProperty("--tilt-y", `${(x - .5) * 6}deg`);
          active.style.setProperty("--glow-x", `${x * 100}%`);
          active.style.setProperty("--glow-y", `${y * 100}%`);
          active.dataset.motionActive = "true";
        });
      }
      main.addEventListener("pointermove", move, { passive: true });
      main.addEventListener("pointerleave", reset);
      main.addEventListener("pointerdown", reset, { passive: true });
      window.addEventListener("blur", reset);
      window.addEventListener("scroll", reset, { passive: true });
      cleanup = () => {
        reset(); observer.disconnect(); mutations.disconnect();
        main.removeEventListener("pointermove", move);
        main.removeEventListener("pointerleave", reset);
        main.removeEventListener("pointerdown", reset);
        window.removeEventListener("blur", reset);
        window.removeEventListener("scroll", reset);
        site.classList.remove("motion-enabled");
        seen.forEach((element) => { element.removeAttribute("data-motion-card"); element.removeAttribute("data-motion-reveal"); });
      };
    }
    setup();
    reduced.addEventListener("change", setup);
    return () => { cleanup(); reduced.removeEventListener("change", setup); };
  }, [path]);
  return null;
}
