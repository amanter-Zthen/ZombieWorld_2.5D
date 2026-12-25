"""
ZombieWorld 2.5D · Exclusively Atlas-Driven Dual-Layer 2K GIS Vector Compositor (v4.0 Final)

SINGLE SOURCE OF TRUTH CONTRACT:
  - Reads 100% of territorial border polylines, 27 location coordinates, active routes (by explicit ID),
    and overlay decoration coordinates live from ../Atlas.json (1000 x 562.5 logical canvas
    calibrated 1:1 to the 2720 x 1530 velvety satellite master maps: x_pct = x/10, y_pct = y/5.625).
  - SLICE-00_PREWAR strictly enforces `player_handout_allowed_location_ids` and reads displayed names
    exclusively from `prewar_player_safe_name_zh` (zero hidden/post-war locations, zero spoilers).

Inputs (immutable clean textless 2K base maps alongside this script):
  - SLICE-00_PREWAR_base_2k.jpg
  - SLICE-01_BOOK1_CULT_base_2k.jpg

Outputs (2x supersampled anti-aliased RGBA overlays + merged 2K PNGs):
  - SLICE-00_PREWAR_overlay_2k.png / SLICE-00_PREWAR_layered_2k.png
  - SLICE-01_BOOK1_CULT_overlay_2k.png / SLICE-01_BOOK1_CULT_layered_2k.png

Usage:
  python Story/MapEngine/Assets/render_gis_layers.py
"""

import json
import math
import os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ASSETS = Path(__file__).resolve().parent
ATLAS_PATH = ASSETS.parent / "Atlas.json"
BASE_S0 = ASSETS / "SLICE-00_PREWAR_base_2k.jpg"
BASE_S1 = ASSETS / "SLICE-01_BOOK1_CULT_base_2k.jpg"

ATLAS = json.loads(ATLAS_PATH.read_text(encoding="utf-8"))
LOC_MAP = {loc["id"]: loc for loc in ATLAS["locations"]}
SLICES = {s["id"]: s for s in ATLAS["time_slices"]}
BORDERS = ATLAS["macro_entities"]["rendered_border_polylines"]


def _resolve_font(env_key: str, candidates: list[str]) -> str:
    override = os.environ.get(env_key)
    if override and Path(override).is_file():
        return override
    for c in candidates:
        if Path(c).is_file():
            return c
    raise FileNotFoundError(f"No CJK font found for {env_key}; tried: {candidates}")


FONT_BOLD = _resolve_font(
    "ZW_FONT_BOLD",
    [
        r"C:\Windows\Fonts\msyhbd.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
        "/System/Library/Fonts/PingFang.ttc",
    ],
)
FONT_REG = _resolve_font(
    "ZW_FONT_REG",
    [
        r"C:\Windows\Fonts\msyh.ttc",
        r"C:\Windows\Fonts\simhei.ttf",
        "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
        "/System/Library/Fonts/PingFang.ttc",
    ],
)

W, H = 2720, 1530
SS = 2  # 2x supersampling for razor-sharp anti-aliased vectors
SW, SH = W * SS, H * SS


def P(x_pct: float, y_pct: float) -> tuple[float, float]:
    return (x_pct / 100.0 * SW, y_pct / 100.0 * SH)


def PC(coords: list[float], dx_pct: float = 0.0, dy_pct: float = 0.0) -> tuple[float, float]:
    return P(coords[0] / 10.0 + dx_pct, coords[1] / 5.625 + dy_pct)


def PL(loc_id: str, dx_pct: float = 0.0, dy_pct: float = 0.0) -> tuple[float, float]:
    return PC(LOC_MAP[loc_id]["coords"], dx_pct, dy_pct)


def route_by_id(slice_id: str, route_id: str) -> dict:
    for r in SLICES[slice_id]["active_routes"]:
        if r["id"] == route_id:
            return r
    raise KeyError(f"Route {route_id} not found in {slice_id}")


def load_font(size: float, bold: bool = True) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REG, int(size * SS))


def draw_dashed_circle(d, cx, cy, r, color, width=2.2, dash_deg=6, gap_deg=4):
    w = max(1, int(width * SS))
    bbox = [cx - r, cy - r, cx + r, cy + r]
    angle = 0.0
    while angle < 360.0:
        end = min(360.0, angle + dash_deg)
        d.arc(bbox, start=angle, end=end, fill=color, width=w)
        angle += dash_deg + gap_deg


def draw_solid_circle(d, cx, cy, r, outline=None, fill=None, width=2.0):
    bbox = [cx - r, cy - r, cx + r, cy + r]
    if fill:
        d.ellipse(bbox, fill=fill)
    if outline:
        d.ellipse(bbox, outline=outline, width=max(1, int(width * SS)))


def draw_dashed_rect(d, x1, y1, x2, y2, color, width=2.4, dash=14, gap=9):
    w = max(1, int(width * SS))
    dl, gl = dash * SS, gap * SS

    def dashed_seg(ax, ay, bx, by):
        dist = math.hypot(bx - ax, by - ay)
        if dist == 0:
            return
        ux, uy = (bx - ax) / dist, (by - ay) / dist
        pos = 0.0
        while pos < dist:
            e = min(dist, pos + dl)
            d.line([(ax + ux * pos, ay + uy * pos), (ax + ux * e, ay + uy * e)], fill=color, width=w)
            pos += dl + gl

    dashed_seg(x1, y1, x2, y1)
    dashed_seg(x2, y1, x2, y2)
    dashed_seg(x2, y2, x1, y2)
    dashed_seg(x1, y2, x1, y1)


