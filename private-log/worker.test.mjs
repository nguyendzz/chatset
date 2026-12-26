import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';

const ORIGIN = 'https://nguyenparis.id.vn';
const BASE = 'https://nguyenparis-visits.example.workers.dev';
const VALID_TOKEN = 'super-secret-admin-token-123456';

function createMemoryKV(initialEntries = []) {
  const store = new Map(initialEntries.map(([k, v]) => [k, { value: v, options: null }]));
  return {
    store,
    async put(key, value, options) {
      store.set(key, { value, options });
    },
    async get(key) {
      return store.has(key) ? store.get(key).value : null;
    },
    async list({ limit = 1000, cursor } = {}) {
      const keys = [...store.keys()].sort();
      const start = cursor ? Number.parseInt(cursor, 10) : 0;
      const slice = keys.slice(start, start + limit);
      const next = start + slice.length;
      const done = next >= keys.length;
      return {
        keys: slice.map(name => ({ name })),
        list_complete: done,
        cursor: done ? undefined : String(next)
      };
    }
  };
}

function createEnv(opts = {}) {
  const {
    kv = createMemoryKV(),
    visitAllow = true,
    adminAllow = true
  } = opts;
  const token = 'token' in opts ? opts.token : VALID_TOKEN;
  return {
    ADMIN_TOKEN: token,
    VISITS: kv,
    VISIT_LIMIT: {
      async limit() {
        return { success: visitAllow };
      }
    },
    ADMIN_LIMIT: {
      async limit() {
        return { success: adminAllow };
      }
    }
  };
}

function makeVisitRequest({
  method = 'POST',
  origin = ORIGIN,
  consent = '1',
  ip = '203.0.113.10',
  ua = 'Mozilla/5.0 (Windows NT 10.0) Chrome/130.0',
  extraHeaders = {},
  cf = {
    country: 'VN',
    city: 'Ho Chi Minh City',
    region: 'Ho Chi Minh',
    asn: 7552,
    asOrganization: 'Viettel Group',
    colo: 'SGN'
  },
  search = ''
} = {}) {
  const headers = new Headers(extraHeaders);
  if (origin !== null) headers.set('Origin', origin);
  if (consent !== null) headers.set('X-Visit-Consent', consent);
  if (ip !== null) headers.set('CF-Connecting-IP', ip);
  if (ua !== null) headers.set('User-Agent', ua);
  const req = new Request(`${BASE}/visit${search}`, { method, headers });
  if (cf !== null) {
    Object.defineProperty(req, 'cf', { value: cf });
  }
  return req;
}

test('OPTIONS /visit returns CORS preflight headers for allowed origin', async () => {
  const req = new Request(`${BASE}/visit`, {
    method: 'OPTIONS',
    headers: {
      Origin: ORIGIN,
      'Access-Control-Request-Method': 'POST'
    }
  });
  const res = await worker.fetch(req, createEnv());
  assert.equal(res.status, 204);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'), ORIGIN);
  assert.equal(res.headers.get('Access-Control-Allow-Methods'), 'POST');
  assert.equal(res.headers.get('Access-Control-Allow-Headers'), 'X-Visit-Consent');
});

test('POST /visit stores IP, GeoIP, UA with 7-day TTL and truncates long fields', async () => {
  const kv = createMemoryKV();
  const longUa = 'A'.repeat(450);
  const longCity = 'C'.repeat(160);
  const req = makeVisitRequest({
    ua: longUa,
    cf: {
      country: 'VN_EXTRA_LONG_CODE_123',
      city: `  ${longCity}  `,
      region: 'Ho Chi Minh',
      asn: 45899,
      asOrganization: 'VNPT Corp',
      colo: 'SGN'
    }
  });
  const res = await worker.fetch(req, createEnv({ kv }));
  assert.equal(res.status, 204);
  assert.equal(kv.store.size, 1);
  const [, entry] = [...kv.store.entries()][0];
  assert.equal(entry.options.expirationTtl, 7 * 24 * 60 * 60);
  const saved = JSON.parse(entry.value);
  assert.equal(saved.ip, '203.0.113.10');
  assert.equal(saved.country.length, 16);
  assert.equal(saved.city.length, 100);
  assert.equal(saved.region, 'Ho Chi Minh');
  assert.equal(saved.asn, 45899);
  assert.equal(saved.asOrganization, 'VNPT Corp');
  assert.equal(saved.colo, 'SGN');
  assert.equal(saved.ua.length, 300);
  assert.ok(!Number.isNaN(Date.parse(saved.time)));
});

