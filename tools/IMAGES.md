# เพิ่มภาพคำศัพท์ (ทำซ้ำได้ทุกวันจนครบ)

คำศัพท์อยู่ใน `js/data-more.js` คำที่ยังไม่มีภาพจะยังไม่แสดงในเกม

1. `node tools/plan.cjs` → สร้าง `tools/queue.json` (แผ่นละ 16 ภาพ ตามลำดับ) ถ้าขึ้น 0 แปลว่าครบแล้ว
2. แต่ละแผ่น (`q00`, `q01`, …): สร้างภาพด้วย Magnific `images_generate` (prompt = ฟิลด์ `prompt`, aspectRatio 1:1, mode auto)
   → `creations_wait` → `creations_read` hq=medium (ได้ไฟล์ .jpg ในเครื่อง; ลิงก์ CDN โหลดตรงไม่ได้)
3. `python3 tools/sheet.py extract q00 <ไฟล์.jpg>` → เปิดดู `tools/work/q00.png` ตรวจว่าชิ้นที่ i ตรงกับคำที่ i
   - ตรงครบ: `python3 tools/sheet.py apply q00`
   - ไม่ตรงบางชิ้น: `python3 tools/sheet.py apply q00 "3=4,7=-"` (คำ 3 ใช้ชิ้น 4, คำ 7 ข้ามไปสร้างใหม่รอบหน้า)
   - ห้ามบันทึกภาพที่ผิดคำ มีตัวหนังสือ หรือซ้ำ — ข้ามไว้ดีกว่า
4. ครบรอบแล้ว: `python3 tools/build_index.py` (อัปเดต `js/img-index.js` + เลขเวอร์ชันใน index.html)
5. ทดสอบ `npm test`, commit, เปิด PR และ merge

ภาพตัวเลข 11–100 และสีเพิ่ม วาดด้วย `python3 tools/draw_local.py` (ไม่ใช้ AI)
