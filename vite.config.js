import { defineConfig } from 'vite';

// SharedArrayBuffer lets ONNX use CPU threads; all runtime assets are local.
const headers = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp',
};
export default defineConfig({ server: { headers }, preview: { headers } });
