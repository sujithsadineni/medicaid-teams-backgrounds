#!/usr/bin/env bash
# Builds v1 and v2 from their git tags and v3 from the working tree into dist/v1, dist/v2, dist/v3.
# The site root redirects to $LIVE (the version people get from the plain link).
set -euo pipefail
LIVE=${LIVE:-v2}
BASE=/medicaid-teams-backgrounds
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
rm -rf dist && mkdir -p dist
tmp=$(mktemp -d)
trap 'git worktree remove --force "$tmp/v1" 2>/dev/null; git worktree remove --force "$tmp/v2" 2>/dev/null; rm -rf "$tmp"' EXIT

build() { # $1 = version, $2 = source dir
  (cd "$2" && npx tsc -b && npx vite build --base "$BASE/$1/" --outDir "$root/dist/$1" --emptyOutDir)
  cp scripts/version-switch.js "dist/$1/"
  sed -i '' 's#</body>#<script src="./version-switch.js"></script></body>#' "dist/$1/index.html"
}

for v in v1 v2; do
  git worktree add -q --detach "$tmp/$v" "$v"
  ln -s "$root/node_modules" "$tmp/$v/node_modules"
  build "$v" "$tmp/$v"
done
build v3 "$root"

cat > dist/index.html <<HTML
<!doctype html><meta charset="utf-8"><title>Medicaid IT Teams backgrounds</title>
<script>location.replace('$LIVE/' + location.search + location.hash)</script>
<a href="$LIVE/">Open the backgrounds</a>
HTML
touch dist/.nojekyll
echo "Built v1 v2 v3; root -> $LIVE"
