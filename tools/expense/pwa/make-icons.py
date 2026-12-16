"""產生 App icon：深綠底、白色收據、黃色螢光筆線（跟 App 的「可扣稅 = 螢光筆」一致）。"""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).parent / "icons"
OUT.mkdir(exist_ok=True)
GREEN, PAPER, MARK, INK = (11, 110, 95), (255, 255, 255), (244, 218, 78), (23, 33, 31)

def icon(size: int, path: Path, radius_ratio: float) -> None:
    s = size * 4  # 先畫大再縮小，邊緣比較平滑
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle([0, 0, s, s], radius=int(s * radius_ratio), fill=GREEN)
    x0, y0, x1, y1 = int(s * .28), int(s * .18), int(s * .72), int(s * .84)
    d.rectangle([x0, y0, x1, y1], fill=PAPER)
    tooth = (x1 - x0) / 6  # 收據底部鋸齒
    for i in range(6):
        d.polygon([(x0 + i * tooth, y1), (x0 + (i + .5) * tooth, y1 + s * .04), (x0 + (i + 1) * tooth, y1)], fill=PAPER)
    for j, w in enumerate([.8, .6, .7, .5]):
        y = y0 + s * (.12 + j * .13)
        if j == 2:
            d.rectangle([x0 + s * .03, y - s * .035, x0 + (x1 - x0) * .9, y + s * .035], fill=MARK)
        d.rectangle([x0 + s * .05, y - s * .012, x0 + s * .05 + (x1 - x0 - s * .1) * w, y + s * .012], fill=INK)
    img.resize((size, size), Image.LANCZOS).save(path)

icon(192, OUT / "icon-192.png", .22)
icon(512, OUT / "icon-512.png", 0)        # maskable：不要圓角，系統自己裁
icon(180, OUT / "apple-touch-icon.png", 0)
print("icons ->", OUT)
