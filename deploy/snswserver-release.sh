#!/usr/bin/env bash
#
# Word & Song website release on snswserver.
#
# This lives in a file, rather than inline in .github/workflows/deploy.yml,
# because appleboy/ssh-action wraps whatever `script:` it is given before
# handing it to bash, and multi-line shell does not survive that wrapping
# intact (case statements and until loops have both been silently mangled on
# sibling apps). A file copied to the host and run as `bash <path>` is plain
# bash with no wrapper in between.
#
# Expects in the environment: IMAGE_TAG, GHCR_USER and GHCR_TOKEN.
set -euo pipefail

cd /opt/wordandsong

# The workflow's scp step lands both files under deploy/; compose expects the
# compose file beside it at the root.
if [ -f deploy/docker-compose.snswserver.yml ]; then
  mv deploy/docker-compose.snswserver.yml docker-compose.yml
fi

: "${IMAGE_TAG:?IMAGE_TAG must be set - without it compose resolves the tag to :latest and deploys the wrong release}"

# snswserver reaches ghcr.io over IPv4 only (no AAAA record) and that path
# drops packets intermittently. The symptom is always a TLS handshake timeout,
# in either the token fetch or the manifest fetch, and a later attempt usually
# succeeds - so login and pull are both worth retrying, patiently, before
# calling the release failed.
retry() {
  local label="$1"
  shift
  local attempt=1
  local max=4

  while true; do
    if "$@"; then
      return 0
    fi

    if [ "$attempt" -ge "$max" ]; then
      echo "${label} failed after ${attempt} attempts" >&2
      return 1
    fi

    local pause=$(( attempt * 15 ))
    echo "${label} failed (attempt ${attempt} of ${max}) - retrying in ${pause}s" >&2
    sleep "$pause"
    attempt=$(( attempt + 1 ))
  done
}

ghcr_login() {
  echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
}

retry "docker login" ghcr_login
retry "docker compose pull" docker compose pull
docker compose up -d --remove-orphans

# A pull can fail in ways that still leave a usable older image on the host,
# and `docker compose up -d` will happily start that instead. "The deploy
# passed" must mean "the new release is serving".
running="$(docker compose ps --format '{{.Image}}' | head -1)"
if [ "${running%":$IMAGE_TAG"}" = "$running" ]; then
  echo "DEPLOY VERIFICATION FAILED: expected an image tagged ${IMAGE_TAG}, but the container is running ${running}" >&2
  exit 1
fi
echo "verified: serving ${running}"

docker image prune -f
