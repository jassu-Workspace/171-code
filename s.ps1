#Requires -Version 5.1
<#
.SYNOPSIS
    VeilSight (SIH PS-26171) - Launcher & Watchdog
.DESCRIPTION
    Frees the server/demo ports, validates server/.env (Cloudflare Clef or OpenAI-compatible planner),
    fetches and SHA-256-verifies the on-device models, builds the Chrome/Firefox MV3 extension
    (extension/dist/<browser>), verifies the shipped model and ONNX Runtime files, starts the FastAPI
    planner (uvicorn) with a live /healthz probe, serves the demo sites, and opens the browser's
    extension page. Optional test, evidence and audit modes.
.PARAMETER Benchmark
    Runs the server tests and the extension tests (Vitest + Playwright e2e) after launch.
.PARAMETER ServerTests
    Runs the server test suite (uv run pytest) after launch.
.PARAMETER ExtensionTests
    Runs the extension test suites (Vitest unit + browser, Playwright e2e) after launch.
.PARAMETER AuditModels
    Re-verifies every on-device model file against its pinned SHA-256 (scripts/fetch-models.mjs).
.PARAMETER Hygiene
    Checks that no secrets or build artifacts are tracked by git.
.PARAMETER FetchModels
    Downloads missing on-device models into extension/public/models (SHA-256 verified).
.PARAMETER VisionCheck
    Sends one redacted fixture step to the configured planner (server/app/smoke.py) and prints the action.
.PARAMETER Browser
    Target extension bundle: 'chrome' or 'firefox' (both Manifest V3). Default: 'chrome'.
.PARAMETER SkipBuild
    Skips the extension build if extension/dist/<browser>/manifest.json already exists.
.PARAMETER Clean
    Deletes extension/dist before building.
.PARAMETER Dev
    Starts the server with uvicorn --reload (auto-restart on code changes).
.PARAMETER Port
    Server port. Default: 8080.
.PARAMETER DemoPort
    Demo sites port. Default: 5173.
.PARAMETER NoDemo
    Does not start the demo sites server.
.PARAMETER NoChrome
    Does not open the browser's extension page.
.PARAMETER NoWatchdog
    Stops everything and exits after startup / checks instead of staying in the foreground.
.PARAMETER TestAll
    Full gate: extension Vitest, server pytest, eval pytest, extension typecheck + lint,
    server mypy + ruff. Exits 1 if any step fails.
