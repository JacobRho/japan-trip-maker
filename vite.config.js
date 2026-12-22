import { createHash } from "node:crypto";
import { defineConfig } from "vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";

// Everything goes into one index.html, so the same file works on a website and
// when somebody double-clicks it on their computer. Also writes _headers for
// Cloudflare, with a content policy that names our one script by its hash.
function oneFile() {
  return {
    name: "one-file", enforce: "post",
    generateBundle(_, bundle) {
      const html = bundle["index.html"];
      const js = Object.values(bundle).filter((f) => f.type === "chunk");
      const css = Object.values(bundle).filter((f) => f.fileName.endsWith(".css"));
      if (js.length !== 1) throw new Error("expected one script, got " + js.length);
      const code = js[0].code.trim().replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "\\x3C!--");
      let out = String(html.source).replace(/\s*<script type="module"[^>]*><\/script>/, "").replace(/\s*<link rel="stylesheet"[^>]*>/, "");
      out = out.replace("</head>", () => `<style>${css.map((c) => c.source).join("")}</style>\n</head>`);
      out = out.replace("</body>", () => `<script type="module">${code}</script>\n</body>`);
      html.source = out;
      const hash = createHash("sha256").update(code).digest("base64");
      for (const f of [...js, ...css]) delete bundle[f.fileName];
      this.emitFile({ type: "asset", fileName: "_headers", source: `/*
  Content-Security-Policy: default-src 'none'; script-src 'self' 'sha256-${hash}'; style-src 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  X-Robots-Tag: noindex
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Cache-Control: no-cache
` });
    },
  };
}

export default defineConfig({
  plugins: [svelte(), oneFile()],
  build: { target: "es2022", assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false },
});
