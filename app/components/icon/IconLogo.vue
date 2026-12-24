<template>
  <!--
    SD monogram: one unbroken line on a 4-unit grid. The S bends have radius 2,
    the D bowl radius 4, and the gap between the letters equals the stroke.
    The foot of the S is rose, echoing the rule under page titles; it runs
    slightly under the slate path so no seam shows where they meet.
    public/favicon.svg uses the same shape in one color with a heavier stroke.
  -->
  <svg
    viewBox="-2 -2 22.5 12"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    stroke-width="1.5"
    class="logo stroke-secondary-700 dark:stroke-secondary-50"
  >
    <path d="M-.75 8H6.1" stroke="#F43F5E" />
    <path d="M6 8A2 2 0 0 0 6 4H2A2 2 0 0 1 2 0H14.5A4 4 0 0 1 14.5 8H11V3.25" />
  </svg>
</template>
