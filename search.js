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
    if (!url.username && !url.password && url.hostname) return url.href;
  } catch { /* Invalid addresses can still be searched. */ }
}
// Never use a rejected credential-bearing address as a search query.
export function destination(input, engine) {
  if (typeof input !== 'string' || input.length > 8192) return null;
  const q = input.trim();
  if (!q || /[\u0000-\u001f\u007f]/.test(q)) return null;
  const url = web(q);
  if (url) return url;
  // Also cover scheme-less user:password@host and pasted links in prose.
  if (/(?:^|\s)(?:[a-z][\w+.-]*:)?[\\/]{2}[^/?#\s]*@/i.test(q) ||
      /(?:^|\s)[^/?#\s:]*:[^/?#\s]*@/.test(q) ||
      /^(?:https?|javascript|data|vbscript|file|blob|ftp|mailto|chrome|edge|chrome-extension):/i.test(q) ||
      /^(?:[a-z][\w+.-]*:)?[\\/]{2}/i.test(q)) return null;
  const base = Object.hasOwn(engines,engine) ? engines[engine] : engines.Google;
  return base + encodeURIComponent(q.toWellFormed());
}
