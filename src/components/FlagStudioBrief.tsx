// Flag Studio's Daily Design Brief card, at the top of Edit: today's theme
// and its rules as a checklist that ticks itself as the flag changes
// (src/utils/designBriefCheck.ts). Folded to one line unless the studio was
// opened for the brief (Today's card, ?play=flagstudio&brief=1). "Start this
// brief" lays down a blank layout as one undo step; once every rule is met,
// "Brief done!" offers Save and Share. No motion: it only changes when the
// player does something.
import { Check, ChevronDown, Circle, CircleCheck, Flame, ListChecks, PencilRuler, Save } from "lucide-react"
import { T, ACCENT, tint } from "../ui/tokens"
import { SecondaryButton, ShareResultButton } from "./gameUi"
import { briefDay, ruleKey, ruleText } from "../utils/designBrief"
import type { Brief } from "../utils/designBrief"
import type { SaveState } from "../utils/flagStudio"
import { t } from "../i18n"

const ACC = ACCENT.play

interface Props {
  brief: Brief
  /** Whether each rule is met, in the brief's order. */
  met: boolean[]
  open: boolean
  onToggle: () => void
  /** Done today already (on this flag or another). */
  doneToday: boolean
  /** This flag meets the brief and it counts: the "Brief done!" state. */
  complete: boolean
  /** Briefs done on consecutive days, today's included. */
  streak: number
  onStart: () => void
  /** The flag is the one "Start this brief" laid down (changed or not): it offers a fresh one. */
  started: boolean
  /** "a blank Nordic cross layout". */
  startName: string
  saveState: SaveState
  onSave: () => void
  shareText: string
}

export default function FlagStudioBrief({ brief, met, open, onToggle, doneToday, complete, streak, onStart, started, startName, saveState, onSave, shareText }: Props) {
  const n = brief.rules.length
  const count = met.filter(Boolean).length
  return (
    <section className="fs-brief" aria-labelledby="fs-brief-title">
      <style>{CSS}</style>
      <button className="fs-brief-head" aria-expanded={open} aria-controls={open ? "fs-brief-body" : undefined} onClick={onToggle}>
        <span className="fs-brief-icon" aria-hidden="true"><ListChecks size={16} /></span>
        <span className="fs-brief-titles">
          <span className="fs-brief-eyebrow">{t("Today's brief · {date}", { date: briefDay(brief.date) })}</span>
          <b id="fs-brief-title">{brief.theme.title}</b>
        </span>
        {doneToday
          ? <span className="fs-brief-count done"><Check size={14} strokeWidth={2.5} aria-hidden="true" />{t("Done")}</span>
          : <span className="fs-brief-count"><span aria-hidden="true">{count}/{n}</span><span className="sr-only">, {t("{n} of {total} rules met", { n: count, total: n })}</span></span>}
        <ChevronDown size={16} className={`fs-brief-chev${open ? " open" : ""}`} aria-hidden="true" />
      </button>
      {/* Told as the checklist ticks, folded or not. */}
      <span className="sr-only" aria-live="polite">{t("{n} of {total} rules met", { n: count, total: n })}</span>
      {open && (
        <div id="fs-brief-body" className="fs-brief-body">
          <ul className="fs-brief-rules">
            {brief.rules.map((r, i) => {
              const rule = ruleText(r)
              return (
                <li key={ruleKey(r)} className={met[i] ? "ok" : undefined}>
                  {met[i] ? <CircleCheck size={18} color={T.green} aria-hidden="true" /> : <Circle size={18} color={T.muted} aria-hidden="true" />}
                  <span>
                    {rule.text}<span className="sr-only">{met[i] ? t(": done") : t(": not yet")}</span>
                    <small>{rule.where}</small>
                  </span>
                </li>
              )
            })}
          </ul>
          {complete ? (
            <div className="fs-brief-done">
              <div className="fs-brief-cheer" role="status">
                <CircleCheck size={20} color={T.green} aria-hidden="true" />
                <b>{t("Brief done!")}</b>
                {streak >= 2 && <span><Flame size={14} color={T.amber} aria-hidden="true" />{t("{n} days in a row", { n: streak })}</span>}
              </div>
              <div className="fs-brief-actions">
                <SecondaryButton onClick={onSave} disabled={saveState === "saved"}>
                  {saveState === "saved" ? <Check size={18} color={T.green} aria-hidden="true" /> : <Save size={18} aria-hidden="true" />}
                  {saveState === "saved" ? t("Saved") : saveState === "changed" ? t("Save changes") : t("Save it")}
                </SecondaryButton>
                <ShareResultButton text={shareText} share={{ id: "flagstudio", title: "Flag Studio" }} primary accent={ACC} />
              </div>
            </div>
          ) : (
            <div className="fs-brief-start">
              <button className="fs-secondary" onClick={onStart}><PencilRuler size={16} aria-hidden="true" />{started ? t("Start over") : t("Start this brief")}</button>
              <span>{started ? t("Puts a fresh copy of {start} on the flag. Undo brings this one back.", { start: startName }) : t("Puts {start} on the flag, named for the brief. Undo brings this flag back.", { start: startName })}</span>
            </div>
          )}
        </div>
      )}
    </section>
  )
}

