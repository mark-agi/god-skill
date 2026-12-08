#!/usr/bin/env bash
set -euo pipefail

# God Skill (神的 Skill) — Cross-Agent Installer
# Supports: Antigravity (~/.agents/skills), Claude Code (~/.claude/skills),
#           Codex (~/.codex/skills), Cursor (~/.cursor/skills), OpenCode (~/.opencode/skills)
#
# Usage:
#   bash install.sh                    # Install all gods (shen + shouyeshen)
#   bash install.sh --only shen        # Install only Aesthetic God (审美神)
#   bash install.sh --only shouyeshen  # Install only Homepage God (首页神)

SRC_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ONLY=""

while [[ $# -gt 0 ]]; do
  case "$1" in
    --only)
      ONLY="${2:-}"
      shift 2
      ;;
    -h|--help)
      echo "Usage: bash install.sh [--only shen|shouyeshen]"
      exit 0
      ;;
    *)
      echo "Unknown option: $1" >&2
      exit 1
      ;;
  esac
done

SKILLS=()
if [[ -n "$ONLY" ]]; then
  if [[ ! -d "$SRC_DIR/skills/$ONLY" ]]; then
    echo "Error: skill '$ONLY' not found in $SRC_DIR/skills/" >&2
    exit 1
  fi
  SKILLS=("$ONLY")
else
  for d in "$SRC_DIR/skills"/*; do
    [[ -d "$d" && -f "$d/SKILL.md" ]] && SKILLS+=("$(basename "$d")")
  done
fi

ROOTS=("$HOME/.agents/skills")
[[ -d "$HOME/.claude" ]] && ROOTS+=("$HOME/.claude/skills")
[[ -d "$HOME/.codex" ]] && ROOTS+=("$HOME/.codex/skills")
[[ -d "$HOME/.cursor" ]] && ROOTS+=("$HOME/.cursor/skills")
[[ -d "$HOME/.opencode" ]] && ROOTS+=("$HOME/.opencode/skills")

for ROOT in "${ROOTS[@]}"; do
  mkdir -p "$ROOT"
  for SKILL in "${SKILLS[@]}"; do
    DEST="$ROOT/$SKILL"
    rm -rf "$DEST"
    mkdir -p "$DEST"
    cp -R "$SRC_DIR/skills/$SKILL/." "$DEST/"
    find "$DEST/scripts" -type f \( -name "*.mjs" -o -name "*.sh" \) -exec chmod +x {} \; 2>/dev/null || true
    echo "✓ Installed $SKILL -> $DEST"
  done
done

echo ""
echo "Done! God Skill (神的 Skill) is ready."
echo "  - Aesthetic God (审美神 · Infinity Style): mention '神' / '审美神' / 'shen' / 'Infinity style'"
echo "  - Homepage God  (首页神 · 4K Cinema):      mention '首页神' / 'shouyeshen' / '4K scroll cinema'"
