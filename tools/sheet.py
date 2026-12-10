"""ตัดภาพจากแผ่นสติกเกอร์ 4x4 ลง img/
ใช้:
  python3 tools/sheet.py extract q00 /path/sheet.jpg   → ตัดเป็นชิ้นใน tools/work/q00/ + ภาพตรวจ tools/work/q00.png
  python3 tools/sheet.py apply q00                      → บันทึกชิ้นที่ i ให้คำที่ i ตามลำดับ (ต้องได้ครบ 16 ชิ้น)
  python3 tools/sheet.py apply q00 "3=4,5=-"            → แก้: คำที่ 3 ใช้ชิ้น 4, คำที่ 5 ข้าม (ไปสร้างใหม่รอบหน้า)
"""
import sys, os, json, cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
W = 'tools/work'
def extract(path, out, k=13, minarea=1800):
    im = cv2.imread(path); h, w = im.shape[:2]
    mn = im.min(axis=2).astype(int); mx = im.max(axis=2).astype(int)
    bg = (mn >= 226) & ((mx - mn) <= 14)
    fg = cv2.morphologyEx((~bg).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    d = cv2.dilate(fg, np.ones((k, k), np.uint8))
    n, lab, st, cen = cv2.connectedComponentsWithStats(d)
    boxes = sorted([st[i] for i in range(1, n) if st[i][4] >= minarea * (w / 1024) ** 2], key=lambda b: b[1] + b[3] / 2)
    rows = []
    for b in boxes:
        cy = b[1] + b[3] / 2
        if rows and abs(rows[-1][0] - cy) < h / 12: rows[-1][1].append(b)
        else: rows.append([cy, [b]])
    ordered = [b for r in rows for b in sorted(r[1], key=lambda b: b[0])]
    os.makedirs(out, exist_ok=True)
    for f in os.listdir(out): os.remove(f'{out}/{f}')
    for idx, (x, y, bw, bh, a) in enumerate(ordered):
        p = 4; x0, y0, x1, y1 = max(0, x - p), max(0, y - p), min(w, x + bw + p), min(h, y + bh + p)
        crop = im[y0:y1, x0:x1]; m = bg[y0:y1, x0:x1].astype(np.uint8)
        n2, l2 = cv2.connectedComponents(m)
        border = set(np.unique(np.concatenate([l2[0], l2[-1], l2[:, 0], l2[:, -1]])))
        alpha = np.where(np.isin(l2, list(border - {0})) & (m == 1), 0, 255).astype(np.uint8)
        alpha = cv2.GaussianBlur(alpha, (3, 3), 0)
        Image.fromarray(np.dstack([cv2.cvtColor(crop, cv2.COLOR_BGR2RGB), alpha])).save(f'{out}/{idx:02d}.png')
    return len(ordered)
def contact(sid, items):
    out = f'{W}/{sid}'; fs = sorted(f for f in os.listdir(out) if f.endswith('.png'))
    S, cols = 170, 6; rows = (len(fs) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * S, rows * S), (225, 235, 245)); d = ImageDraw.Draw(sheet)
    for i, f in enumerate(fs):
        t = Image.open(f'{out}/{f}'); t.thumbnail((S - 20, S - 36))
        x, y = (i % cols) * S, (i // cols) * S
        sheet.paste(t, (x + 10, y + 32), t)
        d.text((x + 4, y + 2), f'{i}: {items[i]["en"] if i < len(items) else "?"}', fill=(200, 0, 0))
    sheet.save(f'{W}/{sid}.png')
def save(key, im, maxd=256):
    bb = im.getbbox(); im = im.crop(bb) if bb else im
    w, h = im.size; s = min(1, (maxd - 12) / max(w, h))
    if s < 1: im = im.resize((round(w * s), round(h * s)), Image.LANCZOS)
    D = max(im.size) + 12; can = Image.new('RGBA', (D, D), (0, 0, 0, 0))
    can.paste(im, ((D - im.size[0]) // 2, (D - im.size[1]) // 2), im)
    can.save(f'img/{key}.webp', 'WEBP', quality=88, method=6)
if __name__ == '__main__':
    cmd, sid = sys.argv[1], sys.argv[2]
    q = {s['id']: s for s in json.load(open('tools/queue.json'))}[sid]
    if cmd == 'extract':
        n = extract(sys.argv[3], f'{W}/{sid}'); contact(sid, q['items'])
        print(f'{sid}: {n} pieces (expected {len(q["items"])}) → {W}/{sid}.png')
    elif cmd == 'apply':
        m = {i: i for i in range(len(q['items']))}
        if len(sys.argv) > 3:
            for kv in sys.argv[3].split(','):
                a, b = kv.split('='); m[int(a)] = None if b == '-' else int(b)
        done = 0
        for i, it in enumerate(q['items']):
            j = m.get(i)
            if j is None or not os.path.exists(f'{W}/{sid}/{j:02d}.png'): continue
            save(it['key'], Image.open(f'{W}/{sid}/{j:02d}.png').convert('RGBA')); done += 1
        print(f'{sid}: saved {done}/{len(q["items"])}')
