"""The quiet ground of the bag, the forge, the spirit rooms and the companions (room-forge): the calm early evening sky of our
terrace (Character page) without the terrace: soft lilac-blue, rosy clouds, nothing dramatic (user, 2027-01-02).
Source: art-source/quiet-rooms/calm-sky.webp."""
from pathlib import Path
from PIL import Image
R = Path(__file__).resolve().parent
im = Image.open(R / 'art-source/quiet-rooms/calm-sky.webp').convert('RGB')
im.save(R.parent / 'src/assets/generated/room-forge.webp', quality=90, method=6)
