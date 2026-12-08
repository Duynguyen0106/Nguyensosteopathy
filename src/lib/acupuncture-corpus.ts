/**
 * Acupuncture education corpus (American Dragon ingest, owner-permitted).
 *
 * Catalog/index metadata is statically imported. Full record bodies live in
 * by-type JSON and are loaded via dynamic `import()` so Cloudflare Workers
 * (no source filesystem) can resolve them at request/build time. Do not use
 * `fs.readFileSync` for these files — it 404s individual reference pages on
 * Workers even when local `next build` succeeds.
 */

import catalogData from "@/data/acupuncture-corpus/catalog.json";
import corpusIndex from "@/data/acupuncture-corpus/index.json";
import audit from "@/data/american-dragon/audit.json";

export type AcupunctureCorpusType =
  | "points"
  | "herbs"
  | "formulas"
  | "conditions";

export type AcupunctureCorpusCategory = {
  id: AcupunctureCorpusType;
  label: string;
  description: string;
};

export type AcupunctureCorpusEntry = {
  type: AcupunctureCorpusType | string;
  slug: string;
  title?: string;
  label?: string;
  sourceUrl: string;
  summary?: string;
  status?: string;
  publishable?: boolean;
  sectionKeys?: string[];
  quality?: string | null;
  channel?: string | null;
  pinyin?: string | null;
  latin?: string | null;
  pointCode?: string | null;
  category?: string | null;
  wordCount?: number | null;
  searchText?: string;
};

export type AcupunctureCorpusRecord = {
  id: string;
  type: AcupunctureCorpusType | string;
  slug: string;
  title: string;
  rawTitle?: string;
  displayTitle?: string;
  sourceUrl: string;
  gatheredAt?: string;
  publishable?: boolean;
  sections: Record<string, string>;
  aliases?: string[];
  channel?: string | null;
  pinyin?: string | null;
  latin?: string | null;
  pointCode?: string | null;
  category?: string | null;
  searchText?: string;
  wordCount?: number;
  sectionCount?: number;
  quality?: "full" | "partial" | "thin" | string;
  attribution?: {
    sourceName: string;
    sourceUrl: string;
    author: string;
    licenseNote: string;
  };
};

export type AcupunctureCorpusIndex = {
  generatedAt: string;
  source: string;
  attribution: {
    sourceName: string;
    sourceUrl: string;
    author: string;
    licenseNote: string;
  };
  categories: AcupunctureCorpusCategory[];
  counts: Record<string, number>;
  inventoryTotal?: number;
  totalsApprox: Record<string, number>;
  entries: AcupunctureCorpusEntry[];
  pipeline: Record<string, string>;
  publishingRules: string[];
};

type ByTypeFile = {
  records?: AcupunctureCorpusRecord[];
};

export const acupunctureCorpus = corpusIndex as AcupunctureCorpusIndex;
export const americanDragonAudit = audit;

export const acupunctureCorpusTypes: AcupunctureCorpusType[] = [
  "points",
  "herbs",
  "formulas",
  "conditions",
];

const typeCache = new Map<AcupunctureCorpusType, AcupunctureCorpusRecord[]>();
const slugIndexCache = new Map<
  AcupunctureCorpusType,
  Map<string, AcupunctureCorpusRecord>
>();

async function importTypeFile(
  type: AcupunctureCorpusType,
): Promise<ByTypeFile> {
  const mod =
    type === "points"
      ? await import("@/data/acupuncture-corpus/by-type/points.json")
      : type === "herbs"
        ? await import("@/data/acupuncture-corpus/by-type/herbs.json")
        : type === "formulas"
          ? await import("@/data/acupuncture-corpus/by-type/formulas.json")
          : await import("@/data/acupuncture-corpus/by-type/conditions.json");
  // Turbopack/webpack may expose JSON on `default` or as the module namespace.
  const payload = (mod as { default?: ByTypeFile }).default ?? mod;
  return payload as ByTypeFile;
}

