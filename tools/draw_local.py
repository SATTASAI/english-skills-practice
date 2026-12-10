"""วาดภาพที่ไม่ต้องใช้ AI: ตัวเลข 11–100 และจุดสีเพิ่ม (ย้อมสีจากภาพ p13-red)"""
import numpy as np, cv2
from PIL import Image, ImageDraw, ImageFont
F = '/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
COLS = [(240,96,96),(46,184,128),(79,124,255),(255,159,67),(162,89,255),(0,168,204)]
NUM = {'eleven':11,'twelve':12,'thirteen':13,'fourteen':14,'fifteen':15,'sixteen':16,'seventeen':17,'eighteen':18,
       'nineteen':19,'twenty':20,'thirty':30,'forty':40,'fifty':50,'sixty':60,'seventy':70,'eighty':80,'ninety':90,'one-hundred':100}
def save(key, im, maxd=256):
    bb = im.getbbox(); im = im.crop(bb)
    w, h = im.size; s = min(1, (maxd-12)/max(w, h))
    if s < 1: im = im.resize((round(w*s), round(h*s)), Image.LANCZOS)
    D = max(im.size)+12; can = Image.new('RGBA', (D, D), (0,0,0,0))
    can.paste(im, ((D-im.size[0])//2, (D-im.size[1])//2), im)
    can.save(f'img/{key}.webp', 'WEBP', quality=88, method=6)
def number(n, col):
    S = 4; W = 300*S; im = Image.new('RGBA', (W, 300*S), (0,0,0,0)); d = ImageDraw.Draw(im)
    f = ImageFont.truetype(F, (150 if n < 100 else 120)*S); t = str(n)
    bw = d.textbbox((0,0), t, font=f); x = (W-(bw[2]-bw[0]))//2 - bw[0]
    d.text((x, 10*S - bw[1]), t, font=f, fill=col, stroke_width=12*S, stroke_fill=(255,255,255))
    y0 = 10*S + (bw[3]-bw[1]) + 22*S; r = 9*S
    if n <= 20:  # จุดแถวละ 5
        for i in range(n):
            cx = W//2 + ((i%5) - 2)*28*S; cy = y0 + (i//5)*28*S
            d.ellipse((cx-r, cy-r, cx+r, cy+r), fill=col)
    else:  # แท่งละ 10
        k = n//10
        for i in range(k):
            cx = W//2 + (i - (k-1)/2)*24*S
            d.rounded_rectangle((cx-8*S, y0-r, cx+8*S, y0+60*S), radius=6*S, fill=col)
    return im.resize((300, 300), Image.LANCZOS)
for i, (k, n) in enumerate(NUM.items()):
    save(f'p13-{k}', number(n, COLS[i % len(COLS)]))
# สี: ย้อมจุดสีแดงเดิมเป็นสีใหม่ โดยเก็บแสงเงาไว้
COLOR = {'gold':(212,165,32),'silver':(176,184,196),'light-blue':(110,196,255),'dark-blue':(22,46,140),
         'light-green':(150,222,110),'dark-green':(20,110,55)}
base = np.array(Image.open('img/p13-red.webp').convert('RGBA')).astype(np.float32)
rgb, a = base[..., :3], base[..., 3:]
mx, mn = rgb.max(-1), rgb.min(-1); sat = (mx-mn)/np.maximum(mx, 1)
shade = (rgb[..., 0] / 225.0)[..., None]  # ความสว่างอิงช่องแดง
for k, c in COLOR.items():
    tint = np.clip(np.array(c, np.float32) * shade + np.maximum(shade-1, 0)*255, 0, 255)
    out = np.where((sat > 0.35)[..., None], tint, rgb)
    save(f'p13-{k}', Image.fromarray(np.concatenate([out, a], -1).astype(np.uint8), 'RGBA'))
print('ok', len(NUM)+len(COLOR))
