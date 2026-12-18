"""
Ürün görsellerindeki Türkçe etiket başlığını Arapça/Rusça ile değiştirir.
Kullanım:  python scripts/relabel-images.py [slug ...]   (boşsa hepsi)
Çıktı:     public/images/products/<dil>/<slug>.webp  +  src/lib/localized-images.json
Yalnızca etiketi olan spreyler için çalışır; bulunamazsa ürün atlanır (site özgün görseli kullanır).
Bağımlılıklar: pillow numpy arabic-reshaper python-bidi
"""
import sys, json, os, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import arabic_reshaper
from bidi.algorithm import get_display

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "public")
PRODUCTS = json.load(open(os.path.join(ROOT, "seed/snapshot/products.json"), encoding="utf-8"))
FONTS = "C:/Windows/Fonts/"

def runs(mask, gap=3):
    out, start, last = [], None, None
    for y, v in enumerate(mask):
        if v:
            if start is None: start = y
            last = y
        elif start is not None and y - last > gap:
            out.append((start, last)); start = None
    if start is not None: out.append((start, last))
    return out

OVERRIDES_PATH = os.path.join(ROOT, "scripts/relabel-overrides.json")
OVERRIDES = json.load(open(OVERRIDES_PATH, encoding="utf-8")) if os.path.exists(OVERRIDES_PATH) else {}

def analyse(im, slug=""):
    """Etiket başlık bölgesini (t0..t1) bulur. Elle düzeltme: scripts/relabel-overrides.json {slug:{t0,t1}} veya {slug:null} (atla)."""
    a = np.array(im.convert("RGBA")).astype(float)
    H, W = a.shape[:2]
    alpha = a[:, :, 3]
    row = alpha[int(H * 0.45)] > 200
    xs = np.where(row)[0]
    if len(xs) < W * 0.35: return None
    xl, xr = xs.min(), xs.max()
    cx, half = (xl + xr) / 2, (xr - xl) / 2
    if half < 60: return None
    ov = OVERRIDES.get(slug, "auto")
    if ov is None: return None
    if ov != "auto":
        return dict(cx=cx, half=half, t0=ov["t0"], t1=ov["t1"], a=a, W=W, H=H)
    c0, c1 = int(cx - half * 0.62), int(cx + half * 0.62)
    comp = a[:, :, :3] * (a[:, :, 3:4] / 255) + 255 * (1 - a[:, :, 3:4] / 255)
    g = comp.mean(axis=2)
    dens = (np.abs(np.diff(g[:, c0:c1], axis=1)) > 38).sum(axis=1)
    rs = [r for r in runs(dens > 3) if r[1] - r[0] >= 8 and r[0] > H * 0.18]
    li = next((i for i, r in enumerate(rs) if r[1] - r[0] >= 45), None)
    if li is None: return None
    y_start = rs[li][1] + 4
    # PS (PROFESSIONAL SOLUTIONS) satırını geç
    nxt = rs[li + 1:]
    if nxt and nxt[0][1] - nxt[0][0] <= 30: y_start = nxt[0][1] + 4; nxt = nxt[1:]
    # satır başına ortanca renk: bant boyunca sabit, fotoğrafta değişken
    e0, e1 = int(cx + half * 0.86), int(cx + half * 0.95)
    e2, e3 = int(cx - half * 0.95), int(cx - half * 0.86)
    med = (np.median(comp[:, e0:e1, :], axis=1) + np.median(comp[:, e2:e3, :], axis=1)) / 2
    if not nxt: return None
    ys = max(nxt[0][0] - 16, y_start)
    ref = np.median(med[ys:ys + 10], axis=0)
    y_end = ys
    for y in range(ys, int(H * 0.8)):
        if np.abs(med[y] - ref).max() > 42: break
        ref = ref * 0.97 + med[y] * 0.03
        y_end = y
    band = [r for r in nxt if r[0] >= y_start - 2 and r[1] <= y_end + 6]
    if len(band) < 2: return None
    sub, title = band[-1], band[:-1]
    t0, t1 = title[0][0], title[-1][1]
    if t1 - t0 < 30 or sub[0] - t1 > 140: return None
    return dict(cx=cx, half=half, t0=t0, t1=t1, a=a, W=W, H=H, dbg=(y_start, y_end, sub[0]))

def font_for(lang, size):
    if lang == "ar":
        return ImageFont.truetype(FONTS + "tahomabd.ttf", size)
    f = ImageFont.truetype(FONTS + "bahnschrift.ttf", size)
    try: f.set_variation_by_name("Bold Condensed")
    except Exception:
        try: f.set_variation_by_axes([700, 75])
        except Exception: pass
    return f

