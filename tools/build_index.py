"""สร้าง js/img-index.js = รายชื่อภาพที่มีใน img/ (เกมใช้เฉพาะคำที่มีภาพ)"""
import os
keys = sorted(f[:-5] for f in os.listdir('img') if f.endswith('.webp'))
open('js/img-index.js', 'w').write('// สร้างอัตโนมัติโดย tools/build_index.py — ห้ามแก้เอง\nwindow.IMG_KEYS = "' + ' '.join(keys) + '";\n')
print(len(keys), 'images')
# เปลี่ยนเลขเวอร์ชันใน index.html ให้เบราว์เซอร์โหลดรายชื่อภาพใหม่
import re
h = open('index.html').read()
open('index.html', 'w').write(re.sub(r'img-index\.js\?v=\d+', f'img-index.js?v={len(keys)}', h))
