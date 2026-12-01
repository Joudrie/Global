import { useState, useEffect } from "react"
import { LANGUAGES, detectScript, scriptFont } from "../data/languages"
import type { LanguageRecord, Difficulty } from "../data/languages"
import { shuffleWithSeed } from "../utils/prng"
import { getChoices, languageName, noteFor } from "../utils/languageQuiz"
import { T, ACCENT, FONT, tint, ink, over } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { ResultCard, ResultHeader, ResultDots, PrimaryButton, SecondaryButton, HeaderStat, AnswerMark, answerTone } from "./gameUi"
import type { Verdict } from "./gameUi"
import { LineIcon } from "./icons"
import { t, msg } from "../i18n"

interface Props { onBack: () => void }

type Phase = "menu" | "quiz" | "result"

const ACC = ACCENT.play

// Historic-script webfonts (cuneiform, hieroglyphs, Gothic, Coptic) so ancient
// languages render on every device. Only this game needs them, so they load
// here, once, instead of on every page of the site.
const HISTORIC_FONTS = "https://fonts.googleapis.com/css2?family=Noto+Sans+Cuneiform&family=Noto+Sans+Egyptian+Hieroglyphs&family=Noto+Sans+Gothic&family=Noto+Sans+Coptic&display=swap"
function loadHistoricFonts() {
  if (document.querySelector(`link[href="${HISTORIC_FONTS}"]`)) return
  const link = document.createElement("link")
  link.rel = "stylesheet"
  link.href = HISTORIC_FONTS
  document.head.appendChild(link)
}

const DIFF_COLORS: Record<Difficulty, { bg: string; border: string; label: string }> = {
  easy:    { bg: tint(T.green, 0.12),  border: T.green,  label: msg("Easy") },
  medium:  { bg: tint(T.gold, 0.12),   border: T.gold,   label: msg("Medium") },
  hard:    { bg: tint(T.danger, 0.12), border: T.danger, label: msg("Hard") },
  extreme: { bg: tint(ACC, 0.12),      border: ACC,      label: msg("Extreme") },
}

