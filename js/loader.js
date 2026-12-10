// หน้าโหลดทรัพยากรก่อนเข้าเกม: โหลดภาพ/สคริปต์/สไตล์ทั้งหมดลงแคช ให้เล่นลื่นและเล่นออฟไลน์ได้
(() => {
  "use strict";
  const A = window.App;
  const CACHE = `esp-img-v${A.IMG_V}`; // sw.js เก็บแคชชื่อขึ้นต้น esp-img- ไว้ ไม่ลบทิ้ง
  const EXTRA = ["./", "index.html", "manifest.webmanifest",
    "assets/isometric-terrain.webp", "assets/rpg-icon-atlas.webp?v=1"];
  const TIPS = [
    "กดปุ่มลำโพงเพื่อฟังเสียงซ้ำได้หลายครั้ง",
    "ถ้าไม่มีเสียง ให้ปิดโหมดเงียบที่ข้าง iPhone",
    "ด่านพูด: พูดใกล้ไมค์ ชัด ๆ ช้า ๆ",
    "เสียหัวใจน้อยและเหลือเวลามาก ได้ดาวเพิ่ม",
    "ทุกด่านมีมินิเกมโบนัสซ่อนอยู่",
    "เล่นทุกวันวันละนิด เก่งขึ้นเร็วกว่าเล่นทีละเยอะ"
  ];

  function urls() {
    const set = new Set(EXTRA);
    const add = x => x && set.add(`img/${x.pic || x.img}.webp?v=${A.IMG_V}`);
    for (const L of Object.values(A.levels)) {
      L.words.forEach(add); L.sentences.forEach(add); (L.passages || []).forEach(add);
    }
    document.querySelectorAll("link[rel=stylesheet][href], script[src]").forEach(el => {
      const u = new URL(el.href || el.src, location.href);
      if (u.origin === location.origin) set.add(el.getAttribute("href") || el.getAttribute("src"));
    });
    return [...set];
  }

  const view = () => {
    const words = Object.values(A.levels).flatMap(L => L.words);
    const el = document.createElement("div");
    el.id = "loader"; el.className = "loader";
    el.innerHTML = `
      <div class="ld-card">
        <div class="mascot bob ld-mascot">${A.MASCOT}</div>
        <h2>English 4 Skills</h2>
        <div class="ld-word" id="ldWord"></div>
        <div class="ld-bar"><div id="ldFill"></div></div>
        <div class="ld-pct" id="ldPct">กำลังเตรียมด่าน… 0%</div>
        <p class="ld-tip" id="ldTip"></p>
        <button class="btn ld-go" id="ldGo" hidden>▶ แตะเพื่อเริ่ม</button>
      </div>`;
    document.body.appendChild(el);
    let k = Math.floor(Math.random() * TIPS.length);
    const show = () => {
      const w = words[Math.floor(Math.random() * words.length)];
      A.byId("ldWord").innerHTML = w ? `${A.img(w, "ld-img")}<b>${A.esc(w.en)}</b><span>${A.esc(w.th)}</span>` : "";
      A.byId("ldTip").textContent = "💡 " + TIPS[k++ % TIPS.length];
    };
    show();
    const timer = setInterval(show, 2600);
    return { el, stop: () => clearInterval(timer) };
  };

  async function fetchAll(list, onStep) {
    let cache = null;
    try { if ("caches" in window) cache = await caches.open(CACHE); } catch (e) { cache = null; }
    if (cache) {
      // ล้างแคชภาพรุ่นเก่า
      caches.keys().then(ks => ks.filter(k => k.startsWith("esp-img-") && k !== CACHE).forEach(k => caches.delete(k))).catch(() => {});
    }
    let have = new Set();
    if (cache) try { have = new Set((await cache.keys()).map(r => r.url)); } catch (e) { }
    const abs = u => new URL(u, location.href).href;
    let done = 0, failed = 0, i = 0;
    const PAGES = new Set(["./", "index.html"].map(abs)); // หน้าเว็บโหลดใหม่ทุกครั้งให้เป็นรุ่นล่าสุด
    const todo = list.filter(u => !have.has(abs(u)) || PAGES.has(abs(u)));
    done = list.length - todo.length; onStep(done, list.length);
    const one = async u => {
      try {
        if (cache) {
          const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 15000);
          const r = await fetch(u, { signal: ctl.signal, cache: "no-cache" });
          clearTimeout(t);
          if (!r.ok) throw 0;
          await cache.put(u, r);
        } else {
          await new Promise((res, rej) => { const im = new Image(); im.onload = res; im.onerror = rej; im.src = u; });
        }
      } catch (e) { if (!have.has(abs(u))) failed++; }
      onStep(++done, list.length);
    };
    const worker = async () => { while (i < todo.length) await one(todo[i++]); };
    await Promise.all(Array.from({ length: 6 }, worker));
    if (cache && !failed) {
      // ลบไฟล์รุ่นเก่าที่ไม่ใช้แล้ว (เช่น สคริปต์เลขเวอร์ชันเก่า)
      const keep = new Set(list.map(abs));
      cache.keys().then(rs => rs.forEach(r => keep.has(r.url) || cache.delete(r))).catch(() => {});
    }
    return { failed };
  }

  A.boot = start => {
    const list = urls();
    const v = view();
    const fill = A.byId("ldFill"), pct = A.byId("ldPct");
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
    fetchAll(list, (d, n) => {
      const p = n ? Math.round(d / n * 100) : 100;
      fill.style.width = p + "%"; pct.textContent = `กำลังเตรียมด่าน… ${p}%`;
    }).then(({ failed }) => {
      pct.textContent = failed
        ? `พร้อมแล้ว (โหลดไม่ได้ ${failed} ไฟล์ ต่อเน็ตแล้วจะโหลดให้ใหม่)`
        : "พร้อมแล้ว! เล่นออฟไลน์ได้";
      const go = A.byId("ldGo");
      go.hidden = false; go.focus();
      go.onclick = () => {
        A.sfx && A.sfx("ok");
        v.stop(); v.el.classList.add("out");
        setTimeout(() => v.el.remove(), 350);
        start();
      };
    });
  };
})();
