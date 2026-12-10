export function WbfLogo({ size = 88 }: { size?: number }) {
  return (
    <img
      src="/brand/wbf-logo-256.webp"
      srcSet="/brand/wbf-logo-128.webp 128w, /brand/wbf-logo-256.webp 256w, /brand/wbf-logo-512.webp 512w"
      sizes={`${size}px`}
      width={size}
      height={size}
      alt=""
      decoding="async"
    />
  );
}

export type SocialBrand = "instagram" | "facebook" | "linkedin" | "youtube";

export function SocialLogo({
  name,
  size = 24,
}: {
  name: SocialBrand;
  size?: number;
}) {
  return (
    <img
      className="official-social-logo"
      src={`/brand/social/${name}.webp`}
      width={size}
      height={size}
      alt=""
      aria-hidden="true"
      decoding="async"
      style={{ width: size, height: size, objectFit: "contain", flexShrink: 0 }}
    />
  );
}
