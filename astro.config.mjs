import { defineConfig } from "astro/config";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { unified, rehypeHeadingIds } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeReaderConcepts from "./scripts/rehype-reader-concepts.mjs";

export default defineConfig({
  site: "https://skckenneth.github.io",
  output: "static",
  integrations: [mdx(), sitemap()],
  markdown: {
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex, rehypeHeadingIds, rehypeReaderConcepts] }),
    shikiConfig: { theme: "github-dark", wrap: true }
  },
  // Serve shared UI scripts and styles once instead of repeating them in thousands of pages.
  // This keeps the published site within the Pages size limit with the research films.
  vite: { resolve: { alias: [{ find: /^picomatch$/, replacement: fileURLToPath(new URL("./scripts/picomatch-esm.mjs", import.meta.url)) }] }, build: { cssMinify: true, assetsInlineLimit: 0 } }
});
