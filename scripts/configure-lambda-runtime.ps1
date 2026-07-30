$ErrorActionPreference = "Stop"

function ConvertFrom-PrivateInput {
    param(
        [Parameter(Mandatory = $true)]
        [Security.SecureString]$Value
    )

    $pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try {
        return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer)
    }
    finally {
        [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)
    }
}

$appDirectory = Resolve-Path (Join-Path $PSScriptRoot "..\app")
$envPath = Join-Path $appDirectory ".env.lambda.local"
$caPath = Join-Path $env:APPDATA "postgresql\root.crt"

Write-Host ""
Write-Host "ScoutOS private Lambda runtime setup" -ForegroundColor Cyan
Write-Host "Nothing entered here is printed or sent to chat."
Write-Host ""

if (-not (Test-Path -LiteralPath $caPath -PathType Leaf)) {
    throw "CockroachDB CA certificate was not found at the expected private path."
}

$templateSecure = Read-Host "Paste the copied scoutos_runtime connection string" -AsSecureString
$passwordSecure = Read-Host "Paste the saved scoutos_runtime password" -AsSecureString

$template = ConvertFrom-PrivateInput -Value $templateSecure
$password = ConvertFrom-PrivateInput -Value $passwordSecure
$encodedPassword = [Uri]::EscapeDataString($password)

$placeholders = @(
    "<ENTER-SQL-USER-PASSWORD>",
    "<PASSWORD>",
    "<password>"
)

$connectionString = $template
foreach ($placeholder in $placeholders) {
    $connectionString = $connectionString.Replace($placeholder, $encodedPassword)
}

if ($connectionString -notmatch "^postgres(ql)?://") {
    throw "The value does not look like a PostgreSQL connection string."
}
if ($connectionString -notmatch "^postgres(ql)?://scoutos_runtime:") {
    throw "The connection string is not for scoutos_runtime. No file was written."
}
if ($connectionString -match "<[^>]+>") {
    throw "The connection string still contains a placeholder. No file was written."
}

$connectionParts = $connectionString -split "\?", 2
$baseConnection = $connectionParts[0]
$safeQueryParts = @()
if ($connectionParts.Count -eq 2) {
    $safeQueryParts = $connectionParts[1] -split "&" | Where-Object {
        $_ -notmatch "^(?i:sslmode|sslrootcert|sslcert|sslkey)="
    }
}
$connectionString = if ($safeQueryParts.Count -gt 0) {
    $baseConnection + "?" + ($safeQueryParts -join "&")
}
else {
    $baseConnection
}

$caBase64 = [Convert]::ToBase64String(
    [IO.File]::ReadAllBytes($caPath)
)
$contents = @(
    "PERSISTENCE_DRIVER=cockroach"
    "EMBEDDING_DRIVER=deterministic"
    "DATABASE_URL=$connectionString"
    "COCKROACH_CA_CERT_BASE64=$caBase64"
) -join [Environment]::NewLine

[IO.File]::WriteAllText(
    $envPath,
    $contents + [Environment]::NewLine,
    [Text.UTF8Encoding]::new($false)
)

Remove-Variable password, encodedPassword, connectionString, contents

Write-Host ""
Write-Host "Private Lambda configuration saved to app\.env.lambda.local." -ForegroundColor Green
Write-Host "That file is ignored by Git. Do not upload, display, or share it."
