"""
Generates upgraded sample PNGs in public/assets/ for NEXUS v2.
- Faculty 2, Member 4, Member 6 now include full stylized facial features matching the other portraits.
- Boards 1-6 include realistic PCB traces, solder pads, SMD components, and depth shadows.
- Achievements 1-4 include richer layered studio lighting & crisp geometry.
Real files with the same names replace these samples with zero code changes.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

FAC = Path("public/assets/faculty")
TEAM = Path("public/assets/team")
ACH = Path("public/assets/achievements")
for d in (FAC, TEAM, ACH):
    d.mkdir(parents=True, exist_ok=True)


def draw_vector_portrait(out_path, size, skin, shadow_skin, hair, outfit, collar, glasses=False, hair_style="short"):
    w, h = size
    im = Image.new("RGB", (w, h), "#0D1220")
    d = ImageDraw.Draw(im)
    cx = w // 2

    # Soft navy vignette glow behind head
    glow = Image.new("RGB", (w, h), "#0D1220")
    gd = ImageDraw.Draw(glow)
    gd.ellipse((cx - int(w * 0.36), int(h * 0.14), cx + int(w * 0.36), int(h * 0.78)), fill="#141C30")
    im = glow.filter(ImageFilter.GaussianBlur(36))
    d = ImageDraw.Draw(im)

    # Shoulders / torso
    d.ellipse((cx - int(w * 0.34), int(h * 0.68), cx + int(w * 0.34), int(h * 1.18)), fill=outfit)
    d.polygon([(cx - int(w * 0.10), int(h * 0.70)), (cx + int(w * 0.10), int(h * 0.70)), (cx, int(h * 0.86))], fill=collar)
    # Neck + chin shadow
    d.rectangle((cx - int(w * 0.06), int(h * 0.56), cx + int(w * 0.06), int(h * 0.73)), fill=skin)
    d.ellipse((cx - int(w * 0.06), int(h * 0.56), cx + int(w * 0.06), int(h * 0.65)), fill=shadow_skin)

    # Back hair for bob
    if hair_style == "bob":
        d.ellipse((cx - int(w * 0.21), int(h * 0.21), cx + int(w * 0.21), int(h * 0.60)), fill=hair)

    # Ears
    hw, hh = int(w * 0.155), int(h * 0.17)
    d.ellipse((cx - hw - 10, int(h * 0.39), cx - hw + 10, int(h * 0.47)), fill=shadow_skin)
    d.ellipse((cx + hw - 10, int(h * 0.39), cx + hw + 10, int(h * 0.47)), fill=shadow_skin)

    # Head
    hy0 = int(h * 0.24)
    d.ellipse((cx - hw, hy0, cx + hw, hy0 + 2 * hh), fill=skin)

    # Facial features (eyebrows, eyes, nose, mouth)
    eye_y = int(h * 0.41)
    eye_dx = int(w * 0.058)
    er = max(5, int(w * 0.011))
    # Eyebrows
    d.line((cx - eye_dx - 16, eye_y - 20, cx - eye_dx + 14, eye_y - 23), fill=hair, width=5)
    d.line((cx + eye_dx - 14, eye_y - 23, cx + eye_dx + 16, eye_y - 20), fill=hair, width=5)
    # Eyes
    d.ellipse((cx - eye_dx - er, eye_y - er, cx - eye_dx + er, eye_y + er), fill="#14171C")
    d.ellipse((cx + eye_dx - er, eye_y - er, cx + eye_dx + er, eye_y + er), fill="#14171C")
    # Nose bridge + tip
    d.line((cx, eye_y + 2, cx - 4, int(h * 0.46), cx + 6, int(h * 0.47)), fill=shadow_skin, width=4)
    # Mouth
    d.arc((cx - 18, int(h * 0.48), cx + 18, int(h * 0.52)), 15, 165, fill="#8F594A", width=4)

    # Hair top
    if hair_style == "cap":
        d.chord((cx - hw - 4, int(h * 0.21), cx + hw + 4, int(h * 0.43)), 180, 360, fill="#1E293B")
        d.rectangle((cx - hw - 4, int(h * 0.30), cx + hw + 28, int(h * 0.335)), fill="#3DC8FF")
    else:
        d.chord((cx - hw - 3, int(h * 0.21), cx + hw + 3, int(h * 0.42)), 175, 5, fill=hair)

    # Glasses
    if glasses:
        gw, gh = int(w * 0.052), int(h * 0.030)
        gy = eye_y - gh
        d.rounded_rectangle((cx - eye_dx - gw, gy, cx - eye_dx + gw, gy + gh * 2), radius=6, outline="#C9CED6", width=4)
        d.rounded_rectangle((cx + eye_dx - gw, gy, cx + eye_dx + gw, gy + gh * 2), radius=6, outline="#C9CED6", width=4)
        d.line((cx - eye_dx + gw, eye_y, cx + eye_dx - gw, eye_y), fill="#C9CED6", width=4)

    im.save(out_path, "PNG")


draw_vector_portrait(FAC / "faculty-2.png", (800, 800), "#DFB296", "#C49173", "#2A2422", "#1C2436", "#E2E8F0", glasses=True, hair_style="bob")
draw_vector_portrait(TEAM / "member-4.png", (768, 960), "#CE9B7D", "#B07D60", "#1B1B1E", "#192234", "#FF6A13", glasses=False, hair_style="cap")
draw_vector_portrait(TEAM / "member-6.png", (768, 960), "#E0B699", "#C29477", "#3B2B23", "#1A2233", "#3DC8FF", glasses=False, hair_style="short")


def draw_board(out_path, pcb_col, trace_col, w_ratio, h_ratio, style):
    W, H = 768, 960
    glow = Image.new("RGB", (W, H), "#07090D")
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W // 2 - 260, H // 2 - 260, W // 2 + 260, H // 2 + 260), fill="#131B2E")
    im = glow.filter(ImageFilter.GaussianBlur(55))
    d = ImageDraw.Draw(im)

    bw, bh = int(W * w_ratio), int(H * h_ratio)
    x0, y0 = (W - bw) // 2, (H - bh) // 2
    x1, y1 = x0 + bw, y0 + bh

    # Drop shadow
    d.rounded_rectangle((x0 + 10, y0 + 16, x1 + 10, y1 + 16), radius=20, fill="#040508")
    # PCB body
    d.rounded_rectangle((x0, y0, x1, y1), radius=18, fill=pcb_col, outline="#38445A", width=3)

    # Copper traces & SMD pads
    for i in range(6):
        ty = y0 + 55 + i * ((bh - 110) // 6)
        d.line((x0 + 28, ty, x0 + 85, ty, x0 + 105, ty + 14), fill=trace_col, width=2)
        d.line((x1 - 28, ty + 12, x1 - 85, ty + 12, x1 - 105, ty), fill=trace_col, width=2)

    # Mounting holes with gold annular rings
    for hx, hy in [(x0 + 22, y0 + 22), (x1 - 22, y0 + 22), (x0 + 22, y1 - 22), (x1 - 22, y1 - 22)]:
        d.ellipse((hx - 11, hy - 11, hx + 11, hy + 11), fill="#07090D", outline="#D4AF37", width=4)

    # Gold GPIO header pins
    for i in range(0, bw - 84, 16):
        d.rectangle((x0 + 42 + i, y0 + 16, x0 + 49 + i, y0 + 27), fill="#E0BC52")
        d.rectangle((x0 + 42 + i, y1 - 27, x0 + 49 + i, y1 - 16), fill="#E0BC52")

    # Board-specific hero hardware
    if style == "jetson":
        hs0, hs1 = x0 + 52, x1 - 52
        hy0, hy1 = y0 + 56, y1 - 78
        d.rounded_rectangle((hs0, hy0, hs1, hy1), radius=12, fill="#191E26", outline="#445066", width=2)
        for fy in range(hy0 + 14, hy1 - 14, 16):
            d.line((hs0 + 12, fy, hs1 - 12, fy), fill="#0A0D12", width=5)
        d.ellipse((W // 2 - 52, (hy0 + hy1) // 2 - 52, W // 2 + 52, (hy0 + hy1) // 2 + 52), fill="#10141C", outline="#3DC8FF", width=3)
    elif style == "rpi":
        d.rounded_rectangle((W // 2 - 68, H // 2 - 72, W // 2 + 68, H // 2 + 64), radius=8, fill="#B0B7C3", outline="#6C7482", width=3)
        d.rectangle((x1 - 78, y0 + 70, x1 + 10, y0 + 160), fill="#959DAA", outline="#4E5663", width=2)
        d.rectangle((x1 - 78, y0 + 185, x1 + 10, y0 + 265), fill="#959DAA", outline="#4E5663", width=2)
        d.rectangle((x0 + 36, H // 2 - 35, x0 + 95, H // 2 + 35), fill="#141820", outline="#4A5568", width=2)
    elif style == "nucleo":
        d.line((x0 + 10, y0 + 135, x1 - 10, y0 + 135), fill="#9AA5B8", width=2)
        d.rectangle((W // 2 - 62, H // 2 - 20, W // 2 + 62, H // 2 + 104), fill="#161A22", outline="#4A5568", width=3)
        d.rectangle((W // 2 - 24, y0 - 8, W // 2 + 24, y0 + 38), fill="#B0B7C3")
        d.ellipse((x0 + 50, y1 - 88, x0 + 72, y1 - 66), fill="#3DC8FF")
        d.ellipse((x0 + 86, y1 - 88, x0 + 108, y1 - 66), fill="#1C2436", outline="#9AA5B8", width=2)
    elif style == "teensy":
        d.rectangle((W // 2 - 48, H // 2 - 48, W // 2 + 48, H // 2 + 48), fill="#151921", outline="#525E75", width=2)
        d.rectangle((W // 2 - 22, y0 - 8, W // 2 + 22, y0 + 32), fill="#B0B7C3")
        d.rectangle((W // 2 - 14, y1 - 80, W // 2 + 14, y1 - 52), fill="#FF6A13")
    elif style == "esp32":
        d.rounded_rectangle((W // 2 - 66, y0 + 36, W // 2 + 66, y0 + 178), radius=8, fill="#AEB6C2", outline="#636D7E", width=2)
        d.rectangle((W // 2 - 22, y1 - 36, W // 2 + 22, y1 + 8), fill="#B0B7C3")
        d.ellipse((x0 + 36, y1 - 76, x0 + 54, y1 - 58), fill="#C9CED6")
        d.ellipse((x1 - 54, y1 - 76, x1 - 36, y1 - 58), fill="#C9CED6")
    elif style == "uno":
        d.rectangle((W // 2 - 28, H // 2 - 80, W // 2 + 28, H // 2 + 95), fill="#151921", outline="#636D7E", width=2)
        d.rectangle((x0 - 10, y0 + 60, x0 + 68, y0 + 142), fill="#AEB6C2", outline="#525B6B", width=2)
        d.rectangle((x0 - 8, y1 - 125, x0 + 58, y1 - 55), fill="#181C24", outline="#3A4354", width=2)

    im.save(out_path, "PNG")


draw_board(TEAM / "board-1.png", "#12261E", "#1F4234", 0.62, 0.56, "jetson")
draw_board(TEAM / "board-2.png", "#113624", "#1C5439", 0.58, 0.54, "rpi")
draw_board(TEAM / "board-3.png", "#E5E9F0", "#CBD2DF", 0.52, 0.62, "nucleo")
draw_board(TEAM / "board-4.png", "#0F3025", "#1C4F3E", 0.34, 0.58, "teensy")
draw_board(TEAM / "board-5.png", "#161C26", "#253042", 0.38, 0.56, "esp32")
draw_board(TEAM / "board-6.png", "#0E3C4A", "#195A6E", 0.54, 0.56, "uno")


def draw_achievement(out_path, kind):
    W, H = 960, 540
    bg = Image.new("RGB", (W, H), "#0B101C")
    bd = ImageDraw.Draw(bg)
    bd.ellipse((W // 2 - 300, H // 2 - 220, W // 2 + 300, H // 2 + 220), fill="#17223B")
    im = bg.filter(ImageFilter.GaussianBlur(48))
    d = ImageDraw.Draw(im)
    d.line((100, H - 84, W - 100, H - 84), fill="#29354D", width=3)

    cx = W // 2
    if kind == "trophy":
        d.polygon([(cx - 86, 130), (cx + 86, 130), (cx + 56, 290), (cx - 56, 290)], fill="#C9CED6")
        d.polygon([(cx - 40, 130), (cx + 15, 130), (cx - 10, 290), (cx - 56, 290)], fill="#E2E6EC")
        d.arc((cx - 126, 150, cx - 50, 250), 90, 270, fill="#FF6A13", width=11)
        d.arc((cx + 50, 150, cx + 126, 250), 270, 90, fill="#FF6A13", width=11)
        d.rectangle((cx - 16, 290, cx + 16, 392), fill="#9AA5B8")
        d.rounded_rectangle((cx - 82, 392, cx + 82, 456), radius=10, fill="#1E273B", outline="#C9CED6", width=2)
    elif kind == "robot":
        d.rounded_rectangle((cx - 165, 226, cx + 165, 342), radius=20, fill="#1C263B", outline="#C9CED6", width=3)
        d.rectangle((cx - 120, 198, cx + 120, 226), fill="#FF6A13")
        for wx in (cx - 138, cx, cx + 138):
            d.ellipse((wx - 46, 315, wx + 46, 407), fill="#07090D", outline="#9AA5B8", width=7)
            d.ellipse((wx - 15, 346, wx + 15, 376), fill="#FF6A13")
        d.ellipse((cx - 34, 154, cx + 34, 200), fill="#0D1220", outline="#3DC8FF", width=3)
    elif kind == "podium":
        d.rounded_rectangle((cx - 150, 336, cx + 150, 456), radius=12, fill="#151E31", outline="#3DC8FF", width=3)
        d.ellipse((cx - 125, 326, cx + 125, 346), outline="#3DC8FF", width=3)
        d.rectangle((cx - 118, 272, cx + 118, 292), fill="#C9CED6")
        d.line((cx - 165, 246, cx + 165, 246), fill="#3DC8FF", width=5)
        d.rectangle((cx - 46, 256, cx + 46, 298), fill="#1E273B", outline="#FF6A13", width=2)
    elif kind == "bench":
        d.rounded_rectangle((cx - 220, 168, cx - 12, 348), radius=14, fill="#151E31", outline="#C9CED6", width=2)
        d.rectangle((cx - 196, 190, cx - 36, 294), fill="#07090D", outline="#3DC8FF", width=2)
        d.line([(cx - 186, 250), (cx - 144, 215), (cx - 104, 274), (cx - 64, 220), (cx - 42, 250)], fill="#3DC8FF", width=3)
        d.rounded_rectangle((cx + 30, 246, cx + 216, 348), radius=12, fill="#151E31", outline="#FF6A13", width=2)
        d.line((cx + 216, 288, cx + 268, 196), fill="#C9CED6", width=6)

    im.save(out_path, "PNG")


draw_achievement(ACH / "ach-1.png", "trophy")
draw_achievement(ACH / "ach-2.png", "robot")
draw_achievement(ACH / "ach-3.png", "podium")
draw_achievement(ACH / "ach-4.png", "bench")
print("Upgraded all v2 sample assets!")
