const headers = {'Cache-Control':'no-store'};
const message = (error,status) => Response.json({error},{status,headers});
export function createWorker(assets) {
  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      if (url.pathname !== '/api/bgg') {
        const asset = assets[url.pathname === '/' ? '/index.html' : url.pathname];
        if (!asset) return new Response('Pagina non trovata',{status:404});
        const bytes = Uint8Array.from(atob(asset.data),c => c.charCodeAt(0));
        return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')), {
          headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}
        });
      }
      if (request.method !== 'GET') return message('Metodo non consentito.',405);
      const ids = [...new Set((url.searchParams.get('id') || '').split(','))].sort();
      if (ids.length > 20 || ids.some(id => !/^[1-9]\d{0,8}$/.test(id))) return message('ID BoardGameGeek non valido.',400);
      if (!env.BGG_API_TOKEN) return message('Collegamento BGG da configurare. Puoi importare un file XML con i dettagli.',503);
      const cacheKey = new Request(url.origin + '/api/bgg?id=' + ids.join(','));
      const cache = globalThis.caches?.default;
      const cached = await cache?.match(cacheKey);
      if (cached) return cached;
      try {
        const response = await fetch('https://boardgamegeek.com/xmlapi2/thing?id=' + ids.join(','), {
          headers:{Authorization:'Bearer ' + env.BGG_API_TOKEN},
          redirect:'error',signal:AbortSignal.timeout(7000)
        });
        if (response.status === 401 || response.status === 403) return message('BoardGameGeek ha rifiutato il token dell’applicazione.',502);
        if (!response.ok || response.status === 202) return message('Dettagli BGG temporaneamente indisponibili.',502);
        const xml = await response.text();
        if (!/<items[\s>]/.test(xml)) return message('Risposta BGG inattesa.',502);
        const result = new Response(xml,{headers:{'Content-Type':'application/xml; charset=utf-8','Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff'}});
        if (cache) ctx.waitUntil(cache.put(cacheKey,result.clone()).catch(() => {}));
        return result;
      } catch {
        return message('Impossibile raggiungere BoardGameGeek.',502);
      }
    }
  };
}
