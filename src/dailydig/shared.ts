// What Daily Dig's game (game.ts) and its card on Today (components/
// DailyDigRitual.tsx) share. Kept apart from game.ts so Today doesn't load
// the game to draw its card.

export const DIG_KEY = "globalio_dailydig_v1"
export const DIG_PIC_KEY = "globalio_dailydig_pic"

/** Today's date where the player is: "2026-12-14". */
export const dayOf = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

/** The game's two faces: Rethink Sans and the hand-drawn Shantell Sans. */
export const DIG_FONTS = "https://fonts.googleapis.com/css2?family=Rethink+Sans:wght@500;600;700;800&family=Shantell+Sans:wght@500;700&display=swap"
export function loadDigFonts() {
  if (typeof document === "undefined" || document.querySelector(`link[href="${DIG_FONTS}"]`)) return
  const l = document.createElement("link"); l.rel = "stylesheet"; l.href = DIG_FONTS; document.head.append(l)
}

/** Questions in a day's dig. */
export const DIG_QUESTIONS = 5
