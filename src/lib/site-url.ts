/**
 * The public URL of the site, used for canonical links, sitemaps and social
 * images. Set NEXT_PUBLIC_SITE_URL in the deployment environment.
 */
export function getSiteUrl(): URL {
  const fromEnv =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "");
  try {
    return new URL(fromEnv || "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

/**
 * Search engines stay out until the owner approves the public launch.
 * Set NEXT_PUBLIC_ALLOW_INDEXING=true to allow indexing.
 */
export function isIndexingAllowed(): boolean {
  return process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";
}
