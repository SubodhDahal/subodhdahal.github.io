<template>
  <div v-if="work">
    <header class="bg-secondary-50 dark:bg-secondary-900 border-b border-secondary-200 dark:border-secondary-700">
      <div class="container max-w-3xl pt-16 pb-14 text-center">
        <h1 class="text-4xl md:text-5xl font-serif font-bold text-secondary-800 dark:text-secondary-100">
          Work
        </h1>
        <div class="w-24 h-1 bg-primary-500 mx-auto mt-4 mb-6"></div>
        <p class="font-serif text-2xl font-semibold text-secondary-800 dark:text-secondary-100">
          {{ work.headline }}
        </p>
        <p class="mt-6 flex flex-wrap justify-center gap-x-8 font-sans">
          <a v-for="a in anchors" :key="a.id" :href="`#${a.id}`" class="link-hit text-primary-700 dark:text-primary-300">
            <span class="link-underline">{{ a.label }}</span>
          </a>
        </p>
      </div>
    </header>

    <section class="container max-w-3xl pt-16 pb-8" aria-labelledby="experience">
      <h2 id="experience" :class="sectionLabel">Experience</h2>
      <ol class="mt-4 divide-y divide-secondary-200 dark:divide-secondary-700">
        <li v-for="job in work.experience" :key="job.company" class="py-10 first:pt-2">
          <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h3 class="font-serif text-2xl font-bold text-secondary-800 dark:text-secondary-100">
              {{ job.company }}
            </h3>
            <p class="font-sans text-sm text-secondary-500 dark:text-secondary-400">{{ job.location }}</p>
          </div>
          <ul class="mt-3 space-y-1">
            <li
              v-for="role in job.roles"
              :key="role.title"
              class="flex flex-wrap items-baseline justify-between gap-x-4 font-sans"
            >
              <span class="font-medium text-secondary-700 dark:text-secondary-200">{{ role.title }}</span>
              <span class="text-sm tabular-nums text-secondary-500 dark:text-secondary-400">
                {{ role.start }}–{{ role.end }}
              </span>
            </li>
          </ul>
          <p v-if="job.summary" class="mt-4 font-serif italic text-lg text-secondary-600 dark:text-secondary-300">
            {{ job.summary }}
          </p>
          <ul class="mt-4 space-y-3 list-disc pl-5 marker:text-primary-500 font-serif text-lg leading-relaxed text-secondary-700 dark:text-secondary-200">
            <li v-for="point in job.points" :key="point">{{ point }}</li>
          </ul>
        </li>
      </ol>
    </section>

    <section class="container max-w-3xl pb-8" aria-labelledby="skills">
      <h2 id="skills" :class="sectionLabel">Skills</h2>
      <dl class="mt-5 divide-y divide-secondary-200 dark:divide-secondary-700 border-y border-secondary-200 dark:border-secondary-700">
        <div v-for="s in work.skills" :key="s.label" class="py-4 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-6">
          <dt class="font-sans font-medium text-secondary-700 dark:text-secondary-200">{{ s.label }}</dt>
          <dd class="mt-1 sm:mt-0 font-sans text-secondary-600 dark:text-secondary-300">{{ s.items }}</dd>
        </div>
      </dl>
    </section>

    <section class="container max-w-3xl pt-8 pb-20" aria-labelledby="education">
      <h2 id="education" :class="sectionLabel">Education</h2>
      <ul class="mt-5 space-y-5">
        <li v-for="e in work.education" :key="e.degree">
          <p class="font-serif text-xl font-semibold text-secondary-800 dark:text-secondary-100">{{ e.degree }}</p>
          <p class="font-sans text-secondary-600 dark:text-secondary-300">{{ e.school }}</p>
          <p v-if="e.note" class="mt-1 font-serif italic text-secondary-600 dark:text-secondary-300">{{ e.note }}</p>
        </li>
      </ul>
      <p class="mt-8 font-sans text-secondary-600 dark:text-secondary-300">
        <span class="font-medium text-secondary-700 dark:text-secondary-200">Languages:</span>
        {{ work.languages }}
      </p>
    </section>

    <GetInTouch>
      Want the full CV, or to talk about a team or a problem? Email me and I'll send a current copy.
    </GetInTouch>
  </div>
</template>

<script setup lang="ts">
const title = 'Work: Subodh Dahal, engineering manager'
const description =
  'Experience, skills and education of Subodh Dahal, an engineering manager who leads product and platform teams and stays close to the code.'
const path = '/work/'
const sectionLabel =
  'font-serif text-3xl font-bold text-secondary-800 dark:text-secondary-100 scroll-mt-24'
const anchors = [
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'contact', label: 'Contact' },
]

const { data: work } = await useWork()

useHead({
  title,
  link: [{ rel: 'canonical', href: `https://subodhdahal.com${path}` }],
})

useSeoMeta({
  title,
  description,
  ogTitle: title,
  ogDescription: description,
  ogImage: '/images/me.jpg',
  ogUrl: `https://subodhdahal.com${path}`,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
})

useSchemaOrg([
  defineWebPage({
    '@type': 'ProfilePage',
    name: title,
    description,
    mainEntity: { '@id': 'https://subodhdahal.com/#identity' },
  }),
  defineBreadcrumb({
    itemListElement: [
      { name: 'Home', item: 'https://subodhdahal.com/' },
      { name: 'Work', item: `https://subodhdahal.com${path}` },
    ],
  }),
])
</script>

