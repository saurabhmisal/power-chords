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
  HF_HUB_DISABLE_XET=1 HF_HUB_DISABLE_IMPLICIT_TOKEN=1 "$POWER_CHORDS_RUNTIME_PYTHON" - <<'PY'
import os
from pathlib import Path
from huggingface_hub import snapshot_download

# Use the public ONNX snapshot used by FastEmbed for all-MiniLM-L6-v2.
revision = "d13954661f83248295ba75c1ed411eef3b7b936e"
folder = Path(snapshot_download(
    "Qdrant/all-MiniLM-L6-v2-onnx", revision=revision,
    cache_dir=os.environ["POWER_CHORDS_EMBEDDINGS_CACHE"],
    allow_patterns=["model.onnx", "config.json", "tokenizer.json",
                    "tokenizer_config.json", "special_tokens_map.json"],
))
# FastEmbed requests the default ref when loading an offline snapshot.
ref = folder.parents[1] / "refs" / "main"
ref.parent.mkdir(exist_ok=True)
if ref.exists() and ref.read_text().strip() != revision:
    raise SystemExit("Use a dedicated test cache. This cache already points to a different model revision.")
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
