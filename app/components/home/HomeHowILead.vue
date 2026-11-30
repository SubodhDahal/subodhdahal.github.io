<template>
  <section
    class="bg-secondary-50 dark:bg-secondary-900 border-y border-secondary-200 dark:border-secondary-700 pt-20 pb-20"
    aria-labelledby="how-i-lead"
  >
    <div class="container max-w-4xl">
      <div class="mb-12 text-center">
        <h2 id="how-i-lead" class="text-3xl font-serif font-bold text-secondary-800 dark:text-secondary-100">
          How I lead
        </h2>
        <div class="w-24 h-1 bg-primary-500 mx-auto mt-4"></div>
      </div>
      <ul class="divide-y divide-secondary-200 dark:divide-secondary-700 border-y border-secondary-200 dark:border-secondary-700">
        <li v-for="p in items" :key="p.title" class="py-7 md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
          <h3 class="font-serif text-xl md:text-2xl font-semibold leading-snug text-secondary-800 dark:text-secondary-100">
            {{ p.title }}
          </h3>
          <p class="mt-2 md:mt-0.5 font-serif text-lg leading-relaxed text-secondary-600 dark:text-secondary-300">
            {{ p.text }}
          </p>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ items: { title: string; text: string }[] }>()
</script>
