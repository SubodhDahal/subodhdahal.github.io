<template>
  <div>
    <div class="relative overflow-hidden bg-gradient-to-br from-secondary-100 to-secondary-200 dark:from-secondary-800 dark:to-secondary-900" id="homepage-header">
      <!-- Background Pattern -->
      <div class="absolute inset-0 opacity-30 dark:opacity-10 dark:invert background-pattern"></div>

      <div class="container relative">
        <!-- Two Column Layout -->
        <div class="md:flex md:items-center md:justify-between md:gap-12 min-h-[60vh] py-14">
          <!-- Left Column: Content -->
          <div class="w-full md:w-3/5 space-y-6">
            <div class="animate-fade-in space-y-5">
              <h1 class="heading">
                Hi! I'm <NuxtLink to="/#about" class="hover-highlight">Subodh Dahal</NuxtLink>
              </h1>
              <p class="font-serif text-3xl md:text-4xl font-bold text-secondary-800 dark:text-secondary-50 leading-tight tracking-tight">
                {{ work?.headline }}
              </p>
              <p class="font-serif text-lg md:text-xl text-secondary-600 dark:text-secondary-200 leading-relaxed max-w-xl">
                {{ work?.intro }}
              </p>
              <p class="font-sans text-sm md:text-base text-secondary-500 dark:text-secondary-400">
                From Bhaktapur<span class="mx-2 text-secondary-300 dark:text-secondary-600" aria-hidden="true">·</span>Based in Stuttgart
              </p>
              <p class="flex flex-wrap gap-x-8 font-sans text-base md:text-lg">
                <NuxtLink to="/work/" class="link-hit text-primary-700 dark:text-primary-300">
                  <span class="link-underline">My work</span><span aria-hidden="true">&nbsp;→</span>
                </NuxtLink>
                <NuxtLink to="/#contact" class="link-hit text-primary-700 dark:text-primary-300">
                  <span class="link-underline">Get in touch</span><span aria-hidden="true">&nbsp;→</span>
                </NuxtLink>
              </p>
            </div>

            <!-- Social Links -->
            <div class="animate-fade-in-delay">
              <SocialLinks :isHero="true" />
            </div>
          </div>

          <!-- Right Column: Image -->
          <div class="w-1/2 md:w-1/3 mx-auto md:mx-0 mt-8 md:mt-0 animate-fade-in">
            <div class="relative group">
                            <img
                src="/images/me.jpg"
                alt="Subodh Dahal"
                width="320"
                height="320"
                fetchpriority="high"
                class="relative rounded-full w-full h-auto transform transition-transform duration-500 hover:scale-[1.02]"
              />
            </div>
          </div>
        </div>
      </div>

    </div>
    <HomeSelectedWork v-if="work" :items="work.highlights" />
    <HomeHowILead v-if="work" :items="work.principles" />
    <div class="bg-white dark:bg-secondary-800 pt-20 pb-4">
      <div class="container">
        <div class="mb-8">
          <h2 class="text-3xl font-serif font-bold text-center text-secondary-800 dark:text-secondary-100">
            Recent writing
          </h2>
          <div class="w-24 h-1 bg-primary-500 mx-auto mt-4"></div>
        </div>
        <BlogPosts content="blog" :tags="[]" :quantity="3" :showDescription="false" />
        <div class="text-center mt-2">
          <NuxtLink to="/blog/" class="link-hit text-primary-700 dark:text-primary-300">
            <span class="link-underline">All articles</span><span aria-hidden="true">&nbsp;→</span>
          </NuxtLink>
        </div>
      </div>
    </div>
    <HomeOutsideWork />
    <AboutSection />
    <GetInTouch />
  </div>
</template>

<script setup lang="ts">
const title: string = 'Subodh Dahal: engineering leader who still ships'
const description: string = 'Subodh Dahal is an engineering manager in Stuttgart who leads product and platform teams, builds LLM features and agentic coding workflows, and stays hands-on.'
const image: string = '/images/me.jpg'
const path: string = '/'
const { data: work } = await useWork()
useHead({
  title,
  link: [
    {
      rel: 'canonical',
      href: `https://subodhdahal.com${path}`,
    },
    {
      rel: 'preload',
      as: 'image',
      href: image,
      fetchpriority: 'high',
    },
  ],
})

useSeoMeta({
  title: title,
  description: description,
  ogTitle: title,
  ogDescription: description,
  ogImage: image,
  ogUrl: `https://subodhdahal.com${path}`,
  twitterCard: 'summary_large_image',
  twitterTitle: title,
  twitterDescription: description,
  twitterImage: image
})
</script>

<style scoped lang="postcss">
.heading {
  font-family: 'Newsreader', Georgia, serif;
  font-weight: 700;
  @apply text-secondary-700 dark:text-secondary-50;
  font-size: 2.75rem;
  line-height: 1.05;
  text-wrap: balance;
  letter-spacing: -0.02em;
}

@media (min-width: 768px) {
  .heading {
    font-size: 4rem;
  }
}

/* Hero name "Subodh Dahal" — a heavier rose underline than the
   standard .link-underline. The line scales with the h1's font size
   (height: 0.15em) so it stays a noticeable mark on the home hero
   without ever being loud. Reserved for this one moment. */
.hover-highlight {
  @apply relative inline-block;
}

.hover-highlight::after {
  @apply absolute bottom-0 left-0 w-full scale-x-0 origin-bottom-right transition-transform duration-300 ease-out;
  content: '';
  height: 0.15em;
  @apply bg-primary-600 dark:bg-primary-400;
}

.hover-highlight:hover::after {
  @apply scale-x-100 origin-bottom-left;
}

@keyframes fadeIn {
  0% {
    opacity: 0;
    transform: translateY(30px);
  }
  100% {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in {
  animation: fadeIn 1s cubic-bezier(0.4, 0, 0.2, 1) forwards;
}

.animate-fade-in-delay {
  animation: fadeIn 1s cubic-bezier(0.4, 0, 0.2, 1) 0.4s forwards;
  opacity: 0;
}


.background-pattern {
  background-image: url('/images/bg.png');
  background-repeat: repeat;
  background-position: center;
}
</style>
