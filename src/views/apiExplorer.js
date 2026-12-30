export function getApiExplorerHtml() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>College Library REST API — Explorer</title>
    <style>
      :root {
        --bg: #080d1a;
        --card: #11182b;
        --input: #0a1020;
        --border: rgba(148, 163, 184, 0.18);
        --text: #f8fafc;
        --muted: #94a3b8;
        --accent: #38bdf8;
        --green: #22c55e;
        --amber: #f59e0b;
        --red: #ef4444;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        background: radial-gradient(circle at 15% 10%, rgba(56, 189, 248, 0.12), transparent 40%), var(--bg);
        color: var(--text);
        line-height: 1.5;
        padding: 28px 20px 60px;
      }
      .wrap { max-width: 1120px; margin: 0 auto; }
      .header {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 16px;
        margin-bottom: 24px;
      }
      .badge {
        display: inline-block;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.14);
        border: 1px solid rgba(56, 189, 248, 0.35);
        color: var(--accent);
        font-size: 12px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        margin-bottom: 8px;
      }
      h1 { margin: 0; font-size: 30px; }
      .sub { margin: 6px 0 0; color: var(--muted); font-size: 15px; }
      .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
        margin-bottom: 22px;
      }
      .stat {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 12px;
        padding: 14px 16px;
      }
      .stat span { display: block; font-size: 12px; color: var(--muted); }
      .stat strong { font-size: 22px; color: var(--text); }
      .grid {
        display: grid;
        grid-template-columns: 1.1fr 0.9fr;
        gap: 18px;
      }
      .card {
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 18px;
      }
      .card h2 { margin: 0 0 12px; font-size: 17px; }
      .endpoints { display: flex; flex-direction: column; gap: 8px; }
      .ep {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 9px 12px;
        border-radius: 8px;
        background: var(--input);
        border: 1px solid var(--border);
        font-size: 13px;
        cursor: pointer;
      }
      .ep:hover { border-color: var(--accent); }
      .method {
        min-width: 58px;
        text-align: center;
        padding: 2px 6px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 800;
      }
      .GET { background: rgba(56, 189, 248, 0.16); color: var(--accent); }
      .POST { background: rgba(34, 197, 94, 0.16); color: var(--green); }
      .PATCH { background: rgba(245, 158, 11, 0.16); color: var(--amber); }
      .DELETE { background: rgba(239, 68, 68, 0.16); color: var(--red); }
      .path { font-family: ui-monospace, monospace; color: var(--text); }
      .desc { margin-left: auto; color: var(--muted); font-size: 12px; }
      .controls { display: flex; gap: 8px; margin-bottom: 12px; }
      input, select {
        height: 38px;
        padding: 0 12px;
        border-radius: 8px;
        border: 1px solid var(--border);
        background: var(--input);
        color: var(--text);
        font: inherit;
        font-size: 13px;
        flex: 1;
      }
      button {
        height: 38px;
        padding: 0 14px;
        border-radius: 8px;
        border: none;
        background: var(--accent);
        color: #080d1a;
        font-weight: 700;
        font-size: 13px;
        cursor: pointer;
      }
      pre {
        margin: 0;
        padding: 14px;
        border-radius: 10px;
        background: #060a14;
        border: 1px solid var(--border);
        color: #cbd5e1;
        font-family: ui-monospace, monospace;
        font-size: 12px;
        max-height: 400px;
        overflow: auto;
        white-space: pre-wrap;
      }
      @media (max-width: 860px) {
        .grid { grid-template-columns: 1fr; }
        .desc { display: none; }
      }
    </style>
  </head>
  <body>
    <div class="wrap">
      <div class="header">
        <div>
          <span class="badge">REST API v1.0</span>
          <h1>College Library REST API</h1>
          <p class="sub">Interactive API explorer for books, student issues, returns, search, and pagination.</p>
        </div>
        <button onclick="loadStats(); runGet('/api/books')">Refresh Live Data</button>
      </div>

      <div class="stats" id="stats"></div>

      <div class="grid">
        <div class="card">
          <h2>Endpoints (Click GET routes to test)</h2>
          <div class="endpoints">
            <div class="ep" onclick="runGet('/api/health')"><span class="method GET">GET</span><span class="path">/api/health</span><span class="desc">Health check</span></div>
            <div class="ep" onclick="runGet('/api/stats')"><span class="method GET">GET</span><span class="path">/api/stats</span><span class="desc">Library summary</span></div>
            <div class="ep" onclick="runGet('/api/books?page=1&limit=10')"><span class="method GET">GET</span><span class="path">/api/books</span><span class="desc">Search &amp; paginate</span></div>
            <div class="ep" onclick="runGet('/api/books/bk-101')"><span class="method GET">GET</span><span class="path">/api/books/:id</span><span class="desc">Single book</span></div>
            <div class="ep"><span class="method POST">POST</span><span class="path">/api/books</span><span class="desc">Add book (201)</span></div>
            <div class="ep"><span class="method PATCH">PATCH</span><span class="path">/api/books/:id</span><span class="desc">Update book</span></div>
            <div class="ep"><span class="method DELETE">DELETE</span><span class="path">/api/books/:id</span><span class="desc">Delete book</span></div>
            <div class="ep" onclick="runGet('/api/issues?page=1&limit=10')"><span class="method GET">GET</span><span class="path">/api/issues</span><span class="desc">List &amp; filter issues</span></div>
            <div class="ep"><span class="method POST">POST</span><span class="path">/api/issues</span><span class="desc">Issue a book (201)</span></div>
            <div class="ep"><span class="method PATCH">PATCH</span><span class="path">/api/issues/:id/return</span><span class="desc">Return book</span></div>
          </div>
        </div>

        <div class="card">
          <h2>Live Response</h2>
          <div class="controls">
            <input id="searchInput" placeholder="Search books (e.g. Clean, Cormen)..." />
            <button onclick="searchBooks()">Search</button>
          </div>
          <pre id="output">Loading /api/books...</pre>
        </div>
      </div>
    </div>

    <script>
      async function runGet(path) {
        const out = document.getElementById('output');
        out.textContent = 'Fetching ' + path + '...';
        try {
          const res = await fetch(path);
          const json = await res.json();
          out.textContent = 'HTTP ' + res.status + '\\n\\n' + JSON.stringify(json, null, 2);
        } catch (err) {
          out.textContent = 'Error: ' + err.message;
        }
      }

      function searchBooks() {
        const q = document.getElementById('searchInput').value.trim();
        runGet('/api/books?search=' + encodeURIComponent(q) + '&page=1&limit=10');
      }

      async function loadStats() {
        try {
          const res = await fetch('/api/stats');
          const { data } = await res.json();
          document.getElementById('stats').innerHTML = [
            ['Book Titles', data.totalTitles],
            ['Total Copies', data.totalCopies],
            ['Available Copies', data.availableCopies],
            ['Active Issues', data.activeIssuesCount],
            ['Overdue Issues', data.overdueIssuesCount],
          ].map(([label, val]) => '<div class="stat"><span>' + label + '</span><strong>' + val + '</strong></div>').join('');
        } catch {}
      }

      loadStats();
      runGet('/api/books?page=1&limit=10');
    </script>
  </body>
</html>`
}
