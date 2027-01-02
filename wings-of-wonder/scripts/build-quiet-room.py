"""The quiet ground of the bag, the forge and the spirit rooms (room-forge): the lilac and gold evening sky of
our terrace, after the picture the user sent on 2027-01-02. Source: art-source/quiet-rooms/lilac-evening.webp."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
im = Image.open(R / 'art-source/quiet-rooms/lilac-evening.webp').convert('RGB')
im.save(R.parent / 'src/assets/generated/room-forge.webp', quality=90, method=6)
