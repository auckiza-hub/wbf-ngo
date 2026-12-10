"use client";

import { forwardRef, useId, type SVGProps } from "react";
import { Heart } from "lucide-react";
import { iconArtwork } from "../icons/artwork";

export type RealisticIconName =
  | "handshake"
  | "users"
  | "user"
  | "leaf"
  | "sprout"
  | "globe"
  | "heart"
  | "heart-pulse"
  | "hand-heart"
  | "target"
  | "graduation-cap"
  | "book-open"
  | "shield-check"
  | "calendar"
  | "map-pin"
  | "mail"
  | "phone"
  | "home"
  | "search"
  | "clock"
  | "trophy"
  | "palette"
  | "lightbulb"
  | "shopping-bag"
  | "file"
  | "wallet"
  | "credit-card"
  | "laptop"
  | "smartphone"
  | "scale"
  | "flower"
  | "package"
  | "coins"
  | "building"
  | "landmark"
  | "message"
  | "lock"
  | "bell"
  | "folder"
  | "shirt"
  | "truck"
  | "gem"
  | "pencil"
  | "image"
  | "video"
  | "clipboard"
  | "save"
  | "trash"
  | "compass"
  | "cookie"
  | "inbox"
  | "chart"
  | "eye"
  | "send";

const materials = {
  green: ["#c7e6a0", "#47996a", "#0e513b"],
  gold: ["#fff1b0", "#dfad4f", "#946022"],
  red: ["#ffb1a5", "#e36667", "#a62f44"],
  blue: ["#c8e9f1", "#6da8c4", "#2c5f86"],
  metal: ["#a8bbbc", "#45616a", "#20373f"],
  paper: ["#ffffff", "#f4efdf", "#d4cbb4"],
  skin: ["#f6d1ac", "#d9a477", "#ad724d"],
};

export const RealisticIcon = forwardRef<
  SVGSVGElement,
  SVGProps<SVGSVGElement> & {
    name: RealisticIconName;
    size?: string | number;
  }
>(function RealisticIcon(
  { name, size = 28, className, children, ...props },
  ref,
) {
  const uid = `object-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (name === "heart") {
    return (
      <Heart ref={ref} size={size} className={className} {...props}>
        {children}
      </Heart>
    );
  }
  return (
    <svg
      ref={ref}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden={
        props["aria-label"] || props["aria-labelledby"] || props.role
          ? undefined
          : true
      }
      {...props}
      className={["realistic-icon", `realistic-icon-${name}`, className]
        .filter(Boolean)
        .join(" ")}
    >
      <defs>
        {Object.entries(materials).map(([material, colors]) => (
          <linearGradient
            key={material}
            id={`${uid}-${material}`}
            x1="6"
            y1="3"
            x2="38"
            y2="45"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor={colors[0]} />
            <stop offset=".45" stopColor={colors[1]} />
            <stop offset="1" stopColor={colors[2]} />
          </linearGradient>
        ))}
      </defs>
      <g
        stroke="none"
        strokeWidth="1"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {iconArtwork(name, (material) => `url(#${uid}-${material})`)}
      </g>
      {children}
    </svg>
  );
});
