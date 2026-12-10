(() => {
  "use strict";

  const C = window.CONTENT;
  const $app = document.getElementById("app");
  const $title = document.getElementById("title");
  const $badge = document.getElementById("badge");
  const ROUND = 10;

  // ---------- storage ----------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  let level = store.get("esp-level", "p13");
  if (!C[level]) level = "p13";
  const progress = store.get("esp-progress", {});
  function saveBest(skill, mode, pct) {
    progress[level] ??= {};
    const key = skill + ":" + mode;
    if ((progress[level][key] ?? -1) < pct) progress[level][key] = pct;
    store.set("esp-progress", progress);
  }
  function bestOf(skill) {
    const p = progress[level] || {};
    const vals = Object.keys(p).filter(k => k.startsWith(skill + ":")).map(k => p[k]);
    return vals.length ? Math.max(...vals) : null;
  }

  // ---------- helpers ----------
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = (arr, n) => shuffle(arr).slice(0, n);
  function render(html) { $app.innerHTML = html; window.scrollTo(0, 0); }
  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2200);
  }
  function setHeader(title) { $title.textContent = title; $badge.textContent = C[level].name; }
  function bar(i, n) { return `<div class="progress"><div style="width:${(i / n) * 100}%"></div></div>`; }
  function starsFor(pct) { return pct >= 90 ? 3 : pct >= 70 ? 2 : pct >= 50 ? 1 : 0; }
  const starStr = n => "⭐".repeat(n) + "☆".repeat(3 - n);

  // ---------- sound effects ----------
  let actx;
  function sfx(ok) {
    try {
      actx ??= new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const notes = ok ? [660, 880] : [300, 220];
      notes.forEach((f, i) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.frequency.value = f; o.type = "sine";
        g.gain.setValueAtTime(0.15, actx.currentTime + i * 0.12);
        g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + i * 0.12 + 0.2);
        o.connect(g).connect(actx.destination);
        o.start(actx.currentTime + i * 0.12); o.stop(actx.currentTime + i * 0.12 + 0.22);
      });
    } catch {}
  }

  // ---------- text to speech ----------
  const tts = window.speechSynthesis;
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  let voice = null, unlocked = false, lastUtter = null, iosHintShown = false;
  function pickVoice() {
    if (!tts) return;
    const vs = tts.getVoices().filter(v => /^en[-_]US/i.test(v.lang));
    // iOS มีเสียงแปลก ๆ (Albert, Bubbles ฯลฯ) จึงเลือกเฉพาะเสียงมาตรฐาน ถ้าไม่มีให้ระบบเลือกเอง
    voice = vs.find(v => /samantha|google us|aria|jenny/i.test(v.name)) || (isIOS ? null : vs[0]) || null;
  }
  if (tts) {
    pickVoice();
    if (tts.addEventListener) tts.addEventListener("voiceschanged", pickVoice); else tts.onvoiceschanged = pickVoice;
    // iOS Safari ต้องเริ่มเสียงครั้งแรกจากการแตะของผู้ใช้โดยตรง
    const unlock = () => {
      if (unlocked) return;
      unlocked = true;
      try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; tts.speak(u); } catch {}
      try { actx ??= new (window.AudioContext || window.webkitAudioContext)(); actx.resume(); } catch {}
    };
    document.addEventListener("touchend", unlock, true);
    document.addEventListener("click", unlock, true);
  }
  function speak(text, slow) {
    if (!tts) { toast("เครื่องนี้ไม่รองรับการอ่านออกเสียง"); return; }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-US"; if (voice) u.voice = voice;
    u.rate = slow ? 0.55 : 0.85;
    lastUtter = u; // กัน Safari เก็บกวาดทิ้งก่อนพูดจบ
    if (isIOS && !iosHintShown) { iosHintShown = true; toast("ถ้าไม่มีเสียง: ปิดโหมดเงียบ (สวิตช์ข้างเครื่อง) และเพิ่มเสียง"); }
    if (tts.speaking || tts.pending) {
      tts.cancel();
      setTimeout(() => tts.speak(u), 80); // iOS ทิ้งคำพูดที่สั่งทันทีหลัง cancel
    } else {
      tts.resume();
      tts.speak(u);
    }
  }

  // ---------- speech recognition ----------
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const NUM = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve"];
  function norm(s) {
    return s.toLowerCase().replace(/[’']/g, "").replace(/\b(\d+)\b/g, (m, d) => NUM[+d] ?? d)
      .replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  }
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
  function similarity(target, heard) {
    const t = norm(target), h = norm(heard);
    if (!t || !h) return 0;
    if (t === h || (` ${h} `).includes(` ${t} `)) return 1;
    return Math.max(0, 1 - lev(t, h) / Math.max(t.length, h.length));
  }
  function listenOnce(onResult, onEnd) {
    const r = new SR();
    r.lang = "en-US"; r.interimResults = false; r.maxAlternatives = 5; r.continuous = false;
    let got = false;
    r.onresult = e => { got = true; onResult(Array.from(e.results[0]).map(a => a.transcript)); };
    r.onerror = e => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") toast("กรุณาอนุญาตให้ใช้ไมโครโฟน");
      else if (e.error === "no-speech") toast("ไม่ได้ยินเสียง ลองพูดอีกครั้ง");
      else if (e.error !== "aborted") toast("จับเสียงไม่สำเร็จ ลองใหม่");
    };
    r.onend = () => onEnd(got);
    try { r.start(); } catch { onEnd(false); }
    return r;
  }

  // ---------- home ----------
  const SKILLS = {
    listen: { th: "ฟัง", en: "Listening", ico: "🎧" },
    speak: { th: "พูด", en: "Speaking", ico: "🗣️" },
    read: { th: "อ่าน", en: "Reading", ico: "📖" },
    write: { th: "เขียน", en: "Writing", ico: "✍️" }
  };

  function home() {
    if (tts) tts.cancel();
    setHeader("ฝึกภาษาอังกฤษ 4 ทักษะ");
    render(`
      <h2>เลือกระดับชั้น</h2>
      <div class="levels">
        ${Object.keys(C).map(k => `<button class="level-btn ${k === level ? "active" : ""}" data-level="${k}">${esc(C[k].name)}</button>`).join("")}
      </div>
      <h2>เลือกทักษะ</h2>
      <div class="skills">
        ${Object.entries(SKILLS).map(([k, s]) => {
          const b = bestOf(k);
          return `<button class="skill ${k}" data-skill="${k}">
            <span class="ico">${s.ico}</span>
            <div class="name">${s.th}</div><div class="en">${s.en}</div>
            <div class="best">${b === null ? "ยังไม่เล่น" : "ดีที่สุด " + b + "%"}</div>
          </button>`;
        }).join("")}
      </div>
      ${!SR ? `<p class="footer-note">ทักษะการพูดต้องใช้ Chrome หรือ Safari จึงจะให้คะแนนอัตโนมัติได้</p>` : ""}
      <p class="footer-note"><button class="reset" id="resetBtn">ล้างคะแนนในเครื่องนี้</button></p>
    `);
    $app.querySelectorAll("[data-level]").forEach(b => b.onclick = () => { level = b.dataset.level; store.set("esp-level", level); home(); });
    $app.querySelectorAll("[data-skill]").forEach(b => b.onclick = () => menu(b.dataset.skill));
    document.getElementById("resetBtn").onclick = () => {
      if (confirm("ล้างคะแนนทั้งหมดในเครื่องนี้?")) { for (const k in progress) delete progress[k]; store.set("esp-progress", progress); home(); }
    };
  }

  function menu(skill) {
    const s = SKILLS[skill], L = C[level];
    setHeader(`${s.ico} ${s.th} (${s.en})`);
    const p = progress[level] || {};
    const best = mode => p[skill + ":" + mode] != null ? ` · ดีที่สุด ${p[skill + ":" + mode]}%` : "";
    let items = [];
    if (skill === "listen") items = [
      ["word", "ฟังคำศัพท์แล้วเลือกภาพ", "ฟังเสียงแล้วแตะภาพที่ถูกต้อง"],
      ["sentence", "ฟังประโยคแล้วเลือกข้อความ", "ฟังเสียงแล้วเลือกประโยคที่ได้ยิน"]
    ];
    if (skill === "speak") items = [
      ["word", "พูดคำศัพท์", "ฟังตัวอย่าง แล้วกดไมค์พูดตาม"],
      ["sentence", "พูดประโยค", "อ่านประโยคออกเสียงให้ชัด"]
    ];
    if (skill === "write") items = [
      ["spell", "สะกดคำ", level === "p13" ? "เรียงตัวอักษรให้เป็นคำ" : "พิมพ์คำศัพท์ให้ถูกต้อง"],
      ["order", "เรียงประโยค", "แตะคำเรียงให้เป็นประโยค"]
    ];
    if (skill === "read") items = L.passages.map((ps, i) => [String(i), `${ps.pic} ${ps.title}`, `${ps.questions.length} คำถาม`]);
    render(`
      <div class="submenu">
        ${items.map(([m, t, d]) => `<button data-mode="${m}">${esc(t)}<small>${esc(d)}${best(m)}</small></button>`).join("")}
      </div>
      <div class="actions"><button class="btn alt" id="back">⬅ กลับ</button></div>
    `);
    $app.querySelectorAll("[data-mode]").forEach(b => b.onclick = () => start(skill, b.dataset.mode));
    document.getElementById("back").onclick = home;
  }

  function start(skill, mode) {
    ({ listen: listenGame, speak: speakGame, read: readGame, write: writeGame })[skill](mode);
  }

  function result(skill, mode, score, total, again) {
    const pct = Math.round((score / total) * 100);
    saveBest(skill, mode, pct);
    const st = starsFor(pct);
    sfx(st >= 2);
    render(`
      <div class="card result center">
        <div class="big-pic">${st === 3 ? "🏆" : st === 2 ? "🎉" : st === 1 ? "👍" : "💪"}</div>
        <div class="stars">${starStr(st)}</div>
        <div class="score">${Math.round(score * 10) / 10} / ${total}</div>
        <p>${st === 3 ? "เก่งมาก!" : st === 2 ? "ดีมาก!" : st === 1 ? "ดีแล้ว ฝึกต่ออีกนิด" : "ไม่เป็นไร ลองใหม่อีกครั้งนะ"} (${pct}%)</p>
      </div>
      <div class="actions">
        <button class="btn" id="again">🔁 เล่นอีกครั้ง</button>
        <button class="btn alt" id="toMenu">📋 เลือกบทอื่น</button>
      </div>
    `);
    document.getElementById("again").onclick = again;
    document.getElementById("toMenu").onclick = () => menu(skill);
  }

  // ---------- LISTENING ----------
  function listenGame(mode) {
    const L = C[level];
    const pool = mode === "word" ? L.words : L.sentences;
    const qs = pick(pool, Math.min(ROUND, pool.length));
    let i = 0, score = 0;
    setHeader("🎧 ฟัง (Listening)");

    function next() {
      if (i >= qs.length) return result("listen", mode, score, qs.length, () => listenGame(mode));
      const target = qs[i];
      const others = pick(pool.filter(x => x !== target && x.pic !== target.pic), 3);
      const opts = shuffle([target, ...others]);
      const isWord = mode === "word";
      render(`
        ${bar(i, qs.length)}
        <div class="card center">
          <p class="muted">ข้อ ${i + 1}/${qs.length} — ${isWord ? "ฟังแล้วแตะภาพที่ถูกต้อง" : "ฟังแล้วเลือกประโยคที่ได้ยิน"}</p>
          <div class="play-row">
            <button class="btn big" id="play">🔊 ฟัง</button>
            <button class="btn alt" id="slow">🐢 ช้า</button>
          </div>
          <div class="feedback" id="fb"></div>
        </div>
        <div class="choices ${isWord ? "" : "one-col"}">
          ${opts.map((o, k) => `<button class="choice ${isWord ? "pic" : ""}" data-k="${k}">${isWord ? o.pic : esc(o.en)}</button>`).join("")}
        </div>
      `);
      const play = () => speak(target.en), slow = () => speak(target.en, true);
      document.getElementById("play").onclick = play;
      document.getElementById("slow").onclick = slow;
      setTimeout(play, 300);
      let done = false;
      $app.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        if (done) return;
        const o = opts[+b.dataset.k], fb = document.getElementById("fb");
        if (o === target) {
          done = true; b.classList.add("ok"); sfx(true); score++;
          fb.className = "feedback ok"; fb.textContent = `ถูกต้อง! ${target.en} = ${target.th}`;
          setTimeout(() => { i++; next(); }, 1400);
        } else {
          done = true; b.classList.add("bad"); sfx(false);
          $app.querySelectorAll(".choice")[opts.indexOf(target)].classList.add("ok");
          fb.className = "feedback bad"; fb.textContent = `คำตอบคือ ${target.en} (${target.th})`;
          speak(target.en);
          setTimeout(() => { i++; next(); }, 2200);
        }
      });
    }
    next();
  }

  // ---------- SPEAKING ----------
  function speakGame(mode) {
    const L = C[level];
    const pool = mode === "word" ? L.words : L.sentences;
    const qs = pick(pool, Math.min(8, pool.length));
    let i = 0, score = 0;
    setHeader("🗣️ พูด (Speaking)");

    function next() {
      if (i >= qs.length) return result("speak", mode, score, qs.length, () => speakGame(mode));
      const item = qs[i];
      let best = 0, rec = null;
      render(`
        ${bar(i, qs.length)}
        ${!SR ? `<div class="warn">เบราว์เซอร์นี้จับเสียงพูดไม่ได้ (ใช้ Chrome หรือ Safari) — ให้ครูหรือนักเรียนประเมินตนเองด้วยปุ่มดาวด้านล่าง</div>` : ""}
        <div class="card center">
          <p class="muted">ข้อ ${i + 1}/${qs.length} — ฟังตัวอย่าง แล้วพูดตาม</p>
          <div class="big-pic">${item.pic}</div>
          <div class="prompt">${esc(item.en)}</div>
          <div class="th">${esc(item.th)}</div>
          <div class="play-row">
            <button class="btn alt" id="play">🔊 ฟัง</button>
            <button class="btn alt" id="slow">🐢 ช้า</button>
          </div>
          <div class="play-row">
            ${SR ? `<button class="btn big mic" id="mic">🎤 กดแล้วพูด</button>`
              : `<button class="btn alt" data-self="1">⭐</button><button class="btn alt" data-self="2">⭐⭐</button><button class="btn alt" data-self="3">⭐⭐⭐</button>`}
          </div>
          <div class="stars" id="stars"></div>
          <div class="heard" id="heard"></div>
          <div class="feedback" id="fb"></div>
        </div>
        <div class="actions"><button class="btn" id="nextBtn">${i + 1 < qs.length ? "ข้อต่อไป ➡" : "ดูผล 🏁"}</button></div>
      `);
      const $stars = document.getElementById("stars"), $heard = document.getElementById("heard"), $fb = document.getElementById("fb");
      document.getElementById("play").onclick = () => speak(item.en);
      document.getElementById("slow").onclick = () => speak(item.en, true);
      setTimeout(() => speak(item.en), 300);
      const showStars = n => { $stars.textContent = starStr(n); };
      const mic = document.getElementById("mic");
      if (mic) mic.onclick = () => {
        if (rec) { rec.stop(); return; }
        if (tts) tts.cancel();
        mic.classList.add("rec"); mic.textContent = "⏺ กำลังฟัง… (แตะเพื่อหยุด)";
        rec = listenOnce(alts => {
          const sim = Math.max(...alts.map(a => similarity(item.en, a)));
          const st = starsFor(Math.round(sim * 100));
          best = Math.max(best, st);
          showStars(st);
          $heard.textContent = `ได้ยินว่า: "${alts[0]}"`;
          $fb.className = "feedback " + (st >= 2 ? "ok" : "bad");
          $fb.textContent = st === 3 ? "ยอดเยี่ยม! ออกเสียงชัดมาก" : st === 2 ? "ดีมาก! เกือบสมบูรณ์" : st === 1 ? "ใกล้แล้ว ลองฟังแล้วพูดอีกครั้ง" : "ลองฟังตัวอย่างแล้วพูดใหม่นะ";
          sfx(st >= 2);
        }, () => {
          rec = null; mic.classList.remove("rec"); mic.textContent = "🎤 พูดอีกครั้ง";
        });
      };
      $app.querySelectorAll("[data-self]").forEach(b => b.onclick = () => {
        best = +b.dataset.self; showStars(best);
        $app.querySelectorAll("[data-self]").forEach(x => x.classList.toggle("ok", x === b));
      });
      document.getElementById("nextBtn").onclick = () => {
        if (rec) rec.abort();
        score += best / 3; i++; next();
      };
    }
    next();
  }

  // ---------- READING ----------
  function readGame(mode) {
    const ps = C[level].passages[+mode];
    setHeader("📖 อ่าน (Reading)");
    const words = ps.text.split(/\s+/);
    let answered = 0, score = 0;
    render(`
      <div class="card">
        <div class="big-pic">${ps.pic}</div>
        <h2 class="center">${esc(ps.title)}</h2>
        <div class="passage">${words.map(w => `<span class="w" data-w="${esc(w.replace(/[^A-Za-z']/g, ""))}">${esc(w)}</span>`).join(" ")}</div>
        <p class="muted" style="font-size:.9rem">แตะคำเพื่อฟังเสียง</p>
        <div class="play-row">
          <button class="btn alt" id="readAll">🔊 ฟังทั้งเรื่อง</button>
          <button class="btn alt" id="toggleTh">🇹🇭 ดูคำแปล</button>
        </div>
        <p class="th toggle-th" id="thText" hidden>${esc(ps.th)}</p>
      </div>
      ${ps.questions.map((q, qi) => `
        <div class="card" data-q="${qi}">
          <div style="font-weight:700;font-size:1.15rem">${qi + 1}. ${esc(q.q)}</div>
          <div class="muted">${esc(q.th)}</div>
          <div class="choices one-col" style="margin-top:10px">
            ${q.choices.map((c, ci) => `<button class="choice" data-c="${ci}">${esc(c)}</button>`).join("")}
          </div>
        </div>`).join("")}
      <div id="done"></div>
    `);
    $app.querySelectorAll(".w").forEach(s => s.onclick = () => {
      if (!s.dataset.w) return;
      $app.querySelectorAll(".w.hl").forEach(x => x.classList.remove("hl"));
      s.classList.add("hl"); speak(s.dataset.w);
    });
    document.getElementById("readAll").onclick = () => speak(ps.text);
    document.getElementById("toggleTh").onclick = () => { const t = document.getElementById("thText"); t.hidden = !t.hidden; };
    $app.querySelectorAll("[data-q]").forEach(card => {
      const q = ps.questions[+card.dataset.q];
      let locked = false;
      card.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        if (locked) return; locked = true; answered++;
        const ok = +b.dataset.c === q.answer;
        if (ok) score++;
        b.classList.add(ok ? "ok" : "bad");
        if (!ok) card.querySelectorAll(".choice")[q.answer].classList.add("ok");
        sfx(ok);
        if (answered === ps.questions.length) {
          const d = document.getElementById("done");
          d.innerHTML = `<div class="actions"><button class="btn big">ดูผล 🏁</button></div>`;
          d.querySelector("button").onclick = () => result("read", mode, score, ps.questions.length, () => readGame(mode));
          d.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  // ---------- WRITING ----------
  function writeGame(mode) {
    setHeader("✍️ เขียน (Writing)");
    if (mode === "spell") return spellGame();
    return orderGame();
  }

  function spellGame() {
    const L = C[level];
    const pool = L.words.filter(w => /^[a-z]+$/i.test(w.en));
    const qs = pick(pool, Math.min(8, pool.length));
    const tilesMode = level === "p13";
    let i = 0, score = 0;

    function next() {
      if (i >= qs.length) return result("write", "spell", score, qs.length, spellGame);
      const item = qs[i], word = item.en.toLowerCase();
      let wrong = 0, done = false;
      render(`
        ${bar(i, qs.length)}
        <div class="card center">
          <p class="muted">ข้อ ${i + 1}/${qs.length} — ${tilesMode ? "แตะตัวอักษรเรียงให้เป็นคำ" : "พิมพ์คำภาษาอังกฤษ"}</p>
          <div class="big-pic">${item.pic}</div>
          <div class="th" style="font-size:1.2rem">${esc(item.th)}</div>
          <div class="play-row"><button class="btn alt" id="play">🔊 ฟัง</button></div>
          ${tilesMode
            ? `<div class="slots" id="slots">${[...word].map((_, k) => `<div class="slot" data-s="${k}"></div>`).join("")}</div>
               <div class="tiles" id="tiles"></div>`
            : `<input class="type-input" id="inp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${"_ ".repeat(word.length).trim()}">`}
          <div class="feedback" id="fb"></div>
        </div>
        <div class="actions">
          ${tilesMode ? `<button class="btn alt" id="clear">↩ ล้าง</button>` : `<button class="btn alt" id="hint">💡 ใบ้</button><button class="btn" id="check">✔ ตรวจ</button>`}
        </div>
      `);
      const fb = document.getElementById("fb");
      document.getElementById("play").onclick = () => speak(item.en);
      setTimeout(() => speak(item.en), 300);

      function finish(ok) {
        done = true;
        if (ok) { score += wrong === 0 ? 1 : 0.5; sfx(true); fb.className = "feedback ok"; fb.textContent = `ถูกต้อง! ${item.en}`; }
        else { sfx(false); fb.className = "feedback bad"; fb.textContent = `คำที่ถูกคือ ${item.en}`; }
        speak(item.en);
        setTimeout(() => { i++; next(); }, ok ? 1400 : 2400);
      }
      function wrongTry(reset) {
        wrong++; sfx(false);
        if (wrong >= 2) return finish(false);
        fb.className = "feedback bad"; fb.textContent = "ยังไม่ถูก ลองอีกครั้ง";
        reset();
      }

      if (tilesMode) {
        const letters = shuffle([...word]);
        const $tiles = document.getElementById("tiles");
        const slots = [...$app.querySelectorAll(".slot")];
        const filled = []; // indexes of tiles in slot order
        $tiles.innerHTML = letters.map((c, k) => `<button class="tile" data-t="${k}">${c}</button>`).join("");
        const tiles = [...$tiles.querySelectorAll(".tile")];
        const draw = () => {
          slots.forEach((s, k) => s.textContent = filled[k] != null ? letters[filled[k]] : "");
          tiles.forEach((t, k) => t.classList.toggle("used", filled.includes(k)));
        };
        const clear = () => { filled.length = 0; draw(); };
        tiles.forEach(t => t.onclick = () => {
          if (done || filled.includes(+t.dataset.t)) return;
          filled.push(+t.dataset.t); draw();
          if (filled.length === word.length) {
            const ans = filled.map(k => letters[k]).join("");
            if (ans === word) finish(true); else setTimeout(() => wrongTry(clear), 300);
          }
        });
        slots.forEach((s, k) => s.onclick = () => { if (!done && k < filled.length) { filled.splice(k); draw(); } });
        document.getElementById("clear").onclick = () => { if (!done) clear(); };
      } else {
        const inp = document.getElementById("inp");
        inp.focus();
        const check = () => {
          if (done) return;
          const v = inp.value.trim().toLowerCase();
          if (!v) return;
          if (v === word) finish(true); else wrongTry(() => { inp.value = ""; inp.focus(); });
        };
        document.getElementById("check").onclick = check;
        inp.onkeydown = e => { if (e.key === "Enter") check(); };
        document.getElementById("hint").onclick = () => {
          if (done) return;
          const cur = inp.value.toLowerCase();
          let k = 0; while (k < cur.length && cur[k] === word[k]) k++;
          inp.value = word.slice(0, Math.min(k + 1, word.length));
          wrong = Math.max(wrong, 0.5); // ใช้คำใบ้ = ได้ครึ่งคะแนน
          inp.focus();
        };
      }
    }
    next();
  }

  function orderGame() {
    const L = C[level];
    const qs = pick(L.sentences.filter(s => s.en.split(" ").length >= 2), Math.min(8, L.sentences.length));
    let i = 0, score = 0;

    function next() {
      if (i >= qs.length) return result("write", "order", score, qs.length, orderGame);
      const item = qs[i], parts = item.en.split(" ");
      let order = shuffle(parts.map((_, k) => k));
      for (let t = 0; t < 5 && order.every((v, k) => v === k); t++) order = shuffle(order);
      const placed = [];
      let wrong = 0, done = false;
      render(`
        ${bar(i, qs.length)}
        <div class="card center">
          <p class="muted">ข้อ ${i + 1}/${qs.length} — แตะคำเรียงให้เป็นประโยค</p>
          <div class="big-pic" style="font-size:3.6rem">${item.pic}</div>
          <div class="th" style="font-size:1.15rem">${esc(item.th)}</div>
          <div class="play-row"><button class="btn alt" id="play">🔊 ฟัง</button></div>
          <div class="slots" id="ans"></div>
          <div class="tiles" id="tiles">${order.map(k => `<button class="tile word" data-k="${k}">${esc(parts[k])}</button>`).join("")}</div>
          <div class="feedback" id="fb"></div>
        </div>
        <div class="actions"><button class="btn alt" id="clear">↩ ล้าง</button></div>
      `);
      const fb = document.getElementById("fb"), $ans = document.getElementById("ans");
      const tiles = [...$app.querySelectorAll("#tiles .tile")];
      document.getElementById("play").onclick = () => speak(item.en);
      const draw = () => {
        $ans.innerHTML = placed.map((k, p) => `<button class="slot word" data-p="${p}">${esc(parts[k])}</button>`).join("");
        tiles.forEach(t => t.classList.toggle("used", placed.includes(+t.dataset.k)));
        $ans.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { if (!done) { placed.splice(+b.dataset.p, 1); draw(); } });
      };
      const clear = () => { placed.length = 0; draw(); };
      const finish = ok => {
        done = true;
        if (ok) { score += wrong === 0 ? 1 : 0.5; sfx(true); fb.className = "feedback ok"; fb.textContent = "ถูกต้อง!"; }
        else { sfx(false); fb.className = "feedback bad"; fb.textContent = `ประโยคที่ถูก: ${item.en}`; }
        speak(item.en);
        setTimeout(() => { i++; next(); }, ok ? 1600 : 2800);
      };
      tiles.forEach(t => t.onclick = () => {
        if (done || placed.includes(+t.dataset.k)) return;
        placed.push(+t.dataset.k); draw();
        if (placed.length === parts.length) {
          // เทียบเป็นข้อความ เพราะคำซ้ำกันสลับตำแหน่งได้
          const ok = placed.map(k => parts[k]).join(" ") === item.en;
          if (ok) return finish(true);
          wrong++; sfx(false);
          if (wrong >= 2) return finish(false);
          fb.className = "feedback bad"; fb.textContent = "ยังไม่ถูก ลองอีกครั้ง";
          setTimeout(clear, 600);
        }
      });
      document.getElementById("clear").onclick = () => { if (!done) clear(); };
    }
    next();
  }

  document.getElementById("homeBtn").onclick = home;
  home();
})();
