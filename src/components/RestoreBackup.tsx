import { useRef, useState } from "react"
import type { ChangeEvent, ReactNode } from "react"
import { FileText } from "lucide-react"
import { T, ACCENT, tint } from "../ui/tokens"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import { readBackup, restoreBackup } from "../utils/backup"
import type { RestoreMode, RestoreResult } from "../utils/backup"
import { summarize, bestsRaised } from "../utils/mergeProgress"
import type { ProgressSummary, Snapshot } from "../utils/mergeProgress"
import { t, msg, num, punct } from "../i18n"

/* Restore, in three steps inside the Settings screen (no popup):
   1. paste a backup code or choose a backup file;
   2. combine it with this device (the default) or replace this device;
   3. see what changed, then combine another backup or finish (reloads).
   Nothing is written until step 2 is confirmed, and a bad code or file only
   shows a message. */

const ACC = ACCENT.learn
const MAX_FILE = 25 * 1024 * 1024 // far above any real backup; stops a wrong pick (a video) being read

type Step =
  | { at: "pick" }
  | { at: "choose"; backup: Snapshot; from: string }
  | { at: "done"; mode: RestoreMode; result: RestoreResult }

// Numbers as the language writes them ("5,000", "5.000"); the count stays a
// number for the plural, its written form goes in {count}.
const headline = (s: ProgressSummary) => t(["{count} flag learned, best streak {streak}", "{count} flags learned, best streak {streak}"],
  { n: s.flags, count: num(s.flags), streak: num(s.bestStreak) })

function Card({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section aria-label={label} className="mt-3"
      style={{ borderRadius: 16, padding: 16, background: T.surface, border: `1px solid ${T.line}`, display: "flex", flexDirection: "column", gap: 12 }}>
      {children}
    </section>
  )
}

const Title = ({ children }: { children: ReactNode }) => (
  <h3 className="geo-display" style={{ margin: 0, fontSize: 17, fontWeight: 700, lineHeight: 1.3, color: T.text }}>{children}</h3>
)
const Note = ({ children, color = T.muted }: { children: ReactNode; color?: string }) => (
  <p className="text-xs" style={{ margin: 0, lineHeight: 1.6, color }}>{children}</p>
)

function Option({ value, mode, onPick, title, badge, children }:
  { value: RestoreMode; mode: RestoreMode; onPick: (m: RestoreMode) => void; title: string; badge?: string; children: ReactNode }) {
  const on = value === mode
  const accent = value === "replace" ? T.danger : ACC
  return (
    <label style={{
      display: "flex", gap: 12, alignItems: "flex-start", padding: 12, borderRadius: 12, cursor: "pointer",
      background: on ? tint(accent, 0.08) : T.bg, border: `1px solid ${on ? accent : T.line}`,
    }}>
      <input type="radio" name="restore-mode" value={value} checked={on} onChange={() => onPick(value)}
        style={{ width: 18, height: 18, margin: "2px 0 0", flexShrink: 0, accentColor: accent }} />
      <span style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
        <span style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          <span className="text-sm font-semibold" style={{ color: T.text }}>{title}</span>
          {badge && <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 999, color: ACC, background: tint(ACC, 0.12), border: `1px solid ${tint(ACC, 0.3)}` }}>{badge}</span>}
        </span>
        <span className="text-xs" style={{ color: T.muted, lineHeight: 1.5 }}>{children}</span>
      </span>
    </label>
  )
}

/** Before → after lines for the confirmation; only what changed. */
function changes(r: RestoreResult): string[] {
  const a = summarize(r.before), b = summarize(r.after)
  const lines: string[] = []
  const line = (label: string, x: number, y: number) => { if (x !== y) lines.push(`${t(label)}${punct(":")} ${num(x)} → ${num(y)}`) }
  line(msg("Flags learned"), a.flags, b.flags)
  line(msg("Subdivision flags learned"), a.subs, b.subs)
  line(msg("Crowns"), a.crowns, b.crowns)
  line(msg("Best streak"), a.bestStreak, b.bestStreak)
  line(msg("Current streak"), a.streak, b.streak)
  line(msg("Daily Games played"), a.dailies, b.dailies)
  const raised = bestsRaised(r.before, r.after)
  if (raised) lines.push(t(["{count} best score raised", "{count} best scores raised"], { n: raised, count: num(raised) }))
  return lines
}

