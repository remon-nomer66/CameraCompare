import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// 'unsafe-eval' and 'wasm-unsafe-eval' are required by heic2any: the bundled
// libheif (Emscripten output) uses `new Function(...)` for dynCall trampolines
// and WebAssembly compilation. Removing them would break HEIC uploads. The
// rest of the policy is kept strict; this app has no backend, no auth, no
// PII, and no dangerouslySetInnerHTML, so the residual XSS surface is small.
const PRODUCTION_CSP = [
  "default-src 'none'",
  "script-src 'self' 'unsafe-eval' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' blob: data:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "form-action 'none'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
].join('; ');

function cspMetaPlugin(): Plugin {
  return {
    name: 'csp-meta-injector',
    apply: 'build',
    transformIndexHtml(html) {
      return html.replace(
        '<head>',
        `<head>\n    <meta http-equiv="Content-Security-Policy" content="${PRODUCTION_CSP}" />`,
      );
    },
  };
}

export default defineConfig({
  base: '/CameraCompare/',
  plugins: [react(), cspMetaPlugin()],
});
