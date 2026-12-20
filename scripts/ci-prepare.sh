#!/usr/bin/env bash
# Run by the shared guardrails workflow before pre-commit, so the npm hooks have dependencies.
set -euo pipefail
npm ci --no-audit --no-fund
