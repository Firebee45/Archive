# Rebuilds the Rust face culler into backend/src/wasm.
Set-Location "$PSScriptRoot\..\src\rust"
if (-not (Get-Command wasm-pack -ErrorAction SilentlyContinue)) {
    Write-Host "Installing wasm-pack via cargo..."
    cargo install wasm-pack
}
wasm-pack build --target web --release --out-dir ..\wasm --out-name voxel_culler
Remove-Item ..\wasm\.gitignore, ..\wasm\package.json -ErrorAction SilentlyContinue
Write-Host "Done. Commit backend/src/wasm/."
