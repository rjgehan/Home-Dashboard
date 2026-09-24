# Runs the dashboard on this machine against the real Home Assistant, using the settings in .env.
#
#   .\run-local.ps1
#
# Then open http://localhost:8080 (or http://<this-pc's-ip>:8080 from the tablet).
# The .env values are set for this process only; nothing is written to your user environment.

$ErrorActionPreference = "Stop"
$envFile = Join-Path $PSScriptRoot ".env"

if (-not (Test-Path $envFile)) {
    Write-Error "No .env found. Copy .env.example to .env and fill it in."
}

foreach ($line in Get-Content $envFile) {
    $trimmed = $line.Trim()
    if ($trimmed -eq "" -or $trimmed.StartsWith("#")) {
        continue
    }
    $name, $value = $trimmed -split "=", 2
    [Environment]::SetEnvironmentVariable($name.Trim(), $value.Trim().Trim('"'), "Process")
}

$missing = @("HOME_ASSISTANT_BASE_URL", "HOME_ASSISTANT_TOKEN", "DASHBOARD_LATITUDE", "DASHBOARD_LONGITUDE") |
    Where-Object { -not [Environment]::GetEnvironmentVariable($_, "Process") }
if ($missing) {
    Write-Warning ("Still blank in .env: " + ($missing -join ", ") + ". Those parts of the dashboard will show as unavailable.")
}

# Pick up tools installed since this terminal opened (ffmpeg for the cameras, the JDK).
$env:Path = [Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [Environment]::GetEnvironmentVariable("Path", "User")
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) {
    Write-Warning "ffmpeg not found - camera tiles will show Offline. Install it with: winget install Gyan.FFmpeg"
}

# Use the installed Temurin JDK 21 if JAVA_HOME isn't already set.
if (-not $env:JAVA_HOME) {
    $jdk = Get-ChildItem "C:\Program Files\Eclipse Adoptium" -Directory -ErrorAction SilentlyContinue |
        Where-Object Name -like "jdk-21*" | Select-Object -First 1
    if ($jdk) {
        $env:JAVA_HOME = $jdk.FullName
        $env:Path = "$($jdk.FullName)\bin;$env:Path"
    }
}

& (Join-Path $PSScriptRoot "mvnw.cmd") spring-boot:run
