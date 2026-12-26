import { isIP } from 'node:net';
import { createHash, timingSafeEqual } from 'node:crypto';

const origin = 'https://nguyenparis.id.vn';
const retention = 7 * 24 * 60 * 60;
const maxListedKeys = 2000;
const defaultLogLimit = 100;
const maxLogLimit = 200;

function cleanText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function safeEqual(a, b) {
  const hashA = createHash('sha256').update(a, 'utf8').digest();
  const hashB = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(hashA, hashB);
}

function securityHeaders(extra = {}) {
  return new Headers({
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    ...extra
  });
}

function respondVisit(status, allowed = false) {
  const headers = new Headers({ 'Cache-Control': 'no-store', 'Vary': 'Origin' });
  if (allowed) {
    headers.set('Access-Control-Allow-Origin', origin);
    headers.set('Access-Control-Allow-Methods', 'POST');
    headers.set('Access-Control-Allow-Headers', 'X-Visit-Consent');
  }
  return new Response(null, { status, headers });
}

function respondJson(status, data) {
  const headers = securityHeaders({
    'Content-Type': 'application/json; charset=utf-8'
  });
  return new Response(JSON.stringify(data), { status, headers });
}

function parseRecord(name, raw) {
  if (typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && typeof parsed.ip === 'string') {
      return {
        ip: parsed.ip,
        time: typeof parsed.time === 'string' ? parsed.time : (name.split('_')[0] || ''),
        country: cleanText(parsed.country, 16),
        city: cleanText(parsed.city, 100),
        region: cleanText(parsed.region, 100),
        asn: Number.isInteger(parsed.asn) ? parsed.asn : null,
        asOrganization: cleanText(parsed.asOrganization, 120),
        colo: cleanText(parsed.colo, 16),
        ua: cleanText(parsed.ua, 300)
      };
    }
  } catch {
    // Legacy plain-IP record
  }
  return {
    ip: raw,
    time: name.split('_')[0] || '',
    country: '',
    city: '',
    region: '',
    asn: null,
    asOrganization: '',
    colo: '',
    ua: ''
  };
}

function parseLimit(value) {
  if (value === null || value === '') return defaultLogLimit;
  const num = Number.parseInt(value, 10);
  if (!Number.isFinite(num) || num < 1) return 1;
  return Math.min(num, maxLogLimit);
}

