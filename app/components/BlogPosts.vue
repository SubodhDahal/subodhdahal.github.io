<script setup lang="ts">
interface Props {
  quantity: number;
  content: string;
  showDescription?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  quantity: 100,
  content: "blog",
  showDescription: true,
});

const { articles, isLoading, error, fetchArticles } = useArticles({ quantity: props.quantity });

// Await so the server and the client render the same list; an
// unawaited fetch hydrated against a different state.
await fetchArticles();

// Number of published posts per series, counted across the whole blog, so
// "Post 1 of 2" stays right even when the other post falls outside this list.
// A series with a single published post gets no label.
const { data: seriesCounts } = await useAsyncData("series-counts", async () => {
  const rows = await queryCollection("blog").where("series", "IS NOT NULL").select("series").all();
  const counts: Record<string, number> = {};
  for (const row of rows) {
    if (row.series) counts[row.series] = (counts[row.series] ?? 0) + 1;
  }
  return counts;
});

function seriesLabel(article: { series?: string; seriesPart?: number }): string | null {
  if (!article.series || !article.seriesPart) return null;
  const total = seriesCounts.value?.[article.series] ?? 0;
  return total > 1 ? `Post ${article.seriesPart} of ${total} · ${article.series}` : null;
}

function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
</script>

<template>
  <div>
    <div v-if="error" class="text-red-500 text-center my-4" role="alert">
      {{ error }}
    </div>

    <div v-else-if="isLoading" class="text-center my-4" aria-live="polite">
      Loading articles...
    </div>

    <ul v-else-if="articles.length" class="flex flex-col max-w-2xl mx-auto">
      <li
        v-for="article in articles"
        :key="article.url || article.path"
        class="py-4 border-b border-secondary-200 dark:border-secondary-700 last:border-b-0 group transition-colors duration-150 hover:border-secondary-300 dark:hover:border-secondary-600"
      >
        <NuxtLink
          :to="article.url || article.path"
          :target="article.url ? '_blank' : '_self'"
          class="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 rounded"
        >
          <div class="flex justify-between items-start gap-4">
            <div class="flex-1 min-w-0">
              <!-- Meta row: the date shows here on mobile only (desktop has it
                   right-aligned), plus the series label when there is one.
                   The row hides on desktop when it would be empty. -->
              <p
                v-if="article.postDate || seriesLabel(article)"
                class="font-sans font-medium text-xs uppercase tracking-[0.06em] text-secondary-500 dark:text-secondary-400 mb-1"
                :class="seriesLabel(article) ? '' : 'sm:hidden'"
              >
                <time v-if="article.postDate" class="sm:hidden">{{ formatDate(article.postDate) }}</time>
                <span v-if="article.postDate && seriesLabel(article)" class="sm:hidden" aria-hidden="true"> · </span>
                <span v-if="seriesLabel(article)">{{ seriesLabel(article) }}</span>
              </p>
              <h2 class="text-lg font-semibold text-secondary-700 dark:text-secondary-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors duration-150">
                {{ article.title }}
              </h2>
              <p
                v-if="showDescription && article.description"
                class="text-sm mt-1 text-secondary-600 dark:text-secondary-200"
              >
                {{ article.description }}
              </p>
              <div v-if="article.tags?.length" class="mt-1">
                <ArticleTags :tags="article.tags" />
              </div>
            </div>
            <time
              v-if="article.postDate"
              class="font-sans font-medium text-xs uppercase tracking-[0.06em] text-secondary-500 dark:text-secondary-400 flex-shrink-0 hidden sm:block"
            >
              {{ formatDate(article.postDate) }}
            </time>
          </div>
        </NuxtLink>
      </li>
    </ul>

    <p v-else class="text-center text-secondary-500 dark:text-secondary-400">No articles found</p>
  </div>
</template>
