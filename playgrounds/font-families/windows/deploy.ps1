param(
    [Parameter(Mandatory)][ValidateSet('status', 'apply', 'restore')] [string] $Action,
    [ValidatePattern('^[a-z0-9][a-z0-9-]*$')] [string] $Family = 'ibm-plex-sans'
)
$ErrorActionPreference = 'Stop'
$key = 'HKLM:\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Fonts'
$folder = Join-Path $env:WINDIR Fonts
$source = Join-Path $env:LOCALAPPDATA "TypeLab\$Family"
$faces = [ordered]@{
    'Segoe UI Light' = 'segoeuil'
    'Segoe UI Semilight' = 'segoeuisl'
    'Segoe UI' = 'segoeui'
    'Segoe UI Semibold' = 'seguisb'
    'Segoe UI Bold' = 'segoeuib'
    'Segoe UI Black' = 'seguibl'
    'Segoe UI Variable' = 'SegUIVar'
}
$before = @{}
$after = @{}
if ($Action -eq 'apply') {
    $checksums = Get-Content -Raw -LiteralPath (Join-Path $source 'checksums.json') | ConvertFrom-Json
}
foreach ($face in $faces.Keys) {
    $name = "$face (TrueType)"
    $file = $faces[$face] + '.ttf'
    $current = Get-ItemPropertyValue -Path $key -Name $name
    Write-Output "$face : $current"
    if ($Action -eq 'status') { continue }
    if (!(Test-Path -LiteralPath (Join-Path $folder $file))) { throw "Missing original: $file" }
    $before[$name] = $current
    if ($Action -eq 'restore') {
        if ($current -ne $file -and $current -notmatch "^TypeLab-[0-9A-F]{64}-$([regex]::Escape($file))$") {
            throw "Unexpected mapping: $current"
        }
        $after[$name] = $file
    } else {
        if ($current -ne $file) { throw "Restore the original mapping first: $current" }
        if ($file -eq 'SegUIVar.ttf' -and !$checksums.$file) { continue }
        $inputFile = Join-Path $source $file
        $hash = (Get-FileHash -LiteralPath $inputFile).Hash
        if ($hash -ne $checksums.$file) { throw "Rebuild required: $file" }
        $after[$name] = "TypeLab-$hash-$file"
        $dest = Join-Path $folder $after[$name]
        if (!(Test-Path -LiteralPath $dest)) { [IO.File]::Copy($inputFile, $dest) }
        if ((Get-FileHash -LiteralPath $dest).Hash -ne $hash) { throw "Copy failed: $file" }
    }
}
if ($Action -eq 'status') { return }
$changed = @()
try {
    foreach ($name in $after.Keys) {
        if ($before[$name] -eq $after[$name]) { continue }
        Set-ItemProperty -Path $key -Name $name -Value $after[$name]
        $changed += $name
    }
} catch {
    foreach ($name in $changed) {
        Set-ItemProperty -Path $key -Name $name -Value $before[$name] -ErrorAction Continue
    }
    throw
}
Write-Output 'Restart Windows to reload fonts.'
