// Single source of truth for backend configuration.
// Override at build time with EXPO_PUBLIC_API_BASE if the backend ever moves.
export const API_BASE = process.env.EXPO_PUBLIC_API_BASE ?? 'https://tv.chophim-cdn.fun';

// Image CDN proxy used by the original Android app to request resized images.
// Falls back to the raw URL for relative/unknown paths.
const IMAGE_PROXY = 'https://wsrv.nl/';

// wsrv.nl blocks phimimg.com by policy. Those URLs are served directly by the
// image CDN and do not need resizing, so skip the proxy for this host.
const DIRECT_IMAGE_HOSTS = new Set(['phimimg.com', 'www.phimimg.com']);

// Normalize media URLs returned by the backend. Responses are usually absolute
// https URLs, but protocol-relative (`//cdn/...`) and API-relative
// (`/storage/...`) paths show up in some payloads and would otherwise fail to
// load on iOS.
export function resolveMediaUrl(url: string | undefined | null): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('//')) return `https:${trimmed}`;
  if (trimmed.startsWith('/')) return `${API_BASE}${trimmed}`;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed)) return trimmed;
  return `${API_BASE}/${trimmed.replace(/^\.?\//, '')}`;
}

export function imageUrl(url: string | undefined | null, width = 500): string | undefined {
  const resolved = resolveMediaUrl(url);
  if (!resolved) return undefined;
  if (!/^https?:\/\//i.test(resolved)) return resolved;
  try {
    const host = new URL(resolved).hostname.toLowerCase();
    if (DIRECT_IMAGE_HOSTS.has(host) || host.endsWith('.phimimg.com')) {
      return resolved;
    }
    const proxied = new URL(IMAGE_PROXY);
    proxied.searchParams.set('url', resolved);
    proxied.searchParams.set('w', String(width));
    proxied.searchParams.set('output', 'webp');
    return proxied.toString();
  } catch {
    return resolved;
  }
}

// Ordered candidates for an image: optimized proxy first, then the untouched
// source URL. Some hosts (for example phimimg.com) reject the proxy, and some
// older CDN entries are only available directly.
export function imageCandidates(
  url: string | undefined | null,
  width = 500
): string[] {
  const resolved = resolveMediaUrl(url);
  if (!resolved) return [];
  const candidates = new Set<string>();
  const optimized = imageUrl(resolved, width);
  if (optimized) candidates.add(optimized);
  candidates.add(resolved);
  return [...candidates];
}
