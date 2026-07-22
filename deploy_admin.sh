#!/usr/bin/env bash
set -euo pipefail

TS=$(date +%Y%m%d_%H%M%S)
ROOT=~/domains/oneelectronics.com.bd/public_html
ADMIN="$ROOT/admin"
BACK="$ROOT/admin_backup_$TS"

echo "Using ROOT=$ROOT"

if [ -d "$ADMIN" ]; then
  echo "Backing up $ADMIN -> $BACK"
  mv "$ADMIN" "$BACK"
fi

mkdir -p "$ADMIN"
# NOTE: Zip was created on Windows and may contain backslashes in entry names.
# `unzip` can return exit code 1 for warnings; don't treat that as a hard failure.
unzip -oq ~/admin-out.zip -d "$ADMIN" || true

# Fix permissions (Windows-created zip can result in missing +x on directories)
if [ -d "$ADMIN/_next" ]; then
  find "$ADMIN/_next" -type d -exec chmod 755 {} \; || true
  find "$ADMIN/_next" -type f -exec chmod 644 {} \; || true
fi

if [ ! -f "$ADMIN/index.html" ]; then
  echo "ERROR: Admin extract failed (missing index.html). Rolling back..." >&2
  rm -rf "$ADMIN"
  if [ -d "$BACK" ]; then
    mv "$BACK" "$ADMIN"
  fi
  exit 1
fi

# Preserve existing .htaccess if export doesn't include one
if [ -f "$BACK/.htaccess" ] && [ ! -f "$ADMIN/.htaccess" ]; then
  cp "$BACK/.htaccess" "$ADMIN/.htaccess"
fi

# Ensure there's at least a basic .htaccess for refresh routing and to avoid stale HTML caching
if [ ! -f "$ADMIN/.htaccess" ]; then
  cat > "$ADMIN/.htaccess" <<'HT'
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /admin/
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
  RewriteRule ^ index.html [L]
</IfModule>

<IfModule mod_headers.c>
  <FilesMatch \.html$>
    Header set Cache-Control no-cache,no-store,must-revalidate
    Header set Pragma no-cache
    Header set Expires 0
  </FilesMatch>
</IfModule>
HT
fi

echo "Admin deployed to $ADMIN"
ls -la "$ADMIN" | head -n 30
