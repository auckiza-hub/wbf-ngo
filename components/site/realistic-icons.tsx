import { useId } from "react";

export type RealisticIconName =
  | "handshake"
  | "users"
  | "leaf"
  | "sprout"
  | "globe"
  | "heart"
  | "hand-heart"
  | "target"
  | "graduation-cap"
  | "book-open"
  | "shield-check";

export function RealisticIcon({
  name,
  size = 28,
  className,
}: {
  name: RealisticIconName;
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");

  switch (name) {
    case "handshake":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-a`} x1="6" y1="14" x2="26" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F5B971" />
              <stop offset="100%" stopColor="#D9822B" />
            </linearGradient>
            <linearGradient id={`${uid}-b`} x1="42" y1="14" x2="20" y2="34" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F8CBA6" />
              <stop offset="100%" stopColor="#E09453" />
            </linearGradient>
          </defs>
          <path d="M5 17h7v15H5a2 2 0 0 1-2-2V19a2 2 0 0 1 2-2Z" fill="#48311f" />
          <path d="M43 17h-7v15h7a2 2 0 0 0 2-2V19a2 2 0 0 0-2-2Z" fill="#573a24" />
          <path
            d="M12 19.5c3-2.5 7.5-3.2 11.5-1.5l7.5 4.2a2.6 2.6 0 0 1-1.3 4.8c1.2.9 1.1 2.7-.2 3.5.9 1 .5 2.7-.8 3.2.4 1.3-.6 2.6-2 2.6-1.2 0-2.5-.5-3.7-1.2l-11-6.6V19.5Z"
            fill={`url(#${uid}-a)`}
          />
          <path
            d="M36 19.5c-2.8-2.2-6.8-3-10.5-1.6l-5.2 2.6a2.3 2.3 0 0 0 .8 4.3c1.8.3 3.4-.5 4.7-1.4l8.7 5.2L36 28V19.5Z"
            fill={`url(#${uid}-b)`}
          />
          <path
            d="M14.5 29.5c1.1-.8 2.6-.5 3.3.6.7 1 .4 2.5-.7 3.2l-1.2.8c-1.1.7-2.6.4-3.3-.7-.7-1-.4-2.4.7-3.1l1.2-.8Zm4 2.4c1.1-.8 2.6-.5 3.3.6.7 1 .4 2.5-.7 3.2l-1.1.7c-1.1.7-2.6.4-3.3-.7-.7-1-.4-2.4.7-3.1l1.1-.7Z"
            fill="#F3B06B"
            stroke="#B45309"
            strokeWidth="0.7"
          />
        </svg>
      );

    case "users":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-u1`} x1="16" y1="8" x2="32" y2="26" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#a46d43" />
              <stop offset="100%" stopColor="#48311f" />
            </linearGradient>
            <linearGradient id={`${uid}-u2`} x1="8" y1="26" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#835736" />
              <stop offset="100%" stopColor="#3c2818" />
            </linearGradient>
          </defs>
          <circle cx="33" cy="17" r="5" fill="#debe97" />
          <path d="M27 36c0-4.4 3.6-8 8-8s8 3.6 8 8v3H27v-3Z" fill="#c19867" />
          <circle cx="15" cy="17" r="5" fill="#debe97" />
          <path d="M5 36c0-4.4 3.6-8 8-8s8 3.6 8 8v3H5v-3Z" fill="#c19867" />
          <circle cx="24" cy="15" r="6.5" fill={`url(#${uid}-u1)`} stroke="#FFFFFF" strokeWidth="1.5" />
          <path
            d="M12.5 39c0-6.2 5.1-11.2 11.5-11.2S35.5 32.8 35.5 39v2.5h-23V39Z"
            fill={`url(#${uid}-u2)`}
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
        </svg>
      );

    case "leaf":
    case "sprout":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-lf`} x1="10" y1="38" x2="38" y2="8" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6a462b" />
              <stop offset="55%" stopColor="#c19867" />
              <stop offset="100%" stopColor="#a06b42" />
            </linearGradient>
          </defs>
          <path
            d="M39 9C24 9 13 17 13 29c0 3.3 1 6.1 2.7 8.2C27.5 37.5 38 27 39 9Z"
            fill={`url(#${uid}-lf)`}
          />
          <path
            d="M10 40c4-7 11-14 23-22"
            stroke="#f2e5d5"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M18 31l7-1.5M23 25.5l6.5-1.2M27.5 20l5-1"
            stroke="#f2e5d5"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );

    case "globe":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${uid}-gl`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#d8b182" />
              <stop offset="65%" stopColor="#ba8d56" />
              <stop offset="100%" stopColor="#774f31" />
            </radialGradient>
          </defs>
          <circle cx="24" cy="24" r="19" fill={`url(#${uid}-gl)`} />
          <path
            d="M14 13c3-1 6 1 7 3s-2 4-1 6 4 2 5 5-2 6-5 7-6-2-7-5-2-5-2-9 0-6 3-7Zm17-2c4 1 7 5 8 9-3 1-5 0-6-2s-3-1-4-3 0-3 2-4Zm-2 15c3-1 7 1 8 4s-1 7-4 8-5-2-6-5-1-6 2-7Z"
            fill="#a46d43"
          />
          <ellipse cx="17" cy="14" rx="5" ry="2.5" transform="rotate(-25 17 14)" fill="#FFFFFF" fillOpacity="0.32" />
        </svg>
      );

    case "heart":
    case "hand-heart":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`${uid}-ht`} cx="35%" cy="30%" r="75%">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="60%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#9F1239" />
            </radialGradient>
          </defs>
          <path
            d="M24 41s-14.5-8.9-14.5-19.3C9.5 15.8 14 11.5 19.3 11.5c2.7 0 4.7 1.3 4.7 1.3s2-1.3 4.7-1.3C34 11.5 38.5 15.8 38.5 21.7 38.5 32.1 24 41 24 41Z"
            fill={`url(#${uid}-ht)`}
          />
          <ellipse cx="16.5" cy="18" rx="3.2" ry="1.8" transform="rotate(-35 16.5 18)" fill="#FFFFFF" fillOpacity="0.4" />
        </svg>
      );

    case "target":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="18" fill="#EF4444" />
          <circle cx="24" cy="24" r="13" fill="#FFFFFF" />
          <circle cx="24" cy="24" r="8" fill="#EF4444" />
          <circle cx="24" cy="24" r="3.5" fill="#FACC15" />
          <path d="M24 24L39 9" stroke="#362b23" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M35 7l2 6 6 2-4-4-4-4Z" fill="#af8148" />
        </svg>
      );

    case "graduation-cap":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M12 22v10c0 3.5 5.4 6 12 6s12-2.5 12-6V22l-12 5-12-5Z" fill="#362b23" />
          <path d="M24 10L4 19l20 9 20-9-20-9Z" fill="#514237" />
          <path d="M40 21v12" stroke="#F59E0B" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="40" cy="34" r="2.5" fill="#FBBF24" />
        </svg>
      );

    case "book-open":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <path d="M6 12c6-2 13-1 18 3v24c-5-3.5-12-4.5-18-2.5V12Z" fill="#6a462b" />
          <path d="M42 12c-6-2-13-1-18 3v24c5-3.5 12-4.5 18-2.5V12Z" fill="#573a24" />
          <path d="M9 14.5c5-1.5 10.5-.7 14 2.5v19c-4-2.5-9-3.2-14-1.8V14.5Z" fill="#FEF9C3" />
          <path d="M39 14.5c-5-1.5-10.5-.7-14 2.5v19c4-2.5 9-3.2 14-1.8V14.5Z" fill="#FEF08A" />
        </svg>
      );

    case "shield-check":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 48 48"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`${uid}-sh`} x1="10" y1="8" x2="38" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#a46d43" />
              <stop offset="100%" stopColor="#48311f" />
            </linearGradient>
          </defs>
          <path
            d="M24 6L9 12v11c0 10.2 6.4 17.7 15 20 8.6-2.3 15-9.8 15-20V12L24 6Z"
            fill={`url(#${uid}-sh)`}
          />
          <path
            d="M17.5 24.5l4.5 4.5 9.5-9.5"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}
