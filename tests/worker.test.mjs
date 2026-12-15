import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";
import { setup } from "./helpers.mjs";

async function teacher(call) {
  const r = await call("POST", "/api/teacher/login", { password: "teach123" });
  assert.equal(r.status, 200);
  return r.data.token;
}

test("ครูต้องล็อกอินก่อนเรียก API ครู และรหัสผิดถูกปฏิเสธ", async () => {
  const { call } = setup(worker);
  assert.equal((await call("GET", "/api/teacher/classes")).status, 401);
  assert.equal((await call("POST", "/api/teacher/login", { password: "nope" })).status, 401);
  const t = await teacher(call);
  assert.equal((await call("GET", "/api/teacher/classes", null, t)).status, 200);
  assert.equal((await call("GET", "/api/teacher/classes", null, t + "x")).status, 401);
});

test("ล็อกอินผิดเกิน 10 ครั้งถูกล็อก 15 นาที", async () => {
  const { call } = setup(worker);
  for (let i = 0; i < 10; i++) await call("POST", "/api/teacher/login", { password: "x" });
  assert.equal((await call("POST", "/api/teacher/login", { password: "teach123" })).status, 429);
});

test("สร้างห้อง → นักเรียนเข้าห้อง → ส่งผล → ครูเห็นสรุป ไทม์ไลน์ และ CSV", async () => {
  const { call } = setup(worker);
  const t = await teacher(call);
  const c = await call("POST", "/api/teacher/classes", { name: "ป.2/1", level: "p13" }, t);
  assert.equal(c.status, 200);
  const code = c.data.class.code;
  assert.match(code, /^[A-Z0-9]{6}$/);

  assert.equal((await call("POST", "/api/join", { code: "ZZZZZZ", name: "ก" })).status, 404);
  const j = await call("POST", "/api/join", { code: code.toLowerCase(), name: "น้องพลอย", avatar: "🦊" });
  assert.equal(j.status, 200);
  assert.equal(j.data.class.level, "p13");
  const pid = j.data.playerId;

  const events = [
    { eid: "e1", at: "2026-12-10T10:00:00Z", kind: "stage", skill: "listen", game: "listen", stage: 0, diff: "easy", score: 8, total: 8, pct: 100, stars: 3, passed: true, xp: 70 },
    { eid: "e2", at: "2026-12-10T10:05:00Z", kind: "stage", skill: "write", game: "spell", stage: 1, diff: "easy", score: 4, total: 8, pct: 50, stars: 0, passed: false, note: "hearts" }
  ];
  const s1 = await call("POST", "/api/sync", { playerId: pid, profile: { xp: 70, lv: 1, stars: 3, stageMax: 1, plays: 2 }, events });
  assert.equal(s1.data.saved, 2);
  const s2 = await call("POST", "/api/sync", { playerId: pid, profile: { xp: 70, lv: 1, stars: 3, stageMax: 1, plays: 2 }, events });
  assert.equal(s2.data.saved, 0, "ส่งซ้ำต้องไม่บันทึกซ้ำ");
  assert.equal((await call("POST", "/api/sync", { playerId: "nope", events })).status, 404);

  const cls = await call("GET", `/api/teacher/class?code=${code}`, null, t);
  assert.equal(cls.data.players.length, 1);
  const p = cls.data.players[0];
  assert.equal(p.stage_max, 1);
  assert.equal(p.skills.listen.avg, 100);
  assert.equal(p.skills.write.avg, 50);

  const list = await call("GET", "/api/teacher/classes", null, t);
  assert.equal(list.data.classes[0].players, 1);

  const pl = await call("GET", `/api/teacher/player?id=${pid}`, null, t);
  assert.equal(pl.data.events.length, 2);
  assert.equal(pl.data.events[0].note, "hearts");

  const csv = await call("GET", `/api/teacher/export?code=${code}&t=${t}`);
  assert.equal(csv.status, 200);
  assert.match(csv.data, /น้องพลอย/);
  assert.match(csv.data, /\d{1,2}\/\d{1,2}\/25\d\d \d\d:\d\d/); // วันที่แบบไทย พ.ศ.
  const hist = await call("GET", `/api/teacher/export?code=${code}&type=events&t=${t}`);
  assert.match(hist.data, /ไม่ผ่าน/);

  await call("POST", "/api/teacher/classes/archive", { code }, t);
  assert.equal((await call("POST", "/api/join", { code, name: "ใหม่" })).status, 404, "ห้องที่เก็บแล้วเข้าไม่ได้");
});

test("CORS อนุญาตเฉพาะโดเมนของเกม และหน้าเว็บส่งต่อให้ ASSETS", async () => {
  const { env } = setup(worker);
  const r = await worker.fetch(new Request("https://english.test/api/join", { method: "OPTIONS", headers: { Origin: "https://evil.example" } }), env);
  assert.equal(r.headers.get("Access-Control-Allow-Origin"), null);
  const a = await worker.fetch(new Request("https://english.test/index.html"), env);
  assert.equal(await a.text(), "asset");
});

test("อ่านออกเสียงจากเซิร์ฟเวอร์: คืน mp3 และปฏิเสธข้อความแปลก", async () => {
  const runs = [];
  const AI = { run: async (model, input, opt) => { runs.push({ model, input, opt }); return new Response(new Uint8Array(500), { headers: { "Content-Type": "audio/mpeg" } }); } };
  const { call } = setup(worker, { AI });
  const ok = await call("GET", "/api/tts?t=" + encodeURIComponent("Hello! Can you hear me?"));
  assert.equal(ok.status, 200);
  assert.equal(ok.headers.get("Content-Type"), "audio/mpeg");
  assert.match(ok.headers.get("Cache-Control"), /max-age=31536000/);
  assert.equal(runs.length, 1);
  assert.equal(runs[0].input.text, "Hello! Can you hear me?");
  assert.equal((await call("GET", "/api/tts?t=" + encodeURIComponent("<script>"))).status, 400);
  assert.equal((await call("GET", "/api/tts?t=")).status, 400);
  assert.equal((await call("GET", "/api/tts?t=" + "a".repeat(401))).status, 400);
  const { call: noAi } = setup(worker);
  assert.equal((await noAi("GET", "/api/tts?t=cat")).status, 503);
});
