// หน้าจอ: ผู้เล่น, แผนที่ผจญภัย (หน้าแรก), ด่าน, ฝึกอิสระ, มินิเกม, เหรียญตรา, สรุปผล
(() => {
  "use strict";
  const A = window.App, G = A.games, { esc } = A;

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
    // ประโยคแต่ง + ประโยคแม่แบบจากคำในหมวดของด่าน
    const base = [...L.sentences, ...(t ? (L.genSentences || []).filter(s => s.topic === t.id) : [])];
    let sentences = base.filter(s => s.d === n);
    if (sentences.length < 6) sentences = base.filter(s => Math.abs(s.d - n) <= 1);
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
      </div>
      <p class="center"><a class="teacher-link" href="teacher.html">👩‍🏫 สำหรับครู: ดูความก้าวหน้านักเรียน</a></p>`);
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
        <h2>รหัสห้องเรียน <small class="muted">(จากครู ถ้ามี)</small></h2>
        <input class="type-input left code-input" id="code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="เช่น AB12CD">
        <p class="muted small">ใส่รหัสห้องเพื่อให้ครูเห็นความก้าวหน้า · ไม่ใส่ก็เล่นได้ (เก็บในเครื่องนี้เท่านั้น)</p>
      </div>
      <div class="actions"><button class="btn big" id="go">เริ่มผจญภัย 🚀</button></div>
      ${A.db.profiles.length ? `<div class="actions"><button class="btn alt" id="back">⬅ กลับ</button></div>` : ""}`);
    A.$app.querySelectorAll(".avatar").forEach(b => b.onclick = () => {
      av = b.dataset.a; A.$app.querySelectorAll(".avatar").forEach(x => x.classList.toggle("sel", x === b)); A.sfx("pop");
    });
    A.$app.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => {
      lv = b.dataset.lv; A.$app.querySelectorAll("[data-lv]").forEach(x => x.classList.toggle("on", x === b));
    });
    A.byId("go").onclick = async () => {
      const name = A.byId("name").value.trim(), code = A.byId("code").value.trim();
      if (!name) { A.toast("พิมพ์ชื่อก่อนนะ"); A.byId("name").focus(); return; }
      const go = A.byId("go");
      if (code) {
        go.disabled = true; go.textContent = "กำลังเชื่อมห้องเรียน…";
        try {
          const p = { name, avatar: av };
          await A.joinClass(p, code);
          const np = A.newProfile(name, av);
          Object.assign(np, { level: p.level, serverId: p.serverId, classCode: p.classCode, className: p.className });
          A.save(); A.sfx("win"); A.toast(`เข้าห้อง ${p.className} แล้ว`); home();
        } catch (e) {
          go.disabled = false; go.textContent = "เริ่มผจญภัย 🚀";
          A.toast(e.status ? e.message : "เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่");
        }
        return;
      }
      A.newProfile(name, av).level = lv; A.save(); A.sfx("win"); home();
    };
    const back = A.byId("back"); if (back) back.onclick = profiles;
  }


  // ---------- หน้าแรก = แผนที่ผจญภัย ----------
  // เส้นทางไม่สิ้นสุด: EP ละ 30 ด่าน ยากขึ้นทีละ EP (ดู tierFor) · โซนละ 3 ด่านตามหมวดคำศัพท์
  const BASE_N = 30;
  A.STAGE_COUNT = BASE_N;
  const SKILL_CYCLE = [
    { g: "listen", m: "word", icon: "🎧", name: "ฟังคำศัพท์", skill: "ฟัง", per: 12 },
    { g: "spell", icon: "✍️", name: "สะกดคำ", skill: "เขียน", per: 22 },
    { g: "speak", m: "word", icon: "🗣️", name: "พูดคำศัพท์", skill: "พูด", per: 25 },
    { g: "listen", m: "sentence", icon: "👂", name: "ฟังประโยค", skill: "ฟัง", per: 15 },
    { g: "order", icon: "🧩", name: "เรียงประโยค", skill: "เขียน", per: 28 },
    { g: "read", icon: "📖", name: "อ่านเรื่อง", skill: "อ่าน", per: 30 }
  ];
  const MINI = [
    { g: "memory", icon: "🧠", name: "จับคู่บัตร" }, { g: "balloon", icon: "🎈", name: "เป่าลูกโป่ง" },
    { g: "falling", icon: "🌧️", name: "คำหล่นจากฟ้า" }, { g: "quiz", icon: "⚡", name: "ตอบไวจับเวลา" },
    { g: "wordsearch", icon: "🔍", name: "หาคำศัพท์" }
  ];
  // ความยากตาม EP (โลกละ 30 ด่าน): EP สูงขึ้น = ยากขึ้นทั้ง EP (ด่านฝึกทักษะและมินิเกม)
  // เนื้อหาด่านทั่วไป: EP1 ง่าย · EP2 ง่าย/กลาง · EP3 กลาง · EP4 กลาง/ยาก · EP5+ ยาก
  // ด่านบอส 10/20/30: ยากกว่าพื้นฐานของ EP 1/2/3 ขั้น (ง่าย → กลาง → ยาก → ยากมาก → ยากที่สุด)
  // แรงกดดันตาม EP: เวลาลด 5%/EP (ต่ำสุด 60%) · อีเวนต์ EP1–2: 1, EP3–7: 2, EP8+: 3 · หัวใจ 2 ตั้งแต่ EP8 · มินิเกมเร็วขึ้นหลัง EP5
  const TIERS = {
    easy: { ...A.DIFFS.easy, time: 1, events: 1, hearts: 3 },
    medium: { ...A.DIFFS.medium, time: 1, events: 1, hearts: 3 },
    hard: { ...A.DIFFS.hard, time: 1, events: 2, hearts: 3 },
    veryhard: { name: "ยากมาก", icon: "💥", time: 0.85, events: 2, hearts: 3 },
    hardest: { name: "ยากที่สุด", icon: "☄️", time: 0.7, events: 3, hearts: 2 }
  };
  const STEPS = ["easy", "medium", "hard", "veryhard", "hardest"];
  const epOf = i => Math.floor(i / 30) + 1;
  const rnd = i => { const r = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return r - Math.floor(r); }; // สุ่มแบบคงที่ตามหมายเลขด่าน
  const baseStep = i => {
    const ep = epOf(i);
    return ep === 1 ? 0 : ep === 2 ? (rnd(i) < 0.5 ? 0 : 1) : ep === 3 ? 1 : ep === 4 ? (rnd(i) < 0.5 ? 1 : 2) : 2;
  };
  const tierOf = i => STEPS[Math.min(4, baseStep(i) + ({ 9: 1, 19: 2, 29: 3 }[i % 30] || 0))];
  const diffOf = i => { const t = tierOf(i); return t === "veryhard" || t === "hardest" ? "hard" : t; };
  const miniDiffOf = i => STEPS[baseStep(i)]; // มินิเกมใช้ระดับพื้นฐานของ EP
  const tierFor = i => {
    const b = TIERS[tierOf(i)], ep = epOf(i);
    return { ...b, ep,
      time: Math.max(0.5, b.time * Math.max(0.6, 1 - 0.05 * (ep - 1))), // รวมด่านบอสแล้วไม่ต่ำกว่า 50% กันเวลาน้อยจนเล่นไม่ทัน
      events: Math.max(b.events, ep <= 2 ? 1 : ep <= 7 ? 2 : 3),
      hearts: Math.min(b.hearts, ep >= 8 ? 2 : 3),
      boost: ep > 5 ? Math.min(1.5, 1 + 0.1 * (ep - 5)) : 1 }; // ความเร็วมินิเกม
  };
  const sKey = i => `${A.me().level}:m:${i}`;
  const starsAt = i => A.me().stages[sKey(i)] || 0;
  const isOpen = i => i === 0 || starsAt(i - 1) >= 1;
  function stageInfo(i) {
    const L = A.L(), tier = tierOf(i), diff = diffOf(i), sk = SKILL_CYCLE[i % SKILL_CYCLE.length];
    const topic = L.topics[Math.floor(i / 3) % L.topics.length];
    let passage = null;
    if (sk.g === "read") {
      const n = A.DIFFS[diff].n, reads = [...Array(i + 1).keys()].filter(k => diffOf(k) === diff && SKILL_CYCLE[k % 6].g === "read");
      const pool = L.passages.filter(p => p.d === n);
      passage = pool[(reads.length - 1) % pool.length] || L.passages[0];
    }
    // มินิเกมประจำด่าน: สุ่มแบบคงที่ตามหมายเลขด่าน
    const mini = MINI[(i * 7 + 3) % MINI.length];
    return { i, diff, tier, T: tierFor(i), sk, topic, passage, mini, miniDiff: miniDiffOf(i), boss: (i + 1) % 10 === 0 };
  }

  // A world uses one original raster scene for thirty consecutive stages.
  const WORLD_SIZE = 30;
  const WORLDS = [
    {
      "file": "01-enchanted-valley",
      "name": "หุบเขามหัศจรรย์"
    },
    {
      "file": "02-volcanic-fortress",
      "name": "ป้อมภูเขาไฟ"
    },
    {
      "file": "03-underwater-kingdom",
      "name": "อาณาจักรใต้สมุทร"
    },
    {
      "file": "04-crystal-cavern",
      "name": "ถ้ำคริสตัล"
    },
    {
      "file": "05-cosmic-realm",
      "name": "ดินแดนจักรวาล"
    },
    {
      "file": "06-demon-kingdom",
      "name": "อาณาจักรปีศาจ"
    },
    {
      "file": "07-frozen-kingdom",
      "name": "อาณาจักรน้ำแข็ง"
    },
    {
      "file": "08-haunted-swamp",
      "name": "หนองน้ำต้องสาป"
    },
    {
      "file": "09-ancient-desert",
      "name": "ทะเลทรายโบราณ"
    },
    {
      "file": "10-sky-kingdom",
      "name": "อาณาจักรลอยฟ้า"
    },
    {
      "file": "11-magic-forest",
      "name": "ป่าเวทมนตร์"
    }
  ];
  const worldOf = i => WORLDS[Math.floor(i / WORLD_SIZE) % WORLDS.length];
  // ---------- ถ้วยรางวัลจบโลก (ทุก 30 ด่าน) ----------
  // ภาพจาก agent สร้างภาพ: assets/trophies/<ไฟล์โลก>.webp และ assets/fx/warp-portal.webp (ยังไม่มีภาพ = ใช้ 🏆 / เอฟเฟกต์ CSS แทน)
  const worldName = w => WORLDS[w % WORLDS.length].name + (w >= WORLDS.length ? ` รอบ ${Math.floor(w / WORLDS.length) + 1}` : "");
  const trophyKey = w => `${A.me().level}:${w}`;
  const hasTrophy = w => (A.me().trophies || []).includes(trophyKey(w));
  const giveTrophy = w => { const p = A.me(); p.trophies ||= []; if (!hasTrophy(w)) { p.trophies.push(trophyKey(w)); A.save(); return true; } return false; };
  const trophyImg = (w, cls = "trophy-img") => `<img class="${cls}" src="assets/trophies/${WORLDS[w % WORLDS.length].file}.webp" alt="ถ้วยรางวัล${worldName(w)}" onerror="this.outerHTML='<span class=&quot;${cls} trophy-emoji&quot;>🏆</span>'">`;

  // Each world has three independently clipped, edge-aligned sections of a
  // single panorama atlas. All sections share the same camera transform.
  function worldPanels(w, gap, height) {
    return Array.from({length:Math.ceil((w.end-w.start)/10)},(_,n)=>{
      const start=w.start+n*10,end=Math.min(w.end,start+10);
      const bottom=start===w.start?w.top+w.height:height-80-(start-.5)*gap;
      const top=end===w.end?w.top:height-80-(end-.5)*gap;
      return {start,end,offset:top-w.top,height:bottom-top};
    });
  }
  function worldArt(w,gap,H) {
    const atlas="assets/worlds/panorama-"+w.file+".webp";
    const fallback="assets/worlds/"+w.file+".webp";
    return `<div class="world-band" aria-hidden="true" data-world="${w.file}" style="top:${w.top}px;height:${w.height}px;background-image:url('${atlas}'),url('${fallback}')">${worldPanels(w,gap,H).map(p=>`<div class="world-panel" data-stage-from="${p.start+1}" data-stage-to="${p.end}" style="top:${p.offset}px;height:${p.height}px"><img class="world-panorama" src="${atlas}" alt="" decoding="async" draggable="false" style="top:${-p.offset}px;height:${w.height}px"></div>`).join("")}</div>`;
  }

  function home(opt = {}) {
    const p = A.me(); if (!p) return profiles();
    if (!p.skill) return skillPicker(true); // ถามระดับผู้เล่นครั้งแรก (ผู้เล่นใหม่และผู้เล่นเดิม)
    const cel = opt.celebrate || null;
    A.idle(() => A.preload([...A.L().words, ...A.L().sentences, ...A.L().passages]));
    endStage(); A.hush(); A.header("English Adventure");
    const lv = A.lvInfo(p.xp), L = A.L();
    let first = 0; while (starsAt(first) >= 1) first++;
    // ผู้เล่นที่ผ่านด่านจบโลกมาก่อนมีระบบถ้วยรางวัล: มอบให้ย้อนหลัง (ไม่มีฉากมอบ)
    for (let w = 0; (w + 1) * WORLD_SIZE <= first; w++) if (!(cel && cel.trophy === w)) giveTrophy(w);
    // แผนที่แสดงทีละโลก (EP ละ 30 ด่าน) ไม่ต่อกัน · จบโลกแล้ววาร์ปผ่านพอร์ทัลไปโลกใหม่ · ◀ ▶ ดูโลกที่ไปถึงแล้ว
    const curIdx = first, maxW = Math.floor(first / WORLD_SIZE);
    const W = Math.max(0, Math.min(maxW, opt.world ?? (cel ? Math.floor(cel.i / WORLD_SIZE) : maxW)));
    const base = W * WORLD_SIZE, gap = 104, H = WORLD_SIZE * gap + 140;
    const local = [...Array(WORLD_SIZE).keys()].map(j => ({ x: 50 + Math.sin(j * 0.95) * 28, y: H - 80 - j * gap }));
    const pts = []; local.forEach((q, j) => { pts[base + j] = q; }); // ใช้เลขด่านจริงเป็นดัชนี
    const ids = [...Array(WORLD_SIZE).keys()].map(j => base + j);
    const path = local.map((q, j) => j ? `C${local[j - 1].x} ${local[j - 1].y - gap / 2} ${q.x} ${q.y + gap / 2} ${q.x} ${q.y}` : `M${q.x} ${q.y}`).join(" ");
    let done = 0; for (let i = 0; i < first + WORLD_SIZE; i++) if (starsAt(i) >= 1) done++;
    const portalOpen = starsAt(base + WORLD_SIZE - 1) >= 1;
    const labels = `<div class="band-label" style="top:${pts[base].y + 34}px">👑 ${esc(worldName(W))}</div>`;
    A.render(`
      <div class="adv-top pop-in">
        <span class="av big">${p.avatar}</span>
        <div class="grow">
          <div class="pname">${esc(p.name)} <span class="lvtag">Lv.${lv.lv}</span></div>
          <div class="xpbar"><div style="width:${lv.cur / lv.need * 100}%"></div><span>${lv.cur}/${lv.need} XP</span></div>
        </div>
        <div class="adv-stat"><b>${A.totalStars(p)}</b><small>ดาว</small></div>
        <button class="icon-btn menu-btn" id="menuBtn" aria-label="เมนู">☰</button>
      </div>
      <div class="adv-sub">
        <div class="seg small" id="lvseg">${Object.values(A.levels).map(x => `<button data-lv="${x.key}" class="${x.key === p.level ? "on" : ""}">${x.name}</button>`).join("")}</div>
        <span class="muted small">ผ่านแล้ว ${done} ด่าน</span>
      </div>
      <div class="world-nav">
        <button class="wn-btn" id="wPrev" ${W > 0 ? "" : "disabled"} aria-label="โลกก่อนหน้า">◀</button>
        <div class="wn-name"><small>โลกที่ ${W + 1}</small><b>${esc(worldName(W))}</b></div>
        <button class="wn-btn" id="wNext" ${W < maxW ? "" : "disabled"} aria-label="โลกถัดไป">▶</button>
      </div>
      <div class="advmap" style="height:${H}px">
        ${worldArt({ start: 0, end: WORLD_SIZE, top: 0, height: H, ...worldOf(base) }, gap, H)}
        <svg viewBox="0 0 100 ${H}" preserveAspectRatio="none"><path class="road-edge" d="${path}"/><path class="road" d="${path}"/><path class="road-dash" d="${path}"/></svg>
        ${labels}
        ${ids.filter(i => i % 3 === 0).map(i => {
          const t = stageInfo(i).topic, side = pts[i].x > 50 ? "left" : "right";
          return `<div class="zone ${side}" style="top:${pts[i].y - 30}px">${A.img(t.cover, "zimg")}<span>${t.name}</span></div>`;
        }).join("")}
        <button class="map-portal ${portalOpen ? "open" : ""}" id="portal" aria-label="พอร์ทัลวาร์ป">
          <span class="mp-ring"><img src="assets/fx/warp-portal.webp" alt="" onerror="this.remove()"></span>
          <span class="mp-label">${portalOpen ? `✨ วาร์ปไป${esc(worldName(W + 1))}` : `🔒 ผ่านด่าน ${base + WORLD_SIZE} เพื่อเปิดพอร์ทัล`}</span>
        </button>
        ${ids.map(i => {
          const q = pts[i], s = stageInfo(i), open = isOpen(i), st = starsAt(i);
          return `<button class="node ${open ? "" : "locked"} ${st ? "done" : ""} ${cel && cel.i === i ? "just-done" : ""} ${cel && cel.i + 1 === i && cel.unlocked ? "just-open" : ""} ${i === curIdx ? "current" : ""} ${s.boss ? "boss" : ""} d-${s.diff} t-${s.tier}" data-i="${i}" style="left:${q.x}%;top:${q.y}px">
            <span class="nnum">${i + 1}</span>
            ${open ? `<span class="nico">${s.sk.icon}</span>` : `<span class="nlock"></span>`}
            ${(i + 1) % WORLD_SIZE === 0 ? `<span class="ntrophy ${hasTrophy((i + 1) / WORLD_SIZE - 1) ? "got" : ""}">${trophyImg((i + 1) / WORLD_SIZE - 1, "ntrophy-img")}</span>` : ""}
            ${open && st ? `<span class="nstars">${[0, 1, 2].map(k => `<i class="${k < st ? "on" : ""}"></i>`).join("")}</span>` : ""}
            ${i === curIdx ? `<span class="me-pin"${cel ? ' style="visibility:hidden"' : ""}>${p.avatar}</span>` : ""}
          </button>`;
        }).join("")}
      </div>
      ${A.mascotHTML(done ? `ด่าน ${curIdx + 1} รออยู่!` : `สวัสดี ${p.name}! แตะด่าน 1 เพื่อเริ่มผจญภัย`)}`);
    A.byId("wPrev").onclick = () => W > 0 && home({ world: W - 1 });
    A.byId("wNext").onclick = () => W < maxW && home({ world: W + 1 });
    A.byId("portal").onclick = () => {
      if (!portalOpen) { A.toast(`ผ่านด่าน ${base + WORLD_SIZE} ก่อน แล้วพอร์ทัลจะเปิด`); A.sfx("bad"); return; }
      warp(W + 1, () => home({ warped: base + WORLD_SIZE, world: W + 1 }));
    };
    A.$app.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => { p.level = b.dataset.lv; A.save(); home(); });
    A.byId("menuBtn").onclick = menuSheet;
    A.$app.querySelectorAll(".node").forEach(b => b.onclick = () => {
      const i = +b.dataset.i;
      if (!isOpen(i)) { A.toast("ผ่านด่านก่อนหน้าก่อนนะ"); A.sfx("bad"); return; }
      stageIntro(i);
    });
    const c = A.$app.querySelector(".node.current");
    if (cel) return celebrate(cel, pts, curIdx, p);
    if (opt.warped != null) return warpArrive(opt.warped);
    if (c) c.scrollIntoView({ block: "center" });
  }

  // ฉลองผ่านด่านบนแผนที่: ดาวเด้ง → ตัวละครเดินไปด่านถัดไป → การ์ดสรุป
  function celebrate(cel, pts, curIdx, p) {
    const map = A.$app.querySelector(".advmap"), from = A.$app.querySelector(`.node[data-i="${cel.i}"]`);
    if (from) from.scrollIntoView({ block: "center" });
    A.sfx("win");
    const walker = document.createElement("div");
    walker.className = "walker"; walker.textContent = p.avatar;
    walker.style.left = pts[cel.i].x + "%"; walker.style.top = pts[cel.i].y + "px";
    map.appendChild(walker);
    const pin = A.$app.querySelector(".node.current .me-pin");
    const to = curIdx !== cel.i && pts[curIdx] ? curIdx : null; // ด่านถัดไปอยู่อีกโลก: ไม่เดิน แสดงการ์ดเลย
    if (cel.trophy != null) { walker.remove(); return A.later(() => trophyShow(cel), 900); }
    A.later(() => {
      if (to == null) return showCard();
      const target = A.$app.querySelector(`.node[data-i="${to}"]`);
      target && target.scrollIntoView({ block: "center", behavior: "smooth" });
      walker.classList.add("go");
      walker.style.left = pts[to].x + "%"; walker.style.top = pts[to].y + "px";
      A.later(() => { walker.remove(); if (pin) pin.style.visibility = ""; A.sfx("pop"); showCard(); }, 1100);
    }, 900);
    function showCard() {
      A.confetti();
      const lv = A.lvInfo(p.xp), hasNext = true;
      const card = document.createElement("div");
      card.className = "cel-card pop-up";
      card.innerHTML = `
        <button class="cel-x" aria-label="ปิด">✕</button>
        <div class="cel-head"><span class="cel-title">ผ่านด่าน ${cel.i + 1}!</span>
          <span class="cel-stars">${[0, 1, 2].map(k => `<i class="${k < cel.stars ? "on" : ""}" style="animation-delay:${k * 0.18}s"></i>`).join("")}</span></div>
        <div class="cel-row"><span class="xp-gain">+${cel.xp} XP${cel.xpMult > 1 ? " ×2" : ""}</span>
          <div class="xpbar grow"><div style="width:${lv.cur / lv.need * 100}%"></div><span>Lv.${lv.lv} · ${lv.cur}/${lv.need}</span></div></div>
        <div class="cel-checks"><span class="on">✔ ผ่าน</span><span class="${cel.h ? "on" : ""}">${cel.h ? "✔" : "✖"} หัวใจ</span><span class="${cel.t ? "on" : ""}">${cel.t ? "✔" : "✖"} เวลา</span></div>
        ${cel.levelUp ? `<div class="levelup">เลเวลอัป! ตอนนี้เลเวล ${cel.levelUp}</div>` : ""}
        ${cel.badges.map(b => `<div class="new-badge">${b.icon} เหรียญใหม่: <b>${b.name}</b></div>`).join("")}
        <div class="cel-btns">${hasNext ? `<button class="btn" id="celNext">ด่าน ${cel.i + 2} ▶</button>` : ""}<button class="btn alt" id="celAgain">เล่นซ้ำ</button></div>`;
      document.body.appendChild(card);
      const close = () => card.remove();
      A.onLeave = close;
      card.querySelector(".cel-x").onclick = close;
      const nx = card.querySelector("#celNext"); if (nx) nx.onclick = () => { close(); stageIntro(cel.i + 1); };
      card.querySelector("#celAgain").onclick = () => { close(); startStage(cel.i); };
    }
  }

  // ฉากมอบถ้วยรางวัลจบโลก → ปุ่มวาร์ป
  function trophyShow(cel) {
    const w = cel.trophy;
    A.confetti(); A.sfx("win");
    const el = document.createElement("div");
    el.className = "trophy-wrap";
    el.innerHTML = `
      <div class="trophy-rays"></div>
      <div class="trophy-card">
        <div class="trophy-sub">พิชิตโลกที่ ${w + 1} สำเร็จ!</div>
        <h2 class="trophy-title">${esc(worldName(w))}</h2>
        <div class="trophy-hold">${trophyImg(w, "trophy-big")}</div>
        <div class="trophy-name">ได้รับถ้วยรางวัลประจำโลก</div>
        <div class="trophy-mini">
          <span class="cel-stars">${[0, 1, 2].map(k => `<i class="${k < cel.stars ? "on" : ""}"></i>`).join("")}</span>
          <span class="xp-gain">+${cel.xp} XP${cel.xpMult > 1 ? " ×2" : ""}</span>
        </div>
        ${cel.levelUp ? `<div class="levelup">เลเวลอัป! ตอนนี้เลเวล ${cel.levelUp}</div>` : ""}
        ${cel.badges.map(b => `<div class="new-badge">${b.icon} เหรียญใหม่: <b>${b.name}</b></div>`).join("")}
        <button class="btn big trophy-go" id="warpGo">✨ วาร์ปไป${esc(worldName(w + 1))}</button>
      </div>`;
    document.body.appendChild(el);
    A.later(() => A.confetti(), 900);
    A.onLeave = () => el.remove();
    el.querySelector("#warpGo").onclick = () => { A.onLeave = null; el.remove(); warp(w + 1, () => home({ warped: (w + 1) * WORLD_SIZE, world: w + 1 })); };
  }

  // เอฟเฟกต์วาร์ป: พอร์ทัลหมุน ดาวพุ่งเข้าหา จอสั่น แสงวาบ แล้วพาไปด่านแรกของโลกใหม่
  function warp(w, then) {
    A.sfx("warp");
    const el = document.createElement("div");
    el.className = "warp-wrap";
    el.innerHTML = `
      <div class="warp-stars">${Array.from({ length: 70 }, () => {
        const a = Math.random() * 360, d = (Math.random() * 0.9).toFixed(2), l = 30 + Math.random() * 60;
        return `<i style="--a:${a}deg;--d:${d}s;--l:${l}vmax"></i>`;
      }).join("")}</div>
      <div class="warp-portal"><img src="assets/fx/warp-portal.webp" alt="" onerror="this.remove()"><span class="warp-core"></span></div>
      <div class="warp-text">กำลังวาร์ปไป<br><b>${esc(worldName(w))}</b></div>
      <div class="warp-flash"></div>`;
    document.body.appendChild(el);
    document.body.classList.add("warping");
    setTimeout(() => A.sfx("win"), 2300);
    setTimeout(() => { document.body.classList.remove("warping"); then(); }, 2700);
    setTimeout(() => el.classList.add("out"), 2750);
    setTimeout(() => el.remove(), 3500);
  }

  // มาถึงโลกใหม่: เลื่อนไปด่านแรกของโลก ด่านเปิดพร้อมแสงระเบิด
  function warpArrive(i) {
    const n = A.$app.querySelector(`.node[data-i="${i}"]`);
    if (n) { n.scrollIntoView({ block: "center" }); n.classList.add("warp-arrive"); }
    A.confetti(); A.sfx("pop");
    A.toast(`ยินดีต้อนรับสู่${worldOf(i).name}! ด่าน ${i + 1} เปิดแล้ว`);
  }

  function menuSheet() {
    const p = A.me();
    const el = document.createElement("div");
    el.className = "sheet-wrap";
    el.innerHTML = `<div class="sheet pop-up">
      <div class="sheet-handle"></div>
      <button data-m="learn"><span>📚</span><b>เรียนรู้คำศัพท์</b><small>ดูภาพ ฟังเสียง ทบทวนคำทีละหมวด</small></button>
      <button data-m="skill"><span>🎚️</span><b>ระดับผู้เล่น</b><small>${(SKILLS[p.skill] || {}).name || "ยังไม่ได้เลือก"}</small></button>
      <button data-m="skills"><span>🎯</span><b>ฝึกอิสระ 4 ทักษะ</b><small>เลือกทักษะ ระดับ และหมวดเอง</small></button>
      <button data-m="games"><span>🎮</span><b>มินิเกม</b><small>เล่น 5 เกมแบบเต็ม</small></button>
      <button data-m="badges"><span>🏅</span><b>เหรียญตรา</b><small>${p.badges.length}/${A.BADGES.length} เหรียญ</small></button>
      <button data-m="sound"><span>🔈</span><b>ทดสอบเสียง</b><small>เช็กเสียงอ่านและเสียงเอฟเฟกต์</small></button>
      <button data-m="classroom"><span>🏫</span><b>ห้องเรียน</b><small>${p.classCode ? esc(p.className || "") + " · " + p.classCode : "ยังไม่ได้เข้าห้องเรียน"}</small></button>
      <button data-m="switch"><span>👥</span><b>เปลี่ยนผู้เล่น</b><small>${esc(p.name)}</small></button>
    </div>`;
    document.body.appendChild(el);
    const close = () => el.remove();
    el.onclick = e => { if (e.target === el) close(); };
    el.querySelectorAll("[data-m]").forEach(b => b.onclick = () => {
      close();
      ({ learn, skill: () => skillPicker(false), skills: () => chooser("skills"), games: () => chooser("games"), badges, sound: soundTest, switch: profiles, classroom })[b.dataset.m]();
    });
  }

  // ---------- ด่าน: อินโทร ----------
  const limitOf = s => {
    const n = s.sk.g === "read" ? s.passage.questions.length : s.sk.g === "listen" && s.sk.m === "word" ? 8 : s.sk.g === "spell" ? 8 : 6;
    const mult = { easy: 1.35, medium: 1.1, hard: 0.9 }[s.diff] * s.T.time; // ยากมาก/ยากที่สุด เวลาน้อยลง
    return Math.round((n * s.sk.per + (s.sk.g === "read" ? 60 : 0)) * mult / 5) * 5;
  };
  const untimed = s => s.sk.g === "speak"; // ด่านพูดไม่จับเวลา (ไมค์เปิดช้า เด็กต้องค่อย ๆ พูด)
  function stageIntro(i) {
    const s = stageInfo(i), st = starsAt(i);
    A.header(`ด่าน ${i + 1}`);
    const cover = s.sk.g === "read" ? A.img(s.passage) : A.img(s.topic.cover);
    A.render(`
      <div class="card center pop-in stage-intro">
        <div class="muted">${s.T.icon} ด่าน ${i + 1} · ${s.T.name}${s.boss ? " · 👑 ด่านใหญ่" : ""}</div>
        <div class="big-pic bob">${cover}</div>
        <h2>${s.sk.icon} ${s.sk.name}</h2>
        <p class="muted">ทักษะ${s.sk.skill} · ${s.sk.g === "read" ? "เรื่อง " + esc(s.passage.title) : ["sentence"].includes(s.sk.m) || s.sk.g === "order" ? "ประโยค" : "หมวด" + s.topic.name}</p>
        <div class="rules">
          <div><span class="hearts">${"❤️".repeat(s.T.hearts)}</span><small>ตอบผิดเสียหัวใจ หมดแล้วต้องเริ่มใหม่</small></div>
          ${untimed(s) ? `<div><b>⏱️ ไม่จับเวลา</b><small>ค่อย ๆ ฟังแล้วพูดให้ชัด</small></div>` : `<div><b>⏱️ ${limitOf(s)} วิ</b><small>ทำให้ทันเวลา เหลือเวลามากได้ดาวเพิ่ม</small></div>`}
          <div><b>${s.mini.icon} ${s.mini.name}</b><small>มินิเกมโบนัสโผล่กลางด่าน</small></div>
          <div><b>⚠️ อีเวนต์ลับ</b><small>พายุ · กล่องสมบัติ · ไฟลุก อาจเกิดขึ้นได้ทุกเมื่อ!</small></div>
        </div>
        <div class="stars">${A.starStr(st)}</div>
      </div>
      <div class="actions"><button class="btn big" id="go">เริ่มด่าน ▶</button><button class="btn alt" id="back">🗺️ แผนที่</button></div>`);
    A.byId("back").onclick = home;
    A.byId("go").onclick = () => goStage(i);
  }

  // ---------- เครื่องยนต์ด่าน: หัวใจ / เวลา / อีเวนต์ / มินิเกม ----------
  let S = null;
  function endStage() {
    if (!S) return;
    clearInterval(S.tick); S.over = true;
    document.querySelectorAll(".ev-wrap").forEach(e => e.remove());
    S = null; A.stageBar = null;
  }
  A.stageBar = null;
  const barHTML = () => {
    if (!S || S.inMini) return "";
    const h = "❤️".repeat(Math.max(S.hearts, 0)) + '<span class="lost">❤️</span>'.repeat(Math.max(0, S.maxHearts - S.hearts));
    const pct = Math.max(0, S.left / S.limit * 100);
    return `<div class="stagebar ${!S.noTime && S.left <= 15 ? "danger" : ""}">
      <span class="hearts" id="sHearts">${h}</span>
      ${S.noTime ? `<div class="tbar" style="visibility:hidden"></div>` : `<div class="tbar"><div id="sTbar" style="width:${pct}%"></div></div>
      <span class="tnum" id="sTime">${S.left}</span>`}
      <span class="sev" id="sEv">${evBadge()}</span>
    </div>`;
  };
  const evBadge = () => !S ? "" : S.storm ? `⛈️ ${S.storm.got}/3 · ${S.storm.left}s` : S.chest ? "🎁" : S.fire ? `🔥 ${S.fire.got}/3` : S.xpMult > 1 ? "✨XP×2" : "";
  function refreshBar() {
    if (!S) return;
    const el = document.querySelector(".stagebar"); if (!el) return;
    const h = "❤️".repeat(Math.max(S.hearts, 0)) + '<span class="lost">❤️</span>'.repeat(Math.max(0, S.maxHearts - S.hearts));
    const hs = el.querySelector("#sHearts"); if (hs.dataset.v !== h) { hs.innerHTML = h; hs.dataset.v = h; }
    if (!S.noTime) {
      el.querySelector("#sTime").textContent = S.left;
      el.querySelector("#sTbar").style.width = Math.max(0, S.left / S.limit * 100) + "%";
    }
    el.querySelector("#sEv").textContent = evBadge();
    el.classList.toggle("danger", !S.noTime && S.left <= 15);
  }

  function startStage(i) {
    endStage();
    const s = stageInfo(i), limit = limitOf(s);
    S = { i, s, hearts: s.T.hearts, maxHearts: s.T.hearts, startHearts: s.T.hearts, limit, left: limit, paused: false, over: false, plan: null, miniDone: false,
      storm: null, chest: false, fire: null, xpMult: 1, correct: 0, wrong: 0, evLog: [], noTime: untimed(s) };
    A.stageBar = barHTML;
    S.tick = setInterval(() => {
      if (!S || S.paused || S.over || S.noTime) return;
      S.left--;
      if (S.storm) { S.storm.left--; if (S.storm.left <= 0) { S.storm = null; loseHeart("พายุพัดแรง! เสียหัวใจ 1 ดวง"); } }
      if (S.left <= 10 && S.left > 0) A.sfx("flip");
      refreshBar();
      if (S && S.left <= 0) fail("time");
    }, 1000);
    const ctx = makeCtx({ diff: s.diff, topic: s.topic.id, passage: s.passage });
    S.used = ctx.used = new Set(); // คำที่ใช้ไปแล้วในด่าน
    A.preload([...ctx.words, ...ctx.sentences]);
    ctx.answer = ok => onAnswer(ok);
    ctx.gate = (next, idx, n) => gate(next, idx, n);
    ctx.done = (score, total) => {
      if (!S || S.over) return;
      // ถ้ายังไม่ได้เล่นมินิเกม (เช่น ด่านอ่าน) ให้เล่นก่อนสรุป
      if (!S.miniDone) return runMini(() => finishStage(score, total));
      finishStage(score, total);
    };
    A.hush(); A.header(`ด่าน ${i + 1} · ${s.sk.name}`);
    G[s.sk.g](ctx, s.sk.m);
  }

  function gate(next, idx, n) {
    if (!S || S.over) return;
    if (!S.plan) {
      // วางแผนอีเวนต์ครั้งแรก: มินิเกมกลางด่าน + อีเวนต์สุ่ม 1–2 ครั้ง
      S.plan = {};
      const mid = Math.max(1, Math.floor(n / 2));
      S.plan[mid] = "mini";
      const kinds = A.shuffle(S.noTime ? ["chest", "fire"] : ["storm", "chest", "fire"]); // พายุจับเวลา ไม่ใช้ในด่านไม่จับเวลา
      const slots = A.shuffle([...Array(n - 1).keys()].map(k => k + 1).filter(k => k !== mid));
      const count = S.s.T.events;
      slots.slice(0, count).forEach((k, j) => S.plan[k] = kinds[j]);
    }
    const ev = S.plan[idx];
    if (!ev || idx >= n) return next();
    delete S.plan[idx];
    if (ev === "mini") return runMini(next);
    announce(ev, next);
  }

  const EVENTS = {
    storm: { icon: "⛈️", title: "พายุมาแล้ว!", text: "ตอบถูก 3 ข้อติดภายใน 25 วินาที ไม่งั้นเสียหัวใจ!", cls: "ev-storm" },
    chest: { icon: "🎁", title: "กล่องสมบัติ!", text: "ตอบข้อต่อไปให้ถูกเพื่อเปิดกล่อง", cls: "ev-chest" },
    fire: { icon: "🔥", title: "ไฟลุก!", text: "ตอบถูก 3 ข้อติด รับ XP ×2 และเวลาเพิ่ม 10 วิ", cls: "ev-fire" }
  };
  function overlay(html, cls, btn, onGo, auto) {
    if (!S) return;
    S.paused = true;
    const el = document.createElement("div");
    el.className = "ev-wrap";
    el.innerHTML = `<div class="ev-card ${cls}">${html}<button class="btn big" id="evGo">${btn}</button></div>`;
    document.body.appendChild(el);
    let gone = false;
    const go = () => { if (gone) return; gone = true; el.remove(); if (!S || S.over) return; S.paused = false; onGo(); };
    el.querySelector("#evGo").onclick = go;
    if (auto) setTimeout(go, auto);
  }
  function announce(ev, next) {
    const E = EVENTS[ev];
    A.sfx(ev === "storm" ? "bad" : "win");
    if (ev === "storm") S.storm = { got: 0, left: 25 };
    if (ev === "chest") S.chest = true;
    if (ev === "fire") S.fire = { got: 0 };
    S.evLog.push(E.icon);
    overlay(`<div class="ev-icon">${E.icon}</div><h2>${E.title}</h2><p>${E.text}</p>`, E.cls, "ลุยเลย!", next, 2600);
  }

  function onAnswer(ok) {
    if (!S || S.over) return;
    if (ok) S.correct++; else S.wrong++;
    if (S.storm) {
      if (ok && ++S.storm.got >= 3) { S.storm = null; S.left += 15; A.toast("⛈️ ผ่านพายุได้! เวลา +15 วิ"); A.sfx("win"); }
      else if (!ok) { S.storm = null; A.toast("⛈️ พายุยังไม่สงบ…"); }
    }
    if (S.chest) {
      S.chest = false;
      if (ok) {
        const r = A.pick([["heart", "❤️ +1 หัวใจ"], ...(S.noTime ? [] : [["time", "⏱️ +20 วินาที"]]), ["xp", "✨ XP ×2 ทั้งด่าน"]], 1)[0];
        if (r[0] === "heart") { S.hearts++; S.maxHearts = Math.max(S.maxHearts, S.hearts); }
        if (r[0] === "time") S.left += 20;
        if (r[0] === "xp") S.xpMult = 2;
        A.toast(`🎁 เปิดกล่องได้: ${r[1]}`); A.sfx("win");
      } else A.toast("🎁 กล่องสมบัติหายไปแล้ว…");
    }
    if (S.fire) {
      if (ok && ++S.fire.got >= 3) { S.fire = null; S.xpMult = 2; S.left += 10; A.toast(S.noTime ? "🔥 ไฟลุกโชน! XP ×2" : "🔥 ไฟลุกโชน! XP ×2 · เวลา +10 วิ"); A.sfx("win"); }
      else if (!ok) { S.fire = null; A.toast("🔥 ไฟมอดแล้ว"); }
    }
    if (!ok) loseHeart();
    refreshBar();
  }
  function loseHeart(msg) {
    if (!S || S.over) return;
    S.hearts--;
    if (msg) A.toast(msg);
    const h = document.getElementById("sHearts"); if (h) { h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake"); }
    refreshBar();
    if (S.hearts <= 0) setTimeout(() => fail("hearts"), 900);
  }

  function runMini(next) {
    if (!S || S.over) return next();
    S.miniDone = true;
    const m = S.s.mini;
    overlay(`<div class="ev-icon">${m.icon}</div><h2>มินิเกมโบนัส!</h2><p><b>${m.name}</b><br>ทำได้ครึ่งหนึ่งขึ้นไป รับรางวัลพิเศษ (เวลาหยุดเดินระหว่างเล่น)</p>`, "ev-mini", "เล่นเลย 🎮", () => {
      S.paused = true; S.inMini = true;
      const ctx = makeCtx({ diff: S.s.miniDiff, topic: S.s.topic.id });
      ctx.boost = S.s.T.boost; // EP สูง มินิเกมเร็วขึ้น
      // มินิเกมโบนัสใช้คำที่ยังไม่ได้เล่นในด่านก่อน ถ้าไม่พอเติมจากหมวดถัดไป
      const T = A.L().topics, ti = T.findIndex(t => t.id === S.s.topic.id);
      const fresh = ctx.words.filter(w => !(S.used && S.used.has(w.en)));
      ctx.words = fresh.length >= 6 ? fresh : fresh.concat(T[(ti + 1) % T.length].words.filter(w => !(S.used && S.used.has(w.en))));
      ctx.short = true;
      ctx.done = (score, total) => {
        if (!S) return;
        const pct = total ? score / total : 0;
        A.logEvent({ kind: "bonus", skill: "game", game: m.g, stage: S.i, diff: S.s.diff, score, total, pct: Math.round(pct * 100), stars: 0, passed: pct >= 0.5 ? 1 : 0, xp: 0 });
        S.inMini = false;
        let reward = "";
        if (pct >= 0.5) {
          if (S.hearts < S.maxHearts) { S.hearts++; reward = "❤️ ได้หัวใจคืน 1 ดวง"; }
          else if (S.noTime) { S.xpBonus = (S.xpBonus || 0) + 15; reward = "✨ XP โบนัสพิเศษ +15"; }
          else { S.left += 20; reward = "⏱️ เวลา +20 วินาที"; }
          S.xpBonus = (S.xpBonus || 0) + 15;
        }
        overlay(`<div class="ev-icon">${pct >= 0.5 ? "🎉" : "💪"}</div><h2>${pct >= 0.5 ? "เยี่ยมมาก!" : "ไม่เป็นไร"}</h2><p>${pct >= 0.5 ? reward + "<br>+15 XP" : "ไปต่อในด่านกันเลย"}</p>`, "ev-mini", "กลับไปที่ด่าน ▶", () => {
          A.header(`ด่าน ${S.i + 1} · ${S.s.sk.name}`); next();
        });
      };
      A.header(`${m.icon} โบนัส: ${m.name}`);
      G[m.g](ctx);
    });
  }

  function fail(why) {
    if (!S || S.over) return;
    S.over = true; clearInterval(S.tick);
    const i = S.i;
    A.logEvent({ kind: "stage", skill: { spell: "write", order: "write" }[S.s.sk.g] || S.s.sk.g, game: S.s.sk.g, stage: i, diff: S.s.diff,
      score: S.correct, total: S.correct + S.wrong, pct: S.correct + S.wrong ? Math.round(S.correct / (S.correct + S.wrong) * 100) : 0,
      stars: 0, passed: 0, xp: 0, note: why });
    A.stopTimers(); A.hush();
    document.querySelectorAll(".ev-wrap").forEach(e => e.remove());
    A.stageBar = null;
    A.header(`ด่าน ${i + 1}`);
    A.render(`
      <div class="card center pop-in result">
        <div class="mascot big shake">${A.MASCOT}</div>
        <h2>${why === "time" ? "⏱️ หมดเวลา!" : "💔 หัวใจหมดแล้ว!"}</h2>
        <p class="muted">ไม่เป็นไร ลองใหม่อีกครั้ง ด่านนี้ทำได้แน่นอน</p>
      </div>
      <div class="actions"><button class="btn big" id="retry">🔁 ลองอีกครั้ง</button><button class="btn alt" id="back">🗺️ แผนที่</button></div>`);
    A.sfx("bad");
    S = null;
    A.byId("retry").onclick = () => startStage(i);
    A.byId("back").onclick = home;
  }

  function finishStage(score, total) {
    const st = S; st.over = true; clearInterval(st.tick);
    A.stageBar = null; S = null;
    const lostH = st.startHearts - Math.min(st.startHearts, st.hearts), timeRatio = st.noTime ? 1 : st.left / st.limit;
    const stars = 1 + (lostH <= 1 ? 1 : 0) + (timeRatio >= 0.3 ? 1 : 0);
    const res = A.record({ kind: st.s.sk.g, diff: st.s.diff, score, total, stageKey: sKey(st.i), stars, xpMult: st.xpMult,
      key: `${A.me().level}:${st.s.diff}:${st.s.sk.g}:${st.s.sk.m || ""}` });
    if (st.xpBonus) { A.me().xp += st.xpBonus; A.save(); res.xp += st.xpBonus; }
    A.hush();
    // ผ่านด่านสุดท้ายของโลกครั้งแรก: มอบถ้วยรางวัล แล้ววาร์ปไปโลกถัดไป
    const w = (st.i + 1) % WORLD_SIZE === 0 ? (st.i + 1) / WORLD_SIZE - 1 : -1;
    const trophy = w >= 0 && giveTrophy(w) ? w : null;
    home({ celebrate: { i: st.i, stars, xp: res.xp, xpMult: st.xpMult, levelUp: res.levelUp, badges: res.newBadges,
      h: lostH <= 1, t: timeRatio >= 0.3, unlocked: true, trophy } });
  }


  // ---------- ห้องเรียน (ส่งความก้าวหน้าให้ครู) ----------
  function classroom() {
    const p = A.me();
    A.header("🏫 ห้องเรียน");
    const q = (p.syncQ || []).length;
    A.render(`
      <div class="card pop-in">
        ${p.classCode ? `
          <h2>${esc(p.className || "")}</h2>
          <p>รหัสห้อง <b class="code-tag">${esc(p.classCode)}</b></p>
          <p class="muted small">${q ? `มีผลการเล่นรอส่ง ${q} รายการ (จะส่งอัตโนมัติเมื่อมีอินเทอร์เน็ต)` : "ส่งผลการเล่นให้ครูครบแล้ว"}${p.lastSync ? "<br>ส่งล่าสุด " + new Date(p.lastSync).toLocaleString("th-TH") : ""}</p>
          <div class="actions"><button class="btn" id="syncNow">ส่งข้อมูลตอนนี้</button></div>
          <h2>ย้ายห้อง</h2>` : `<p class="muted">ใส่รหัสห้องจากครู เพื่อให้ครูเห็นความก้าวหน้าของ${esc(p.name)}</p>`}
        <input class="type-input left code-input" id="code" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="รหัสห้อง เช่น AB12CD">
        <div class="actions"><button class="btn" id="join">เข้าห้องเรียน</button></div>
      </div>
      <div class="actions"><button class="btn alt" id="back">🗺️ แผนที่</button></div>`);
    A.byId("back").onclick = home;
    const sn = A.byId("syncNow"); if (sn) sn.onclick = async () => { await A.flush(p); classroom(); A.toast("ส่งข้อมูลแล้ว"); };
    A.byId("join").onclick = async () => {
      const code = A.byId("code").value.trim(); if (!code) return A.toast("ใส่รหัสห้องก่อนนะ");
      const btn = A.byId("join"); btn.disabled = true; btn.textContent = "กำลังเชื่อม…";
      try { await A.joinClass(p, code); A.sfx("win"); A.toast(`เข้าห้อง ${p.className} แล้ว`); classroom(); }
      catch (e) { btn.disabled = false; btn.textContent = "เข้าห้องเรียน"; A.toast(e.status ? e.message : "เชื่อมต่อไม่ได้ ลองใหม่"); }
    };
  }

  // ---------- ทดสอบเสียง ----------
  function soundTest() {
    A.header("🔈 ทดสอบเสียง");
    const tts = window.speechSynthesis;
    const voices = A.enVoiceCount();
    const server = A.ttsMode() === "server";
    A.render(`
      <div class="card pop-in">
        <p>กดปุ่มด้านล่าง ควรได้ยิน <b>เสียงติ๊ง</b> แล้วตามด้วยเสียงพูด <b>"Hello! Can you hear me?"</b></p>
        <div class="actions"><button class="btn big" id="run">▶ ทดสอบ</button></div>
        <div class="stats one">
          <div><span>เสียงติ๊ง</span><b id="sBeep">-</b></div>
          <div><span>เสียงอ่าน</span><b id="sTts">-</b></div>
          <div><span>เสียงภาษาอังกฤษในเครื่อง</span><b>${tts ? voices + " เสียง" : "ไม่รองรับ"}</b></div>
          <div><span>ระบบเสียงอ่านที่ใช้</span><b>${server ? "เสียงจากเซิร์ฟเวอร์ (ต้องต่อเน็ต)" : "เสียงในเครื่อง"}</b></div>
        </div>
        ${server && A.ttsReason ? `<p class="muted small">เหตุผล: ${esc(A.ttsReason)}</p>` : ""}
        ${server && tts ? `<div class="actions"><button class="btn alt" id="devTts">🔁 ลองใช้เสียงในเครื่องอีกครั้ง</button></div>` : ""}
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
    const dev = A.byId("devTts"); if (dev) dev.onclick = () => { A.resetTts(); soundTest(); };
    A.byId("back").onclick = home;
  }


  // ---------- หน้าเลือกกิจกรรม (ฝึกทักษะ / มินิเกม) ----------
  // ---------- เรียนรู้คำศัพท์ (Learning): บัตรภาพจากในเกม แตะฟังเสียง ไม่มีคะแนน ----------
  function learn() {
    const L = A.L();
    A.header("📚 เรียนรู้คำศัพท์");
    A.render(`
      <div class="card slim"><p class="muted">เลือกหมวด แล้วแตะบัตรเพื่อฟังเสียงคำศัพท์</p></div>
      <div class="learn-topics">
        ${L.topics.map((t, k) => `<button class="learn-topic pop-in" style="animation-delay:${Math.min(k, 12) * 30}ms" data-t="${k}">
          ${A.img(t.cover, "lt-img")}<b>${esc(t.name)}</b><small>${t.words.length} คำ</small></button>`).join("")}
      </div>
      <div class="actions"><button class="btn alt" id="back">🗺️ แผนที่</button></div>`);
    A.$app.querySelectorAll("[data-t]").forEach(b => b.onclick = () => learnTopic(L.topics[+b.dataset.t]));
    A.byId("back").onclick = home;
  }
  function learnTopic(t, o = {}) {
    // o.then = ไปเล่นด่านต่อ · o.must = ต้องแตะฟังครบทุกบัตรก่อน (Beginner) · o.back = ปุ่มย้อนกลับ
    const heard = new Set(), n = t.words.length, key = learnKey(t);
    A.header(`📚 ${t.name}`);
    A.preload(t.words);
    A.render(`
      ${o.must ? `<div class="card slim center learn-must">🌱 เรียนคำศัพท์หมวดนี้ก่อนเล่นนะ · แตะฟังให้ครบทุกบัตร</div>` : ""}
      <div class="card slim center"><b>${esc(t.name)}</b> · ${n} คำ <span class="muted small">· แตะบัตรเพื่อฟัง · 🐢 ฟังช้า</span>
        <div class="learn-prog"><div id="lpFill" style="width:0%"></div><span id="lpTxt">ฟังแล้ว 0/${n}</span></div></div>
      <div class="learn-grid">
        ${t.words.map((w, k) => `<div class="learn-card pop-in" style="animation-delay:${Math.min(k, 16) * 25}ms" data-k="${k}">
          ${A.img(w, "lc-img")}<b class="lc-en">${esc(w.en)}</b><span class="lc-th">${esc(w.th)}</span>
          <button class="lc-slow" data-slow="${k}" aria-label="ฟังช้า">🐢</button></div>`).join("")}
      </div>
      <div class="actions">${o.then ? `<button class="btn big" id="ready" ${o.must ? "disabled" : ""}>พร้อมแล้ว เริ่มด่าน ▶</button>` : ""}
        <button class="btn alt" id="back">${o.back ? "◀ กลับ" : "◀ เลือกหมวด"}</button></div>`);
    const prog = () => {
      A.byId("lpFill").style.width = heard.size / n * 100 + "%";
      A.byId("lpTxt").textContent = heard.size >= n ? "✔ ฟังครบทุกคำแล้ว" : `ฟังแล้ว ${heard.size}/${n}`;
      if (heard.size >= n) {
        const p = A.me(); p.learned ||= [];
        if (!p.learned.includes(key)) { p.learned.push(key); A.save(); A.sfx("win"); }
        const r = A.byId("ready"); if (r) { r.disabled = false; r.classList.add("pulse-soft"); }
      }
    };
    A.$app.querySelectorAll(".learn-card").forEach(c => c.onclick = e => {
      const k = +c.dataset.k, w = t.words[k], slow = !!e.target.closest("[data-slow]");
      A.speak(w.en, slow);
      c.classList.remove("say"); void c.offsetWidth; c.classList.add("say", "heard");
      heard.add(k); prog();
    });
    const r = A.byId("ready"); if (r) r.onclick = () => { if (!r.disabled) o.then(); };
    A.byId("back").onclick = o.back || learn;
  }

  // ---------- ระดับผู้เล่น: Beginner / Amateur / Professional ----------
  const SKILLS = {
    beginner: { name: "Beginner", icon: "🌱", desc: "มือใหม่ · ต้องเรียนคำศัพท์ของหมวดก่อนเล่นด่านหมวดนั้น" },
    amateur: { name: "Amateur", icon: "🔥", desc: "พอได้ · ด่านที่ยากขึ้น ระบบจะถามว่าจะเรียนคำศัพท์ก่อนไหม" },
    pro: { name: "Professional", icon: "⚡", desc: "เก่งแล้ว · เล่นได้เลย เข้าโหมดเรียนรู้เองได้ทุกเมื่อ" }
  };
  const learnKey = t => `${A.me().level}:${t.id}`;
  const isLearned = t => (A.me().learned || []).includes(learnKey(t));
  const TIER_RANK = { easy: 0, medium: 1, hard: 2, veryhard: 3, hardest: 4 };
  function skillPicker(first) {
    const p = A.me();
    A.header("🎚️ ระดับผู้เล่น");
    A.render(`
      <div class="card center pop-in">
        <h2>${first ? `สวัสดี ${esc(p.name)}! ` : ""}คุณอยู่ระดับไหน?</h2>
        <p class="muted">เลือกระดับที่ตรงกับตัวเอง เปลี่ยนได้ทุกเมื่อที่เมนู ☰ → ระดับผู้เล่น</p>
      </div>
      <div class="skill-pick">
        ${Object.entries(SKILLS).map(([k, x], j) => `<button class="skill-opt pop-in ${p.skill === k ? "on" : ""}" style="animation-delay:${j * 70}ms" data-s="${k}">
          <span class="so-ico">${x.icon}</span><b>${x.name}</b><small>${x.desc}</small></button>`).join("")}
      </div>
      ${first ? "" : `<div class="actions"><button class="btn alt" id="back">🗺️ แผนที่</button></div>`}`);
    A.$app.querySelectorAll("[data-s]").forEach(b => b.onclick = () => {
      p.skill = b.dataset.s; A.save(); A.sfx("ok");
      A.toast(`ระดับผู้เล่น: ${SKILLS[p.skill].name}`); home();
    });
    const bk = A.byId("back"); if (bk) bk.onclick = home;
  }
  // เริ่มด่านตามระดับผู้เล่น
  function goStage(i) {
    const p = A.me(), s = stageInfo(i), t = s.topic;
    const play = () => startStage(i), learnFirst = must => learnTopic(t, { must, then: play, back: () => stageIntro(i) });
    if (p.skill === "beginner" && !isLearned(t)) return learnFirst(true);
    if (p.skill === "amateur" && i > 0 && TIER_RANK[s.tier] > TIER_RANK[tierOf(i - 1)]) {
      const el = document.createElement("div");
      el.className = "ev-wrap";
      el.innerHTML = `<div class="ev-card ev-mini"><div class="ev-icon">${s.T.icon}</div><h2>ด่านนี้ยากขึ้น!</h2>
        <p>ระดับ <b>${s.T.name}</b> · หมวด <b>${esc(t.name)}</b><br>อยากทบทวนคำศัพท์ก่อนเล่นไหม?</p>
        <div class="cel-btns"><button class="btn" id="aLearn">📚 เรียนก่อน</button><button class="btn alt" id="aPlay">▶ เล่นเลย</button></div></div>`;
      document.body.appendChild(el);
      el.querySelector("#aLearn").onclick = () => { el.remove(); learnFirst(false); };
      el.querySelector("#aPlay").onclick = () => { el.remove(); play(); };
      return;
    }
    play();
  }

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
    const tw = Math.max(0, ...(p.trophies || []).filter(k => k.startsWith(p.level + ":")).map(k => +k.split(":")[1] + 1));
    A.render(`
      <div class="card">
        <h2>🏆 ถ้วยรางวัลประจำโลก</h2>
        <div class="trophy-grid">
          ${Array.from({ length: Math.min(WORLDS.length, Math.max(3, tw + 1)) }, (_, w) => `<div class="trophy-cell ${hasTrophy(w) ? "got" : ""}">${trophyImg(w, "trophy-sm")}<b>${esc(worldName(w))}</b><small>${hasTrophy(w) ? "ได้รับแล้ว" : `ผ่านด่าน ${(w + 1) * WORLD_SIZE}`}</small></div>`).join("")}
        </div>
      </div>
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
  function result({ act, score, total, opts, back }) {
    const kind = act.g;
    const res = A.record({
      kind, diff: opts.diff, score, total,
      key: `${A.me().level}:${opts.diff}:${act.g}:${act.m || ""}`
    });
    const p = A.me(), lv = A.lvInfo(p.xp);
    const msg = ["ไม่เป็นไร ลองใหม่อีกครั้งนะ 💪", "ดีแล้ว! ฝึกอีกนิดนะ", "ดีมาก! เก่งขึ้นเยอะเลย", "สุดยอด! เก่งที่สุด!"][res.stars];
    A.header("สรุปผล");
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
      </div>
      <div class="actions">
        <button class="btn" id="again">🔁 เล่นอีกครั้ง</button>
        <button class="btn alt" id="back">📋 เลือกกิจกรรม</button>
      </div>`);
    A.sfx(res.stars >= 2 ? "win" : res.stars ? "ok" : "bad");
    if (res.stars >= 2 || res.levelUp || res.newBadges.length) A.confetti();
    A.byId("again").onclick = () => launch(act, opts, { back });
    A.byId("back").onclick = () => back ? back() : home();
  }

  A.byId("homeBtn").onclick = () => A.me() ? home() : profiles();
  A.byId("player").onclick = () => A.me() && home();
  const start = () => A.me() ? home() : profiles();
  A.boot ? A.boot(start) : start();
})();
