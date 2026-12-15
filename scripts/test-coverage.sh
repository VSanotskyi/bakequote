#!/bin/sh
set -eu

test_files=$(vitest list --filesOnly)
if [ -z "$test_files" ]; then
  printf '%s\n' 'No unit test files found. V8 coverage was not collected.' >&2
  exit 1
fi

exec vitest run --coverage "$@"
