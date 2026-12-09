export type GeneratedPage = {
  html: string;
  system: string;
  variant: string;
  improvement: string;
};

const store = new Map<string, GeneratedPage>();

export function setPage(slug: string, page: GeneratedPage) {
  store.set(slug, page);
}

export function getPage(slug: string): GeneratedPage | undefined {
  return store.get(slug);
}

export function allPages(): Record<string, string> {
  const result: Record<string, string> = {};
  store.forEach((page, slug) => {
    result[`${page.variant} (from ${page.system})`] = `/api/generated/${slug}`;
  });
  return result;
}

export function allPagesDetailed(): { slug: string; system: string; variant: string; improvement: string; route: string }[] {
  const items: { slug: string; system: string; variant: string; improvement: string; route: string }[] = [];
  store.forEach((page, slug) => {
    items.push({ slug, system: page.system, variant: page.variant, improvement: page.improvement, route: `/api/generated/${slug}` });
  });
  return items;
}
