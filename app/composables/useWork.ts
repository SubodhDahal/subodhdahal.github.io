// Professional profile from content/work.yaml, shared by the home page and /work/.
export function useWork() {
  return useAsyncData('work', () => queryCollection('work').first())
}