export default function RestoreBackup({ onClose }: { onClose: () => void }) {
  const [step, setStep] = useState<Step>({ at: "pick" })
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [reading, setReading] = useState(false)
  const [mode, setMode] = useState<RestoreMode>("combine")
  const [combined, setCombined] = useState(0) // backups brought in this visit
  const fileRef = useRef<HTMLInputElement>(null)

  const found = (backup: Snapshot, from: string) => { setError(""); setMode("combine"); setStep({ at: "choose", backup, from }) }

  const fromPaste = () => {
    const backup = readBackup(code)
    if (backup) found(backup, t("the pasted code"))
    else setError(t("That doesn’t look like a Globalio backup code. Make sure you copied all of it, starting with GLOBALIO1:"))
  }

  const fromFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // the same file can be chosen again
    if (!file) return
    setError("")
    if (file.size > MAX_FILE) { setError(t("That file is too big to be a Globalio backup. Choose the globalio-backup file you downloaded.")); return }
    setReading(true)
    let text = ""
    try { text = await file.text() } catch { /* unreadable: same message as a wrong file */ }
    setReading(false)
    const backup = readBackup(text)
    if (backup) found(backup, file.name)
    else setError(t("That file isn’t a Globalio backup. Choose the globalio-backup-….txt file you downloaded from Back up."))
  }

  const apply = (backup: Snapshot) => {
    const result = restoreBackup(backup, mode)
    if (!result) {
      setError(t("Couldn’t save to this device’s storage (it may be full or blocked), so nothing was changed."))
      return
    }
    setError("")
    if (mode === "combine") setCombined(c => c + 1)
    setCode("")
    setStep({ at: "done", mode, result })
  }

  const again = () => { setError(""); setCode(""); setStep({ at: "pick" }) }
  const errorLine = error && <div role="alert"><Note color={T.danger}>{error}</Note></div>

  if (step.at === "pick") return (
    <Card label={t("Restore a backup")}>
      <Title>{combined ? t("Combine another backup") : t("Restore a backup")}</Title>
      <Note>{t("Paste the code you copied when you backed up, or choose the backup file you downloaded (globalio-backup-….txt).")}</Note>
      <textarea className="pf-input" value={code} onChange={e => { setCode(e.target.value); setError("") }}
        aria-label={t("Backup code")} placeholder="GLOBALIO1:…" rows={3} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off"
        style={{
          width: "100%", resize: "vertical", padding: "8px 12px", borderRadius: 10, fontSize: 16, lineHeight: 1.4,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", wordBreak: "break-all",
          background: T.surfaceHi, border: `1px solid ${error ? T.danger : T.line}`, color: T.text,
        }} />
      {errorLine}
      <PrimaryButton accent={ACC} disabled={!code.trim()} onClick={fromPaste}>{t("Continue")}</PrimaryButton>
      <input ref={fileRef} type="file" accept=".txt,text/plain" onChange={fromFile} hidden />
      <SecondaryButton disabled={reading} aria-busy={reading} onClick={() => fileRef.current?.click()}>
        <FileText size={16} strokeWidth={1.7} color={reading ? T.dim : T.muted} absoluteStrokeWidth aria-hidden />
        {reading ? t("Reading file…") : t("Choose a backup file")}
      </SecondaryButton>
      <button onClick={onClose} className="text-xs font-semibold" style={{ alignSelf: "center", padding: "8px 16px", minHeight: 44, color: T.muted, background: "transparent", border: "none" }}>
        {combined ? t("Close") : t("Cancel")}
      </button>
    </Card>
  )

  if (step.at === "choose") {
    const s = summarize(step.backup)
    return (
      <Card label={t("Combine or replace")}>
        <Title>{t("Backup found")}</Title>
        <Note>
          {t("From {from}: {flags} · best streak {streak} · {dailies}", {
            from: step.from,
            flags: t(["{count} flag learned", "{count} flags learned"], { n: s.flags, count: num(s.flags) }),
            streak: num(s.bestStreak),
            dailies: t(["{count} Daily Game", "{count} Daily Games"], { n: s.dailies, count: num(s.dailies) }),
          })}
        </Note>
        <div role="radiogroup" aria-label={t("What to do with this backup")} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <Option value="combine" mode={mode} onPick={setMode} title={t("Combine with this device")} badge={t("Recommended")}>
            {t("Keeps the best of both — higher scores, every flag learned, longest streaks.")}
          </Option>
          <Option value="replace" mode={mode} onPick={setMode} title={t("Replace this device")}>
            {t("This device’s progress is swapped for the backup’s. Anything not in the backup is lost.")}
          </Option>
        </div>
        {errorLine}
        <PrimaryButton accent={mode === "replace" ? T.danger : ACC} onClick={() => apply(step.backup)}>
          {mode === "combine" ? t("Combine") : t("Replace this device’s progress")}
        </PrimaryButton>
        <SecondaryButton onClick={again}>{t("Back")}</SecondaryButton>
      </Card>
    )
  }

  const after = summarize(step.result.after)
  const lines = step.mode === "combine" ? changes(step.result) : []
  return (
    <Card label={t("Restore finished")}>
      <div role="status" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <Title>{step.mode === "combine" ? t("Combined: {summary}", { summary: headline(after) }) : t("Replaced: {summary}", { summary: headline(after) })}</Title>
        {step.mode === "combine" && (lines.length
          ? <ul className="text-xs" style={{ margin: 0, paddingLeft: 16, listStyle: "disc", color: T.muted, lineHeight: 1.7, fontVariantNumeric: "tabular-nums" }}>
              {lines.map(l => <li key={l}>{l}</li>)}
            </ul>
          : <Note>{t("This device already had everything in that backup, so nothing changed.")}</Note>)}
        {step.mode === "replace" && <Note>{t("This device now has the backup’s progress.")}</Note>}
        {combined > 1 && <Note>{t(["{count} backup combined so far.", "{count} backups combined so far."], { n: combined, count: num(combined) })}</Note>}
      </div>
      <PrimaryButton accent={ACC} onClick={() => window.location.reload()}>{t("Done")}</PrimaryButton>
      <SecondaryButton onClick={again}>{t("Combine another backup")}</SecondaryButton>
    </Card>
  )
}
