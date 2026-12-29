"""
第一章 · 南岸孤城 写实定稿规划图文字与分区标注工程脚本
读取同目录底图 ch1_coastal_city_base_realistic.jpg，叠加分区圈、战术路线与中文标注卡片，
输出 第一章_南岸孤城写实定稿规划图.png。
运行方式：python3 render_map_overlay.py
"""
import os
import math
from PIL import Image, ImageDraw, ImageFont

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SRC_IMG = os.path.join(BASE_DIR, "ch1_coastal_city_base_realistic.jpg")
OUT_IMG = os.path.join(BASE_DIR, "第一章_南岸孤城写实定稿规划图.png")

FONT_CANDIDATES = [
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
    "C:/Windows/Fonts/msyhbd.ttc",
    "C:/Windows/Fonts/msyh.ttc",
    "/System/Library/Fonts/PingFang.ttc",
]

def resolve_fonts():
    found = [p for p in FONT_CANDIDATES if os.path.exists(p)]
    if not found:
        return None, None
    return found[0], (found[1] if len(found) > 1 else found[0])

FONT_BOLD, FONT_REG = resolve_fonts()

def get_font(size, bold=False):
    path = FONT_BOLD if bold else FONT_REG
    if path:
        return ImageFont.truetype(path, size)
    return ImageFont.load_default()

def draw_dashed_ellipse(draw_obj, cx, cy, rx, ry, fill_rgba, stroke_rgba, width=2, num_dashes=48):
    draw_obj.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=fill_rgba)
    for i in range(0, num_dashes, 2):
        a0 = 2 * math.pi * i / num_dashes
        a1 = 2 * math.pi * (i + 1) / num_dashes
        x0, y0 = cx + rx * math.cos(a0), cy + ry * math.sin(a0)
        x1, y1 = cx + rx * math.cos(a1), cy + ry * math.sin(a1)
        draw_obj.line([(x0, y0), (x1, y1)], fill=stroke_rgba, width=width)

def draw_dashed_polyline(draw_obj, pts, color, width=3, dash_len=12, gap_len=8):
    for i in range(len(pts) - 1):
        x0, y0 = pts[i]
        x1, y1 = pts[i + 1]
        dist = math.hypot(x1 - x0, y1 - y0)
        if dist == 0:
            continue
        dx, dy = (x1 - x0) / dist, (y1 - y0) / dist
        pos = 0.0
        while pos < dist:
            end = min(pos + dash_len, dist)
            draw_obj.line([(x0 + dx * pos, y0 + dy * pos), (x0 + dx * end, y0 + dy * end)], fill=color, width=width)
            pos += dash_len + gap_len

def draw_pin(draw_obj, x, y, ring_color, r_outer=8, r_inner=4):
    draw_obj.ellipse([x - r_outer - 2, y - r_outer - 2, x + r_outer + 2, y + r_outer + 2], fill=(0, 0, 0, 160))
    draw_obj.ellipse([x - r_outer, y - r_outer, x + r_outer, y + r_outer], fill=ring_color)
    draw_obj.ellipse([x - r_inner, y - r_inner, x + r_inner, y + r_inner], fill=(255, 255, 255, 255))

