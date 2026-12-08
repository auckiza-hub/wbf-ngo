"use client";

import { useEffect, type Dispatch, type SetStateAction } from "react";
import { lockPageScroll } from "@/lib/scroll-lock";

export function useMobileDrawer(
  open: boolean,
  setOpen: Dispatch<SetStateAction<boolean>>,
  panelSelector: string,
  mainSelector: string,
  triggerSelector: string,
  breakpoint: number,
) {
  useEffect(() => {
    const media = matchMedia(`(max-width: ${breakpoint}px)`);
    const reset = () => setOpen(false);
    media.addEventListener("change", reset);
    return () => media.removeEventListener("change", reset);
  }, [setOpen, breakpoint]);

  useEffect(() => {
    if (!open || !matchMedia(`(max-width: ${breakpoint}px)`).matches) return;
    const panel = document.querySelector<HTMLElement>(panelSelector);
    const main = document.querySelector<HTMLElement>(mainSelector);
    if (!panel) return;
    const unlock = lockPageScroll();
    const wasInert = main?.inert || false;
    if (main) main.inert = true;
    const controls = () => Array.from(panel.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]',
    )).filter((element) => element.getClientRects().length > 0);
    const frame = requestAnimationFrame(() => controls()[0]?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); setOpen(false); }
      if (event.key !== "Tab") return;
      const all = controls(), first = all[0], last = all[all.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("keydown", onKey);
      if (main) main.inert = wasInert;
      unlock();
      document.querySelector<HTMLButtonElement>(triggerSelector)?.focus();
    };
  }, [open, setOpen, panelSelector, mainSelector, triggerSelector, breakpoint]);
}
