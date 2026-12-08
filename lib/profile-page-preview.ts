export function profilePagePreview(page: number) {
  const withoutFooter = (page >= 2 && page <= 16) || page === 18 || page === 19;
  return {
    src: withoutFooter
      ? `/images/profile-2025/previews/page-${page}.svg`
      : `/images/profile-2025/page-${page}.webp`,
    width: 2200,
    height: withoutFooter ? 1428 : 1556,
  };
}
