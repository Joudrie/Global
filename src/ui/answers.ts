/* Right and wrong answers, once a round is answered: sage marks the right
   answer and rust a wrong pick. The answer buttons are disabled by then,
   which takes them out of contrast checkers, but people still read them:
   - answerTone() gives a verdict's wash, ink and border: words and marks in
     the same hue, deepened (ink()) only as far as 4.5:1 on that wash, and the
     raw sage or rust border while it still makes 3:1 on the wash and on the
     paper (else the ink);
   - colour is never the only sign: gameUi's AnswerMark shows a check or a
     cross and says these words to screen readers (inside the button's name;
     a button named by aria-label adds answerWords()).
   Plain TypeScript, so the Node tests can check the numbers. */
import { T, tint, ink, over, contrast } from "./tokens"
import { t } from "../i18n"

export type Verdict = "right" | "wrong"
export const VERDICT_HUE: Record<Verdict, string> = { right: T.green, wrong: T.danger }
export const VERDICT_WORDS: Record<Verdict, string> = { right: "right answer", wrong: "wrong answer" }

/** A marked answer's colours on a `wash` of its hue (the default 13% most
 *  games use). A game whose right answer wears its own accent passes `hue`. */
export function answerTone(verdict: Verdict, wash = 0.13, hue: string = VERDICT_HUE[verdict]) {
  const under = over(hue, wash)
  const inked = ink(hue, under)
  const borderOk = contrast(hue, under) >= 3 && contrast(hue, T.bg) >= 3
  return { wash: tint(hue, wash), ink: inked, border: borderOk ? hue : inked }
}

/** ", right answer" for a button that names itself with aria-label. */
export const answerWords = (verdict: Verdict | null | undefined) => (verdict ? `, ${t(VERDICT_WORDS[verdict])}` : "")
