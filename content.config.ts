import { readdirSync, readFileSync } from 'node:fs'
import { defineCollection, defineContentConfig, z } from '@nuxt/content'
import {
  defineOgImageSchema,
  defineRobotsSchema,
  defineSchemaOrgSchema,
  defineSitemapSchema,
} from '@nuxtjs/seo/content'

// Posts with `published: false` in their front matter are drafts: visible in
// `nuxt dev`, left out of production builds entirely. Excluding them from the
// collection (not filtering queries) also keeps them out of the sitemap, feed,
// llms.txt and prerendered routes.
function draftPosts(): string[] {
  if (process.env.NODE_ENV !== 'production') return []
  const dir = new URL('./content/blog/', import.meta.url)
  return readdirSync(dir)
    .filter((file) => file.endsWith('.md'))
    .filter((file) => {
      const frontMatter = readFileSync(new URL(file, dir), 'utf8').match(/^---\r?\n([\s\S]*?)\r?\n---/)
      return /^published:\s*false\s*$/m.test(frontMatter?.[1] ?? '')
    })
    .map((file) => `blog/${file}`)
}

export default defineContentConfig({
  collections: {
    blog: defineCollection({
      source: { include: "blog/*.md", exclude: draftPosts() },
      type: "page",
      schema: z.object({
        title: z.string(),
        postDate: z.date(),
        updated: z.date().optional(),
        description: z.string(),
        url: z.string().optional(),
        image: z.string(),
        alt: z.string(),
        ogImage: z.string().optional(),
        tags: z.array(z.string()),
        // Slug of a content/topics/*.md hub; groups posts into clusters.
        topic: z.string().optional(),
        // Posts that belong together, such as a results post and its method
        // post. Posts with the same `series` name get a "Post n of m" box in
        // the header; `seriesPart` orders them and `seriesLabel` is the short
        // name shown in that box (falls back to the title).
        series: z.string().optional(),
        seriesPart: z.number().int().optional(),
        seriesLabel: z.string().optional(),
        published: z.boolean().optional(),
        seo: z.object({
          title: z.string().optional(),
          description: z.string().optional()
        }).optional(),
        // @nuxtjs/seo v5 composed schemas (replaces deprecated asSeoCollection)
        robots: defineRobotsSchema(),
        sitemap: defineSitemapSchema(),
        ogImage: defineOgImageSchema(),
        schemaOrg: defineSchemaOrgSchema(),
      })
    }),
    // Topic hubs (/topics/<slug>/): intro copy + metadata; the post list is
    // built from blog posts whose `topic` matches the file name.
    topics: defineCollection({
      source: 'topics/*.md',
      type: 'page',
      schema: z.object({
        title: z.string(),
        description: z.string(),
        order: z.number().int().optional(),
        robots: defineRobotsSchema(),
        sitemap: defineSitemapSchema(),
        ogImage: defineOgImageSchema(),
        schemaOrg: defineSchemaOrgSchema(),
      })
    }),
    library: defineCollection({
      type: 'page',
      source: 'library.json',
      schema: z.object({
        books: z.array(z.object({
          title: z.string(),
          author: z.string(),
          image: z.string(),
          year: z.number().int().optional(),
          genres: z.array(z.string()),
          description: z.string(),
          // Long-form "why it stayed with me" note. Multi-paragraph
          // supported via blank-line (\n\n) separation; the template
          // renders one <p> per paragraph.
          recommendation: z.string(),
          quote: z.string().optional(),
          quoteAttribution: z.string().optional(),
          // Up to a handful of pull quotes per book.
          quotes: z.array(z.object({
            text: z.string(),
            attribution: z.string().optional(),
          })).optional(),
        })),
        robots: defineRobotsSchema(),
        sitemap: defineSitemapSchema(),
        ogImage: defineOgImageSchema(),
        schemaOrg: defineSchemaOrgSchema(),
      })
    }),
    // Professional profile for the home page and /work/. Hand-written,
    // role-neutral and metric-free; see the header comment in work.yaml.
    work: defineCollection({
      type: 'data',
      source: 'work.yaml',
      schema: z.object({
        headline: z.string(),
        intro: z.string(),
        highlights: z.array(z.object({
          title: z.string(),
          text: z.string(),
          org: z.string(),
        })),
        principles: z.array(z.object({
          title: z.string(),
          text: z.string(),
        })),
        experience: z.array(z.object({
          company: z.string(),
          location: z.string(),
          roles: z.array(z.object({
            title: z.string(),
            start: z.string(),
            end: z.string(),
          })),
          summary: z.string().optional(),
          points: z.array(z.string()),
        })),
        skills: z.array(z.object({ label: z.string(), items: z.string() })),
        education: z.array(z.object({
          degree: z.string(),
          school: z.string(),
          note: z.string().optional(),
        })),
        languages: z.string(),
      })
    }),
    // /photography/: preview-sized, marked photos written by
    // scripts/photos.mjs. Array order is the hanging order on the wall.
    photography: defineCollection({
      type: 'page',
      source: 'photography.json',
      schema: z.object({
        photos: z.array(z.object({
          slug: z.string(),
          width: z.number().int(),
          height: z.number().int(),
          title: z.string(),
          place: z.string(),
          year: z.number().int().optional(),
          alt: z.string(),
          // How large the print hangs: feature prints anchor the wall,
          // small ones fill around them.
          size: z.enum(['small', 'standard', 'feature']).default('standard'),
        })),
        robots: defineRobotsSchema(),
        sitemap: defineSitemapSchema(),
        ogImage: defineOgImageSchema(),
        schemaOrg: defineSchemaOrgSchema(),
      })
    })
  }
})
