/**
 * Seasonal promotion for the Christmas theme (Locksy 3.7.5, Pro).
 *
 * Two switches:
 *  - CHRISTMAS_THEME_RELEASED: flip to true once 3.7.5 is live in the Chrome,
 *    Edge and Firefox stores. Until then nothing seasonal shows and theme
 *    counts stay at six, so the site never promises a theme people can't get.
 *  - The season window (1 December to 6 January), checked in the visitor's
 *    browser, so the promotion switches itself off without a rebuild.
 *
 * Preview before release: add ?preview=christmas to any URL.
 */
export const CHRISTMAS_THEME_RELEASED = false

/** Number of themes in the extension (Christmas adds one). */
export const THEME_COUNT = CHRISTMAS_THEME_RELEASED ? 7 : 6
export const THEME_COUNT_WORD = CHRISTMAS_THEME_RELEASED ? "Seven" : "Six"

/** True from 1 December to 6 January (local time). */
export function inChristmasSeason(now: Date = new Date()): boolean {
  const month = now.getMonth()
  const day = now.getDate()
  return (month === 11 && day >= 1) || (month === 0 && day <= 6)
}

/** Season label used to remember a dismissal ("2026" covers Dec 2026 – Jan 2027). */
export function christmasSeasonLabel(now: Date = new Date()): string {
  return String(now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear())
}

export const CHRISTMAS_PREVIEW_PARAM = "christmas"
