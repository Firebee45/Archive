#!/usr/bin/env bash
# Rebuilds the Rust face culler into backend/src/wasm. Needs: rustup target add wasm32-unknown-unknown, cargo install wasm-pack
set -e
cd "$(dirname "$0")/../src/rust"
wasm-pack build --target web --release --out-dir ../wasm --out-name voxel_culler
rm -f ../wasm/.gitignore ../wasm/package.json
echo "Done. Commit backend/src/wasm/."
