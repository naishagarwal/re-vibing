/* eslint-disable @typescript-eslint/no-explicit-any */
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

export type StudyDimension = {
  key: string;
  label: string;
  description: string;
};

export type StudyVariant = {
  name: string;
  scores: Record<string, number>;
  total: number;
  bold?: boolean;
  generatedRoute?: string;
};

export type StudySystem = {
  id: string;
  name: string;
  paper: string;
  problem: string;
  description: string;
  systemPrompt: string;
  color: string;
  dimensions: StudyDimension[];
  designDecisions: { name: string; description: string }[];
  variants: StudyVariant[];
  explanations: { name: string; text: string }[];
  best: string;
  bestDesc: string;
  originalRoute?: string;
  createdAt: string;
  initialVariants?: StudyVariant[];
  initialExplanations?: { name: string; text: string }[];
  initialBest?: string;
  initialBestDesc?: string;
};

// In-memory fallback for local dev without Redis
const memStore = new Map<string, GeneratedPage>();
const memFeedback = new Map<string, any[]>();
const memEvents = new Map<string, any[]>();
const memSnapshots = new Map<string, ScoreSnapshot[]>();
const memStudies = new Map<string, StudySystem>();

export type VariantScore = {
  name: string;
  scores: Record<string, number>;
  total: number;
  bold?: boolean;
  generatedRoute?: string;
};

export type ScoreSnapshot = {
  version: number;
  timestamp: string;
  trigger: string;
  label: string;
  table: VariantScore[];
  explanations: { name: string; text: string }[];
};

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

// --- Study log: feedback + events, keyed by system ---

export type FeedbackEntry = {
  system: string;
  variant: string;
  dimension: string;
  agentScore: number;
  humanScore: number;
  reason: string;
  timestamp: string;
};

export type StudyEvent = {
  type: 're-evaluate' | 'optimize' | 'generate' | 'apply-re-eval';
  system: string;
  timestamp: string;
  data: any;
};

export async function addFeedback(system: string, entry: FeedbackEntry): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.rpush(`feedback:${system}`, JSON.stringify(entry));
    await redis.rpush('feedback:_all', JSON.stringify(entry));
  } else {
    if (!memFeedback.has(system)) memFeedback.set(system, []);
    memFeedback.get(system)!.push(entry);
  }
}

export async function getFeedback(system?: string): Promise<FeedbackEntry[]> {
  const redis = getRedis();
  if (redis) {
    const key = system ? `feedback:${system}` : 'feedback:_all';
    const raw = await redis.lrange<string>(key, 0, -1);
    return (raw || []).map(r => typeof r === 'string' ? JSON.parse(r) : r as unknown as FeedbackEntry);
  }
  if (system) return memFeedback.get(system) || [];
  const all: FeedbackEntry[] = [];
  memFeedback.forEach(entries => all.push(...entries));
  return all;
}

export async function addEvent(system: string, event: StudyEvent): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.rpush(`events:${system}`, JSON.stringify(event));
  } else {
    if (!memEvents.has(system)) memEvents.set(system, []);
    memEvents.get(system)!.push(event);
  }
}

export async function getEvents(system: string): Promise<StudyEvent[]> {
  const redis = getRedis();
  if (redis) {
    const raw = await redis.lrange<string>(`events:${system}`, 0, -1);
    return (raw || []).map(r => typeof r === 'string' ? JSON.parse(r) : r as unknown as StudyEvent);
  }
  return memEvents.get(system) || [];
}

export async function getSystemLog(system: string): Promise<{ feedback: FeedbackEntry[]; events: StudyEvent[] }> {
  const [feedback, events] = await Promise.all([getFeedback(system), getEvents(system)]);
  return { feedback, events };
}

export async function getAllSystems(): Promise<string[]> {
  const redis = getRedis();
  if (redis) {
    const keys = await redis.keys('feedback:*');
    return keys
      .map(k => k.replace('feedback:', ''))
      .filter(k => k !== '_all')
      .sort();
  }
  const keys: string[] = [];
  memFeedback.forEach((_, k) => keys.push(k));
  memEvents.forEach((_, k) => { if (!keys.includes(k)) keys.push(k); });
  return keys.sort();
}

// --- Score snapshots: versioned history of evaluation tables ---

