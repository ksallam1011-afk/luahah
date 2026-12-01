import { defineConfig } from "astro/config";
import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

const site = process.env.SITE_URL || "https://luahah.pages.dev";

export default defineConfig({
  site,
  output: "server",
  trailingSlash: "ignore",
  adapter: cloudflare({ imageService: "passthrough" }),
  integrations: [sitemap()],
  build: {
    inlineStylesheets: "auto",
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
