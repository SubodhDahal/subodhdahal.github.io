<script setup lang="ts">
// "Post n of m" box for posts that share a `series` front-matter value.
// Same type scale, border and rose accent as the rest of the post header.
interface SeriesPart {
  path: string
  title: string
  seriesPart?: number
  seriesLabel?: string
}

const props = defineProps<{
  series: string
  parts: SeriesPart[]
  currentPath: string
}>()

const currentIndex = computed(() => props.parts.findIndex((p) => p.path === props.currentPath))
</script>

<template>
  <nav
    :aria-label="`${series}, ${parts.length} parts`"
    class="rounded-lg border border-secondary-200 dark:border-secondary-700 px-4 py-3"
  >
    <p class="font-sans font-medium text-xs uppercase tracking-[0.06em] text-secondary-500 dark:text-secondary-400 mb-2">
      <template v-if="currentIndex >= 0">Post {{ currentIndex + 1 }} of {{ parts.length }} · </template>{{ series }}
    </p>
    <ol class="space-y-1">
      <li
        v-for="(part, i) in parts"
        :key="part.path"
        class="flex gap-2 font-sans text-sm"
      >
        <span class="text-secondary-500 dark:text-secondary-400 tabular-nums">{{ i + 1 }}.</span>
        <span
          v-if="part.path === currentPath"
          aria-current="page"
          class="font-medium text-secondary-900 dark:text-secondary-50"
        >
          {{ part.seriesLabel || part.title }}
          <span class="sr-only">(you're reading this)</span>
        </span>
        <NuxtLink
          v-else
          :to="withTrailingSlash(part.path)"
          class="font-medium text-primary-700 underline underline-offset-2 hover:text-primary-600 dark:text-primary-300 dark:hover:text-primary-200"
        >
          {{ part.seriesLabel || part.title }}
        </NuxtLink>
      </li>
    </ol>
  </nav>
</template>
