// https://nuxt.com/docs/api/configuration/nuxt-config
// @ts-nocheck
import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  app: {
    pageTransition: { name: "page", mode: "out-in" },
    // Analytics is loaded by app/plugins/analytics.client.ts so visitors can opt out.
    router: {
      options: {
        trailingSlash: true,
      },
    },
  },

  site: {
    url: "https://subodhdahal.com",
    name: "Subodh Dahal",
    // Also the summary line of /llms.txt.
    description:
      "Subodh Dahal is an engineering manager in Stuttgart who leads product and platform teams and stays close to the code. He writes about engineering leadership, applied AI, self-hosting and NixOS.",
    defaultLocale: "en",
    trailingSlash: true,
  },

  // nuxt-ai-ready (bundled with @nuxtjs/seo) generates /llms.txt,
  // /llms-full.txt and a .md twin of every page. This puts the professional
  // profile first so agents start there. Keep facts in step with work.yaml.
  aiReady: {
    llmsTxt: {
      notes: [
        "Engineering manager at IU International University of Applied Sciences, leading product engineering teams. Previously a team lead at Laserhub, joining as one of its first engineers, and co-founder of a web agency in Kathmandu.",
        "Works on applied AI in production: LLM features and agentic coding workflows with Claude Code.",
      ],
      sections: [
        {
          title: "Profile",
          links: [
            {
              title: "Work",
              href: "https://subodhdahal.com/work.md",
              description: "Experience, how he leads, skills and education",
            },
          ],
        },
      ],
    },
  },

  experimental: {
    clientNodeCompat: true,
  },

  // @nuxtjs/seo must be registered before @nuxt/content (v5 module-order requirement)
  modules: [
    "@nuxtjs/seo",
    "@nuxt/image-nightly",
    "@nuxt/content",
    "@nuxtjs/color-mode",
  ],

  image: {
    provider: "ipx",
    screens: {
      xs: 320,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      xxl: 1536,
    },
    presets: {
      avatar: {
        modifiers: {
          format: "webp",
          width: 80,
          height: 80,
        },
      },
      blog: {
        modifiers: {
          format: "webp",
          width: 800,
          height: 400,
        },
      },
    },
    domains: ["subodhdahal.com"],
    format: ["avif", "webp", "jpg", "png"],
  },

  routeRules: {
    "/404": { robots: false },
    // Keep the postal address out of search results.
    "/impressum/": { robots: false },
    // Topic hub renamed from NixOS on the desktop; keep old links working.
    "/topics/nixos/": { redirect: { to: "/topics/declarative-infrastructure/", statusCode: 301 } },
  },

  robots: {
    groups: [
      {
        userAgent: "*",
        allow: ["/"],
        disallow: ["/404", "/api/*"],
      },
      {
        userAgent: [
          // ChatGPT-User (live fetches when a user asks ChatGPT) is allowed so
          // pages can be cited; GPTBot (training) stays blocked.
          "GPTBot",
          "CCBot",
          "Google-Extended",
          "anthropic-ai",
          "Omgilibot",
          "Omgili",
        ],
        disallow: ["/"],
      },
    ],
    sitemap: "https://subodhdahal.com/sitemap.xml",
  },

  sitemap: {
    xsl: false,
    cacheMaxAgeSeconds: 3600,
    defaults: {
      changefreq: "daily",
      priority: 0.8,
    },
  },

  ogImage: {
    // 15s default cliff causes flaky 408s on cold prerender — satori+resvg of
    // a 1200x600 image is seconds, not minutes. 60s gives cold renders room.
    security: {
      renderTimeout: 60_000,
    },
    // Persist rendered PNGs to disk so subsequent prerender runs are cache hits.
    // Keyed on (options incl. title/image props, component hash, module version) —
    // invalidates exactly when a post or template changes.
    buildCache: true,
    cacheMaxAgeSeconds: 60 * 60 * 24 * 7, // 7 days
  },

  css: ["~/assets/css/main.css"],

  vite: {
    plugins: [tailwindcss()],
  },

  content: {
    build: {
      markdown: {
        highlight: {
          // Extra languages beyond the defaults bundled by @nuxtjs/mdc
          // (js, jsx, json, ts, tsx, vue, css, html, bash, md, mdc, yaml).
          // Without these, unknown languages fall back to plain text: the
          // spans get no per-token classes, inherit the pre's default
          // light color, and become invisible on the light-mode pre bg.
          langs: ["toml", "nix"],
        },
      },
    },
  },

  nitro: {
    preset: "static", // Use static for GitHub Pages
    prerender: {
      routes: ["/rss.xml", "/atom.xml", "/topics/nixos/"],
      // Nuxt queues static pages without the trailing slash ("/privacy") while
      // links use it ("/privacy/"). Both render to privacy/index.html at the
      // same time, and a shorter second write leaves the first one's tail
      // ("/html>") under the footer. Skip extensionless routes lacking the slash.
      ignore: [
        (route: string) => {
          const path = route.split("?")[0];
          return !path.endsWith("/") && !path.split("/").pop()!.includes(".");
        },
      ],
    },
  },

  colorMode: {
    classSuffix: "",
    preference: "system", // default value of $colorMode.preference
    fallback: "light",
  },

  compatibilityDate: "2025-08-25",
});
