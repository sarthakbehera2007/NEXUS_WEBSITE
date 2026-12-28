"""
Generates clean sample PNGs in public/assets/ matching the exact paths in data.js.
Real files with the same names replace these samples with zero code changes.
"""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFilter

ART = Path(r"C:\Users\ASUS\.gemini\antigravity\brain\4d58a737-6385-423c-a633-ea44988151d2")
FAC = Path("public/assets/faculty")
TEAM = Path("public/assets/team")
ACH = Path("public/assets/achievements")
for d in (FAC, TEAM, ACH):
    d.mkdir(parents=True, exist_ok=True)

# Copy already-generated portraits from image-generator
Image.open(ART / "robotics_mentor_portrait_1798440662822.jpg").save(FAC / "faculty-3.png", "PNG")
Image.open(ART / "robotics_student_portrait_1798440655284.jpg").save(TEAM / "member-5.png", "PNG")


def draw_vector_portrait(out_path, size, skin, hair, outfit, collar, glasses=False, hair_style="short"):
    w, h = size
    im = Image.new("RGB", (w, h), "#0D1220")
    d = ImageDraw.Draw(im)
    cx = w // 2
    # Shoulders / torso
    d.ellipse((cx - int(w * 0.34), int(h * 0.68), cx + int(w * 0.34), int(h * 1.18)), fill=outfit)
    # Shirt / collar accent
    d.polygon([(cx - int(w * 0.10), int(h * 0.70)), (cx + int(w * 0.10), int(h * 0.70)), (cx, int(h * 0.85))], fill=collar)
    # Neck
    d.rectangle((cx - int(w * 0.065), int(h * 0.56), cx + int(w * 0.065), int(h * 0.73)), fill=skin)
    # Back hair if bob/ponytail
    if hair_style == "bob":
        d.ellipse((cx - int(w * 0.21), int(h * 0.22), cx + int(w * 0.21), int(h * 0.62)), fill=hair)
    elif hair_style == "cap":
        pass
    # Head
    hw, hh = int(w * 0.155), int(h * 0.17)
    d.ellipse((cx - hw, int(h * 0.25), cx + hw, int(h * 0.25) + 2 * hh), fill=skin)
    # Hair top
    if hair_style == "cap":
        d.chord((cx - hw - 4, int(h * 0.22), cx + hw + 4, int(h * 0.44)), 180, 360, fill="#1E293B")
        d.rectangle((cx - hw - 4, int(h * 0.31), cx + hw + 26, int(h * 0.34)), fill="#3DC8FF")
    else:
        d.chord((cx - hw - 3, int(h * 0.22), cx + hw + 3, int(h * 0.44)), 175, 5, fill=hair)
    # Glasses
    if glasses:
        gw, gh = int(w * 0.052), int(h * 0.032)
        gy = int(h * 0.39)
        d.rounded_rectangle((cx - hw // 2 - gw, gy, cx - hw // 2 + gw, gy + gh * 2), radius=6, outline="#C9CED6", width=4)
        d.rounded_rectangle((cx + hw // 2 - gw, gy, cx + hw // 2 + gw, gy + gh * 2), radius=6, outline="#C9CED6", width=4)
        d.line((cx - hw // 2 + gw, gy + gh, cx + hw // 2 - gw, gy + gh), fill="#C9CED6", width=4)
    im.save(out_path, "PNG")


draw_vector_portrait(FAC / "faculty-2.png", (800, 800), "#D8A98C", "#2A2422", "#1C2436", "#E2E8F0", glasses=True, hair_style="bob")
draw_vector_portrait(TEAM / "member-4.png", (768, 960), "#C99678", "#1B1B1E", "#192234", "#FF6A13", glasses=False, hair_style="cap")
draw_vector_portrait(TEAM / "member-6.png", (768, 960), "#E0B699", "#3B2B23", "#1A2233", "#3DC8FF", glasses=False, hair_style="short")


def draw_board(out_path, pcb_col, w_ratio, h_ratio, style):
    W, H = 768, 960
    im = Image.new("RGB", (W, H), "#07090D")
    d = ImageDraw.Draw(im)
    # Subtle studio glow behind board
    glow = Image.new("RGB", (W, H), "#07090D")
    gd = ImageDraw.Draw(glow)
    gd.ellipse((W // 2 - 240, H // 2 - 240, W // 2 + 240, H // 2 + 240), fill="#121829")
    glow = glow.filter(ImageFilter.GaussianBlur(50))
    im = glow
    d = ImageDraw.Draw(im)

    bw, bh = int(W * w_ratio), int(H * h_ratio)
    x0, y0 = (W - bw) // 2, (H - bh) // 2
    x1, y1 = x0 + bw, y0 + bh

    # PCB base
    d.rounded_rectangle((x0, y0, x1, y1), radius=18, fill=pcb_col, outline="#2A3446", width=3)
    # Mounting holes
    for hx, hy in [(x0 + 22, y0 + 22), (x1 - 22, y0 + 22), (x0 + 22, y1 - 22), (x1 - 22, y1 - 22)]:
        d.ellipse((hx - 10, hy - 10, hx + 10, hy + 10), fill="#07090D", outline="#C9A24D", width=3)

    # Gold GPIO pin header strip
    if style in ("jetson", "rpi", "nucleo", "teensy", "esp32", "uno"):
        px0 = x0 + 36
        for i in range(0, bw - 80, 18):
            d.rectangle((px0 + i, y0 + 18, px0 + i + 8, y0 + 28), fill="#D4AF37")
            d.rectangle((px0 + i, y1 - 28, px0 + i + 8, y1 - 18), fill="#D4AF37")

    # Main SoC / Heatsink / MCU
    if style == "jetson":
        # Dark anodized finned heatsink
        hs0, hs1 = x0 + 55, x1 - 55
        hy0, hy1 = y0 + 60, y1 - 90
        d.rounded_rectangle((hs0, hy0, hs1, hy1), radius=10, fill="#1B2028", outline="#3A4556", width=2)
        for fy in range(hy0 + 14, hy1 - 14, 18):
            d.line((hs0 + 10, fy, hs1 - 10, fy), fill="#0B0E14", width=5)
        d.ellipse((W // 2 - 48, (hy0 + hy1) // 2 - 48, W // 2 + 48, (hy0 + hy1) // 2 + 48), fill="#11151C", outline="#3DC8FF", width=2)
    elif style == "rpi":
        d.rounded_rectangle((W // 2 - 65, H // 2 - 70, W // 2 + 65, H // 2 + 60), radius=8, fill="#A5ACB8", outline="#6C7482", width=3)
        # USB & Ethernet metal ports
        d.rectangle((x1 - 75, y0 + 75, x1 + 8, y0 + 165), fill="#8D95A2", outline="#4E5663", width=2)
        d.rectangle((x1 - 75, y0 + 190, x1 + 8, y0 + 265), fill="#8D95A2", outline="#4E5663", width=2)
    elif style == "nucleo":
        # White/black STM32 LQFP chip + ST-Link top section
        d.line((x0 + 10, y0 + 140, x1 - 10, y0 + 140), fill="#9AA5B8", width=2)
        d.rectangle((W // 2 - 58, H // 2 - 20, W // 2 + 58, H // 2 + 96), fill="#161A22", outline="#4A5568", width=2)
        d.rectangle((W // 2 - 24, y0 - 6, W // 2 + 24, y0 + 38), fill="#9AA5B8")
    elif style == "teensy":
        d.rectangle((W // 2 - 45, H // 2 - 45, W // 2 + 45, H // 2 + 45), fill="#151921", outline="#4A5568", width=2)
        d.rectangle((W // 2 - 22, y0 - 6, W // 2 + 22, y0 + 32), fill="#A5ACB8")
    elif style == "esp32":
        # RF Shield can
        d.rounded_rectangle((W // 2 - 62, y0 + 38, W // 2 + 62, y0 + 175), radius=6, fill="#9AA5B8", outline="#636D7E", width=2)
        d.rectangle((W // 2 - 22, y1 - 36, W // 2 + 22, y1 + 6), fill="#A5ACB8")
    elif style == "uno":
        # DIP ATmega + USB-B + Barrel jack
        d.rectangle((W // 2 - 30, H // 2 - 80, W // 2 + 30, H // 2 + 90), fill="#151921", outline="#636D7E", width=2)
        d.rectangle((x0 - 8, y0 + 60, x0 + 65, y0 + 140), fill="#9AA5B8", outline="#525B6B", width=2)
        d.rectangle((x0 - 6, y1 - 125, x0 + 55, y1 - 55), fill="#181C24", outline="#3A4354", width=2)

    im.save(out_path, "PNG")


draw_board(TEAM / "board-1.png", "#12241D", 0.62, 0.56, "jetson")
draw_board(TEAM / "board-2.png", "#113322", 0.58, 0.54, "rpi")
draw_board(TEAM / "board-3.png", "#E2E6EC", 0.52, 0.62, "nucleo")
draw_board(TEAM / "board-4.png", "#0F2D23", 0.34, 0.58, "teensy")
draw_board(TEAM / "board-5.png", "#161B24", 0.38, 0.56, "esp32")
draw_board(TEAM / "board-6.png", "#0E3A47", 0.54, 0.56, "uno")


def draw_achievement(out_path, kind):
    W, H = 960, 540
    im = Image.new("RGB", (W, H), "#0D1220")
    d = ImageDraw.Draw(im)
    # Subtle radial spotlight
    d.ellipse((W // 2 - 280, H // 2 - 210, W // 2 + 280, H // 2 + 210), fill="#141C30")
    d.line((120, H - 90, W - 120, H - 90), fill="#263044", width=3)

    cx, cy = W // 2, H // 2
    if kind == "trophy":
        # Stylized metallic & orange-accent trophy
        d.polygon([(cx - 80, 140), (cx + 80, 140), (cx + 55, 290), (cx - 55, 290)], fill="#C9CED6")
        d.arc((cx - 120, 155, cx - 50, 250), 90, 270, fill="#FF6A13", width=10)
        d.arc((cx + 50, 155, cx + 120, 250), 270, 90, fill="#FF6A13", width=10)
        d.rectangle((cx - 16, 290, cx + 16, 390), fill="#9AA5B8")
        d.rounded_rectangle((cx - 75, 390, cx + 75, 448), radius=8, fill="#1E273B", outline="#C9CED6", width=2)
    elif kind == "robot":
        # Stylized competition rover silhouette
        d.rounded_rectangle((cx - 150, 230, cx + 150, 340), radius=18, fill="#1E273B", outline="#C9CED6", width=3)
        d.rectangle((cx - 110, 200, cx + 110, 230), fill="#FF6A13")
        for wx in (cx - 130, cx, cx + 130):
            d.ellipse((wx - 44, 315, wx + 44, 403), fill="#07090D", outline="#9AA5B8", width=6)
            d.ellipse((wx - 14, 345, wx + 14, 373), fill="#FF6A13")
        # LiDAR turret
        d.ellipse((cx - 32, 160, cx + 32, 204), fill="#0D1220", outline="#3DC8FF", width=3)
    elif kind == "podium":
        # Drone resting on a glowing cyan podium
        d.rounded_rectangle((cx - 130, 330, cx + 130, 448), radius=10, fill="#171F31", outline="#3DC8FF", width=3)
        d.rectangle((cx - 110, 275, cx + 110, 292), fill="#C9CED6")
        d.line((cx - 155, 250, cx + 155, 250), fill="#3DC8FF", width=4)
        d.rectangle((cx - 42, 258, cx + 42, 298), fill="#1E273B", outline="#FF6A13", width=2)
    elif kind == "bench":
        # Electronics workshop bench silhouette (oscilloscope + soldering station)
        d.rounded_rectangle((cx - 210, 175, cx - 10, 345), radius=12, fill="#171F31", outline="#C9CED6", width=2)
        d.rectangle((cx - 190, 195, cx - 30, 295), fill="#07090D", outline="#3DC8FF", width=2)
        d.line([(cx - 180, 250), (cx - 140, 220), (cx - 100, 275), (cx - 60, 225), (cx - 35, 250)], fill="#3DC8FF", width=3)
        d.rounded_rectangle((cx + 30, 250, cx + 210, 345), radius=10, fill="#171F31", outline="#FF6A13", width=2)
        d.line((cx + 210, 290, cx + 260, 200), fill="#C9CED6", width=6)

    im.save(out_path, "PNG")


draw_achievement(ACH / "ach-1.png", "trophy")
draw_achievement(ACH / "ach-2.png", "robot")
draw_achievement(ACH / "ach-3.png", "podium")
draw_achievement(ACH / "ach-4.png", "bench")
print("All sample assets generated cleanly!")
