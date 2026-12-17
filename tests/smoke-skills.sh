#!/usr/bin/env bash
set -euo pipefail
source_dir="${1:?local source directory or GitHub source ref}"
export SKILLS_TELEMETRY_DISABLED=1 DISABLE_TELEMETRY=1
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export HOME="$(cd "$tmp" && pwd -P)"
export XDG_CONFIG_HOME="$HOME/.config"
export XDG_DATA_HOME="$HOME/.local/share"
export CODEX_HOME="$HOME/.codex"
mkdir "$HOME/project" "$HOME/single"
install_skills() {
  if [[ -n "${SKILLS_BIN:-}" ]]; then
    node "$SKILLS_BIN" add "$@"
  else
    npx --yes skills@1.7.6 add "$@"
  fi
}
cd "$HOME/project"
git init -q
install_skills "$source_dir" --agent codex --skill '*' --yes
for name in architecture code-review domain-modeling handoff prd product-dev prototype qa spec tdd; do
  test -f ".agents/skills/$name/SKILL.md"
done
test ! -e .product && test ! -e AGENTS.md
cd "$HOME/single"
git init -q
install_skills "$source_dir" --agent codex --skill handoff --yes
test -f .agents/skills/handoff/SKILL.md
test ! -e .agents/skills/product-dev && test ! -e .product && test ! -e AGENTS.md
