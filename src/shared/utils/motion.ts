/** Signatures restart entry when data changes, never on tooltip/focus rerenders. */
export function motionKey(value: unknown) {
  return JSON.stringify(value)
}

export const fadeEntry = 'motion-safe:animate-fade-in'
export const growVertical = 'origin-bottom [transform-box:fill-box] motion-safe:animate-grow-y'
export const growHorizontal = 'origin-left motion-safe:animate-grow-x'
export const drawLine = 'motion-safe:animate-draw-line'

/** Two milliseconds per rendered pixel, bounded, then shortened by the requested 150 ms. */
export function chartDuration(length: number) {
  return Math.min(1600, Math.max(400, Math.round(length * 2))) - 150
}

/** Linear growth at a common pixel speed: shorter bars finish first. */
export function barDuration(duration: number, fraction: number) {
  return Math.max(1, Math.round(duration * fraction))
}
