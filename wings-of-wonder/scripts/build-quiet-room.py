"""The quiet ground of the bag, the forge and the spirit rooms (room-forge): a dark evening sky with stars and golden
clouds, no terrace (user, 2027-01-02: darker, more contrast, nothing to stand on). Source: art-source/quiet-rooms/star-sky.webp."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
im = Image.open(R / 'art-source/quiet-rooms/star-sky.webp').convert('RGB')
im.save(R.parent / 'src/assets/generated/room-forge.webp', quality=90, method=6)
