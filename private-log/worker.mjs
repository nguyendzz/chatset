import { isIP } from 'node:net';

const origin = 'https://nguyenparis.id.vn';
const retention = 7 * 24 * 60 * 60;

function respond(status, allowed = false) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin' });
  if (allowed) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST');
    headers.set('Access-Control-Allow-Headers', 'X-Visit-Consent');
  }
  return new Response(null, { status, headers });
}

export default {
  async fetch(request, env) {
    const { pathname, search } = new URL(request.url);
    const headers = request.headers;
    if (pathname !== '/visit' || search || headers.get('Origin') !== origin) return respond(404);
    if (request.method === 'OPTIONS') {
      return headers.get('Access-Control-Request-Method') === 'POST' ? respond(204, true) : respond(405);
    }
    if (request.method !== 'POST') return respond(405);
    if (headers.get('X-Visit-Consent') !== '1' || request.body) return respond(400, true);
    if (headers.get('Sec-GPC') === '1' || headers.get('DNT') === '1') return respond(204, true);
    const ip = headers.get('CF-Connecting-IP');
    if (!ip || !isIP(ip) || ip.includes('%')) return respond(400, true);
    try {
      const { success } = await env.VISIT_LIMIT.limit({ key: ip });
      if (!success) return respond(429, true);
      const time = new Date().toISOString();
      await env.VISITS.put(`${time}_${crypto.randomUUID()}`, ip, { expirationTtl: retention });
      return respond(204, true);
    } catch {
      return respond(503, true);
    }
  }
};
