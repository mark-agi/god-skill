#!/usr/bin/env bash
set -euo pipefail

# ============================================================================
# ShouyeShen (首页神) — Cinema Sequence & 4K Plate Media Packer
#
# Modes:
#   1) Video -> 24fps 1080p WebP Frame Sequence (ideal: 5s video -> 121 frames, 4-7 MB)
#      bash scripts/media-to-cinema-pack.sh sequence <input.mp4> <out_dir/act-1> [fps=24] [width=1920] [quality=80]
#
#   2) Image -> 4K UHD 3840x2160 WebP Plate (ideal: 300KB - 1.6MB)
#      bash scripts/media-to-cinema-pack.sh plate <input.jpg|png|webp> <out_dir/act-4> [width=3840] [quality=88]
#
#   3) Inspect full sequences directory (manifests, sizes, frame continuity)
#      bash scripts/media-to-cinema-pack.sh inspect <public/sequences>
# ============================================================================

usage() {
  cat <<'EOF'
Usage:
  media-to-cinema-pack.sh sequence <video.mp4> <out_dir> [fps=24] [width=1920] [quality=80] [--interpolate]
  media-to-cinema-pack.sh plate    <image>     <out_dir> [width=3840] [quality=88]
  media-to-cinema-pack.sh inspect  <sequences_root_dir>
EOF
  exit 1
}

[ "$#" -lt 2 ] && usage

MODE="$1"
shift

require_bin() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "[shouyeshen] Error: '$1' is required (brew install ffmpeg / apt install ffmpeg)." >&2
    exit 1
  fi
}

