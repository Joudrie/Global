// Today's "Today's flag brief" card asks App to open Flag Studio on the day's
// design brief (src/App.tsx). Its own tiny module, so App doesn't carry the
// brief's themes and rules (src/utils/designBrief.ts) in the home screen's bundle.
export const BRIEF_EVENT = "globalio:flag-brief"

export function openTodaysBrief() {
  try { window.dispatchEvent(new Event(BRIEF_EVENT)) } catch { /* not a browser */ }
}
