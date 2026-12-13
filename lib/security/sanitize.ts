export function sanitize<T>(input: T): T {
  if (Array.isArray(input)) {
    return input.map((v) => sanitize(v)) as unknown as T;
  }
  if (input && typeof input === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(input as Record<string, unknown>)) {
      if (k.startsWith("$") || k.includes(".")) continue;
      out[k] = sanitize(v);
    }
    return out as unknown as T;
  }
  if (typeof input === "string") {
    return input.replace(/<[^>]*>/g, "").trim() as unknown as T;
  }
  return input;
}