const adminHtml = `<!doctype html>
<html lang="vi">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <title>Nhật ký truy cập IP</title>
  <style>
    :root {
      color-scheme: dark;
      --bg: #07070a;
      --panel: #111118;
      --panel-soft: #171722;
      --border: #262636;
      --text: #f3eff4;
      --muted: #9e96a8;
      --accent: #ffafc7;
      --accent-dim: #ffafc722;
      --danger: #ff8a9e;
      --ok: #8de6b6;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      background: radial-gradient(circle at top right, #1f1421 0%, var(--bg) 42%);
      color: var(--text);
      font: 14px/1.5 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }
    [hidden] { display: none !important; }
    .wrap {
      width: min(1160px, 100% - 32px);
      margin: 0 auto;
      padding: 28px 0 48px;
    }
    .card {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 20px;
      box-shadow: 0 18px 50px #00000066;
    }
    .login-box {
      max-width: 420px;
      margin: 12vh auto 0;
    }
    h1 {
      margin: 0 0 6px;
      font-size: 22px;
      font-weight: 650;
      letter-spacing: -0.01em;
    }
    .subtitle {
      margin: 0 0 20px;
      color: var(--muted);
      font-size: 13px;
    }
    .field {
      display: flex;
      gap: 8px;
      margin-bottom: 12px;
    }
    input[type="password"],
    input[type="text"],
    input[type="search"] {
      width: 100%;
      padding: 10px 12px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--panel-soft);
      color: var(--text);
      font: inherit;
      outline: none;
    }
    input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px var(--accent-dim);
    }
    button {
      padding: 10px 14px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--panel-soft);
      color: var(--text);
      font: inherit;
      font-weight: 550;
      cursor: pointer;
      white-space: nowrap;
      transition: background 140ms, border-color 140ms;
    }
    button:hover { border-color: #3d3d56; background: #1e1e2c; }
    button:disabled { opacity: 0.55; cursor: not-allowed; }
    .btn-accent {
      background: var(--accent);
      color: #160c13;
      border-color: var(--accent);
    }
    .btn-accent:hover { background: #ffc2d4; border-color: #ffc2d4; }
    .btn-full { width: 100%; }
    .msg {
      min-height: 20px;
      margin: 10px 0 0;
      font-size: 13px;
      color: var(--danger);
    }
    .msg.ok { color: var(--ok); }
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 18px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
      gap: 12px;
      margin-bottom: 18px;
    }
    .stat {
      background: var(--panel);
      border: 1px solid var(--border);
      border-radius: 14px;
      padding: 14px 16px;
    }
    .stat-label {
      color: var(--muted);
      font-size: 12px;
      margin-bottom: 4px;
    }
    .stat-value {
      font-size: 22px;
      font-weight: 650;
      color: var(--accent);
      word-break: break-word;
    }
    .stat-value.small { font-size: 15px; color: var(--text); font-weight: 550; }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 14px;
    }
    .toolbar input[type="search"] { max-width: 380px; }
    .hint { color: var(--muted); font-size: 12px; }
    .table-wrap {
      overflow-x: auto;
      border-radius: 12px;
      border: 1px solid var(--border);
    }
    table {
      width: 100%;
      border-collapse: collapse;
      min-width: 760px;
    }
    th, td {
      text-align: left;
      padding: 11px 13px;
      border-bottom: 1px solid var(--border);
      vertical-align: top;
    }
    th {
      background: var(--panel-soft);
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
    }
    tbody tr:last-child td { border-bottom: 0; }
    tbody tr:hover { background: #ffffff06; }
    .ip-btn {
      padding: 2px 7px;
      border-radius: 6px;
      border: 1px solid transparent;
      background: var(--accent-dim);
      color: var(--accent);
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 13px;
      font-weight: 500;
    }
    .ip-btn:hover { border-color: var(--accent); background: #ffafc733; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; }
    .muted { color: var(--muted); font-size: 12px; }
    .empty {
      padding: 28px 16px;
      text-align: center;
      color: var(--muted);
    }
  </style>
</head>
<body>
  <main class="wrap">
    <section id="login-view" class="card login-box">
      <h1>Nhật ký truy cập IP</h1>
      <p class="subtitle">Chỉ dành cho chủ trang. Nhập mã ADMIN_TOKEN để xem log lưu trong 7 ngày.</p>
      <form id="login-form">
        <div class="field">
          <input id="token-input" type="password" autocomplete="current-password" placeholder="Nhập ADMIN_TOKEN..." required>
          <button id="toggle-token" type="button" aria-label="Hiện hoặc ẩn token">Hiện</button>
        </div>
        <button id="login-btn" class="btn-accent btn-full" type="submit">Đăng nhập</button>
        <p id="login-msg" class="msg" role="alert"></p>
      </form>
    </section>

    <section id="dashboard-view" hidden>
      <header class="topbar">
        <div>
          <h1>Nhật ký truy cập IP</h1>
          <p class="subtitle" style="margin-bottom:0">Lưu trữ tự động 7 ngày trên Cloudflare KV (múi giờ Việt Nam).</p>
        </div>
        <div class="actions">
          <button id="refresh-btn" type="button">Làm mới</button>
          <button id="logout-btn" type="button">Đăng xuất</button>
        </div>
      </header>

      <div class="stats">
        <div class="stat">
          <div class="stat-label">Tổng lượt truy cập</div>
          <div id="stat-total" class="stat-value">0</div>
        </div>
        <div class="stat">
          <div class="stat-label">IP duy nhất (đang hiển thị)</div>
          <div id="stat-unique" class="stat-value">0</div>
        </div>
        <div class="stat">
          <div class="stat-label">Lượt gần nhất</div>
          <div id="stat-latest" class="stat-value small">—</div>
        </div>
      </div>

      <div class="card">
        <div class="toolbar">
          <input id="search-input" type="search" placeholder="Lọc theo IP, quốc gia, thành phố, nhà mạng, trình duyệt...">
          <span id="status-text" class="hint"></span>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Thời gian</th>
                <th>Địa chỉ IP</th>
                <th>Vị trí</th>
                <th>Nhà mạng / ASN</th>
                <th>Thiết bị / Trình duyệt</th>
              </tr>
            </thead>
            <tbody id="logs-body"></tbody>
          </table>
        </div>
      </div>
    </section>
  </main>

  <script>
    (() => {
      const TOKEN_KEY = 'nguyenparis_admin_token';
      const loginView = document.getElementById('login-view');
      const dashboardView = document.getElementById('dashboard-view');
      const loginForm = document.getElementById('login-form');
      const tokenInput = document.getElementById('token-input');
      const toggleTokenBtn = document.getElementById('toggle-token');
      const loginBtn = document.getElementById('login-btn');
      const loginMsg = document.getElementById('login-msg');
      const refreshBtn = document.getElementById('refresh-btn');
      const logoutBtn = document.getElementById('logout-btn');
      const searchInput = document.getElementById('search-input');
      const statusText = document.getElementById('status-text');
      const logsBody = document.getElementById('logs-body');
      const statTotal = document.getElementById('stat-total');
      const statUnique = document.getElementById('stat-unique');
      const statLatest = document.getElementById('stat-latest');

      let allVisits = [];
      let totalCount = 0;

      const vnFormatter = new Intl.DateTimeFormat('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });

      function formatTime(iso) {
        if (!iso) return '—';
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return iso;
        return vnFormatter.format(d);
      }

      function summarizeUA(ua) {
        if (!ua) return 'Không rõ';
        let browser = 'Trình duyệt khác';
        if (/Edg\\//i.test(ua)) browser = 'Edge';
        else if (/OPR\\//i.test(ua)) browser = 'Opera';
        else if (/Chrome\\//i.test(ua)) browser = 'Chrome';
        else if (/Firefox\\//i.test(ua)) browser = 'Firefox';
        else if (/Safari\\//i.test(ua)) browser = 'Safari';
        else if (/curl\\//i.test(ua)) browser = 'curl';

        let os = '';
        if (/Windows/i.test(ua)) os = 'Windows';
        else if (/iPhone|iPad|iOS/i.test(ua)) os = 'iOS';
        else if (/Android/i.test(ua)) os = 'Android';
        else if (/Mac OS X|Macintosh/i.test(ua)) os = 'macOS';
        else if (/Linux/i.test(ua)) os = 'Linux';

        return os ? browser + ' · ' + os : browser;
      }

      function formatLocation(v) {
        const parts = [v.city, v.region, v.country].filter(Boolean);
        return parts.length ? parts.join(', ') : '—';
      }

      function formatIsp(v) {
        if (v.asOrganization && v.asn) return v.asOrganization + ' (AS' + v.asn + ')';
        if (v.asOrganization) return v.asOrganization;
        if (v.asn) return 'AS' + v.asn;
        return '—';
      }

      function setSessionToken(token) {
        try {
          if (token) sessionStorage.setItem(TOKEN_KEY, token);
          else sessionStorage.removeItem(TOKEN_KEY);
        } catch {}
      }

      function getSessionToken() {
        try { return sessionStorage.getItem(TOKEN_KEY) || ''; }
        catch { return ''; }
      }

      function showLogin(message = '') {
        dashboardView.hidden = true;
        loginView.hidden = false;
        loginMsg.textContent = message;
        loginMsg.className = 'msg';
      }

      function showDashboard() {
        loginView.hidden = true;
        dashboardView.hidden = false;
      }

      function renderRows() {
        const q = searchInput.value.trim().toLowerCase();
        const filtered = q
          ? allVisits.filter(v => [
              v.ip, v.country, v.city, v.region, v.asOrganization,
              v.asn ? 'AS' + v.asn : '', v.colo, v.ua, v.time
            ].join(' ').toLowerCase().includes(q))
          : allVisits;

        while (logsBody.firstChild) logsBody.removeChild(logsBody.firstChild);

        statTotal.textContent = String(totalCount);
        const uniqueIps = new Set(allVisits.map(v => v.ip).filter(Boolean));
        statUnique.textContent = String(uniqueIps.size);
        statLatest.textContent = allVisits.length ? formatTime(allVisits[0].time) : '—';
        statusText.textContent = q
          ? 'Đang lọc: ' + filtered.length + ' / ' + allVisits.length + ' bản ghi'
          : 'Hiển thị ' + filtered.length + ' bản ghi mới nhất';

        if (!filtered.length) {
          const tr = document.createElement('tr');
          const td = document.createElement('td');
          td.colSpan = 5;
          td.className = 'empty';
          td.textContent = q ? 'Không tìm thấy bản ghi phù hợp.' : 'Chưa có lượt truy cập nào được ghi.';
          tr.appendChild(td);
          logsBody.appendChild(tr);
          return;
        }

        for (const v of filtered) {
          const tr = document.createElement('tr');

          const tdTime = document.createElement('td');
          tdTime.className = 'mono';
          tdTime.textContent = formatTime(v.time);
          tr.appendChild(tdTime);

          const tdIp = document.createElement('td');
          const ipBtn = document.createElement('button');
          ipBtn.type = 'button';
          ipBtn.className = 'ip-btn';
          ipBtn.title = 'Nhấn để sao chép IP';
          ipBtn.textContent = v.ip || '—';
          ipBtn.addEventListener('click', async () => {
            if (!v.ip) return;
            try {
              await navigator.clipboard.writeText(v.ip);
              const oldText = statusText.textContent;
              statusText.textContent = 'Đã sao chép IP: ' + v.ip;
              setTimeout(() => { statusText.textContent = oldText; }, 1600);
            } catch {}
          });
          tdIp.appendChild(ipBtn);
          tr.appendChild(tdIp);

          const tdLoc = document.createElement('td');
          const locText = document.createElement('div');
          locText.textContent = formatLocation(v);
          tdLoc.appendChild(locText);
          if (v.colo) {
            const colo = document.createElement('div');
            colo.className = 'muted';
            colo.textContent = 'Colo: ' + v.colo;
            tdLoc.appendChild(colo);
          }
          tr.appendChild(tdLoc);

          const tdIsp = document.createElement('td');
          tdIsp.textContent = formatIsp(v);
          tr.appendChild(tdIsp);

          const tdUa = document.createElement('td');
          const uaSum = document.createElement('div');
          uaSum.textContent = summarizeUA(v.ua);
          uaSum.title = v.ua || '';
          tdUa.appendChild(uaSum);
          if (v.ua) {
            const uaFull = document.createElement('div');
            uaFull.className = 'muted';
            uaFull.textContent = v.ua.length > 90 ? v.ua.slice(0, 90) + '…' : v.ua;
            uaFull.title = v.ua;
            tdUa.appendChild(uaFull);
          }
          tr.appendChild(tdUa);

          logsBody.appendChild(tr);
        }
      }

      async function fetchLogs(token, fromLogin = false) {
        if (fromLogin) {
          loginBtn.disabled = true;
          loginMsg.textContent = 'Đang xác thực...';
          loginMsg.className = 'msg ok';
        } else {
          refreshBtn.disabled = true;
          statusText.textContent = 'Đang tải dữ liệu...';
        }

        try {
          const res = await fetch('/api/logs?limit=100', {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token },
            cache: 'no-store',
            credentials: 'omit'
          });
          if (res.status === 401) {
            setSessionToken('');
            showLogin('Token không đúng hoặc đã hết hiệu lực.');
            return;
          }
          if (!res.ok) {
            let errText = 'Lỗi tải dữ liệu (HTTP ' + res.status + ').';
            try {
              const payload = await res.json();
              if (payload && payload.error) errText = payload.error;
            } catch {}
            if (fromLogin) {
              showLogin(errText);
            } else {
              statusText.textContent = errText;
            }
            return;
          }
          const data = await res.json();
          setSessionToken(token);
          totalCount = Number.isFinite(data.total) ? data.total : 0;
          allVisits = Array.isArray(data.visits) ? data.visits : [];
          showDashboard();
          renderRows();
        } catch {
          if (fromLogin) showLogin('Không thể kết nối đến server.');
          else statusText.textContent = 'Không thể kết nối đến server.';
        } finally {
          loginBtn.disabled = false;
          refreshBtn.disabled = false;
        }
      }

      toggleTokenBtn.addEventListener('click', () => {
        const show = tokenInput.type === 'password';
        tokenInput.type = show ? 'text' : 'password';
        toggleTokenBtn.textContent = show ? 'Ẩn' : 'Hiện';
      });

      loginForm.addEventListener('submit', e => {
        e.preventDefault();
        const token = tokenInput.value.trim();
        if (!token) return;
        fetchLogs(token, true);
      });

      refreshBtn.addEventListener('click', () => {
        const token = getSessionToken();
        if (!token) return showLogin();
        fetchLogs(token, false);
      });

      logoutBtn.addEventListener('click', () => {
        setSessionToken('');
        tokenInput.value = '';
        allVisits = [];
        totalCount = 0;
        showLogin();
      });

      searchInput.addEventListener('input', renderRows);

      const saved = getSessionToken();
      if (saved) fetchLogs(saved, false);
    })();
  </script>
</body>
</html>`;

