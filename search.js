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
// A domain and slash can be prose (e.g. node.js/express?). Treat
// wrappers, ports, and nonempty query/fragment data as stronger link signals.
// Inspect a normalized copy only; submitted search text stays unchanged.
function containsLink(text){
  const host=/^(?:localhost|\[[\da-f:]+\]|(?:[\p{L}\p{N}_-]+\.)+[\p{L}\p{N}_-]+)(?::(\d+))?(?=[/?#]|$)/iu;
  for(const token of text.split(/\s+/u)){
    const parts=token.split(/[(\[<{"'‘“«「\x60]/u);
    for(const [i,part] of parts.entries()){
      // Restore the leading bracket when the host is an IPv6 literal.
      const value=/^[\da-f:]*:[\da-f:]*\]/i.test(part)?'['+part:part;
      const candidate=value.replace(/[)\]}>"'’”»」.,;!]+$/u,'');
      const match=host.exec(candidate);
      if(!match)continue;
      const tail=candidate.slice(match[0].length);
      if(i>0||match[1]||/[?#].|[=&]/u.test(tail)||/[)\]}>"'’”»」]/u.test(value))return true;
    }
  }
  return false;
}
// Never use a rejected credential-bearing address as a search query.
export function destination(input) {
  if (typeof input !== 'string' || input.length > 8192) return null;
  const q = input.trim();
  if (!q || q.startsWith(':') || /[\u0000-\u001f\u007f]/.test(q)) return null;
  const probe=q.normalize('NFKC').replace(/\p{Cf}/gu,'').replace(/[。｡]/g,'.');
  if(/^[({<"'‘“«「\x60]/u.test(probe)&&containsLink(probe))return null;
  if(!/^https?:\/\//i.test(q)&&/[)\]}>"'’”»」]$/u.test(probe)&&!/[([{]/.test(probe)&&containsLink(probe))return null;
  const url = web(q);
  if (url) return url;
  // Normalization is for detection only. Keep the original text for ordinary searches.
  // Once direct navigation fails, never send embedded links to a provider.
  if (/https?:[\\/]|[\\/]{2}[^/?#\s]*@|:[\\/]{2}/i.test(probe) ||
      /:[^:/?#\s]*@/.test(probe) ||
      /^(?:https?|javascript|data|vbscript|file|blob|ftp|mailto|chrome|edge|chrome-extension):/i.test(probe) ||
      /^[\\/]{2}|[\\/]{2}[^/\s]+[/?#]/.test(probe)||containsLink(probe)) return null;
  return {text:q.toWellFormed(),disposition:'CURRENT_TAB'};
}

// Only explicit submission reaches the browser. Never pick a fallback provider.
export async function searchDefault(request,api=globalThis.chrome?.search){
  if(!api?.query)throw Error('Search unavailable');
  await api.query(request);
}
