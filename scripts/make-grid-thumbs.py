"""Make the small home-page copies of every grid photo.

Run from the project root after adding or replacing grid photos:
    python scripts/make-grid-thumbs.py
(needs Pillow and Node). Originals are never modified. A grid photo with no
small copy simply falls back to its original on the home page.
"""
import json, re, subprocess
from pathlib import Path
from PIL import Image, ImageOps

WIDTH = 600   # columns are 300px wide, so this stays sharp on 2x screens
QUALITY = 80
OUT = Path('public/images/grid')

urls = json.loads(subprocess.check_output(['node', '--input-type=module', '-e',
    "import {projects} from './src/data/projects.js';"
    "console.log(JSON.stringify([...new Set(projects.flatMap(p=>p.gridImages??[]))]))"]))

OUT.mkdir(parents=True, exist_ok=True)
for old in OUT.glob('*.webp'):
    old.unlink()

manifest, before, after = {}, 0, 0
for url in urls:
    src = Path('public') / url.lstrip('/')
    if src.suffix.lower() not in {'.webp', '.jpg', '.jpeg', '.png'}:
        continue
    size = src.stat().st_size
    before += size
    with Image.open(src) as im:
        if getattr(im, 'is_animated', False):
            after += size
            continue
        im = ImageOps.exif_transpose(im)
        im = im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
        if im.width > WIDTH:
            im = im.resize((WIDTH, round(im.height * WIDTH / im.width)), Image.LANCZOS)
        name = re.sub(r'[^a-z0-9]+', '-', url.removeprefix('/images/').rsplit('.', 1)[0].lower()) + '.webp'
        dest = OUT / name
        assert not dest.exists(), f'two photos map to {name}'
        im.save(dest, 'WEBP', quality=QUALITY, method=6)
    if dest.stat().st_size >= size:   # original is already smaller, use it
        dest.unlink()
        after += size
        continue
    after += dest.stat().st_size
    manifest[url] = f'/images/grid/{name}'

Path('src/data/gridThumbs.json').write_text(json.dumps(manifest, indent=2) + '\n', encoding='utf8')
print(f'{len(manifest)} of {len(urls)} made, {before/1e6:.1f} MB -> {after/1e6:.1f} MB')
