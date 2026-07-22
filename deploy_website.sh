#!/usr/bin/env bash
set -euo pipefail

TS=$(date +%Y%m%d_%H%M%S)
ROOT=~/domains/oneelectronics.com.bd/public_html
WEBSITE="$ROOT"
BACK="$ROOT/website_backup_$TS"

echo "Using ROOT=$ROOT"

# Backup existing public_html (excluding admin and api directories)
if [ -d "$WEBSITE" ]; then
  echo "Backing up $WEBSITE -> $BACK"
  mkdir -p "$BACK"
  # Copy everything except admin and api folders
  rsync -av --exclude='admin' --exclude='api' "$WEBSITE/" "$BACK/" 2>&1 | grep -v "^sending\|^receiving\|^sent\|^total" || true
fi

# Extract website files from zip (this will overwrite with new files)
echo "Extracting website files..."
unzip -oq ~/website-out.zip -d "$WEBSITE" || true

# Fix permissions
echo "Fixing permissions..."
find "$WEBSITE" -type d ! -name 'admin' ! -name 'api' -exec chmod 755 {} \; 2>/dev/null || true
find "$WEBSITE" -type f ! -path '*/admin/*' ! -path '*/api/*' -exec chmod 644 {} \; 2>/dev/null || true

# Check if index.html exists
if [ ! -f "$WEBSITE/index.html" ]; then
  echo "ERROR: Website extract failed (missing index.html). Rolling back..." >&2
  if [ -d "$BACK" ]; then
    rm -rf "$WEBSITE"
    # Restore from backup
    mkdir -p "$WEBSITE"
    rsync -av "$BACK/" "$WEBSITE/" 2>&1 | grep -v "^sending\|^receiving\|^sent\|^total" || true
  fi
  exit 1
fi

echo "Website deployed successfully to $WEBSITE"
ls -la "$WEBSITE" | head -n 20
