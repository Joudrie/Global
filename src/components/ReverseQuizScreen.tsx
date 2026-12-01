import { useState, useEffect, useRef } from "react"
import type { Question } from "../utils/quiz"
import { T, ACCENT, tint, ink } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { PrimaryButton, choiceLabel, AnswerMark, answerTone, answerWords } from "./gameUi"
import type { Verdict } from "./gameUi"
import { punct, t } from "../i18n"
import { nameOf } from "../i18n/places"

interface Props {
  questions: Question[]
  title: string
  onFinish: (answers: ("correct" | "wrong")[]) => void
  onBack: () => void
}

type AnswerState = "idle" | "correct" | "wrong"

export default function ReverseQuizScreen({ questions, title, onFinish, onBack }: Props) {
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState<("correct" | "wrong")[]>([])
  const [answerState, setAnswerState] = useState<AnswerState>("idle")
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null)
  const [animatingIdx, setAnimatingIdx] = useState<number | null>(null)

  const q = questions[idx]
  const accent = ACCENT.drill

  const animTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => () => { if (animTimer.current) clearTimeout(animTimer.current) }, [])

  const finished = useRef(false)

  const handleChoice = (choiceIdx: number) => {
    if (answerState !== "idle") return
    const isCorrect = choiceIdx === q.correctIndex
    setSelectedIdx(choiceIdx)
    setAnswerState(isCorrect ? "correct" : "wrong")
    setAnimatingIdx(choiceIdx)
    if (animTimer.current) clearTimeout(animTimer.current)
    animTimer.current = setTimeout(() => setAnimatingIdx(null), 500)
    setAnswers(prev => [...prev, isCorrect ? "correct" : "wrong"])
  }

  // Reset here rather than in an effect, so a double click's second click
  // finds no Next button; setIdx(idx + 1) makes a repeated call harmless.
  const handleNext = () => {
    if (answerState === "idle" || finished.current) return
    if (idx + 1 >= questions.length) {
      finished.current = true
      onFinish([...answers])
      return
    }
    setAnswerState("idle")
    setSelectedIdx(null)
    setAnimatingIdx(null)
    setIdx(idx + 1)
  }

  // Once answered: the right flag and a wrong pick are marked (gameUi's
  // answerTone and AnswerMark: readable colours, a check or a cross, words).
  const verdictOf = (i: number): Verdict | null => {
    if (answerState === "idle") return null
    if (i === q.correctIndex) return "right"
    if (i === selectedIdx && answerState === "wrong") return "wrong"
    return null
  }

  const borderColor = (i: number) => { const v = verdictOf(i); return v ? answerTone(v, 0.2).border : T.line }

  const overlayColor = (i: number) => { const v = verdictOf(i); return v ? answerTone(v, 0.2).wash : "transparent" }

  const animClass = (i: number) => {
    if (animatingIdx !== i) return ""
    return i === q.correctIndex ? "animate-correct-bounce" : "animate-wrong-shake"
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, minHeight: "100vh", color: T.text }}>
      <ScreenHeader title={t(title)} subtitle={`${idx + 1} / ${questions.length}`} onBack={onBack} />

      <div className="mx-5 mt-2 h-1.5 rounded-full overflow-hidden" style={{ background: T.line, zIndex: 1 }}>
        <div className="h-full rounded-full transition-all duration-500"
          style={{ width: `${(answers.length / questions.length) * 100}%`, background: accent }} />
      </div>

      <div className="flex-1 flex flex-col items-center px-5 py-5" style={{ zIndex: 1 }}>
        <div className="w-full max-w-sm mb-5 rounded-2xl p-5 text-center"
          style={{ background: T.surface, border: `1px solid ${T.line}` }}>
          <div className="text-xs font-semibold uppercase tracking-widest mb-2" style={{ color: ink(accent) }}>
            {t("Which flag belongs to...")}
          </div>
          <div className="text-3xl font-black geo-display" style={{ color: T.text }}>{nameOf(q.target)}</div>
          <div className="text-sm mt-1" style={{ color: T.muted }}>{t(q.target.region)}</div>
        </div>

        <div className="w-full max-w-sm grid grid-cols-2 gap-3 mb-4">
          {q.choices.map((choice, i) => (
            <button key={choice.code} onClick={() => handleChoice(i)} disabled={answerState !== "idle"}
              aria-label={answerState === "idle" ? choiceLabel(i, q.choices.length) : `${choiceLabel(i, q.choices.length)}${punct(":")} ${nameOf(choice)}${answerWords(verdictOf(i))}`}
              className={`rounded-xl overflow-hidden transition-all active:scale-95 ${animClass(i)}`}
              style={{
                border: `2.5px solid ${borderColor(i)}`,
                cursor: answerState !== "idle" ? "default" : "pointer",
                position: "relative",
                boxShadow: answerState !== "idle" && i === q.correctIndex ? `0 0 16px ${tint(T.green, 0.27)}` : "none",
              }}>
              <img src={choice.flagUrl} alt=""
                style={{ width: "100%", height: 90, objectFit: "contain", display: "block", background: T.surfaceHi }}
                onError={e => { (e.target as HTMLImageElement).style.opacity = "0.3" }} />
              <div style={{
                position: "absolute", inset: 0,
                background: overlayColor(i),
                display: "flex", alignItems: "center", justifyContent: "center",
                transition: "background 0.2s",
              }}>
                <AnswerMark verdict={verdictOf(i)} badge wash={0.2} style={{ width: 26, height: 26 }} />
              </div>
            </button>
          ))}
        </div>

        {answerState !== "idle" && (
          <div className="w-full max-w-sm mb-3 px-4 py-3 rounded-xl animate-slide-up"
            style={{
              background: T.surface,
              border: `1px solid ${tint(answerState === "correct" ? T.green : T.danger, 0.27)}`,
            }}>
            <div className="text-xs font-semibold" style={{ color: ink(answerState === "correct" ? T.green : T.danger, T.surface) }}>
              {answerState === "correct"
                ? t("✓ Correct — {name}", { name: nameOf(q.target) })
                : t("✗ That's {picked}. {name} is marked ✓", { picked: selectedIdx !== null ? nameOf(q.choices[selectedIdx]) : t("not it"), name: nameOf(q.target) })}
            </div>
          </div>
        )}

        {answerState !== "idle" && (
          <PrimaryButton onClick={handleNext} accent={accent} style={{ maxWidth: 384 }}>
            {idx + 1 >= questions.length ? t("See results →") : t("Next →")}
          </PrimaryButton>
        )}
      </div>
    </div>
  )
}
