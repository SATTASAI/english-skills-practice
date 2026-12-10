// หน้าจอ: ผู้เล่น, หน้าแรก, แผนที่ด่าน, ฝึกทักษะ, มินิเกม, เหรียญตรา, สรุปผล
(() => {
  "use strict";
  const A = window.App, G = A.games, { esc } = A;

  // ด่านในแต่ละโลก (ง่าย/กลาง/ยาก) วนครบทุกทักษะและมินิเกม
  A.STAGES = [
    { g: "listen", m: "word", icon: "🎧", name: "ฟังคำศัพท์" },
    { g: "spell", icon: "✍️", name: "สะกดคำ" },
    { g: "speak", m: "word", icon: "🗣️", name: "พูดคำศัพท์" },
    { g: "memory", icon: "🧠", name: "จับคู่บัตร" },
    { g: "listen", m: "sentence", icon: "👂", name: "ฟังประโยค" },
    { g: "order", icon: "🧩", name: "เรียงประโยค" },
    { g: "read", icon: "📖", name: "อ่านเรื่อง" },
    { g: "balloon", icon: "🎈", name: "เป่าลูกโป่ง" },
    { g: "speak", m: "sentence", icon: "💬", name: "พูดประโยค" },
    { g: "quiz", icon: "⚡", name: "ตอบไว" },
    { g: "falling", icon: "🌧️", name: "คำหล่นจากฟ้า" },
    { g: "wordsearch", icon: "🔍", name: "หาคำศัพท์", boss: true }
  ];
  const SKILL_ACTS = [
    { g: "listen", m: "word", icon: "🎧", name: "ฟังคำศัพท์", desc: "ฟังแล้วแตะภาพ", cls: "listen" },
    { g: "listen", m: "sentence", icon: "👂", name: "ฟังประโยค", desc: "ฟังแล้วเลือกประโยค", cls: "listen", sent: true },
    { g: "speak", m: "word", icon: "🗣️", name: "พูดคำศัพท์", desc: "พูดตามแล้วรับดาว", cls: "speak" },
    { g: "speak", m: "sentence", icon: "💬", name: "พูดประโยค", desc: "อ่านประโยคออกเสียง", cls: "speak", sent: true },
    { g: "read", icon: "📖", name: "อ่านเรื่อง", desc: "อ่านแล้วตอบคำถาม", cls: "read" },
    { g: "spell", icon: "✍️", name: "สะกดคำ", desc: "เรียง/พิมพ์ตัวอักษร", cls: "write" },
    { g: "order", icon: "🧩", name: "เรียงประโยค", desc: "แตะคำเรียงประโยค", cls: "write", sent: true }
  ];
  const GAME_ACTS = [
    { g: "memory", icon: "🧠", name: "จับคู่บัตร", desc: "จำตำแหน่ง จับคู่ภาพกับคำ", cls: "c1" },
    { g: "balloon", icon: "🎈", name: "เป่าลูกโป่ง", desc: "ฟังแล้วแตะลูกโป่งให้ถูก", cls: "c2" },
    { g: "falling", icon: "🌧️", name: "คำหล่นจากฟ้า", desc: "พิมพ์ให้ทันก่อนตกถึงพื้น", cls: "c3" },
    { g: "quiz", icon: "⚡", name: "ตอบไวจับเวลา", desc: "60 วินาที ตอบให้ได้มากที่สุด", cls: "c4" },
    { g: "wordsearch", icon: "🔍", name: "หาคำศัพท์", desc: "ค้นหาคำที่ซ่อนในตาราง", cls: "c5" }
  ];
  const NAMES = Object.fromEntries([...SKILL_ACTS, ...GAME_ACTS].map(a => [a.g + (a.m || ""), a]));

  let pref = { diff: "easy", topic: "" }; // ตัวเลือกล่าสุดในหน้าฝึก

  // ---------- สร้างบริบทให้เกม ----------
  function makeCtx({ diff, topic, passage }) {
    const L = A.L(), n = A.DIFFS[diff].n;
    const t = L.topics.find(x => x.id === topic);
    let sentences = L.sentences.filter(s => s.d === n);
    if (sentences.length < 6) sentences = L.sentences.filter(s => Math.abs(s.d - n) <= 1);
    return { diff, words: t ? t.words : L.words, allWords: L.words, sentences, allSentences: L.sentences, passage, topicName: t ? t.name : "ทุกหมวด" };
  }
  function launch(act, opts, after) {
    const ctx = makeCtx(opts);
    ctx.done = (score, total) => result({ act, score, total, opts, ...after });
    A.hush();
    A.header(`${act.icon} ${act.name}`);
    G[act.g](ctx, act.m);
  }

  // ---------- ผู้เล่น ----------
  function profiles() {
    A.header("เลือกผู้เล่น");
    const ps = A.db.profiles;
    A.render(`
      <div class="hero center pop-in">
        <div class="mascot big bob">${A.MASCOT}</div>
        <h2>สวัสดี! ฉันชื่อ${A.mascotName}</h2>
        <p class="muted">${ps.length ? "ใครจะเล่นวันนี้?" : "มาสร้างตัวละครของเรากันเถอะ"}</p>
      </div>
      <div class="profile-list">
        ${ps.map(p => `<div class="profile-card pop-in" data-id="${p.id}">
          <span class="av big">${p.avatar}</span>
          <span class="pname">${esc(p.name)}<small>Lv.${A.lvInfo(p.xp).lv} · ${A.levels[p.level].name}</small></span>
          <button class="del" data-del="${p.id}" aria-label="ลบ">✕</button></div>`).join("")}
        <button class="profile-card add pop-in" id="add">➕ ผู้เล่นใหม่</button>
      </div>`);
    A.$app.querySelectorAll(".profile-card[data-id]").forEach(c => c.onclick = e => {
      if (e.target.dataset.del) return;
      A.db.current = c.dataset.id; A.save(); home();
    });
    A.$app.querySelectorAll("[data-del]").forEach(b => b.onclick = () => {
      const p = ps.find(x => x.id === b.dataset.del);
      if (confirm(`ลบผู้เล่น "${p.name}" และคะแนนทั้งหมด?`)) {
        A.db.profiles = ps.filter(x => x !== p); if (A.db.current === p.id) A.db.current = null; A.save(); profiles();
      }
    });
    A.byId("add").onclick = createProfile;
    if (!ps.length) createProfile();
  }

  function createProfile() {
    A.header("สร้างผู้เล่น");
    let av = A.AVATARS[0], lv = "p13";
    A.render(`
      <div class="card pop-in">
        <h2>ชื่อของฉัน</h2>
        <input class="type-input left" id="name" maxlength="20" placeholder="พิมพ์ชื่อเล่น">
        <h2>เลือกตัวละคร</h2>
        <div class="avatar-grid">${A.AVATARS.map((a, k) => `<button class="avatar ${k ? "" : "sel"}" data-a="${a}">${a}</button>`).join("")}</div>
        <h2>ระดับชั้น</h2>
        <div class="seg" id="lvseg">${Object.values(A.levels).map(L => `<button data-lv="${L.key}" class="${L.key === lv ? "on" : ""}">${L.name}</button>`).join("")}</div>
      </div>
      <div class="actions"><button class="btn big" id="go">เริ่มผจญภัย 🚀</button></div>
      ${A.db.profiles.length ? `<div class="actions"><button class="btn alt" id="back">⬅ กลับ</button></div>` : ""}`);
    A.$app.querySelectorAll(".avatar").forEach(b => b.onclick = () => {
      av = b.dataset.a; A.$app.querySelectorAll(".avatar").forEach(x => x.classList.toggle("sel", x === b)); A.sfx("pop");
    });
    A.$app.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => {
      lv = b.dataset.lv; A.$app.querySelectorAll("[data-lv]").forEach(x => x.classList.toggle("on", x === b));
    });
    A.byId("go").onclick = () => {
      const name = A.byId("name").value.trim();
      if (!name) { A.toast("พิมพ์ชื่อก่อนนะ"); A.byId("name").focus(); return; }
      A.newProfile(name, av).level = lv; A.save(); A.sfx("win"); home();
    };
    const back = A.byId("back"); if (back) back.onclick = profiles;
  }

  // ---------- หน้าแรก ----------
  function home() {
    const p = A.me(); if (!p) return profiles();
    A.hush(); A.header("English 4 Skills");
    const lv = A.lvInfo(p.xp);
    const greet = A.pick([`สวัสดี ${p.name}! วันนี้ฝึกอะไรดี?`, "Hello! Let's learn English!", "เล่นวันละนิด เก่งขึ้นทุกวัน!", "ผจญภัยในแผนที่ต่อกันเลย!"], 1)[0];
    A.render(`
      <div class="hero-card pop-in">
        <div class="hero-row">
          <span class="av huge">${p.avatar}</span>
          <div class="grow">
            <div class="pname">${esc(p.name)}</div>
            <div class="muted small">เลเวล ${lv.lv} · ⭐ ${A.totalStars(p)} · 🏅 ${p.badges.length}</div>
            <div class="xpbar"><div style="width:${lv.cur / lv.need * 100}%"></div><span>${lv.cur}/${lv.need} XP</span></div>
          </div>
        </div>
        <div class="seg small" id="lvseg">${Object.values(A.levels).map(L => `<button data-lv="${L.key}" class="${L.key === p.level ? "on" : ""}">${L.name}</button>`).join("")}</div>
      </div>
      <div class="menu-grid">
        <button class="menu-tile t-map pop-in" id="mMap"><span class="ico">🗺️</span><b>ผจญภัย</b><small>เดินทางผ่านด่าน</small></button>
        <button class="menu-tile t-skill pop-in" id="mSkill"><span class="ico">🎯</span><b>ฝึก 4 ทักษะ</b><small>ฟัง พูด อ่าน เขียน</small></button>
        <button class="menu-tile t-game pop-in" id="mGame"><span class="ico">🎮</span><b>มินิเกม</b><small>5 เกมฝึกศัพท์</small></button>
        <button class="menu-tile t-badge pop-in" id="mBadge"><span class="ico">🏅</span><b>เหรียญตรา</b><small>${p.badges.length}/${A.BADGES.length} เหรียญ</small></button>
      </div>
      <div class="actions"><button class="btn alt small" id="switch">👥 เปลี่ยนผู้เล่น</button><button class="btn alt small" id="sndTest">🔈 ทดสอบเสียง</button></div>
      ${A.mascotHTML(greet)}`);
    A.$app.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => { p.level = b.dataset.lv; A.save(); home(); });
    A.byId("mMap").onclick = () => map(lastWorld(p));
    A.byId("mSkill").onclick = () => chooser("skills");
    A.byId("mGame").onclick = () => chooser("games");
    A.byId("mBadge").onclick = badges;
    A.byId("switch").onclick = profiles;
    A.byId("sndTest").onclick = soundTest;
  }

  // ---------- ทดสอบเสียง ----------
  function soundTest() {
    A.header("🔈 ทดสอบเสียง");
    const tts = window.speechSynthesis;
    const voices = tts ? tts.getVoices().filter(v => /^en/i.test(v.lang)).length : 0;
    A.render(`
      <div class="card pop-in">
        <p>กดปุ่มด้านล่าง ควรได้ยิน <b>เสียงติ๊ง</b> แล้วตามด้วยเสียงพูด <b>"Hello! Can you hear me?"</b></p>
        <div class="actions"><button class="btn big" id="run">▶ ทดสอบ</button></div>
        <div class="stats one">
          <div><span>เสียงติ๊ง</span><b id="sBeep">-</b></div>
          <div><span>เสียงอ่าน</span><b id="sTts">-</b></div>
          <div><span>เสียงภาษาอังกฤษในเครื่อง</span><b>${tts ? voices + " เสียง" : "ไม่รองรับ"}</b></div>
        </div>
        <p class="muted small">ถ้าไม่ได้ยินทั้งสองเสียง: กดปุ่มเพิ่มเสียงข้างเครื่องระหว่างทดสอบ, ปิดโหมดเงียบ, และตรวจว่าไม่ได้ต่อหูฟังบลูทูธค้างไว้</p>
      </div>
      <div class="actions"><button class="btn alt" id="back">⬅ กลับ</button></div>`);
    A.byId("run").onclick = () => {
      const b = A.byId("sBeep"), t = A.byId("sTts");
      b.textContent = "กำลังเล่น…"; t.textContent = "รอ…";
      try {
        const a = new Audio(); A.sfx("win");
        b.textContent = "สั่งเล่นแล้ว (ได้ยินไหม?)";
      } catch (e) { b.textContent = "ผิดพลาด"; }
      setTimeout(() => A.speak("Hello! Can you hear me?", false, msg => { const el = A.byId("sTts"); if (el) el.textContent = msg; }), 600);
    };
    A.byId("back").onclick = home;
  }

  // ---------- แผนที่ด่าน ----------
  const sKey = (diff, i) => `${A.me().level}:${diff}:${i}`;
  const worldOpen = diff => diff === "easy" || (A.me().stages[sKey(diff === "medium" ? "easy" : "medium", A.STAGES.length - 1)] || 0) >= 1;
  const stageOpen = (diff, i) => worldOpen(diff) && (i === 0 || (A.me().stages[sKey(diff, i - 1)] || 0) >= 1);
  const lastWorld = () => worldOpen("hard") ? "hard" : worldOpen("medium") ? "medium" : "easy";
  const stageTopic = (diff, i) => { const T = A.L().topics; return T[(i + A.DIFFS[diff].n * 3) % T.length]; };
  const stagePassage = diff => { const ps = A.L().passages, n = A.DIFFS[diff].n; return ps.filter(x => x.d === n)[0] || ps[0]; };

  function map(diff) {
    const p = A.me();
    A.header("🗺️ แผนที่ผจญภัย");
    const n = A.STAGES.length, gap = 92, H = n * gap + 60;
    const pts = A.STAGES.map((_, i) => ({ x: 50 + Math.sin(i * 1.15) * 30, y: H - 50 - i * gap }));
    const path = pts.map((q, i) => `${i ? "L" : "M"}${q.x} ${q.y}`).join(" ");
    const cur = A.STAGES.findIndex((_, i) => stageOpen(diff, i) && !(p.stages[sKey(diff, i)] >= 1));
    A.render(`
      <div class="seg worlds">
        ${Object.entries(A.DIFFS).map(([k, d]) => `<button data-w="${k}" class="${k === diff ? "on" : ""} ${worldOpen(k) ? "" : "locked"}">${worldOpen(k) ? d.icon : "🔒"} โลก${d.name}</button>`).join("")}
      </div>
      <div class="map w-${diff}" style="height:${H}px">
        <svg viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path d="${path}" /></svg>
        <div class="map-deco" style="top:${H - 30}px">🏁 เริ่ม</div>
        <div class="map-deco" style="top:10px">🏰</div>
        ${A.STAGES.map((s, i) => {
          const open = stageOpen(diff, i), st = p.stages[sKey(diff, i)] || 0;
          return `<button class="node ${open ? "" : "locked"} ${i === cur ? "current" : ""} ${s.boss ? "boss" : ""}" data-i="${i}" style="left:${pts[i].x}%;top:${pts[i].y}px">
            <span class="nico">${open ? s.icon : "🔒"}</span>
            <span class="nnum">${i + 1}</span>
            <span class="nstars">${open ? "⭐".repeat(st) + "☆".repeat(3 - st) : ""}</span>
            ${i === cur ? `<span class="me-pin">${p.avatar}</span>` : ""}
          </button>`;
        }).join("")}
      </div>`);
    A.$app.querySelectorAll("[data-w]").forEach(b => b.onclick = () => {
      if (!worldOpen(b.dataset.w)) { A.toast("ผ่านด่านสุดท้ายของโลกก่อนหน้าก่อนนะ"); return; }
      map(b.dataset.w);
    });
    A.$app.querySelectorAll(".node").forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (!stageOpen(diff, i)) { A.toast("ผ่านด่านก่อนหน้าก่อน (อย่างน้อย 1 ดาว)"); A.sfx("bad"); return; }
      stageIntro(diff, i);
    });
    const c = A.$app.querySelector(".node.current") || A.$app.querySelector(".node");
    if (c) setTimeout(() => c.scrollIntoView({ block: "center", behavior: "smooth" }), 50);
  }

  function stageIntro(diff, i) {
    const s = A.STAGES[i], t = stageTopic(diff, i), st = A.me().stages[sKey(diff, i)] || 0;
    const sent = ["sentence", "order"].includes(s.m || s.g) || s.g === "order";
    const topicTxt = s.g === "read" ? `เรื่อง: ${stagePassage(diff).title}` : sent ? "หมวด: ประโยค" : `หมวด: ${t.name}`;
    A.header(`ด่าน ${i + 1}`);
    A.render(`
      <div class="card center pop-in stage-intro">
        <div class="muted">โลก${A.DIFFS[diff].name} · ด่าน ${i + 1}${s.boss ? " · 👑 ด่านบอส" : ""}</div>
        <div class="big-pic bob">${s.g === "read" ? A.img(stagePassage(diff)) : sent ? A.img(A.L().sentences[i % A.L().sentences.length]) : A.img(t.cover)}</div>
        <h2>${s.icon} ${s.name}</h2>
        <p>${topicTxt}</p>
        <div class="stars">${A.starStr(st)}</div>
        <p class="muted small">ได้ 1 ดาวขึ้นไป (50%) เพื่อปลดล็อกด่านถัดไป</p>
      </div>
      <div class="actions"><button class="btn big" id="go">เริ่มเลย! ▶</button><button class="btn alt" id="back">⬅ แผนที่</button></div>
      ${A.mascotHTML(A.pick(["สู้ ๆ นะ!", "เราทำได้!", "ตั้งใจฟังนะ", "Let's go!"], 1)[0])}`);
    A.byId("back").onclick = () => map(diff);
    A.byId("go").onclick = () => {
      const act = { ...s, name: s.name };
      launch(act, { diff, topic: t.id, passage: stagePassage(diff) }, { stage: { diff, i } });
    };
  }

  // ---------- หน้าเลือกกิจกรรม (ฝึกทักษะ / มินิเกม) ----------
  function chooser(kind) {
    const p = A.me(), L = A.L();
    const acts = kind === "skills" ? SKILL_ACTS : GAME_ACTS;
    A.header(kind === "skills" ? "🎯 ฝึก 4 ทักษะ" : "🎮 มินิเกม");
    const bestKey = a => `${p.level}:${pref.diff}:${a.g}:${a.m || ""}`;
    A.render(`
      <div class="card slim">
        <div class="label">ระดับความยาก</div>
        <div class="seg" id="dseg">${Object.entries(A.DIFFS).map(([k, d]) => `<button data-d="${k}" class="${k === pref.diff ? "on" : ""}">${d.icon} ${d.name}</button>`).join("")}</div>
        <div class="label">หมวดคำศัพท์</div>
        <div class="chips">
          <button class="chip ${pref.topic ? "" : "on"}" data-t="">ทุกหมวด</button>
          ${L.topics.map(t => `<button class="chip ${pref.topic === t.id ? "on" : ""}" data-t="${t.id}">${A.img(t.cover, "mini")} ${t.name}</button>`).join("")}
        </div>
      </div>
      <div class="act-grid">
        ${acts.map((a, k) => {
          const b = p.best[bestKey(a)];
          return `<button class="act ${a.cls} pop-in" style="animation-delay:${k * 50}ms" data-k="${k}">
            <span class="ico">${a.icon}</span><b>${a.name}</b><small>${a.desc}</small>
            <span class="best">${b == null ? "ยังไม่เล่น" : "ดีที่สุด " + b + "%"}</span>
            ${a.sent || a.g === "read" ? `<span class="tag">ไม่ใช้หมวด</span>` : ""}</button>`;
        }).join("")}
      </div>`);
    A.$app.querySelectorAll("[data-d]").forEach(b => b.onclick = () => { pref.diff = b.dataset.d; chooser(kind); });
    A.$app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => { pref.topic = b.dataset.t; chooser(kind); });
    A.$app.querySelectorAll("[data-k]").forEach(b => b.onclick = () => {
      const a = acts[+b.dataset.k];
      if (a.g === "read") return passages(kind);
      launch(a, { diff: pref.diff, topic: pref.topic }, { back: () => chooser(kind) });
    });
  }

  function passages(kind) {
    const p = A.me(), L = A.L(), n = A.DIFFS[pref.diff].n;
    A.header("📖 เลือกเรื่องอ่าน");
    const list = L.passages.map((ps, idx) => ({ ps, idx })).sort((a, b) => Math.abs(a.ps.d - n) - Math.abs(b.ps.d - n));
    A.render(`
      <div class="list">
        ${list.map(({ ps, idx }) => {
          const b = p.best[`${p.level}:${pref.diff}:read:${idx}`];
          return `<button class="list-item pop-in" data-idx="${idx}"><span class="thumb">${A.img(ps)}</span>
            <span class="grow"><b>${esc(ps.title)}</b><small>${["🟢 ง่าย", "🟡 กลาง", "🔴 ยาก"][ps.d - 1] || ""} · ${ps.questions.length} คำถาม${b != null ? " · ดีที่สุด " + b + "%" : ""}</small></span></button>`;
        }).join("")}
      </div>
      <div class="actions"><button class="btn alt" id="back">⬅ กลับ</button></div>`);
    A.$app.querySelectorAll("[data-idx]").forEach(b => b.onclick = () => {
      const idx = +b.dataset.idx;
      launch({ g: "read", m: String(idx), icon: "📖", name: "อ่านเรื่อง" }, { diff: pref.diff, passage: L.passages[idx] }, { back: () => passages(kind) });
    });
    A.byId("back").onclick = () => chooser(kind);
  }

  // ---------- เหรียญตรา ----------
  function badges() {
    const p = A.me();
    A.header("🏅 เหรียญตรา");
    const plays = p.plays;
    A.render(`
      <div class="badge-grid">
        ${A.BADGES.map(b => {
          const got = p.badges.includes(b.id);
          return `<div class="badge-card ${got ? "got pop-in" : ""}"><span class="bico">${got ? b.icon : "🔒"}</span><b>${b.name}</b><small>${b.desc}</small></div>`;
        }).join("")}
      </div>
      <div class="card">
        <h2>สถิติการเล่น</h2>
        <div class="stats">
          ${[...SKILL_ACTS.filter((a, i, arr) => arr.findIndex(x => x.g === a.g) === i), ...GAME_ACTS].map(a => `<div><span>${a.icon} ${a.g === "listen" ? "ฟัง" : a.g === "speak" ? "พูด" : a.name}</span><b>${plays[a.g] || 0} ครั้ง</b></div>`).join("")}
        </div>
      </div>`);
  }

  // ---------- สรุปผล ----------
  function result({ act, score, total, opts, stage, back }) {
    const kind = act.g;
    const res = A.record({
      kind, diff: opts.diff, score, total,
      key: `${A.me().level}:${opts.diff}:${act.g}:${act.m || ""}`,
      stageKey: stage ? sKey(stage.diff, stage.i) : null
    });
    const p = A.me(), lv = A.lvInfo(p.xp);
    const msg = ["ไม่เป็นไร ลองใหม่อีกครั้งนะ 💪", "ดีแล้ว! ฝึกอีกนิดนะ", "ดีมาก! เก่งขึ้นเยอะเลย", "สุดยอด! เก่งที่สุด!"][res.stars];
    A.header("สรุปผล");
    const hasNext = stage && res.stars >= 1 && stage.i + 1 < A.STAGES.length;
    const nextWorld = stage && res.stars >= 1 && stage.i + 1 === A.STAGES.length && stage.diff !== "hard";
    A.render(`
      <div class="card center result pop-in">
        <div class="mascot big ${res.stars >= 2 ? "cheer-loop" : "bob"}">${A.MASCOT}</div>
        <div class="stars big-stars">${[0, 1, 2].map(k => `<span class="st ${k < res.stars ? "on" : ""}" style="animation-delay:${0.3 + k * 0.25}s">⭐</span>`).join("")}</div>
        <div class="score">${Math.round(score * 10) / 10} / ${total}</div>
        <p>${msg} (${res.pct}%)</p>
        <div class="xp-gain">+${res.xp} XP</div>
        <div class="xpbar"><div style="width:${lv.cur / lv.need * 100}%"></div><span>Lv.${lv.lv} · ${lv.cur}/${lv.need}</span></div>
        ${res.levelUp ? `<div class="levelup">🎉 เลเวลอัป! ตอนนี้เลเวล ${res.levelUp}</div>` : ""}
        ${res.newBadges.map(b => `<div class="new-badge">${b.icon} ได้เหรียญใหม่: <b>${b.name}</b></div>`).join("")}
        ${nextWorld ? `<div class="levelup">🔓 ปลดล็อกโลก${A.DIFFS[stage.diff === "easy" ? "medium" : "hard"].name}แล้ว!</div>` : ""}
      </div>
      <div class="actions">
        ${hasNext ? `<button class="btn big" id="next">ด่านถัดไป ➡</button>` : ""}
        <button class="btn ${hasNext ? "alt" : ""}" id="again">🔁 เล่นอีกครั้ง</button>
        <button class="btn alt" id="back">${stage ? "🗺️ แผนที่" : "📋 เลือกกิจกรรม"}</button>
      </div>`);
    A.sfx(res.stars >= 2 ? "win" : res.stars ? "ok" : "bad");
    if (res.stars >= 2 || res.levelUp || res.newBadges.length) A.confetti();
    A.byId("again").onclick = () => launch(act, opts, { stage, back });
    A.byId("back").onclick = () => stage ? map(stage.diff) : (back ? back() : home());
    const nx = A.byId("next"); if (nx) nx.onclick = () => stageIntro(stage.diff, stage.i + 1);
  }

  A.byId("homeBtn").onclick = () => A.me() ? home() : profiles();
  A.byId("player").onclick = () => A.me() && home();
  A.me() ? home() : profiles();
})();
