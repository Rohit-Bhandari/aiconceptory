/** Loads a JSON file once and remembers it. A failed download is forgotten, so that the next call tries again. */
const cache = new Map<string, Promise<unknown>>();

async function load(url: string, tries: number, waitMs: number): Promise<unknown> {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`${url} answered ${res.status}`);
      return await res.json();
    } catch (error) {
      if (i >= tries) throw error;
      await new Promise((r) => setTimeout(r, waitMs * i));
    }
  }
}

export function fetchOnce<T>(url: string, { tries = 3, waitMs = 400 } = {}): Promise<T> {
  let p = cache.get(url);
  if (!p) {
    p = load(url, tries, waitMs);
    cache.set(url, p);
    p.catch(() => cache.delete(url));
  }
  return p as Promise<T>;
}
