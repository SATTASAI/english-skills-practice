// แกนกลาง: ข้อมูล, โปรไฟล์ผู้เล่น, เสียง, มาสคอต, XP/เหรียญตรา
(() => {
  "use strict";
  const A = window.App = {};

  // ---------- เนื้อหา ----------
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  const parseList = (s, extra, lv) => s.split(";").map(x => x.trim()).filter(Boolean).map(x => {
    const [en, th, img] = x.split("|").map(t => t.trim());
    return { en, th, pic: img || `${lv}-${slug(en)}`, ...extra }; // pic = ชื่อไฟล์ภาพใน img/
  });
  A.IMG_V = 20;
  const imgSrc = x => `img/${x.pic || x.img}.webp?v=${A.IMG_V}`;
  A.img = (x, cls = "") => `<img class="im ${cls}" src="${imgSrc(x)}" alt="${A.esc(x.en || x.title || "")}" draggable="false" decoding="async">`;
  const loaded = new Set();
  A.preload = list => list.forEach(x => { const u = imgSrc(x); if (loaded.has(u)) return; loaded.add(u); const i = new Image(); i.decoding = "async"; i.src = u; });
  A.idle = fn => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 1500 }) : setTimeout(fn, 400));
  A.levels = {};
  // ภาพที่มีอยู่จริง (js/img-index.js) — คำที่ยังไม่มีภาพจะไม่แสดงในเกม
  const IMG = window.IMG_KEYS ? new Set(window.IMG_KEYS.split(" ")) : null;
  const OTHER = { p13: "p46", p46: "p13" };
  const withImg = (w, lv) => {
    if (!IMG || IMG.has(w.pic)) return w;
    const alt = `${OTHER[lv]}-${slug(w.en)}`; // ใช้ภาพจากอีกช่วงชั้นได้
    return IMG.has(alt) ? { ...w, pic: alt } : null;
  };
  // ประโยคแม่แบบตามชนิดหมวด: [อังกฤษ, ไทย] · X = คำศัพท์, a = a/an, T = คำแปล
  const KIND = { animals: "animal", fruits: "food", colors: "color", body: "body", school: "noun", family: "family", nature: "noun",
    home: "noun", food: "food", jobs: "job", places: "place", transport: "noun", things: "noun", actions: "verb",
    feelings: "feel", sports: "sport", wild: "animal" };
  const TPL = {
    animal: [["I can see a X.", "ฉันเห็นTT"], ["Look at the X.", "ดูTTตัวนั้นสิ"]],
    noun: [["I can see the X.", "ฉันมองเห็นTT"], ["Where is the X?", "TTอยู่ที่ไหน"]],
    thing: [["This is a X.", "นี่คือTT"], ["I like the X.", "ฉันชอบTT"]],
    food: [["Can I have the X, please?", "ขอTTหน่อยได้ไหม"], ["This X is yummy.", "TTนี้อร่อย"]],
    color: [["It is X.", "มันเป็นTT"]],
    family: [["This is my X.", "นี่คือTTของฉัน"], ["I love my X.", "ฉันรักTTของฉัน"]],
    body: [["This is my X.", "นี่คือTTของฉัน"], ["Touch your X.", "แตะTTของเธอ"]],
    job: [["He is a X.", "เขาเป็นTT"], ["I want to be a X.", "ฉันอยากเป็นTT"]],
    place: [["I go to the X.", "ฉันไปTT"], ["Where is the X?", "TTอยู่ที่ไหน"]],
    verb: [["I can X.", "ฉันTTได้"], ["Can you X?", "เธอTTได้ไหม"]],
    feel: [["I am X.", "ฉันรู้สึกTT"], ["Are you X?", "เธอรู้สึกTTไหม"]],
    adj: [["It is X.", "มันTT"], ["Is it X?", "มันTTไหม"]],
    sport: [["I like X.", "ฉันชอบTT"], ["Do you like X?", "เธอชอบTTไหม"]],
    weather: [["It is X today.", "วันนี้TT"]],
    ill: [["I have a X.", "ฉันTT"]]
  };
  const SING_S = /^(bus|glass|dress|octopus|walrus|cactus|lotus|chess|grass|princess|actress|iris|compass|circus|gymnastics|hippopotamus)$/;
  const plural = w => /^(teeth|feet|people|children|mice)$/.test(w) || (/s$/.test(w) && !SING_S.test(w.split(" ").pop()));
  const an = w => /^(uni|use|eu|one|ukulele)/.test(w) ? "a" : /^(hour|honest)/.test(w) || /^[aeiou]/.test(w) ? "an" : "a";
  function makeSentence(tpl, w) {
    if (/^(police|game|Mercury|Venus|Mars|Jupiter|Saturn|Uranus|Neptune)$/.test(w.en)) return null; // ชื่อเฉพาะ ใช้ the/a ไม่ได้
    let [en, th] = tpl; const x = w.en, pl = plural(x.toLowerCase());
    if (pl) en = en.replace("This is a X", "These are X").replace("I can see a X", "I can see X").replace("This X is", "These X are")
      .replace("This is my X", "These are my X").replace("Where is the X", "Where are the X").replace("I have a X", "I have X");
    if (pl && / a X/.test(en)) return null;
    en = en.replace(/\ba X/, `${an(x.toLowerCase())} X`).replace("X", x);
    en = en[0].toUpperCase() + en.slice(1);
    return { en, th: th.replace("TT", w.th.split("/")[0]), pic: w.pic, topic: w.topic, gen: true };
  }
  for (const [key, L] of Object.entries(window.CONTENT)) {
    const raw = L.topics.map(t => ({ ...t, kind: KIND[t.id], words: t.words }));
    for (const m of (window.CONTENT_MORE || {})[key] || []) {
      const t = raw.find(x => x.id === m.id);
      if (t) t.words += ";" + m.words; else raw.push({ ...m });
    }
    const seen = new Set(), all = [];
    const topics = raw.map(t => {
      const tw = new Set();
      const words = parseList(t.words, { topic: t.id }, key).map(w => withImg(w, key)).filter(w => {
        const k = w && w.en.toLowerCase();
        if (!w || tw.has(k)) return false; tw.add(k);
        if (!seen.has(k)) { seen.add(k); all.push(w); }
        return true;
      });
      return { id: t.id, name: t.name, icon: t.icon, kind: t.kind, words, cover: words[0] };
    }).filter(t => t.words.length >= 8);
    const n = key === "p13" ? [3, 4] : [4, 5]; // จำนวนคำ: ง่าย ≤ n0, กลาง ≤ n1, ยาก มากกว่า
    const dOf = s => { const c = s.en.split(" ").length; return { ...s, d: c <= n[0] ? 1 : c <= n[1] ? 2 : 3 }; };
    const sentences = parseList(L.sentences, {}, key).map(dOf);
    const gen = [];
    for (const t of topics) for (const w of t.words) for (const tp of TPL[t.kind] || []) {
      const s = makeSentence(tp, w); if (s) gen.push(dOf(s));
    }
    A.levels[key] = { key, name: L.name, topics, words: all, sentences, genSentences: gen, passages: L.passages };
  }

  A.DIFFS = {
    easy: { name: "ง่าย", icon: "🌱", n: 1 },
    medium: { name: "กลาง", icon: "🔥", n: 2 },
    hard: { name: "ยาก", icon: "⚡", n: 3 }
  };

  // ---------- helpers ----------
  A.esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  A.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  A.pick = (arr, n) => A.shuffle(arr).slice(0, n);
  // สำรับไม่ซ้ำ: หยิบทีละใบจนหมดสำรับก่อนสับใหม่ และไม่ให้ใบแรกของสำรับใหม่ซ้ำกับใบล่าสุด
  A.deck = arr => {
    let cards = [], last = null;
    return (avoid = () => false) => {
      if (!cards.length) { cards = A.shuffle(arr); if (cards.length > 1 && cards[0] === last) cards.push(cards.shift()); }
      let i = cards.findIndex(c => !avoid(c)); if (i < 0) i = 0;
      last = cards.splice(i, 1)[0]; return last;
    };
  };
  A.$app = document.getElementById("app");
  A.render = html => {
    A.stopTimers(); A.$app.innerHTML = html; window.scrollTo(0, 0);
    const b = document.getElementById("bubble");
    if (b && !b.hidden) { clearTimeout(A.render._t); A.render._t = setTimeout(() => { if (b.isConnected && !A.react._t) b.hidden = true; }, 3500); }
  };
  A.byId = id => document.getElementById(id);
  A.toast = msg => {
    const t = A.byId("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(A.toast._t); A.toast._t = setTimeout(() => t.classList.remove("show"), 2400);
  };
  // ตัวจับเวลาของเกม ล้างอัตโนมัติเมื่อเปลี่ยนหน้า
  let timers = [], rafs = [];
  A.later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  A.every = (fn, ms) => { const id = setInterval(fn, ms); timers.push(id); return id; };
  A.raf = fn => {
    let alive = true;
    const loop = t => { if (alive && fn(t) !== false) requestAnimationFrame(loop); };
    requestAnimationFrame(loop); rafs.push(() => { alive = false; });
  };
  A.stopTimers = () => {
    timers.forEach(id => { clearTimeout(id); clearInterval(id); }); timers = [];
    rafs.forEach(stop => stop()); rafs = [];
    A.onLeave?.(); A.onLeave = null;
    A.typeLock(false); // ล็อกหน้าจอของหน้าพิมพ์ ปลดทุกครั้งที่เปลี่ยนหน้า
  };
  // ล็อกหน้าจอห้ามเลื่อนขึ้นลงระหว่างพิมพ์ (iPhone เปิดแป้นพิมพ์แล้วหน้าเลื่อน) · แป้นพิมพ์เปิดอยู่ = ย่อเนื้อหาให้พอดีพื้นที่เหนือแป้น
  const lock = { on: false };
  lock.tm = e => { if (e.cancelable) e.preventDefault(); };
  lock.sc = () => { if (window.scrollY || window.scrollX) window.scrollTo(0, 0); };
  lock.fit = () => {
    const vv = window.visualViewport;
    document.body.classList.toggle("kb-open", !!vv && vv.height < innerHeight * 0.8);
    lock.sc();
  };
  A.typeLock = on => {
    if (!!on === lock.on) return;
    lock.on = !!on;
    const vv = window.visualViewport, f = on ? "addEventListener" : "removeEventListener";
    document.documentElement.classList.toggle("type-lock", lock.on);
    document.body.classList.toggle("type-lock", lock.on);
    if (!on) document.body.classList.remove("kb-open");
    document[f]("touchmove", lock.tm, { passive: false });
    window[f]("scroll", lock.sc);
    if (vv) { vv[f]("resize", lock.fit); vv[f]("scroll", lock.sc); }
    if (on) lock.fit();
  };
  A.starsFor = pct => pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0;
  A.starStr = n => "⭐".repeat(n) + '<span class="dim">⭐</span>'.repeat(3 - n);

  // ---------- storage / profiles ----------
  const KEY = "esp2";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch { return null; } };
  A.db = load() || { profiles: [], current: null };
  A.save = () => { try { localStorage.setItem(KEY, JSON.stringify(A.db)); } catch {} };
  A.AVATARS = ["🦊", "🐼", "🐯", "🐸", "🐵", "🐰", "🐨", "🦁", "🐧", "🦄", "🐙", "🐲", "🐶", "🐱", "🐻", "🦖"];
  A.me = () => A.db.profiles.find(p => p.id === A.db.current) || null;
  A.newProfile = (name, avatar) => {
    const p = { id: "p" + Date.now().toString(36), name, avatar, level: "p13", xp: 0, stages: {}, best: {}, badges: [], plays: {} };
    A.db.profiles.push(p); A.db.current = p.id; A.save(); return p;
  };
  A.L = () => A.levels[A.me()?.level || "p13"];

  // ---------- XP / เลเวล ----------
  A.lvInfo = xp => {
    let lv = 1, need = 100, rest = xp;
    while (rest >= need) { rest -= need; lv++; need = 100 + (lv - 1) * 50; }
    return { lv, cur: rest, need };
  };
  A.totalStars = p => Object.values(p.stages).reduce((a, b) => a + b, 0);

  A.BADGES = [
    { id: "first", icon: "🎯", name: "ก้าวแรก", desc: "เล่นจบ 1 ครั้ง", ok: p => sum(p.plays) >= 1 },
    { id: "perfect", icon: "💯", name: "ไร้ที่ติ", desc: "ได้คะแนนเต็ม 100%", ok: p => p.perfect },
    { id: "stars10", icon: "⭐", name: "นักสะสมดาว", desc: "สะสมดาวในแผนที่ 10 ดวง", ok: p => A.totalStars(p) >= 10 },
    { id: "stars50", icon: "🌟", name: "ดาวจรัสแสง", desc: "สะสมดาวในแผนที่ 50 ดวง", ok: p => A.totalStars(p) >= 50 },
    { id: "listen", icon: "🎧", name: "หูทิพย์", desc: "เล่นฝึกฟัง 5 ครั้ง", ok: p => (p.plays.listen || 0) >= 5 },
    { id: "speak", icon: "🗣️", name: "นักพูดตัวยง", desc: "เล่นฝึกพูด 5 ครั้ง", ok: p => (p.plays.speak || 0) >= 5 },
    { id: "read", icon: "📖", name: "หนอนหนังสือ", desc: "อ่านเรื่อง 5 ครั้ง", ok: p => (p.plays.read || 0) >= 5 },
    { id: "write", icon: "✍️", name: "นักเขียนน้อย", desc: "เล่นฝึกเขียน 5 ครั้ง", ok: p => ((p.plays.spell || 0) + (p.plays.order || 0)) >= 5 },
    { id: "games", icon: "🎮", name: "เซียนมินิเกม", desc: "เล่นมินิเกมครบทั้ง 5 เกม", ok: p => ["memory", "balloon", "falling", "quiz", "wordsearch"].every(g => p.plays[g]) },
    { id: "w1", icon: "🥉", name: "นักผจญภัย", desc: "ผ่านด่าน 10", ok: p => worldDone(p, "easy") },
    { id: "w2", icon: "🥈", name: "นักผจญภัยตัวจริง", desc: "ผ่านด่าน 20", ok: p => worldDone(p, "medium") },
    { id: "w3", icon: "🥇", name: "ยอดนักผจญภัย", desc: "ผ่านด่าน 30", ok: p => worldDone(p, "hard") },
    { id: "lv5", icon: "🚀", name: "เลเวล 5", desc: "ไปถึงเลเวล 5", ok: p => A.lvInfo(p.xp).lv >= 5 },
    { id: "lv10", icon: "👑", name: "เลเวล 10", desc: "ไปถึงเลเวล 10", ok: p => A.lvInfo(p.xp).lv >= 10 }
  ];
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  // ผ่านด่านสุดท้ายของช่วงง่าย (10) / กลาง (20) / ยาก (30) ในช่วงชั้นใดก็ได้
  function worldDone(p, diff) {
    const last = { easy: 9, medium: 19, hard: 29 }[diff];
    return Object.keys(A.levels).some(lv => (p.stages[`${lv}:m:${last}`] || 0) >= 1);
  }

  // บันทึกผลหนึ่งรอบ คืนค่า {xp, levelUp, newBadges, stars}
  A.record = ({ kind, key, stageKey, score, total, diff, stars: starsOverride, xpMult = 1 }) => {
    const p = A.me();
    const pct = total ? Math.round((score / total) * 100) : 0;
    const stars = starsOverride ?? A.starsFor(pct);
    const mult = A.DIFFS[diff]?.n || 1;
    const before = A.lvInfo(p.xp).lv;
    const xp = Math.round((score * 4 * mult + stars * 10) * xpMult);
    p.xp += xp;
    p.plays[kind] = (p.plays[kind] || 0) + 1;
    if (pct === 100) p.perfect = true;
    if (key) p.best[key] = Math.max(p.best[key] || 0, pct);
    if (stageKey) p.stages[stageKey] = Math.max(p.stages[stageKey] || 0, stars);
    const newBadges = A.BADGES.filter(b => !p.badges.includes(b.id) && b.ok(p));
    newBadges.forEach(b => p.badges.push(b.id));
    A.save();
    return { pct, stars, xp, levelUp: A.lvInfo(p.xp).lv > before ? A.lvInfo(p.xp).lv : 0, newBadges };
  };

  // ---------- เสียงเอฟเฟกต์ ----------
  // ใช้ <audio> กับไฟล์ WAV ที่สร้างในเครื่อง (iOS Safari เล่นได้เสถียรกว่า Web Audio)
  function wav(freqs, noteSec = 0.11, vol = 0.35) {
    const rate = 22050, per = Math.floor(rate * noteSec), n = Math.max(1, per * freqs.length);
    const buf = new ArrayBuffer(44 + n * 2), v = new DataView(buf);
    const str = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true);
    v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true);
    v.setUint16(32, 2, true); v.setUint16(34, 16, true); str(36, "data"); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const f = freqs[Math.floor(i / per)] || 0, t = (i % per) / per;
      const env = f ? Math.min(1, t * 20) * (1 - t) : 0;
      v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * f * i / rate) * env * vol * 32767, true);
    }
    let bin = ""; const u8 = new Uint8Array(buf);
    for (let i = 0; i < u8.length; i += 4096) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 4096));
    return "data:audio/wav;base64," + btoa(bin);
  }
  const SFX = {};
  const sfxSrc = { ok: [660, 880], bad: [300, 220], pop: [900], win: [523, 659, 784, 1046], flip: [500], warp: [220, 277, 330, 415, 523, 659, 831, 1046, 1319] };
  const silent = wav([0], 0.05);
  const playing = new Set(); // เสียงเอฟเฟกต์ที่กำลังเล่น (หยุดได้ก่อนเปิดไมค์)
  A.sfx = type => {
    if (A.recording) return; // ห้ามเล่นเสียงระหว่างอัดเสียง: iPhone จะสลับโหมดเสียงแล้วไมค์ไม่ได้ยิน
    try {
      SFX[type] ??= wav(sfxSrc[type] || [600]);
      const a = new Audio(SFX[type]); playing.add(a);
      a.onended = a.onerror = () => playing.delete(a);
      a.play().catch(() => playing.delete(a));
    } catch {}
  };
  A.stopSfx = () => { playing.forEach(a => { try { a.pause(); } catch {} }); playing.clear(); };

  // ---------- อ่านออกเสียง (TTS) ----------
  // ใช้เสียงในเครื่องก่อน · ถ้าเครื่องพูดไม่ได้ (ไม่มี speechSynthesis / ไม่มีเสียงภาษาอังกฤษ / สั่งแล้วไม่เริ่มพูด เช่น Android บางรุ่น
  // หรือเบราว์เซอร์ในแอป LINE, Facebook) สลับไปเล่นเสียงจากเซิร์ฟเวอร์ (/api/tts) และจำไว้ในเครื่อง
  const tts = window.speechSynthesis;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(navigator.userAgent);
  const TTS_KEY = "esp-tts-mode";
  let voice = null, enVoices = 0, unlocked = false, speakId = 0, cur = null;
  let serverMode = (() => { try { return localStorage.getItem(TTS_KEY) === "server"; } catch { return false; } })();
  A.lastUtter = null;
  A.ttsLog = [];
  A.ttsReason = serverMode ? "เคยพบว่าเครื่องนี้พูดเองไม่ได้" : "";
  const useServer = () => !tts || serverMode;
  A.ttsMode = () => useServer() ? "server" : "device";
  A.enVoiceCount = () => enVoices;
  function toServer(reason) {
    if (serverMode) return;
    serverMode = true; A.ttsReason = reason; A.ttsLog.push("server:" + reason);
    try { localStorage.setItem(TTS_KEY, "server"); } catch {}
  }
  A.resetTts = () => { serverMode = false; A.ttsReason = ""; try { localStorage.removeItem(TTS_KEY); } catch {} };
  function pickVoice() {
    if (!tts) return;
    const all = tts.getVoices();
    const en = all.filter(v => /^en([-_]|$)/i.test(v.lang)), us = en.filter(v => /^en[-_]US/i.test(v.lang));
    enVoices = en.length;
    voice = us.find(v => /samantha|google us|aria|jenny/i.test(v.name)) || (isIOS ? null : (us.find(v => v.localService) || us[0] || en[0])) || null;
    // มีรายชื่อเสียงแล้วแต่ไม่มีภาษาอังกฤษเลย = พูดอังกฤษไม่ได้
    if (all.length && !en.length && !isIOS) toServer("ไม่มีเสียงภาษาอังกฤษในเครื่อง");
  }
  if (tts) {
    pickVoice();
    if (tts.addEventListener) tts.addEventListener("voiceschanged", pickVoice); else tts.onvoiceschanged = pickVoice;
  }
  // แตะครั้งแรก: เล่นเสียงเงียบผ่าน <audio> เพื่อเปิดระบบเสียงของ iOS
  const unlock = () => {
    if (unlocked) return; unlocked = true;
    try { const a = new Audio(silent); a.play().catch(() => {}); } catch {}
  };
  document.addEventListener("touchend", unlock, true);
  document.addEventListener("click", unlock, true);

  const stopAudio = () => { if (cur) { try { cur.pause(); cur.removeAttribute("src"); cur.load(); } catch {} cur = null; } };
  const cleanText = t => String(t || "").replace(/[^A-Za-z0-9 .,!?'’:;"-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
  function speakServer(text, slow, onState, done) {
    stopAudio();
    const t = cleanText(text);
    if (!t) { done(); return; }
    if (navigator.onLine === false) { A.toast("ต่ออินเทอร์เน็ตเพื่อฟังเสียง"); onState?.("ออฟไลน์ (ต้องใช้เสียงจากเซิร์ฟเวอร์)"); done(); return; }
    const a = new Audio((A.API || "") + "/api/tts?t=" + encodeURIComponent(t)); cur = a;
    a.defaultPlaybackRate = a.playbackRate = slow ? 0.65 : 0.9;
    a.preservesPitch = true;
    onState?.("กำลังโหลดเสียงจากเซิร์ฟเวอร์…");
    a.onplaying = () => onState?.("เริ่มพูดแล้ว ✅ (เสียงจากเซิร์ฟเวอร์)");
    a.onended = () => { if (cur === a) cur = null; setTimeout(done, 150); };
    a.onerror = () => { if (cur !== a) return; cur = null; A.ttsLog.push("server-error"); onState?.("โหลดเสียงไม่ได้"); done(); };
    a.play().catch(e => { if (cur !== a) return; A.ttsLog.push("play:" + (e && e.name)); onState?.("เล่นเสียงไม่ได้: " + ((e && e.name) || "")); done(); });
  }

  // onDone: เรียกเมื่อพูดจบ (หรือพูดไม่ได้/ค้าง) — ใช้ล็อกปุ่มไมค์ระหว่างเครื่องพูด
  A.speak = (text, slow, onState, onDone) => {
    let fin = false; const id = ++speakId;
    const done = () => { if (fin || id !== speakId) return; fin = true; onDone?.(); };
    const server = useServer();
    if (onDone) setTimeout(done, (server ? 6000 : 2500) + text.length * 90 * (slow ? 1.7 : 1)); // กันค้าง ถ้าเครื่องไม่แจ้งว่าพูดจบ
    if (server) { try { tts && tts.cancel(); } catch {} speakServer(text, slow, onState, done); return; }
    stopAudio();
    let started = false;
    const make = () => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-US"; if (voice) { u.voice = voice; u.lang = voice.lang.replace("_", "-"); }
      u.rate = slow ? 0.55 : 0.85; u.volume = 1;
      u.onstart = () => { started = true; onState?.("เริ่มพูดแล้ว ✅"); };
      u.onerror = e => {
        onState?.("ผิดพลาด: " + (e.error || "unknown")); A.ttsLog.push(e.error);
        if (e.error === "interrupted" || e.error === "canceled" || id !== speakId) return;
        // เครื่องไม่มีเสียง/เสียงยังไม่ได้ติดตั้ง → ใช้เสียงจากเซิร์ฟเวอร์
        if (!started && !isIOS && /synthesis-unavailable|language-unavailable|voice-unavailable|synthesis-failed|audio-hardware/.test(e.error || "")) {
          toServer("ระบบอ่านในเครื่องใช้ไม่ได้ (" + e.error + ")"); speakServer(text, slow, onState, done); return;
        }
        setTimeout(done, 200);
      };
      u.onend = () => setTimeout(done, 150);
      A.lastUtter = u; // กัน Safari เก็บกวาดทิ้งก่อนพูดจบ
      return u;
    };
    const busy = tts.speaking || tts.pending;
    if (busy) tts.cancel();
    if (tts.paused) tts.resume();
    // Chrome บน Android ทิ้งคำที่สั่งพูดทันทีหลัง cancel() → เว้นจังหวะสั้น ๆ
    if (busy && isAndroid) setTimeout(() => { if (id === speakId) tts.speak(make()); }, 80); else tts.speak(make());
    // ถ้า 1.5 วิแล้วยังไม่เริ่มพูด ลองใหม่อีกครั้ง · ยังไม่ได้อีก (ไม่ใช่ iPhone) สลับไปเสียงจากเซิร์ฟเวอร์
    setTimeout(() => {
      if (started || id !== speakId) return;
      tts.cancel(); tts.speak(make());
      setTimeout(() => {
        if (started || id !== speakId) return;
        if (isIOS) { onState?.("ไม่มีเสียงออก (ระบบไม่เริ่มพูด)"); return; }
        tts.cancel(); toServer("สั่งพูดแล้วเครื่องไม่เริ่มพูด"); speakServer(text, slow, onState, done);
      }, 1500);
    }, 1500);
  };
  A.hush = () => { try { tts && tts.cancel(); } catch {} stopAudio(); };

  // ---------- จับเสียงพูด ----------
  A.SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // อัดเสียงเองได้ (ทุกเครื่องใช้ทางนี้: ถอดคำในเครื่อง หรือส่งเซิร์ฟเวอร์) · ไม่ได้ค่อยใช้ระบบจับเสียงของเบราว์เซอร์
  A.canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && (window.AudioContext || window.webkitAudioContext));
  A.canListen = A.canRec || !!A.SR;
  const NUM = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const norm = s => s.toLowerCase().replace(/[’']/g, "").replace(/\b(\d+)\b/g, (m, d) => NUM[+d] ?? d)
    .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  function lev(a, b) {
    const m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    let prev = Array.from({ length: n + 1 }, (_, j) => j);
    for (let i = 1; i <= m; i++) {
      const cur = [i];
      for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  const ratio = (a, b) => (!a || !b) ? 0 : 1 - lev(a, b) / Math.max(a.length, b.length);
  // คำพ้องเสียงที่ระบบจับเสียงมักพิมพ์ออกมาเป็นอีกคำ
  const HOMO = {};
  ["eye i aye", "two to too", "four for fore", "eight ate", "one won", "sun son", "see sea", "bear bare", "pear pair",
   "flower flour", "write right rite", "hair hare", "no know", "nose knows", "red read", "blue blew", "tea t tee",
   "ear year here", "be bee b", "you u", "are r", "why y", "sea c", "night knight", "meet meat", "week weak",
   "cat kat", "dog dogg", "egg eg", "pig big", "bed bad", "ten tan", "six sex sicks", "rain reign", "mail male", "sail sale"]
    .forEach(g => { const w = g.split(" "); w.forEach(x => { HOMO[x] = w[0]; }); });
  // รหัสเสียงอย่างง่าย: เทียบ "เสียง" แทนตัวสะกด
  const phon = w => w.replace(/ph/g, "f").replace(/ck|q|c(?![eiy])/g, "k").replace(/c(?=[eiy])/g, "s").replace(/x/g, "ks")
    .replace(/z/g, "s").replace(/wh/g, "w").replace(/kn/g, "n").replace(/wr/g, "r").replace(/gh/g, "").replace(/th/g, "t")
    .replace(/(ee|ea|ie|ey)/g, "i").replace(/(oo|ou|ew|ue)/g, "u").replace(/y$/, "i").replace(/e$/, "").replace(/(.)\1+/g, "$1");
  const canon = s => norm(s).split(" ").filter(Boolean).map(w => HOMO[w] || w);
  // ตัดท้ายคำ (cats/cat, jumped/jump, playing/play) ให้นับว่าเป็นคำเดียวกัน
  const stem = w => w.length > 3 ? w.replace(/(ing|ed|es|s)$/, "") : w;
  const wordSim = (a, b) => {
    if (a === b || stem(a) === stem(b)) return 1;
    // ตรวจแบบผ่อนปรน: ใกล้เคียงก็พอ ไม่หักคะแนนเมื่อเสียงต้นคำต่าง
    return Math.max(ratio(a, b), ratio(phon(a), phon(b)) * 0.95);
  };
  A.similarity = (target, heard) => {
    const T = canon(target), Hd = canon(heard);
    if (!T.length || !Hd.length) return 0;
    const t = T.join(" "), h = Hd.join(" ");
    if (t === h || (` ${h} `).includes(` ${t} `)) return 1;
    if (T.length === 1) {
      // คำเดียว: เทียบกับทุกคำ และคำที่ติดกันสองคำ (เช่น "ice cream" → "icecream")
      let best = 0;
      Hd.forEach((w, i) => { best = Math.max(best, wordSim(T[0], w), i + 1 < Hd.length ? wordSim(T[0], w + Hd[i + 1]) : 0); });
      best = Math.max(best, wordSim(T[0], Hd.join("")));
      return best;
    }
    // ประโยค: เทียบทั้งประโยค + สัดส่วนคำที่พูดถูก
    const whole = Math.max(ratio(t, h), ratio(phon(t.replace(/ /g, "")), phon(h.replace(/ /g, ""))) * 0.95);
    const hit = T.reduce((a, w) => a + Math.max(...Hd.map(x => wordSim(w, x) >= 0.75 ? 1 : 0)), 0) / T.length;
    return Math.max(whole, hit);
  };
  A.SR_TIPS = {
    "not-allowed": "อนุญาตไมโครโฟนก่อนนะ (iPhone: ตั้งค่า > Safari > ไมโครโฟน > อนุญาต)",
    "service-not-allowed": "เปิดการป้อนตามคำบอกก่อนนะ (ตั้งค่า > ทั่วไป > แป้นพิมพ์ > เปิดใช้การป้อนตามคำบอก)",
    "no-speech": "ยังไม่ได้ยินเสียง พูดให้ดังขึ้น และใกล้ไมค์อีกนิดนะ",
    "audio-capture": "ไม่พบไมโครโฟน ตรวจว่าไม่มีแอปอื่นใช้ไมค์อยู่",
    "network": "การจับเสียงต้องใช้อินเทอร์เน็ต ตรวจการเชื่อมต่อแล้วลองใหม่"
  };
  // ฟังหนึ่งครั้ง: แสดงคำที่ได้ยินระหว่างพูด หยุดเองเมื่อได้ผลหรือครบเวลา
  // ฟังเสียงพูด 1 ครั้ง — คืนตัวควบคุมที่มี stop()/abort()
  // iPhone: ต้องหยุดเสียงอ่าน/เสียงเอฟเฟกต์ให้เงียบก่อนเริ่ม ไม่งั้นไมค์จะไม่ได้ยินอะไรเลย (มักเกิดหลังมินิเกมที่มีเสียงเยอะ)
  // ---------- อัดเสียงในเครื่อง แล้วถอดคำในเครื่อง (สำรอง: ส่ง /api/stt) ----------
  // Safari บน iPhone จับเสียงได้แค่ครั้งแรกต่อการเปิดหน้า ครั้งต่อไปได้แต่ความเงียบ จึงอัดเสียงเองทุกเครื่อง
  A.SR_TIPS.server = "ระบบตรวจเสียงขัดข้อง ลองใหม่อีกครั้ง";
  let micAC = null;
  // รวมเสียงที่อัดแล้วลดเป็น 16kHz (รูปแบบที่ Whisper ใช้)
  const to16k = (chunks, rate) => {
    const n = chunks.reduce((a, c) => a + c.length, 0), all = new Float32Array(n);
    let o = 0; chunks.forEach(c => { all.set(c, o); o += c.length; });
    const step = rate / 16000, m = Math.floor(n / step), out = new Float32Array(m);
    for (let k = 0; k < m; k++) {
      const a = Math.floor(k * step), b = Math.max(a + 1, Math.floor((k + 1) * step));
      let s = 0; for (let j = a; j < b && j < n; j++) s += all[j];
      out[k] = Math.max(-1, Math.min(1, s / (b - a)));
    }
    return out;
  };
  // WAV 16-bit เป็น base64 (แปลงที่เครื่อง เพื่อให้เซิร์ฟเวอร์ใช้ CPU น้อยที่สุด)
  const wavB64 = pcm => {
    const m = pcm.length, buf = new ArrayBuffer(44 + m * 2), v = new DataView(buf);
    const str = (p, t) => [...t].forEach((ch, k) => v.setUint8(p + k, ch.charCodeAt(0)));
    str(0, "RIFF"); v.setUint32(4, 36 + m * 2, true); str(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true);
    v.setUint16(22, 1, true); v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    str(36, "data"); v.setUint32(40, m * 2, true);
    for (let k = 0; k < m; k++) v.setInt16(44 + k * 2, pcm[k] * 32767, true);
    const u8 = new Uint8Array(buf); let bin = "";
    for (let i = 0; i < u8.length; i += 0x8000) bin += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
    return btoa(bin);
  };

  // ---------- ถอดคำในเครื่อง (Whisper base.en ผ่าน Transformers.js) ----------
  // โหลดครั้งแรกเมื่อเข้าด่านพูด (~80 MB) แล้วเก็บในแคชของเบราว์เซอร์ · ถ้าโหลดไม่ได้/ยังไม่เสร็จ/เครื่องช้า ส่งเซิร์ฟเวอร์แทน
  const ASR_LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2";
  const ASR_MODEL = "Xenova/whisper-base.en";
  const ASR = A.asr = { state: "idle", pct: 0, slow: false, pipe: null, err: "", onChange: null };
  // ชื่อตัวตรวจคำที่แสดงในด่านพูด (เซิร์ฟเวอร์ส่งชื่อโมเดลจริงกลับมาทุกครั้ง)
  A.stt = { local: "Whisper " + ASR_MODEL.split("whisper-").pop() + " (ในเครื่อง)", server: "Whisper large-v3-turbo (เซิร์ฟเวอร์)", last: "" };
  A.sttLabel = () => A.stt.last || (ASR.state === "ready" && !ASR.slow ? A.stt.local : A.stt.server);
  const asrEmit = () => { try { ASR.onChange && ASR.onChange(ASR); } catch {} };
  A.asrPrepare = () => {
    // iPhone/iPad: ไม่โหลดโมเดลในเครื่อง (หน่วยความจำไม่พอ Safari ปิดหน้าแล้วเกมเริ่มใหม่) ถอดคำที่เซิร์ฟเวอร์ทุกครั้ง
    if (isIOS) { ASR.state = "off"; return; }
    if (ASR.state !== "idle") return;
    ASR.state = "loading"; asrEmit();
    (A.asrLoader ? A.asrLoader() : import(ASR_LIB).then(m => {
      m.env.allowLocalModels = false;
      return m.pipeline("automatic-speech-recognition", ASR_MODEL, {
        dtype: "q8", device: "wasm",
        progress_callback: d => { if (d.status === "progress_total" && d.total > 1e6) { const p = Math.floor(d.progress); if (p !== ASR.pct) { ASR.pct = p; asrEmit(); } } }
      });
    })).then(pipe => { ASR.pipe = pipe; ASR.state = "ready"; ASR.pct = 100; asrEmit(); })
      .catch(e => { ASR.state = "failed"; ASR.err = String((e && e.message) || e).slice(0, 60); asrEmit(); });
  };
  const localText = async pcm => {
    const t = Date.now();
    const out = await Promise.race([ASR.pipe(pcm), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), 12000))]);
    if (Date.now() - t > 5000) ASR.slow = true; // เครื่องช้าเกินไป ครั้งต่อไปส่งเซิร์ฟเวอร์
    // ตัดป้ายที่ Whisper ใส่เอง เช่น [BLANK_AUDIO] (music)
    return String((out && out.text) || "").replace(/\[[^\]]*\]|\([^)]*\)/g, " ").replace(/\s+/g, " ").trim();
  };

  const listenRec = (onResult, onEnd, { onInterim, onReady, maxMs = 6000 } = {}) => {
    let cancelled = false, ended = false, stopped = false, stream = null, src = null, node = null, timer = 0;
    const chunks = [], t0 = Date.now(), log = A.srLog = ["rec"];
    const L = ev => log.push(`${ev}@${((Date.now() - t0) / 1000).toFixed(1)}`);
    const cleanup = () => {
      try { node && node.disconnect(); src && src.disconnect(); } catch {}
      if (node) node.onaudioprocess = null;
      if (stream) stream.getTracks().forEach(t => t.stop());
      stream = null;
    };
    const end = (done, err) => {
      if (ended) return; ended = true; clearTimeout(timer); A.recording = false; cleanup(); L("end" + (err ? ":" + err : ""));
      if (!done && !cancelled) A.toast(A.SR_TIPS[err] || "จับเสียงไม่สำเร็จ ลองใหม่อีกครั้ง");
      onEnd(done, cancelled ? "aborted" : err);
    };
    let speech = false, quiet = 0, floor = 0, floorN = 0, rate = 48000, ready = false;
    const send = () => {
      if (stopped) return; stopped = true; clearTimeout(timer);
      const wasCancelled = cancelled; cleanup();
      if (wasCancelled) return end(false, "aborted");
      if (!speech) return end(false, "no-speech");
      onInterim && onInterim("…กำลังตรวจเสียง");
      const pcm = to16k(chunks, rate);
      const got = (text, by) => {
        if (cancelled) return end(false, "aborted");
        A.stt.last = by;
        L("text:" + (text || "-"));
        if (!text) return end(false, "no-speech");
        onResult([text]); end(true, "");
      };
      const server = () => {
        L("send");
        fetch((A.API || "") + "/api/stt", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ audio: wavB64(pcm) }) })
          .then(r => r.text().then(t => {
            let j = null; try { j = JSON.parse(t); } catch {}
            if (cancelled) return end(false, "aborted");
            if (!r.ok || !j) { L(`http${r.status}:${(j && j.error) || t.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 60)}`); return end(false, "server"); }
            if (j.model) A.stt.server = `Whisper ${String(j.model).replace(/^whisper-/, "")} (เซิร์ฟเวอร์)`;
            got(j.text || "", A.stt.server);
          }))
          .catch(e => { L("fetch:" + (e && e.message || e)); end(false, "network"); });
      };
      if (ASR.state === "ready" && !ASR.slow) {
        L("local");
        localText(pcm).then(t => got(t, A.stt.local)).catch(e => { L("localErr:" + String((e && e.message) || e).slice(0, 40)); server(); });
      } else { L("asr:" + ASR.state + (ASR.slow ? "-slow" : "")); server(); }
    };
    A.recording = true; A.hush(); A.stopSfx();
    try {
      micAC ||= new (window.AudioContext || window.webkitAudioContext)();
      micAC.resume(); // ต้องเรียกในจังหวะที่แตะ
    } catch { setTimeout(() => end(false, "audio-capture"), 0); return { stop() {}, abort() { cancelled = true; } }; }
    rate = micAC.sampleRate;
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }).then(s => {
      if (cancelled) { s.getTracks().forEach(t => t.stop()); return end(false, "aborted"); }
      stream = s; L("mic");
      src = micAC.createMediaStreamSource(s);
      node = micAC.createScriptProcessor(4096, 1, 1);
      const dur = 4096 / rate * 1000;
      node.onaudioprocess = e => {
        if (stopped) return;
        // ไมค์รับเสียงได้จริงแล้ว: บอกผู้เล่นให้เริ่มพูด และเริ่มนับเวลาสูงสุดจากตอนนี้
        if (!ready) { ready = true; L("ready"); clearTimeout(timer); timer = setTimeout(send, maxMs); onReady && onReady(); }
        const d = e.inputBuffer.getChannelData(0);
        chunks.push(new Float32Array(d)); // เก็บทุกช่วง รวมช่วงวัดเสียงรบกวน เผื่อเด็กพูดทันที
        let sum = 0; for (let k = 0; k < d.length; k++) sum += d[k] * d[k];
        const rms = Math.sqrt(sum / d.length);
        // ช่วงแรก ~0.25 วิ วัดเสียงรบกวนพื้นหลัง · ถ้าดังระดับคนพูดถือว่าเริ่มพูดแล้ว ไม่นับเป็นเสียงรบกวน · จำกัดเพดานเสียงรบกวน
        if (floorN < 3 && !speech) {
          if (rms > 0.04) { speech = true; L("speech+early"); onInterim && onInterim("🎙️ …"); }
          else { floor = Math.min(0.02, (floor * floorN + rms) / ++floorN); return; }
        }
        const loud = rms > Math.max(0.015, floor * 2.5);
        if (loud) { if (!speech) { speech = true; L("speech+"); onInterim && onInterim("🎙️ …"); } quiet = 0; }
        else if (speech && (quiet += dur) >= 900) { L("speech-"); send(); } // เงียบ 0.9 วิหลังพูด = พูดจบ
      };
      src.connect(node); node.connect(micAC.destination);
    }).catch(e => end(false, e && e.name === "NotAllowedError" ? "not-allowed" : "audio-capture"));
    timer = setTimeout(send, maxMs + 5000); // กันค้าง: ไมค์ไม่เปิดเลย (นับใหม่เมื่อไมค์พร้อม)
    return {
      stop: () => send(),
      abort: () => { cancelled = true; if (!stopped) send(); }
    };
  };

  let sharedRec = null;
  A.listenOnce = (onResult, onEnd, opts = {}) => {
    if (A.canRec) return listenRec(onResult, onEnd, opts);
    return listenNative(onResult, onEnd, opts);
  };
  const listenNative = (onResult, onEnd, { onInterim, onReady, maxMs = 6000 } = {}) => {
    let done = false, ended = false, last = "", errCode = "", r = null, timer = 0, cancelled = false;
    const t0 = Date.now(), log = A.srLog = [`tts:${tts ? (tts.speaking ? "speaking" : tts.pending ? "pending" : "idle") : "-"}`];
    const L = ev => log.push(`${ev}@${((Date.now() - t0) / 1000).toFixed(1)}`);
    const finish = alts => { if (done) return; done = true; onResult(alts.filter(Boolean)); };
    const end = () => {
      if (ended) return; ended = true; A.recording = false; clearTimeout(timer);
      if (!done && last) finish([last]); // Safari บางครั้งไม่ส่งผลสุดท้าย ใช้คำล่าสุดที่ได้ยินแทน
      if (!done && !cancelled) {
        if (errCode && errCode !== "aborted") A.toast(A.SR_TIPS[errCode] || "จับเสียงไม่สำเร็จ ลองใหม่อีกครั้ง");
        else if (!errCode) A.toast(A.SR_TIPS["no-speech"]);
      }
      onEnd(done, errCode);
    };
    const start = () => {
      if (cancelled) return end();
      // iPhone: สร้างตัวจับเสียงใหม่ทุกครั้งแล้วครั้งที่ 2 เป็นต้นไปมักไม่ได้ยินอะไร → ใช้ตัวเดียวตลอดทั้งหน้า
      // (ถ้าตัวเดิมยังไม่ปิดสนิท ค่อยสร้างใหม่แทน เพื่อไม่ให้เหตุการณ์ของรอบก่อนมาปนรอบนี้)
      L(sharedRec ? (sharedRec.busy ? "reuse-busy" : "reuse") : "new");
      if (sharedRec && sharedRec.busy) { const old = sharedRec; old.onresult = old.onerror = old.onend = old.onstart = null; try { old.abort(); } catch {} sharedRec = null; }
      r = sharedRec ||= new A.SR();
      r.lang = "en-US"; r.interimResults = true; r.maxAlternatives = 5; r.continuous = false;
      r.busy = true;
      r.onstart = () => { L("start"); onReady && onReady(); };
      ["audiostart", "soundstart", "speechstart", "speechend", "soundend", "audioend", "nomatch"].forEach(k => r["on" + k] = () => L(k.replace("start", "+").replace("end", "-")));
      r.onresult = e => {
        const res = e.results[e.results.length - 1];
        const alts = Array.from(res).map(a => a.transcript.trim());
        last = Array.from(e.results).map(x => x[0].transcript).join(" ").trim() || last;
        if (!last || log[log.length - 1].indexOf("res") !== 0) L("res");
        onInterim && onInterim(last);
        if (res.isFinal) { finish(alts.concat(last)); try { r.stop(); } catch {} }
      };
      r.onerror = e => { errCode = e.error; L("err:" + e.error); };
      r.onend = () => { r.busy = false; L("end"); end(); };
      clearTimeout(timer);
      timer = setTimeout(() => {
        try { r.stop(); } catch {}
        // กันค้าง "กำลังฟัง": ถ้าเครื่องไม่ส่ง onend กลับมา ให้จบเอง
        timer = setTimeout(() => { try { r.abort(); } catch {} end(); }, 1500);
      }, maxMs);
      try { r.start(); } catch (e) { r.busy = false; sharedRec = null; errCode = "start"; end(); }
    };
    // เงียบก่อนเปิดไมค์ แล้วเริ่มฟังทันทีในจังหวะที่แตะ (iPhone ไม่ยอมเปิดไมค์ถ้าเริ่มช้ากว่าการแตะ)
    A.recording = true; A.hush(); A.stopSfx();
    start();
    return {
      stop: () => {
        if (!r) { cancelled = true; return; }
        try { r.stop(); } catch {}
        clearTimeout(timer); timer = setTimeout(() => { try { r.abort(); } catch {} end(); }, 1500); // กันค้าง
      },
      abort: () => { cancelled = true; if (r) { try { r.abort(); } catch {} } }
    };
  };

  // ---------- มาสคอต ----------
  A.MASCOT = "🦉";
  A.mascotName = "น้องฮูก";
  const CHEERS = ["เก่งมาก!", "ยอดเยี่ยม!", "ถูกต้อง!", "สุดยอด!", "Great!", "Good job!", "Excellent!"];
  const OOPS = ["ไม่เป็นไรนะ", "ลองใหม่!", "เกือบแล้ว!", "สู้ ๆ!", "Try again!"];
  A.mascotHTML = (msg = "") => `<div class="mascot-wrap" id="mascot"><div class="mascot">${A.MASCOT}</div><div class="bubble" id="bubble"${msg ? "" : " hidden"}>${A.esc(msg)}</div></div>`;
  A.react = (ok, msg) => {
    const m = A.byId("mascot"); if (!m) return;
    const face = m.querySelector(".mascot"), b = A.byId("bubble");
    face.classList.remove("cheer", "shake"); void face.offsetWidth;
    face.classList.add(ok ? "cheer" : "shake");
    b.hidden = false; b.textContent = msg || A.pick(ok ? CHEERS : OOPS, 1)[0];
    clearTimeout(A.react._t); A.react._t = setTimeout(() => { if (b.isConnected) b.hidden = true; }, 2600);
  };
  A.floatText = (text, el, cls = "") => {
    const r = (el || A.$app).getBoundingClientRect();
    const f = document.createElement("div");
    f.className = "float-xp " + cls; f.textContent = text;
    f.style.left = (r.left + r.width / 2) + "px"; f.style.top = (r.top + window.scrollY) + "px";
    document.body.appendChild(f); setTimeout(() => f.remove(), 1000);
  };

  // ---------- พลุ ----------
  A.confetti = () => {
    const c = document.createElement("canvas");
    c.className = "confetti"; c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const g = c.getContext("2d"), cols = ["#ff6b6b", "#ffd93d", "#6bcB77", "#4d96ff", "#c77dff", "#ff9f45"];
    const ps = Array.from({ length: 90 }, () => ({
      x: c.width / 2 + (Math.random() - .5) * 80, y: c.height * .35, vx: (Math.random() - .5) * 12, vy: -Math.random() * 12 - 4,
      r: Math.random() * 6 + 4, col: cols[Math.random() * cols.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .3
    }));
    let t0 = performance.now();
    const step = t => {
      g.clearRect(0, 0, c.width, c.height);
      ps.forEach(p => { p.vy += .35; p.x += p.vx; p.y += p.vy; p.a += p.va; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.col; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      if (t - t0 < 2200) requestAnimationFrame(step); else c.remove();
    };
    requestAnimationFrame(step);
  };

  // ---------- ส่วนหัว ----------
  A.header = title => {
    A.byId("title").textContent = title;
    document.body.toggleAttribute("data-adventure-stage", /^ด่าน\s+\d+/.test(title) || title.includes("โบนัส:"));
    const p = A.me(), chip = A.byId("player");
    if (!p) { chip.innerHTML = ""; return; }
    const lv = A.lvInfo(p.xp);
    chip.innerHTML = `<span class="av">${p.avatar}</span><span class="lv">Lv.${lv.lv}</span>`;
  };

  // โครงหน้าจอเกม: แถบความคืบหน้า + มาสคอต
  A.shell = (inner, { i = 0, n = 1, info = "" } = {}) => `
    ${A.stageBar ? A.stageBar() : ""}
    <div class="hud">
      <div class="progress"><div style="width:${(i / n) * 100}%"></div></div>
      <div class="hud-info">${info}</div>
    </div>
    ${inner}
    ${A.mascotHTML()}
  `;

  // service worker (เฉพาะ https)
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }
})();