async function handleVisit(request, env, headers, search) {
  if (search || headers.get('Origin') !== origin) return respondVisit(404);
  if (request.method === 'OPTIONS') {
    return headers.get('Access-Control-Request-Method') === 'POST' ? respondVisit(204, true) : respondVisit(405);
  }
  if (request.method !== 'POST') return respondVisit(405);
  if (headers.get('X-Visit-Consent') !== '1' || request.body) return respondVisit(400, true);
  if (headers.get('Sec-GPC') === '1' || headers.get('DNT') === '1') return respondVisit(204, true);
  const ip = headers.get('CF-Connecting-IP');
  if (!ip || !isIP(ip) || ip.includes('%')) return respondVisit(400, true);
  try {
    const { success } = await env.VISIT_LIMIT.limit({ key: ip });
    if (!success) return respondVisit(429, true);
    const time = new Date().toISOString();
    const cf = request.cf || {};
    const record = {
      ip,
      time,
      country: cleanText(cf.country, 16),
      city: cleanText(cf.city, 100),
      region: cleanText(cf.region, 100),
      asn: Number.isInteger(cf.asn) ? cf.asn : null,
      asOrganization: cleanText(cf.asOrganization, 120),
      colo: cleanText(cf.colo, 16),
      ua: cleanText(headers.get('User-Agent'), 300)
    };
    await env.VISITS.put(`${time}_${crypto.randomUUID()}`, JSON.stringify(record), { expirationTtl: retention });
    return respondVisit(204, true);
  } catch {
    return respondVisit(503, true);
  }
}

