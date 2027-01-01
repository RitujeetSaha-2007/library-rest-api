export function getApiExplorerHtml() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>College Library API — Developer Console</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
      rel="stylesheet"
    />
    <style>
      :root {
        --bg: #0b0e14;
        --panel: #111622;
        --panel-alt: #161c2b;
        --code-bg: #090c12;
        --border: rgba(148, 163, 184, 0.14);
        --border-strong: rgba(148, 163, 184, 0.24);
        --text: #e6edf3;
        --text-soft: #b1bac4;
        --muted: #7d8590;
        --primary: #3b82f6;
        --primary-soft: rgba(59, 130, 246, 0.14);
        --green: #22c55e;
        --green-soft: rgba(34, 197, 94, 0.14);
        --amber: #f59e0b;
        --amber-soft: rgba(245, 158, 11, 0.14);
        --red: #ef4444;
        --red-soft: rgba(239, 68, 68, 0.15);
        --json-key: #7dd3fc;
        --json-str: #86efac;
        --json-num: #fcd34d;
        --json-bool: #f472b6;
        --json-punct: #64748b;
        --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
        --radius-sm: 8px;
        --radius-md: 12px;
      }

      *, *::before, *::after { box-sizing: border-box; }

      body {
        margin: 0;
        font-family: var(--font-sans);
        background: var(--bg);
        color: var(--text);
        line-height: 1.5;
        -webkit-font-smoothing: antialiased;
      }

      :focus-visible {
        outline: 2px solid var(--primary);
        outline-offset: 2px;
      }

      .topbar {
        position: sticky;
        top: 0;
        z-index: 20;
        border-bottom: 1px solid var(--border);
        background: rgba(17, 22, 34, 0.88);
        backdrop-filter: blur(12px);
        padding: 12px 24px;
      }

      .topbar-inner {
        max-width: 1280px;
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .title-group {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .logo-mark {
        width: 28px;
        height: 28px;
        border-radius: 7px;
        background: var(--primary-soft);
        border: 1px solid rgba(59, 130, 246, 0.35);
        color: var(--primary);
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .title-group h1 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        letter-spacing: -0.015em;
      }

      .ver-pill {
        font-family: var(--font-mono);
        font-size: 11px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--panel-alt);
        border: 1px solid var(--border);
        color: var(--text-soft);
      }

      .topbar-actions {
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .status-inline {
        display: flex;
        align-items: center;
        gap: 7px;
        font-size: 12px;
        color: var(--muted);
      }

      .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--green);
        box-shadow: 0 0 8px rgba(34, 197, 94, 0.6);
      }

      .container {
        max-width: 1280px;
        margin: 0 auto;
        padding: 18px 24px 48px;
      }

      /* KPI Strip */
      .kpi-row {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
        margin-bottom: 18px;
      }

      .kpi {
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        padding: 10px 14px;
        display: flex;
        flex-direction: column;
        gap: 4px;
        transition: border-color 0.15s ease;
      }

      .kpi:hover { border-color: var(--border-strong); }

      .kpi-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 12px;
        color: var(--muted);
      }

      .kpi strong {
        font-size: 20px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
      }

      .kpi.is-warning {
        border-color: rgba(245, 158, 11, 0.4);
        background: linear-gradient(180deg, rgba(245, 158, 11, 0.08), var(--panel));
      }

      .kpi.is-warning strong,
      .kpi.is-warning .kpi-head {
        color: #fbbf24;
      }

      /* Main 2-Column Layout */
      .layout {
        display: grid;
        grid-template-columns: 360px 1fr;
        gap: 16px;
        align-items: start;
      }

      .panel {
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: var(--radius-md);
        overflow: hidden;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
      }

      .panel-head {
        padding: 11px 16px;
        border-bottom: 1px solid var(--border);
        background: var(--panel-alt);
        font-size: 13px;
        font-weight: 600;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 10px;
      }

      .ep-list {
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }

      .ep-group-label {
        padding: 10px 10px 4px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--muted);
      }

      .ep-btn {
        width: 100%;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
        border-left: 3px solid transparent;
        background: transparent;
        color: var(--text-soft);
        cursor: pointer;
        font: inherit;
        transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
      }

      .ep-btn:hover {
        background: rgba(255, 255, 255, 0.04);
        color: var(--text);
      }

      .ep-btn.is-active {
        background: var(--primary-soft);
        border-color: rgba(59, 130, 246, 0.25);
        border-left-color: var(--primary);
        color: var(--text);
      }

      .m {
        width: 56px;
        flex-shrink: 0;
        text-align: center;
        font-family: var(--font-mono);
        font-size: 11px;
        font-weight: 700;
        font-variant-numeric: tabular-nums;
        padding: 2px 0;
        border-radius: 5px;
      }

      .m-GET { background: var(--primary-soft); color: #60a5fa; }
      .m-POST { background: var(--green-soft); color: #4ade80; }
      .m-PATCH { background: var(--amber-soft); color: #fbbf24; }
      .m-DELETE { background: var(--red-soft); color: #f87171; }

      .ep-path {
        font-family: var(--font-mono);
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Console */
      .console-body {
        padding: 16px;
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .req-bar {
        display: flex;
        gap: 8px;
      }

      select, input, textarea {
        background: var(--code-bg);
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        color: var(--text);
        font-family: var(--font-mono);
        font-size: 12.5px;
      }

      select, input {
        height: 38px;
        padding: 0 11px;
      }

      input { flex: 1; min-width: 0; }

      textarea {
        width: 100%;
        padding: 10px 12px;
        resize: vertical;
        min-height: 128px;
        line-height: 1.55;
      }

      .btn {
        height: 38px;
        padding: 0 14px;
        border-radius: var(--radius-sm);
        border: 1px solid transparent;
        font-family: var(--font-sans);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        transition: background-color 0.15s ease, border-color 0.15s ease;
      }

      .btn-send {
        background: var(--primary);
        color: #ffffff;
      }

      .btn-send:hover { background: #2563eb; }

      .btn-ghost {
        height: 30px;
        padding: 0 10px;
        background: var(--panel-alt);
        border-color: var(--border);
        color: var(--text-soft);
        font-size: 12px;
      }

      .btn-ghost:hover {
        border-color: var(--border-strong);
        color: var(--text);
      }

      .btn-ghost.is-copied {
        border-color: rgba(34, 197, 94, 0.5);
        color: #4ade80;
      }

      /* Query Param Helper */
      .query-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: var(--code-bg);
        border: 1px solid var(--border);
        align-items: center;
      }

      .query-label {
        font-size: 11px;
        font-weight: 600;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }

      .query-bar input {
        height: 30px;
        font-size: 12px;
        flex: 0 1 140px;
      }

      .field-label {
        font-size: 12px;
        font-weight: 600;
        color: var(--text-soft);
        margin-bottom: 6px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .hint-valid { font-size: 11px; color: var(--green); font-weight: 500; }
      .hint-error { font-size: 11px; color: var(--red); font-weight: 500; }

      .res-meta {
        display: flex;
        align-items: center;
        gap: 8px;
        font-family: var(--font-mono);
        font-size: 11.5px;
        color: var(--muted);
      }

      .status-pill {
        padding: 2px 8px;
        border-radius: 5px;
        font-weight: 700;
      }

      .s-2xx { background: var(--green-soft); color: #4ade80; }
      .s-4xx { background: var(--red-soft); color: #f87171; }

      .spinner {
        width: 14px;
        height: 14px;
        border: 2px solid var(--border-strong);
        border-top-color: var(--primary);
        border-radius: 50%;
        animation: spin 0.7s linear infinite;
        display: none;
      }

      .spinner.is-visible { display: inline-block; }

      @keyframes spin { to { transform: rotate(360deg); } }

      .curl-box {
        padding: 10px 12px;
        border-radius: var(--radius-sm);
        background: var(--code-bg);
        border: 1px solid var(--border);
        font-family: var(--font-mono);
        font-size: 12px;
        color: var(--text-soft);
        overflow-x: auto;
        white-space: nowrap;
      }

      /* Syntax-highlighted JSON with Line Numbers */
      .json-viewer {
        background: var(--code-bg);
        border: 1px solid var(--border);
        border-radius: var(--radius-sm);
        max-height: 410px;
        overflow: auto;
        font-family: var(--font-mono);
        font-size: 12px;
        line-height: 1.6;
        padding: 10px 0;
      }

      .json-line {
        display: grid;
        grid-template-columns: 44px 1fr;
        padding: 0 12px 0 0;
      }

      .json-line:hover { background: rgba(255, 255, 255, 0.025); }

      .ln {
        user-select: none;
        text-align: right;
        padding-right: 12px;
        color: #475569;
        font-variant-numeric: tabular-nums;
      }

      .lc { white-space: pre; }
      .jk { color: var(--json-key); }
      .js { color: var(--json-str); }
      .jn { color: var(--json-num); }
      .jb { color: var(--json-bool); }
      .jp { color: var(--json-punct); }

      @media (max-width: 960px) {
        .kpi-row { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        .layout { grid-template-columns: 1fr; }
      }

      @media (max-width: 560px) {
        .container { padding: 14px 14px 36px; }
        .topbar { padding: 12px 14px; }
        .req-bar { flex-wrap: wrap; }
        .req-bar select { width: 100px; }
        .req-bar .btn-send { width: 100%; }
      }
    </style>
  </head>
  <body>
    <header class="topbar">
      <div class="topbar-inner">
        <div class="title-group">
          <span class="logo-mark" aria-hidden="true">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
            </svg>
          </span>
          <h1>College Library REST API</h1>
          <span class="ver-pill">v1.0.0</span>
        </div>

        <div class="topbar-actions">
          <div class="status-inline" title="Persisted via JSON store">
            <span class="dot" aria-hidden="true"></span>
            <span>Live JSON Store</span>
          </div>
          <button
            type="button"
            class="btn btn-ghost"
            onclick="resetDemoView()"
            title="Reset console inputs and reload live persisted state"
          >
            Reset Demo View
          </button>
        </div>
      </div>
    </header>

    <main class="container">
      <section class="kpi-row" id="kpis" aria-label="Library metrics"></section>

      <div class="layout">
        <aside class="panel" aria-label="API endpoints">
          <div class="panel-head">
            <span>Endpoints</span>
            <span class="ver-pill" id="epCount">12 routes</span>
          </div>
          <div class="ep-list" id="epList"></div>
        </aside>

        <section class="panel" aria-label="Interactive API console">
          <div class="panel-head">
            <span id="epDesc">Interactive Request Console</span>
            <div class="res-meta">
              <span class="spinner" id="reqSpinner" aria-hidden="true"></span>
              <span id="resStatus" class="status-pill s-2xx">Ready</span>
              <span id="resTime"></span>
              <span id="resSize"></span>
            </div>
          </div>

          <div class="console-body">
            <div class="req-bar">
              <select id="reqMethod" aria-label="HTTP Method">
                <option>GET</option>
                <option>POST</option>
                <option>PATCH</option>
                <option>PUT</option>
                <option>DELETE</option>
              </select>
              <input id="reqPath" aria-label="Request Path" value="/api/books?page=1&limit=10" />
              <button type="button" class="btn btn-send" onclick="sendRequest()">Send</button>
            </div>

            <div class="query-bar" id="queryBar" style="display:none;">
              <span class="query-label">Query Params</span>
              <input id="qpSearch" placeholder="search (e.g. Clean)" aria-label="Search query parameter" />
              <input id="qpPage" type="number" min="1" placeholder="page" aria-label="Page query parameter" style="max-width:84px;" />
              <input id="qpLimit" type="number" min="1" max="50" placeholder="limit" aria-label="Limit query parameter" style="max-width:84px;" />
            </div>

            <div id="bodySection" style="display:none;">
              <div class="field-label">
                <span>JSON Request Body</span>
                <span id="jsonHint" class="hint-valid">Valid JSON</span>
              </div>
              <textarea id="reqBody" spellcheck="false" aria-label="JSON Request Body"></textarea>
            </div>

            <div>
              <div class="field-label">
                <span>cURL Equivalent</span>
                <button type="button" id="copyCurlBtn" class="btn btn-ghost" onclick="copyText('curlPreview', 'copyCurlBtn')">Copy cURL</button>
              </div>
              <div class="curl-box" id="curlPreview"></div>
            </div>

            <div>
              <div class="field-label">
                <span>Response Body</span>
                <button type="button" id="copyJsonBtn" class="btn btn-ghost" onclick="copyRawJson()">Copy JSON</button>
              </div>
              <div class="json-viewer" id="resViewer" tabindex="0" aria-label="Formatted JSON response"></div>
            </div>
          </div>
        </section>
      </div>
    </main>

    <script>
      const ENDPOINTS = [
        { group: 'System', method: 'GET', path: '/api/health', desc: 'Service health check' },
        { group: 'System', method: 'GET', path: '/api/stats', desc: 'Library inventory & issue stats' },
        { group: 'System', method: 'GET', path: '/api/stats/categories', desc: 'Category breakdown & utilization' },
        { group: 'Books', method: 'GET', path: '/api/books?page=1&limit=10', desc: 'List, search & paginate books', queryHelper: true },
        { group: 'Books', method: 'GET', path: '/api/books/bk-101', desc: 'Get book by ID' },
        { group: 'Books', method: 'GET', path: '/api/books/bk-101/history', desc: 'Book borrowing history' },
        { group: 'Books', method: 'GET', path: '/api/books/bk-101/reservations', desc: 'Book hold/reservation queue' },
        {
          group: 'Books',
          method: 'POST',
          path: '/api/books/bk-101/reserve',
          desc: 'Reserve a book (201 Created)',
          body: {
            studentName: 'Kabir Mehta',
            studentId: 'CS2024-088'
          }
        },
        {
          group: 'Books',
          method: 'POST',
          path: '/api/books',
          desc: 'Add a new book (201 Created)',
          body: {
            title: 'The Pragmatic Programmer',
            author: 'Andrew Hunt',
            isbn: '9780135957059',
            category: 'Software Engineering',
            publishedYear: 2019,
            totalCopies: 4
          }
        },
        {
          group: 'Books',
          method: 'PATCH',
          path: '/api/books/bk-101',
          desc: 'Update book copies or metadata',
          body: { totalCopies: 6 }
        },
        { group: 'Books', method: 'DELETE', path: '/api/books/bk-106', desc: 'Delete book (blocks if issued)' },
        { group: 'Issues & Students', method: 'GET', path: '/api/issues?page=1&limit=10', desc: 'List issues with overdue fines', queryHelper: true },
        { group: 'Issues & Students', method: 'GET', path: '/api/students/CS2024-014/issues', desc: 'Student borrowing quota & fines' },
        {
          group: 'Issues & Students',
          method: 'POST',
          path: '/api/issues',
          desc: 'Issue a book (max 3 per student)',
          body: {
            bookId: 'bk-103',
            studentName: 'Riya Sen',
            studentId: 'CS2024-042',
            dueDate: '2027-01-15'
          }
        },
        { group: 'Issues & Students', method: 'PATCH', path: '/api/issues/iss-201/return', desc: 'Mark issue as returned' },
        { group: 'Issues & Students', method: 'PATCH', path: '/api/issues/iss-201/renew', desc: 'Extend due date by 7 days' }
      ];

      let activeIdx = 2;
      let lastRawJson = '';

      function escapeHtml(str) {
        return str
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
      }

      function highlightJsonLine(line) {
        const escaped = escapeHtml(line);
        return escaped.replace(
          /("(\\\\u[a-zA-Z0-9]{4}|\\\\[^u]|[^\\\\"])*"(\\s*:)?|\\b(true|false|null)\\b|-?\\d+(?:\\.\\d*)?(?:[eE][+\\-]?\\d+)?|[{}\\[\\],:])/g,
          function (match) {
            if (match.startsWith('"')) {
              if (match.endsWith(':')) {
                return '<span class="jk">' + match.slice(0, -1) + '</span><span class="jp">:</span>';
              }
              return '<span class="js">' + match + '</span>';
            }
            if (/^(true|false|null)$/.test(match)) {
              return '<span class="jb">' + match + '</span>';
            }
            if (/^[{}\\[\\],:]$/.test(match)) {
              return '<span class="jp">' + match + '</span>';
            }
            return '<span class="jn">' + match + '</span>';
          }
        );
      }

      function renderJsonViewer(jsonString) {
        lastRawJson = jsonString;
        const lines = jsonString.split('\\n');
        document.getElementById('resViewer').innerHTML = lines
          .map((line, i) =>
            '<div class="json-line"><span class="ln">' + (i + 1) + '</span><span class="lc">' + highlightJsonLine(line) + '</span></div>'
          )
          .join('');
      }

      function renderSidebar() {
        const list = document.getElementById('epList');
        let lastGroup = '';
        document.getElementById('epCount').textContent = ENDPOINTS.length + ' routes';
        list.innerHTML = ENDPOINTS.map((ep, idx) => {
          const groupHtml = ep.group !== lastGroup
            ? '<div class="ep-group-label">' + ep.group + '</div>'
            : '';
          lastGroup = ep.group;
          return groupHtml +
            '<button type="button" class="ep-btn ' + (idx === activeIdx ? 'is-active' : '') + '" onclick="selectEndpoint(' + idx + ')">' +
            '<span class="m m-' + ep.method + '">' + ep.method + '</span>' +
            '<span class="ep-path">' + ep.path + '</span>' +
            '</button>';
        }).join('');
      }

      function selectEndpoint(idx) {
        activeIdx = idx;
        const ep = ENDPOINTS[idx];
        document.getElementById('reqMethod').value = ep.method;
        document.getElementById('reqPath').value = ep.path;
        document.getElementById('epDesc').textContent = ep.desc;

        const bodySec = document.getElementById('bodySection');
        if (ep.body) {
          bodySec.style.display = 'block';
          document.getElementById('reqBody').value = JSON.stringify(ep.body, null, 2);
          validateBodyHint();
        } else {
          bodySec.style.display = 'none';
          document.getElementById('reqBody').value = '';
        }

        const qBar = document.getElementById('queryBar');
        if (ep.queryHelper) {
          qBar.style.display = 'flex';
          syncQueryInputsFromPath();
        } else {
          qBar.style.display = 'none';
        }

        renderSidebar();
        updateCurl();
        if (ep.method === 'GET') sendRequest();
      }

      function syncQueryInputsFromPath() {
        const raw = document.getElementById('reqPath').value;
        const qIndex = raw.indexOf('?');
        const params = new URLSearchParams(qIndex >= 0 ? raw.slice(qIndex + 1) : '');
        document.getElementById('qpSearch').value = params.get('search') || '';
        document.getElementById('qpPage').value = params.get('page') || '1';
        document.getElementById('qpLimit').value = params.get('limit') || '10';
      }

      function applyQueryInputsToPath() {
        const raw = document.getElementById('reqPath').value;
        const base = raw.split('?')[0];
        const params = new URLSearchParams();
        const s = document.getElementById('qpSearch').value.trim();
        const p = document.getElementById('qpPage').value.trim();
        const l = document.getElementById('qpLimit').value.trim();
        if (s) params.set('search', s);
        if (p) params.set('page', p);
        if (l) params.set('limit', l);
        const qs = params.toString();
        document.getElementById('reqPath').value = qs ? base + '?' + qs : base;
        updateCurl();
      }

      function validateBodyHint() {
        const raw = document.getElementById('reqBody').value.trim();
        const hint = document.getElementById('jsonHint');
        if (!raw) {
          hint.textContent = 'Empty body';
          hint.className = 'hint-valid';
          return true;
        }
        try {
          JSON.parse(raw);
          hint.textContent = 'Valid JSON';
          hint.className = 'hint-valid';
          return true;
        } catch (err) {
          hint.textContent = 'Invalid JSON: ' + err.message;
          hint.className = 'hint-error';
          return false;
        }
      }

      function updateCurl() {
        const m = document.getElementById('reqMethod').value;
        const p = document.getElementById('reqPath').value.trim();
        const b = document.getElementById('reqBody').value.trim();
        const origin = window.location.origin;
        let cmd = 'curl -X ' + m + ' "' + origin + p + '"';
        if (b && m !== 'GET' && m !== 'DELETE') {
          cmd += ' -H "Content-Type: application/json" -d \\'' + b.replace(/\\s+/g, ' ') + '\\'';
        }
        document.getElementById('curlPreview').textContent = cmd;
      }

      function flashCopied(btnId, originalLabel) {
        const btn = document.getElementById(btnId);
        btn.textContent = 'Copied!';
        btn.classList.add('is-copied');
        setTimeout(() => {
          btn.textContent = originalLabel;
          btn.classList.remove('is-copied');
        }, 1500);
      }

      function copyText(sourceId, btnId) {
        const text = document.getElementById(sourceId).textContent;
        navigator.clipboard?.writeText(text);
        flashCopied(btnId, 'Copy cURL');
      }

      function copyRawJson() {
        navigator.clipboard?.writeText(lastRawJson);
        flashCopied('copyJsonBtn', 'Copy JSON');
      }

      function formatBytes(bytes) {
        if (bytes < 1024) return bytes + ' B';
        return (bytes / 1024).toFixed(1) + ' KB';
      }

      async function sendRequest() {
        const m = document.getElementById('reqMethod').value;
        const p = document.getElementById('reqPath').value.trim();
        const b = document.getElementById('reqBody').value.trim();
        updateCurl();

        const opts = { method: m, headers: {} };
        if (b && m !== 'GET' && m !== 'DELETE') {
          opts.headers['Content-Type'] = 'application/json';
          opts.body = b;
        }

        const spinner = document.getElementById('reqSpinner');
        spinner.classList.add('is-visible');
        const t0 = performance.now();

        try {
          const res = await fetch(p, opts);
          const ms = Math.round(performance.now() - t0);
          const rawText = await res.text();
          const size = formatBytes(new Blob([rawText]).size);
          let pretty = rawText;
          try {
            pretty = JSON.stringify(JSON.parse(rawText), null, 2);
          } catch {}

          const pill = document.getElementById('resStatus');
          pill.textContent = 'HTTP ' + res.status;
          pill.className = 'status-pill ' + (res.status < 400 ? 's-2xx' : 's-4xx');
          document.getElementById('resTime').textContent = '• ' + ms + ' ms';
          document.getElementById('resSize').textContent = '• ' + size;
          renderJsonViewer(pretty);
          if (m !== 'GET') loadStats();
        } catch (err) {
          renderJsonViewer(JSON.stringify({ error: err.message }, null, 2));
        } finally {
          spinner.classList.remove('is-visible');
        }
      }

      async function loadStats() {
        try {
          const res = await fetch('/api/stats');
          const { data } = await res.json();
          const cards = [
            { label: 'Titles', val: data.totalTitles, tip: 'Unique book titles in catalog' },
            { label: 'Total Copies', val: data.totalCopies, tip: 'Total physical copies owned' },
            { label: 'Available', val: data.availableCopies, tip: 'Copies ready to borrow' },
            { label: 'Active Issues', val: data.activeIssuesCount, tip: 'Currently borrowed copies' },
            { label: 'Overdue', val: data.overdueIssuesCount, tip: 'Active issues past due date', warn: data.overdueIssuesCount > 0 },
          ];
          document.getElementById('kpis').innerHTML = cards
            .map((c) =>
              '<div class="kpi ' + (c.warn ? 'is-warning' : '') + '" title="' + c.tip + '">' +
              '<div class="kpi-head"><span>' + c.label + '</span></div>' +
              '<strong>' + c.val + '</strong>' +
              '</div>'
            )
            .join('');
        } catch {}
      }

      function resetDemoView() {
        loadStats();
        selectEndpoint(2);
      }

      document.getElementById('reqMethod').addEventListener('change', () => {
        const m = document.getElementById('reqMethod').value;
        document.getElementById('bodySection').style.display =
          (m === 'POST' || m === 'PATCH' || m === 'PUT') ? 'block' : 'none';
        updateCurl();
      });
      document.getElementById('reqPath').addEventListener('input', updateCurl);
      document.getElementById('reqBody').addEventListener('input', () => {
        validateBodyHint();
        updateCurl();
      });
      document.getElementById('qpSearch').addEventListener('input', applyQueryInputsToPath);
      document.getElementById('qpPage').addEventListener('input', applyQueryInputsToPath);
      document.getElementById('qpLimit').addEventListener('input', applyQueryInputsToPath);

      loadStats();
      selectEndpoint(2);
    </script>
  </body>
</html>`
}
