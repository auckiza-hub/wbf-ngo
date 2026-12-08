"use client";
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import {
  Menu,
  X,
  Search,
  Heart,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Home,
  ShoppingBag,
  UserRound,
  LogOut,
  Settings,
  ClipboardList,
  Download,
} from "lucide-react";
import { api } from "@/lib/client";
import { lockPageScroll } from "@/lib/scroll-lock";
import { Brand } from "./shared";
import { LocationPicker } from "./location-picker";
import { governanceAreas, navigation } from "@/lib/content";
import { useSite } from "./context";
import { foundationLinks } from "@/lib/foundation-pages";
import { thematicLinks } from "@/lib/thematic-pages";
import { impactLinks } from "@/lib/impact-pages";
import { initiativeLinks } from "@/lib/initiative-pages";
import { eventLinks } from "@/lib/event-pages";
import { mediaLinks } from "@/lib/media-pages";
import { resourceTopicLinks } from "@/lib/resource-pages";
import { involvementLinks } from "@/lib/involvement-pages";

const subnavigation: Record<string, [string, string][]> = {
  "/about/": foundationLinks,
  "/our-work/": thematicLinks,
  "/governance/": governanceAreas.map(({ id, title }) => [
    title,
    `/${id}/`,
  ]),
  "/events/": eventLinks,
  "/our-impact/": impactLinks,
  "/focus-areas/": initiativeLinks,
  "/blog/": mediaLinks,
  "/get-involved/": involvementLinks,
  "/resources/": resourceTopicLinks,
};
function HeaderSearch() {
  const { user } = useSite();
  return (
    <form
      className="masthead-search"
      action="/search/"
      role="search"
      aria-label="Site search"
    >
      <input
        type="search"
        name="q"
        aria-label="Search website content"
        placeholder="Search WBF…"
        required
        maxLength={120}
      />
      <span className="search-pill-divider" aria-hidden="true" />
      <a className="search-pill-account" href={user ? "/user/" : "/login/"} aria-label={user ? "My account" : "Sign in"}>
        <UserRound size={18} aria-hidden="true" />
      </a>
      <button type="submit" aria-label="Search website">
        <Search size={19} aria-hidden="true" />
      </button>
    </form>
  );
}
export function Header({ path }: { path: string }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [accountError, setAccountError] = useState("");
  const [signingOut, setSigningOut] = useState(false);
  const root = useRef<HTMLElement>(null);
  const { organization: o, user, refreshUser } = useSite();
  const links: { label: string; href: string; visible: boolean }[] =
    o.navigation ||
    navigation.map(([label, href]) => ({ label, href, visible: true }));
  const navigationLinks = links.filter(
    (link) => link.visible && link.href !== "/",
  );
  const activeNavigation =
    navigationLinks.find((link) => path.startsWith(link.href))?.href ||
    navigationLinks.find(
      (link) =>
        link.href === "/blog/" &&
        ["/news/", "/photos/", "/gallery/", "/videos/", "/films/"].includes(
          path,
        ),
    )?.href ||
    navigationLinks.find((link) =>
      subnavigation[link.href]?.some(([, child]) => child === path),
    )?.href;
  const menuGroups = navigationLinks
    .map((link, index) => ({
      ...link,
      id: `header-submenu-${index}`,
      items: subnavigation[link.href],
    }))
    .filter((group) => group.items?.length);
  const activeMenu = menuGroups.find((group) => group.id === expanded);
  function cancelHoverClose() {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = null;
  }
  function supportsHover(event: ReactPointerEvent) {
    return event.pointerType === "mouse" &&
      window.matchMedia("(min-width: 1101px) and (hover: hover) and (pointer: fine)").matches;
  }
  function openOnHover(event: ReactPointerEvent, id: string | null) {
    if (!supportsHover(event)) return;
    cancelHoverClose();
    setExpanded(id);
  }
  function closeOnLeave(event: ReactPointerEvent, id: string) {
    if (!supportsHover(event)) return;
    cancelHoverClose();
    hoverCloseTimer.current = setTimeout(() => {
      setExpanded((current) => current === id ? null : current);
      hoverCloseTimer.current = null;
    }, 200);
  }
  useEffect(() => () => cancelHoverClose(), []);
  function closeSubmenu() {
    cancelHoverClose();
    const id = expanded;
    setExpanded(null);
    requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLButtonElement>(`[aria-controls="${id}"]`)
        ?.focus(),
    );
  }

  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) {
        setExpanded(null);
        setOpen(false);
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || root.current?.querySelector("dialog[open]")) return;
      if (expanded) {
        const trigger = root.current?.querySelector<HTMLButtonElement>(
          `[aria-controls="${expanded}"]`,
        );
        setExpanded(null);
        requestAnimationFrame(() => trigger?.focus());
      } else if (open) {
        setOpen(false);
        root.current
          ?.querySelector<HTMLButtonElement>(".masthead-toggle")
          ?.focus();
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [expanded, open]);
  useEffect(() => {
    const header = root.current;
    const site = header?.parentElement;
    if (!header || !site) return;
    const measure = () =>
      site.style.setProperty(
        "--site-header-height",
        `${header.getBoundingClientRect().height}px`,
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    const updateScroll = () => setScrolled(window.scrollY > 24);
    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", updateScroll);
      site.style.removeProperty("--site-header-height");
    };
  }, []);
  useEffect(() => {
    if (!activeMenu || !window.matchMedia("(max-width: 1100px)").matches) return;
    const frame = requestAnimationFrame(() =>
      root.current
        ?.querySelector<HTMLAnchorElement>(".masthead-mega-links a")
        ?.focus(),
    );
    return () => cancelAnimationFrame(frame);
  }, [expanded]);
  useEffect(() => {
    const media = window.matchMedia("(max-width: 1100px)");
    const reset = () => { setOpen(false); setExpanded(null); };
    media.addEventListener("change", reset);
    return () => media.removeEventListener("change", reset);
  }, []);
  useEffect(() => { setOpen(false); setExpanded(null); }, [path]);
  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 1100px)").matches) return;
    const unlockScroll = lockPageScroll();
    const background = Array.from(root.current?.parentElement?.children || [])
      .filter((node): node is HTMLElement => node instanceof HTMLElement &&
        (node.id === "main-content" || node.tagName === "FOOTER"));
    const previous = background.map((node) => node.inert);
    background.forEach((node) => { node.inert = true; });
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== "Tab" || root.current?.querySelector("dialog[open]")) return;
      const controls = Array.from(root.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex="0"]',
      ) || []).filter((node) => node.getClientRects().length > 0 && !node.closest("dialog:not([open])"));
      const first = controls[0], last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    };
    document.addEventListener("keydown", trapFocus);
    return () => {
      unlockScroll();
      background.forEach((node, index) => { node.inert = previous[index]; });
      document.removeEventListener("keydown", trapFocus);
    };
  }, [open]);
  const toggle = (id: string) => {
    cancelHoverClose();
    setExpanded(expanded === id ? null : id);
  };
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header
        className="wbf-masthead emerald-glass-header"
        ref={root}
        data-scrolled={scrolled}
        data-menu-open={open}
        onBlur={(event) => {
          if (
            event.relatedTarget &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            setExpanded(null);
        }}
      >
        <div className="navigation-backdrop" aria-hidden="true" />
        <div className="masthead-topline">
          <span>Non-Profit Organization</span>
          <LocationPicker />
        </div>
        <div className="masthead-bar">
          <Brand full />
          <a className="mobile-contribute" href="/donate/" aria-label="Contribute">
            <Heart size={21} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="masthead-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="wbf-menu-panel"
            onClick={() => {
              setOpen(!open);
              setExpanded(null);
            }}
          >
            {open ? <X size={23} /> : <Menu size={23} />}
          </button>
          <HeaderSearch />
          <div
            id="wbf-menu-panel"
            className={"masthead-panel" + (open ? " is-open" : "")}
            onClick={(event) => {
              if ((event.target as Element).closest("a[href]")) {
                setOpen(false);
                setExpanded(null);
              }
            }}
          >
          <div className="masthead-tools">
            <div className={"masthead-actions" + (!user ? " is-guest" : "")}>
              <a
                className="header-action header-downloads"
                href="/downloads/"
                aria-current={path === "/downloads/" ? "page" : undefined}
              >
                <Download size={18} aria-hidden="true" />
                <span>Download</span>
              </a>
              <a className="masthead-donate header-action" href="/donate/">
                <Heart size={19} aria-hidden="true" />
                <span>Contribute</span>
              </a>
              {user ? (
                <div
                  className="header-account"
                  onPointerEnter={(event) => openOnHover(event, "header-account-menu")}
                  onPointerLeave={(event) => closeOnLeave(event, "header-account-menu")}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget))
                      setExpanded((current) =>
                        current === "header-account-menu" ? null : current,
                      );
                  }}
                >
                  <button
                    type="button"
                    className="portal-register header-action"
                    title={user.name || "My account"}
                    aria-expanded={expanded === "header-account-menu"}
                    aria-controls="header-account-menu"
                    onClick={() => toggle("header-account-menu")}
                  >
                    <UserRound size={18} aria-hidden="true" />
                    <span className="header-account-name">
                      {user.name || "My account"}
                    </span>
                    <ChevronDown size={15} aria-hidden="true" />
                  </button>
                  {expanded === "header-account-menu" && (
                    <nav
                      className="header-account-menu"
                      id="header-account-menu"
                      aria-label="My account"
                    >
                      <div className="header-account-summary">
                        <strong>{user.name}</strong>
                        <small>{user.email}</small>
                      </div>
                      <a href="/user/?tab=profile">
                        <UserRound size={17} />
                        My Profile
                      </a>
                      <a href="/user/">
                        <Home size={17} />
                        Account overview
                      </a>
                      <a href="/user/?tab=applications">
                        <ClipboardList size={17} />
                        My applications
                      </a>
                      <a href="/user/?tab=donations">
                        <Heart size={17} />
                        My donations
                      </a>
                      <a href="/user/?tab=settings">
                        <Settings size={17} />
                        Settings
                      </a>
                      {user.permissions?.length > 0 && (
                        <a href="/admin/">
                          <Settings size={17} />
                          Administration
                        </a>
                      )}
                      <button
                        type="button"
                        disabled={signingOut}
                        onClick={async () => {
                          setSigningOut(true);
                          setAccountError("");
                          try {
                            await api("auth/logout", "POST", {});
                            await refreshUser();
                            setExpanded(null);
                          } catch (error) {
                            setAccountError(
                              error instanceof Error
                                ? error.message
                                : "Could not sign out. Please try again.",
                            );
                          } finally {
                            setSigningOut(false);
                          }
                        }}
                      >
                        <LogOut size={17} />
                        {signingOut ? "Signing out…" : "Sign out"}
                      </button>
                      {accountError && <p role="alert">{accountError}</p>}
                    </nav>
                  )}
                </div>
              ) : (
                <>
                  <a href="/login/" className="header-action header-login">
                    Log in
                  </a>
                  <a
                    href="/register/"
                    className="portal-register header-action header-register"
                  >
                    Register
                  </a>
                </>
              )}
              <div className="header-account header-partner"
                onPointerEnter={(event) => openOnHover(event, "header-partner-menu")}
                onPointerLeave={(event) => closeOnLeave(event, "header-partner-menu")}
              >
                <button
                  type="button"
                  className="header-action"
                  aria-expanded={expanded === "header-partner-menu"}
                  aria-controls="header-partner-menu"
                  onClick={() => toggle("header-partner-menu")}
                >
                  Partner <ChevronDown size={15} aria-hidden="true" />
                </button>
                {expanded === "header-partner-menu" && (
                  <nav
                    id="header-partner-menu"
                    className="header-account-menu"
                    aria-label="Partner options"
                  >
                    <a href="/csr-partnerships/#partner-form">
                      <ClipboardList size={17} aria-hidden="true" />
                      Partner Form
                    </a>
                    <a href="/partner-login/">
                      <UserRound size={17} aria-hidden="true" />
                      Partner Login
                    </a>
                  </nav>
                )}
              </div>
            </div>
          </div>
          <nav
            id="wbf-navigation"
            className={"masthead-nav" + (open ? " is-open" : "")}
            aria-label="Main navigation"
            data-mega-open={!!activeMenu}
          >
            {navigationLinks.map(({ label, href }, i) => {
              const children = subnavigation[href];
              const id = `header-submenu-${i}`;
              const active =
                activeNavigation === href ||
                (href === "/store/" && path === "/product/");
              return (
                <div
                  key={href + i}
                  className={"masthead-nav-item" + (active ? " is-active" : "")}
                  onPointerEnter={(event) => openOnHover(event, children ? id : null)}
                  onPointerLeave={(event) => closeOnLeave(event, id)}
                >
                  <div className="masthead-nav-label">
                    <a
                      href={href}
                      target={
                        href.replace(/\/$/, "") === "/store"
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        href.replace(/\/$/, "") === "/store"
                          ? "noopener noreferrer"
                          : undefined
                      }
                      aria-current={path === href ? "page" : undefined}
                    >
                      {href === "/" && <Home size={17} />}
                      {href === "/store/" && <ShoppingBag size={16} />}
                      {href.replace(/\/$/, "") === "/store" ? "E-Store" : label}
                    </a>
                    {children && (
                      <button
                        type="button"
                        aria-label={`${label} submenu`}
                        aria-expanded={expanded === id}
                        aria-controls={id}
                        onClick={() => toggle(id)}
                      >
                        <ChevronDown size={13} />
                      </button>
                    )}
                  </div>
                  {children && expanded === id && (
                    <div
                      className="masthead-mega"
                      id={id}
                      aria-label={label + " links"}
                    >
                      <div className="masthead-mega-heading">
                        <span>{label}</span>
                        <button
                          type="button"
                          aria-label="Close navigation dropdown"
                          onClick={closeSubmenu}
                        >
                          <X size={18} />
                        </button>
                      </div>
                      <div className="masthead-mega-links">
                        {children.map(([title, url]) => (
                          <a
                            key={url}
                            href={url}
                            aria-current={path === url ? "page" : undefined}
                          >
                            <span>{title}</span>
                            <ChevronRight size={18} aria-hidden="true" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </nav>
          </div>
        </div>
      </header>
    </>
  );
}
const footerGroups = [
  [
    "Explore",
    ["About us", "/about/"],
    ["Our work", "/our-work/"],
    ["Our approach", "/our-approach/"],
    ["Our impact", "/our-impact/"],
    ["Our team", "/our-team/"],
  ],
  [
    "Take part",
    ["Volunteer with us", "/become-a-volunteer/"],
    ["Internships & careers", "/careers/"],
    ["Partner with us", "/csr-partnerships/"],
    ["Donate", "/donate/"],
    ["E-Store", "/store/"],
  ],
  [
    "Stay connected",
    ["News & stories", "/blog/"],
    ["Upcoming events", "/events/"],
    ["Photos & videos", "/photos/"],
    ["Reports & resources", "/resources/"],
    ["Contact us", "/contact/"],
  ],
] as const;
function FooterSocialIcon({
  kind,
}: {
  kind: "instagram" | "facebook" | "linkedin" | "youtube";
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="21"
      height="21"
      aria-hidden="true"
    >
      {kind === "instagram" && (
        <>
          <defs>
            <radialGradient id="wbf-footer-ig" cx="30%" cy="107%" r="150%">
              <stop offset="0%" stopColor="#fdf497" />
              <stop offset="5%" stopColor="#fdf497" />
              <stop offset="45%" stopColor="#fd5949" />
              <stop offset="60%" stopColor="#d6249f" />
              <stop offset="90%" stopColor="#285AEB" />
            </radialGradient>
          </defs>
          <rect x="1.5" y="1.5" width="21" height="21" rx="6" fill="url(#wbf-footer-ig)" />
          <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="3.2" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="16.2" cy="7.8" r="1" fill="#fff" />
        </>
      )}
      {kind === "facebook" && (
        <>
          <circle cx="12" cy="12" r="11" fill="#1877F2" />
          <path d="M13.5 22v-8.2h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.4 0-4.1 1.5-4.1 4.2v2.4H7.5v3.2h2.7V22h3.3z" fill="#fff" />
        </>
      )}
      {kind === "linkedin" && (
        <>
          <rect x="1.5" y="1.5" width="21" height="21" rx="4" fill="#0A66C2" />
          <path d="M5.5 9.8h2.8v8.8H5.5V9.8Zm1.4-4.5a1.6 1.6 0 1 1 0 3.2 1.6 1.6 0 0 1 0-3.2Zm3.7 4.5h2.7V11h.1c.4-.7 1.3-1.5 2.7-1.5 2.9 0 3.4 1.9 3.4 4.4v4.7h-2.8v-4.2c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2v4.3h-3.1V9.8Z" fill="#fff" />
        </>
      )}
      {kind === "youtube" && (
        <>
          <rect x="1" y="4" width="22" height="16" rx="5" fill="#FF0000" />
          <path d="m10 8 6 4-6 4z" fill="#fff" />
        </>
      )}
    </svg>
  );
}

export function Footer() {
  const { organization: o } = useSite();
  const socials = [
    { kind: "instagram" as const, label: "Instagram", href: o.socialInstagram },
    { kind: "facebook" as const, label: "Facebook", href: o.socialFacebook },
    { kind: "linkedin" as const, label: "LinkedIn", href: o.socialLinkedin },
    {
      kind: "youtube" as const,
      label: "YouTube",
      href: o.socialYoutube ?? "https://www.youtube.com/@wbfngo",
    },
  ].filter((s) => s.href);
  return (
    <footer className="site-footer forest-footer">
      <div className="container">
        <div className="footer-main">
          <div className="footer-brand">
            <Brand light />
            <span className="footer-accent" aria-hidden="true" />
            <p>{o.footerText}</p>
            <div
              className="footer-socials"
              aria-label="Follow Well Being Foundation"
            >
              {socials.map((s) => (
                <a
                  href={s.href}
                  key={s.kind}
                  className={"footer-social footer-social-" + s.kind}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label + " (opens in a new tab)"}
                >
                  <FooterSocialIcon kind={s.kind} />
                </a>
              ))}
            </div>
          </div>
          {footerGroups.map(([title, ...links]) => (
            <nav
              className="footer-column"
              key={title}
              aria-label={"Footer: " + title}
            >
              <h3>{title}</h3>
              <span className="footer-accent" aria-hidden="true" />
              {links.map(([label, href]) => (
                <a
                  href={href}
                  key={href}
                  target={href === "/store/" ? "_blank" : undefined}
                  rel={href === "/store/" ? "noopener noreferrer" : undefined}
                >
                  {label}
                </a>
              ))}
            </nav>
          ))}
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Well Being Foundation. All rights
            reserved.
          </span>
          <nav aria-label="Footer policies">
            <a href="/privacy/">Privacy</a>
            <a href="/terms/">Terms</a>
            <a href="/refund/">Refunds</a>
            <a href="/cookies/">Cookies</a>
            <a href="/accessibility/">Accessibility</a>
            <a href="/admin/">Admin</a>
          </nav>
        </div>
        <p className="photo-disclosure">
          Photography is illustrative. Source information: wbfngo.org. This
          independently built preview does not process live payments.
        </p>
      </div>
    </footer>
  );
}
