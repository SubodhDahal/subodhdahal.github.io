<script setup lang="ts">
// Research-paper citations in blog posts: a superscript link to "#ref-N" shows
// that reference in a popover on hover or keyboard focus. The popover copies the
// rendered list item, so the reference keeps its italics and links, and the
// reader can move the pointer into it to click a link. On touch screens the first
// tap opens the popover and a second tap follows the link to the reference list.
//
// Markdown side: `text<sup><a href="#ref-3">3</a></sup>` in the prose, and
// `3. <span id="ref-3"></span>Author (Year). *Title.*` in the reference list.

const props = defineProps<{ root: HTMLElement | null }>()

const open = ref(false)
const html = ref('')
const number = ref('')
const style = ref<Record<string, string>>({})
const popover = ref<HTMLElement | null>(null)
let anchor: HTMLAnchorElement | null = null
let hideTimer: ReturnType<typeof setTimeout> | undefined

const GAP = 8
const MARGIN = 12

function citationFrom(target: EventTarget | null): HTMLAnchorElement | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLAnchorElement>('a[href^="#ref-"]')
}

function referenceHtml(link: HTMLAnchorElement): string | null {
  const id = decodeURIComponent(link.hash.slice(1))
  const item = document.getElementById(id)?.closest('li')
  if (!item) return null
  const copy = item.cloneNode(true) as HTMLElement
  copy.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id'))
  return copy.innerHTML.trim()
}

async function show(link: HTMLAnchorElement) {
  clearTimeout(hideTimer)
  const content = referenceHtml(link)
  if (!content) return
  anchor = link
  html.value = content
  number.value = link.textContent?.trim() ?? ''
  open.value = true
  await nextTick()
  place()
}

function place() {
  if (!anchor || !popover.value) return
  const a = anchor.getBoundingClientRect()
  const p = popover.value.getBoundingClientRect()
  const vw = document.documentElement.clientWidth
  const left = Math.min(Math.max(a.left + a.width / 2 - p.width / 2, MARGIN), vw - p.width - MARGIN)
  const above = a.top - GAP - p.height >= MARGIN
  const top = above ? a.top - GAP - p.height : a.bottom + GAP
  style.value = {
    left: `${left + window.scrollX}px`,
    top: `${top + window.scrollY}px`,
  }
}

function hide() {
  clearTimeout(hideTimer)
  open.value = false
  anchor = null
}

function keepOpen() {
  clearTimeout(hideTimer)
}

function onPopoverLeave(e: PointerEvent) {
  if (e.pointerType !== 'touch') hideSoon()
}

function hideSoon() {
  clearTimeout(hideTimer)
  hideTimer = setTimeout(hide, 150)
}

function onPointerOver(e: PointerEvent) {
  if (e.pointerType === 'touch') return
  const link = citationFrom(e.target)
  if (link) show(link)
}

function onPointerOut(e: PointerEvent) {
  if (e.pointerType === 'touch') return
  if (citationFrom(e.target) && !popover.value?.contains(e.relatedTarget as Node)) hideSoon()
}

function onFocusIn(e: FocusEvent) {
  const link = citationFrom(e.target)
  if (link) show(link)
}

function onFocusOut(e: FocusEvent) {
  if (citationFrom(e.target)) hideSoon()
}

// Touch: first tap previews, a second tap on the same citation jumps.
// The tap also focuses the link, which opens the popover before the click
// arrives, so "already open" is read at pointerdown.
let lastPointer = ''
let openBeforeTap = false
function onPointerDown(e: PointerEvent) {
  lastPointer = e.pointerType
  const link = citationFrom(e.target)
  openBeforeTap = !!link && open.value && anchor === link
}
function onClick(e: MouseEvent) {
  const link = citationFrom(e.target)
  if (!link || lastPointer !== 'touch' || openBeforeTap) return
  // NuxtLink navigates hash links even when the click is cancelled, so the event
  // must not reach the link at all.
  e.preventDefault()
  e.stopPropagation()
  show(link)
}

function onDocumentPointerDown(e: PointerEvent) {
  if (!open.value) return
  const t = e.target as Node
  if (popover.value?.contains(t) || anchor?.contains(t)) return
  hide()
}

function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) hide()
}

// Capture phase, so the touch preview can stop the click before it reaches the
// link's own router handler (prose links render as NuxtLink).
const listeners: [string, EventListener][] = [
  ['pointerover', onPointerOver as EventListener],
  ['pointerout', onPointerOut as EventListener],
  ['focusin', onFocusIn as EventListener],
  ['focusout', onFocusOut as EventListener],
  ['pointerdown', onPointerDown as EventListener],
  ['click', onClick as EventListener],
]

watch(
  () => props.root,
  (root, previous) => {
    for (const [type, fn] of listeners) previous?.removeEventListener(type, fn, true)
    for (const [type, fn] of listeners) root?.addEventListener(type, fn, true)
  },
  { immediate: true },
)

onMounted(() => {
  document.addEventListener('pointerdown', onDocumentPointerDown)
  document.addEventListener('keydown', onKeydown)
  window.addEventListener('resize', hide)
})

onBeforeUnmount(() => {
  clearTimeout(hideTimer)
  for (const [type, fn] of listeners) props.root?.removeEventListener(type, fn, true)
  document.removeEventListener('pointerdown', onDocumentPointerDown)
  document.removeEventListener('keydown', onKeydown)
  window.removeEventListener('resize', hide)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="citation">
      <div
        v-if="open"
        ref="popover"
        role="note"
        :aria-label="`Reference ${number}`"
        class="citation-popover absolute z-50 w-[min(24rem,calc(100vw-1.5rem))] rounded-lg border border-secondary-200 bg-white px-4 py-3 font-sans text-sm leading-relaxed text-secondary-700 dark:border-secondary-700 dark:bg-secondary-800 dark:text-secondary-200"
        :style="style"
        @pointerenter="keepOpen"
        @pointerleave="onPopoverLeave"
      >
        <span class="mr-1.5 font-medium text-secondary-500 tabular-nums dark:text-secondary-400">{{ number }}.</span>
        <!-- eslint-disable-next-line vue/no-v-html -- copied from this post's own rendered reference list -->
        <span v-html="html" />
      </div>
    </Transition>
  </Teleport>
</template>

<style>
.citation-popover a {
  color: var(--color-primary-700);
  text-decoration: underline;
  text-underline-offset: 2px;
  transition: color 200ms;
}
.citation-popover a:hover {
  color: var(--color-primary-600);
}
.dark .citation-popover a {
  color: var(--color-primary-300);
}
.dark .citation-popover a:hover {
  color: var(--color-primary-400);
}
.citation-popover code {
  font-size: 0.875em;
}

.citation-enter-active,
.citation-leave-active {
  transition: opacity 150ms cubic-bezier(0.16, 1, 0.3, 1);
}
.citation-enter-from,
.citation-leave-to {
  opacity: 0;
}
@media (prefers-reduced-motion: reduce) {
  .citation-enter-active,
  .citation-leave-active {
    transition: none;
  }
}
</style>
