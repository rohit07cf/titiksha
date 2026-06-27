// Client helper for the Reflection Bar's hybrid-search endpoint.
//
// The deterministic, offline matcher in src/lib/reflectionSearch.ts remains the
// default the ReflectionBar component renders today. This calls the live
// backend instead, gated on NEXT_PUBLIC_API_URL. Note its response contract
// (a single framing narrative + up to two readings) differs from the
// deterministic two-tier {cat, balm, lens} shape, so adopting it in the UI is a
// deliberate component change, not a drop-in swap — see the summary.

export interface ReflectionArticle {
  title: string;
  slug: string;
  category: string;
}

export interface ReflectResponse {
  framingNarrative: string;
  articles: ReflectionArticle[];
}

/**
 * True when the ReflectionBar should call the live hybrid endpoint instead of
 * the deterministic offline matcher. Set NEXT_PUBLIC_REFLECT_LIVE=1 to enable;
 * NEXT_PUBLIC_API_URL stays optional (empty → same-origin /api/reflect).
 */
export function reflectionApiEnabled(): boolean {
  return process.env.NEXT_PUBLIC_REFLECT_LIVE === "1";
}

export async function fetchReflection(text: string): Promise<ReflectResponse> {
  const base = process.env.NEXT_PUBLIC_API_URL ?? "";
  const res = await fetch(`${base}/api/reflect`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) {
    const detail = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(detail.error ?? "The reflection bar is resting.");
  }
  return (await res.json()) as ReflectResponse;
}