function handleAdmin(request) {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: securityHeaders() });
  }
  const headers = securityHeaders({
    'Content-Type': 'text/html; charset=utf-8',
    'Content-Security-Policy':
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'"
  });
  return new Response(adminHtml, { status: 200, headers });
}

async function handleApiLogs(request, env, url) {
  if (request.method !== 'GET') {
    return new Response(null, { status: 405, headers: securityHeaders() });
  }
  if (typeof env.ADMIN_TOKEN !== 'string' || env.ADMIN_TOKEN.length < 16) {
    return respondJson(503, { error: 'ADMIN_TOKEN not configured' });
  }
  const headers = request.headers;
  if (env.ADMIN_LIMIT) {
    try {
      const clientKey = headers.get('CF-Connecting-IP') || 'unknown';
      const { success } = await env.ADMIN_LIMIT.limit({ key: clientKey });
      if (!success) return respondJson(429, { error: 'Too many requests' });
    } catch {
      return respondJson(503, { error: 'Rate limit unavailable' });
    }
  }
  const auth = headers.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(auth);
  if (!match || !safeEqual(match[1], env.ADMIN_TOKEN)) {
    return respondJson(401, { error: 'Unauthorized' });
  }
  const limit = parseLimit(url.searchParams.get('limit'));
  try {
    const allKeys = [];
    let cursor;
    do {
      const listOpts = cursor ? { limit: 1000, cursor } : { limit: 1000 };
      const page = await env.VISITS.list(listOpts);
      for (const key of page.keys || []) {
        allKeys.push(key.name);
        if (allKeys.length >= maxListedKeys) break;
      }
      if (page.list_complete || !page.cursor || allKeys.length >= maxListedKeys) break;
      cursor = page.cursor;
    } while (true);

    allKeys.sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
    const selected = allKeys.slice(0, limit);
    const values = await Promise.all(selected.map(name => env.VISITS.get(name)));
    const visits = [];
    for (let i = 0; i < selected.length; i += 1) {
      const record = parseRecord(selected[i], values[i]);
      if (record) visits.push(record);
    }
    return respondJson(200, { total: allKeys.length, visits });
  } catch {
    return respondJson(503, { error: 'Failed to read logs' });
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/visit') {
      return handleVisit(request, env, request.headers, url.search);
    }
    if (url.pathname === '/admin') {
      return handleAdmin(request);
    }
    if (url.pathname === '/api/logs') {
      return handleApiLogs(request, env, url);
    }
    return new Response(null, { status: 404, headers: { 'Cache-Control': 'no-store' } });
  }
};
