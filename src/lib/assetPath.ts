const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Prepends the configured Next.js basePath (e.g. "/nora-health-website" on
 * GitHub Pages project sites) to root-relative public asset paths.
 * Locally (when NEXT_PUBLIC_BASE_PATH is empty) it returns `path` unchanged.
 */
export function assetPath(path: string): string {
  if (!path) return path;
  if (/^(https?:|data:|blob:|#)/.test(path)) return path;
  if (!BASE_PATH) return path;
  if (path.startsWith(`${BASE_PATH}/`) || path === BASE_PATH) return path;
  return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
