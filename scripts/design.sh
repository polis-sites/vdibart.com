#!/usr/bin/env bash
# Put an earlier design back, on today's plumbing.
#   scripts/design.sh            list the designs
#   scripts/design.sh the-grid   restore design/the-grid into the working tree
# Only the files a design owns change. How posts are read, the webhook and the
# licence stay as they are now. Nothing is committed: look first.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

# What a design owns. Anything else is plumbing, shared by all of them.
OWNS=(app/globals.css app/layout.tsx app/page.tsx app/not-found.tsx 'app/[...path]' app/tree app/network app/build components lib/design tutorial)

if [ $# -eq 0 ]; then
  git tag -l 'design/*' --sort=creatordate --format='%(refname:lstrip=3)  %(contents:subject)'
  exit
fi
tag="design/$1"
git rev-parse -q --verify "refs/tags/$tag" >/dev/null || { echo "no design called $1; run scripts/design.sh to list them" >&2; exit 1; }
if [ -n "$(git status --porcelain)" ]; then echo 'commit or set aside your changes first' >&2; exit 1; fi

for path in "${OWNS[@]}"; do
  git rm -rq --ignore-unmatch -- ":(literal)$path"
  if git cat-file -e "$tag:$path" 2>/dev/null; then git checkout -q "$tag" -- ":(literal)$path"; fi
done
echo "$1 is in the working tree. Look with: npm run dev"
echo "Keep it: npm run build, then commit and push. Undo it: git reset --hard"
