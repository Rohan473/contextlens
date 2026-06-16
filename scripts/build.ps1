# ContextLens Build Script for Windows

Write-Host "ContextLens Build Script" -ForegroundColor Cyan
Write-Host "=========================" -ForegroundColor Cyan

# Check for Rust
$rustCheck = Get-Command rustc -ErrorAction SilentlyContinue

if (-not $rustCheck) {
    Write-Host "`nRust is not installed." -ForegroundColor Yellow
    Write-Host "Please install Rust from: https://rustup.rs/" -ForegroundColor Yellow
    Write-Host "Or run the following command in PowerShell:" -ForegroundColor Cyan
    Write-Host "  Invoke-WebRequest -Uri https://win.rustup.rs -OutFile rustup-init.exe; .\rustup-init.exe" -ForegroundColor White
    exit 1
}

# Verify Rust version
Write-Host "`nRust version:" -ForegroundColor Green
rustc --version
cargo --version

# Install Rust dependencies
Write-Host "`nBuilding frontend..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Frontend build failed!" -ForegroundColor Red
    exit 1
}

# Build Tauri app
Write-Host "`nBuilding Tauri application..." -ForegroundColor Cyan
npm run tauri build
if ($LASTEXITCODE -ne 0) {
    Write-Host "Tauri build failed!" -ForegroundColor Red
    exit 1
}

Write-Host "`nBuild completed successfully!" -ForegroundColor Green
Write-Host "Executable location: src-tauri\target\release\contextlens.exe" -ForegroundColor Cyan