.PARAMETER EvidenceAll
    Full evidence chain: generate eval pages, run the extension on them (Playwright), score, report.
    Writes eval/out/*.json and eval/out/report.md (copied to docs/eval-report.md). Exits on first failure.
.PARAMETER Build
    Builds the chrome + firefox bundles and verifies both manifests. Exits on error.
.PARAMETER DevStack
    Starts the server with --reload plus the demo sites. Stays running until Ctrl+C.
.PARAMETER Help
    Shows this help.
#>

param(
    [switch]$Benchmark,
    [switch]$ServerTests,
    [switch]$ExtensionTests,
    [switch]$AuditModels,
    [switch]$Hygiene,
    [switch]$FetchModels,
    [switch]$VisionCheck,
    [ValidateSet("chrome", "firefox")][string]$Browser = "chrome",
    [switch]$SkipBuild,
    [switch]$Clean,
    [switch]$Dev,
    [int]$Port = 8080,
    [int]$DemoPort = 5173,
    [switch]$NoDemo,
    [switch]$NoChrome,
    [switch]$NoWatchdog,
    [switch]$TestAll,
    [switch]$EvidenceAll,
    [switch]$Build,
    [switch]$DevStack,
    [switch]$Help
)

$ErrorActionPreference = "Stop"

# ---------------------------------------------------------------------------
# Paths (spaces-safe; works if this file is copied into extension/)
# ---------------------------------------------------------------------------
$script:repoRoot = $PSScriptRoot
if ((Split-Path -Path $script:repoRoot -Leaf) -eq "extension") {
    $script:repoRoot = Split-Path -Path $script:repoRoot -Parent
}
$script:serverDir = Join-Path $script:repoRoot "server"
$script:extDir = Join-Path $script:repoRoot "extension"
$script:evalDir = Join-Path $script:repoRoot "eval"
$script:demoDir = Join-Path $script:repoRoot "demo-sites"
$script:scriptsDir = Join-Path $script:repoRoot "scripts"
$script:modelsDir = Join-Path $script:extDir "public\models"

$serverDir = $script:serverDir
$extDir = $script:extDir
$extOutput = Join-Path $extDir "dist\$Browser"
$envPath = Join-Path $serverDir ".env"
$serverProcess = $null
$demoProcess = $null

if ($Help) {
    Write-Host ''
    Write-Host '============================================================' -ForegroundColor Cyan
    Write-Host '  VEILSIGHT - LAUNCHER CHEAT-SHEET' -ForegroundColor Cyan
    Write-Host '  SIH PS-26171 | On-Device Visual Perception for Browser Agents' -ForegroundColor DarkCyan
    Write-Host '============================================================' -ForegroundColor Cyan
    Write-Host ''
    Write-Host '  USAGE:' -ForegroundColor Yellow
    Write-Host '    .\s.ps1 [FLAGS]' -ForegroundColor White
    Write-Host ''
    Write-Host '  CORE LAUNCH FLAGS:' -ForegroundColor Yellow
    Write-Host '    -Dev            : Server with uvicorn --reload' -ForegroundColor White
    Write-Host '    -Port [number]  : Server port (default: 8080)' -ForegroundColor White
    Write-Host '    -DemoPort [n]   : Demo sites port (default: 5173)' -ForegroundColor White
    Write-Host '    -NoDemo         : Do not serve the demo sites' -ForegroundColor White
    Write-Host '    -Browser [c|f]  : "chrome" or "firefox" bundle, both MV3 (default: chrome)' -ForegroundColor White
    Write-Host '    -SkipBuild      : Reuse extension/dist/<browser> if it exists' -ForegroundColor White
    Write-Host '    -Clean          : Delete extension/dist before building' -ForegroundColor White
    Write-Host '    -NoChrome       : Do not open the browser extension page' -ForegroundColor White
    Write-Host '    -NoWatchdog     : Stop everything and exit after checks (CI/automation)' -ForegroundColor White
    Write-Host ''
    Write-Host '  TEST & VERIFICATION FLAGS:' -ForegroundColor Yellow
    Write-Host '    -TestAll        : Vitest + pytest (server, eval) + typecheck + lint (exit 1 on failure)' -ForegroundColor White
    Write-Host '    -Benchmark      : After launch: server tests + extension tests (incl. Playwright e2e)' -ForegroundColor White
    Write-Host '    -ServerTests    : After launch: server pytest' -ForegroundColor White
    Write-Host '    -ExtensionTests : After launch: extension Vitest + Playwright e2e' -ForegroundColor White
    Write-Host '    -AuditModels    : Re-verify on-device model SHA-256 checksums' -ForegroundColor White
    Write-Host '    -Hygiene        : No secrets / build artifacts tracked by git' -ForegroundColor White
    Write-Host '    -VisionCheck    : One live planner call with a redacted fixture' -ForegroundColor White
    Write-Host '    -FetchModels    : Download on-device models (SHA-256 verified)' -ForegroundColor White
    Write-Host ''
    Write-Host '  EVIDENCE FLAGS:' -ForegroundColor Yellow
    Write-Host '    -EvidenceAll    : Eval pages -> Playwright run -> score -> report (eval/out, docs/eval-report.md)' -ForegroundColor White
    Write-Host '    -Build          : Build chrome + firefox bundles (+ manifest verify)' -ForegroundColor White
    Write-Host '    -DevStack       : Server --reload + demo sites until Ctrl+C' -ForegroundColor White
    Write-Host '    -Help           : This screen' -ForegroundColor White
    Write-Host ''
    Write-Host '  ARCHITECTURE OVERVIEW:' -ForegroundColor Yellow
    Write-Host '    Planner (server): VEILSIGHT_VLM_PROVIDER=clef  -> Cloudflare clef-flash, escalates to clef' -ForegroundColor DarkCyan
    Write-Host '                      VEILSIGHT_VLM_PROVIDER=openai -> vLLM Qwen3-VL-8B or Ollama qwen3-vl:4b' -ForegroundColor DarkCyan
    Write-Host '    On-device       : YuNet faces + PP-OCRv5 mobile det/rec + BERT-small PII NER (ONNX Runtime Web)' -ForegroundColor DarkCyan
    Write-Host ''
    Write-Host '  EXAMPLES:' -ForegroundColor Yellow
    Write-Host '    .\s.ps1                          # Build, start server + demo sites, open chrome://extensions' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -Dev                     # Server auto-reloads on code changes' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -DevStack                # Server --reload + demo sites only' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -Build                   # Build chrome + firefox bundles' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -TestAll                 # All unit/browser tests + typecheck + lint' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -EvidenceAll             # Full eval -> eval/out/report.md' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -Benchmark               # Launch + server and extension test suites' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -AuditModels             # Model checksum audit' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -Hygiene                 # Git secret/artifact check' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -VisionCheck             # Live planner call' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -Browser firefox         # Use the Firefox bundle' -ForegroundColor DarkGray
    Write-Host '    .\s.ps1 -SkipBuild               # Restart without rebuilding' -ForegroundColor DarkGray
    Write-Host ''
    exit 0
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
function Clear-Port ([int]$targetPort) {
    try {
        $connections = Get-NetTCPConnection -LocalPort $targetPort -State Listen -ErrorAction SilentlyContinue
        if ($connections) {
            Write-Host "[WARN] Ghost listener detected on port $targetPort! Terminating..." -ForegroundColor Yellow
            $killedPids = @{}
            foreach ($conn in $connections) {
                $procId = $conn.OwningProcess
                if ($procId -gt 0 -and -not $killedPids.ContainsKey($procId)) {
                    $killedPids[$procId] = $true
                    try {
                        taskkill /F /T /PID $procId 2>$null | Out-Null
                    } catch {
                        # Process already gone.
                    }
                }
            }
            Start-Sleep -Milliseconds 900
            $stillThere = Get-NetTCPConnection -LocalPort $targetPort -State Listen -ErrorAction SilentlyContinue
            if ($stillThere) {
                Write-Host "[CRITICAL] Ghost listener survived on port $targetPort. Administrator elevation may be required." -ForegroundColor Red
            } else {
                Write-Host "[OK] Port $targetPort freed." -ForegroundColor Green
            }
        } else {
            Write-Host "[OK] Port $targetPort is clear." -ForegroundColor Green
        }
    } catch {
        Write-Host "[INFO] Port $targetPort check completed." -ForegroundColor DarkGray
    }
}

function Stop-Tree ($proc) {
    if ($proc -and -not $proc.HasExited) {
        try { taskkill /F /T /PID $proc.Id 2>$null | Out-Null } catch {}
    }
}

function Assert-Tool ([string]$name, [string]$hint) {
    if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
        Write-Host "[FAIL] '$name' not found. $hint" -ForegroundColor Red
        exit 1
    }
}

function Ensure-ExtensionDeps {
    if (-not (Test-Path (Join-Path $extDir "node_modules"))) {
        Write-Host "[INFO] Installing extension dependencies (npm install)..." -ForegroundColor Yellow
        Push-Location $extDir
        try {
            npm install
            if ($LASTEXITCODE -ne 0) { Write-Host "[FAIL] npm install failed in extension/." -ForegroundColor Red; exit 1 }
        } finally { Pop-Location }
    }
}

function Ensure-PythonDeps ([string]$dir, [string]$label) {
    if (-not (Test-Path (Join-Path $dir ".venv"))) {
        Write-Host "[INFO] Installing $label dependencies (uv sync)..." -ForegroundColor Yellow
        Push-Location $dir
        try {
            uv sync
            if ($LASTEXITCODE -ne 0) { Write-Host "[FAIL] uv sync failed in $label/." -ForegroundColor Red; exit 1 }
        } finally { Pop-Location }
    }
}

function Ensure-Models {
    $manifest = Join-Path $script:modelsDir "manifest.json"
    if ($FetchModels -or -not (Test-Path $manifest)) {
        Write-Host "[INFO] Fetching on-device models (SHA-256 verified)..." -ForegroundColor Yellow
        Push-Location $script:repoRoot
        try {
            node (Join-Path $script:scriptsDir "fetch-models.mjs")
            if ($LASTEXITCODE -ne 0) { Write-Host "[FAIL] Model download/verification failed." -ForegroundColor Red; exit 1 }
        } finally { Pop-Location }
    }
}

function Start-Server ([bool]$reload) {
    $uvArgs = @("run", "uvicorn", "--factory", "app.main:create_default_app", "--host", "127.0.0.1", "--port", "$Port")
    if ($reload) { $uvArgs += "--reload" }
    Write-Host "[INFO] Starting planner server on port $Port (uv $($uvArgs -join ' '))..." -ForegroundColor Yellow
    return Start-Process -FilePath "uv" -ArgumentList $uvArgs -WorkingDirectory $serverDir -PassThru -NoNewWindow
}

function Wait-Healthy {
    Write-Host "[INFO] Probing http://127.0.0.1:$Port/healthz ..." -ForegroundColor Yellow
    for ($i = 0; $i -lt 25; $i++) {
        Start-Sleep -Milliseconds 800
        try {
            $resp = Invoke-RestMethod -Uri "http://127.0.0.1:$Port/healthz" -Method Get -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($resp -and $resp.status -eq "ok") { return $true }
        } catch {
            # Still starting.
        }
    }
    return $false
}

function Start-Demo {
    if ($NoDemo) { return $null }
    if (-not (Test-Path (Join-Path $script:demoDir "assets\people.jpg"))) {
        Push-Location $script:repoRoot
        try { node (Join-Path $script:scriptsDir "prepare-demo.mjs") | Out-Null } catch {} finally { Pop-Location }
    }
    Clear-Port $DemoPort
    Write-Host "[INFO] Serving demo sites on http://localhost:$DemoPort ..." -ForegroundColor Yellow
    return Start-Process -FilePath "python" -ArgumentList @("-m", "http.server", "$DemoPort", "--bind", "127.0.0.1", "-d", $script:demoDir) -PassThru -WindowStyle Hidden
}

# Reads server/.env. Returns a hashtable of key -> value. Values are never printed by this script.
function Read-EnvFile ([string]$path) {
    $values = @{}
    foreach ($line in (Get-Content $path)) {
        $trimmed = $line.Trim()
        if ($trimmed -eq '' -or $trimmed.StartsWith('#')) { continue }
        if ($trimmed -match '^([^=]+)=(.*)$') {
            $values[$matches[1].Trim()] = $matches[2].Trim()
        }
    }
    return $values
}

# ---------------------------------------------------------------------------
# Standalone modes
# ---------------------------------------------------------------------------
function Invoke-TestAll {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  TEST-ALL: Full Verification Gate" -ForegroundColor Cyan
    Write-Host "  extension vitest + server pytest + eval pytest + typecheck + lint" -ForegroundColor DarkCyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Assert-Tool "npm" "Install Node.js 24+ from https://nodejs.org/"
    Assert-Tool "uv" "Install uv from https://docs.astral.sh/uv/"
    Ensure-ExtensionDeps
    Ensure-PythonDeps $serverDir "server"
    Ensure-PythonDeps $script:evalDir "eval"
    Ensure-Models

    $steps = @(
        @{ Name = "Extension vitest (npm test)"; Dir = $extDir; Cmd = { npm test } },
        @{ Name = "Server pytest (uv run pytest)"; Dir = $serverDir; Cmd = { uv run pytest -q } },
        @{ Name = "Eval pytest (uv run pytest)"; Dir = $script:evalDir; Cmd = { uv run pytest -q } },
        @{ Name = "Extension typecheck + lint"; Dir = $extDir; Cmd = { npm run typecheck; if ($LASTEXITCODE -eq 0) { npm run lint } } },
        @{ Name = "Server mypy --strict + ruff"; Dir = $serverDir; Cmd = { uv run mypy --strict app; if ($LASTEXITCODE -eq 0) { uv run ruff check . } } }
    )
    $failures = @()
    $index = 0
    foreach ($s in $steps) {
        $index++
        Write-Host ""
        Write-Host "  [$index/$($steps.Count)] $($s.Name)" -ForegroundColor Yellow
        Push-Location $s.Dir
        try {
            & $s.Cmd
            if ($LASTEXITCODE -ne 0) {
                Write-Host "  [FAIL] $($s.Name) (exit $LASTEXITCODE)" -ForegroundColor Red
                $failures += $s.Name
            } else {
                Write-Host "  [OK] $($s.Name) passed." -ForegroundColor Green
            }
        } finally {
            Pop-Location
        }
    }
    Write-Host ""
    if ($failures.Count -gt 0) {
        Write-Host "  [FAIL] TEST-ALL incomplete. Failed: $($failures -join ', ')" -ForegroundColor Red
        exit 1
    }
    Write-Host "  [OK] TEST-ALL PASSED ($($steps.Count)/$($steps.Count) steps)." -ForegroundColor Green
    exit 0
}

function Invoke-EvidenceAll {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  EVIDENCE-ALL: Measured Proof Chain" -ForegroundColor Cyan
    Write-Host "  generate pages -> extension run (Playwright) -> score -> report" -ForegroundColor DarkCyan
    Write-Host "  Output: eval/out/*.json, eval/out/report.md, docs/eval-report.md" -ForegroundColor DarkCyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Assert-Tool "npm" "Install Node.js 24+ from https://nodejs.org/"
    Assert-Tool "uv" "Install uv from https://docs.astral.sh/uv/"
    Ensure-ExtensionDeps
    Ensure-PythonDeps $script:evalDir "eval"
    Ensure-Models
    Push-Location $script:repoRoot
    try { node (Join-Path $script:scriptsDir "prepare-demo.mjs") } finally { Pop-Location }

    $outDir = Join-Path $script:evalDir "out"
    $steps = @(
        @{ Name = "Generate eval pages (60, seed 7)"; Dir = $script:evalDir; Cmd = { uv run python generate.py --n 60 --seed 7 }; Expect = (Join-Path $script:demoDir "eval\index.json") },
        @{ Name = "Run extension on eval pages (Playwright)"; Dir = $extDir; Cmd = { $env:EVAL = "1"; try { npx playwright test e2e/eval.spec.ts --project dpr-1 } finally { Remove-Item Env:EVAL -ErrorAction SilentlyContinue } }; Expect = (Join-Path $outDir "runs.json") },
        @{ Name = "Score runs"; Dir = $script:evalDir; Cmd = { uv run python score.py }; Expect = (Join-Path $outDir "scores.json") },
        @{ Name = "Write report"; Dir = $script:evalDir; Cmd = { uv run python report.py }; Expect = (Join-Path $outDir "report.md") }
    )
    $index = 0
    foreach ($s in $steps) {
        $index++
        Write-Host ""
        Write-Host "  [$index/$($steps.Count)] $($s.Name)" -ForegroundColor Yellow
        Push-Location $s.Dir
        try {
            & $s.Cmd
            if ($LASTEXITCODE -ne 0) {
                Write-Host "  [FAIL] $($s.Name) failed (exit $LASTEXITCODE). Stopping evidence chain." -ForegroundColor Red
                exit 1
            }
        } finally {
            Pop-Location
        }
        if (Test-Path $s.Expect) {
            Write-Host "  [OK] $($s.Name) complete -> $($s.Expect)" -ForegroundColor Green
        } else {
            Write-Host "  [FAIL] $($s.Name) finished but expected output missing: $($s.Expect)" -ForegroundColor Red
            exit 1
        }
    }
    Copy-Item (Join-Path $outDir "report.md") (Join-Path $script:repoRoot "docs\eval-report.md") -Force
    Write-Host ""
    Write-Host "  [OK] EVIDENCE-ALL COMPLETE ($($steps.Count)/$($steps.Count) steps). Report: docs\eval-report.md" -ForegroundColor Green
    exit 0
}

function Invoke-BuildAll {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  BUILD: Production Bundles (chrome + firefox)" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Assert-Tool "npm" "Install Node.js 24+ from https://nodejs.org/"
    Ensure-ExtensionDeps
    Ensure-Models
    if ($Clean) {
        $dist = Join-Path $extDir "dist"
        if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
        Write-Host "[OK] Cleaned extension/dist." -ForegroundColor Green
    }
    Push-Location $extDir
    try {
        npm run build
        if ($LASTEXITCODE -ne 0) { Write-Host "  [FAIL] Extension build failed (exit $LASTEXITCODE)." -ForegroundColor Red; exit 1 }
    } finally { Pop-Location }
    foreach ($label in @("chrome", "firefox")) {
        $m = Join-Path $extDir "dist\$label\manifest.json"
        if (Test-Path $m) {
            Write-Host "  [OK] $label bundle verified: $m" -ForegroundColor Green
        } else {
            Write-Host "  [FAIL] $label manifest missing after build: $m" -ForegroundColor Red
            exit 1
        }
    }
    Write-Host ""
    Write-Host "  [OK] BUILD COMPLETE (chrome + firefox)." -ForegroundColor Green
    exit 0
}

function Invoke-DevStack {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  DEV-STACK: server (uvicorn --reload) + demo sites" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan
    Assert-Tool "uv" "Install uv from https://docs.astral.sh/uv/"
    Assert-Tool "python" "Install Python 3.12+ (needed for the demo sites server)."
    if (-not (Test-Path $envPath)) {
        Write-Host "[FAIL] server/.env NOT FOUND. Copy server/.env.example to server/.env first." -ForegroundColor Red
        exit 1
    }
    Ensure-PythonDeps $serverDir "server"
    Clear-Port $Port
    $script:devServer = Start-Server $true
    $script:devDemo = Start-Demo
    if (Wait-Healthy) { Write-Host "[OK] Server dev ONLINE (PID $($script:devServer.Id)) on http://localhost:$Port" -ForegroundColor Green }
    else { Write-Host "[WARN] Server health check timed out (may still be starting)." -ForegroundColor Yellow }
    Write-Host ""
    Write-Host "  Server : http://localhost:$Port   Health: http://localhost:$Port/healthz" -ForegroundColor White
    if (-not $NoDemo) { Write-Host "  Demos  : http://localhost:$DemoPort/kyc/  /mail/  /profile/  /store/" -ForegroundColor White }
    Write-Host "  Rebuild the extension with: .\s.ps1 -Build" -ForegroundColor DarkGray
    Write-Host "  Press Ctrl+C to stop." -ForegroundColor Yellow
    if ($NoWatchdog) {
        Stop-Tree $script:devServer
        Stop-Tree $script:devDemo
        Clear-Port $Port
        if (-not $NoDemo) { Clear-Port $DemoPort }
        Write-Host "[OK] Dev stack stopped (ports released)." -ForegroundColor Green
        exit 0
    }
    try {
        while (-not $script:devServer.HasExited) { Start-Sleep -Seconds 1 }
        Write-Host "[WARN] Server process exited." -ForegroundColor Yellow
    } finally {
        Stop-Tree $script:devServer
        Stop-Tree $script:devDemo
        Clear-Port $Port
        if (-not $NoDemo) { Clear-Port $DemoPort }
        Write-Host "[OK] Dev stack stopped cleanly." -ForegroundColor Green
    }
    exit 0
}

if ($TestAll) { Invoke-TestAll }
if ($EvidenceAll) { Invoke-EvidenceAll }
if ($Build) { Invoke-BuildAll }
if ($DevStack) { Invoke-DevStack }

Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  VEILSIGHT: PRIVACY-PRESERVING ON-DEVICE VISION AGENT" -ForegroundColor Cyan
Write-Host "  SIH PS-26171 | On-Device Visual Perception" -ForegroundColor DarkCyan
Write-Host "  * Planner: Cloudflare Clef (clef-flash -> clef) or OpenAI-compatible VLM" -ForegroundColor DarkCyan
Write-Host "  * On-device: YuNet faces, PP-OCRv5 OCR, BERT-small PII NER, rule/checksum PII" -ForegroundColor DarkCyan
Write-Host "  * Leak gate: nothing leaves the device unless every PII value is tokenized" -ForegroundColor DarkCyan
Write-Host "============================================================" -ForegroundColor Cyan

Assert-Tool "node" "Install Node.js 24+ from https://nodejs.org/"
Assert-Tool "npm" "Install Node.js 24+ from https://nodejs.org/"
Assert-Tool "uv" "Install uv from https://docs.astral.sh/uv/"
if (-not $NoDemo) { Assert-Tool "python" "Install Python 3.12+ (needed for the demo sites server) or pass -NoDemo." }

# ---------------------------------------------------------------------------
# PHASE A: Ghost Killer
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  PHASE A: Ghost Killer (Port $Port Cleanup)" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan
Clear-Port $Port

# ---------------------------------------------------------------------------
# PHASE B: Environment & Security Validation (server/.env; values never printed)
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  PHASE B: Environment & Security Validation" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

if (-not (Test-Path $envPath)) {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Red
    Write-Host "  [FAIL] server/.env FILE NOT FOUND!" -ForegroundColor Red
    Write-Host "============================================================" -ForegroundColor Red
    Write-Host "  Copy server/.env.example to server/.env and set:" -ForegroundColor Red
    Write-Host "    VEILSIGHT_VLM_PROVIDER=clef + VEILSIGHT_CF_ACCOUNT_ID + VEILSIGHT_CF_API_TOKEN" -ForegroundColor Red
    Write-Host "    OR VEILSIGHT_VLM_PROVIDER=openai + VEILSIGHT_VLM_BASE_URL" -ForegroundColor Red
    Write-Host "    and VEILSIGHT_API_KEY, VEILSIGHT_ALLOWED_ORIGINS" -ForegroundColor Red
    Write-Host "============================================================" -ForegroundColor Red
    if (-not $NoWatchdog) { Read-Host "Press Enter to exit" }
    exit 1
}

# Real environment variables override server/.env (same rule as the server).
$envFile = Read-EnvFile $envPath
function Get-Setting ([string]$key) {
    $fromEnv = [Environment]::GetEnvironmentVariable($key)
    if ($fromEnv) { return $fromEnv }
    if ($envFile.ContainsKey($key)) { return $envFile[$key] }
    return ""
}

$provider = Get-Setting "VEILSIGHT_VLM_PROVIDER"
if (-not $provider) { $provider = "openai" }
$problems = @()
if ($provider -eq "clef") {
    if (-not (Get-Setting "VEILSIGHT_CF_ACCOUNT_ID")) { $problems += "VEILSIGHT_CF_ACCOUNT_ID is empty" }
    if (-not (Get-Setting "VEILSIGHT_CF_API_TOKEN")) { $problems += "VEILSIGHT_CF_API_TOKEN is empty" }
} elseif ($provider -eq "openai") {
    if (-not (Get-Setting "VEILSIGHT_VLM_BASE_URL")) { $problems += "VEILSIGHT_VLM_BASE_URL is empty" }
} else {
    $problems += "VEILSIGHT_VLM_PROVIDER must be 'clef' or 'openai'"
}
if (-not (Get-Setting "VEILSIGHT_API_KEY")) { $problems += "VEILSIGHT_API_KEY is empty" }

if ($problems.Count -gt 0) {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Red
    Write-Host "  [FAIL] server/.env IS INCOMPLETE" -ForegroundColor Red
    Write-Host "============================================================" -ForegroundColor Red
    foreach ($p in $problems) { Write-Host "    - $p" -ForegroundColor Red }
    Write-Host "============================================================" -ForegroundColor Red
    if (-not $NoWatchdog) { Read-Host "Press Enter to exit" }
    exit 1
}

if ($provider -eq "clef") {
    $clefModel = Get-Setting "VEILSIGHT_CLEF_MODEL"; if (-not $clefModel) { $clefModel = "clef-flash" }
    $escalate = Get-Setting "VEILSIGHT_CLEF_ESCALATE_MODEL"; if (-not $escalate) { $escalate = "clef" }
    Write-Host "[OK] Planner: Cloudflare Clef ACTIVE (@cf/cloudflare/$clefModel, escalates to @cf/cloudflare/$escalate)." -ForegroundColor Green
    Write-Host "     Account ID and API token present (values not shown)." -ForegroundColor DarkCyan
} else {
    $vlmModel = Get-Setting "VEILSIGHT_VLM_MODEL"; if (-not $vlmModel) { $vlmModel = "Qwen/Qwen3-VL-8B-Instruct-FP8" }
    Write-Host "[OK] Planner: OpenAI-compatible VLM ACTIVE ($vlmModel)." -ForegroundColor Green
}
Write-Host "[OK] Security Gate: bearer API key configured (value not shown)." -ForegroundColor Green

$origins = Get-Setting "VEILSIGHT_ALLOWED_ORIGINS"
if (-not $origins -or $origins -match 'PASTE_EXTENSION_ID_HERE' -or $origins -notmatch '(chrome|moz)-extension://') {
    Write-Host "[WARN] VEILSIGHT_ALLOWED_ORIGINS has no real extension origin yet." -ForegroundColor Yellow
    Write-Host "       Load the extension, copy its ID from chrome://extensions, put" -ForegroundColor Yellow
    Write-Host "       [""chrome-extension://<ID>""] in server/.env, then restart. Until then the browser blocks requests." -ForegroundColor Yellow
} else {
    Write-Host "[OK] CORS: extension origin configured." -ForegroundColor Green
}

# ---------------------------------------------------------------------------
# PHASE C: Models, Extension Build & Asset Verification
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  PHASE C: Extension Build & ML Asset Verification" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

Ensure-Models

if ($Clean) {
    $dist = Join-Path $extDir "dist"
    if (Test-Path $dist) { Remove-Item $dist -Recurse -Force }
    Write-Host "[OK] Cleaned extension/dist." -ForegroundColor Green
}

$manifestFile = Join-Path $extOutput "manifest.json"
if ($SkipBuild -and (Test-Path $manifestFile)) {
    Write-Host "[SKIP] Using existing build at extension/dist/$Browser." -ForegroundColor Green
} else {
    Ensure-ExtensionDeps
    Write-Host "[INFO] Building extension (chrome + firefox)..." -ForegroundColor Yellow
    Push-Location $extDir
    try {
        npm run build
        if ($LASTEXITCODE -ne 0) { Write-Host "[FAIL] Extension build failed." -ForegroundColor Red; exit 1 }
    } finally { Pop-Location }
    Write-Host "[OK] Extension build complete (extension/dist/$Browser)." -ForegroundColor Green
}

# Files the build must ship (scripts/build.mjs MODEL_FILES + ORT_FILES + entry points).
$shippedAssets = @(
    "manifest.json",
    "panel.html",
    "content.js",
    "sw.js",
    "models\faces\face_detection_yunet_2023mar.onnx",
    "models\ocr-det\inference.onnx",
    "models\ocr-rec\inference.onnx",
    "models\ocr-rec\dict.json",
    "models\ner\model_int8.onnx",
    "models\ner\tokenizer.json",
    "models\ner\tokenizer_config.json",
    "models\ner\config.json",
    "ort\ort-wasm-simd-threaded.jsep.mjs",
    "ort\ort-wasm-simd-threaded.jsep.wasm"
)
$missing = @()
foreach ($asset in $shippedAssets) {
    if (-not (Test-Path (Join-Path $extOutput $asset))) { $missing += $asset }
}
if ($missing.Count -eq 0) {
    Write-Host "[OK] All $($shippedAssets.Count) shipped files verified (4 ONNX models, NER tokenizer/config, OCR dictionary, ORT WebGPU/WASM runtime, entry points)." -ForegroundColor Green
} else {
    Write-Host "[WARN] Missing from extension/dist/${Browser}: $($missing -join ', ')" -ForegroundColor Yellow
    Write-Host "       Run .\s.ps1 -FetchModels, then rebuild." -ForegroundColor Yellow
}

# ---------------------------------------------------------------------------
# PHASE D: Server Start & Live Health Probe (+ demo sites)
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "============================================================" -ForegroundColor Cyan
Write-Host "  PHASE D: Server Start & Live Health Probe" -ForegroundColor Cyan
Write-Host "============================================================" -ForegroundColor Cyan

Ensure-PythonDeps $serverDir "server"
$serverProcess = Start-Server ([bool]$Dev)
if (-not $serverProcess) {
    Write-Host "[FAIL] Failed to launch server process." -ForegroundColor Red
    exit 1
}
if (Wait-Healthy) {
    Write-Host "[OK] Server ONLINE (PID: $($serverProcess.Id)) on http://localhost:$Port (provider: $provider)." -ForegroundColor Green
} else {
    Write-Host "[WARN] Server health check timed out. Check the server output above for errors." -ForegroundColor Yellow
}
$demoProcess = Start-Demo

# ---------------------------------------------------------------------------
# PHASE E: Tests, Audits & Live Checks
# ---------------------------------------------------------------------------
$runAny = $Benchmark -or $ServerTests -or $ExtensionTests -or $VisionCheck -or $AuditModels -or $Hygiene
$serverTestExit = $null
$extTestExit = $null

if ($runAny) {
    Write-Host ""
    Write-Host "============================================================" -ForegroundColor Cyan
    Write-Host "  PHASE E: Tests, Audits & Live Checks" -ForegroundColor Cyan
    Write-Host "============================================================" -ForegroundColor Cyan

    if ($Hygiene) {
        Write-Host "[INFO] Repository hygiene: tracked secrets and build artifacts..." -ForegroundColor Yellow
        Push-Location $script:repoRoot
        try {
            $issues = @()
            $tracked = git ls-files
            foreach ($f in $tracked) {
                if ($f -match '(^|/)\.env$' -or $f -match '\.onnx$' -or $f -match '^extension/(dist|public/models|node_modules)/' -or $f -match '(^|/)\.venv/') {
                    $issues += "tracked artifact or secret file: $f"
                }
            }
            git grep -q -E "VEILSIGHT_(CF_API_TOKEN|API_KEY|VLM_API_KEY)=[A-Za-z0-9_\-]{20,}" -- .
            if ($LASTEXITCODE -eq 0) { $issues += "a VEILSIGHT_* key with a real-looking value is committed (git grep the pattern to locate it)" }
            foreach ($key in @("VEILSIGHT_CF_API_TOKEN", "VEILSIGHT_API_KEY", "VEILSIGHT_CF_ACCOUNT_ID")) {
                $value = Get-Setting $key
                if ($value -and $value.Length -ge 8) {
                    git grep -q -F -e $value -- .
                    if ($LASTEXITCODE -eq 0) { $issues += "the value of $key from server/.env appears in a tracked file" }
                }
            }
            if ($issues.Count -eq 0) {
                Write-Host "[OK] Repository hygiene satisfied (no tracked .env, models, builds or secret values)." -ForegroundColor Green
            } else {
                foreach ($i in $issues) { Write-Host "[WARN] $i" -ForegroundColor Yellow }
            }
        } finally {
            Pop-Location
        }
    }

    if ($AuditModels) {
        Write-Host "[INFO] Re-verifying on-device model SHA-256 checksums (fetch-models.mjs)..." -ForegroundColor Yellow
        Push-Location $script:repoRoot
        try { node (Join-Path $script:scriptsDir "fetch-models.mjs") } finally { Pop-Location }
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[OK] All model files match their pinned SHA-256." -ForegroundColor Green
        } else {
            Write-Host "[WARN] Model verification failed (see output above)." -ForegroundColor Yellow
        }
    }

    if ($VisionCheck) {
        Write-Host "[INFO] Live planner check: one redacted fixture step ($provider)..." -ForegroundColor Yellow
        Push-Location $serverDir
        $prevEncoding = $env:PYTHONIOENCODING
        $env:PYTHONIOENCODING = "utf-8"  # the action text contains token brackets the Windows code page cannot print
        try {
            uv run python -m app.smoke ..\shared\fixtures\valid\step_request_full.json --image ..\shared\fixtures\live\kyc-redacted.jpg
        } finally {
            $env:PYTHONIOENCODING = $prevEncoding
            Pop-Location
        }
        if ($LASTEXITCODE -eq 0) {
            Write-Host "[OK] Planner returned a validated action." -ForegroundColor Green
        } else {
            Write-Host "[WARN] Planner check failed (exit $LASTEXITCODE)." -ForegroundColor Yellow
        }
    }

    if ($ServerTests -or $Benchmark) {
        Write-Host "[INFO] Running server test suite (uv run pytest)..." -ForegroundColor Yellow
        Push-Location $serverDir
        try { uv run pytest -q; $serverTestExit = $LASTEXITCODE } finally { Pop-Location }
        if ($serverTestExit -eq 0) { Write-Host "[OK] Server test suite PASSED." -ForegroundColor Green }
        else { Write-Host "[WARN] Server test suite exited with code $serverTestExit." -ForegroundColor Yellow }
    }

    if ($ExtensionTests -or $Benchmark) {
        Write-Host "[INFO] Running extension test suites (Vitest, then Playwright e2e)..." -ForegroundColor Yellow
        Ensure-ExtensionDeps
        Push-Location $extDir
        try {
            npm test
            $extTestExit = $LASTEXITCODE
            if ($extTestExit -eq 0) {
                npx playwright test e2e/redaction.spec.ts e2e/agent.spec.ts
                $extTestExit = $LASTEXITCODE
            }
        } finally { Pop-Location }
        if ($extTestExit -eq 0) { Write-Host "[OK] Extension test suites PASSED (Vitest + Playwright e2e)." -ForegroundColor Green }
        else { Write-Host "[WARN] Extension tests exited with code $extTestExit." -ForegroundColor Yellow }
    }

    if ($Benchmark -and $serverTestExit -eq 0 -and $extTestExit -eq 0) {
        Write-Host ""
        Write-Host "[OK] COMPLETE SUITE PASSED (server + extension)." -ForegroundColor Green
    }
}

# ---------------------------------------------------------------------------
# PHASE F: Browser Launch & Operations Summary
# ---------------------------------------------------------------------------
Write-Host ""
Write-Host "============================================================" -ForegroundColor Green
Write-Host "  VEILSIGHT STACK IS LIVE!" -ForegroundColor Green
Write-Host "============================================================" -ForegroundColor Green

if (-not $NoChrome) {
    if ($Browser -eq "firefox") {
        Start-Process "firefox.exe" "about:debugging#/runtime/this-firefox" -ErrorAction SilentlyContinue
        Write-Host "[OK] Firefox opened to about:debugging#/runtime/this-firefox" -ForegroundColor Green
    } else {
        Start-Process "chrome.exe" "chrome://extensions/" -ErrorAction SilentlyContinue
        Write-Host "[OK] Google Chrome opened to chrome://extensions/" -ForegroundColor Green
    }
}

Write-Host ""
Write-Host "  MISSION CONTROL DIRECTORY:" -ForegroundColor Cyan
Write-Host "  1. Extension Load Path : $extOutput" -ForegroundColor White
if ($Browser -eq "firefox") {
    Write-Host "     (Firefox: about:debugging -> This Firefox -> Load Temporary Add-on -> select manifest.json)" -ForegroundColor DarkGray
} else {
    Write-Host "     (Chrome: enable 'Developer mode' -> 'Load unpacked' -> select the path above)" -ForegroundColor DarkGray
}
Write-Host "  2. Server Health       : http://localhost:$Port/healthz" -ForegroundColor White
Write-Host "  3. Planner Endpoint    : http://localhost:$Port/v1/step  (extension Settings -> Server URL http://localhost:$Port)" -ForegroundColor White
if (-not $NoDemo) {
    Write-Host "  4. Demo Sites          : http://localhost:$DemoPort/kyc/  /mail/  /profile/  /store/" -ForegroundColor White
}
Write-Host "  5. Side Panel          : click the VeilSight toolbar button (tabs: Task, Preview, Vault, Metrics, Settings)" -ForegroundColor White
Write-Host ""
Write-Host "  VERIFICATION SHORTCUTS:" -ForegroundColor Cyan
Write-Host "    .\s.ps1 -TestAll       : Vitest + pytest + typecheck + lint" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -EvidenceAll   : Full eval -> docs\eval-report.md" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -Build         : Build chrome + firefox" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -DevStack      : Server --reload + demo sites" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -Benchmark     : Server + extension suites (incl. e2e)" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -AuditModels   : Model SHA-256 audit" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -Hygiene       : Git secret/artifact check" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -VisionCheck   : Live planner call" -ForegroundColor DarkGray
Write-Host "    .\s.ps1 -SkipBuild     : Restart without rebuild" -ForegroundColor DarkGray
Write-Host ""
Write-Host "  Press Ctrl+C to stop the server and free all ports." -ForegroundColor Yellow
Write-Host "============================================================" -ForegroundColor Green
Write-Host ""

# ---------------------------------------------------------------------------
# PHASE G: Watchdog & Graceful Teardown
# ---------------------------------------------------------------------------
if ($NoWatchdog) {
    Write-Host "[INFO] -NoWatchdog specified. Shutting down stack..." -ForegroundColor Yellow
    Stop-Tree $serverProcess
    Stop-Tree $demoProcess
    Clear-Port $Port
    if (-not $NoDemo) { Clear-Port $DemoPort }
    Write-Host "[OK] Stack shutdown clean. All ports released." -ForegroundColor Green
    exit 0
}

try {
    while ($serverProcess -and -not $serverProcess.HasExited) {
        Start-Sleep -Seconds 1
    }
}
finally {
    Write-Host ""
    Write-Host "[INFO] Shutting down VeilSight stack..." -ForegroundColor Yellow
    Stop-Tree $serverProcess
    Stop-Tree $demoProcess
    Clear-Port $Port
    if (-not $NoDemo) { Clear-Port $DemoPort }
    Write-Host "[OK] Stack shutdown clean. All ports released." -ForegroundColor Green
}
