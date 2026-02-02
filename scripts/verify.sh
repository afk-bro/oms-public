#!/usr/bin/env bash
set -euo pipefail

echo "=== OMS Verify ==="

echo "[1/4] Installing dependencies..."
pnpm install --frozen-lockfile

echo "[2/4] Linting..."
pnpm lint

echo "[3/4] Type-checking..."
pnpm type-check

echo "[4/4] Building..."
pnpm build

echo ""
echo "=== All checks passed ==="
