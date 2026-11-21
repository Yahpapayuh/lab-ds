// Consumers' bundlers replace `process.env.NODE_ENV` with a literal, so
// these warnings are dropped from production builds. Typed here because the
// library doesn't depend on @types/node.
declare const process: { env: { NODE_ENV?: string } } | undefined;

const warned = new Set<string>();

/** Logs `message` once per `key` per page, outside production builds. */
export function warnOnce(key: string, message: string) {
  if (warned.has(key)) return;
  if (typeof process !== "undefined" && process.env.NODE_ENV === "production") return;
  warned.add(key);
  console.warn(`[lab-ds] ${message}`);
}
