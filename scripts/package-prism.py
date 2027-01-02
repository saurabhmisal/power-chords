"""Package the self-contained Prism skill. Does not install or publish it."""
from pathlib import Path
import subprocess
import sys
import zipfile

root = Path(__file__).resolve().parents[1] / 'skills' / 'prism'
# Checked-in website builds must not depend on a particular zlib version.
if len(sys.argv) not in (2, 3) or (len(sys.argv) == 3 and sys.argv[2] != '--store'):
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
method = zipfile.ZIP_STORED if len(sys.argv) == 3 else zipfile.ZIP_DEFLATED
guide_module = (root.parents[1] / 'scripts' / 'start-here.mjs').as_uri()
guide = subprocess.check_output([
    'node', '--input-type=module', '-e',
    'const { startHereMarkdown } = await import(process.argv[1]); process.stdout.write(startHereMarkdown());',
    guide_module
], timeout=10)
with zipfile.ZipFile(target, 'w', compression=method) as bundle:
    for path in paths:
        if path.is_file():
            info = zipfile.ZipInfo('prism/' + path.relative_to(root).as_posix())
            info.date_time = (2026, 12, 20, 0, 0, 0)
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            bundle.writestr(info, path.read_bytes(), compress_type=method)
    info = zipfile.ZipInfo('prism/START_HERE.md', (2026, 12, 20, 0, 0, 0))
    info.create_system = 3
    info.external_attr = 0o100644 << 16
    bundle.writestr(info, guide, compress_type=method)
print(target)
