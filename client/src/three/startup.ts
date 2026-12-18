// Opt in before loading the page (tools/verification/region-performance.mjs).
// Keep these marks local and out of ordinary players' performance buffers.
export function profiling() {
  return (globalThis as { __CAMWALK_PROFILE__?: boolean }).__CAMWALK_PROFILE__
}

export function startupMark(name: string) {
  if (profiling()) performance.mark('camwalk:' + name)
}