case "$MODE" in
  sequence)
    require_bin ffmpeg
    require_bin ffprobe
    [ "$#" -lt 2 ] && usage
    INPUT="$1"
    OUT_DIR="$2"
    FPS="${3:-24}"
    WIDTH="${4:-1920}"
    QUALITY="${5:-80}"
    INTERPOLATE="0"
    for arg in "$@"; do
      if [ "$arg" = "--interpolate" ]; then
        INTERPOLATE="1"
      fi
    done

    [ ! -f "$INPUT" ] && { echo "[shouyeshen] Error: input video not found: $INPUT" >&2; exit 1; }
    mkdir -p "$OUT_DIR"
    rm -f "$OUT_DIR"/frame_*.webp "$OUT_DIR"/manifest.json

    if [ "$INTERPOLATE" = "1" ]; then
      VF="minterpolate=fps=${FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,scale=${WIDTH}:-2:flags=lanczos"
      echo "[shouyeshen] Optical-flow interpolating + extracting $INPUT -> $OUT_DIR (${FPS}fps, ${WIDTH}px, q=${QUALITY})..."
    else
      VF="fps=${FPS},scale=${WIDTH}:-2:flags=lanczos"
      echo "[shouyeshen] Extracting $INPUT -> $OUT_DIR (${FPS}fps, ${WIDTH}px, q=${QUALITY})..."
    fi

    ffmpeg -hide_banner -loglevel error -y -i "$INPUT" \
      -vf "$VF" \
      -c:v libwebp -q:v "$QUALITY" -preset picture -compression_level 4 \
      "$OUT_DIR/frame_%04d.webp"

    COUNT=$(find "$OUT_DIR" -maxdepth 1 -name 'frame_*.webp' | wc -l | tr -d ' ')
    if [ "$COUNT" -lt 1 ]; then
      echo "[shouyeshen] Error: 0 frames produced!" >&2
      exit 1
    fi

    FIRST_FRAME="$OUT_DIR/frame_0001.webp"
    DIMS=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$FIRST_FRAME")
    OUT_W="${DIMS%x*}"
    OUT_H="${DIMS#*x}"
    ACT_NAME="$(basename "$OUT_DIR")"
    SIZE_HUMAN=$(du -sh "$OUT_DIR" | awk '{print $1}')

    cat > "$OUT_DIR/manifest.json" <<EOF
{
  "act": "$ACT_NAME",
  "frameCount": $COUNT,
  "ext": "webp",
  "width": ${OUT_W:-$WIDTH},
  "height": ${OUT_H:-1080},
  "fps": $FPS,
  "kind": "sequence"
}
EOF
    echo "[shouyeshen] OK sequence $ACT_NAME: $COUNT frames (${OUT_W}x${OUT_H} WebP, total $SIZE_HUMAN)"
    ;;

  plate)
    require_bin ffmpeg
    require_bin ffprobe
    [ "$#" -lt 2 ] && usage
    INPUT="$1"
    OUT_DIR="$2"
    WIDTH="${3:-3840}"
    QUALITY="${4:-88}"

    [ ! -f "$INPUT" ] && { echo "[shouyeshen] Error: input image not found: $INPUT" >&2; exit 1; }
    mkdir -p "$OUT_DIR"
    rm -f "$OUT_DIR"/frame_*.webp "$OUT_DIR"/manifest.json

    echo "[shouyeshen] Packing 4K plate $INPUT -> $OUT_DIR (${WIDTH}px, q=${QUALITY})..."
    ffmpeg -hide_banner -loglevel error -y -i "$INPUT" \
      -vf "scale=${WIDTH}:-2:flags=lanczos" \
      -frames:v 1 -c:v libwebp -q:v "$QUALITY" -preset photo -compression_level 5 \
      "$OUT_DIR/frame_0001.webp"

    FIRST_FRAME="$OUT_DIR/frame_0001.webp"
    DIMS=$(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=s=x:p=0 "$FIRST_FRAME")
    OUT_W="${DIMS%x*}"
    OUT_H="${DIMS#*x}"
    ACT_NAME="$(basename "$OUT_DIR")"
    SIZE_HUMAN=$(du -sh "$FIRST_FRAME" | awk '{print $1}')

    cat > "$OUT_DIR/manifest.json" <<EOF
{
  "act": "$ACT_NAME",
  "frameCount": 1,
  "ext": "webp",
  "width": ${OUT_W:-$WIDTH},
  "height": ${OUT_H:-2160},
  "kind": "plate"
}
EOF
    echo "[shouyeshen] OK plate $ACT_NAME: 1 frame (${OUT_W}x${OUT_H} WebP, $SIZE_HUMAN)"
    ;;

  inspect)
    ROOT_DIR="$1"
    [ ! -d "$ROOT_DIR" ] && { echo "[shouyeshen] Error: directory not found: $ROOT_DIR" >&2; exit 1; }
    TOTAL_KB=0
    ACT_FOUND=0
    echo "=== ShouyeShen Cinema Pack Audit: $ROOT_DIR ==="
    for dir in "$ROOT_DIR"/*; do
      [ ! -d "$dir" ] && continue
      ACT_FOUND=$((ACT_FOUND + 1))
      NAME="$(basename "$dir")"
      MANIFEST="$dir/manifest.json"
      if [ ! -f "$MANIFEST" ]; then
        echo "  [FAIL] $NAME: missing manifest.json"
        continue
      fi
      ACTUAL=$(find "$dir" -maxdepth 1 -name 'frame_*.webp' -o -name 'frame_*.jpg' -o -name 'frame_*.png' | wc -l | tr -d ' ')
      KB=$(du -sk "$dir" | awk '{print $1}')
      TOTAL_KB=$((TOTAL_KB + KB))
      MB=$(awk "BEGIN {printf \"%.2f\", $KB / 1024}")
      KIND=$(grep -o '"kind"[[:space:]]*:[[:space:]]*"[^"]*"' "$MANIFEST" | head -n1 | sed 's/.*"\([^"]*\)"/\1/' || echo "unknown")
      EXPECTED=$(grep -o '"frameCount"[[:space:]]*:[[:space:]]*[0-9]*' "$MANIFEST" | head -n1 | grep -o '[0-9]*$' || echo "0")
      STATUS="OK"
      [ "$ACTUAL" != "$EXPECTED" ] && STATUS="MISMATCH(actual=$ACTUAL vs manifest=$EXPECTED)"
      echo "  [$STATUS] $NAME | kind=$KIND | frames=$ACTUAL | size=${MB}MB"
    done
    TOTAL_MB=$(awk "BEGIN {printf \"%.2f\", $TOTAL_KB / 1024}")
    echo "=== Summary: $ACT_FOUND acts, total=${TOTAL_MB}MB (recommended target: <= 32MB) ==="
    ;;

  *)
    usage
    ;;
esac