const CSS = `
.fs-brief { border: 1px solid ${T.line}; border-radius: 12px; background: ${T.bg}; overflow: hidden; }
.fs-brief-head { display: flex; align-items: center; gap: 12px; width: 100%; min-height: 56px; padding: 8px 12px; border: 0; background: transparent; color: ${T.text}; text-align: left; cursor: pointer; transition: background-color .15s ease; }
.fs-brief-head:hover { background: ${T.surfaceHi}; }
.fs-brief-head:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: -2px; }
.fs-brief-icon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: 8px; color: ${ACC}; background: ${tint(ACC, 0.12)}; border: 1px solid ${tint(ACC, 0.34)}; }
.fs-brief-titles { flex: 1; min-width: 0; display: grid; gap: 2px; }
.fs-brief-eyebrow { font-size: 11px; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; color: ${T.muted}; }
.fs-brief-titles b { font-size: 14px; font-weight: 700; line-height: 1.3; }
.fs-brief-count { flex: none; display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; color: ${T.muted}; font-variant-numeric: tabular-nums; }
.fs-brief-count.done { color: ${T.green}; }
.fs-brief-chev { flex: none; color: ${T.muted}; }
.fs-brief-chev.open { transform: rotate(180deg); }
.fs-brief-body { display: grid; gap: 12px; padding: 4px 12px 12px; }
.fs-brief-rules { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.fs-brief-rules li { display: flex; gap: 8px; align-items: flex-start; font-size: 13px; line-height: 1.35; color: ${T.text}; }
.fs-brief-rules li > svg { flex: none; margin-top: -1px; }
.fs-brief-rules li > span { display: grid; gap: 2px; min-width: 0; }
.fs-brief-rules small { font-size: 12px; color: ${T.muted}; }
.fs-brief-start { display: grid; gap: 8px; }
.fs-brief-start > span { font-size: 12px; color: ${T.muted}; line-height: 1.4; }
.fs-brief-done { display: grid; gap: 12px; padding-top: 12px; border-top: 1px solid ${T.line}; }
.fs-brief-cheer { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; }
.fs-brief-cheer b { font-size: 16px; color: ${T.text}; }
.fs-brief-cheer span { display: inline-flex; align-items: center; gap: 4px; margin-left: auto; font-size: 12px; font-weight: 600; color: ${T.muted}; }
/* Save and Share side by side when there's room for both labels, else one above the other. */
.fs-brief-actions { display: grid; grid-template-columns: repeat(auto-fit, minmax(148px, 1fr)); gap: 8px; align-items: start; }
@media (prefers-reduced-motion: reduce) { .fs-brief-head { transition: none; } }
`
