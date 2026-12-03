import { useEffect, useState } from "react"
import { CHANGELOG } from "../data/changelog"
import { REGISTRY } from "../ui/registry"
import { T, ACCENT, FONT, tint, ink, over } from "../ui/tokens"
import { ScreenHeader } from "./ui"
import { LineIcon } from "./icons"
import { gameFor, groupPatches, itemGame, loadSeen, markAllSeen, unseenFlags } from "../utils/patchNotes"
import { t, localShortDate } from "../i18n"
import { tr } from "../i18n/react"

// Screens an entry can link to: everything opened by its id (not the quiz launches).
const LINKABLE = REGISTRY.filter(r => !r.action)

function NewLabel({ text = t("New") }: { text?: string }) {
  return (
    <span style={{ flexShrink: 0, fontSize: 10, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase", lineHeight: 1,
      padding: "4px 8px", borderRadius: 999, color: ink(T.warm, over(T.warm, 0.1)), background: tint(T.warm, 0.1), border: `1px solid ${tint(T.warm, 0.35)}` }}>
      {text}
    </span>
  )
}

function Chevron({ open }: { open: boolean }) {
  return (
    <span className="codex-chev" aria-hidden style={{ transform: open ? "rotate(90deg)" : "none" }}>
      <LineIcon name="chevronright" size={16} color={T.dim} />
    </span>
  )
}

/* ── Patch notes: the changelog grouped by day, newest first. Everything
   starts closed: tap a day to see its list of updates, tap an update to read
   what changed. Days and updates the player hadn't read when the screen
   opened say New, and opening it counts as reading them all. A bullet that
   starts with a game's name ("Flag Bracket: …") links to that game. ───── */
// The subject stays English, so every request lands the same way; the
// prompt in the body is in the player's language.
const supportHref = () => "mailto:sjoudrie@gmail.com?subject=" + encodeURIComponent("Globalio: support or feature request") +
  "&body=" + encodeURIComponent(t("Something's not working, or a feature I'd like:") + "\n\n")

// "Play Flag Bracket", "Open Flag Studio": tools and You screens open.
const actionFor = (g: { tool?: boolean; tab?: string; title: string }) => g.tool || g.tab === "you"
  ? { word: t("Open"), label: t("Open {title}", { title: t(g.title) }) }
  : { word: t("Play"), label: t("Play {title}", { title: t(g.title) }) }

