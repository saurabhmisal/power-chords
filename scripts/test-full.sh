#!/usr/bin/env bash
# Use the configured Python and a dedicated test cache. Only setup may download files.
set -euo pipefail
cd "$(dirname "$0")/.."
python="$PWD/.local/test-python/bin/python"
if [[ ! -x "$python" ]]; then python="$PWD/.local/runtime-python/bin/python"; fi
export POWER_CHORDS_RUNTIME_PYTHON="${POWER_CHORDS_RUNTIME_PYTHON:-$python}"
export POWER_CHORDS_EMBEDDINGS_CACHE="${POWER_CHORDS_EMBEDDINGS_CACHE:-$PWD/.local/test-embeddings}"
if [[ ! -x "$POWER_CHORDS_RUNTIME_PYTHON" ]]; then
  echo 'Set POWER_CHORDS_RUNTIME_PYTHON to a Python 3.11 executable with the test dependencies.' >&2
  exit 1
fi
ffmpeg -version >/dev/null
if [[ "${HF_HUB_OFFLINE:-}" != 1 ]]; then
  "$POWER_CHORDS_RUNTIME_PYTHON" - <<'PY'
import hashlib
import os
from pathlib import Path
import subprocess
import tempfile

# Download only the public, pinned files used by FastEmbed. Verify each file
# before making it available to the offline tests.
repo = "Qdrant/all-MiniLM-L6-v2-onnx"
revision = "d13954661f83248295ba75c1ed411eef3b7b936e"
checksums = {
    "config.json": "1b4d8e2a3988377ed8b519a31d8d31025a25f1c5f8606998e8014111438efcd7",
    "model.onnx": "bbd7b466f6d58e646fdc2bd5fd67b2f5e93c0b687011bd4548c420f7bd46f0c5",
    "special_tokens_map.json": "5d5b662e421ea9fac075174bb0688ee0d9431699900b90662acd44b2a350503a",
    "tokenizer.json": "851ca67100d372ca3ae031a6abd168f53489eebfd7d89523f35c5c9b4d372c3c",
    "tokenizer_config.json": "abda01c8c14c5151ae498aceb30db406d6b91242c394fd88d3b6fd5a63a101e6",
}
cache = Path(os.environ["POWER_CHORDS_EMBEDDINGS_CACHE"]) / ("models--" + repo.replace("/", "--"))
folder = cache / "snapshots" / revision
ref = cache / "refs" / "main"
ref.parent.mkdir(parents=True, exist_ok=True)
if ref.exists() and ref.read_text().strip() != revision:
    raise SystemExit("Use a dedicated test cache. This cache already points to a different model revision.")
folder.mkdir(parents=True, exist_ok=True)
for name, expected in checksums.items():
    target = folder / name
    if target.is_file():
        with target.open("rb") as existing:
            if hashlib.file_digest(existing, "sha256").hexdigest() == expected:
                continue
    with tempfile.TemporaryDirectory(dir=folder) as tmp:
        download = Path(tmp) / name
        subprocess.run(["curl", "--disable", "--fail", "--silent", "--show-error", "--location",
                        "--proto", "=https", "--retry", "3", "--max-time", "180", "--output", download,
                        f"https://huggingface.co/{repo}/resolve/{revision}/{name}"], check=True)
        with download.open("rb") as data:
            if hashlib.file_digest(data, "sha256").hexdigest() != expected:
                raise SystemExit(f"Unexpected content for {name} at {revision}")
        download.replace(target)
# FastEmbed resolves the default ref in offline mode.
if not ref.exists():
    ref.write_text(revision)
PY
fi
export HF_HUB_OFFLINE=1
export PYTHONDONTWRITEBYTECODE=1
summary=$(mktemp)
trap 'rm -f "$summary"' EXIT
# Accept both Node 24 summary formats and fail closed on a missing summary.
unset FORCE_COLOR
NO_COLOR=1 npm test | tee "$summary"
if ! grep -Eq '^(ℹ|#) skipped 0$' "$summary"; then
  echo 'Expected a complete test run with zero skipped tests.' >&2
  exit 1
fi
