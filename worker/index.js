// API บันทึกความก้าวหน้าผู้เล่น + หน้าครู · ตารางใน D1 กลางขึ้นต้นด้วย esp_ เท่านั้น
const ORIGINS = ["https://sattasai.github.io", "https://english.banpadengschool.ac.th", "https://thai.banpadengschool.ac.th", "http://localhost:8787", "http://127.0.0.1:8787"];
const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const LEVELS = ["p13", "p46"];
const SKILLS = ["listen", "speak", "read", "write", "game"];
const MAX_EVENTS = 100;

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS esp_classes (code TEXT PRIMARY KEY, name TEXT NOT NULL, level TEXT NOT NULL,
     created_at TEXT NOT NULL, archived INTEGER NOT NULL DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS esp_players (id TEXT PRIMARY KEY, class_code TEXT NOT NULL, name TEXT NOT NULL, avatar TEXT,
     level TEXT, xp INTEGER NOT NULL DEFAULT 0, lv INTEGER NOT NULL DEFAULT 1, stars INTEGER NOT NULL DEFAULT 0,
     stage_max INTEGER NOT NULL DEFAULT 0, plays INTEGER NOT NULL DEFAULT 0, last_seen TEXT, created_at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS esp_players_class ON esp_players (class_code, name)`,
  `CREATE TABLE IF NOT EXISTS esp_events (id INTEGER PRIMARY KEY AUTOINCREMENT, player_id TEXT NOT NULL, eid TEXT NOT NULL,
     class_code TEXT NOT NULL, at TEXT NOT NULL, kind TEXT, skill TEXT, game TEXT, stage INTEGER, diff TEXT,
     score REAL, total REAL, pct INTEGER, stars INTEGER, passed INTEGER, xp INTEGER, note TEXT, UNIQUE (player_id, eid))`,
  `CREATE INDEX IF NOT EXISTS esp_events_player ON esp_events (player_id, at)`,
  `CREATE INDEX IF NOT EXISTS esp_events_class ON esp_events (class_code, at)`,
  `CREATE TABLE IF NOT EXISTS esp_login_failures (ip TEXT NOT NULL, at TEXT NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS esp_login_failures_ip ON esp_login_failures (ip, at)`
];
const schemaReady = new WeakSet(); // สร้างตารางครั้งเดียวต่อ isolate/ฐาน
async function ensureSchema(DB) {
  if (schemaReady.has(DB)) return;
  await DB.batch(SCHEMA.map(s => DB.prepare(s)));
  schemaReady.add(DB);
}

// ---------- ตัวช่วย ----------
const nowIso = () => new Date().toISOString();
const str = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const int = (v, min, max, d = 0) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d; };
const num = (v, min, max) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null; };
function corsHeaders(req) {
  const o = req.headers.get("Origin");
  if (!o || !ORIGINS.includes(o)) return {};
  return { "Access-Control-Allow-Origin": o, "Vary": "Origin", "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Max-Age": "86400" };
}
const json = (req, data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...corsHeaders(req) } });
const bad = (req, msg, status = 400) => json(req, { error: msg }, status);
async function body(req) { try { return await req.json(); } catch { return {}; } }

const enc = new TextEncoder();
const b64u = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function hmac(secret, data) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}
function safeEq(a, b) {
  if (a.length !== b.length) return false;
  let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
async function makeToken(env) {
  const payload = b64u(enc.encode(JSON.stringify({ exp: Date.now() + 12 * 3600e3 })));
  return `${payload}.${await hmac("esp-teacher:" + env.TEACHER_PASSWORD, payload)}`;
}
async function teacherOk(req, env, url) {
  if (!env.TEACHER_PASSWORD) return false;
  const h = req.headers.get("Authorization") || "";
  const tok = h.startsWith("Bearer ") ? h.slice(7) : (url.searchParams.get("t") || "");
  const [payload, sig] = tok.split(".");
  if (!payload || !sig) return false;
  if (!safeEq(sig, await hmac("esp-teacher:" + env.TEACHER_PASSWORD, payload))) return false;
  try {
    const { exp } = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return exp > Date.now();
  } catch { return false; }
}
function newCode() {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return [...b].map(x => CODE_CHARS[x % CODE_CHARS.length]).join("");
}
const normCode = v => str(v, 12).toUpperCase().replace(/[^A-Z0-9]/g, "");

// เวลาไทย พ.ศ. สำหรับ CSV
function thaiTime(iso) {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 7 * 3600e3);
  const p = n => String(n).padStart(2, "0");
  return `${p(d.getUTCDate())}/${p(d.getUTCMonth() + 1)}/${d.getUTCFullYear() + 543} ${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`;
}
const csvCell = v => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
const csv = rows => "﻿" + rows.map(r => r.map(csvCell).join(",")).join("\r\n");

// ---------- นักเรียน ----------
async function join(req, env) {
  const b = await body(req);
  const code = normCode(b.code), name = str(b.name, 40);
  if (!code) return bad(req, "กรุณาใส่รหัสห้อง");
  if (!name) return bad(req, "กรุณาใส่ชื่อ");
  const cls = await env.DB.prepare("SELECT code, name, level FROM esp_classes WHERE code = ? AND archived = 0").bind(code).first();
  if (!cls) return bad(req, "ไม่พบรหัสห้องนี้", 404);
  const avatar = str(b.avatar, 16), now = nowIso();
  let id = str(b.playerId, 64);
  const exists = id ? await env.DB.prepare("SELECT id FROM esp_players WHERE id = ?").bind(id).first() : null;
  if (exists) {
    await env.DB.prepare("UPDATE esp_players SET class_code = ?, name = ?, avatar = ?, level = ?, last_seen = ? WHERE id = ?")
      .bind(cls.code, name, avatar, cls.level, now, id).run();
  } else {
    id = crypto.randomUUID();
    await env.DB.prepare("INSERT INTO esp_players (id, class_code, name, avatar, level, last_seen, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(id, cls.code, name, avatar, cls.level, now, now).run();
  }
  return json(req, { playerId: id, class: cls });
}

async function sync(req, env) {
  const b = await body(req);
  const id = str(b.playerId, 64);
  const player = id ? await env.DB.prepare("SELECT id, class_code FROM esp_players WHERE id = ?").bind(id).first() : null;
  if (!player) return bad(req, "ไม่พบผู้เล่น", 404);
  const p = b.profile || {}, now = nowIso();
  const evs = Array.isArray(b.events) ? b.events.slice(0, MAX_EVENTS) : [];
  const stmts = [];
  for (const e of evs) {
    const eid = str(e.eid, 40); if (!eid) continue;
    const at = !isNaN(Date.parse(e.at)) ? new Date(e.at).toISOString() : now;
    stmts.push(env.DB.prepare(`INSERT OR IGNORE INTO esp_events (player_id, eid, class_code, at, kind, skill, game, stage, diff, score, total, pct, stars, passed, xp, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(
      id, eid, player.class_code, at, str(e.kind, 12), SKILLS.includes(e.skill) ? e.skill : "game", str(e.game, 20),
      e.stage == null ? null : int(e.stage, 0, 99), str(e.diff, 8), num(e.score, 0, 1000), num(e.total, 0, 1000),
      int(e.pct, 0, 100), int(e.stars, 0, 3), e.passed ? 1 : 0, int(e.xp, 0, 100000), str(e.note, 20)));
  }
  stmts.push(env.DB.prepare(`UPDATE esp_players SET name = COALESCE(NULLIF(?, ''), name), avatar = COALESCE(NULLIF(?, ''), avatar),
      xp = ?, lv = ?, stars = ?, stage_max = ?, plays = ?, last_seen = ? WHERE id = ?`).bind(
    str(p.name, 40), str(p.avatar, 16), int(p.xp, 0, 10000000), int(p.lv, 1, 999, 1), int(p.stars, 0, 9999),
    int(p.stageMax, 0, 100000), int(p.plays, 0, 1000000), now, id));
  const res = await env.DB.batch(stmts);
  const saved = res.slice(0, -1).reduce((a, r) => a + (r.meta?.changes || 0), 0);
  return json(req, { ok: true, saved });
}

// ---------- ครู ----------
async function teacherLogin(req, env) {
  if (!env.TEACHER_PASSWORD) return bad(req, "ยังไม่ได้ตั้งรหัสผ่านครูในระบบ", 503);
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const since = new Date(Date.now() - 15 * 60e3).toISOString();
  const f = await env.DB.prepare("SELECT COUNT(*) AS n FROM esp_login_failures WHERE ip = ? AND at > ?").bind(ip, since).first();
  if ((f?.n || 0) >= 10) return bad(req, "ลองผิดหลายครั้งเกินไป รอ 15 นาที", 429);
  const b = await body(req);
  const pw = typeof b.password === "string" ? b.password : "";
  const ok = safeEq(await hmac("esp-cmp", pw), await hmac("esp-cmp", env.TEACHER_PASSWORD));
  if (!ok) {
    await env.DB.prepare("INSERT INTO esp_login_failures (ip, at) VALUES (?, ?)").bind(ip, nowIso()).run();
    return bad(req, "รหัสผ่านไม่ถูกต้อง", 401);
  }
  return json(req, { token: await makeToken(env) });
}

async function listClasses(req, env) {
  const week = new Date(Date.now() - 7 * 864e5).toISOString();
  const { results } = await env.DB.prepare(`SELECT c.code, c.name, c.level, c.created_at,
      (SELECT COUNT(*) FROM esp_players p WHERE p.class_code = c.code) AS players,
      (SELECT COUNT(*) FROM esp_players p WHERE p.class_code = c.code AND p.last_seen > ?) AS active7
    FROM esp_classes c WHERE c.archived = 0 ORDER BY c.created_at DESC LIMIT 200`).bind(week).all();
  return json(req, { classes: results });
}

async function createClass(req, env) {
  const b = await body(req);
  const name = str(b.name, 60), level = LEVELS.includes(b.level) ? b.level : null;
  if (!name || !level) return bad(req, "กรุณาใส่ชื่อห้องและระดับชั้น");
  for (let t = 0; t < 5; t++) {
    const code = newCode();
    const r = await env.DB.prepare("INSERT OR IGNORE INTO esp_classes (code, name, level, created_at) VALUES (?, ?, ?, ?)")
      .bind(code, name, level, nowIso()).run();
    if (r.meta?.changes) return json(req, { class: { code, name, level } });
  }
  return bad(req, "สร้างรหัสไม่สำเร็จ ลองใหม่", 500);
}

async function archiveClass(req, env) {
  const code = normCode((await body(req)).code);
  await env.DB.prepare("UPDATE esp_classes SET archived = 1 WHERE code = ?").bind(code).run();
  return json(req, { ok: true });
}

async function classData(env, code) {
  const cls = await env.DB.prepare("SELECT code, name, level, created_at FROM esp_classes WHERE code = ?").bind(code).first();
  if (!cls) return null;
  const { results: players } = await env.DB.prepare(`SELECT id, name, avatar, level, xp, lv, stars, stage_max, plays, last_seen, created_at
    FROM esp_players WHERE class_code = ? ORDER BY name LIMIT 300`).bind(code).all();
  const { results: agg } = await env.DB.prepare(`SELECT player_id, skill, ROUND(AVG(pct)) AS avg, COUNT(*) AS n
    FROM esp_events WHERE class_code = ? GROUP BY player_id, skill`).bind(code).all();
  const by = {};
  for (const a of agg) (by[a.player_id] ??= {})[a.skill] = { avg: a.avg, n: a.n };
  players.forEach(p => { p.skills = by[p.id] || {}; });
  return { class: cls, players };
}

async function getClass(req, env, url) {
  const d = await classData(env, normCode(url.searchParams.get("code")));
  return d ? json(req, d) : bad(req, "ไม่พบห้อง", 404);
}

async function getPlayer(req, env, url) {
  const id = str(url.searchParams.get("id"), 64);
  const player = await env.DB.prepare("SELECT * FROM esp_players WHERE id = ?").bind(id).first();
  if (!player) return bad(req, "ไม่พบผู้เล่น", 404);
  const { results: events } = await env.DB.prepare(`SELECT at, kind, skill, game, stage, diff, score, total, pct, stars, passed, xp, note
    FROM esp_events WHERE player_id = ? ORDER BY at DESC LIMIT 300`).bind(id).all();
  return json(req, { player, events });
}

async function exportCsv(req, env, url) {
  const code = normCode(url.searchParams.get("code"));
  const d = await classData(env, code);
  if (!d) return bad(req, "ไม่พบห้อง", 404);
  let out;
  if (url.searchParams.get("type") === "events") {
    const { results } = await env.DB.prepare(`SELECT p.name, e.at, e.kind, e.skill, e.game, e.stage, e.diff, e.score, e.total, e.pct, e.stars, e.passed, e.note
      FROM esp_events e JOIN esp_players p ON p.id = e.player_id WHERE e.class_code = ? ORDER BY e.at DESC LIMIT 5000`).bind(code).all();
    out = csv([["ชื่อ", "เวลา", "ประเภท", "ทักษะ", "กิจกรรม", "ด่าน", "ระดับ", "คะแนน", "เต็ม", "ร้อยละ", "ดาว", "ผ่าน", "หมายเหตุ"],
      ...results.map(r => [r.name, thaiTime(r.at), r.kind, r.skill, r.game, r.stage == null ? "" : r.stage + 1, r.diff, r.score, r.total, r.pct, r.stars, r.passed ? "ผ่าน" : "ไม่ผ่าน", r.note])]);
  } else {
    const sk = (p, s) => p.skills[s] ? p.skills[s].avg : "";
    out = csv([["ชื่อ", "ช่วงชั้น", "เลเวล", "XP", "ดาว", "ด่านที่ผ่าน", "จำนวนครั้งที่เล่น", "ฟัง %", "พูด %", "อ่าน %", "เขียน %", "มินิเกม %", "เล่นล่าสุด"],
      ...d.players.map(p => [p.name, p.level === "p46" ? "ป.4–6" : "ป.1–3", p.lv, p.xp, p.stars, p.stage_max, p.plays,
        sk(p, "listen"), sk(p, "speak"), sk(p, "read"), sk(p, "write"), sk(p, "game"), thaiTime(p.last_seen)])]);
  }
  const fname = `english-${code}-${url.searchParams.get("type") === "events" ? "history" : "summary"}.csv`;
  return new Response(out, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${fname}"`, "Cache-Control": "no-store", ...corsHeaders(req) } });
}

// ถอดเสียงพูดเป็นข้อความ (ใช้กับ iPhone ที่ Safari จับเสียงได้แค่ครั้งแรกต่อหน้า) · รับไฟล์ WAV สั้น ๆ
const STT_MODEL = "@cf/openai/whisper-large-v3-turbo";
async function stt(req, env) {
  if (!env.AI) return bad(req, "ระบบตรวจเสียงยังไม่พร้อม", 503);
  // รับ JSON {audio: base64 ของ WAV} ที่แปลงมาจากเครื่องแล้ว เพื่อไม่ให้ Worker ใช้ CPU เกิน
  let audio = "";
  try { audio = String((await req.json()).audio || ""); } catch {}
  if (audio.length < 1400 || audio.length > 2000000) return bad(req, "ไฟล์เสียงไม่ถูกต้อง", 400);
  let r;
  try { r = await env.AI.run(STT_MODEL, { audio, language: "en", task: "transcribe" }); }
  catch (e) { console.error("stt error", e && e.message); return bad(req, "AI:" + String((e && e.message) || e).slice(0, 80), 502); }
  return json(req, { text: String((r && r.text) || "").trim(), model: STT_MODEL.split("/").pop() });
}

// อ่านออกเสียงจากเซิร์ฟเวอร์ (สำรองให้เครื่องที่ไม่มีเสียงอ่านในเครื่อง เช่น Android บางรุ่น / เบราว์เซอร์ในแอป LINE, Facebook)
// แคชไว้ที่ขอบเครือข่าย 1 ปี คำเดิมเรียก AI ครั้งเดียว
const TTS_MODEL = "@cf/deepgram/aura-2-en";
const TTS_OK = /^[A-Za-z0-9 .,!?'’:;"-]{1,400}$/;
async function ttsAudio(req, env, url, ctx) {
  const text = String(url.searchParams.get("t") || "").replace(/\s+/g, " ").trim();
  if (!TTS_OK.test(text)) return bad(req, "ข้อความไม่ถูกต้อง", 400);
  const cache = typeof caches !== "undefined" && caches.default;
  const key = new Request(`https://tts.cache/${TTS_MODEL}?t=${encodeURIComponent(text)}`);
  const hit = cache && await cache.match(key);
  const hdr = { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000, immutable", ...corsHeaders(req) };
  if (hit) return new Response(hit.body, { headers: hdr });
  if (!env.AI) return bad(req, "ระบบเสียงยังไม่พร้อม", 503);
  let buf;
  try {
    const r = await env.AI.run(TTS_MODEL, { text, speaker: "luna", encoding: "mp3" }, { returnRawResponse: true });
    if (!r.ok) throw new Error("status " + r.status);
    buf = await r.arrayBuffer();
  } catch (e) { console.error("tts error", e && e.message); return bad(req, "AI:" + String((e && e.message) || e).slice(0, 80), 502); }
  if (!buf || buf.byteLength < 200) return bad(req, "สร้างเสียงไม่ได้", 502);
  if (cache) {
    const p = cache.put(key, new Response(buf, { headers: { "Content-Type": "audio/mpeg", "Cache-Control": "public, max-age=31536000" } }));
    ctx && ctx.waitUntil ? ctx.waitUntil(p) : await p;
  }
  return new Response(buf, { headers: hdr });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (!url.pathname.startsWith("/api/")) return env.ASSETS ? env.ASSETS.fetch(req) : new Response("Not found", { status: 404 });
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(req) });
    try {
      const r = `${req.method} ${url.pathname}`;
      if (r === "POST /api/stt") return await stt(req, env);
      if (r === "GET /api/tts") return await ttsAudio(req, env, url, ctx);
      await ensureSchema(env.DB);
      if (r === "POST /api/join") return await join(req, env);
      if (r === "POST /api/sync") return await sync(req, env);
      if (r === "POST /api/teacher/login") return await teacherLogin(req, env);
      if (url.pathname.startsWith("/api/teacher/")) {
        if (!(await teacherOk(req, env, url))) return bad(req, "กรุณาเข้าสู่ระบบครู", 401);
        if (r === "GET /api/teacher/classes") return await listClasses(req, env);
        if (r === "POST /api/teacher/classes") return await createClass(req, env);
        if (r === "POST /api/teacher/classes/archive") return await archiveClass(req, env);
        if (r === "GET /api/teacher/class") return await getClass(req, env, url);
        if (r === "GET /api/teacher/player") return await getPlayer(req, env, url);
        if (r === "GET /api/teacher/export") return await exportCsv(req, env, url);
      }
      return bad(req, "ไม่พบ API", 404);
    } catch (e) {
      console.error("api error", e && e.message);
      return bad(req, "ระบบขัดข้อง ลองใหม่อีกครั้ง", 500);
    }
  }
};
