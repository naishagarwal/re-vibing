import { Redis } from '@upstash/redis';

export type GeneratedPage = {
  html: string;
  system: string;
  variant: string;
  improvement: string;
};

type PageMeta = { system: string; variant: string; improvement: string };

const PAGES_KEY = 'generated-pages';
const PAGE_PREFIX = 'page:';

function getRedis(): Redis | null {
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    return new Redis({
      url: process.env.KV_REST_API_URL,
      token: process.env.KV_REST_API_TOKEN,
    });
  }
  return null;
}

// In-memory fallback for local dev without Redis
const memStore = new Map<string, GeneratedPage>();

export async function setPage(slug: string, page: GeneratedPage): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.hset(PAGE_PREFIX + slug, {
      html: page.html,
      system: page.system,
      variant: page.variant,
      improvement: page.improvement,
    });
    await redis.hset(PAGES_KEY, { [slug]: JSON.stringify({ system: page.system, variant: page.variant, improvement: page.improvement }) });
  } else {
    memStore.set(slug, page);
  }
}

export async function getPage(slug: string): Promise<GeneratedPage | undefined> {
  const redis = getRedis();
  if (redis) {
    const data = await redis.hgetall<GeneratedPage>(PAGE_PREFIX + slug);
    if (!data || !data.html) return undefined;
    return data;
  }
  return memStore.get(slug);
}

export async function allPages(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  const redis = getRedis();
  if (redis) {
    const index = await redis.hgetall<Record<string, string>>(PAGES_KEY);
    if (index) {
      for (const [slug, raw] of Object.entries(index)) {
        const meta: PageMeta = typeof raw === 'string' ? JSON.parse(raw) : raw as unknown as PageMeta;
        result[`${meta.variant} (from ${meta.system})`] = `/api/generated/${slug}`;
      }
    }
  } else {
    memStore.forEach((page, slug) => {
      result[`${page.variant} (from ${page.system})`] = `/api/generated/${slug}`;
    });
  }
  return result;
}

export async function allPagesDetailed(): Promise<{ slug: string; system: string; variant: string; improvement: string; route: string }[]> {
  const items: { slug: string; system: string; variant: string; improvement: string; route: string }[] = [];
  const redis = getRedis();
  if (redis) {
    const index = await redis.hgetall<Record<string, string>>(PAGES_KEY);
    if (index) {
      for (const [slug, raw] of Object.entries(index)) {
        const meta: PageMeta = typeof raw === 'string' ? JSON.parse(raw) : raw as unknown as PageMeta;
        items.push({ slug, system: meta.system, variant: meta.variant, improvement: meta.improvement, route: `/api/generated/${slug}` });
      }
    }
  } else {
    memStore.forEach((page, slug) => {
      items.push({ slug, system: page.system, variant: page.variant, improvement: page.improvement, route: `/api/generated/${slug}` });
    });
  }
  return items;
}
