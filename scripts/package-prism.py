"""Package the self-contained Prism skill. Does not install or publish it."""
from pathlib import Path
import sys
import zipfile

root = Path(__file__).resolve().parents[1] / 'skills' / 'prism'
if len(sys.argv) != 2:
    raise SystemExit('Usage: python3 scripts/package-prism.py /path/Prism_Skill.zip')
target = Path(sys.argv[1]).resolve()
if root == target or root in target.parents:
    raise SystemExit('Choose an output outside the source skill directory.')
paths = sorted(root.rglob('*'))
if any(path.is_symlink() for path in paths):
    raise SystemExit('Skill bundles cannot include symbolic links.')
if not (root / 'references/provenance.json').is_file():
    raise SystemExit('Run node scripts/build-prism-skill.mjs first.')
target.parent.mkdir(parents=True, exist_ok=True)
with zipfile.ZipFile(target, 'w', compression=zipfile.ZIP_DEFLATED) as bundle:
    for path in paths:
        if path.is_file():
            info = zipfile.ZipInfo('prism/' + path.relative_to(root).as_posix())
            info.date_time = (2026, 12, 20, 0, 0, 0)
            info.external_attr = 0o100644 << 16
            bundle.writestr(info, path.read_bytes(), compress_type=zipfile.ZIP_DEFLATED)
print(target)