def render(info, text, lang):
    a, W, H = info["a"].copy(), info["W"], info["H"]
    cx, half, t0, t1 = info["cx"], info["half"], info["t0"], info["t1"]
    pad = 6
    ya, yb = max(t0 - pad, 0), min(t1 + pad, H - 1)
    orig = a.copy()
    # arka plan: üst ve alt temiz satırlar arasında enterpolasyon
    for y in range(ya + 1, yb):
        t = (y - ya) / (yb - ya); a[y, :, :] = orig[ya] * (1 - t) + orig[yb] * t
    # yazı rengi: silinen alandaki arka plandan en çok ayrışan piksellerin ortancası
    reg = orig[t0:t1 + 1, int(cx - half * .6):int(cx + half * .6), :3]
    bgreg = a[t0:t1 + 1, int(cx - half * .6):int(cx + half * .6), :3]
    diff = np.abs(reg - bgreg).sum(axis=2)
    sel = diff > np.percentile(diff, 93)
    col = np.median(reg[sel], axis=0) if sel.any() else np.array([255, 255, 255.])
    col = np.clip(col, 0, 255)
    bgl = float(bgreg.mean()); cl = float(col.mean())
    if abs(cl - bgl) < 90: col = np.array([255., 255., 255.]) if bgl < 150 else np.array([20., 20., 20.])
    rtl = lang == "ar"
    shape = (lambda t: get_display(arabic_reshaper.reshape(t))) if rtl else (lambda t: t.upper())
    S = 3
    layer = Image.new("L", (W * S, H * S), 0); d = ImageDraw.Draw(layer)
    maxw = half * 1.62 * S
    top, bot = t0 * S, (t1 + 1) * S
    size = 120 * S; lines = [text]; lh = size
    maxlines = 3
    while size > 14 * S:
        f = font_for(lang, size)
        words = text.split(); lines, cur = [], ""
        for w in words:
            t = (cur + " " + w).strip()
            if d.textlength(shape(t), font=f) <= maxw or not cur: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
        lh = int(size * 1.12)
        if len(lines) <= maxlines and len(lines) * lh <= (bot - top) and all(d.textlength(shape(l), font=f) <= maxw for l in lines): break
        size -= 2 * S
    y = top + ((bot - top) - len(lines) * lh) // 2
    sw = int(size * 0.03) if rtl else 0
    for l in lines:
        s = shape(l); w = d.textlength(s, font=f)
        d.text((cx * S - w / 2, y), s, font=f, fill=255, stroke_width=sw, stroke_fill=255); y += lh
    k = 0.12; mid = (t0 + t1) / 2
    layer = layer.transform(layer.size, Image.AFFINE, (1, k, -k * mid * S, 0, 1, 0), Image.BICUBIC)
    m = np.array(layer.resize((W, H), Image.LANCZOS)).astype(float) / 255
    # silindir bükülmesi
    HALF = half * 0.97; R = HALF * 1.25
    xs = np.arange(W); xd = (xs - cx) / HALF
    ok = np.abs(xd) < 0.999
    xsrc = cx + R * np.arcsin(np.clip(xd, -0.999, 0.999))
    warped = np.zeros_like(m)
    for yy in range(max(t0 - 14, 0), min(t1 + 14, H)):
        warped[yy] = np.interp(xsrc, xs, m[yy], left=0, right=0) * ok
    # gölge profili
    refrow = orig[ya, :, :3].mean(axis=1)
    ref = np.convolve(refrow, np.ones(9) / 9, mode="same")
    cm = ref[int(cx) - 50:int(cx) + 50].max()
    if cm > 70: shade = np.clip(ref / cm, 0.35, 1.0)
    else: shade = np.clip(np.cos(np.arcsin(np.clip(xd, -0.99, 0.99))) ** 0.6, 0.35, 1.0)
    tint = col[None, :] * (0.55 + 0.45 * shade[:, None])
    out = a.copy()
    for c in range(3):
        out[:, :, c] = a[:, :, c] * (1 - warped) + tint[:, c][None, :] * warped
    return Image.fromarray(np.clip(out, 0, 255).astype("uint8"), "RGBA")

def main():
    want = set(sys.argv[1:])
    mapping_path = os.path.join(ROOT, "src/lib/localized-images.json")
    mapping = json.load(open(mapping_path, encoding="utf-8")) if os.path.exists(mapping_path) else {}
    done, skipped = 0, []
    for p in sorted(PRODUCTS.values(), key=lambda x: x["slug"]):
        if want and p["slug"] not in want: continue
        base = p["gorsel"]["ana"]
        im = Image.open(PUB + base)
        info = analyse(im, p['slug'])
        if not info: skipped.append(p["slug"]); continue
        entry = {"base": base}
        for lang in ("ar", "ru"):
            text = p["ad"][lang]
            out = render(info, text, lang)
            d = os.path.join(PUB, "images/products", lang); os.makedirs(d, exist_ok=True)
            out.save(os.path.join(d, p["slug"] + ".webp"), "WEBP", quality=88, method=6)
            entry[lang] = f"/images/products/{lang}/{p['slug']}.webp"
        mapping[p["slug"]] = entry; done += 1
    for s in skipped: mapping.pop(s, None)
    json.dump(mapping, open(mapping_path, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"üretilen: {done}  atlanan: {len(skipped)}"); print("atlanan:", ", ".join(skipped))

if __name__ == "__main__":
    main()
