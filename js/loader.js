// หน้าโหลดทรัพยากรก่อนเข้าเกม: รอแค่สคริปต์/สไตล์ แล้วโหลดภาพคำศัพท์ลงแคชต่อเบื้องหลัง ให้เล่นลื่นและเล่นออฟไลน์ได้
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

  // โหลดเร็วครั้งแรก: รอแค่สคริปต์/สไตล์/ภาพพื้นหลัง (core) แล้วให้เริ่มเล่นได้เลย
  // ภาพคำศัพท์โหลดต่อเบื้องหลัง เฉพาะระดับชั้นของผู้เล่นในเครื่อง (ยังไม่มีผู้เล่น = ป.1–3 ค่าเริ่มต้น)
  function urls() {
    const core = new Set(EXTRA), imgs = new Set();
    document.querySelectorAll("link[rel=stylesheet][href], script[src]").forEach(el => {
      const u = new URL(el.href || el.src, location.href);
      if (u.origin === location.origin) core.add(el.getAttribute("href") || el.getAttribute("src"));
    });
    const add = x => x && imgs.add(`img/${x.pic || x.img}.webp?v=${A.IMG_V}`);
    const me = A.me && A.me();
    const lv = [...new Set([me && me.level, ...(A.db.profiles || []).map(p => p.level)].filter(Boolean))];
    (lv.length ? lv : ["p13"]).forEach(k => {
      const L = A.levels[k]; if (!L) return;
      L.words.forEach(add); L.sentences.forEach(add); (L.passages || []).forEach(add);
    });
    return { core: [...core], imgs: [...imgs] };
  }

  const view = () => {
    const words = Object.values(A.levels).flatMap(L => L.words);
    const el = document.createElement("div");
    el.id = "loader"; el.className = "loader";
    el.innerHTML = `
      <section class="ld-card" aria-labelledby="ldTitle">
        <div class="ld-heading">
          <img class="ld-mascot" src="img/p46-owl.webp?v=${A.IMG_V}" alt="" width="56" height="56">
          <h2 id="ldTitle" lang="en">English<br>Adventure</h2>
        </div>
        <figure class="ld-page">
          <figcaption>คำศัพท์ก่อนเริ่มเกม</figcaption>
          <div class="ld-word" id="ldWord"></div>
        </figure>
        <p class="ld-tip" id="ldTip"></p>
        <div class="ld-progress">
          <div class="ld-status">
            <span id="ldStatus" role="status">กำลังเตรียมเกม…</span>
            <span id="ldPct" aria-hidden="true">0%</span>
          </div>
          <div class="ld-bar" id="ldBar" role="progressbar" aria-label="ความคืบหน้าการโหลดเกม"
               aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div id="ldFill"></div></div>
        </div>
        <button type="button" class="ld-go" id="ldGo" disabled>ปิดสมุดแล้วเริ่มเกม</button>
      </section>`;
    document.body.appendChild(el);
    let k = Math.floor(Math.random() * TIPS.length);
    const show = () => {
      const w = words[Math.floor(Math.random() * words.length)];
      A.byId("ldWord").innerHTML = w ? `${A.img(w, "ld-img")}<b lang="en">${A.esc(w.en)}</b><span>${A.esc(w.th)}</span>` : "";
      A.byId("ldTip").textContent = TIPS[k++ % TIPS.length];
    };
    show();
    const timer = setInterval(show, 2600);
    return { el, stop: () => clearInterval(timer) };
  };

  async function fetchAll(list, onStep, par = 12, keepAlso = null) {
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
    await Promise.all(Array.from({ length: par }, worker));
    if (cache && !failed && keepAlso) {
      // ลบไฟล์รุ่นเก่าที่ไม่ใช้แล้ว (เช่น สคริปต์เลขเวอร์ชันเก่า)
      // (ภาพไม่ลบ: อาจเป็นภาพของระดับชั้นอื่นที่เคยโหลดไว้)
      const keep = new Set([...list, ...keepAlso].map(abs));
      cache.keys().then(rs => rs.forEach(r => keep.has(r.url) || r.url.includes("/img/") || cache.delete(r))).catch(() => {});
    }
    return { failed };
  }

  A.boot = start => {
    const { core, imgs } = urls();
    const v = view();
    const fill = A.byId("ldFill"), pct = A.byId("ldPct");
    const bar = A.byId("ldBar"), status = A.byId("ldStatus"), go = A.byId("ldGo");
    try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) { }
    fetchAll(core, (d, n) => {
      const p = n ? Math.round(d / n * 100) : 100;
      fill.style.width = p + "%";
      pct.textContent = p + "%";
      bar.setAttribute("aria-valuenow", p);
    }).then(({ failed }) => {
      status.textContent = failed ? `พร้อมแล้ว (โหลดไม่ได้ ${failed} ไฟล์ ต่อเน็ตแล้วจะโหลดให้ใหม่)` : "พร้อมแล้ว!";
      // ภาพคำศัพท์: โหลดต่อเบื้องหลังระหว่างเล่น (ภาพที่ยังไม่มีในเครื่องจะโหลดตอนแสดงผลตามปกติ)
      // ภาพเสร็จแล้วค่อยโหลดโมเดลถอดเสียง (ด่านพูด) ต่อเบื้องหลัง ไม่แย่งเน็ตกับตัวเกม · ถ้าเข้าด่านพูดก่อน ด่านพูดจะเริ่มโหลดเอง
      const asrLater = () => A.canRec && A.asrPrepare && A.idle(() => A.asrPrepare());
      fetchAll(imgs, () => {}, 6, core).catch(() => {}).then(asrLater);
      v.el.classList.add("ready");
      go.disabled = false;
      go.focus({ preventScroll: true });
      go.onclick = () => {
        go.disabled = true;
        A.sfx && A.sfx("ok");
        v.stop(); v.el.classList.add("out");
        setTimeout(() => v.el.remove(), 350);
        start();
      };
    });
  };
})();
