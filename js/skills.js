// 4 ทักษะหลัก: ฟัง พูด อ่าน เขียน
(() => {
  "use strict";
  const A = window.App, { esc, shuffle, pick } = A;
  const G = A.games = {};
  const playRow = (slow = true) => `<div class="play-row"><button class="btn big pulse-soft" id="play">🔊 ฟัง</button>${slow ? `<button class="btn alt" id="slow">🐢 ช้า</button>` : ""}</div>`;
  function bindPlay(text, auto = true) {
    A.byId("play").onclick = () => A.speak(text);
    const s = A.byId("slow"); if (s) s.onclick = () => A.speak(text, true);
    if (auto) A.later(() => A.speak(text), 60);
  }
  const hooks = ctx => [ctx.gate || ((f) => f()), ctx.answer || (() => {})];
  const fb = (ok, msg) => { const f = A.byId("fb"); if (f) { f.className = "feedback " + (ok ? "ok" : "bad"); f.textContent = msg; } };

  // ---------- ฟัง ----------
  G.listen = (ctx, mode) => {
    const isWord = mode !== "sentence";
    const pool = isWord ? ctx.words : ctx.sentences;
    const nChoice = isWord ? { easy: 3, medium: 4, hard: 6 }[ctx.diff] : { easy: 3, medium: 4, hard: 4 }[ctx.diff];
    const qs = pick(pool, Math.min(isWord ? 8 : 6, pool.length));
    qs.forEach(q => ctx.used && ctx.used.add(q.en));
    const extra = isWord ? ctx.allWords : ctx.allSentences;
    const [gate, ans] = hooks(ctx);
    let i = 0, score = 0;
    const next = () => {
      if (i >= qs.length) return ctx.done(score, qs.length);
      const target = qs[i];
      let others = pick(pool.filter(x => x !== target && x.pic !== target.pic && x.en !== target.en), nChoice - 1);
      if (others.length < nChoice - 1) others = others.concat(pick(extra.filter(x => x !== target && x.pic !== target.pic && !others.includes(x)), nChoice - 1 - others.length));
      const opts = shuffle([target, ...others]);
      A.render(A.shell(`
        <div class="card center pop-in">
          <p class="muted">${isWord ? "ฟังแล้วแตะภาพที่ถูกต้อง" : "ฟังแล้วเลือกประโยคที่ได้ยิน"}</p>
          ${playRow(ctx.diff !== "hard")}
          <div class="feedback" id="fb"></div>
        </div>
        <div class="choices ${isWord ? (nChoice > 4 ? "three" : "") : "one-col"}">
          ${opts.map((o, k) => `<button class="choice ${isWord ? "pic" : ""} pop-in" style="animation-delay:${k * 25}ms" data-k="${k}">${isWord ? A.img(o) : esc(o.en)}</button>`).join("")}
        </div>`, { i, n: qs.length, info: `ข้อ ${i + 1}/${qs.length}` }));
      bindPlay(target.en);
      let done = false;
      A.$app.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        if (done) return; done = true;
        const ok = opts[+b.dataset.k] === target;
        b.classList.add(ok ? "ok" : "bad");
        if (ok) { score++; A.sfx("ok"); A.floatText("+1", b); fb(true, `${target.en} = ${target.th}`); }
        else { A.sfx("bad"); A.$app.querySelectorAll(".choice")[opts.indexOf(target)].classList.add("ok"); fb(false, `คำตอบคือ ${target.en} (${target.th})`); A.speak(target.en); }
        A.react(ok); ans(ok);
        A.later(() => { i++; gate(next, i, qs.length); }, ok ? 650 : 1500);
      });
    };
    next();
  };

  // ---------- พูด ----------
  // พูดคำศัพท์ = มินิเกมหลอดพลัง: เปิดไมค์ค้างแล้วพูดคำเดิมรัว ๆ ถูก/ใกล้เคียงหลอดขึ้น ผิดหลอดลด
  // เต็มแล้วระเบิด → คำใหม่ ครบ 5 คำ = ผ่าน (ไม่แสดงตัวเลขแต้ม)
  const speakBar = ctx => {
    const MAX = 150, WORDS = 5, GAIN = { good: 25, near: 15, bad: -15 };
    const th = { easy: [35, 55], medium: [45, 65], hard: [55, 75] }[ctx.diff];
    const grade = pct => pct >= th[1] ? "good" : pct >= th[0] ? "near" : "bad";
    const FATAL = ["not-allowed", "service-not-allowed", "audio-capture", "start"];
    const [gate, ans] = hooks(ctx);
    const pool = ctx.words.length ? ctx.words : ctx.allWords;
    let bag = [], last = null, adv = 0, good = 0, attempts = 0, over = false, live = false, fails = 0;
    const draw = () => {
      if (!bag.length) bag = shuffle(pool.slice());
      let w = bag.pop();
      if (w === last && bag.length) { bag.unshift(w); w = bag.pop(); }
      last = w; ctx.used && ctx.used.add(w.en);
      return w;
    };
    const finish = () => { over = true; live = false; ctx.done(good, Math.max(1, attempts)); };
    const next = () => {
      if (over) return;
      const item = draw();
      let rec = null, pts = 0, busy = false, speaking = ctx.diff !== "hard";
      A.render(A.shell(`
        ${!A.canListen ? `<div class="warn">เบราว์เซอร์นี้จับเสียงพูดไม่ได้ — ประเมินตนเองด้วยปุ่มด้านล่าง</div>` : ""}
        <div class="card center pop-in">
          <div class="pbar" id="pbar"><div class="pbar-ghost" id="pghost" style="width:0%"></div><div class="pbar-fill" id="pfill" style="width:0%"></div><span class="pbar-ico">💥</span></div>
          <p class="muted">${ctx.diff === "hard" ? "อ่านออกเสียงเอง (กดฟังได้ถ้าไม่แน่ใจ)" : "ฟังตัวอย่าง แล้วพูดตาม"} · พูดคำนี้รัว ๆ ให้หลอดพลังเต็มจนระเบิด!</p>
          <div class="big-pic bob">${A.img(item)}</div>
          <div class="prompt">${esc(item.en)}</div>
          ${ctx.diff !== "hard" ? `<div class="th">${esc(item.th)}</div>` : ""}
          ${playRow()}
          <div class="play-row">
            ${A.canListen ? `<button class="btn big mic" id="mic">🎤 เปิดไมค์ค้าง</button>`
              : [["good", "พูดได้ดี"], ["near", "เกือบแล้ว"], ["bad", "ยังไม่ได้"]].map(([g, t]) => `<button class="btn alt" data-self="${g}">${t}</button>`).join("")}
          </div>
          ${A.canListen ? `<p class="mic-tip">เปิดไมค์ครั้งเดียว แล้วพูดคำนี้ซ้ำรัว ๆ ได้เลย · กดอีกครั้งเพื่อหยุดไมค์</p>` : ""}
          <div class="muted small" id="asr"></div>
          <div class="heard" id="heard"></div>
          <div class="feedback" id="fb"></div>
          <div class="muted small" id="dbg" style="font-size:11px;opacity:.6;word-break:break-all"></div>
        </div>
        <div class="actions"><button class="btn alt" id="skipBtn">ข้ามคำนี้ ⏭</button></div>`, { i: adv, n: WORDS, info: `คำที่ ${adv + 1}/${WORDS}` }));
      const mic = A.byId("mic");
      const here = () => !!mic && mic.isConnected;
      if (A.canRec) {
        const show = a => {
          const el = A.byId("asr"); if (!el) return;
          el.textContent = a.state === "loading" ? `กำลังโหลดตัวตรวจเสียงในเครื่อง ${a.pct}% (ครั้งแรกครั้งเดียว)` : a.state === "ready" ? "✓ ตรวจเสียงในเครื่อง" : "";
        };
        A.asr.onChange = show; A.asrPrepare(); show(A.asr);
      }
      const micUI = () => {
        if (!here()) return;
        mic.disabled = speaking; mic.classList.toggle("wait", speaking); mic.classList.toggle("rec", live && !speaking);
        mic.textContent = speaking ? "🔊 ฟังก่อนนะ…" : live ? "⏹ หยุดไมค์ · กำลังฟัง พูดรัว ๆ ได้เลย" : "🎤 เปิดไมค์ค้าง";
      };
      // หลอดเงา: ขึ้นทันทีตามเสียงที่เข้าไมค์ระหว่างพูด แล้วกลับไปเท่าหลอดจริงเมื่อตรวจเสร็จ
      let ghost = 0;
      const setGhost = v => { ghost = Math.max(pts, Math.min(MAX, v)); const g = A.byId("pghost"); if (g) g.style.width = ghost / MAX * 100 + "%"; };
      const stopRec = () => { const r = rec; rec = null; setGhost(pts); if (r && r.h) { try { r.h.abort(); } catch {} } };
      // ฟังต่อเนื่อง: จบหนึ่งช่วงพูดแล้วเริ่มฟังช่วงใหม่เองจนกว่าจะกดหยุด หลอดระเบิด หรือออกจากหน้า
      const listen = () => {
        if (!live || busy || over || speaking || rec || !here()) return;
        const cur = {}; rec = cur;
        cur.h = A.listenOnce(alts => {
          if (rec !== cur) return;
          let gs = [], heard = alts[0] || "";
          alts.forEach(a => {
            const g = A.hits(item.en, a).map(v => grade(Math.round(v * 100))).filter(x => x !== "bad");
            if (g.length > gs.length) { gs = g; heard = a; }
          });
          const h = A.byId("heard"); if (h) h.textContent = `ได้ยินว่า: "${heard}"`;
          apply(gs.length ? gs : ["bad"]);
        }, (got, err) => {
          if (rec !== cur) return;
          rec = null; setGhost(pts);
          if (!got && FATAL.includes(err)) { live = false; micUI(); A.toast(A.SR_TIPS[err] || "เปิดไมค์ไม่สำเร็จ"); return; }
          if (got) fails = 0;
          else if (err === "network" || err === "server") {
            if (++fails >= 3) { live = false; micUI(); A.toast(A.SR_TIPS.network); return; }
          }
          if (!got && err && err !== "no-speech") { const d = A.byId("dbg"); if (d) d.textContent = `${(A.srLog || []).join(" ")}`; }
          A.later(listen, 120);
        }, { quiet: true, maxMs: 6000, silenceMs: 400, reuseFloor: true,
          onLoud: ms => { if (rec === cur && !busy) setGhost(ghost + ms * GAIN.good / 450); }, // พูดราว 0.45 วิ ≈ 1 คำ
          onInterim: t => { const h = A.byId("heard"); if (h) h.textContent = `กำลังได้ยิน: "${t}"`; } });
      };
      const say = slow => {
        stopRec(); speaking = true; micUI();
        A.speak(item.en, slow, null, () => { speaking = false; if (!here()) return; micUI(); listen(); });
      };
      A.byId("play").onclick = () => say(false);
      const sl = A.byId("slow"); if (sl) sl.onclick = () => say(true);
      micUI();
      if (ctx.diff !== "hard") A.later(() => say(false), 60); else listen();
      A.onLeave = stopRec; // เปลี่ยนหน้า/ขึ้นคำใหม่: ปิดไมค์รอบนี้ (live ค้างไว้ คำใหม่จะเปิดไมค์ต่อเอง)
      const apply = gs => {
        if (busy || over) return;
        let gain = false;
        for (const g of gs) {
          attempts++;
          if (g === "good") good++; else if (g === "near") good += 0.5;
          pts = Math.max(0, Math.min(MAX, pts + GAIN[g]));
          if (g !== "bad") gain = true;
          if (pts >= MAX) break;
        }
        const bar = A.byId("pbar"), fill = A.byId("pfill");
        fill.style.width = pts / MAX * 100 + "%"; setGhost(pts);
        bar.classList.remove("up", "down"); void bar.offsetWidth; bar.classList.add(gain ? "up" : "down");
        fb(gain, gain ? (gs.includes("good") ? "ยอดเยี่ยม! หลอดพลังพุ่งขึ้น" : "ใกล้เคียงแล้ว! หลอดเพิ่มขึ้น") : "ยังไม่ใช่ หลอดลดลง ลองฟังแล้วพูดใหม่นะ");
        A.sfx(gain ? "ok" : "bad"); A.react(gain);
        ans(gain, { noHeart: true });
        if (pts >= MAX) {
          busy = true; stopRec(); bar.classList.add("boom"); A.confetti && A.confetti();
          A.later(() => A.sfx("win"), 250); // รอไมค์ปิดก่อน (ระหว่างอัดเสียงเล่นเสียงไม่ได้)
          adv++;
          fb(true, adv >= WORDS ? "💥 หลอดพลังระเบิด! ผ่านด่านแล้ว" : "💥 หลอดพลังระเบิด! ไปคำใหม่กัน");
          return A.later(() => { if (over) return; adv >= WORDS ? finish() : gate(next, adv, WORDS); }, 1400);
        }
        // ไมค์ปิดอยู่และพูดผิด: เปิดเสียงตัวอย่างให้ฟังใหม่ (ไมค์เปิดค้างอยู่จะไม่เปิด กันไมค์ได้ยินเสียงเครื่อง)
        if (!gain && !live && ctx.diff !== "hard") A.later(() => { if (!busy && !over && !live && here()) say(false); }, 1100);
      };
      if (mic) mic.onclick = () => {
        if (busy || speaking) return;
        live = !live; fails = 0;
        if (live) { A.hush(); A.byId("heard").textContent = ""; listen(); } else stopRec();
        micUI();
      };
      A.$app.querySelectorAll("[data-self]").forEach(b => b.onclick = () => apply([b.dataset.self]));
      A.byId("skipBtn").onclick = () => {
        if (busy || over) return;
        stopRec(); busy = true; next(); // ข้ามคำ: ได้คำใหม่แทน ไม่นับเป็นคำที่ผ่าน (ไมค์ยังเปิดค้างตามเดิม)
      };
    };
    next();
  };

  G.speak = (ctx, mode) => {
    if (mode !== "sentence") return speakBar(ctx);
    const pool = ctx.sentences;
    const qs = pick(pool, Math.min(6, pool.length));
    qs.forEach(q => ctx.used && ctx.used.add(q.en));
    const th = { easy: [35, 55, 75], medium: [45, 65, 82], hard: [55, 75, 90] }[ctx.diff];
    const starsOf = pct => pct >= th[2] ? 3 : pct >= th[1] ? 2 : pct >= th[0] ? 1 : 0;
    const [gate, ans] = hooks(ctx);
    let i = 0, score = 0;
    const next = () => {
      if (i >= qs.length) return ctx.done(score, qs.length);
      const item = qs[i];
      let best = 0, rec = null, tries = 0, techFail = false;
      A.render(A.shell(`
        ${!A.canListen ? `<div class="warn">เบราว์เซอร์นี้จับเสียงพูดไม่ได้ — ประเมินตนเองด้วยปุ่มดาวด้านล่าง</div>` : ""}
        <div class="card center pop-in">
          <p class="muted">${ctx.diff === "hard" ? "อ่านออกเสียงเอง (กดฟังได้ถ้าไม่แน่ใจ)" : "ฟังตัวอย่าง แล้วพูดตาม"}</p>
          <div class="big-pic bob">${A.img(item)}</div>
          <div class="prompt">${esc(item.en)}</div>
          ${ctx.diff !== "hard" ? `<div class="th">${esc(item.th)}</div>` : ""}
          ${playRow()}
          <div class="play-row">
            ${A.canListen ? `<button class="btn big mic" id="mic">🎤 กดแล้วพูด</button>`
              : [1, 2, 3].map(n => `<button class="btn alt" data-self="${n}">${"⭐".repeat(n)}</button>`).join("")}
          </div>
          ${A.canListen ? `<p class="mic-tip">พูดใกล้ไมค์ ดัง ๆ ชัด ๆ · ระบบหยุดฟังเองเมื่อพูดจบ</p>` : ""}
          <div class="muted small" id="asr"></div>
          <div class="stars" id="stars"></div>
          <div class="heard" id="heard"></div>
          <div class="feedback" id="fb"></div>
          <div class="muted small" id="dbg" style="font-size:11px;opacity:.6;word-break:break-all"></div>
        </div>
        <div class="actions"><button class="btn" id="nextBtn">${i + 1 < qs.length ? "ข้อต่อไป ➡" : "ดูผล 🏁"}</button></div>`,
        { i, n: qs.length, info: `ข้อ ${i + 1}/${qs.length}` }));
      const mic = A.byId("mic");
      // ตัวถอดคำในเครื่อง: เริ่มโหลดเมื่อเข้าด่านพูด แสดงความคืบหน้า (ระหว่างโหลดยังพูดได้ ใช้เซิร์ฟเวอร์ตรวจแทน)
      if (A.canRec) {
        const show = a => {
          const el = A.byId("asr"); if (!el) return;
          el.textContent = a.state === "loading" ? `กำลังโหลดตัวตรวจเสียงในเครื่อง ${a.pct}% (ครั้งแรกครั้งเดียว)` : a.state === "ready" ? "✓ ตรวจเสียงในเครื่อง" : "";
        };
        A.asr.onChange = show; A.asrPrepare(); show(A.asr);
      }
      // เครื่องพูดตัวอย่างก่อน แล้วค่อยเปิดไมค์ ป้องกันกดพูดแทรกเสียงเครื่อง
      const lockMic = on => { if (!mic) return; mic.disabled = on; mic.classList.toggle("wait", on); mic.textContent = on ? "🔊 ฟังก่อนนะ…" : (tries ? "🎤 พูดอีกครั้ง" : "🎤 กดแล้วพูด"); };
      const say = slow => {
        if (rec) { try { rec.abort(); } catch {} rec = null; }
        lockMic(true); A.speak(item.en, slow, null, () => { if (mic && mic.isConnected) lockMic(false); });
      };
      A.byId("play").onclick = () => say(false);
      const sl = A.byId("slow"); if (sl) sl.onclick = () => say(true);
      if (ctx.diff !== "hard") { lockMic(true); A.later(() => say(false), 60); }
      A.onLeave = () => { if (rec) rec.abort(); };
      if (mic) mic.onclick = () => {
        if (rec) { try { rec.stop(); } catch {} return; }
        A.hush(); // หยุดเสียงตัวอย่างก่อน ไม่ให้ไมค์ได้ยินเสียงเครื่อง
        tries++;
        mic.classList.add("rec"); mic.textContent = "⏺ กำลังฟัง… พูดได้เลย";
        A.byId("heard").textContent = "";
        const words = item.en.split(" ").length;
        rec = A.listenOnce(alts => {
          const sim = Math.max(0, ...alts.map(a => A.similarity(item.en, a)));
          const st = starsOf(Math.round(sim * 100));
          best = Math.max(best, st);
          A.byId("stars").innerHTML = A.starStr(st);
          A.byId("heard").textContent = `ได้ยินว่า: "${alts[0] || ""}"`;
          fb(st >= 2, st === 3 ? "ยอดเยี่ยม! ออกเสียงชัดมาก" : st === 2 ? "ดีมาก! เกือบสมบูรณ์" : st === 1 ? "ใกล้แล้ว ลองอีกครั้ง" : "ลองฟังตัวอย่างแล้วพูดใหม่นะ");
          A.sfx(st >= 2 ? "ok" : "bad"); A.react(st >= 2);
        }, (gotResult, err) => {
          rec = null;
          // ปัญหาจากเครื่อง (ไม่อนุญาตไมค์/ไม่มีเน็ต/ไม่ได้ยินเสียงเลย) ไม่นับเป็นการตอบผิด
          if (!gotResult && err && err !== "aborted") techFail = true;
          if (!gotResult && !err) techFail = true;
          const m = A.byId("mic"); if (m) { m.classList.remove("rec"); m.textContent = "🎤 พูดอีกครั้ง"; }
          // ไม่ได้ยินอะไรเลย: แสดงลำดับเหตุการณ์ของระบบจับเสียงไว้ตรวจหาสาเหตุ (ถ่ายภาพหน้าจอส่งมาได้)
          if (!gotResult) { const d = A.byId("dbg"); if (d) d.textContent = `ข้อ ${i + 1} ครั้ง ${tries} · ${(A.srLog || []).join(" ")} · tts:${(A.ttsLog || []).slice(-3).join(",")}`; }
        }, { maxMs: words > 1 ? 9000 : 5000, onInterim: t => { const h = A.byId("heard"); if (h) h.textContent = `กำลังได้ยิน: "${t}"`; } });
      };
      A.$app.querySelectorAll("[data-self]").forEach(b => b.onclick = () => {
        best = +b.dataset.self; A.byId("stars").innerHTML = A.starStr(best);
        A.$app.querySelectorAll("[data-self]").forEach(x => x.classList.toggle("sel", x === b));
      });
      A.byId("nextBtn").onclick = () => {
        if (rec) { try { rec.abort(); } catch {} rec = null; }
        score += best / 3;
        // เสียหัวใจเฉพาะเมื่อพูดแล้วได้ 0 ดาว ไม่ใช่เพราะเครื่องจับเสียงไม่ได้
        if (best >= 1) ans(true); else if (tries && !techFail) ans(false); else if (!tries) ans(false);
        i++; gate(next, i, qs.length);
      };
    };
    next();
  };

  // ---------- อ่าน ----------
  G.read = ctx => {
    const ps = ctx.passage;
    const words = ps.text.split(/\s+/);
    let answered = 0, score = 0;
    const [, ans] = hooks(ctx);
    A.render(`
      ${A.stageBar ? A.stageBar() : ""}
      <div class="card pop-in">
        <div class="big-pic cover">${A.img(ps)}</div>
        <h2 class="center">${esc(ps.title)}</h2>
        <div class="passage">${words.map(w => `<span class="w" data-w="${esc(w.replace(/[^A-Za-z']/g, ""))}">${esc(w)}</span>`).join(" ")}</div>
        <p class="muted small">แตะคำเพื่อฟังเสียง</p>
        <div class="play-row">
          <button class="btn alt" id="readAll">🔊 ฟังทั้งเรื่อง</button>
          ${ctx.diff !== "hard" ? `<button class="btn alt" id="toggleTh">🇹🇭 ดูคำแปล</button>` : ""}
        </div>
        <p class="th" id="thText" ${ctx.diff === "easy" ? "" : "hidden"}>${esc(ps.th)}</p>
      </div>
      ${ps.questions.map((q, qi) => `
        <div class="card" data-q="${qi}">
          <div class="q">${qi + 1}. ${esc(q.q)}</div>
          ${ctx.diff !== "hard" ? `<div class="muted">${esc(q.th)}</div>` : ""}
          <div class="choices one-col" style="margin-top:10px">
            ${q.choices.map((c, ci) => `<button class="choice" data-c="${ci}">${esc(c)}</button>`).join("")}
          </div>
        </div>`).join("")}
      <div id="done"></div>
      ${A.mascotHTML("อ่านให้จบก่อนแล้วค่อยตอบนะ")}
    `);
    A.$app.querySelectorAll(".w").forEach(s => s.onclick = () => {
      if (!s.dataset.w) return;
      A.$app.querySelectorAll(".w.hl").forEach(x => x.classList.remove("hl"));
      s.classList.add("hl"); A.speak(s.dataset.w);
    });
    A.byId("readAll").onclick = () => A.speak(ps.text);
    const tg = A.byId("toggleTh"); if (tg) tg.onclick = () => { const t = A.byId("thText"); t.hidden = !t.hidden; };
    A.$app.querySelectorAll("[data-q]").forEach(card => {
      const q = ps.questions[+card.dataset.q];
      let locked = false;
      card.querySelectorAll(".choice").forEach(b => b.onclick = () => {
        if (locked) return; locked = true; answered++;
        const ok = +b.dataset.c === q.answer;
        if (ok) score++;
        b.classList.add(ok ? "ok" : "bad");
        if (!ok) card.querySelectorAll(".choice")[q.answer].classList.add("ok");
        A.sfx(ok ? "ok" : "bad"); A.react(ok); ans(ok);
        if (answered === ps.questions.length) {
          const d = A.byId("done");
          d.innerHTML = `<div class="actions"><button class="btn big">ดูผล 🏁</button></div>`;
          d.querySelector("button").onclick = () => ctx.done(score, ps.questions.length);
          d.scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  };

  // ---------- เขียน: สะกดคำ ----------
  G.spell = ctx => {
    const maxLen = { easy: 6, medium: 8, hard: 20 }[ctx.diff];
    let pool = ctx.words.filter(w => /^[a-z]+$/i.test(w.en) && w.en.length <= maxLen);
    if (pool.length < 6) pool = ctx.allWords.filter(w => /^[a-z]+$/i.test(w.en) && w.en.length <= maxLen);
    const qs = pick(pool, Math.min(8, pool.length));
    qs.forEach(q => ctx.used && ctx.used.add(q.en));
    const typing = ctx.diff === "hard";
    const [gate, ans] = hooks(ctx);
    let i = 0, score = 0;
    const next = () => {
      if (i >= qs.length) return ctx.done(score, qs.length);
      const item = qs[i], word = item.en.toLowerCase();
      let wrong = 0, done = false;
      A.render(A.shell(`
        <div class="card center pop-in">
          <p class="muted">${typing ? "พิมพ์คำภาษาอังกฤษ" : "แตะตัวอักษรเรียงให้เป็นคำ"}</p>
          <div class="big-pic bob">${A.img(item)}</div>
          <div class="th big-th">${esc(item.th)}</div>
          <div class="play-row"><button class="btn alt" id="play">🔊 ฟัง</button></div>
          ${typing
            ? `<input class="type-input" id="inp" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${"_ ".repeat(word.length).trim()}">`
            : `<div class="slots">${[...word].map((_, k) => `<div class="slot" data-s="${k}"></div>`).join("")}</div><div class="tiles" id="tiles"></div>`}
          <div class="feedback" id="fb"></div>
        </div>
        <div class="actions">
          ${typing ? `<button class="btn alt" id="hint">💡 ใบ้</button><button class="btn" id="check">✔ ตรวจ</button>` : `<button class="btn alt" id="clear">↩ ล้าง</button>`}
        </div>`, { i, n: qs.length, info: `ข้อ ${i + 1}/${qs.length}` }));
      A.byId("play").onclick = () => A.speak(item.en);
      A.later(() => A.speak(item.en), 60);
      const finish = ok => {
        done = true;
        if (ok) { score += wrong === 0 ? 1 : 0.5; A.sfx("ok"); fb(true, `ถูกต้อง! ${item.en}`); }
        else { A.sfx("bad"); fb(false, `คำที่ถูกคือ ${item.en}`); }
        A.react(ok); A.speak(item.en); ans(ok);
        A.later(() => { i++; gate(next, i, qs.length); }, ok ? 800 : 1700);
      };
      const wrongTry = reset => {
        wrong++; A.sfx("bad");
        if (wrong >= 2) return finish(false);
        fb(false, "ยังไม่ถูก ลองอีกครั้ง"); A.react(false); reset();
      };
      if (!typing) {
        const extra = ctx.diff === "medium" ? pick("abcdefghijklmnopqrstuvwxyz".split("").filter(c => !word.includes(c)), 2) : [];
        const letters = shuffle([...word, ...extra]);
        const $t = A.byId("tiles");
        $t.innerHTML = letters.map((c, k) => `<button class="tile" data-t="${k}">${c}</button>`).join("");
        const tiles = [...$t.children], slots = [...A.$app.querySelectorAll(".slot")], filled = [];
        const draw = () => {
          slots.forEach((s, k) => { s.textContent = filled[k] != null ? letters[filled[k]] : ""; s.classList.toggle("on", filled[k] != null); });
          tiles.forEach((t, k) => t.classList.toggle("used", filled.includes(k)));
        };
        const clear = () => { filled.length = 0; draw(); };
        tiles.forEach(t => t.onclick = () => {
          if (done || filled.includes(+t.dataset.t) || filled.length >= word.length) return;
          filled.push(+t.dataset.t); draw(); A.sfx("pop");
          if (filled.length === word.length) {
            if (filled.map(k => letters[k]).join("") === word) finish(true);
            else A.later(() => wrongTry(clear), 300);
          }
        });
        slots.forEach((s, k) => s.onclick = () => { if (!done && k < filled.length) { filled.splice(k); draw(); } });
        A.byId("clear").onclick = () => { if (!done) clear(); };
      } else {
        const inp = A.byId("inp"); inp.focus();
        const check = () => {
          if (done) return;
          const v = inp.value.trim().toLowerCase(); if (!v) return;
          if (v === word) finish(true); else wrongTry(() => { inp.value = ""; inp.focus(); });
        };
        A.byId("check").onclick = check;
        inp.onkeydown = e => { if (e.key === "Enter") check(); };
        A.byId("hint").onclick = () => {
          if (done) return;
          const cur = inp.value.toLowerCase(); let k = 0;
          while (k < cur.length && cur[k] === word[k]) k++;
          inp.value = word.slice(0, Math.min(k + 1, word.length));
          wrong = Math.max(wrong, 0.5); inp.focus();
        };
      }
    };
    next();
  };

  // ---------- เขียน: เรียงประโยค ----------
  G.order = ctx => {
    const qs = pick(ctx.sentences.filter(s => s.en.split(" ").length >= 2), Math.min(6, ctx.sentences.length));
    const [gate, ans] = hooks(ctx);
    let i = 0, score = 0;
    const next = () => {
      if (i >= qs.length) return ctx.done(score, qs.length);
      const item = qs[i], parts = item.en.split(" ");
      // ยาก: เพิ่มคำหลอก 1 คำ
      let decoy = null;
      if (ctx.diff === "hard") {
        const cand = ctx.allSentences.flatMap(s => s.en.split(" ")).filter(w => !parts.some(p => p.toLowerCase() === w.toLowerCase()) && /^[a-z]+$/.test(w));
        decoy = pick(cand, 1)[0] || null;
      }
      const tilesArr = parts.map((w, k) => ({ w, k })).concat(decoy ? [{ w: decoy, k: -1 }] : []);
      let order = shuffle(tilesArr);
      for (let t = 0; t < 5 && order.every((v, k) => v.k === k); t++) order = shuffle(tilesArr);
      const placed = [];
      let wrong = 0, done = false;
      A.render(A.shell(`
        <div class="card center pop-in">
          <p class="muted">แตะคำเรียงให้เป็นประโยค${decoy ? " (มีคำเกินมา 1 คำ)" : ""}</p>
          <div class="big-pic bob small-pic">${A.img(item)}</div>
          <div class="th big-th">${esc(item.th)}</div>
          ${ctx.diff === "easy" ? `<div class="play-row"><button class="btn alt" id="play">🔊 ฟัง</button></div>` : ""}
          <div class="slots answer" id="ans"></div>
          <div class="tiles" id="tiles">${order.map((o, idx) => `<button class="tile word" data-i="${idx}">${esc(o.w)}</button>`).join("")}</div>
          <div class="feedback" id="fb"></div>
        </div>
        <div class="actions"><button class="btn alt" id="clear">↩ ล้าง</button></div>`, { i, n: qs.length, info: `ข้อ ${i + 1}/${qs.length}` }));
      const p = A.byId("play"); if (p) p.onclick = () => A.speak(item.en);
      const $ans = A.byId("ans"), tiles = [...A.byId("tiles").children];
      const draw = () => {
        $ans.innerHTML = placed.map((ix, pos) => `<button class="slot word on" data-p="${pos}">${esc(order[ix].w)}</button>`).join("");
        tiles.forEach(t => t.classList.toggle("used", placed.includes(+t.dataset.i)));
        $ans.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { if (!done) { placed.splice(+b.dataset.p, 1); draw(); } });
      };
      const clear = () => { placed.length = 0; draw(); };
      const finish = ok => {
        done = true;
        if (ok) { score += wrong === 0 ? 1 : 0.5; A.sfx("ok"); fb(true, "ถูกต้อง!"); }
        else { A.sfx("bad"); fb(false, `ประโยคที่ถูก: ${item.en}`); }
        A.react(ok); A.speak(item.en); ans(ok);
        A.later(() => { i++; gate(next, i, qs.length); }, ok ? 1000 : 2000);
      };
      tiles.forEach(t => t.onclick = () => {
        if (done || placed.includes(+t.dataset.i) || placed.length >= parts.length) return;
        placed.push(+t.dataset.i); draw(); A.sfx("pop");
        if (placed.length === parts.length) {
          if (placed.map(ix => order[ix].w).join(" ") === item.en) return finish(true);
          wrong++; A.sfx("bad");
          if (wrong >= 2) return finish(false);
          fb(false, "ยังไม่ถูก ลองอีกครั้ง"); A.react(false);
          A.later(clear, 600);
        }
      });
      A.byId("clear").onclick = () => { if (!done) clear(); };
    };
    next();
  };
})();
