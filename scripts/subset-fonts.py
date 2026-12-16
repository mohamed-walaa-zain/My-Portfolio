"""Subset Readex Pro to the characters the site uses, one file per script.

Run after changing copy. Requires fonttools[woff].
"""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parent.parent
source = root / 'fonts/ReadexPro-source.woff2'
text = ''.join(p.read_text() for p in (root / 'src').rglob('*') if p.suffix in ('.js', '.jsx', '.json'))
used = {ord(c) for c in text} | set(range(32, 127))
arabic = {c for c in used if 0x600 <= c < 0x700} | set(range(0x064B, 0x0653)) | {0x0640}
for name, wanted in (('latin', used - arabic), ('arabic', arabic)):
    font = TTFont(source)
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['*']
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    worker = subset.Subsetter(options=options)
    worker.populate(unicodes=wanted & set(font.getBestCmap()))
    worker.subset(font)
    target = root / f'public/fonts/readex-{name}.woff2'
    font.flavor = 'woff2'
    font.save(target)
    print(target.name, target.stat().st_size, 'bytes; not in font:', ''.join(sorted(chr(c) for c in wanted - set(TTFont(source).getBestCmap()) if c > 32)))