test('POST /visit validates origin, consent, IP, DNT/GPC, and rate limit', async () => {
  const kv = createMemoryKV();
  assert.equal((await worker.fetch(makeVisitRequest({ origin: 'https://evil.example' }), createEnv({ kv }))).status, 404);
  assert.equal((await worker.fetch(makeVisitRequest({ search: '?a=1' }), createEnv({ kv }))).status, 404);
  assert.equal((await worker.fetch(makeVisitRequest({ consent: '0' }), createEnv({ kv }))).status, 400);
  assert.equal((await worker.fetch(makeVisitRequest({ ip: 'not-an-ip' }), createEnv({ kv }))).status, 400);
  assert.equal((await worker.fetch(makeVisitRequest({ ip: 'fe80::1%eth0' }), createEnv({ kv }))).status, 400);
  assert.equal((await worker.fetch(makeVisitRequest({ extraHeaders: { DNT: '1' } }), createEnv({ kv }))).status, 204);
  assert.equal((await worker.fetch(makeVisitRequest({ extraHeaders: { 'Sec-GPC': '1' } }), createEnv({ kv }))).status, 204);
  assert.equal(kv.store.size, 0);
  assert.equal((await worker.fetch(makeVisitRequest(), createEnv({ kv, visitAllow: false }))).status, 429);
});

test('GET /admin returns HTML viewer with security headers and no leaked secrets', async () => {
  const req = new Request(`${BASE}/admin`, { method: 'GET' });
  const res = await worker.fetch(req, createEnv());
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('Content-Type'), 'text/html; charset=utf-8');
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  assert.equal(res.headers.get('X-Robots-Tag'), 'noindex, nofollow');
  assert.equal(res.headers.get('X-Frame-Options'), 'DENY');
  assert.equal(res.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(res.headers.get('Referrer-Policy'), 'no-referrer');
  assert.ok(res.headers.get('Content-Security-Policy').includes("default-src 'none'"));
  const body = await res.text();
  assert.ok(body.includes('Nhật ký truy cập IP'));
  assert.ok(body.includes('/Edg\\//i.test(ua)'));
  assert.ok(body.includes('/Chrome\\//i.test(ua)'));
  assert.ok(!body.includes(VALID_TOKEN));
  assert.ok(!body.includes('203.0.113.10'));
  assert.equal((await worker.fetch(new Request(`${BASE}/admin`, { method: 'POST' }), createEnv())).status, 405);
});

test('GET /api/logs enforces ADMIN_TOKEN configuration, auth, and rate limit', async () => {
  const authReq = (token = VALID_TOKEN) =>
    new Request(`${BASE}/api/logs`, {
      method: 'GET',
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    });

  assert.equal((await worker.fetch(authReq(), createEnv({ token: undefined }))).status, 503);
  assert.equal((await worker.fetch(authReq(), createEnv({ token: 'too-short' }))).status, 503);
  assert.equal((await worker.fetch(authReq(), createEnv({ adminAllow: false }))).status, 429);
  assert.equal((await worker.fetch(authReq(''), createEnv())).status, 401);
  assert.equal((await worker.fetch(authReq('wrong-token-1234567890'), createEnv())).status, 401);
  assert.equal((await worker.fetch(new Request(`${BASE}/api/logs`, { method: 'POST' }), createEnv())).status, 405);
});

test('GET /api/logs returns newest-first records including legacy plain-IP entries', async () => {
  const legacyKey = '2026-12-20T01:00:00.000Z_legacy-1';
  const newerKey = '2026-12-27T02:00:00.000Z_new-2';
  const newestKey = '2026-12-27T03:00:00.000Z_new-3';
  const kv = createMemoryKV([
    [legacyKey, '198.51.100.7'],
    [newerKey, JSON.stringify({
      ip: '203.0.113.20',
      time: '2026-12-27T02:00:00.000Z',
      country: 'VN',
      city: 'Da Nang',
      region: 'Da Nang',
      asn: 18403,
      asOrganization: 'FPT Telecom',
      colo: 'HAN',
      ua: 'Firefox/132.0'
    })],
    [newestKey, JSON.stringify({
      ip: '203.0.113.30',
      time: '2026-12-27T03:00:00.000Z',
      country: 'US',
      city: 'San Jose',
      region: 'California',
      asn: 13335,
      asOrganization: 'Cloudflare',
      colo: 'SJC',
      ua: 'Safari/18.0'
    })]
  ]);

  const res = await worker.fetch(
    new Request(`${BASE}/api/logs?limit=10`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${VALID_TOKEN}` }
    }),
    createEnv({ kv })
  );
  assert.equal(res.status, 200);
  const data = await res.json();
  assert.equal(data.total, 3);
  assert.equal(data.visits.length, 3);
  assert.deepEqual(data.visits.map(v => v.ip), ['203.0.113.30', '203.0.113.20', '198.51.100.7']);
  assert.equal(data.visits[2].time, '2026-12-20T01:00:00.000Z');
  assert.equal(data.visits[2].country, '');
  assert.equal(data.visits[2].asn, null);
});

test('Unknown routes return 404', async () => {
  const res = await worker.fetch(new Request(`${BASE}/other`), createEnv());
  assert.equal(res.status, 404);
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
});
