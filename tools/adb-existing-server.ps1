[CmdletBinding()]
param(
    [string[]] $AdbArguments,

    [string] $Serial,
    [string] $AdbPath,
    [int[]] $ServerPorts = @(5037)
)

$ErrorActionPreference = 'Stop'

if ($ServerPorts.Count -ne 1 -or $ServerPorts[0] -ne 5037) {
    throw 'Use the shared ADB server on 5037. See docs/ADB-TROUBLESHOOTING.md.'
}

function Resolve-AdbPath {
    param([string] $ExplicitPath)
    if (-not [string]::IsNullOrWhiteSpace($ExplicitPath)) {
        if (Test-Path -LiteralPath $ExplicitPath -PathType Leaf) { return (Resolve-Path -LiteralPath $ExplicitPath).Path }
        throw "ADB executable not found at -AdbPath: $ExplicitPath"
    }

    $candidates = @()
    foreach ($sdkRoot in @($env:ANDROID_HOME, $env:ANDROID_SDK_ROOT)) {
        if (-not [string]::IsNullOrWhiteSpace($sdkRoot)) {
            $candidates += Join-Path $sdkRoot 'platform-tools\adb.exe'
        }
    }
    if (-not [string]::IsNullOrWhiteSpace($env:LOCALAPPDATA)) {
        $candidates += Join-Path $env:LOCALAPPDATA 'Android\Sdk\platform-tools\adb.exe'
    }
    foreach ($candidate in $candidates) {
        if (Test-Path -LiteralPath $candidate -PathType Leaf) { return (Resolve-Path -LiteralPath $candidate).Path }
    }
    $command = Get-Command adb.exe -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }
    throw 'ADB executable not found. Set ANDROID_HOME/ANDROID_SDK_ROOT or pass -AdbPath.'
}

function Test-ExistingTcpListener {
    param([int] $Port)
    $client = New-Object System.Net.Sockets.TcpClient
    try {
        $connect = $client.BeginConnect('127.0.0.1', $Port, $null, $null)
        if (-not $connect.AsyncWaitHandle.WaitOne(400)) { return $false }
        $client.EndConnect($connect)
        return $client.Connected
    } catch {
        return $false
    } finally {
        $client.Close()
    }
}

function Get-DeviceRows {
    param([string[]] $Lines)
    $rows = @()
    foreach ($line in $Lines) {
        if ($line -match '^\s*(\S+)\s+(device|unauthorized|offline)\b') {
            $rows += [pscustomobject]@{ Serial = $Matches[1]; State = $Matches[2]; Line = $line }
        }
    }
    return $rows
}

$adbExe = Resolve-AdbPath -ExplicitPath $AdbPath
if (-not $AdbArguments -or $AdbArguments.Count -eq 0) { $AdbArguments = @('devices', '-l') }

$verb = ([string]$AdbArguments[0]).ToLowerInvariant()
if ($verb -in @('start-server', 'kill-server')) {
    throw 'This wrapper never starts or stops ADB servers. Use the already-running server or handle service lifecycle separately.'
}

$selectedPort = $null
$selectedRows = @()
$diagnostics = @()
foreach ($port in $ServerPorts) {
    if (-not (Test-ExistingTcpListener -Port $port)) {
        $diagnostics += "${port}: unreachable from this shell. Check Windows host access first (docs/ADB-TROUBLESHOOTING.md)"
        continue
    }

    $probe = @(& $adbExe -H 127.0.0.1 -P $port devices -l 2>&1)
    $probeExitCode = $LASTEXITCODE
    $rows = Get-DeviceRows -Lines $probe
    $diagnostics += "${port}: listener; $(@($rows | ForEach-Object { $_.Serial + ':' + $_.State }) -join ', ')"
    if ($probeExitCode -ne 0) { continue }
    if ($verb -eq 'devices' -and !$Serial -and $AdbArguments.Count -eq 2 -and $AdbArguments[1] -eq '-l') {
        Write-Host "[guanji-adb] using existing server 127.0.0.1:$port"
        $probe
        exit 0
    }

    if (-not [string]::IsNullOrWhiteSpace($Serial)) {
        $target = @($rows | Where-Object { $_.Serial -eq $Serial -and $_.State -eq 'device' }) | Select-Object -First 1
        if ($target) { $selectedPort = $port; $selectedRows = $rows; break }
    } else {
        $online = @($rows | Where-Object { $_.State -eq 'device' })
        if ($online.Count -gt 0) { $selectedPort = $port; $selectedRows = $rows; break }
    }
}

if ($null -eq $selectedPort) {
    $detail = $diagnostics -join '; '
    if (-not [string]::IsNullOrWhiteSpace($Serial)) {
        throw "No existing ADB server listed authorized device '$Serial'. Probed: $detail. No server was started or stopped."
    }
    throw "No existing ADB server listed an authorized device. Probed: $detail. No server was started or stopped."
}

$deviceVerb = $verb -eq 'devices'
if (-not $deviceVerb -and [string]::IsNullOrWhiteSpace($Serial)) {
    $onlineRows = @($selectedRows | Where-Object { $_.State -eq 'device' })
    if ($onlineRows.Count -gt 1) {
        throw "Multiple devices are attached to 127.0.0.1:$selectedPort. Pass -Serial explicitly; no device command was run."
    }
    if ($onlineRows.Count -eq 1) { $Serial = $onlineRows[0].Serial }
}

Write-Host "[guanji-adb] using existing server 127.0.0.1:$selectedPort"
$invokeArgs = @('-H', '127.0.0.1', '-P', [string]$selectedPort)
if (-not $deviceVerb -and -not [string]::IsNullOrWhiteSpace($Serial)) { $invokeArgs += @('-s', $Serial) }
$invokeArgs += $AdbArguments
& $adbExe @invokeArgs
exit $LASTEXITCODE
