#!/usr/bin/env bash
# The only thing the GitHub Actions key may run (see "Connecting GitHub Actions" in deploy/README.md).
# What the workflow asks for over SSH has to be one full commit hash, which deploy.sh then deploys.
set -euo pipefail

commit="${SSH_ORIGINAL_COMMAND:-}"
if ! [[ "$commit" =~ ^[0-9a-f]{40}$ ]]; then
  echo "!! Expected a full commit hash." >&2
  exit 1
fi

COMMIT="$commit" exec "$(dirname "$0")/deploy.sh"
