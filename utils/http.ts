export async function fetchWithRetry(
  input: string,
  init: RequestInit,
  opts: { retries?: number; backoffMs?: number } = {}
) {
  const { retries = 2, backoffMs = 300 } = opts;

  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(input, init);
      return res;
    } catch (err) {
      lastErr = err;
      if (attempt === retries) break;
      const jitter = Math.floor(Math.random() * 100);
      const delay = backoffMs * Math.pow(2, attempt) + jitter;
      await new Promise((r) => setTimeout(r, delay));
    }
  }
  throw lastErr;
}
