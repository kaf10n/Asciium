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
export function destination(input, engine) {
  const q = input.trim();
  if (!q) return null;
  return web(q) || (Object.hasOwn(engines, engine) ? engines[engine] : engines.Google) + encodeURIComponent(q);
}