export async function addSnapshot(system: string, snapshot: ScoreSnapshot): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.rpush(`snapshots:${system}`, JSON.stringify(snapshot));
  } else {
    if (!memSnapshots.has(system)) memSnapshots.set(system, []);
    memSnapshots.get(system)!.push(snapshot);
  }
}

export async function getSnapshots(system: string): Promise<ScoreSnapshot[]> {
  const redis = getRedis();
  if (redis) {
    const raw = await redis.lrange<string>(`snapshots:${system}`, 0, -1);
    return (raw || []).map(r => typeof r === 'string' ? JSON.parse(r) : r as unknown as ScoreSnapshot);
  }
  return memSnapshots.get(system) || [];
}

export async function getLatestSnapshot(system: string): Promise<ScoreSnapshot | null> {
  const snapshots = await getSnapshots(system);
  return snapshots.length > 0 ? snapshots[snapshots.length - 1] : null;
}

export async function getAllSnapshots(): Promise<Record<string, ScoreSnapshot[]>> {
  const result: Record<string, ScoreSnapshot[]> = {};
  const redis = getRedis();
  if (redis) {
    const keys = await redis.keys('snapshots:*');
    for (const key of keys) {
      const system = key.replace('snapshots:', '');
      const raw = await redis.lrange<string>(key, 0, -1);
      result[system] = (raw || []).map(r => typeof r === 'string' ? JSON.parse(r) : r as unknown as ScoreSnapshot);
    }
  } else {
    memSnapshots.forEach((snaps, system) => { result[system] = snaps; });
  }
  return result;
}

// --- Study systems: custom systems created for user studies ---

const STUDIES_KEY = 'study-systems';

export async function saveStudy(study: StudySystem): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await redis.hset(STUDIES_KEY, { [study.id]: JSON.stringify(study) });
  } else {
    memStudies.set(study.id, study);
  }
}

export async function getStudy(id: string): Promise<StudySystem | null> {
  const redis = getRedis();
  if (redis) {
    const raw = await redis.hget<string>(STUDIES_KEY, id);
    if (!raw) return null;
    return typeof raw === 'string' ? JSON.parse(raw) : raw as unknown as StudySystem;
  }
  return memStudies.get(id) || null;
}

export async function getAllStudies(): Promise<StudySystem[]> {
  const redis = getRedis();
  if (redis) {
    const all = await redis.hgetall<Record<string, string>>(STUDIES_KEY);
    if (!all) return [];
    return Object.values(all).map(raw =>
      typeof raw === 'string' ? JSON.parse(raw) : raw as unknown as StudySystem
    );
  }
  const items: StudySystem[] = [];
  memStudies.forEach(s => items.push(s));
  return items;
}

export async function updateStudy(id: string, updates: Partial<StudySystem>): Promise<StudySystem | null> {
  const existing = await getStudy(id);
  if (!existing) return null;
  const updated = { ...existing, ...updates };
  await saveStudy(updated);
  return updated;
}

export async function clearStudyHistory(systemName: string): Promise<void> {
  const redis = getRedis();
  if (redis) {
    await Promise.all([
      redis.del(`feedback:${systemName}`),
      redis.del(`events:${systemName}`),
      redis.del(`snapshots:${systemName}`),
    ]);
  } else {
    memFeedback.delete(systemName);
    memEvents.delete(systemName);
    memSnapshots.delete(systemName);
  }
}

export async function deleteGeneratedPagesForSystem(systemName: string, keepOriginal: boolean): Promise<string[]> {
  const deleted: string[] = [];
  const redis = getRedis();
  if (redis) {
    const index = await redis.hgetall<Record<string, string>>(PAGES_KEY);
    if (index) {
      for (const [slug, raw] of Object.entries(index)) {
        const meta: PageMeta = typeof raw === 'string' ? JSON.parse(raw) : raw as unknown as PageMeta;
        if (meta.system !== systemName) continue;
        if (keepOriginal && meta.variant === 'Original') continue;
        await redis.del(PAGE_PREFIX + slug);
        await redis.hdel(PAGES_KEY, slug);
        deleted.push(slug);
      }
    }
  } else {
    const slugsToDelete: string[] = [];
    memStore.forEach((page, slug) => {
      if (page.system !== systemName) return;
      if (keepOriginal && page.variant === 'Original') return;
      slugsToDelete.push(slug);
    });
    slugsToDelete.forEach(slug => { memStore.delete(slug); deleted.push(slug); });
  }
  return deleted;
}
