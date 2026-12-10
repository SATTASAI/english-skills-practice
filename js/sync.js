// ส่งความก้าวหน้าของผู้เล่นไปยังระบบครู (เมื่อผู้เล่นเข้าห้องเรียนด้วยรหัสห้อง)
(() => {
  "use strict";
  const A = window.App;
  A.API = /banpadengschool\.ac\.th$/.test(location.hostname) || location.hostname === "localhost" ? "" : "https://english.banpadengschool.ac.th";
  const SKILL = { listen: "listen", speak: "speak", read: "read", spell: "write", order: "write" };

  A.api = async (path, body) => {
    const r = await fetch(A.API + path, { method: body ? "POST" : "GET", headers: body ? { "Content-Type": "application/json" } : {}, body: body && JSON.stringify(body) });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(data.error || "เชื่อมต่อไม่สำเร็จ"), { status: r.status });
    return data;
  };

  // เข้าห้องเรียน
  A.joinClass = async (p, code) => {
    const d = await A.api("/api/join", { code, name: p.name, avatar: p.avatar, playerId: p.serverId || undefined });
    p.serverId = d.playerId; p.classCode = d.class.code; p.className = d.class.name; p.level = d.class.level;
    A.save(); A.flush(p);
    return d;
  };

  const summary = p => {
    const lv = A.lvInfo(p.xp);
    let stageMax = 0;
    for (const [k, v] of Object.entries(p.stages)) {
      const m = k.match(/^(\w+):m:(\d+)$/);
      if (m && m[1] === p.level && v >= 1) stageMax = Math.max(stageMax, +m[2] + 1);
    }
    return { name: p.name, avatar: p.avatar, xp: p.xp, lv: lv.lv, stars: A.totalStars(p), stageMax, plays: Object.values(p.plays).reduce((a, b) => a + b, 0) };
  };

  // บันทึกเหตุการณ์ลงคิวของผู้เล่น แล้วทยอยส่ง
  A.logEvent = ev => {
    const p = A.me(); if (!p || !p.serverId) return;
    (p.syncQ ??= []).push({ eid: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), at: new Date().toISOString(), ...ev });
    if (p.syncQ.length > 500) p.syncQ.splice(0, p.syncQ.length - 500);
    A.save(); clearTimeout(A.logEvent._t); A.logEvent._t = setTimeout(() => A.flush(p), 1200);
  };

  let busy = false;
  A.flush = async (p = A.me()) => {
    if (!p || !p.serverId || busy || !navigator.onLine) return;
    const batch = (p.syncQ || []).slice(0, 100);
    busy = true;
    try {
      await A.api("/api/sync", { playerId: p.serverId, profile: summary(p), events: batch });
      const sent = new Set(batch.map(e => e.eid));
      p.syncQ = (p.syncQ || []).filter(e => !sent.has(e.eid));
      p.lastSync = new Date().toISOString(); A.save();
      busy = false;
      if (p.syncQ.length) A.flush(p);
    } catch (e) {
      busy = false;
      if (e.status === 404) { p.serverId = null; p.classCode = null; A.save(); A.toast("ห้องเรียนนี้ถูกปิดแล้ว ข้อมูลจะเก็บในเครื่องเท่านั้น"); }
    }
  };

  // ดักผลทุกครั้งที่บันทึกคะแนน
  const record = A.record;
  A.record = o => {
    const r = record(o);
    const m = o.stageKey && o.stageKey.match(/:m:(\d+)$/);
    A.logEvent({ kind: m ? "stage" : "practice", skill: SKILL[o.kind] || "game", game: o.kind, stage: m ? +m[1] : null, diff: o.diff,
      score: Math.round(o.score * 10) / 10, total: o.total, pct: r.pct, stars: r.stars, passed: r.stars >= 1 ? 1 : 0, xp: r.xp });
    return r;
  };

  window.addEventListener("online", () => A.flush());
  setInterval(() => { const p = A.me(); if (p && p.syncQ && p.syncQ.length) A.flush(p); }, 60000);
  setTimeout(() => A.flush(), 2000);
})();
