<template>
  <!-- Overrides @nuxtjs/mdc's ProseTable: wide tables scroll inside this
       wrapper instead of widening the page on small screens. -->
  <div class="prose-table-scroll">
    <table>
      <slot />
    </table>
  </div>
</template>

<style>
.prose-table-scroll {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  max-width: 100%;
}

/* Model names like `tarn-german-pii-gliner-base` shouldn't break mid-name;
   the wrapper scrolls instead. */
.prose-table-scroll td code {
  white-space: nowrap;
}
</style>
