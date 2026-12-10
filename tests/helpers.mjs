import { DatabaseSync } from "node:sqlite";
// D1 จำลองด้วย SQLite ในหน่วยความจำ
export function fakeD1() {
  const db = new DatabaseSync(":memory:");
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    _run() {
      const s = db.prepare(sql);
      if (/^\s*(SELECT|WITH)/i.test(sql)) return { results: s.all(...args), meta: { changes: 0 } };
      const r = s.run(...args);
      return { results: [], meta: { changes: Number(r.changes) } };
    },
    async first() { return this._run().results[0] ?? null; },
    async all() { return this._run(); },
    async run() { return this._run(); }
  });
  return {
    raw: db,
    prepare: sql => stmt(sql),
    async batch(list) {
      db.exec("BEGIN");
      try { const out = list.map(s => s._run()); db.exec("COMMIT"); return out; } catch (e) { db.exec("ROLLBACK"); throw e; }
    }
  };
}
export function setup(worker, extra = {}) {
  const DB = fakeD1();
  const env = { DB, TEACHER_PASSWORD: "teach123", ASSETS: { fetch: () => new Response("asset") }, ...extra };
  const call = async (method, path, body, token) => {
    const headers = { Origin: "https://sattasai.github.io", "CF-Connecting-IP": "1.2.3.4" };
    if (body) headers["Content-Type"] = "application/json";
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await worker.fetch(new Request(`https://english.test${path}`, { method, headers, body: body && JSON.stringify(body) }), env);
    const ct = res.headers.get("Content-Type") || "";
    return { status: res.status, headers: res.headers, data: ct.includes("json") ? await res.json() : await res.text() };
  };
  return { DB, env, call };
}