def draw_pill(draw_obj, cx, cy, text, border_color, fill_color=(16, 22, 30, 220), text_color=(240, 244, 248, 255), font_size=13, pad_x=11, pad_y=5):
    f = get_font(font_size, bold=False)
    bbox = draw_obj.textbbox((0, 0), text, font=f)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    bw, bh = tw + pad_x * 2, th + pad_y * 2 + 2
    x0, y0 = int(cx - bw / 2), int(cy - bh / 2)
    x1, y1 = x0 + bw, y0 + bh
    draw_obj.rounded_rectangle([x0, y0, x1, y1], radius=bh // 2, fill=fill_color, outline=border_color, width=1)
    draw_obj.text((x0 + pad_x, y0 + pad_y - 1), text, font=f, fill=text_color)
    return (x0, y0, x1, y1)

def draw_card(draw_obj, x0, y0, title, subtitle, border_color, title_size=16, sub_size=12, pad_x=12, pad_y=8):
    ft = get_font(title_size, bold=True)
    fs = get_font(sub_size, bold=False)
    tb = draw_obj.textbbox((0, 0), title, font=ft)
    sb = draw_obj.textbbox((0, 0), subtitle, font=fs)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    sw, sh = sb[2] - sb[0], sb[3] - sb[1]
    bw = max(tw, sw) + pad_x * 2
    bh = th + sh + pad_y * 2 + 6
    x1, y1 = x0 + bw, y0 + bh
    draw_obj.rounded_rectangle([x0 + 2, y0 + 3, x1 + 2, y1 + 3], radius=8, fill=(0, 0, 0, 125))
    draw_obj.rounded_rectangle([x0, y0, x1, y1], radius=8, fill=(14, 19, 26, 230), outline=border_color, width=2)
    draw_obj.text((x0 + pad_x, y0 + pad_y - 1), title, font=ft, fill=(248, 250, 252, 255))
    draw_obj.text((x0 + pad_x, y0 + pad_y + th + 5), subtitle, font=fs, fill=(208, 216, 226, 245))
    return (x0, y0, x1, y1)

def main():
    base = Image.open(SRC_IMG).convert("RGBA")
    W, H = base.size
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    p_safe = (int(0.387 * W), int(0.395 * H))
    p_tower = (int(0.495 * W), int(0.195 * H))
    p_tower_base = (int(0.495 * W), int(0.355 * H))
    p_hosp = (int(0.768 * W), int(0.638 * H))
    p_port = (int(0.440 * W), int(0.775 * H))
    p_nuke = (int(0.105 * W), int(0.775 * H))

    draw_dashed_ellipse(draw, p_safe[0], p_safe[1], int(0.068 * W), int(0.065 * H), (46, 204, 113, 36), (62, 224, 130, 215), width=2)
    draw_dashed_ellipse(draw, p_hosp[0], p_hosp[1], int(0.122 * W), int(0.128 * H), (231, 76, 60, 42), (242, 92, 84, 220), width=2)
    draw_dashed_ellipse(draw, p_port[0], p_port[1], int(0.115 * W), int(0.088 * H), (230, 126, 34, 34), (245, 152, 66, 215), width=2)

    draw_dashed_polyline(draw, [p_safe, (int(0.445 * W), int(0.380 * H)), p_tower_base], (245, 196, 52, 235), width=3, dash_len=10, gap_len=7)
    draw_dashed_polyline(draw, [
        (p_safe[0] - int(0.032 * W), p_safe[1] + int(0.022 * H)),
        (int(0.285 * W), int(0.515 * H)),
        (int(0.305 * W), int(0.630 * H)),
        (int(0.370 * W), int(0.718 * H)),
    ], (245, 152, 66, 235), width=3, dash_len=12, gap_len=8)
    draw_dashed_polyline(draw, [
        (p_safe[0] + int(0.045 * W), p_safe[1] + int(0.035 * H)),
        (int(0.545 * W), int(0.505 * H)),
        (int(0.660 * W), int(0.578 * H)),
    ], (242, 92, 84, 215), width=3, dash_len=10, gap_len=8)

    c_safe = draw_card(draw, int(0.258 * W), int(0.155 * H), "① 安全区（单栋超市 + 地下车库）", "写实单栋比例 · 绿圈为周边日常低密辐射圈", (52, 211, 125, 255))
    draw.line([(p_safe[0], c_safe[3]), (p_safe[0], p_safe[1] - 9)], fill=(52, 211, 125, 235), width=2)

    c_tower = draw_card(draw, int(0.568 * W), int(0.115 * H), "② 高塔（现代钢构观景信号塔）", "距安全区约 0.7 km · 顶层电台与俯瞰火海", (245, 196, 52, 255))
    draw.line([(c_tower[0], (c_tower[1] + c_tower[3]) // 2 + 4), (p_tower[0] + 9, p_tower[1])], fill=(245, 196, 52, 235), width=2)

    c_hosp = draw_card(draw, int(0.704 * W), int(0.840 * H), "③ 市医院（东南高密红区死地）", "老城杂乱密集尸海 · 平时禁区 / 月末血清火拼", (242, 92, 84, 255))
    draw.line([(p_hosp[0], c_hosp[1]), (p_hosp[0], p_hosp[1] + 9)], fill=(242, 92, 84, 235), width=2)

    c_port = draw_card(draw, int(0.348 * W), int(0.896 * H), "④ 海港 / 码头冷库（河口南岸橙区）", "低尸密工业外缘 + 零星异变海产 · 适合独探", (245, 152, 66, 255))
    draw.line([(p_port[0], c_port[1]), (p_port[0], p_port[1] + 9)], fill=(245, 152, 66, 235), width=2)

    c_nuke = draw_card(draw, int(0.014 * W), int(0.868 * H), "西南隔江：焦寂老港（残桥对岸）", "不对称斜塌残桥 · 焦寂压迫远景", (155, 170, 188, 240), title_size=15, sub_size=12)
    draw.line([(p_nuke[0], c_nuke[1]), (p_nuke[0], p_nuke[1] + 9)], fill=(180, 192, 206, 230), width=2)

    draw_pill(draw, int(0.428 * W), int(0.034 * H), "↑ 正北：北郊涵洞 / 往地图2沉川河口与森岭", (70, 170, 130, 230), fill_color=(24, 52, 42, 225), font_size=14)
    draw_pill(draw, int(0.106 * W), int(0.265 * H), "← 西侧：沉川大河入海口", (90, 150, 195, 220), fill_color=(20, 38, 54, 215), font_size=13)
    draw_pill(draw, int(0.258 * W), int(0.958 * H), "↓ 正南：南境深海", (90, 150, 195, 220), fill_color=(20, 38, 54, 215), font_size=13)
    draw_pill(draw, int(0.515 * W), int(0.415 * H), "短距戒严街（约0.7km · 高智丧尸钓鱼恐吓）", (245, 196, 52, 220), font_size=13)
    draw_pill(draw, int(0.422 * W), int(0.650 * H), "沿江低密绕行线（约2km · 避开红区→独探码头）", (245, 152, 66, 220), font_size=12)
    draw_pill(draw, int(0.605 * W), int(0.530 * H), "月末远途强推线（约3–3.5km）", (242, 92, 84, 220), font_size=13)

    lx0, ly0 = int(0.014 * W), int(0.018 * H)
    lw, lh = int(0.222 * W), int(0.172 * H)
    draw.rounded_rectangle([lx0 + 2, ly0 + 3, lx0 + lw + 2, ly0 + lh + 3], radius=9, fill=(0, 0, 0, 130))
    draw.rounded_rectangle([lx0, ly0, lx0 + lw, ly0 + lh], radius=9, fill=(14, 19, 26, 232), outline=(95, 112, 130, 180), width=1)
    draw.text((lx0 + 14, ly0 + 10), "南岸孤城 · 写实分区规划图", font=get_font(17, bold=True), fill=(248, 250, 252, 255))
    draw.text((lx0 + 14, ly0 + 34), "5–6 km 写实航拍 | 分区蓝图+实景参考融合", font=get_font(11, bold=False), fill=(168, 180, 194, 240))

    legend_items = [
        ((52, 211, 125, 255), "绿圈：单栋超市安全区与日常辐射圈"),
        ((245, 196, 52, 255), "黄线：0.7 km 近塔短距沿路戒严线"),
        ((245, 152, 66, 255), "橙线/区：2 km 沿江低密线 → 河口码头"),
        ((242, 92, 84, 255),  "红圈：3–3.5 km 东南老城高密医院死区"),
    ]
    for idx, (col, txt) in enumerate(legend_items):
        yy = ly0 + 56 + idx * 18
        draw.ellipse([lx0 + 15, yy + 3, lx0 + 23, yy + 11], fill=col)
        draw.text((lx0 + 29, yy - 1), txt, font=get_font(12, bold=False), fill=(226, 232, 240, 250))

    draw_pin(draw, p_safe[0], p_safe[1], (52, 211, 125, 255))
    draw_pin(draw, p_tower[0], p_tower[1], (245, 196, 52, 255))
    draw_pin(draw, p_hosp[0], p_hosp[1], (242, 92, 84, 255))
    draw_pin(draw, p_port[0], p_port[1], (245, 152, 66, 255))
    draw_pin(draw, p_nuke[0], p_nuke[1], (155, 170, 188, 255), r_outer=7, r_inner=3)

    Image.alpha_composite(base, overlay).convert("RGB").save(OUT_IMG, "PNG")
    print("Rendered overlay map:", OUT_IMG)

if __name__ == "__main__":
    main()
