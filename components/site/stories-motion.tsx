"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, X } from "lucide-react";
import { lockPageScroll } from "@/lib/scroll-lock";
import stories from "@/lib/instagram-reels.json";

function Instagram({ size = 20 }: { size?: number }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <radialGradient id={`${id}-ig`} cx="30%" cy="107%" r="150%">
          <stop offset="0%" stopColor="#fdf497" />
          <stop offset="5%" stopColor="#fdf497" />
          <stop offset="45%" stopColor="#fd5949" />
          <stop offset="60%" stopColor="#d6249f" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill={`url(#${id}-ig)`} />
      <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" strokeWidth="1.7" />
      <circle cx="16.2" cy="7.8" r="1" fill="#fff" />
    </svg>
  );
}

export function StoriesMotion() {
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const activeCard = useRef<HTMLButtonElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const change = (direction: number) => setActive((current) => (current + direction + stories.length) % stories.length);
  const visibleStories = [-1, 0, 1].map((offset) => {
    const index = (active + offset + stories.length) % stories.length;
    return { story: stories[index], index, offset };
  });

  useEffect(() => {
    if (playing === null) return;
    const modal = dialog.current;
    modal?.showModal();
    const unlock = lockPageScroll();
    return () => { modal?.close(); unlock(); };
  }, [playing]);

  return (
    <section className="stories-motion" aria-labelledby="stories-motion-title">
      <div className="container">
        <header className="stories-motion-heading">
          <div>
            <p className="eyebrow">FROM OUR COMMUNITY</p>
            <h2 id="stories-motion-title">Stories in motion.</h2>
            <p>People, purpose and everyday moments from Well Being Foundation.</p>
          </div>
          <a className="stories-instagram-link" href="https://www.instagram.com/wbfngo/reels/" target="_blank" rel="noreferrer">
            <Instagram size={20} aria-hidden="true" /> @wbfngo <ArrowUpRight size={18} aria-hidden="true" />
          </a>
        </header>
        <div className="stories-deck" role="region" aria-roledescription="carousel" aria-label="WBF Instagram stories"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
              event.preventDefault(); change(event.key === "ArrowRight" ? 1 : -1);
              requestAnimationFrame(() => activeCard.current?.focus());
            }
          }}
          onPointerDown={(event) => { dragged.current = false; dragStart.current = { x: event.clientX, y: event.clientY }; }}
          onPointerCancel={() => { dragStart.current = null; }}
          onPointerUp={(event) => {
            const start = dragStart.current;
            dragStart.current = null;
            if (!start) return;
            const dx = event.clientX - start.x;
            if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(event.clientY - start.y)) {
              dragged.current = true; change(dx < 0 ? 1 : -1);
            }
          }}
          onClickCapture={(event) => {
            if (dragged.current) { event.preventDefault(); event.stopPropagation(); dragged.current = false; }
          }}
        >
          {visibleStories.map(({ story, index, offset }) => {
            return (
              <button key={story.id} type="button" className="stories-reel" data-active={index === active}
                ref={index === active ? activeCard : undefined}
                style={{ "--story-offset": offset, zIndex: index === active ? 3 : 1 } as CSSProperties}
                aria-label={index === active ? `Play ${story.title}` : `Show ${story.title}`}
                onClick={() => index === active ? setPlaying(index) : setActive(index)}>
                <img src={story.image} alt={story.title} width={360} height={640} loading="lazy" draggable={false} />
                <span className="stories-reel-shade" aria-hidden="true" />
                <span className="stories-reel-badge"><Instagram size={16} aria-hidden="true" /> WBF REELS</span>
                <span className="stories-reel-play" aria-hidden="true"><Play size={26} fill="currentColor" /></span>
                <span className="stories-reel-caption"><small>{story.label}</small><strong>{story.title}</strong></span>
              </button>
            );
          })}
        </div>
        <div className="stories-controls">
          <button type="button" aria-label="Previous story" onClick={() => change(-1)}><ArrowLeft size={20} /></button>
          <select className="stories-select" aria-label="Choose a reel" value={active} onChange={(event) => setActive(Number(event.target.value))}>
            {stories.map((story, index) => <option key={story.id} value={index}>{index + 1} / {stories.length} · {story.title}</option>)}
          </select>
          <button type="button" aria-label="Next story" onClick={() => change(1)}><ArrowRight size={20} /></button>
        </div>
        <p className="stories-status" aria-live="polite" aria-atomic="true">{active + 1} / {stories.length} · {stories[active].title}</p>
      </div>
      <dialog ref={dialog} className="stories-player" aria-labelledby="stories-player-title" onCancel={() => setPlaying(null)} onClose={() => setPlaying(null)} onClick={(event) => { if (event.target === event.currentTarget) setPlaying(null); }}>
        {playing !== null && <div className="stories-player-inner">
          <header><h3 id="stories-player-title">{stories[playing].title}</h3><button type="button" autoFocus aria-label="Close video" onClick={() => setPlaying(null)}><X size={22} /></button></header>
          <iframe src={`https://www.instagram.com/reel/${stories[playing].id}/embed/`} title={`Instagram reel: ${stories[playing].title}`} allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowFullScreen />
          <a href={`https://www.instagram.com/reel/${stories[playing].id}/`} target="_blank" rel="noreferrer">Watch on Instagram <ArrowUpRight size={17} aria-hidden="true" /></a>
        </div>}
      </dialog>
    </section>
  );
}
