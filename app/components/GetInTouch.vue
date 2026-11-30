<template>
  <section
    id="contact"
    class="bg-white dark:bg-secondary-800 border-t border-secondary-200 dark:border-secondary-700"
  >
    <div class="container pt-20 pb-20 max-w-2xl text-center">
      <h2 class="text-3xl font-serif font-bold text-secondary-800 dark:text-secondary-100">
        Get in touch
      </h2>
      <div class="w-24 h-1 bg-primary-500 mx-auto mt-4 mb-6"></div>
      <p class="font-serif italic text-lg text-secondary-600 dark:text-secondary-300 leading-relaxed">
        <slot>
          Happy to talk about engineering leadership, platform work or applied AI.
          Email is the quickest way to reach me.
        </slot>
      </p>
      <ul class="mt-6 flex flex-wrap justify-center gap-x-8 gap-y-2 font-sans">
        <li>
          <a :href="`mailto:${CONTACT.email}`" class="link-hit text-primary-700 dark:text-primary-300">
            <span class="link-underline">{{ CONTACT.email }}</span>
          </a>
        </li>
        <li>
          <a
            :href="CONTACT.linkedin"
            target="_blank"
            rel="me noopener noreferrer"
            class="link-hit text-primary-700 dark:text-primary-300"
          >
            <span class="link-underline">LinkedIn</span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import { CONTACT } from '~/utils/contact'
</script>
