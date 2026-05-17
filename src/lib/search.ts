import type { Product, SearchResult, SearchSource } from "@/types/domain";

// =========================================================
// Demo search engine: dependency-free hybrid scorer that
// hints at the real architecture (lexical + alias + phonetic
// + pseudo-semantic). NOT production grade — Fuse.js,
// Transformers.js, and HLC merging will replace this.
// =========================================================

const stripDiacritics = (s: string): string =>
  s.normalize("NFKC").toLowerCase().trim();

const tokensOf = (s: string): string[] =>
  stripDiacritics(s)
    .split(/[\s,।.\-_/]+/u)
    .filter(Boolean);

// Cheap Damerau-Levenshtein — capped, demo only.
function editDistance(a: string, b: string, cap = 3): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  const al = a.length;
  const bl = b.length;
  const dp = Array.from({ length: al + 1 }, () => new Array(bl + 1).fill(0));
  for (let i = 0; i <= al; i++) dp[i][0] = i;
  for (let j = 0; j <= bl; j++) dp[0][j] = j;
  for (let i = 1; i <= al; i++) {
    let rowMin = Infinity;
    for (let j = 1; j <= bl; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
      }
      if (dp[i][j] < rowMin) rowMin = dp[i][j];
    }
    if (rowMin > cap) return cap + 1;
  }
  return dp[al][bl];
}

// Tiny banglish→bangla hint for demo. Real one will be a curated map.
const banglishHints: Record<string, string> = {
  morich: "মরিচ",
  moris: "মরিচ",
  kacca: "কাঁচা",
  kacha: "কাঁচা",
  chal: "চাল",
  rice: "চাল",
  dal: "ডাল",
  mosur: "মসুর",
  moshur: "মসুর",
  tel: "তেল",
  oil: "তেল",
  chini: "চিনি",
  sugar: "চিনি",
  piaj: "পেঁয়াজ",
  peyaj: "পেঁয়াজ",
  onion: "পেঁয়াজ",
  aloo: "আলু",
  alu: "আলু",
  potato: "আলু",
  lobon: "লবণ",
  salt: "লবণ",
  atta: "আটা",
  ata: "আটা",
  flour: "আটা",
  dim: "ডিম",
  egg: "ডিম",
  dudh: "দুধ",
  milk: "দুধ",
  doodh: "দুধ",
  holud: "হলুদ",
  turmeric: "হলুদ",
  cha: "চা",
  chai: "চা",
  tea: "চা",
  sabun: "সাবান",
  soap: "সাবান"
};

function expandQuery(q: string): string[] {
  const ts = tokensOf(q);
  const expansions = new Set<string>([stripDiacritics(q)]);
  for (const t of ts) {
    expansions.add(t);
    if (banglishHints[t]) expansions.add(banglishHints[t]);
  }
  return [...expansions];
}

function scoreProduct(
  product: Product,
  expansions: readonly string[]
): { score: number; sources: SearchSource[] } {
  const haystack: Array<{ text: string; source: SearchSource }> = [
    { text: stripDiacritics(product.names.bn), source: "lexical" },
    { text: stripDiacritics(product.names.en), source: "lexical" },
    { text: stripDiacritics(product.sku), source: "lexical" },
    ...product.names.aliases.map((a) => ({
      text: stripDiacritics(a),
      source: "alias" as SearchSource
    }))
  ];

  let best = 0;
  const sources = new Set<SearchSource>();

  for (const exp of expansions) {
    if (!exp) continue;
    for (const h of haystack) {
      // exact / prefix
      if (h.text === exp) {
        best = Math.max(best, 1.0);
        sources.add(h.source);
        continue;
      }
      if (h.text.startsWith(exp) || exp.startsWith(h.text)) {
        best = Math.max(best, 0.85);
        sources.add(h.source);
      }
      if (h.text.includes(exp)) {
        best = Math.max(best, 0.78);
        sources.add(h.source);
      }
      // fuzzy — only on Latin tokens for demo perf
      if (/[a-z]/.test(exp) && /[a-z]/.test(h.text)) {
        for (const tok of h.text.split(/\s+/)) {
          const d = editDistance(tok, exp, 2);
          if (d <= 2 && tok.length >= 3) {
            const ratio = 1 - d / Math.max(tok.length, exp.length);
            if (ratio > 0.6) {
              best = Math.max(best, 0.55 + ratio * 0.25);
              sources.add("phonetic");
            }
          }
        }
      }
    }
  }

  // Pseudo-semantic boost: category match
  const catMatch = expansions.some((e) =>
    stripDiacritics(product.category).includes(e)
  );
  if (catMatch) {
    best = Math.max(best, 0.5);
    sources.add("semantic");
  }

  return { score: best, sources: [...sources] };
}

export function searchProducts(
  query: string,
  products: readonly Product[],
  limit = 20
): SearchResult[] {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const expansions = expandQuery(trimmed);

  const scored: SearchResult[] = [];
  for (const product of products) {
    const { score, sources } = scoreProduct(product, expansions);
    if (score > 0.3) {
      scored.push({ product, score, sources });
    }
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit);
}

// Trending suggestions for empty search state.
export const trendingQueries = [
  { q: "চাল", lang: "bn" as const },
  { q: "kacca moris", lang: "en" as const },
  { q: "মসুর ডাল", lang: "bn" as const },
  { q: "soybean", lang: "en" as const },
  { q: "চিনি", lang: "bn" as const },
  { q: "dim", lang: "en" as const }
];
