// Perplexity Sonar client for nutrition estimation.
//
// API key plumbing: reads `EXPO_PUBLIC_PERPLEXITY_API_KEY` from the JS bundle
// at runtime. That env var is set at build/start time (.env or shell), so the
// same key ships in the bundle for every user — no per-user setup. Tradeoff:
// the bundled key is technically extractable. Acceptable for prototype /
// closed-beta; for a public release, swap this for a thin proxy that holds
// the key as a server secret (the surface area stays identical).
//
// The model is "sonar" (web-grounded, fast); we ask for a strict JSON response
// so parsing is deterministic.

const ENDPOINT = 'https://api.perplexity.ai/chat/completions';
const MODEL = 'sonar';

export type MacroEstimate = {
  cal: number;
  p: number;
  c: number;
  f: number;
  sources?: number;
};

export class PerplexityError extends Error {
  constructor(message: string, public code: 'no-key' | 'http' | 'parse' | 'network', public status?: number) {
    super(message);
    this.name = 'PerplexityError';
  }
}

export function hasApiKey(): boolean {
  return !!apiKey();
}

function apiKey(): string {
  // expo-cli inlines `process.env.EXPO_PUBLIC_*` at build time so this is just
  // a string lookup at runtime — no native module required.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (process.env.EXPO_PUBLIC_PERPLEXITY_API_KEY as string | undefined) ?? '';
}

const SYSTEM_PROMPT = [
  'You are a nutrition estimator for a body-coach app.',
  'Given a free-form meal description, estimate the calories and macros for the *full meal as described* (not per 100g).',
  'Use realistic values grounded in standard nutrition databases (USDA, Nutritionix-style).',
  'If the description is ambiguous (e.g. "salad"), use a typical serving.',
  'Respond with ONLY a single JSON object on one line, with these exact integer keys:',
  '{"cal": number, "p": number, "c": number, "f": number}',
  'cal = total kcal, p = grams of protein, c = grams of carbs, f = grams of fat.',
  'No prose, no markdown, no code fences. Just the JSON.',
].join(' ');

export async function estimateMacros(description: string): Promise<MacroEstimate> {
  const key = apiKey();
  if (!key) {
    throw new PerplexityError(
      'Perplexity API key not configured. Set EXPO_PUBLIC_PERPLEXITY_API_KEY in .env.',
      'no-key'
    );
  }

  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: description },
        ],
        temperature: 0.2,
        max_tokens: 200,
      }),
    });
  } catch (e) {
    throw new PerplexityError(
      e instanceof Error ? e.message : 'network error',
      'network'
    );
  }

  if (!response.ok) {
    const body = await response.text().catch(() => '');
    throw new PerplexityError(
      `Perplexity ${response.status}: ${body.slice(0, 200)}`,
      'http',
      response.status
    );
  }

  let data: any;
  try {
    data = await response.json();
  } catch (e) {
    throw new PerplexityError('Could not decode response JSON', 'parse');
  }

  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) {
    throw new PerplexityError('Empty response from Sonar', 'parse');
  }

  const parsed = extractJson(content);
  if (!parsed) {
    throw new PerplexityError(`Could not parse macros from: ${content.slice(0, 200)}`, 'parse');
  }

  const citations: unknown = data?.citations ?? data?.search_results;
  const sources = Array.isArray(citations) ? citations.length : undefined;

  return {
    cal: Math.max(0, Math.round(parsed.cal ?? 0)),
    p: Math.max(0, Math.round(parsed.p ?? 0)),
    c: Math.max(0, Math.round(parsed.c ?? 0)),
    f: Math.max(0, Math.round(parsed.f ?? 0)),
    sources,
  };
}

// Sonar usually obeys the "JSON only" instruction, but defensively handle:
//   - markdown code fences (```json ... ```)
//   - leading/trailing prose
//   - alternate key names
function extractJson(raw: string): { cal: number; p: number; c: number; f: number } | null {
  const cleaned = raw
    .replace(/```json\s*/gi, '')
    .replace(/```/g, '')
    .trim();

  // Find the first {...} block.
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end <= start) return null;
  const slice = cleaned.slice(start, end + 1);

  try {
    const obj = JSON.parse(slice);
    // Be tolerant of common alternate keys.
    const cal = pickNum(obj, ['cal', 'calories', 'kcal']);
    const p = pickNum(obj, ['p', 'protein', 'protein_g']);
    const c = pickNum(obj, ['c', 'carbs', 'carbohydrates', 'carbs_g']);
    const f = pickNum(obj, ['f', 'fat', 'fat_g']);
    if (cal === null || p === null || c === null || f === null) return null;
    return { cal, p, c, f };
  } catch {
    return null;
  }
}

function pickNum(obj: any, keys: string[]): number | null {
  for (const k of keys) {
    const v = obj?.[k];
    if (typeof v === 'number' && isFinite(v)) return v;
    if (typeof v === 'string') {
      const n = parseFloat(v);
      if (isFinite(n)) return n;
    }
  }
  return null;
}
