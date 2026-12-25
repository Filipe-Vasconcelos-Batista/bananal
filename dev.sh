#!/bin/sh
# Corre um comando dentro de um contentor Node limitado. Uso: ./dev.sh <pasta> <comando...>
dir=$1; shift
exec docker run --rm --init --user "$(id -u):$(id -g)" --cpus "${CPUS:-2}" --memory "${MEM:-1g}" --pids-limit 256 \
  -e HOME=/tmp -v "$(cd "$(dirname "$0")" && pwd)":/app -w "/app/$dir" ${DOCKER_ARGS} node:24-slim "$@"
