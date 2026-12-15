// หน้าครู (ไฟล์เดียวกันทั้ง english-skills-practice และ thai-skills-practice — แก้แล้วคัดลอกไปอีก repo ด้วย)
// ห้องเรียน · ภาพรวมรายห้อง · คะแนน 4 ทักษะ · ไทม์ไลน์รายคน · ส่งออก CSV · แท็บวิชาอังกฤษ/ไทย
// รหัสห้องใช้ร่วมกันสองวิชา: สร้าง/ปิดห้องที่ API ของ english เสมอ · โทเคนครูใช้ได้ทั้งสองระบบ (รหัสผ่านครูเดียวกัน)
(() => {
  "use strict";
  const ORIGIN = { en: "https://english.banpadengschool.ac.th", th: "https://thai.banpadengschool.ac.th" };
  const SUBJ = { en: "🇬🇧 ภาษาอังกฤษ", th: "🇹🇭 ภาษาไทย" };
  const HERE = /^thai\./.test(location.hostname) || /thai-skills/.test(location.pathname) ? "th" : "en";
  const local = /banpadengschool\.ac\.th$/.test(location.hostname) || location.hostname === "localhost";
  const base = s => (s === HERE && local ? "" : ORIGIN[s]);
  let subj = sessionStorage.getItem("bpd-subj") || HERE;
  const $ = id => document.getElementById(id), app = $("app");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const LV = { p13: "ป.1–3", p46: "ป.4–6" };
  const SK = [["listen", "ฟัง", "#1c9ad6"], ["speak", "พูด", "#e8663d"], ["read", "อ่าน", "#1f9e74"], ["write", "เขียน", "#7b5cd6"]];
  const GAME = { listen: "ฟังคำศัพท์/ประโยค", speak: "พูด", read: "อ่านเรื่อง", spell: "สะกดคำ", order: "เรียงประโยค", memory: "จับคู่บัตร",
    balloon: "เป่าลูกโป่ง", falling: "คำหล่นจากฟ้า", quiz: "ตอบไวจับเวลา", wordsearch: "หาคำศัพท์",
    hpick: "หลักภาษา: ฟังแล้วเลือก", hfill: "หลักภาษา: เติมส่วนที่หายไป", hsort: "หลักภาษา: จัดกลุ่มลงตะกร้า", hblend: "หลักภาษา: แจกลูกประสมคำ",
    trace: "เขียนตามรอย", wheel: "วงล้อแจกลูก", tonetrain: "รถไฟผันวรรณยุกต์", dictation: "เขียนตามคำบอก", karaoke: "อ่านออกเสียง",
    rhyme: "คำคล้องจอง", dictorder: "เรียงตามพจนานุกรม", conj: "คำเชื่อม", idiom: "สำนวน สุภาษิต", royal: "คำราชาศัพท์", numerals: "ตัวเลขไทย" };
  // ผลอ่านออกเสียง (note เป็น JSON): คำที่อ่านถูก คำต่อนาที และไฟล์เสียงให้ครูฟัง
  const readNote = (e, pid) => {
    if (!e.note || e.note[0] !== "{") return "";
    let n; try { n = JSON.parse(e.note); } catch { return ""; }
    const src = `${base(subj)}/api/teacher/audio?player=${encodeURIComponent(pid)}&eid=${encodeURIComponent(e.eid || "")}&t=${encodeURIComponent(token)}`;
    return `<small>🎤 ${esc(n.title || "")} · อ่านถูก ${n.ok}/${n.words} คำ · <b>${n.wpm} คำต่อนาที</b></small>`
      + (n.audio && e.eid ? `<audio controls preload="none" src="${src}"></audio>` : "");
  };
  const DIFF = { easy: "ง่าย", medium: "กลาง", hard: "ยาก" };
  let token = sessionStorage.getItem("bpd-teacher") || "";

  const toast = m => { const t = $("toast"); t.textContent = m; t.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove("show"), 2500); };
  // s = วิชาที่จะเรียก (ค่าเริ่มต้นคือแท็บที่เปิดอยู่)
  async function api(path, body, s = subj) {
    const r = await fetch(base(s) + path, { method: body ? "POST" : "GET", headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body && JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== "/api/teacher/login") { logout(); throw new Error(d.error); }
    if (!r.ok) throw new Error(d.error || "เชื่อมต่อไม่สำเร็จ");
    return d;
  }
  const thDate = iso => iso ? new Date(iso).toLocaleDateString("th-TH", { day: "numeric", month: "short", year: "2-digit" }) : "-";
  const thTime = iso => iso ? new Date(iso).toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" }) : "";
  function ago(iso) {
    if (!iso) return "ยังไม่เคยเล่น";
    const m = Math.round((Date.now() - new Date(iso)) / 60000);
    if (m < 1) return "เมื่อสักครู่"; if (m < 60) return m + " นาทีที่แล้ว";
    const h = Math.round(m / 60); if (h < 24) return h + " ชม.ที่แล้ว";
    const d = Math.round(h / 24); return d < 30 ? d + " วันที่แล้ว" : thDate(iso);
  }
  const bar = (v, color) => v == null ? `<span class="na">–</span>` : `<span class="sbar"><i style="width:${v}%;background:${color}"></i><b>${v}</b></span>`;
  const loading = () => { app.innerHTML = `<div class="card center muted">กำลังโหลด…</div>`; };

  function logout() { token = ""; sessionStorage.removeItem("bpd-teacher"); $("logout").hidden = true; login(); }
  $("logout").onclick = logout;

  function login() {
    app.innerHTML = `
      <div class="card login-card">
        <h2>เข้าสู่ระบบครู</h2>
        <p class="muted small">รหัสผ่านครูเดียวกันทั้งวิชาภาษาอังกฤษและภาษาไทย</p>
        <input class="type-input left" id="pw" type="password" autocomplete="current-password" placeholder="รหัสผ่านครู">
        <div class="actions"><button class="btn big" id="go">เข้าสู่ระบบ</button></div>
      </div>`;
    const go = async () => {
      try { const d = await api("/api/teacher/login", { password: $("pw").value }, HERE); token = d.token; sessionStorage.setItem("bpd-teacher", token); classes(); }
      catch (e) { toast(e.message || "เข้าสู่ระบบไม่สำเร็จ"); }
    };
    $("go").onclick = go; $("pw").onkeydown = e => { if (e.key === "Enter") go(); }; $("pw").focus();
  }

  async function classes() {
    $("logout").hidden = false; $("title").textContent = "ห้องเรียนของฉัน"; loading();
    let d; try { d = await api("/api/teacher/classes"); } catch (e) { app.innerHTML = tabs() + `<div class="card center muted">โหลดข้อมูลวิชานี้ไม่ได้: ${esc(e.message)}</div>`; bindTabs(); return toast(e.message); }
    app.innerHTML = tabs() + `
      <div class="card">
        <h2>สร้างห้องเรียนใหม่</h2>
        <div class="row-form">
          <input class="type-input left" id="cname" maxlength="60" placeholder="ชื่อห้อง เช่น ป.3/1">
          <select id="clevel" class="type-input left"><option value="p13">ป.1–3</option><option value="p46">ป.4–6</option></select>
          <button class="btn" id="create">สร้าง</button>
        </div>
        <p class="muted small">ระบบจะสร้างรหัสห้อง 6 ตัว ใช้รหัสเดียวกันทั้งเกมภาษาอังกฤษและภาษาไทย ให้นักเรียนใส่ตอนสร้างผู้เล่นในเกม (หรือเมนู ☰ → ห้องเรียน)</p>
      </div>
      <div class="class-grid">
        ${d.classes.length ? d.classes.map(c => `
          <button class="class-card" data-code="${esc(c.code)}">
            <span class="cc-code">${esc(c.code)}</span>
            <b>${esc(c.name)}</b>
            <small>${LV[c.level] || ""} · นักเรียน ${c.players} คน · เล่นใน 7 วัน ${c.active7} คน</small>
          </button>`).join("") : `<div class="card center muted">ยังไม่มีห้องเรียน สร้างห้องแรกด้านบนได้เลย</div>`}
      </div>`;
    $("create").onclick = async () => {
      const name = $("cname").value.trim(); if (!name) return toast("ใส่ชื่อห้องก่อน");
      try { const r = await api("/api/teacher/classes", { name, level: $("clevel").value }, "en"); toast(`สร้างห้องแล้ว รหัส ${r.class.code}`); classes(); }
      catch (e) { toast(e.message); }
    };
    app.querySelectorAll("[data-code]").forEach(b => b.onclick = () => classView(b.dataset.code));
    bindTabs();
  }
  // แท็บวิชา: ห้องเรียนชุดเดียวกัน แต่ผลการเล่นแยกตามวิชา
  const tabs = () => `<div class="table-tools subj-tabs">${Object.entries(SUBJ).map(([k, n]) => `<button class="chip ${subj === k ? "on" : ""}" data-subj="${k}">${n}</button>`).join("")}</div>`;
  function bindTabs(after = classes) {
    app.querySelectorAll("[data-subj]").forEach(b => b.onclick = () => { subj = b.dataset.subj; sessionStorage.setItem("bpd-subj", subj); after(); });
  }

  let sortBy = "name";
  async function classView(code) {
    loading();
    let d; try { d = await api("/api/teacher/class?code=" + encodeURIComponent(code)); } catch (e) { return toast(e.message); }
    const c = d.class, ps = d.players;
    $("title").textContent = c.name;
    const avg = k => { const v = ps.map(p => p.skills[k]?.avg).filter(x => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
    const sorters = { name: (a, b) => a.name.localeCompare(b.name, "th"), stage: (a, b) => b.stage_max - a.stage_max || b.stars - a.stars, recent: (a, b) => (b.last_seen || "").localeCompare(a.last_seen || "") };
    ps.sort(sorters[sortBy]);
    const exp = t => `${base(subj)}/api/teacher/export?code=${encodeURIComponent(c.code)}${t ? "&type=" + t : ""}&t=${encodeURIComponent(token)}`;
    app.innerHTML = `
      <div class="crumb"><button class="linkbtn" id="back">← ห้องเรียนทั้งหมด</button></div>
      ${tabs()}
      <div class="card class-head">
        <div><h2>${esc(c.name)}</h2><p class="muted small">${SUBJ[subj]} · ${LV[c.level]} · รหัสห้อง <b class="code-tag">${esc(c.code)}</b> · นักเรียน ${ps.length} คน</p></div>
        <div class="head-actions">
          <a class="btn alt small" href="${exp("")}">⬇ CSV สรุปรายคน</a>
          <a class="btn alt small" href="${exp("events")}">⬇ CSV ประวัติการเล่น</a>
          <button class="btn alt small" id="archive">ปิดห้อง</button>
        </div>
      </div>
      <div class="kpis">
        <div class="kpi"><small>ด่านเฉลี่ย</small><b>${ps.length ? (ps.reduce((a, p) => a + p.stage_max, 0) / ps.length).toFixed(1) : "-"}<span> ด่าน</span></b></div>
        <div class="kpi"><small>เล่นใน 7 วัน</small><b>${ps.filter(p => p.last_seen && Date.now() - new Date(p.last_seen) < 7 * 864e5).length}<span>/${ps.length}</span></b></div>
        ${SK.map(([k, n, col]) => `<div class="kpi"><small>${n} เฉลี่ย</small><b style="color:${col}">${avg(k) ?? "-"}${avg(k) != null ? "<span>%</span>" : ""}</b></div>`).join("")}
      </div>
      <div class="card table-card">
        <div class="table-tools"><span class="muted small">เรียงตาม</span>
          ${[["name", "ชื่อ"], ["stage", "ความก้าวหน้า"], ["recent", "เล่นล่าสุด"]].map(([k, n]) => `<button class="chip ${sortBy === k ? "on" : ""}" data-sort="${k}">${n}</button>`).join("")}
        </div>
        ${ps.length ? `<div class="tscroll"><table class="ptable">
          <thead><tr><th>นักเรียน</th><th>ด่าน</th><th>ดาว</th><th>Lv</th>${SK.map(([, n]) => `<th>${n}</th>`).join("")}<th>เล่นล่าสุด</th></tr></thead>
          <tbody>${ps.map(p => `<tr data-id="${esc(p.id)}">
            <td><span class="pav">${esc(p.avatar)}</span>${esc(p.name)}</td>
            <td><span class="stage-pill">${p.stage_max}</span></td><td>★ ${p.stars}</td><td>${p.lv}</td>
            ${SK.map(([k, , col]) => `<td>${bar(p.skills[k]?.avg, col)}</td>`).join("")}
            <td class="muted small">${ago(p.last_seen)}</td></tr>`).join("")}</tbody></table></div>`
          : `<p class="muted center">ยังไม่มีนักเรียนเข้าห้องนี้ ให้นักเรียนใส่รหัส <b>${esc(c.code)}</b> ในเกม</p>`}
        <p class="muted small">คะแนนแต่ละทักษะ = ค่าเฉลี่ยร้อยละที่ทำได้ทุกครั้ง (ทั้งในด่านและฝึกอิสระ) · แตะชื่อเพื่อดูประวัติ</p>
      </div>`;
    $("back").onclick = classes;
    $("archive").onclick = async () => {
      if (!confirm(`ปิดห้อง ${c.name}? นักเรียนจะส่งข้อมูลเข้าห้องนี้ไม่ได้อีกทั้งสองวิชา (ข้อมูลเดิมยังอยู่)`)) return;
      try { await api("/api/teacher/classes/archive", { code: c.code }, "en"); toast("ปิดห้องแล้ว (ทั้งสองวิชา)"); classes(); } catch (e) { toast(e.message); }
    };
    app.querySelectorAll("[data-sort]").forEach(b => b.onclick = () => { sortBy = b.dataset.sort; classView(code); });
    bindTabs(() => classView(code));
    app.querySelectorAll("tr[data-id]").forEach(r => r.onclick = () => playerView(r.dataset.id, c));
  }

  function evText(e) {
    const g = GAME[e.game] || e.game, d = DIFF[e.diff] ? ` (${DIFF[e.diff]})` : "";
    if (e.kind === "stage") return `ด่าน ${e.stage + 1} · ${g}${d}`;
    if (e.kind === "bonus") return `มินิเกมโบนัสในด่าน ${e.stage + 1} · ${g}`;
    return `ฝึกอิสระ · ${g}${d}`;
  }
  async function playerView(id, cls) {
    loading();
    let d; try { d = await api("/api/teacher/player?id=" + encodeURIComponent(id)); } catch (e) { return toast(e.message); }
    const p = d.player, evs = d.events;
    $("title").textContent = p.name;
    const sk = {}; for (const e of evs) { (sk[e.skill] ??= []).push(e.pct); }
    const avgOf = k => sk[k] ? Math.round(sk[k].reduce((a, b) => a + b, 0) / sk[k].length) : null;
    const days = {}; for (const e of evs) (days[thDate(e.at)] ??= []).push(e);
    const icon = e => e.kind === "bonus" ? "🎮" : { listen: "🎧", speak: "🗣️", read: "📖", write: "✍️", game: "🎮" }[e.skill] || "•";
    app.innerHTML = `
      <div class="crumb"><button class="linkbtn" id="back">← ${esc(cls.name)}</button></div>
      <div class="card class-head">
        <div class="phead"><span class="pav big">${esc(p.avatar)}</span><div><h2>${esc(p.name)}</h2>
          <p class="muted small">${LV[p.level] || ""} · เลเวล ${p.lv} · ${p.xp} XP · ★ ${p.stars} · ผ่าน ${p.stage_max} ด่าน · เล่นล่าสุด ${ago(p.last_seen)}</p></div></div>
      </div>
      <div class="kpis">
        ${SK.map(([k, n, col]) => `<div class="kpi"><small>${n} (${(sk[k] || []).length} ครั้ง)</small><b style="color:${col}">${avgOf(k) ?? "-"}${avgOf(k) != null ? "<span>%</span>" : ""}</b></div>`).join("")}
        <div class="kpi"><small>ด่านที่ไม่ผ่าน</small><b>${evs.filter(e => e.kind === "stage" && !e.passed).length}</b></div>
      </div>
      <div class="card">
        <h2>ประวัติการเล่น</h2>
        ${evs.length ? Object.entries(days).map(([day, list]) => `
          <div class="tl-day">${day}</div>
          ${list.map(e => `<div class="tl-item ${e.kind === "stage" ? (e.passed ? "pass" : "fail") : ""}">
            <span class="tl-time">${thTime(e.at)}</span><span class="tl-ico">${icon(e)}</span>
            <span class="tl-text">${esc(evText(e))}
              <small>${e.kind === "stage" ? (e.passed ? `ผ่าน ${"★".repeat(e.stars)}${"☆".repeat(3 - e.stars)}` : `ไม่ผ่าน${e.note === "time" ? " · หมดเวลา" : e.note === "hearts" ? " · หัวใจหมด" : ""}`) + " · " : ""}ทำได้ ${e.pct}%${e.total ? ` (${e.score}/${e.total})` : ""}</small>${readNote(e, p.id)}</span>
          </div>`).join("")}`).join("") : `<p class="muted">ยังไม่มีประวัติการเล่น</p>`}
      </div>`;
    $("back").onclick = () => classView(cls.code);
  }

  token ? classes() : login();
})();