export default function PatchNotesScreen({ onBack, onPlay }: { onBack: () => void; onPlay: (id: string) => void }) {
  const [unseen] = useState(() => unseenFlags(CHANGELOG, loadSeen()))
  useEffect(() => { markAllSeen(CHANGELOG) }, [])
  const patches = groupPatches(CHANGELOG)
  const [openDays, setOpenDays] = useState<Set<string>>(() => new Set())
  const [openEntries, setOpenEntries] = useState<Set<number>>(() => new Set())
  const flip = <K,>(set: Set<K>, k: K) => { const next = new Set(set); if (!next.delete(k)) next.add(k); return next }
  const fresh = unseen.filter(Boolean).length

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <ScreenHeader title={t("Patch notes")} onBack={onBack}
        subtitle={fresh ? t(["{n} update you haven't read", "{n} updates you haven't read"], { n: fresh }) : t("Every change to Globalio, newest first")} />

      <div style={{ display: "flex", flexDirection: "column", gap: 12, padding: "4px 16px 40px" }}>
        {/* Contact support or ask for a feature — opens the mail app */}
        <a href={supportHref()} className="geo-tap"
          style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 48, padding: "12px 16px", borderRadius: 12,
            background: ink(ACCENT.play, T.onAccent), color: T.onAccent, textDecoration: "none", fontFamily: FONT.display, fontWeight: 700, fontSize: 15 }}>
          <LineIcon name="mail" size={16} color={T.onAccent} strokeWidth={1.8} /> {t("Contact support or request a feature")}
        </a>
        {patches.map(p => {
          const open = openDays.has(p.date)
          const newHere = p.entries.filter(e => unseen[e.index]).length
          return (
            <section key={p.date} className="geo-note" style={{ borderRadius: 12, overflow: "hidden" }}>
              <h2 style={{ margin: 0 }}>
                <button onClick={() => setOpenDays(s => flip(s, p.date))} aria-expanded={open} aria-controls={`patch-${p.date}`} className="geo-row"
                  style={{ width: "100%", minHeight: 52, display: "flex", alignItems: "center", gap: 8, padding: "8px 16px", border: "none", textAlign: "left", cursor: "pointer" }}>
                  {/* Date over count: side by side, the count wrapped under the
                      date on narrow phones with its "·" left dangling. */}
                  <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                    <span className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text, whiteSpace: "nowrap" }}>{localShortDate(p.date)}</span>
                    <span style={{ fontFamily: FONT.mono, fontWeight: 400, fontSize: 12, color: T.muted, whiteSpace: "nowrap" }}>{t(["{n} update", "{n} updates"], { n: p.entries.length })}</span>
                  </span>
                  {newHere > 0 && !open && <NewLabel text={t("{n} new", { n: newHere })} />}
                  <Chevron open={open} />
                </button>
              </h2>

              {open && (
                <ul id={`patch-${p.date}`} style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {p.entries.map(({ entry, index }) => {
                    const expanded = openEntries.has(index)
                    const game = gameFor(entry.title, LINKABLE)
                    return (
                      <li key={index} style={{ borderTop: `1px solid ${T.line}` }}>
                        <button onClick={() => setOpenEntries(s => flip(s, index))} aria-expanded={expanded} className="geo-row"
                          style={{ width: "100%", minHeight: 48, display: "flex", alignItems: "center", gap: 8, padding: "12px 16px", border: "none", textAlign: "left", cursor: "pointer" }}>
                          <span style={{ flex: 1, minWidth: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.4, color: T.text }}>{entry.title}</span>
                          {unseen[index] && <NewLabel />}
                          <Chevron open={expanded} />
                        </button>
                        {expanded && (
                          <div style={{ padding: "0 16px 16px" }}>
                            <ul style={{ listStyle: "disc", margin: 0, paddingLeft: 16, display: "flex", flexDirection: "column", gap: 8,
                              color: T.muted, fontSize: 13, lineHeight: 1.55 }}>
                              {entry.items.map((item, k) => {
                                const about = itemGame(item, LINKABLE)
                                if (!about) return <li key={k}>{item}</li>
                                return (
                                  <li key={k}>
                                    <strong style={{ color: T.text, fontWeight: 600 }}>{about.name}:</strong> {about.rest}{" "}
                                    <button onClick={() => onPlay(about.game.id)} className="geo-tap"
                                      aria-label={actionFor(about.game).label}
                                      style={{ display: "inline", padding: 0, border: "none", background: "none", cursor: "pointer",
                                        fontWeight: 600, fontSize: 13, color: ACCENT[about.game.accent], textDecoration: "underline" }}>
                                      {actionFor(about.game).word}<span aria-hidden> →</span>
                                    </button>
                                  </li>
                                )
                              })}
                            </ul>
                            {game && (
                              <button onClick={() => onPlay(game.id)} className="geo-tap"
                                style={{ marginTop: 12, minHeight: 36, display: "inline-flex", alignItems: "center", gap: 4, padding: "8px 16px", borderRadius: 999,
                                  fontFamily: FONT.display, fontWeight: 700, fontSize: 13, color: ACCENT[game.accent],
                                  background: tint(ACCENT[game.accent], 0.1), border: `1px solid ${tint(ACCENT[game.accent], 0.4)}`, cursor: "pointer" }}>
                                {actionFor(game).label} <span aria-hidden>→</span>
                              </button>
                            )}
                          </div>
                        )}
                      </li>
                    )
                  })}
                </ul>
              )}
            </section>
          )
        })}

        <p style={{ margin: "8px 0 0", textAlign: "center", fontSize: 12, color: T.muted }}>
          {tr("Every update on one page: {link}", { link: <a href="/whats-new/" style={{ color: T.text, fontWeight: 600, textDecoration: "underline" }}>{t("What's new")}</a> })}
        </p>
      </div>
    </div>
  )
}
