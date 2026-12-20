#!/bin/sh
# Installs the latest Keeper Forge release: curl -fsSL https://contestkeeper.com/install-macos.sh | sh
# Files that curl downloads are not quarantined, so Gatekeeper does not stop the app, which is not notarized yet.
# Redirects (GitHub sends release files to its CDN) must stay on HTTPS: a downgrade could swap the files.
set -eu

# Everything runs from main, called on the last line: when `curl | sh` is cut off midway, nothing runs.
main() {
  base=https://github.com/contest-keeper/ck-forge/releases/latest/download
  dmg=keeper-forge-macos-universal.dmg
  app='Keeper Forge.app'

  [ "$(uname -s)" = Darwin ] || { echo "This installer is for macOS. For Windows, see https://contestkeeper.com" >&2; exit 1; }

  tmp=$(mktemp -d)
  trap 'hdiutil detach -quiet "$tmp/mnt" 2>/dev/null || true; rm -rf "$tmp"' EXIT

  echo "Downloading Keeper Forge..."
  curl --proto '=https' --tlsv1.2 -fL --progress-bar -o "$tmp/$dmg" "$base/$dmg"
  curl --proto '=https' --tlsv1.2 -fsSL -o "$tmp/SHA256SUMS.txt" "$base/SHA256SUMS.txt"
  want=$(awk -v f="$dmg" '$2 == f { print $1 }' "$tmp/SHA256SUMS.txt")
  got=$(shasum -a 256 "$tmp/$dmg" | awk '{ print $1 }')
  if [ -z "$want" ] || [ "$want" != "$got" ]; then
    echo "The download does not match the release checksum. Nothing was installed." >&2
    exit 1
  fi

  hdiutil attach -quiet -nobrowse -readonly -mountpoint "$tmp/mnt" "$tmp/$dmg"
  dest=/Applications
  [ -w "$dest" ] || dest="$HOME/Applications"
  mkdir -p "$dest"
  # Copy next to the installed app first, so a failed copy (a full disk) leaves the old one working.
  rm -rf "${dest:?}/$app.new"
  ditto "$tmp/mnt/$app" "$dest/$app.new"
  rm -rf "${dest:?}/$app"
  mv "$dest/$app.new" "$dest/$app"

  echo "Keeper Forge is installed in $dest. Opening it..."
  open "$dest/$app"
}

main
