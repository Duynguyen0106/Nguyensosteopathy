/**
 * Acupuncture education corpus (American Dragon ingest, owner-permitted).
 *
 * Catalog/index metadata is statically imported (safe for Workers).
 * Full record bodies live in by-type JSON under public/corpus/by-type/ so
 * Cloudflare can serve them via the ASSETS binding. Do not bundle those
 * files into the Worker (exceeds size limits) and do not rely on
 * fs.readFileSync alone at request time (Workers have no source disk).
 */

import fs from "fs";
import path from "path";
import catalogData from "@/data/acupuncture-corpus/catalog.json";
import corpusIndex from "@/data/acupuncture-corpus/index.json";
import audit from "@/data/american-dragon/audit.json";
import { site } from "@/lib/site";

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

function typePublicPath(type: AcupunctureCorpusType) {
  return `/corpus/by-type/${type}.json`;
}

function typeDiskCandidates(type: AcupunctureCorpusType): string[] {
  const root = process.cwd();
  return [
    path.join(root, "public/corpus/by-type", `${type}.json`),
    path.join(root, "src/data/acupuncture-corpus/by-type", `${type}.json`),
  ];
}

function readTypeRecordsFromDisk(
  type: AcupunctureCorpusType,
): AcupunctureCorpusRecord[] | null {
  for (const file of typeDiskCandidates(type)) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ file)) continue;
      const parsed = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8"),
      ) as ByTypeFile;
      return parsed.records ?? [];
    } catch {
      // Workers / missing fs — fall through to ASSETS fetch.
    }
  }
  return null;
}

async function readTypeRecordsFromAssets(
  type: AcupunctureCorpusType,
): Promise<AcupunctureCorpusRecord[] | null> {
  const assetPath = typePublicPath(type);

  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    if (env.ASSETS) {
      const res = await env.ASSETS.fetch(
        new Request(`https://assets.local${assetPath}`),
      );
      if (res.ok) {
        const parsed = (await res.json()) as ByTypeFile;
        return parsed.records ?? [];
      }
    }
  } catch {
    // Not running inside a Cloudflare request context (e.g. unit tests).
  }

  try {
    const res = await fetch(`${site.websiteUrl}${assetPath}`, {
      // Corpus JSON is versioned by deploy; allow edge cache.
      next: { revalidate: 86400 },
    } as RequestInit);
    if (res.ok) {
      const parsed = (await res.json()) as ByTypeFile;
      return parsed.records ?? [];
    }
  } catch {
    // Offline / build without network.
  }

  return null;
}

async function loadTypeRecords(
  type: AcupunctureCorpusType,
): Promise<AcupunctureCorpusRecord[]> {
  if (typeCache.has(type)) return typeCache.get(type)!;

  const fromDisk = readTypeRecordsFromDisk(type);
  if (fromDisk) {
    typeCache.set(type, fromDisk);
    return fromDisk;
  }

  const fromAssets = await readTypeRecordsFromAssets(type);
  const records = fromAssets ?? [];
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
