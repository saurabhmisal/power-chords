#!/usr/bin/env python3
"""Create reproducible download ZIPs and stage the reviewed public GitHub tree."""
import argparse
import hashlib
import json
import shutil
import stat
import zipfile
from datetime import datetime, timezone
from pathlib import Path

root = Path(__file__).resolve().parents[1]
args = argparse.ArgumentParser()
args.add_argument('--stage', type=Path, required=True)
stage = args.parse_args().stage.resolve()
if stage == root or root in stage.parents or stage.exists():
    raise SystemExit('Use a new staging directory outside the source tree.')

downloads = root / 'downloads'
downloads.mkdir(exist_ok=True)
checksums = []
for name in ('pencil', 'power-chords'):
    source = root / 'plugins' / name
    manifest = json.loads((source / '.codex-plugin/plugin.json').read_text())
    assert manifest['author']['name'] == 'Saurabh Misal'
    assert manifest['interface']['developerName'] == 'Saurabh Misal'
    assert len(manifest['interface']['shortDescription']) <= 30
    destination = downloads / f'{name}-{manifest["version"]}.zip'
    with zipfile.ZipFile(destination, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=9) as archive:
        for file in sorted(source.rglob('*')):
            if file.is_symlink():
                raise ValueError(f'Symlinks are not allowed: {file}')
            if not file.is_file():
                continue
            info = zipfile.ZipInfo(file.relative_to(source).as_posix(), (2026, 12, 3, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (stat.S_IMODE(file.stat().st_mode) | stat.S_IFREG) << 16
            archive.writestr(info, file.read_bytes())
    checksums.append(f'{hashlib.sha256(destination.read_bytes()).hexdigest()}  {destination.name}')
    with zipfile.ZipFile(destination) as archive:
        assert archive.testzip() is None
        assert '.codex-plugin/plugin.json' in archive.namelist()
        assert '.mcp.json' in archive.namelist()
(downloads / 'SHA256SUMS').write_text('\n'.join(checksums) + '\n')

files = []
for file in sorted(root.rglob('*')):
    if file.is_symlink():
        raise ValueError(f'Symlinks are not allowed: {file}')
    if not file.is_file() or file == root / 'review-manifest.json':
        continue
    relative = file.relative_to(root)
    if any(part in ('node_modules', '__pycache__', '.local-data', '.test-codex-home') for part in relative.parts):
        raise ValueError(f'Unexpected local data in package: {file}')
    data = file.read_bytes()
    files.append({'path': relative.as_posix(), 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest()})
manifest = {'schema': 'lazo-codex-review-v1', 'reviewId': 'codex-plugin-suite-2026-12-03',
            'createdAt': datetime.now(timezone.utc).isoformat(), 'publisher': 'Saurabh Misal',
            'packages': [{'name': 'pencil', 'version': '0.2.0', 'tools': 64},
                         {'name': 'power-chords', 'version': '0.1.0', 'tools': 15, 'capabilities': 52}], 'files': files}
(root / 'review-manifest.json').write_text(json.dumps(manifest, indent=2) + '\n')

stage.mkdir(parents=True)
shutil.copytree(root, stage / 'codex-plugin')
(stage / '.agents/plugins').mkdir(parents=True)
shutil.copyfile(root / 'review-files/power-chords-marketplace.json', stage / '.agents/plugins/marketplace.json')
shutil.copyfile(root / 'review-files/power-chords-README.md', stage / 'README.md')
(stage / 'data').mkdir()
shutil.copyfile(root / 'plugins/power-chords/data/capability-updates.json', stage / 'data/capability-updates.json')
print(json.dumps({'stage': str(stage), 'files': len(files), 'manifestSha256': hashlib.sha256((root / 'review-manifest.json').read_bytes()).hexdigest(), 'checksums': checksums}))
