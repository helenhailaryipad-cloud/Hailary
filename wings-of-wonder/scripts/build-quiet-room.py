"""The ground of the bag, the forge, the spirit rooms and the companions (room-forge). The user refused every sky made for it (violet grotto, ivy, blue, lilac terrace, sunset, stars, calm sky: 2027-01-02);
until she has chosen from a picture it is the terrace these pages had before, the same painting as room-terrace."""
from pathlib import Path
import shutil
G = Path(__file__).resolve().parent.parent / 'src/assets/generated'
shutil.copyfile(G / 'room-terrace.webp', G / 'room-forge.webp')
