[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$DistRoot = Join-Path $ProjectRoot "app\dist"
$BuildRoot = Join-Path $ProjectRoot "release\builds"
$ArchivePath = Join-Path $BuildRoot "bounded-memory-core-lambda.zip"

if (-not (Test-Path -LiteralPath (Join-Path $DistRoot "index.mjs"))) {
    throw "Run npm run build:lambda before packaging."
}

New-Item -ItemType Directory -Path $BuildRoot -Force | Out-Null
if (Test-Path -LiteralPath $ArchivePath) {
    Remove-Item -LiteralPath $ArchivePath -Force
}

Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [IO.Compression.ZipFile]::Open(
    $ArchivePath,
    [IO.Compression.ZipArchiveMode]::Create
)
try {
    foreach ($file in Get-ChildItem -LiteralPath $DistRoot -File -Recurse) {
        $entryName = $file.FullName.Substring(
            $DistRoot.Length
        ).TrimStart("\", "/").Replace("\", "/")
        [IO.Compression.ZipFileExtensions]::CreateEntryFromFile(
            $archive,
            $file.FullName,
            $entryName,
            [IO.Compression.CompressionLevel]::Optimal
        ) | Out-Null
    }
}
finally {
    $archive.Dispose()
}

$archiveFile = Get-Item -LiteralPath $ArchivePath
Write-Output "Lambda archive: $($archiveFile.FullName)"
Write-Output "Archive bytes: $($archiveFile.Length)"
