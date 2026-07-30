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
$envPath = Join-Path $appDirectory ".env.local"

Write-Host ""
Write-Host "ScoutOS private database setup" -ForegroundColor Cyan
Write-Host "Nothing entered here is printed or sent to chat."
Write-Host ""

$templateSecure = Read-Host "Paste the General connection string from CockroachDB" -AsSecureString
$passwordSecure = Read-Host "Paste the saved scoutos_app password" -AsSecureString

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
if ($connectionString -match "<[^>]+>") {
    throw "The connection string still contains a placeholder. No file was written."
}

$contents = @(
    "PERSISTENCE_DRIVER=cockroach"
    "DATABASE_URL=$connectionString"
) -join [Environment]::NewLine

[IO.File]::WriteAllText(
    $envPath,
    $contents + [Environment]::NewLine,
    [Text.UTF8Encoding]::new($false)
)

Write-Host ""
Write-Host "Private configuration saved to app\.env.local." -ForegroundColor Green
Write-Host "That file is ignored by Git. Do not upload or share it."
