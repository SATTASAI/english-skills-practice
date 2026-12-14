// มินิเกม: จับคู่บัตร, เป่าลูกโป่ง, คำหล่นจากฟ้า, ตอบไวจับเวลา, หาคำศัพท์
(() => {
  "use strict";
  const A = window.App, G = A.games, { esc, shuffle, pick } = A;
  const uniqPics = arr => { const seen = new Set(); return arr.filter(w => !seen.has(w.pic) && seen.add(w.pic)); };
  const poolOf = (ctx, n, filter = () => true) => {
    let p = uniqPics(ctx.words.filter(filter));
    if (p.length < n) p = uniqPics(ctx.words.concat(A.shuffle(ctx.allWords)).filter(filter));
    return p;
  };

  // ---------- จับคู่บัตร ----------
  G.memory = ctx => {
    const pairs = (ctx.short ? { easy: 3, medium: 4, hard: 5 } : { easy: 4, medium: 6, hard: 8 })[ctx.diff] + Math.min(2, Math.floor(((ctx.boost || 1) - 1) * 5)); // EP สูง บัตรมากขึ้น
    const words = pick(poolOf(ctx, pairs), pairs);
    const cards = shuffle(words.flatMap((w, id) => [{ id, face: A.img(w), pic: true, w }, { id, face: w.en, pic: false, w }]));
    let open = [], matched = 0, moves = 0, wrong = null, t0 = Date.now();
    A.render(A.shell(`
      <div class="card center pop-in"><p class="muted">เปิดบัตรจับคู่ <b>ภาพ</b> กับ <b>คำศัพท์</b></p>
        <div class="stat-row"><span>🔁 <b id="moves">0</b> ครั้ง</span><span>⏱️ <b id="clock">0</b> วิ</span><span>✅ <b id="pairs">0</b>/${pairs}</span></div></div>
      <div class="mem-grid ${pairs > 6 ? "g4" : pairs > 4 ? "g4" : "g4"}">
        ${cards.map((c, k) => `<button class="mem" data-k="${k}"><span class="back"><i></i></span><span class="front ${c.pic ? "pic" : "txt"}">${c.pic ? c.face : esc(c.face)}</span></button>`).join("")}
      </div>`, { i: 0, n: 1, info: "🧠 จับคู่บัตร" }));
    A.every(() => { const c = A.byId("clock"); if (c) c.textContent = Math.floor((Date.now() - t0) / 1000); }, 1000);
    const els = [...A.$app.querySelectorAll(".mem")];
    const setBar = () => { const b = A.$app.querySelector(".progress > div"); if (b) b.style.width = (matched / pairs * 100) + "%"; };
    els.forEach(el => el.onclick = () => {
      const k = +el.dataset.k, c = cards[k];
      if (el.classList.contains("done") || (el.classList.contains("open") && !(wrong && wrong.ks.includes(k)))) return;
      // คู่ที่ผิดยังเปิดค้างอยู่: แตะใบใหม่ได้ทันที ไม่ต้องรอให้คว่ำเอง
      if (wrong) { clearTimeout(wrong.t); wrong.ks.forEach(x => els[x].classList.remove("open")); wrong = null; }
      el.classList.add("open");
      // ให้ภาพพลิกขึ้นจอก่อน แล้วค่อยสั่งอ่านคำ (iPhone หยุด/เริ่มเสียงอ่านแล้วหน้าจอค้างชั่วครู่) · บัตรคำใช้เสียงอ่านแทนเสียงพลิก ไม่ให้เสียงชนกัน
      if (c.pic) A.sfx("flip");
      else requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(() => { if (el.isConnected) A.speak(c.w.en); }, 0)));
      open.push(k);
      if (open.length < 2) return;
      moves++; A.byId("moves").textContent = moves;
      const [a, b] = open; open = [];
      if (cards[a].id === cards[b].id) {
        matched++; A.byId("pairs").textContent = matched; setBar();
        [els[a], els[b]].forEach(e => e.classList.add("done"));
        if (cards[b].pic) A.sfx("ok"); // ใบล่าสุดเป็นบัตรคำ = กำลังอ่านคำอยู่ ไม่เล่นเสียงซ้อน
        A.react(true, `${cards[a].w.en} = ${cards[a].w.th}`); A.floatText("+1", els[b]);
        if (matched === pairs) A.later(() => ctx.done(Math.round(pairs * Math.min(1, pairs * 1.75 / moves)), pairs), 600);
      } else {
        wrong = { ks: [a, b], t: A.later(() => { els[a].classList.remove("open"); els[b].classList.remove("open"); wrong = null; }, 900) };
      }
    });
  };

  // ---------- เป่าลูกโป่งฟังคำ ----------
  G.balloon = ctx => {
    const rounds = ctx.short ? 4 : 8, count = { easy: 3, medium: 4, hard: 5 }[ctx.diff], dur = { easy: 9, medium: 7, hard: 5.5 }[ctx.diff] / (ctx.boost || 1);
    const showText = ctx.diff === "hard";
    const pool = poolOf(ctx, count + 2);
    const colors = ["#ff6b6b", "#ffd93d", "#6bcb77", "#4d96ff", "#c77dff", "#ff9f45", "#ff8fab"];
    const nextTarget = A.deck(pool); // คำเป้าหมายไม่ซ้ำกันในแต่ละรอบ
    let r = 0, score = 0;
    const next = () => {
      if (r >= rounds) return ctx.done(score, rounds);
      const target = nextTarget(), opts = shuffle([target, ...pick(pool.filter(x => x !== target), count - 1)]);
      let over = false;
      A.render(A.shell(`
        <div class="card center pop-in slim">
          <div class="play-row"><button class="btn big pulse-soft" id="play">🔊 ฟังอีกครั้ง</button></div>
          <p class="muted small">แตะลูกโป่งที่ตรงกับคำที่ได้ยิน ก่อนมันลอยหนีไป!</p>
        </div>
        <div class="sky" id="sky">
          ${opts.map((o, k) => {
            const left = 4 + (k * (92 / count)) + Math.random() * 4;
            return `<button class="balloon" data-k="${k}" style="left:${left}%;background:${colors[(k + r) % colors.length]};animation-duration:${dur + Math.random()}s;animation-delay:${(Math.random() * .8).toFixed(2)}s">
              <span class="${showText ? "btxt" : "bpic"}">${showText ? esc(o.en) : A.img(o)}</span></button>`;
          }).join("")}
        </div>`, { i: r, n: rounds, info: `🎈 รอบ ${r + 1}/${rounds} · คะแนน ${score}` }));
      A.byId("play").onclick = () => A.speak(target.en);
      A.later(() => A.speak(target.en), 60);
      const bs = [...A.$app.querySelectorAll(".balloon")];
      const end = (ok, msg) => {
        if (over) return; over = true;
        if (ok) { score++; A.sfx("ok"); } else A.sfx("bad");
        A.react(ok, msg);
        bs.forEach(b => b.style.animationPlayState = "paused");
        A.later(() => { r++; next(); }, ok ? 600 : 1300);
      };
      bs.forEach(b => {
        const o = opts[+b.dataset.k];
        b.onclick = () => {
          if (over) return;
          b.classList.add("popped"); A.sfx("pop");
          if (o === target) { A.floatText("+1", b); end(true, `${target.en} = ${target.th}`); }
          else { const t = bs[opts.indexOf(target)]; t.classList.add("hint"); end(false, `คำนั้นคือ ${target.en} (${target.th})`); }
        };
        b.addEventListener("animationend", () => { if (o === target && !over) end(false, `ลอยหนีไปแล้ว! คำคือ ${target.en}`); });
      });
    };
    next();
  };

  // ---------- คำหล่นจากฟ้า ----------
  G.falling = ctx => {
    const B = ctx.boost || 1, c0 = { easy: { every: 3400, fall: 13000 }, medium: { every: 2600, fall: 10000 }, hard: { every: 2000, fall: 8500 } }[ctx.diff];
    const cfg = { every: c0.every / B, fall: c0.fall / B }; // EP สูง คำหล่นเร็วขึ้น
    const pool = poolOf(ctx, 8, w => /^[a-z ]+$/i.test(w.en));
    const nextWord = A.deck(pool); // คำไม่วนซ้ำจนกว่าจะครบทุกคำ
    const TIME = ctx.short ? 30 : 60;
    let lives = 3, cleared = 0, missed = 0, left = TIME, items = [], over = false, last = 0, spawnAt = 0, lastH = 0;
    // จอเกมแบบเต็มหน้าจอที่ "ยึด" ตามพื้นที่ที่มองเห็นจริง: แป้นพิมพ์เปิดแล้วสนามหดลงอยู่เหนือแป้นพิมพ์ ไม่เลื่อนหนีจอ
    A.render(`
      <div class="fall-wrap" id="fallWrap">
        <div class="fall-hud">
          <span>⏱️ <b id="tleft">${TIME}</b></span><span id="lives">❤️❤️❤️</span><span>⭐ <b id="sc">0</b></span>
          <button class="fall-quit" id="fallQuit" aria-label="จบเกม">จบ</button>
        </div>
        <div class="field" id="field"><div class="fall-hint">${ctx.diff === "hard" ? "ดูภาพ + คำแปล แล้วพิมพ์คำภาษาอังกฤษ" : "พิมพ์คำให้ทันก่อนตกถึงพื้น"}</div></div>
        <div class="fall-dock">
          <input class="type-input" id="inp" placeholder="พิมพ์คำที่เห็น" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done">
        </div>
      </div>`);
    A.header("🌧️ คำหล่นจากฟ้า");
    const wrap = A.byId("fallWrap"), field = A.byId("field"), inp = A.byId("inp"), vv = window.visualViewport;
    const fit = () => {
      if (!wrap.isConnected) return;
      wrap.style.top = (vv ? vv.offsetTop : 0) + "px";
      wrap.style.height = (vv ? vv.height : innerHeight) + "px";
    };
    fit();
    document.body.classList.add("fall-lock");
    if (vv) { vv.addEventListener("resize", fit); vv.addEventListener("scroll", fit); }
    window.addEventListener("resize", fit);
    const prevLeave = A.onLeave;
    A.onLeave = () => {
      prevLeave && prevLeave();
      document.body.classList.remove("fall-lock");
      if (vv) { vv.removeEventListener("resize", fit); vv.removeEventListener("scroll", fit); }
      window.removeEventListener("resize", fit);
    };
    inp.focus({ preventScroll: true });
    field.onclick = () => inp.focus({ preventScroll: true }); // แตะสนามเพื่อเปิดแป้นพิมพ์อีกครั้ง
    A.byId("fallQuit").onclick = () => finish();
    const H = () => field.clientHeight;
    const spawn = () => {
      const w = nextWord(p => items.some(it => it.w === p)); if (!w || items.some(it => it.w === w)) return;
      const el = document.createElement("div");
      el.className = "drop";
      el.innerHTML = ctx.diff === "hard" ? `<span class="dpic">${A.img(w)}</span><span class="dth">${esc(w.th)}</span>`
        : ctx.diff === "medium" ? `<span class="dtxt">${esc(w.en)}</span>` : `<span class="dpic">${A.img(w)}</span><span class="dtxt">${esc(w.en)}</span>`;
      el.style.left = (4 + Math.random() * 56) + "%";
      field.appendChild(el);
      items.push({ w, el, y: -50 });
    };
    const lose = it => {
      it.el.classList.add("splat"); setTimeout(() => it.el.remove(), 400);
      missed++; lives--; A.sfx("bad"); A.react(false, `${it.w.en} = ${it.w.th}`);
      // ล้างคำที่พิมพ์ค้างไว้ ถ้าไม่ได้ขึ้นต้นตรงกับคำอื่นที่ยังหล่นอยู่ จะได้พิมพ์คำต่อไปได้เลยไม่ต้องลบ
      const v = inp.value.trim().toLowerCase();
      if (v && !items.some(x => x.w.en.toLowerCase().startsWith(v))) inp.value = "";
      A.byId("lives").textContent = "❤️".repeat(Math.max(lives, 0)) + "🤍".repeat(3 - Math.max(lives, 0));
      if (lives <= 0) finish();
    };
    const finish = () => {
      if (over) return; over = true; inp.blur();
      const total = Math.max(cleared + missed + items.length, 1);
      A.later(() => { A.onLeave && A.onLeave(); A.onLeave = null; ctx.done(cleared, total); }, 700);
    };
    inp.addEventListener("input", () => {
      const v = inp.value.trim().toLowerCase(); if (!v) return;
      const hit = items.find(it => it.w.en.toLowerCase() === v);
      if (hit) {
        items = items.filter(x => x !== hit);
        hit.el.classList.add("burst"); setTimeout(() => hit.el.remove(), 350);
        cleared++; A.byId("sc").textContent = cleared; inp.value = "";
        A.sfx("ok"); A.speak(hit.w.en); A.react(true);
      }
    });
    inp.addEventListener("keydown", e => { if (e.key === "Enter" && inp.value.trim()) { A.sfx("bad"); inp.classList.add("shake"); setTimeout(() => inp.classList.remove("shake"), 400); } });
    A.every(() => { if (over) return; left--; const t = A.byId("tleft"); if (t) t.textContent = left; if (left <= 0) finish(); }, 1000);
    A.raf(t => {
      if (over) return false;
      const dt = last ? Math.min(t - last, 50) : 16; last = t;
      if (t >= spawnAt) { spawn(); spawnAt = t + cfg.every; }
      const h = H(), speed = (h + 60) / cfg.fall;
      // แป้นพิมพ์เปิด/ปิดแล้วสนามเปลี่ยนความสูง: ย่อ/ขยายตำแหน่งคำตามสัดส่วน ไม่ให้คำตกถึงพื้นทันที
      if (lastH && h !== lastH) items.forEach(it => { it.y = it.y * h / lastH; });
      lastH = h;
      for (const it of items.slice()) {
        it.y += speed * dt; it.el.style.transform = `translateY(${it.y}px)`;
        if (it.y > h - 40) { items = items.filter(x => x !== it); lose(it); if (over) return false; }
      }
    });
  };

  // ---------- ตอบไวจับเวลา ----------
  G.quiz = ctx => {
    const nChoice = { easy: 3, medium: 4, hard: 4 }[ctx.diff], target = ({ easy: 8, medium: 10, hard: 12 }[ctx.diff]) / (ctx.short ? 2 : 1);
    const TIME = Math.round((ctx.short ? 30 : 60) / (ctx.boost || 1)), pool = poolOf(ctx, 6), nextQ = A.deck(pool); // EP สูง เวลาสั้นลง
    // เวลาคงที่ไม่มีการเพิ่ม · คอมโบเพิ่ม "คะแนน" แทน: ตอบถูกปกติ +1, คอมโบ 3 ข้อขึ้นไป +2, 6 ข้อขึ้นไป +3
    let left = TIME, points = 0, correct = 0, answered = 0, combo = 0, bestCombo = 0, over = false, q = 0;
    const gainOf = c => c >= 6 ? 3 : c >= 3 ? 2 : 1;
    const finish = () => {
      if (over) return; over = true;
      // คะแนนรวม (รวมโบนัสคอมโบ) ใช้คิดดาว เต็มได้ไม่เกินจำนวนข้อเป้าหมาย
      const total = Math.max(answered, target);
      A.later(() => ctx.done(Math.min(points, total), total), 500);
    };
    const ask = () => {
      if (over) return;
      const t = nextQ();
      const others = pick(pool.filter(x => x !== t && x.th !== t.th), nChoice - 1);
      const opts = shuffle([t, ...others]);
      const type = q++ % 2; // 0 = ภาพ→อังกฤษ, 1 = อังกฤษ→ไทย
      A.byId("qbox").innerHTML = `
        <div class="card center pop-in">
          ${type === 0 ? `<div class="big-pic">${A.img(t)}</div><p class="muted">คำนี้ภาษาอังกฤษคือ?</p>`
            : `<div class="prompt">${esc(t.en)}</div><p class="muted">แปลว่าอะไร?</p>`}
        </div>
        <div class="choices ${nChoice === 3 ? "one-col" : ""}">
          ${opts.map((o, k) => `<button class="choice" data-k="${k}">${esc(type === 0 ? o.en : o.th)}</button>`).join("")}
        </div>`;
      if (type === 1) A.speak(t.en);
      let done = false;
      A.byId("qbox").querySelectorAll(".choice").forEach(b => b.onclick = () => {
        if (done || over) return; done = true; answered++;
        const ok = opts[+b.dataset.k] === t;
        b.classList.add(ok ? "ok" : "bad");
        let gained = 0;
        if (ok) {
          combo++; correct++; bestCombo = Math.max(bestCombo, combo);
          gained = gainOf(combo); points += gained; A.sfx("ok");
          A.floatText(gained > 1 ? `+${gained} 🔥` : "+1", b);
        }
        else {
          combo = 0; A.sfx("bad");
          A.byId("qbox").querySelectorAll(".choice")[opts.indexOf(t)].classList.add("ok");
          if (ctx.diff === "hard") left = Math.max(0, left - 5);
        }
        A.react(ok, ok ? (combo === 3 ? "คอมโบ 3! คะแนน ×2" : combo === 6 ? "คอมโบ 6! คะแนน ×3" : undefined) : `${t.en} = ${t.th}`);
        A.byId("qsc").textContent = points; A.byId("combo").textContent = combo;
        const mult = A.byId("qmult"); if (mult) { mult.textContent = combo >= 3 ? `×${gainOf(combo)}` : ""; }
        A.later(ask, ok ? 280 : 900);
      });
    };
    A.render(`
      <div class="hud">
        <div class="progress timer"><div id="tbar" style="width:100%"></div></div>
        <div class="stat-row big"><span>⏱️ <b id="tleft">${TIME}</b></span><span>⭐ <b id="qsc">0</b></span><span>🔥 <b id="combo">0</b> <b class="qmult" id="qmult"></b></span></div>
      </div>
      <div id="qbox"></div>
      ${A.mascotHTML(ctx.diff === "hard" ? "ตอบผิดเสียเวลา 5 วินาที · คอมโบ 3 ข้อ คะแนน ×2" : "ตอบถูกติดกัน 3 ข้อ คะแนน ×2, 6 ข้อ ×3!")}`);
    A.header("⚡ ตอบไวจับเวลา");
    A.every(() => {
      if (over) return; left--;
      const tl = A.byId("tleft"); if (tl) tl.textContent = Math.max(left, 0);
      const tb = A.byId("tbar"); if (tb) tb.style.width = Math.max(0, Math.min(100, left / TIME * 100)) + "%";
      if (left <= 0) finish();
    }, 1000);
    ask();
  };

  // ---------- หาคำศัพท์ ----------
  G.wordsearch = ctx => {
    const size = (ctx.short ? { easy: 6, medium: 7, hard: 8 } : { easy: 7, medium: 9, hard: 10 })[ctx.diff], count = (ctx.short ? { easy: 3, medium: 4, hard: 5 } : { easy: 5, medium: 6, hard: 8 })[ctx.diff];
    const dirs = { easy: [[0, 1]], medium: [[0, 1], [1, 0]], hard: [[0, 1], [1, 0], [1, 1], [0, -1], [-1, 0], [-1, 1]] }[ctx.diff];
    const cand = shuffle(poolOf(ctx, count, w => /^[a-z]+$/i.test(w.en) && w.en.length <= size && w.en.length >= 3));
    const grid = Array.from({ length: size }, () => Array(size).fill(""));
    const placed = [];
    for (const w of cand) {
      if (placed.length >= count) break;
      const word = w.en.toUpperCase();
      for (let tries = 0; tries < 150; tries++) {
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        const r0 = Math.floor(Math.random() * size), c0 = Math.floor(Math.random() * size);
        const rEnd = r0 + dr * (word.length - 1), cEnd = c0 + dc * (word.length - 1);
        if (rEnd < 0 || rEnd >= size || cEnd < 0 || cEnd >= size) continue;
        let fit = true;
        for (let k = 0; k < word.length; k++) { const ch = grid[r0 + dr * k][c0 + dc * k]; if (ch && ch !== word[k]) { fit = false; break; } }
        if (!fit) continue;
        const cells = [];
        for (let k = 0; k < word.length; k++) { grid[r0 + dr * k][c0 + dc * k] = word[k]; cells.push((r0 + dr * k) * size + c0 + dc * k); }
        placed.push({ w, word, cells, found: false });
        break;
      }
    }
    const AZ = "ABCDEFGHIJKLMNOPRSTUW";
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = AZ[Math.floor(Math.random() * AZ.length)];
    const t0 = Date.now();
    let first = null, foundN = 0;
    A.render(A.shell(`
      <div class="card center slim"><p class="muted small">แตะตัวอักษร <b>ตัวแรก</b> แล้วแตะ <b>ตัวสุดท้าย</b> ของคำ${ctx.diff === "hard" ? " (มีทั้งแนวตั้ง แนวนอน แนวทแยง และย้อนกลับ)" : ctx.diff === "medium" ? " (แนวนอนและแนวตั้ง)" : " (แนวนอน)"}</p>
        <div class="stat-row"><span>⏱️ <b id="clock">0</b> วิ</span><span>✅ <b id="fnd">0</b>/${placed.length}</span></div></div>
      <div class="ws-grid" style="grid-template-columns:repeat(${size},1fr)">
        ${grid.flat().map((ch, k) => `<button class="ws-cell" data-k="${k}">${ch}</button>`).join("")}
      </div>
      <div class="ws-list">${placed.map((p, k) => `<span class="ws-item" data-w="${k}">${A.img(p.w, "mini")} ${ctx.diff === "hard" ? esc(p.w.th) : esc(p.w.en)}</span>`).join("")}</div>
      <div class="actions"><button class="btn alt" id="giveup">🏳️ ยอมแพ้ / ดูผล</button></div>`, { i: 0, n: 1, info: "🔍 หาคำศัพท์" }));
    A.every(() => { const c = A.byId("clock"); if (c) c.textContent = Math.floor((Date.now() - t0) / 1000); }, 1000);
    const cells = [...A.$app.querySelectorAll(".ws-cell")];
    const finish = () => ctx.done(foundN, placed.length);
    A.byId("giveup").onclick = () => {
      placed.filter(p => !p.found).forEach(p => p.cells.forEach(k => cells[k].classList.add("reveal")));
      A.later(finish, 1500);
    };
    cells.forEach(el => el.onclick = () => {
      const k = +el.dataset.k;
      if (first === null) { first = k; el.classList.add("sel"); A.sfx("pop"); return; }
      if (first === k) { el.classList.remove("sel"); first = null; return; }
      const r1 = Math.floor(first / size), c1 = first % size, r2 = Math.floor(k / size), c2 = k % size;
      const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1), len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1;
      cells[first].classList.remove("sel");
      const straight = r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1);
      first = null;
      if (!straight) { A.sfx("bad"); return; }
      const path = Array.from({ length: len }, (_, t) => (r1 + dr * t) * size + c1 + dc * t);
      const key = path.slice().sort((a, b) => a - b).join(",");
      const hit = placed.find(p => !p.found && p.cells.slice().sort((a, b) => a - b).join(",") === key);
      if (hit) {
        hit.found = true; foundN++;
        path.forEach(c => cells[c].classList.add("found", "f" + (foundN % 6)));
        A.$app.querySelector(`[data-w="${placed.indexOf(hit)}"]`).classList.add("done");
        A.byId("fnd").textContent = foundN;
        const bar = A.$app.querySelector(".progress > div"); if (bar) bar.style.width = (foundN / placed.length * 100) + "%";
        A.sfx("ok"); A.speak(hit.w.en); A.react(true, `${hit.w.en} = ${hit.w.th}`);
        if (foundN === placed.length) A.later(finish, 1200);
      } else {
        path.forEach(c => { cells[c].classList.add("miss"); setTimeout(() => cells[c].classList.remove("miss"), 400); });
        A.sfx("bad");
      }
    });
  };
})();
