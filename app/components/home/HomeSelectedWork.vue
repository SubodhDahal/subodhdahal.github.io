<template>
  <section class="bg-white dark:bg-secondary-800 pt-20 pb-16" aria-labelledby="selected-work">
    <div class="container">
      <div class="mb-12 text-center">
        <h2 id="selected-work" class="text-3xl font-serif font-bold text-secondary-800 dark:text-secondary-100">
          Selected work
        </h2>
        <div class="w-24 h-1 bg-primary-500 mx-auto mt-4"></div>
      </div>
      <ul class="grid gap-x-16 gap-y-10 md:grid-cols-2 max-w-4xl mx-auto">
        <li
          v-for="item in items"
          :key="item.title"
          class="border-t border-secondary-300 dark:border-secondary-600 pt-5"
        >
          <h3 class="font-serif text-2xl font-semibold leading-snug text-secondary-800 dark:text-secondary-100">
            {{ item.title }}
          </h3>
          <p class="mt-3 font-serif text-lg leading-relaxed text-secondary-600 dark:text-secondary-300">
            {{ item.text }}
          </p>
          <p class="mt-3 font-sans text-sm text-secondary-500 dark:text-secondary-400">
            {{ item.org }}
          </p>
        </li>
      </ul>
      <div class="text-center mt-12">
        <NuxtLink to="/work/" class="link-hit text-primary-700 dark:text-primary-300">
          <span class="link-underline">More about my work</span><span aria-hidden="true">&nbsp;→</span>
        </NuxtLink>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
defineProps<{ items: { title: string; text: string; org: string }[] }>()
</script>