export default function LanguageQuizScreen({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>("menu")
  const [difficulty, setDifficulty] = useState<Difficulty>("easy")
  const [questions, setQuestions] = useState<{ target: LanguageRecord; choices: LanguageRecord[] }[]>([])
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<("correct" | "wrong")[]>([])
  const [selected, setSelected] = useState<number | null>(null)
  const [showRoman, setShowRoman] = useState(false)
  useEffect(loadHistoricFonts, [])

  const TOTAL = 10

  const startQuiz = (diff: Difficulty) => {
    setDifficulty(diff)
    const pool = LANGUAGES.filter(l => l.difficulty === diff)
    const seed = Date.now().toString() + diff
    const shuffled = shuffleWithSeed(pool, seed).slice(0, TOTAL)
    // Distractors are drawn from the whole language set (preferring the same script),
    // not just this difficulty — so e.g. Classical Chinese sits next to Mandarin.
    const qs = shuffled.map((t, i) => ({ target: t, choices: getChoices(t, LANGUAGES, seed + i) }))
    setQuestions(qs)
    setIdx(0)
    setAnswers([])
    setSelected(null)
    setShowRoman(false)
    setPhase("quiz")
  }

  const q = questions[idx]

  useEffect(() => { setSelected(null); setShowRoman(false) }, [idx])

  const handleAnswer = (choiceIdx: number) => {
    if (selected !== null) return
    setSelected(choiceIdx)
    const correct = q.choices[choiceIdx].code === q.target.code
    setAnswers(prev => [...prev, correct ? "correct" : "wrong"])
  }

  const handleNext = () => {
    if (idx + 1 >= questions.length) { setPhase("result"); return }
    setIdx(i => i + 1)
  }

  const score = answers.filter(a => a === "correct").length

  if (phase === "menu") {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
        <ScreenHeader title={t("Guess the Language")} onBack={onBack} />
        <div className="flex-1 flex flex-col items-center justify-center px-5 gap-5" style={{ zIndex: 1, position: "relative" }}>
          <LineIcon name="language" size={56} color={ACC} strokeWidth={1.3} />
          <div className="text-center">
            <h2 className="text-xl mb-2" style={{ color: T.text, fontFamily: FONT.display, fontWeight: 800 }}>{t("Which language is this?")}</h2>
            <p className="text-sm" style={{ color: T.muted }}>{t("Read a sentence and identify the language from 4 choices.")}</p>
          </div>
          <div className="w-full max-w-sm space-y-3">
            {(["easy", "medium", "hard", "extreme"] as Difficulty[]).map(d => (
              <button key={d} onClick={() => startQuiz(d)}
                className="w-full py-4 px-5 rounded-2xl text-left transition-all active:scale-95 hover:brightness-95"
                style={{ background: DIFF_COLORS[d].bg, border: `1px solid ${tint(DIFF_COLORS[d].border, 0.4)}`, color: T.text }}>
                <div className="font-bold text-base flex items-center gap-2" style={{ fontFamily: FONT.display }}>
                  <span style={{ width: 9, height: 9, borderRadius: "50%", background: DIFF_COLORS[d].border, display: "inline-block" }} />
                  {t(DIFF_COLORS[d].label)}
                </div>
                <div className="text-xs mt-0.5" style={{ color: ink(T.muted, over(DIFF_COLORS[d].border, 0.12)) }}>
                  {d === "easy" && t("Major world languages — Spanish, French, Mandarin…")}
                  {d === "medium" && t("Familiar but tricky — Polish, Greek, Hebrew…")}
                  {d === "hard" && t("Obscure & similar-looking — Basque, Georgian, Welsh…")}
                  {d === "extreme" && t("Ancient & dead languages — Latin, Sanskrit, Gothic…")}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    )
  }

  if (phase === "result") {
    const total = questions.length || TOTAL
    const pct = Math.round((score / total) * 100)
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
        <ScreenHeader title={t("Guess the Language")} subtitle={t("Results · {level}", { level: t(DIFF_COLORS[difficulty].label) })} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8 flex flex-col gap-3" style={{ zIndex: 1, position: "relative" }}>
          <ResultCard share={{ score, total, details: [t(DIFF_COLORS[difficulty].label)], rounds: answers.map(a => a === "correct") }}>
            <ResultHeader icon={pct >= 80 ? "trophy" : pct >= 50 ? "check" : "codex"} accent={pct >= 80 ? T.gold : ACC}
              title={t("{n} of {total} languages", { n: score, total })} score={t("{pct}% correct", { pct })} />
            <ResultDots results={answers.map(a => a === "correct")} />
          </ResultCard>
          <PrimaryButton onClick={() => startQuiz(difficulty)} accent={ACC}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={() => setPhase("menu")}>{t("Change difficulty")}</SecondaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  if (!q) return null

  const answered = selected !== null
  const correctIdx = q.choices.findIndex(c => c.code === q.target.code)
  const diff = DIFF_COLORS[difficulty]

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <ScreenHeader title={t("Guess the Language")} subtitle={t(DIFF_COLORS[difficulty].label)} onBack={onBack}
        right={<HeaderStat accent={diff.border}>{idx + 1} / {questions.length}</HeaderStat>} />

      <div className="mx-5 mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: T.line, zIndex: 1 }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(answers.length / questions.length) * 100}%`, background: diff.border }} />
      </div>

      <div className="flex-1 flex flex-col px-5 py-4" style={{ zIndex: 1, position: "relative" }}>
        <div className="rounded-2xl p-5 mb-4"
          style={{ background: T.surface, border: `1px solid ${tint(diff.border, 0.3)}` }}>
          <div className="text-xs font-semibold uppercase tracking-widest mb-3 flex items-center gap-1.5" style={{ color: ink(diff.border, T.surface) }}>
            <LineIcon name="language" size={13} color={diff.border} /> {t("What language is this?")}
          </div>
          <p className="text-xl leading-relaxed font-semibold" style={{
            color: T.text,
            fontFamily: (showRoman && !q.target.isLatinScript) ? undefined : scriptFont(detectScript(q.target.sample)),
          }}>
            {showRoman && !q.target.isLatinScript ? q.target.romanized : q.target.sample}
          </p>
          {!q.target.isLatinScript && (
            <button onClick={() => setShowRoman(s => !s)}
              className="mt-3 text-xs px-3 py-1 rounded-full transition-all active:scale-95"
              style={{ background: tint(ACC, 0.12), color: ink(ACC, over(ACC, 0.12)), border: `1px solid ${tint(ACC, 0.3)}` }}>
              {showRoman ? t("Show original script") : t("Aa Show Latin alphabet")}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          {q.choices.map((choice, i) => {
            // Marked once answered: readable colours, a check or a cross, words (gameUi).
            const verdict: Verdict | null = !answered ? null : i === correctIdx ? "right" : i === selected ? "wrong" : null
            const tone = verdict && answerTone(verdict)
            return (
              <button key={choice.code} onClick={() => handleAnswer(i)} disabled={answered}
                className="py-4 px-3 rounded-xl font-semibold text-sm transition-all active:scale-95"
                style={{ background: tone ? tone.wash : T.surface, border: `1.5px solid ${tone ? tone.border : T.line}`, color: tone ? tone.ink : T.text, cursor: answered ? "default" : "pointer" }}>
                {/* German names run long ("Altkirchenslawisch"): they break with a hyphen rather than spill. */}
                <div className="flex items-center justify-center gap-1.5" style={{ fontSize: 14, fontWeight: 700 }}>
                  <span style={{ minWidth: 0, hyphens: "auto", overflowWrap: "break-word" }}>{languageName(choice)}</span><AnswerMark verdict={verdict} size={14} />
                </div>
              </button>
            )
          })}
        </div>

        {answered && (
          <div className="rounded-xl p-4 mb-4 animate-slide-up"
            style={{ background: T.surface, border: `1px solid ${tint(selected === correctIdx ? T.green : T.danger, 0.4)}` }}>
            <div className="text-xs font-semibold mb-1" style={{ color: ink(selected === correctIdx ? T.green : T.danger, T.surface) }}>
              {selected === correctIdx ? t("✓ Correct — {language}", { language: languageName(q.target) }) : t("✗ That was {language}", { language: languageName(q.target) })}
            </div>
            <p className="text-sm" style={{ color: T.text }}>{noteFor(q.target)}</p>
          </div>
        )}

        {answered && (
          <PrimaryButton onClick={handleNext} accent={ACC}>
            {idx + 1 >= questions.length ? t("See results →") : t("Next →")}
          </PrimaryButton>
        )}
      </div>
    </div>
  )
}
