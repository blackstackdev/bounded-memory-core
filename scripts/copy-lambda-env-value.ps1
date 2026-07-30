param(
    [Parameter(Mandatory = $true)]
    [ValidateSet("DATABASE_URL", "COCKROACH_CA_CERT_BASE64")]
    [string]$Name
)

$ErrorActionPreference = "Stop"
$envPath = Resolve-Path (Join-Path $PSScriptRoot "..\app\.env.lambda.local")
$prefix = "$Name="
$line = Get-Content -LiteralPath $envPath |
    Where-Object { $_.StartsWith($prefix) } |
    Select-Object -First 1

if (-not $line) {
    throw "$Name was not found in the private Lambda configuration."
}

$value = $line.Substring($prefix.Length)
Set-Clipboard -Value $value
Remove-Variable value, line

Write-Host "$Name copied to the clipboard without displaying it." -ForegroundColor Green
