export function getApiExplorerHtml() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>College Library API — Reference &amp; Console</title>
    <style>
      :root {
        --bg: #0f1117;
        --panel: #161922;
        --panel-alt: #1b1f2a;
        --border: #262b38;
        --text: #e6edf3;
        --muted: #8b949e;
        --primary: #2f81f7;
        --green: #3fb950;
        --amber: #d29922;
        --red: #f85149;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        background: var(--bg);
        color: var(--text);
        line-height: 1.5;
      }
      .topbar {
        border-bottom: 1px solid var(--border);
        background: var(--panel);
        padding: 14px 24px;
      }
      .topbar-inner {
        max-width: 1240px;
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
        gap: 12px;
      }
      .title-group h1 {
        margin: 0;
        font-size: 18px;
        font-weight: 600;
        letter-spacing: -0.01em;
      }
      .ver-pill {
        font-size: 12px;
        font-weight: 600;
        padding: 2px 8px;
        border-radius: 6px;
        background: var(--panel-alt);
        border: 1px solid var(--border);
        color: var(--muted);
      }
      .status-inline {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 13px;
        color: var(--muted);
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--green);
      }
      .container {
        max-width: 1240px;
        margin: 0 auto;
        padding: 20px 24px 48px;
      }
      .kpi-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
        margin-bottom: 20px;
      }
      .kpi {
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: 8px;
        padding: 12px 14px;
      }
      .kpi span {
        display: block;
        font-size: 12px;
        color: var(--muted);
      }
      .kpi strong {
        font-size: 20px;
        font-weight: 600;
      }
      .layout {
        display: grid;
        grid-template-columns: 380px 1fr;
        gap: 18px;
        align-items: start;
      }
      .panel {
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: 8px;
        overflow: hidden;
      }
      .panel-head {
        padding: 12px 16px;
        border-bottom: 1px solid var(--border);
        background: var(--panel-alt);
        font-size: 13px;
        font-weight: 600;
        color: var(--text);
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .ep-list {
        padding: 8px;
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .ep-group-label {
        padding: 8px 8px 4px;
        font-size: 11px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--muted);
      }
      .ep-btn {
        width: 100%;
        text-align: left;
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 10px;
        border-radius: 6px;
        border: 1px solid transparent;
        background: transparent;
        color: var(--text);
        cursor: pointer;
        font: inherit;
        font-size: 13px;
      }
      .ep-btn:hover {
        background: var(--panel-alt);
      }
      .ep-btn.is-active {
        background: var(--panel-alt);
        border-color: var(--primary);
      }
      .m {
        min-width: 54px;
        text-align: center;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 11px;
        font-weight: 700;
        padding: 2px 6px;
        border-radius: 4px;
      }
      .m-GET { background: rgba(47, 129, 247, 0.16); color: var(--primary); }
      .m-POST { background: rgba(63, 185, 80, 0.16); color: var(--green); }
      .m-PATCH { background: rgba(210, 153, 34, 0.16); color: var(--amber); }
      .m-DELETE { background: rgba(248, 81, 73, 0.16); color: var(--red); }
      .ep-path {
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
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
        background: var(--bg);
        border: 1px solid var(--border);
        border-radius: 6px;
        color: var(--text);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 13px;
      }
      select, input {
        height: 36px;
        padding: 0 10px;
      }
      input { flex: 1; }
      textarea {
        width: 100%;
        padding: 10px 12px;
        resize: vertical;
        min-height: 118px;
      }
      .btn {
        height: 36px;
        padding: 0 14px;
        border-radius: 6px;
        border: 1px solid transparent;
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }
      .btn-send {
        background: var(--primary);
        color: #ffffff;
      }
      .btn-copy {
        background: var(--panel-alt);
        border-color: var(--border);
        color: var(--text);
        height: 28px;
        padding: 0 10px;
        font-size: 12px;
      }
      .field-label {
        font-size: 12px;
        font-weight: 600;
        color: var(--muted);
        margin-bottom: 6px;
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .res-meta {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 12px;
      }
      .status-pill {
        padding: 2px 8px;
        border-radius: 4px;
        font-family: ui-monospace, monospace;
        font-weight: 700;
      }
      .s-2xx { background: rgba(63, 185, 80, 0.16); color: var(--green); }
      .s-4xx { background: rgba(248, 81, 73, 0.16); color: var(--red); }
      pre {
        margin: 0;
        padding: 14px;
        border-radius: 6px;
        background: var(--bg);
        border: 1px solid var(--border);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        max-height: 380px;
        overflow: auto;
        white-space: pre-wrap;
      }
      .curl-box {
        padding: 10px 12px;
        border-radius: 6px;
        background: var(--bg);
        border: 1px solid var(--border);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 12px;
        color: var(--muted);
        overflow-x: auto;
        white-space: nowrap;
      }
      @media (max-width: 920px) {
        .layout { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <header class="topbar">
      <div class="topbar-inner">
        <div class="title-group">
          <h1>College Library REST API</h1>
          <span class="ver-pill">v1.0.0</span>
        </div>
        <div class="status-inline">
          <span class="dot" aria-hidden="true"></span>
          <span>Express 5 • JSON Persistence • Validation &amp; Pagination</span>
        </div>
      </div>
    </header>

    <div class="container">
      <div class="kpi-row" id="kpis"></div>

      <div class="layout">
        <aside class="panel">
          <div class="panel-head">Endpoints</div>
          <div class="ep-list" id="epList"></div>
        </aside>

        <section class="panel">
          <div class="panel-head">
            <span id="epDesc">Interactive Request Console</span>
            <div class="res-meta">
              <span id="resStatus" class="status-pill s-2xx">Ready</span>
              <span id="resTime"></span>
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
              <button class="btn btn-send" onclick="sendRequest()">Send</button>
            </div>

            <div id="bodySection" style="display:none;">
              <div class="field-label"><span>JSON Request Body</span></div>
              <textarea id="reqBody" spellcheck="false"></textarea>
            </div>

            <div>
              <div class="field-label">
                <span>cURL Equivalent</span>
                <button class="btn btn-copy" onclick="copyCurl()">Copy cURL</button>
              </div>
              <div class="curl-box" id="curlPreview"></div>
            </div>

            <div>
              <div class="field-label"><span>Response Body</span></div>
              <pre id="resBody">Select an endpoint or click Send...</pre>
            </div>
          </div>
        </section>
      </div>
    </div>

    <script>
      const ENDPOINTS = [
        { group: 'System', method: 'GET', path: '/api/health', desc: 'Service health check' },
        { group: 'System', method: 'GET', path: '/api/stats', desc: 'Library inventory & issue stats' },
        { group: 'Books', method: 'GET', path: '/api/books?page=1&limit=10', desc: 'List, search & paginate books' },
        { group: 'Books', method: 'GET', path: '/api/books/bk-101', desc: 'Get book by ID' },
        { group: 'Books', method: 'GET', path: '/api/books/bk-101/history', desc: 'Book borrowing history' },
        {
          group: 'Books',
          method: 'POST',
          path: '/api/books',
          desc: 'Add a new book (201)',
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
        { group: 'Issues & Students', method: 'GET', path: '/api/issues?page=1&limit=10', desc: 'List issues with overdue fines' },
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
        { group: 'Issues & Students', method: 'PATCH', path: '/api/issues/iss-201/return', desc: 'Mark issue as returned' }
      ];

      let activeIdx = 2;

      function renderSidebar() {
        const list = document.getElementById('epList');
        let lastGroup = '';
        list.innerHTML = ENDPOINTS.map((ep, idx) => {
          const groupHtml = ep.group !== lastGroup
            ? '<div class="ep-group-label">' + ep.group + '</div>'
            : '';
          lastGroup = ep.group;
          return groupHtml +
            '<button class="ep-btn ' + (idx === activeIdx ? 'is-active' : '') + '" onclick="selectEndpoint(' + idx + ')">' +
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
        } else {
          bodySec.style.display = 'none';
          document.getElementById('reqBody').value = '';
        }
        renderSidebar();
        updateCurl();
        if (ep.method === 'GET') sendRequest();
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

      function copyCurl() {
        navigator.clipboard?.writeText(document.getElementById('curlPreview').textContent);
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

        const t0 = performance.now();
        try {
          const res = await fetch(p, opts);
          const ms = Math.round(performance.now() - t0);
          const json = await res.json();
          const pill = document.getElementById('resStatus');
          pill.textContent = 'HTTP ' + res.status;
          pill.className = 'status-pill ' + (res.status < 400 ? 's-2xx' : 's-4xx');
          document.getElementById('resTime').textContent = ms + ' ms';
          document.getElementById('resBody').textContent = JSON.stringify(json, null, 2);
          if (m !== 'GET') loadStats();
        } catch (err) {
          document.getElementById('resBody').textContent = 'Request failed: ' + err.message;
        }
      }

      async function loadStats() {
        try {
          const res = await fetch('/api/stats');
          const { data } = await res.json();
          document.getElementById('kpis').innerHTML = [
            ['Titles', data.totalTitles],
            ['Total Copies', data.totalCopies],
            ['Available', data.availableCopies],
            ['Active Issues', data.activeIssuesCount],
            ['Overdue', data.overdueIssuesCount],
          ].map(([k, v]) => '<div class="kpi"><span>' + k + '</span><strong>' + v + '</strong></div>').join('');
        } catch {}
      }

      document.getElementById('reqMethod').addEventListener('change', () => {
        const m = document.getElementById('reqMethod').value;
        document.getElementById('bodySection').style.display =
          (m === 'POST' || m === 'PATCH' || m === 'PUT') ? 'block' : 'none';
        updateCurl();
      });
      document.getElementById('reqPath').addEventListener('input', updateCurl);
      document.getElementById('reqBody').addEventListener('input', updateCurl);

      loadStats();
      selectEndpoint(2);
    </script>
  </body>
</html>`
}
