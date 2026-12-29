"""
第一章 · 南岸孤城 分区控制蓝图生成脚本 (layout_guide_v3_zoned.png)
用于锁定 5-6 km 海岸线、沉川大河、不对称斜塌残桥及四大核心地标的绝对距离与分区比例。
运行方式：python3 generate_layout_blueprint.py
"""
import os
from PIL import Image, ImageDraw, ImageFilter

def main():
    W, H = 1344, 756
    img = Image.new("RGBA", (W, H), (148, 154, 160, 255))
    draw = ImageDraw.Draw(img)

    # 1. Sky + distant northern mountain ridge
    draw.rectangle([0, 0, W, int(0.155 * H)], fill=(156, 162, 168, 255))
    ridge = [
        (0, int(0.155 * H)), (int(0.14 * W), int(0.125 * H)), (int(0.28 * W), int(0.145 * H)),
        (int(0.45 * W), int(0.112 * H)), (int(0.63 * W), int(0.142 * H)), (int(0.81 * W), int(0.110 * H)),
        (W, int(0.130 * H)), (W, int(0.165 * H)), (0, int(0.165 * H))
    ]
    draw.polygon(ridge, fill=(104, 112, 116, 255))

    # 2. Base urban landmass
    draw.rectangle([0, int(0.155 * H), W, H], fill=(122, 125, 122, 255))

    # 3. Soft semantic color-coded zones
    zones = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    zd = ImageDraw.Draw(zones)
    zd.ellipse([int(0.30 * W), int(0.26 * H), int(0.48 * W), int(0.49 * H)], fill=(105, 122, 108, 175))
    zd.ellipse([int(0.44 * W), int(0.24 * H), int(0.58 * W), int(0.45 * H)], fill=(116, 118, 122, 150))
    zd.ellipse([int(0.62 * W), int(0.45 * H), int(0.95 * W), int(0.84 * H)], fill=(86, 82, 80, 215))
    zd.polygon([
        (int(0.25 * W), int(0.46 * H)), (int(0.38 * W), int(0.48 * H)),
        (int(0.58 * W), int(0.70 * H)), (int(0.58 * W), int(0.86 * H)),
        (int(0.32 * W), int(0.86 * H)), (int(0.24 * W), int(0.64 * H)),
    ], fill=(104, 102, 98, 185))
    zd.ellipse([int(0.57 * W), int(0.26 * H), int(0.92 * W), int(0.46 * H)], fill=(178, 184, 190, 155))
    zd.ellipse([int(0.50 * W), int(0.44 * H), int(0.68 * W), int(0.58 * H)], fill=(176, 182, 188, 145))
    zones = zones.filter(ImageFilter.GaussianBlur(radius=28))
    img = Image.alpha_composite(img, zones)
    draw = ImageDraw.Draw(img)

    # 4. West River (Shenchuan River) + Southern Sea
    water = [
        (int(0.110 * W), int(0.155 * H)), (int(0.165 * W), int(0.155 * H)),
        (int(0.205 * W), int(0.265 * H)), (int(0.245 * W), int(0.460 * H)),
        (int(0.285 * W), int(0.640 * H)), (int(0.365 * W), int(0.835 * H)),
        (int(0.555 * W), int(0.855 * H)), (int(0.605 * W), int(0.835 * H)),
        (int(0.750 * W), int(0.850 * H)), (W, int(0.860 * H)),
        (W, H), (0, H), (0, int(0.995 * H)),
        (int(0.105 * W), int(0.950 * H)), (int(0.195 * W), int(0.775 * H)),
        (int(0.150 * W), int(0.625 * H)), (int(0.115 * W), int(0.395 * H)),
        (int(0.125 * W), int(0.280 * H)),
    ]
    draw.polygon(water, fill=(66, 82, 96, 255))

    # 5. Southwest Scorched Old Military Port
    nuke_port = [
        (0, int(0.625 * H)), (int(0.152 * W), int(0.635 * H)),
        (int(0.198 * W), int(0.775 * H)), (int(0.155 * W), int(0.915 * H)),
        (int(0.080 * W), H), (0, H)
    ]
    draw.polygon(nuke_port, fill=(42, 42, 44, 255))

    # 6. South Cargo Harbor pier
    harbor = [
        (int(0.345 * W), int(0.742 * H)), (int(0.560 * W), int(0.752 * H)),
        (int(0.572 * W), int(0.848 * H)), (int(0.368 * W), int(0.838 * H)),
    ]
    draw.polygon(harbor, fill=(96, 98, 100, 255))

    # 7. Organic arterial roads
    draw.line([(int(0.355 * W), int(0.155 * H)), (int(0.372 * W), int(0.280 * H)), (int(0.386 * W), int(0.396 * H))],
              fill=(88, 92, 96, 255), width=7)
    draw.line([(int(0.386 * W), int(0.396 * H)), (int(0.445 * W), int(0.384 * H)), (int(0.495 * W), int(0.366 * H))],
              fill=(92, 95, 98, 255), width=6)
    draw.line([
        (int(0.386 * W), int(0.396 * H)), (int(0.325 * W), int(0.460 * H)),
        (int(0.285 * W), int(0.535 * H)), (int(0.305 * W), int(0.635 * H)),
        (int(0.365 * W), int(0.748 * H))
    ], fill=(86, 90, 94, 255), width=7)

    # 8. Single asymmetrically collapsed bridge
    draw.polygon([
        (int(0.285 * W), int(0.608 * H)), (int(0.205 * W), int(0.622 * H)),
        (int(0.205 * W), int(0.636 * H)), (int(0.287 * W), int(0.622 * H)),
    ], fill=(78, 80, 82, 255))
    draw.polygon([
        (int(0.207 * W), int(0.623 * H)), (int(0.180 * W), int(0.665 * H)),
        (int(0.189 * W), int(0.674 * H)), (int(0.212 * W), int(0.635 * H)),
    ], fill=(56, 60, 66, 255))
    draw.polygon([
        (int(0.146 * W), int(0.632 * H)), (int(0.161 * W), int(0.630 * H)),
        (int(0.158 * W), int(0.642 * H)), (int(0.146 * W), int(0.644 * H)),
    ], fill=(64, 64, 66, 255))

    # 9. Core Landmarks
    draw.rectangle([int(0.368 * W), int(0.378 * H), int(0.408 * W), int(0.415 * H)], fill=(158, 148, 134, 255))
    draw.polygon([
        (int(0.486 * W), int(0.368 * H)), (int(0.504 * W), int(0.368 * H)),
        (int(0.499 * W), int(0.198 * H)), (int(0.491 * W), int(0.198 * H)),
    ], fill=(124, 136, 148, 255))
    draw.ellipse([int(0.485 * W), int(0.175 * H), int(0.505 * W), int(0.205 * H)], fill=(138, 152, 166, 255))
    draw.line([(int(0.495 * W), int(0.175 * H)), (int(0.495 * W), int(0.115 * H))], fill=(120, 132, 144, 255), width=3)
    draw.rectangle([int(0.738 * W), int(0.592 * H), int(0.812 * W), int(0.656 * H)], fill=(182, 184, 188, 255))
    draw.rectangle([int(0.760 * W), int(0.568 * H), int(0.794 * W), int(0.625 * H)], fill=(202, 204, 208, 255))

    out_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "layout_guide_v3_zoned.png")
    img.convert("RGB").save(out_path, "PNG")
    print("Generated blueprint:", out_path)

if __name__ == "__main__":
    main()