def eval_bezier(pts, steps=90):
    out = []
    n = len(pts) - 1
    for i in range(steps + 1):
        t = i / steps
        x = y = 0.0
        for k, (px, py) in enumerate(pts):
            b = math.comb(n, k) * ((1 - t) ** (n - k)) * (t ** k)
            x += b * px
            y += b * py
        out.append((x, y))
    return out


def eval_catmull_rom(pts, samples_per_seg=28):
    """Smooth spline passing directly through every waypoint."""
    if len(pts) < 3:
        return pts
    ext = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(ext) - 2):
        p0, p1, p2, p3 = ext[i - 1], ext[i], ext[i + 1], ext[i + 2]
        for s in range(samples_per_seg):
            t = s / samples_per_seg
            t2, t3 = t * t, t * t * t
            x = 0.5 * (
                (2 * p1[0])
                + (-p0[0] + p2[0]) * t
                + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2
                + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3
            )
            y = 0.5 * (
                (2 * p1[1])
                + (-p0[1] + p2[1]) * t
                + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2
                + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3
            )
            out.append((x, y))
    out.append(pts[-1])
    return out


def draw_arrow_head(d, tip, tail, color, size=18, width_ratio=0.65):
    tx, ty = tip
    bx, by = tail
    ang = math.atan2(ty - by, tx - bx)
    s = size * SS
    p1 = (tx, ty)
    p2 = (tx - s * math.cos(ang - width_ratio), ty - s * math.sin(ang - width_ratio))
    p3 = (tx - s * 0.72 * math.cos(ang), ty - s * 0.72 * math.sin(ang))
    p4 = (tx - s * math.cos(ang + width_ratio), ty - s * math.sin(ang + width_ratio))
    d.polygon([p1, p2, p3, p4], fill=color)


def draw_polyline(d, poly, color, width=5.0, dashed=False, dash=14, gap=10, arrow=True, arrow_size=22, outline_color=None):
    w = max(1, int(width * SS))
    if not dashed:
        if outline_color:
            d.line(poly, fill=outline_color, width=w + 4 * SS, joint="curve")
        d.line(poly, fill=color, width=w, joint="curve")
    else:
        dl, gl = dash * SS, gap * SS
        acc = 0.0
        drawing = True
        for i in range(1, len(poly)):
            p0, p1 = poly[i - 1], poly[i]
            dlen = math.hypot(p1[0] - p0[0], p1[1] - p0[1])
            if dlen == 0:
                continue
            rem = dlen
            cx, cy = p0
            ux, uy = (p1[0] - p0[0]) / dlen, (p1[1] - p0[1]) / dlen
            while rem > 0:
                limit = (dl if drawing else gl) - acc
                step = min(rem, limit)
                nx, ny = cx + ux * step, cy + uy * step
                if drawing:
                    if outline_color:
                        d.line([(cx, cy), (nx, ny)], fill=outline_color, width=w + 3 * SS)
                    d.line([(cx, cy), (nx, ny)], fill=color, width=w)
                cx, cy = nx, ny
                acc += step
                rem -= step
                if acc >= (dl if drawing else gl) - 1e-6:
                    acc = 0.0
                    drawing = not drawing
    if arrow and len(poly) >= 6:
        if outline_color:
            draw_arrow_head(d, poly[-1], poly[-6], outline_color, size=arrow_size + 4)
        draw_arrow_head(d, poly[-1], poly[-6], color, size=arrow_size)


def draw_curve(d, pts, color, width=5.0, dashed=False, dash=14, gap=10, arrow=True, arrow_size=22, outline_color=None):
    poly = eval_bezier(pts, steps=120)
    draw_polyline(d, poly, color, width, dashed, dash, gap, arrow, arrow_size, outline_color)


def draw_atlas_borders(d, color, width=2.0):
    """Draw shared territorial dividers strictly from Atlas.json rendered_border_polylines."""
    for key in ("N1_N2", "N2_N3", "N3_N4_AND_N2_N4"):
        pts = [PC(c) for c in BORDERS[key]]
        draw_polyline(d, pts, color=color, width=width, dashed=True, dash=12, gap=10, arrow=False)


def draw_halo_text(d, xy, text, font, fill=(246, 250, 255, 255), stroke=(12, 18, 24, 225), stroke_w=3.2, anchor="mm"):
    d.text(xy, text, font=font, fill=fill, anchor=anchor, stroke_width=int(stroke_w * SS), stroke_fill=stroke)


