"""The quiet hall behind every look for sale (user, 2026-12-31): art-source/fashion/elite-hall-quiet.webp -> elite-hall.webp. Run after build-cascade-art.py."""
from PIL import Image
Image.open("scripts/art-source/fashion/elite-hall-quiet.webp").convert("RGB").resize((1600, 2400), Image.LANCZOS).save("src/assets/generated/elite-hall.webp", quality=93, method=6)
# the same hall in the late evening: pale and lilac things stand in front of it (shwLight, kit.js)
Image.open("scripts/art-source/fashion/elite-hall-evening.webp").convert("RGB").resize((1600, 2400), Image.LANCZOS).save("src/assets/generated/elite-hall-eve.webp", quality=93, method=6)
