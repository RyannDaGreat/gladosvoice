#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
npm ci --verbose
mkdir -p public/models public/runtime
MODEL_BASE='https://huggingface.co/Stoned-Code/piper-en_US-glados-medium/resolve/5a76edfff8692cc30e2dfbe55fd781ca7baf85e1'
if [ ! -f public/models/glados.onnx ]; then
  curl --fail --location --progress-bar "$MODEL_BASE/model.onnx" -o public/models/glados.onnx.part
  mv public/models/glados.onnx.part public/models/glados.onnx
fi
if [ ! -f public/models/glados.onnx.json ]; then
  curl --fail --location --progress-bar "$MODEL_BASE/config.json" -o public/models/glados.onnx.json.part
  mv public/models/glados.onnx.json.part public/models/glados.onnx.json
fi
printf '%s\n' \
  'dd1d155f8871452a54fc7db399390691d0252e53a2c84042cd40d33e867890be  public/models/glados.onnx' \
  '0ef07967fbdc8b9665b7a815dbe95f170408d3de0420b72bd72b43f97e20cbbb  public/models/glados.onnx.json' | shasum -a 256 --check
cp -v node_modules/@diffusionstudio/piper-wasm/build/piper_phonemize.* public/runtime/
for file in ort.wasm.min.js ort-wasm-simd-threaded.mjs ort-wasm-simd-threaded.wasm; do
  cp -v "node_modules/onnxruntime-web/dist/$file" public/runtime/
done
printf '\nReady. Run: npm run dev\n'