def draw_pill_label(
    d,
    xy,
    text,
    font,
    bg=(18, 28, 38, 205),
    border=(130, 175, 195, 165),
    fill=(242, 248, 252, 255),
    pad_x=14,
    pad_y=7,
    radius=8,
    anchor="mm",
):
    bbox = d.textbbox((0, 0), text, font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    px, py = pad_x * SS, pad_y * SS
    bw, bh = tw + 2 * px, th + 2 * py
    cx, cy = xy
    if anchor == "lm":
        x1, y1 = cx, cy - bh / 2
    elif anchor == "rm":
        x1, y1 = cx - bw, cy - bh / 2
    else:
        x1, y1 = cx - bw / 2, cy - bh / 2
    x2, y2 = x1 + bw, y1 + bh
    d.rounded_rectangle([x1, y1, x2, y2], radius=radius * SS, fill=bg, outline=border, width=max(1, int(1.6 * SS)))
    d.text(((x1 + x2) / 2, (y1 + y2) / 2 - 1 * SS), text, font=font, fill=fill, anchor="mm")


def draw_marker_dot(d, xy, color, r=7.5, ring_color=(245, 250, 255, 235), ring_w=2.4):
    cx, cy = xy
    rr = r * SS
    draw_solid_circle(d, cx, cy, rr + 3 * SS, fill=(10, 14, 20, 175))
    draw_solid_circle(d, cx, cy, rr, fill=color, outline=ring_color, width=ring_w)


def draw_crater_x(d, xy, color=(235, 125, 95, 235), r=9):
    cx, cy = xy
    rr = r * SS
    draw_solid_circle(d, cx, cy, rr + 2 * SS, fill=(18, 16, 18, 170), outline=color, width=1.8)
    s = rr * 0.52
    d.line([(cx - s, cy - s), (cx + s, cy + s)], fill=color, width=int(2.2 * SS))
    d.line([(cx - s, cy + s), (cx + s, cy - s)], fill=color, width=int(2.2 * SS))


def draw_compass_rose(d, cx, cy, r):
    draw_solid_circle(d, cx, cy, r * 0.82, outline=(145, 178, 198, 130), width=1.4)
    for ang_deg in (45, 135, 225, 315):
        a = math.radians(ang_deg)
        tip = (cx + r * 0.56 * math.cos(a), cy + r * 0.56 * math.sin(a))
        left = (cx + r * 0.16 * math.cos(a - math.pi / 2), cy + r * 0.16 * math.sin(a - math.pi / 2))
        right = (cx + r * 0.16 * math.cos(a + math.pi / 2), cy + r * 0.16 * math.sin(a + math.pi / 2))
        d.polygon([tip, left, (cx, cy)], fill=(155, 180, 196, 190))
        d.polygon([tip, right, (cx, cy)], fill=(95, 120, 138, 190))
    for ang_deg, is_north in ((-90, True), (0, False), (90, False), (180, False)):
        a = math.radians(ang_deg)
        length = r * (1.02 if is_north else 0.88)
        tip = (cx + length * math.cos(a), cy + length * math.sin(a))
        left = (cx + r * 0.20 * math.cos(a - math.pi / 2), cy + r * 0.20 * math.sin(a - math.pi / 2))
        right = (cx + r * 0.20 * math.cos(a + math.pi / 2), cy + r * 0.20 * math.sin(a + math.pi / 2))
        c1 = (242, 248, 252, 245) if is_north else (205, 220, 232, 230)
        c2 = (145, 175, 195, 235) if is_north else (110, 135, 152, 220)
        d.polygon([tip, left, (cx, cy)], fill=c1)
        d.polygon([tip, right, (cx, cy)], fill=c2)
    draw_halo_text(d, (cx, cy - r * 1.32), "北", load_font(19, bold=True), fill=(235, 245, 252, 250), stroke_w=1.8)


def draw_title_plaque(d, main_title, subtitle):
    x1, y1 = P(2.0, 2.6)
    x2, y2 = P(31.8, 12.2)
    d.rounded_rectangle([x1, y1, x2, y2], radius=12 * SS, fill=(20, 31, 42, 212), outline=(128, 168, 190, 165), width=int(1.8 * SS))
    d.rounded_rectangle([x1 + 10 * SS, y1 + 16 * SS, x1 + 15 * SS, y2 - 16 * SS], radius=3 * SS, fill=(108, 205, 225, 220))
    f_main = load_font(33, bold=True)
    f_sub = load_font(19, bold=False)
    d.text((x1 + 32 * SS, y1 + 36 * SS), main_title, font=f_main, fill=(246, 251, 255, 255), anchor="lm")
    d.text((x1 + 32 * SS, y1 + 88 * SS), subtitle, font=f_sub, fill=(182, 212, 228, 235), anchor="lm")


def draw_scale_bar(d, x1, y, width_px, labels=("0", "500", "1000", "公里")):
    h = 7 * SS
    x2 = x1 + width_px
    xm = (x1 + x2) / 2
    d.line([(x1, y), (x2, y)], fill=(210, 228, 240, 225), width=int(2.0 * SS))
    for tx in (x1, xm, x2):
        d.line([(tx, y - h), (tx, y + h * 0.4)], fill=(210, 228, 240, 225), width=int(2.0 * SS))
    f = load_font(16, bold=False)
    d.text((x1, y - 16 * SS), labels[0], font=f, fill=(215, 230, 240, 235), anchor="mm")
    d.text((xm, y - 16 * SS), labels[1], font=f, fill=(215, 230, 240, 235), anchor="mm")
    d.text((x2, y - 16 * SS), labels[2], font=f, fill=(215, 230, 240, 235), anchor="mm")
    d.text((xm, y + 18 * SS), labels[3], font=f, fill=(185, 208, 222, 220), anchor="mm")


# ==============================================================================
# RENDER 1: SLICE-01_BOOK1_CULT (100% ATLAS-DRIVEN)
# ==============================================================================
def render_slice_01():
    ov = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    dec = ATLAS["visual_spec_refs"]["SLICE-01_BOOK1_CULT"]["overlay_decorations"]

    # 1. Territorial dividers straight from Atlas.json shared polygon edges
    draw_atlas_borders(d, color=(225, 232, 238, 82), width=1.8)

    # 2. Ecological / Anomaly rings (live from Atlas.json)
    cx, cy = PL("LOC-POLAR-CORE")
    draw_solid_circle(d, cx, cy, 36 * SS, outline=(22, 54, 72, 155), width=3.4)
    draw_solid_circle(d, cx, cy, 34 * SS, outline=(140, 232, 248, 225), fill=(115, 220, 242, 42), width=2.4)
    draw_solid_circle(d, cx, cy, 19 * SS, outline=(215, 248, 255, 215), width=1.6)

    rc_xy = PC(dec["red_crater_center"])
    draw_solid_circle(d, rc_xy[0], rc_xy[1], 34 * SS, outline=(235, 168, 96, 175), fill=(235, 168, 96, 22), width=2.0)
    draw_solid_circle(d, rc_xy[0], rc_xy[1], 18 * SS, outline=(245, 192, 120, 165), width=1.4)

    cx, cy = PL("LOC-TREE-CITY")
    draw_solid_circle(d, cx, cy, 56 * SS, outline=(165, 232, 165, 195), fill=(120, 215, 130, 18), width=2.2)
    draw_solid_circle(d, cx, cy, 38 * SS, outline=(218, 238, 165, 180), width=1.6)

    # 3. Relocated Northwest Central Order Core & outpost dots (live from Atlas.json)
    ocx, ocy = PL("LOC-ORDER-CORE")
    for rad, alpha in ((62 * SS, 200), (104 * SS, 155), (148 * SS, 110)):
        draw_dashed_circle(d, ocx, ocy, rad, color=(122, 225, 238, alpha), width=2.2, dash_deg=5, gap_deg=4)
    for out_c in dec["order_core_outpost_coords"]:
        draw_marker_dot(d, PC(out_c), color=(115, 232, 245, 240), r=4.8, ring_color=(240, 252, 255, 220), ring_w=1.5)

    # 4. Book 1 Narrative Box (live from Atlas.json overlay_decorations)
    (fx1, fy1), (fx2, fy2) = dec["book1_narrative_frame_bounds"]
    bx1, by1 = PC([fx1, fy1])
    bx2, by2 = PC([fx2, fy2])
    draw_dashed_rect(d, bx1, by1, bx2, by2, color=(215, 212, 148, 195), width=2.4, dash=12, gap=8)
    draw_pill_label(
        d,
        PC([fx1 + 57, fy1]),
        "第1部南岸与森岭推进域",
        load_font(18, bold=True),
        bg=(26, 38, 46, 222),
        border=(215, 212, 148, 195),
        fill=(248, 245, 220, 255),
        pad_x=12,
        pad_y=5,
    )

    # 5. Strategic Routes (EXACT Atlas.json route IDs — ZERO array slicing, ZERO manual offset overrides!)
    for src, ctrl in dec["refugee_inflow_sources"]:
        draw_curve(d, [PC(src), PC(ctrl), PL("LOC-MAP3-REFUGEE")], color=(235, 235, 215, 165), width=2.0, dashed=True, dash=5, gap=6, arrow=True, arrow_size=9)

    # Full Book 1 Spine (all 7 waypoints directly from Atlas.json ROUTE-B1-SPINE ending cleanly at LOC-MAP4-CULT-BRANCH!)
    b1_route = route_by_id("SLICE-01_BOOK1_CULT", "ROUTE-B1-SPINE")
    b1_pts = [PC(pt) for pt in b1_route["points"]]
    b1_smooth = eval_catmull_rom(b1_pts, samples_per_seg=28)
    draw_polyline(
        d,
        b1_smooth,
        color=(242, 178, 62, 245),
        outline_color=(28, 22, 14, 185),
        width=6.0,
        dashed=False,
        arrow=True,
        arrow_size=20,
    )

    # Book 2 Northwest Onward Vector Preview (all 4 waypoints directly from Atlas.json ROUTE-B2-ONWARD-PREVIEW starting at LOC-MAP4-CULT-BRANCH!)
    b2_route = route_by_id("SLICE-01_BOOK1_CULT", "ROUTE-B2-ONWARD-PREVIEW")
    b2_pts = [PC(pt) for pt in b2_route["points"]]
    b2_smooth = eval_catmull_rom(b2_pts, samples_per_seg=32)
    draw_polyline(
        d,
        b2_smooth,
        color=(244, 248, 252, 235),
        outline_color=(16, 22, 30, 160),
        width=3.6,
        dashed=True,
        dash=10,
        gap=8,
        arrow=True,
        arrow_size=18,
    )

    # 6. Key Location Markers (100% live from Atlas.json)
    draw_crater_x(d, PL("LOC-N1-OLD-CAP"), r=8.0)
    draw_crater_x(d, PL("LOC-N2-OLD-CAP"), r=8.5)
    draw_crater_x(d, PL("LOC-MAP1-OLD-PORT-NUKE"), r=7.0)
    draw_crater_x(d, PL("LOC-N3-OLD-CAP"), r=9.5)
    draw_crater_x(d, PL("LOC-N4-OLD-CAP"), r=7.5)

    draw_marker_dot(d, PL("LOC-MAP1-COAST"), color=(242, 184, 72, 255), r=7.8)
    draw_marker_dot(d, PL("SLOT-MIL-FORT-01"), color=(242, 168, 72, 255), r=6.4, ring_color=(255, 245, 215, 245), ring_w=2.0)
    draw_marker_dot(d, PL("LOC-MAP3-REFUGEE"), color=(248, 224, 128, 255), r=8.0)
    draw_marker_dot(d, PL("LOC-MAP4-CULT-BRANCH"), color=(226, 92, 78, 255), r=7.2)
    draw_marker_dot(d, PL("LOC-CULT-MAIN-SEAT"), color=(205, 88, 125, 245), r=6.6)
    draw_marker_dot(d, PL("LOC-ORDER-CORE"), color=(110, 228, 242, 255), r=7.6)
    draw_marker_dot(d, PL("LOC-ABANDONED-LAB-OUTPOST"), color=(195, 205, 215, 235), r=5.0)
    draw_marker_dot(d, PL("LOC-N1-MINES"), color=(235, 195, 125, 235), r=5.8)

    # Northern 4-zone valley corridor guide (live from Atlas.json)
    nc_pts = [PC(c) for c in dec["north_corridor_guide_points"]]
    draw_curve(d, nc_pts, color=(195, 232, 245, 185), width=2.2, dashed=True, dash=8, gap=7, arrow=False)

    # 7. Crisp Chinese Vector Typography
    f_reg = load_font(29, bold=True)
    f_subreg = load_font(21, bold=True)
    f_poi = load_font(19, bold=True)
    f_sm = load_font(16, bold=True)

    draw_halo_text(d, P(54.8, 6.2), "北境极寒冰原", f_reg, fill=(248, 253, 255, 255), stroke=(18, 32, 48, 225), stroke_w=3.5)
    draw_halo_text(d, PL("LOC-POLAR-CORE", 1.9, 0.0), "灵寒之心", f_subreg, fill=(215, 248, 255, 255), stroke=(14, 30, 44, 235), stroke_w=3.0, anchor="lm")

    draw_halo_text(d, P(15.2, 36.8), "西境矿冶国", f_reg, fill=(252, 232, 200, 255), stroke_w=3.5)
    draw_halo_text(d, P(15.2, 40.3), "（焦土高原）", f_sm, fill=(242, 208, 162, 245), stroke_w=2.4)
    draw_halo_text(d, PC(dec["red_crater_center"], 0.0, 3.5), "赤曜浅坑", f_sm, fill=(248, 212, 150, 250), stroke_w=2.4)
    draw_halo_text(d, PL("LOC-N1-OLD-CAP", 0.5, 3.0), "西境旧都（废墟）", f_sm, fill=(238, 172, 152, 245), stroke_w=2.4)
    draw_halo_text(d, PL("LOC-N1-MINES", 0.0, -3.0), "裂谷矿寨（迁建）", f_sm, fill=(242, 225, 185, 245), stroke_w=2.4)

    draw_halo_text(d, P(32.5, 50.5), "中枢河海国", f_reg, fill=(238, 248, 232, 255), stroke_w=3.5)
    draw_halo_text(d, P(41.8, 55.8), "沉川河谷", f_poi, fill=(215, 242, 248, 250), stroke_w=2.6)
    draw_halo_text(d, PL("LOC-N2-OLD-CAP", -3.8, 2.5), "中枢旧都（废墟）", f_sm, fill=(244, 178, 158, 250), stroke_w=2.5)

    draw_halo_text(d, P(61.0, 46.2), "东中失陷国 · 无色死域", f_reg, fill=(236, 240, 244, 255), stroke=(18, 20, 24, 235), stroke_w=3.6)
    draw_halo_text(d, PL("LOC-N3-OLD-CAP", 0.0, -3.5), "东中旧都核心废墟", f_sm, fill=(245, 178, 160, 250), stroke_w=2.5)
    draw_pill_label(
        d,
        PL("LOC-NORTH-PASS", 0.3, -2.8),
        "北缘四区走廊",
        load_font(17, bold=True),
        bg=(20, 34, 46, 205),
        border=(165, 215, 232, 175),
        fill=(228, 246, 255, 255),
        pad_x=10,
        pad_y=4,
    )

    draw_halo_text(d, P(88.2, 53.5), "东境森海国", f_reg, fill=(224, 248, 224, 255), stroke_w=3.5)
    draw_halo_text(d, P(88.2, 57.0), "（超级森林）", f_sm, fill=(192, 236, 198, 245), stroke_w=2.4)
    d.line([PL("LOC-TREE-CITY", 2.2, 0.0), PL("LOC-TREE-CITY", 4.2, 0.0)], fill=(165, 232, 165, 195), width=int(1.8 * SS))
    draw_pill_label(
        d,
        PL("LOC-TREE-CITY", 4.2, 0.0),
        "巨树之城",
        load_font(20, bold=True),
        bg=(20, 38, 28, 220),
        border=(155, 225, 155, 195),
        fill=(232, 252, 232, 255),
        pad_x=12,
        pad_y=5,
        anchor="lm",
    )
    draw_halo_text(d, PL("LOC-N4-OLD-CAP", 0.2, 3.2), "东境旧都（废墟）", f_sm, fill=(238, 172, 152, 245), stroke_w=2.4)

    # Relocated Central Order & Frontier plaques
    draw_pill_label(
        d,
        P(24.2, 16.5),
        "中央秩序控制区（西北迁建新都）",
        load_font(19, bold=True),
        bg=(18, 34, 46, 228),
        border=(115, 222, 238, 205),
        fill=(238, 252, 255, 255),
        pad_x=12,
        pad_y=6,
    )
    d.line([P(28.5, 18.6), PL("LOC-ORDER-CORE", -0.6, -1.0)], fill=(125, 224, 238, 205), width=int(1.8 * SS))
    draw_halo_text(d, P(21.4, 24.4), "西翼科研防卫带（后方）", f_sm, fill=(182, 235, 245, 245), stroke_w=2.4)
    draw_halo_text(d, PL("LOC-ABANDONED-LAB-OUTPOST", 0.4, -2.6), "前沿荒废试验站", f_sm, fill=(224, 230, 236, 245), stroke_w=2.4)

    # Book 1 Labels
    d.line([PL("LOC-MAP1-COAST", 0.5, 0.5), P(54.2, 82.0)], fill=(242, 184, 72, 205), width=int(1.8 * SS))
    draw_pill_label(
        d,
        P(54.2, 82.0),
        "滨海边缘孤城（河口东岸）",
        load_font(18, bold=True),
        bg=(26, 36, 44, 228),
        border=(242, 184, 72, 210),
        fill=(252, 246, 226, 255),
        pad_x=11,
        pad_y=5,
        anchor="lm",
    )
    draw_halo_text(d, PL("LOC-MAP1-OLD-PORT-NUKE", -1.2, 3.0), "老军港（限威核瘢）", f_sm, fill=(242, 178, 155, 245), stroke_w=2.4)

    d.line([PL("SLOT-MIL-FORT-01", 0.6, 0.0), P(58.4, 67.8)], fill=(242, 178, 88, 210), width=int(1.6 * SS))
    draw_pill_label(
        d,
        P(58.4, 67.8),
        "封闭军事要塞（途经山腹）",
        load_font(16, bold=True),
        bg=(34, 30, 22, 222),
        border=(235, 178, 92, 205),
        fill=(255, 236, 198, 255),
        pad_x=9,
        pad_y=4,
        anchor="lm",
    )
    draw_halo_text(d, P(64.5, 74.0), "森岭延伸角", f_subreg, fill=(208, 246, 204, 255), stroke_w=2.8)

    d.line([PL("LOC-MAP3-REFUGEE", 0.6, 0.3), P(53.4, 60.2)], fill=(245, 218, 128, 195), width=int(1.6 * SS))
    draw_pill_label(
        d,
        P(53.4, 60.2),
        "跨界铁道难民区",
        load_font(18, bold=True),
        bg=(30, 34, 42, 225),
        border=(245, 218, 128, 205),
        fill=(255, 248, 224, 255),
        pad_x=11,
        pad_y=5,
        anchor="lm",
    )

    d.line([PL("LOC-MAP4-CULT-BRANCH", 0.6, 0.0), P(55.8, 54.4)], fill=(232, 108, 92, 200), width=int(1.6 * SS))
    draw_pill_label(
        d,
        P(55.8, 54.4),
        "拜尸神教边境分坛（第1部终局）",
        load_font(17, bold=True),
        bg=(46, 22, 26, 228),
        border=(232, 108, 92, 210),
        fill=(255, 232, 226, 255),
        pad_x=10,
        pad_y=5,
        anchor="lm",
    )

    d.line([PL("LOC-CULT-MAIN-SEAT", 0.5, -0.2), P(49.2, 41.8)], fill=(225, 118, 155, 205), width=int(1.6 * SS))
    draw_pill_label(
        d,
        P(49.2, 41.8),
        "拜尸神教总坛（交界）",
        load_font(15, bold=True),
        bg=(42, 22, 34, 218),
        border=(215, 108, 148, 195),
        fill=(252, 226, 238, 255),
        pad_x=9,
        pad_y=4,
        anchor="lm",
    )

    # Ocean labels
    draw_halo_text(d, P(24.5, 72.2), "潮汐巨植岸", f_poi, fill=(195, 244, 232, 250), stroke_w=2.6)
    draw_halo_text(d, P(12.2, 85.8), "裂渊外洋", f_subreg, fill=(175, 220, 245, 245), stroke_w=2.8)
    draw_halo_text(d, P(31.8, 91.5), "南境深海与巨植带", f_reg, fill=(208, 238, 252, 255), stroke_w=3.2)
    draw_halo_text(d, PL("LOC-ARCHIPELAGO", 6.2, 1.5), "碎潮群岛", f_subreg, fill=(224, 248, 252, 255), stroke_w=2.8)

    # 8. Title & Legend
    draw_title_plaque(d, "架空末世世界 · 宏观战略地理态势图", "第1部终局节点（拜尸神教分坛）｜四国裂变与生态渗染总览")

    lx1, ly1 = P(83.2, 62.5)
    lx2, ly2 = P(98.0, 96.6)
    d.rounded_rectangle([lx1, ly1, lx2, ly2], radius=12 * SS, fill=(20, 31, 42, 220), outline=(128, 168, 190, 175), width=int(1.8 * SS))
    draw_compass_rose(d, (lx1 + lx2) / 2, ly1 + 66 * SS, 34 * SS)
    draw_scale_bar(d, lx1 + 44 * SS, ly1 + 148 * SS, (lx2 - lx1) - 88 * SS)

    div_y = ly1 + 184 * SS
    d.line([(lx1 + 22 * SS, div_y), (lx2 - 22 * SS, div_y)], fill=(125, 165, 185, 130), width=int(1.2 * SS))

    f_leg = load_font(18, bold=False)
    row_y = div_y + 28 * SS
    step_y = 48 * SS
    sx = lx1 + 32 * SS
    tx = lx1 + 102 * SS

    draw_dashed_circle(d, sx + 22 * SS, row_y, 13 * SS, color=(122, 225, 238, 225), width=2.0, dash_deg=18, gap_deg=12)
    d.text((tx, row_y), "秩序辐射范围", font=f_leg, fill=(232, 244, 252, 245), anchor="lm")

    row_y += step_y
    d.rounded_rectangle([sx + 2 * SS, row_y - 10 * SS, sx + 44 * SS, row_y + 10 * SS], radius=6 * SS, fill=(168, 170, 168, 220), outline=(110, 114, 118, 220), width=int(1.5 * SS))
    d.text((tx, row_y), "无色沦陷死域", font=f_leg, fill=(232, 244, 252, 245), anchor="lm")

    row_y += step_y
    draw_crater_x(d, (sx + 22 * SS, row_y), r=8)
    d.text((tx, row_y), "核击旧都 / 废墟核瘢", font=f_leg, fill=(232, 244, 252, 245), anchor="lm")

    row_y += step_y
    draw_solid_circle(d, sx + 22 * SS, row_y, 12 * SS, outline=(165, 230, 165, 225), fill=(120, 215, 130, 45), width=2.0)
    draw_solid_circle(d, sx + 22 * SS, row_y, 6 * SS, outline=(232, 220, 140, 225), width=1.5)
    d.text((tx, row_y), "巨植 / 生态异常核", font=f_leg, fill=(232, 244, 252, 245), anchor="lm")

    row_y += step_y
    draw_marker_dot(d, (sx + 22 * SS, row_y), color=(226, 92, 78, 255), r=7.5)
    d.text((tx, row_y), "拜尸神教分坛 / 总坛", font=f_leg, fill=(232, 244, 252, 245), anchor="lm")

    row_y += step_y
    draw_curve(d, [(sx + 2 * SS, row_y), (sx + 22 * SS, row_y), (sx + 44 * SS, row_y)], color=(242, 178, 62, 245), width=4.5, arrow=True, arrow_size=11)
    d.text((tx, row_y), "第1部推进主线", font=f_leg, fill=(232, 244, 252, 245), anchor="lm")

    base = Image.open(BASE_S1).convert("RGBA")
    ov_final = ov.resize(base.size, Image.Resampling.LANCZOS)
    ov_final.save(ASSETS / "SLICE-01_BOOK1_CULT_overlay_2k.png")
    merged = Image.alpha_composite(base, ov_final).convert("RGB")
    merged.save(ASSETS / "SLICE-01_BOOK1_CULT_layered_2k.png", optimize=True)
    print("Rendered strictly Atlas-driven SLICE-01_BOOK1_CULT overlay + layered PNG:", base.size)


# ==============================================================================
# RENDER 2: SLICE-00_PREWAR (STRICT POSITIVE ALLOWLIST + ATLAS TRUNK RAILS)
# ==============================================================================
def render_slice_00():
    ov = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    s0 = SLICES["SLICE-00_PREWAR"]
    allowlist = list(s0["player_handout_allowed_location_ids"])
    hidden_set = set(s0["hidden_elements"])
    assert not (set(allowlist) & hidden_set), "Allowlist and hidden_elements must be strictly disjoint!"

    # 1. Pre-war international dashed borders straight from Atlas.json shared edges
    draw_atlas_borders(d, color=(240, 246, 250, 128), width=2.0)

    # 2. Pre-war trunk rail lines rendered LIVE from SLICE-00_PREWAR.active_routes
    for rid in ("ROUTE-PREWAR-HSR-EW", "ROUTE-PREWAR-N2-NS"):
        r = route_by_id("SLICE-00_PREWAR", rid)
        pts = [PC(pt) for pt in r["points"]]
        smooth = eval_catmull_rom(pts, samples_per_seg=24) if len(pts) >= 3 else pts
        draw_polyline(d, smooth, color=(238, 244, 250, 115), outline_color=(24, 38, 52, 70), width=2.4, dashed=False, arrow=False)

    # 3. Plot ONLY allowlisted pre-war locations using EXCLUSIVELY `prewar_player_safe_name_zh`!
    city_style = {
        "LOC-N1-OLD-CAP": (0.5, 3.2, "mm"),
        "LOC-N2-OLD-CAP": (-1.8, -2.6, "rm"),
        "LOC-N3-OLD-CAP": (0.0, -3.6, "mm"),
        "LOC-MAP1-COAST": (1.6, 1.8, "lm"),
        "LOC-N4-OLD-CAP": (0.4, 3.4, "mm"),
    }
    feature_style = {
        "LOC-ARCHIPELAGO": (6.2, 1.5, "mm", 20, (228, 248, 255, 255)),
        "LOC-NORTH-PASS": (0.0, -2.0, "mm", 17, (228, 246, 255, 245)),
        "LOC-FOREST-ARM-TIP": (4.0, 2.0, "mm", 17, (215, 248, 212, 245)),
    }
    f_city = load_font(18, bold=True)
    for lid in allowlist:
        assert lid not in hidden_set, f"Refusing to plot hidden location {lid} on SLICE-00!"
        loc = LOC_MAP[lid]
        safe_name = loc["prewar_player_safe_name_zh"]
        if lid in city_style:
            dx, dy, anc = city_style[lid]
            draw_marker_dot(d, PL(lid), color=(248, 250, 252, 245), r=6.8, ring_color=(45, 115, 165, 235), ring_w=2.4)
            draw_halo_text(d, PL(lid, dx, dy), safe_name, f_city, fill=(248, 252, 255, 255), stroke=(16, 28, 40, 225), stroke_w=2.8, anchor=anc)
        elif lid in feature_style:
            dx, dy, anc, sz, col = feature_style[lid]
            draw_halo_text(d, PL(lid, dx, dy), safe_name, load_font(sz, bold=True), fill=col, stroke=(16, 28, 40, 225), stroke_w=2.6, anchor=anc)

    f_reg = load_font(29, bold=True)
    f_sub = load_font(20, bold=True)

    draw_halo_text(d, P(54.8, 6.2), "北境极寒冰原", f_reg, fill=(248, 253, 255, 255), stroke=(18, 34, 52, 220), stroke_w=3.5)
    draw_halo_text(d, P(15.2, 37.5), "西境矿冶国", f_reg, fill=(252, 244, 224, 255), stroke_w=3.5)
    draw_halo_text(d, P(35.8, 47.8), "中枢河海国", f_reg, fill=(242, 252, 238, 255), stroke_w=3.5)
    draw_halo_text(d, P(41.8, 56.2), "沉川河谷", f_sub, fill=(218, 245, 252, 250), stroke_w=2.6)
    draw_halo_text(d, P(58.5, 49.0), "东中都会国", f_reg, fill=(246, 250, 255, 255), stroke_w=3.5)
    draw_halo_text(d, P(85.5, 48.0), "东境森海国", f_reg, fill=(230, 252, 230, 255), stroke_w=3.5)

    draw_halo_text(d, P(24.5, 72.2), "潮汐红树湾", f_sub, fill=(205, 246, 236, 250), stroke_w=2.6)
    draw_halo_text(d, P(12.2, 85.8), "裂渊外洋", f_sub, fill=(182, 225, 248, 245), stroke_w=2.8)
    draw_halo_text(d, P(31.8, 91.5), "南境深海", f_reg, fill=(215, 242, 255, 255), stroke_w=3.2)

    draw_title_plaque(d, "架空世界 · 战前大陆地理与交通总图", "战前民用地图档案（主角旧图）｜四国版图与干线交通总览")

    lx1, ly1 = P(84.2, 70.5)
    lx2, ly2 = P(98.0, 96.6)
    d.rounded_rectangle([lx1, ly1, lx2, ly2], radius=12 * SS, fill=(20, 32, 44, 218), outline=(132, 174, 198, 175), width=int(1.8 * SS))
    draw_compass_rose(d, (lx1 + lx2) / 2, ly1 + 66 * SS, 34 * SS)
    draw_scale_bar(d, lx1 + 38 * SS, ly1 + 148 * SS, (lx2 - lx1) - 76 * SS)

    div_y = ly1 + 184 * SS
    d.line([(lx1 + 22 * SS, div_y), (lx2 - 22 * SS, div_y)], fill=(125, 165, 185, 130), width=int(1.2 * SS))

    f_leg = load_font(18, bold=False)
    row_y = div_y + 30 * SS
    step_y = 48 * SS
    sx = lx1 + 30 * SS
    tx = lx1 + 92 * SS

    draw_marker_dot(d, (sx + 20 * SS, row_y), color=(248, 250, 252, 245), r=6.8, ring_color=(45, 115, 165, 235), ring_w=2.4)
    d.text((tx, row_y), "战前主要都会", font=f_leg, fill=(235, 246, 255, 245), anchor="lm")

    row_y += step_y
    draw_curve(d, [(sx + 2 * SS, row_y), (sx + 40 * SS, row_y)], color=(240, 246, 250, 170), width=2.2, dashed=True, dash=8, gap=6, arrow=False)
    d.text((tx, row_y), "战前国界示意", font=f_leg, fill=(235, 246, 255, 245), anchor="lm")

    row_y += step_y
    d.line([(sx + 2 * SS, row_y), (sx + 40 * SS, row_y)], fill=(232, 236, 240, 220), width=int(2.4 * SS))
    d.text((tx, row_y), "战前干线路网", font=f_leg, fill=(235, 246, 255, 245), anchor="lm")

    base = Image.open(BASE_S0).convert("RGBA")
    ov_final = ov.resize(base.size, Image.Resampling.LANCZOS)
    ov_final.save(ASSETS / "SLICE-00_PREWAR_overlay_2k.png")
    merged = Image.alpha_composite(base, ov_final).convert("RGB")
    merged.save(ASSETS / "SLICE-00_PREWAR_layered_2k.png", optimize=True)
    print("Rendered strictly allowlisted Atlas-driven SLICE-00_PREWAR overlay + layered PNG:", base.size)


if __name__ == "__main__":
    render_slice_01()
    render_slice_00()
