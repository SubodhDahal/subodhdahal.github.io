<template>
  <section class="bg-white dark:bg-secondary-800 pt-20 pb-20" aria-labelledby="outside-work">
    <div class="container">
      <div class="mb-10 text-center max-w-2xl mx-auto">
        <h2 id="outside-work" class="text-3xl font-serif font-bold text-secondary-800 dark:text-secondary-100">
          Outside work
        </h2>
        <div class="w-24 h-1 bg-primary-500 mx-auto mt-4 mb-6"></div>
        <p class="font-serif italic text-lg text-secondary-600 dark:text-secondary-300">
          I photograph mountains and old cities, run a homelab, and keep a shelf of books worth passing on.
        </p>
      </div>
      <ul class="grid gap-6 sm:grid-cols-3 max-w-4xl mx-auto">
        <li v-for="tile in tiles" :key="tile.to">
          <NuxtLink
            :to="tile.to"
            class="tile group block h-full rounded-lg border border-secondary-200 dark:border-secondary-700 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2"
          >
            <div class="aspect-[4/3] bg-secondary-100 dark:bg-secondary-900 overflow-hidden">
              <NuxtImg
                :src="tile.image"
                :alt="tile.alt"
                loading="lazy"
                format="webp"
                :width="tile.cover ? undefined : 600"
                :height="tile.cover ? undefined : 450"
                :class="tile.cover ? 'mx-auto h-full w-auto py-5 rounded-md' : 'h-full w-full object-cover'"
              />
            </div>
            <div class="p-5">
              <h3 class="font-serif text-lg font-semibold text-secondary-800 dark:text-secondary-100 group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                {{ tile.title }}<span aria-hidden="true">&nbsp;→</span>
              </h3>
              <p class="mt-1 font-sans text-sm text-secondary-600 dark:text-secondary-300">{{ tile.text }}</p>
            </div>
          </NuxtLink>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
const tiles = [
  {
    to: '/photography/',
    title: 'Photography',
    text: 'Treks in Nepal and travels through Europe.',
    image: '/images/photography/chitwan-snow-peaks-600.webp',
    alt: 'Snow-covered Himalayan peaks rising above dense forest',
  },
  {
    to: '/blog/',
    title: 'Blog',
    text: 'Self-hosting, NixOS, the command line and trail reports.',
    image: '/images/self-hosting-git-forge.png',
    alt: 'Illustration from a post about self-hosting a git forge',
  },
  {
    to: '/library/',
    title: 'Library',
    text: 'Books I recommend, and why each one stayed with me.',
    image: '/images/library/deep-work.jpg',
    alt: 'Cover of Deep Work by Cal Newport',
    cover: true,
  },
]
</script>

<style scoped>
.tile {
  transition: transform 300ms cubic-bezier(0.16, 1, 0.3, 1), border-color 300ms;
}
.tile:hover {
  transform: translateY(-3px);
  border-color: var(--color-secondary-300);
}
@media (prefers-reduced-motion: reduce) {
  .tile:hover { transform: none; }
}
</style>