async function loadTypeRecords(
  type: AcupunctureCorpusType,
): Promise<AcupunctureCorpusRecord[]> {
  if (typeCache.has(type)) return typeCache.get(type)!;
  const parsed = await importTypeFile(type);
  const records = parsed.records ?? [];
  typeCache.set(type, records);
  return records;
}

async function loadSlugIndex(
  type: AcupunctureCorpusType,
): Promise<Map<string, AcupunctureCorpusRecord>> {
  if (slugIndexCache.has(type)) return slugIndexCache.get(type)!;
  const records = await loadTypeRecords(type);
  const index = new Map<string, AcupunctureCorpusRecord>();
  for (const record of records) {
    if (record.slug) index.set(record.slug, record);
  }
  slugIndexCache.set(type, index);
  return index;
}

export function isAcupunctureCorpusType(
  value: string,
): value is AcupunctureCorpusType {
  return (acupunctureCorpusTypes as string[]).includes(value);
}

export function getAcupunctureCorpusCategories(): AcupunctureCorpusCategory[] {
  return acupunctureCorpus.categories;
}

export function getAcupunctureCorpusCounts(): Record<string, number> {
  return acupunctureCorpus.counts;
}

export function getAcupunctureCorpusApproxTotals(): Record<string, number> {
  return acupunctureCorpus.totalsApprox;
}

export function getAcupunctureCorpusEntries(
  type?: AcupunctureCorpusType,
): AcupunctureCorpusEntry[] {
  const entries = (catalogData.entries ||
    acupunctureCorpus.entries ||
    []) as AcupunctureCorpusEntry[];
  if (!type) return entries;
  return entries.filter((entry) => entry.type === type);
}

export function getAcupunctureCorpusAttribution() {
  return acupunctureCorpus.attribution;
}

export function getAcupunctureCorpusPipeline() {
  return acupunctureCorpus.pipeline;
}

export function acupunctureCorpusIsDiscovered(): boolean {
  const total =
    acupunctureCorpus.inventoryTotal ??
    Object.values(acupunctureCorpus.counts || {}).reduce(
      (sum, n) => sum + (Number(n) || 0),
      0,
    );
  return total > 0;
}

export function acupunctureCorpusIsPublished(): boolean {
  return (
    acupunctureCorpus.source === "published-corpus" &&
    (acupunctureCorpus.inventoryTotal ?? 0) > 0
  );
}

export async function getAcupunctureCorpusRecords(
  type: AcupunctureCorpusType,
): Promise<AcupunctureCorpusRecord[]> {
  return loadTypeRecords(type);
}

export async function getAcupunctureCorpusRecord(
  type: AcupunctureCorpusType,
  slug: string,
): Promise<AcupunctureCorpusRecord | undefined> {
  const index = await loadSlugIndex(type);
  return index.get(slug);
}

/**
 * Static params for SSG — uses catalog.json (already bundled), not by-type bodies.
 */
export function getAllAcupunctureCorpusParams(): {
  type: AcupunctureCorpusType;
  slug: string;
}[] {
  return getAcupunctureCorpusEntries()
    .filter((entry) => {
      if (!isAcupunctureCorpusType(String(entry.type))) return false;
      if (entry.publishable === false) return false;
      return Boolean(entry.slug);
    })
    .map((entry) => ({
      type: entry.type as AcupunctureCorpusType,
      slug: entry.slug,
    }));
}

export function getAcupunctureCorpusTypeLabel(type: string): string {
  return (
    getAcupunctureCorpusCategories().find((c) => c.id === type)?.label ?? type
  );
}

/**
 * Lightweight paths for sitemap.xml — uses catalog.json (no by-type body load).
 * Prefer full/partial quality; thin is currently unused but excluded if present.
 */
export function getSitemapAcupunctureCorpusPaths(): {
  type: AcupunctureCorpusType;
  slug: string;
}[] {
  return getAcupunctureCorpusEntries()
    .filter((entry) => {
      if (!isAcupunctureCorpusType(String(entry.type))) return false;
      if (entry.publishable === false) return false;
      if (entry.quality === "thin") return false;
      return Boolean(entry.slug);
    })
    .map((entry) => ({
      type: entry.type as AcupunctureCorpusType,
      slug: entry.slug,
    }));
}
