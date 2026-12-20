# Installs the latest Keeper Forge release: irm https://contestkeeper.com/install.ps1 | iex
# Files that PowerShell downloads have no Mark of the Web, so SmartScreen does not stop the installer, which is
# not code-signed yet. The block keeps its settings out of the caller's session.
& {
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue' # the progress bar makes downloads many times slower in Windows PowerShell
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12

  $base = 'https://github.com/contest-keeper/ck-forge/releases/latest/download'
  $exe = 'keeper-forge-setup-x64.exe'
  $dir = Join-Path ([IO.Path]::GetTempPath()) "keeper-forge-$([guid]::NewGuid())"
  New-Item -ItemType Directory -Path $dir | Out-Null
  try {
    Write-Host 'Downloading Keeper Forge...'
    Invoke-WebRequest "$base/$exe" -OutFile "$dir\$exe" -UseBasicParsing
    Invoke-WebRequest "$base/SHA256SUMS.txt" -OutFile "$dir\SHA256SUMS.txt" -UseBasicParsing
    $want = Get-Content "$dir\SHA256SUMS.txt" | ForEach-Object { $f = -split $_; if ($f[1] -eq $exe) { $f[0] } }
    $got = (Get-FileHash "$dir\$exe" -Algorithm SHA256).Hash
    if (-not $want -or $want -ne $got) { throw 'The download does not match the release checksum. Nothing was installed.' }
    Write-Host 'Starting the installer...'
    Start-Process -FilePath "$dir\$exe" -Wait
  } finally {
    Remove-Item -LiteralPath $dir -Recurse -Force -ErrorAction SilentlyContinue
  }
}
