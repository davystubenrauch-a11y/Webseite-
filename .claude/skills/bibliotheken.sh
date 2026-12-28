#!/bin/bash
# Holt die großen Skill-Bibliotheken in der geprüften Fassung (22.12.) nach ~/skill-bibliotheken.
# Aufruf: bash .claude/skills/bibliotheken.sh lemo-opuscar|pixelfx|video-shotcraft|manim|ecc
# Neue Fassung erst lesen, dann die Commit-Nummer hier ändern.
set -euo pipefail
Z="$HOME/skill-bibliotheken"; mkdir -p "$Z"
hole() { # name url commit [sparse-Muster …]
  local n=$1 u=$2 c=$3; shift 3
  if [ "$(git -C "$Z/$n" rev-parse HEAD 2>/dev/null)" != "$c" ]; then
    rm -rf "${Z:?}/$n"; git init -q "$Z/$n"; git -C "$Z/$n" remote add origin "$u"
    [ $# -eq 0 ] || git -C "$Z/$n" sparse-checkout set --no-cone "$@"
    git -C "$Z/$n" fetch -q --depth 1 --filter=blob:none origin "$c"
    git -C "$Z/$n" checkout -q "$c"
  fi
  echo "LIB=$Z/$n"
}
case "${1:-}" in
  lemo-opuscar)
    hole lemo-opuscar https://github.com/lemomo-ai/lemo-opuscar 439b98af08b04400f8fd8a8dd19cd773c0c96532 \
      '/*' '!/styles/*/demo/' '!/styleboard/' '!/docs/readme/' '!/docs/cover.jpg' '!/styles/*/poster.jpg'
    cd "$Z/lemo-opuscar"
    [ -d node_modules/three ] || npm ci --no-audit --no-fund --loglevel=error
    [ -x .venv/bin/python ] || uv venv -q --python 3.12 .venv
    uv pip install -q --python .venv/bin/python -r requirements.txt
    C=$(ls /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | tail -1 || true)
    echo "Vor jedem Render: export PLAYWRIGHT_CHROME=$C" ;;
  pixelfx) hole pixelfx https://github.com/patch-gg/pixelfx 5294518ce7c72e48b6100a744596e0acf57f2826 ;;
  video-shotcraft)
    hole video-shotcraft https://github.com/vincentwei1021/video-shotcraft ea1eaab4ede71761e7c12ae0ddfb00d364e845b0 \
      '/SKILL.md' '/LICENSE' '/references/' '/assets/lib/' '/assets/scripts/' '/demos/' '!/demos/_legacy/_textures/' '/template/*' '!/template/public/' '/gallery/api/' ;;
  ecc)
    hole ecc https://github.com/affaan-m/everything-claude-code 1ac9ecb1785281ed310d049b8561e09f8df6888e \
      '/LICENSE' '/README.md' '/skills/' '/agents/' '/commands/' '/rules/' ;;
  manim)
    if ! "$HOME/.manim-venv/bin/manim" --version >/dev/null 2>&1; then
      pkg-config --exists pangocairo || { apt-get update -qq || true; apt-get install -y -qq libcairo2-dev libpango1.0-dev pkg-config >/dev/null; }
      uv venv -q --clear --python 3.12 "$HOME/.manim-venv"
      uv pip install -q --python "$HOME/.manim-venv/bin/python" manim==0.22.1
    fi
    "$HOME/.manim-venv/bin/manim" --version ;;
  *) echo "lemo-opuscar | pixelfx | video-shotcraft | manim | ecc"; exit 1 ;;
esac
