"""The attention mark (2026-12-26, user's choice): a small red flame with a white heart. art-source/ui/mark-flame.png (image model, one of eight;
the yellow heart made white) -> a 96 px WebP written straight into src/stage.css as --mk (it is on every screen: no extra download)."""
import base64, io, re
from pathlib import Path
from PIL import Image
ROOT = Path(__file__).resolve().parent.parent
im = Image.open(ROOT/'scripts/art-source/ui/mark-flame.png').convert('RGBA').resize((96, 96), Image.LANCZOS)
b = io.BytesIO(); im.save(b, 'WEBP', quality=92, method=6)
css = ROOT/'src/stage.css'; t = css.read_text()
t, n = re.subn(r'--mk:url\([^)]*\)', lambda _: f'--mk:url(data:image/webp;base64,{base64.b64encode(b.getvalue()).decode()})', t)
assert n == 1, n
css.write_text(t); print('mark', len(b.getvalue()), 'bytes')
