// Only explicit submission contacts a search engine. Never send live keystrokes.
const engines = {
  Google: 'https://www.google.com/search?q=',
  DuckDuckGo: 'https://duckduckgo.com/?q=',
  Bing: 'https://www.bing.com/search?q='
};

export function web(value) {
  if (typeof value !== 'string' || !value || /[\s\\]/.test(value)) return;
  const explicit = /^https?:\/\//i.test(value);
  if (!explicit && !/^(?:localhost|\[::1\]|[^:/?#@]+\.[^:/?#@]+)(?::\d+)?(?:[/?#]|$)/i.test(value)) return;
  try {
    const url = new URL(explicit ? value : 'https://' + value);
    if (!url.hostname.startsWith('[') && /[^a-z0-9._-]/i.test(url.hostname)) return;
    if (!url.username && !url.password && url.hostname) return url.href;
  } catch { /* Invalid addresses can still be searched. */ }
}
// Never use a rejected credential-bearing address as a search query.
export function destination(input, engine) {
  if (typeof input !== 'string' || input.length > 8192) return null;
  const q = input.trim();
  if (!q || q.startsWith(':') || /[\u0000-\u001f\u007f]/.test(q)) return null;
  const url = web(q);
  if (url) return url;
  // Normalization is for detection only. Keep the original text for ordinary searches.
  // Once direct navigation fails, never send embedded links to a provider.
  const probe=q.normalize('NFKC').replace(/\p{Cf}/gu,'');
  if (/https?:[\\/]|[\\/]{2}[^/?#\s]*@|:[\\/]{2}/i.test(probe) ||
      /:[^:/?#\s]*@/.test(probe) ||
      /^(?:https?|javascript|data|vbscript|file|blob|ftp|mailto|chrome|edge|chrome-extension):/i.test(probe) ||
      /^[\\/]{2}|[\\/]{2}[^/\s]+[/?#]|[\w-]\.[\w-]+[/?#][^\s]*[?&#=]/.test(probe)) return null;
  const base = Object.hasOwn(engines,engine) ? engines[engine] : engines.Google;
  return base + encodeURIComponent(q.toWellFormed());
}
