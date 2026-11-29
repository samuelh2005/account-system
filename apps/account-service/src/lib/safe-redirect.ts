/** Only allow same-site relative paths (blocks open redirects like //evil.com). */
export function safeCallback(value: string | string[] | undefined, fallback = "/dashboard") {
  const v = Array.isArray(value) ? value[0] : value;
  return v && v.startsWith("/") && !v.startsWith("//") ? v : fallback;
}
