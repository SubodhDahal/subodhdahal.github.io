<template>
  <section class="bg-secondary-100 dark:bg-secondary-900 border-t border-secondary-200 dark:border-secondary-700" id="about">
    <div class="container pt-16 pb-20">
      <div class="mb-20 md:mb-28">
        <h2
          class="text-3xl font-serif font-bold text-center text-secondary-800 dark:text-secondary-100"
        >
          About me
        </h2>
        <div
          class="w-24 h-1 bg-primary-500 mx-auto mt-4"
        ></div>
      </div>

      <div class="max-w-3xl mx-auto mb-8 md:mb-10 text-center">
        <p class="font-serif italic font-semibold text-2xl md:text-3xl text-secondary-800 dark:text-secondary-100 leading-snug">
          I grew up in Bhaktapur and have been drawn to computers since I was a kid, because the possibilities seemed endless. That curiosity took me from a web agency I co-founded in Kathmandu to a master's in Kiel, where I studied machine learning, and into product engineering in Germany.
        </p>
      </div>

      <div class="max-w-3xl mx-auto mb-8 md:mb-10 text-center">
        <p class="font-serif italic text-lg md:text-xl text-secondary-600 dark:text-secondary-300 leading-relaxed">
          These days I lead engineering teams. What keeps me going is seeing how the work changes things for the people who use it, and helping engineers take full responsibility for what they build.
        </p>
      </div>

      <div class="max-w-3xl mx-auto mb-8 md:mb-10 text-center">
        <p class="font-serif italic text-lg md:text-xl text-secondary-600 dark:text-secondary-300 leading-relaxed">
          I believe companies that build on open source should give back where they can. We only grow by standing on the shoulders of giants. At home I run a small homelab to try things out and to keep tinkering.
        </p>
      </div>

      <div class="max-w-3xl mx-auto text-center">
        <p class="font-serif italic text-lg md:text-xl text-secondary-600 dark:text-secondary-300 leading-relaxed">
          Away from the screen, I hike, travel, and photograph the mountains and cities I pass through.
        </p>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
useSchemaOrg([
  {
    "@type": "ProfilePage",
    "@id": "https://subodhdahal.com/#about",
    url: "https://subodhdahal.com/#about",
    dateCreated: "2020-01-01T00:00:00+05:45",
    // The Person itself is declared once in app.vue.
    mainEntity: { "@id": "https://subodhdahal.com/#identity" },
  },
]);
</script>
