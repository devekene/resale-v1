#!/bin/sh
set -eu

configured=$(git config --get core.hooksPath || true)
case "$configured" in
  ''|.githooks) ;;
  *)
    printf '%s\n' 'An existing core.hooksPath is configured. Add the Resale checks to your existing hooks.' >&2
    exit 1
    ;;
esac

if [ -z "$configured" ]; then
  for hook in pre-commit pre-push; do
    if [ -e "$(git rev-parse --git-path hooks/$hook)" ]; then
      printf '%s\n' 'An existing Git hook is installed. Add the Resale checks to it first.' >&2
      exit 1
    fi
  done
fi

git config --local core.hooksPath .githooks
printf '%s\n' 'Installed Resale pre-commit and pre-push hooks.'
