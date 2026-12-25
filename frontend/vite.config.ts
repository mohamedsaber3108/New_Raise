import path from "path";
import { loadEnv, type Plugin } from "vite";
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import { BRANDS, DEFAULT_BRAND, type BrandId } from "./src/config/brands";

const LOCALES = ["en", "ar"];
const PAGES = ["", "/about", "/experience", "/program", "/startups", "/investors", "/partners", "/venue", "/countries", "/press", "/access", "/egypt", "/why", "/visit", "/tickets", "/speakers", "/news", "/contact", "/privacy", "/apply",
  "/apply/company", "/apply/startup", "/apply/investor", "/apply/delegation", "/apply/university", "/apply/diaspora", "/apply/partner", "/apply/speaker", "/apply/media", "/apply/volunteer", "/apply/ticket", "/apply/status"];

/** Writes sitemap.xml with both languages and hreflang links, when VITE_SITE_URL is set (for example https://example.com). */
const sitemap = (site: string): Plugin => ({
  name: "sitemap",
  generateBundle() {
    if (!site) return;
    const base = site.replace(/\/$/, "");
    const urls = PAGES.flatMap((p) => LOCALES.map((l) => {
      const alt = LOCALES.map((a) => `    <xhtml:link rel="alternate" hreflang="${a}" href="${base}/${a}${p}"/>`).join("\n");
      return `  <url>\n    <loc>${base}/${l}${p}</loc>\n${alt}\n  </url>`;
    })).join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
    this.emitFile({ type: "asset", fileName: "sitemap.xml", source: xml });
  },
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const brand = BRANDS[(env.VITE_BRAND as BrandId) || DEFAULT_BRAND] ?? BRANDS[DEFAULT_BRAND];
  return {
    plugins: [
      react(),
      { name: "brand-html", transformIndexHtml: (html: string) => html.replace(/%BRAND%/g, brand.name) },
      sitemap(env.VITE_SITE_URL ?? ""),
    ],
    resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
    server: { port: 5173, proxy: { "/api": "http://localhost:3000" } },
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom", "react-router-dom"],
            query: ["@tanstack/react-query", "axios"],
          },
        },
      },
    },
    test: { environment: "jsdom", globals: true, include: ["src/**/*.test.{ts,tsx}"], setupFiles: ["./src/test/setup.ts"], css: false },
  };
});
