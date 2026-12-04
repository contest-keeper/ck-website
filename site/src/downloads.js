// Both files keep their names in every release.
const WINDOWS_ASSET = 'keeper-forge-setup-x64.exe';
const MAC_ASSET = 'keeper-forge-macos-universal.dmg';

// A button opens the releases page instead of a missing file: a release can be published without them.
export function releaseDownloads(release, releases) {
  const link = (name) =>
    release.assets?.some((asset) => asset?.name === name) ? `${releases}/latest/download/${name}` : releases;
  return { windows: link(WINDOWS_ASSET), mac: link(MAC_ASSET) };
}
