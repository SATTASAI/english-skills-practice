// วางแผนภาพที่ยังขาด → tools/queue.json (แผ่นละ 16 ภาพ เรียงตามหมวด) และ prompt ของแต่ละแผ่น
// ใช้: node tools/plan.cjs
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."); global.window = {};
require(root + "/js/data.js"); require(root + "/js/data-more.js");
const have = new Set(fs.readdirSync(root + "/img").map(f => f.replace(/\.webp$/, "")));
const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, "-");
const LOCAL = /^(gold|silver|light blue|dark blue|light green|dark green|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|one hundred)$/;
const DEF = { job: en => `a ${en} at work`, place: en => `a ${en}, building exterior` };
const need = new Map();
for (const lv of ["p13", "p46"]) for (const t of window.CONTENT_MORE[lv]) for (const w of t.words.split(";")) {
  const [en, , img, desc] = w.split("|").map(x => (x || "").trim());
  if (!en || LOCAL.test(en)) continue;
  const s = slug(en), key = img || `${lv}-${s}`, other = `${lv === "p13" ? "p46" : "p13"}-${s}`;
  if (have.has(key) || have.has(other)) continue;
  const d = desc || (DEF[t.kind] ? DEF[t.kind](en) : `a ${en}`);
  if (!need.has(s)) need.set(s, { key, en, desc: d });
  else if (desc) need.get(s).desc = desc;
}
const items = [...need.values()], sheets = [];
for (let i = 0; i < items.length; i += 16) sheets.push(items.slice(i, i + 16));
const prompt = sh => `A neat sticker sheet of exactly ${sh.length} different children's book illustrations arranged in a 4 by 4 grid on a pure white background, every subject drawn exactly once and none repeated, each one centered in its own cell with clear white space between them, no text, no letters, no numbers, no labels, no borders. Same consistent style for all: clean modern flat vector cartoon, bright friendly colors, soft rounded shapes, gentle shading, professional educational app quality. Subjects in order, left to right, top to bottom: ${sh.map(x => x.desc).join("; ")}.`;
fs.writeFileSync(root + "/tools/queue.json", JSON.stringify(sheets.map((sh, i) => ({ id: `q${String(i).padStart(2, "0")}`, items: sh, prompt: prompt(sh) })), null, 1));
console.log(items.length, "images needed in", sheets.length, "sheets → tools/queue.json");
