import { lazy, Suspense, useMemo, useState } from "react"
import type { ReactNode } from "react"
import { T, ACCENT, FONT, tint, ink } from "../ui/tokens"
import { LineIcon, CrownIcon } from "./icons"
import ProfileView, { CardTool, cardLink, fmt, playerData } from "./ProfileView"
import YouProfile, { useProfileTick } from "./YouProfile"
import AdBox from "./AdBox"
import { AD_SLOTS, SUPPORTER_LIVE, KOFI_URL } from "../ads"
import { FLAGS } from "../data/flags"
import { achievementById } from "../data/achievements"
import { groupsFor } from "../ui/registry"
import type { AppState } from "../utils/storage"
import { gameSnapshot } from "../utils/backup"
import { MAIN_KEY } from "../utils/mergeProgress"
import type { Snapshot } from "../utils/mergeProgress"
import { openSupporter } from "../utils/supporterNav"
import { accountsVisible, hasStoredSession, profilesVisible, SIGN_IN_ERROR, SIGN_IN_RETURN } from "../accounts"
import { useAccount } from "../account/useAccount"
import { nextQuests, questsOf, shownUnlocks, unlocksOf } from "../profile/achievements"
import QuestRow from "./QuestRow"
import { bestsList, statsOf } from "../profile/stats"
import { demoProfile } from "../profile/demo"
import { demoOn, leaveDemo } from "../profile/link"
import { t, msg, lang, locale } from "../i18n"
import { tr } from "../i18n/react"

/* The You tab: your profile first (./YouProfile.tsx), then Friends (signed
   in, once friends are available: ./Friends.tsx), the Quest log card (the
   next few achievements nearest to done, and See all), then one calm "Your
   progress" list (World mastery, Trophy shelf, Daily log, best scores,
   activity, the Collection tools and Gacha), a slim sign-in row while signed
   out (nothing once signed in: the sync status is in Settings), Find a player
   while profiles are on, and Support and Send feedback as small rows. With
   ?demo=1 the sample profile "Bob" shows first, labelled, and read-only. */

const FindPlayer = lazy(() => import("./FindPlayer"))
const FriendsSection = lazy(() => import("./Friends"))
const AccountCard = lazy(() => import("./AccountCard"))

const feedbackHref = () => "mailto:sjoudrie@gmail.com?subject=" + encodeURIComponent("Globalio feedback") +
  "&body=" + encodeURIComponent(t("What I love / what I'd change / an idea:") + "\n\n")

const CROWN_SETS = [
  { id: "world", label: msg("World") }, { id: "europe", label: msg("Europe") }, { id: "africa", label: msg("Africa") }, { id: "asia", label: msg("Asia") },
  { id: "americas", label: msg("Americas") }, { id: "oceania", label: msg("Oceania") }, { id: "middle-east", label: msg("Mid-East") },
]
const REGIONS = ["Europe", "Africa", "Asia", "Americas", "Middle East", "Oceania"] as const

const Loading = ({ text }: { text: string }) => (
  <div role="status" aria-busy="true" style={{ padding: "16px 0", fontSize: 13, color: T.muted }}>{text}</div>
)

const card = { borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` } as const

// ── Rows ────────────────────────────────────────────────────────────────────

function RowFace({ icon, title, value, end }: { icon: string; title: string; value?: ReactNode; end: ReactNode }) {
  return (
    <>
      <LineIcon name={icon} size={18} color={T.muted} />
      <span style={{ flex: 1, minWidth: 0, fontSize: 15, color: T.text, overflowWrap: "anywhere" }}>{title}</span>
      {value != null && <span style={{ flexShrink: 0, fontSize: 13, color: T.muted, fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{value}</span>}
      <span aria-hidden style={{ display: "flex", flexShrink: 0 }}>{end}</span>
    </>
  )
}

const rowStyle = { width: "100%", minHeight: 52, display: "flex", alignItems: "center", gap: 12, padding: "4px 12px", background: "transparent", border: "1px solid transparent", borderRadius: 12, textAlign: "left", cursor: "pointer", textDecoration: "none" } as const

/** A row that opens a screen. */
function NavRow({ icon, title, value, onClick }: { icon: string; title: string; value?: ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="pf-row" style={rowStyle}>
      <RowFace icon={icon} title={title} value={value} end={<LineIcon name="chevronright" size={16} color={T.dim} />} />
    </button>
  )
}

/** A row that folds open in place. */
function FoldRow({ icon, title, value, open, onToggle, children, id }: {
  icon: string; title: string; value?: ReactNode; open: boolean; onToggle: () => void; children: ReactNode; id: string
}) {
  return (
    <div>
      <button type="button" onClick={onToggle} aria-expanded={open} aria-controls={id} className="pf-row" style={rowStyle}>
        <RowFace icon={icon} title={title} value={value}
          end={<span style={{ display: "flex", transform: open ? "rotate(180deg)" : undefined }}><LineIcon name="chevrondown" size={16} color={T.dim} /></span>} />
      </button>
      {open && <div id={id} style={{ padding: "4px 12px 12px 42px" }}>{children}</div>}
    </div>
  )
}

const Divider = () => <div aria-hidden style={{ height: 1, background: T.line, margin: "0 12px" }} />

function List({ children }: { children: ReactNode[] }) {
  const items = children.filter(Boolean)
  return (
    <div style={{ ...card, padding: 0 }}>
      {items.map((c, i) => <div key={i}>{i > 0 && <Divider />}{c}</div>)}
    </div>
  )
}

const H = ({ children }: { children: ReactNode }) => (
  <h2 className="geo-display" style={{ margin: "0 0 8px", fontSize: 16, fontWeight: 700, color: T.text }}>{children}</h2>
)

// Dates as the language writes them: "24 Nov" in English (British order), "24. Nov." in German.
const dateLocale = () => (lang() === "en" ? "en-US" : locale())
const when = (ms: number) => new Date(ms).toLocaleDateString(dateLocale(), { day: "numeric", month: "short" })
/** "24 Nov" for a "2026-11-24" Daily Game, read as that local day (not UTC
 *  midnight, which is the day before west of London). */
const dayText = (ymd: string) => {
  const [y, m, d] = ymd.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(dateLocale(), { day: "numeric", month: "short" })
}

// ── Quest log ───────────────────────────────────────────────────────────────

/** The next few achievements, nearest to done, with See all (the quest log,
 *  screen "achievements"). Just a look: it never pops up or asks. */
function QuestCard({ snap, unlocks, onAll }: { snap: Snapshot; unlocks: Record<string, number>; onAll: () => void }) {
  const next = nextQuests(questsOf(snap, unlocks), 3)
  return (
    <section aria-labelledby="you-quests">
      <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 44, margin: "-12px 0 0" }}>
        <h2 id="you-quests" className="geo-display" style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 16, fontWeight: 700, color: T.text }}>{t("Quest log")}</h2>
        <button type="button" onClick={onAll} className="pf-link"
          style={{ minHeight: 44, padding: "0 4px", display: "inline-flex", alignItems: "center", gap: 4, fontSize: 13, fontWeight: 600, color: ink(ACCENT.learn), background: "transparent", border: "none", cursor: "pointer", whiteSpace: "nowrap" }}>
          {t("See all")} <LineIcon name="chevronright" size={14} color={ink(ACCENT.learn)} />
        </button>
      </div>
      {next.length
        ? <List>{next.map(q => <QuestRow key={q.a.id} q={q} compact />)}</List>
        : <p style={{ margin: 0, fontSize: 14, color: T.muted }}>{t("Every achievement is done.")}</p>}
    </section>
  )
}

// ── "Your progress" ─────────────────────────────────────────────────────────

function Progress({ state, onNavigate, stats, unlocks }: {
  state: AppState; onNavigate: (s: string) => void
  stats: ReturnType<typeof statsOf>; unlocks: Record<string, number>
}) {
  const [open, setOpen] = useState("")
  const fold = (id: string) => ({ open: open === id, onToggle: () => setOpen(o => (o === id ? "" : id)), id: `you-${id}` })
  const learned = state.learnedFlags.length
  const pct = FLAGS.length ? Math.round((learned / FLAGS.length) * 100) : 0
  const crowns = state.crowns.filter(id => CROWN_SETS.some(c => c.id === id)).length
  const regions = REGIONS.map(region => {
    const inRegion = FLAGS.filter(f => f.region === region)
    const got = inRegion.filter(f => state.learnedFlags.includes(f.code)).length
    return { region, got, total: inRegion.length, done: inRegion.length > 0 && got >= inRegion.length }
  })
  const days = Object.keys(state.dailyHistory).sort().slice(-7)
  const bests = bestsList(stats)
  const activity = Object.entries(unlocks).sort((a, b) => b[1] - a[1]).filter(([id]) => achievementById(id))
  let gacha = 0
  try { const raw = localStorage.getItem("globalio_gacha"); gacha = new Set<string>(raw ? (JSON.parse(raw).collected ?? []) : []).size } catch { /* none */ }
  const tools = groupsFor("you").flatMap(g => g.entries)

  return (
    <section aria-label={t("Your progress")}>
      <H>{t("Your progress")}</H>
      <List>
        {[
          <FoldRow key="mastery" icon="globe" title={t("World mastery")} value={t("{pct}% · {n}/{total}", { pct, n: learned, total: FLAGS.length })} {...fold("mastery")}>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 8 }}>
              {regions.map(r => (
                <li key={r.region} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ width: 92, flexShrink: 0, fontSize: 13, color: T.text, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    {t(r.region)}{r.done && <CrownIcon size={12} color={T.gold} strokeWidth={1.7} aria-label={t("complete")} />}
                  </span>
                  <span style={{ flex: 1, height: 4, borderRadius: 2, overflow: "hidden", background: tint(T.text, 0.08) }}>
                    <span style={{ display: "block", width: `${r.total ? (r.got / r.total) * 100 : 0}%`, height: "100%", background: r.done ? T.gold : ACCENT.learn }} />
                  </span>
                  <span style={{ width: 48, flexShrink: 0, textAlign: "right", fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontSize: 12, color: T.muted }}>{r.got}/{r.total}</span>
                </li>
              ))}
            </ul>
          </FoldRow>,
          <FoldRow key="crowns" icon="crown" title={t("Trophy shelf")} value={t("{n} of {total} crowns", { n: crowns, total: CROWN_SETS.length })} {...fold("crowns")}>
            <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))", gap: 8 }}>
              {CROWN_SETS.map(c => {
                const got = state.crowns.includes(c.id)
                return (
                  <li key={c.id} style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, color: got ? T.gold : T.dim }}>
                    <CrownIcon size={14} color={got ? T.gold : T.dim} strokeWidth={1.6} />{t(c.label)}
                  </li>
                )
              })}
            </ul>
          </FoldRow>,
          days.length > 0 && (
            <FoldRow key="daily" icon="today" title={t("Daily log")} value={t(["Last {n} day", "Last {n} days"], { n: days.length })} {...fold("daily")}>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
                {days.map(day => {
                  const r = state.dailyHistory[day]
                  const ratio = r && r.total ? r.score / r.total : 0
                  const c = ratio >= 0.8 ? T.green : ratio >= 0.5 ? T.amber : T.danger
                  return (
                    <li key={day} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                      <span style={{ minWidth: 44, padding: "4px 8px", borderRadius: 8, textAlign: "center", fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontSize: 12, fontWeight: 600, color: c, border: `1px solid ${tint(c, 0.4)}` }}>{r.score}/{r.total}</span>
                      <span style={{ fontSize: 11, color: T.muted, fontFamily: FONT.mono }}>{dayText(day)}</span>
                    </li>
                  )
                })}
              </ul>
            </FoldRow>
          ),
          bests.length > 0 && (
            <FoldRow key="bests" icon="trophy" title={t("Best scores")} value={t(["{n} game", "{n} games"], { n: bests.length })} {...fold("bests")}>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {bests.map(b => (
                  <li key={b.id} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 32, fontSize: 14 }}>
                    <span style={{ flex: 1, minWidth: 0, color: T.text, overflowWrap: "anywhere" }}>{t(b.title)}</span>
                    <span style={{ fontFamily: FONT.mono, fontVariantNumeric: "tabular-nums", fontWeight: 600, color: T.text }}>{fmt(b.value)}</span>
                  </li>
                ))}
              </ul>
            </FoldRow>
          ),
          activity.length > 0 && (
            <FoldRow key="activity" icon="history" title={t("Activity")} value={t("{n} unlocked", { n: activity.length })} {...fold("activity")}>
              <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {activity.map(([id, at]) => (
                  <li key={id} style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 32, fontSize: 14 }}>
                    <span style={{ flex: 1, minWidth: 0, color: T.text, overflowWrap: "anywhere" }}>{tr("Unlocked {achievement}", { achievement: <strong style={{ fontWeight: 600 }}>{t(achievementById(id)!.title)}</strong> })}</span>
                    <span style={{ flexShrink: 0, fontSize: 12, color: T.dim, fontVariantNumeric: "tabular-nums" }}>{when(at)}</span>
                  </li>
                ))}
              </ul>
            </FoldRow>
          ),
          ...tools.map(e => {
            const p = e.progress?.(state)
            return <NavRow key={e.id} icon={e.id} title={t(e.title)} value={p ? `${fmt(p.done)}/${fmt(p.total)}` : undefined} onClick={() => onNavigate(e.id)} />
          }),
          <NavRow key="gacha" icon="gacha" title={t("Gacha collection")} value={gacha ? `${gacha}/${FLAGS.length}` : t("Daily pull")} onClick={() => onNavigate("gacha")} />,
        ]}
      </List>
    </section>
  )
}

// ── Sign in, find a player, the sample profile ──────────────────────────────

function SignInRow({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { view } = useAccount()
  const [seen, setSeen] = useState(open)
  if (open && !seen) setSeen(true)
  const signedIn = view?.ready ? view.signedIn : hasStoredSession()
  // Signed in: nothing here (the sync status is in Settings), unless the
  // player just signed in from this row, so they see that it worked.
  if (signedIn && !seen) return null
  return (
    <div id="pf-signin" style={card}>
      <FoldRow icon="profile" title={signedIn ? t("Your account") : t("Sign in to keep your progress on every device")} open={open} onToggle={onToggle} id="you-signin">
        <div style={{ marginLeft: -30 }}>
          <Suspense fallback={<Loading text={t("Loading sign-in…")} />}><AccountCard compact /></Suspense>
        </div>
      </FoldRow>
    </div>
  )
}

/** Bob, as another player's profile would show. Built fresh; never saved. */
function demoData() {
  const d = demoProfile()
  return playerData({ ...d.player, bio: t(d.player.bio) }, { name: d.name, unlocks: d.unlocks })
}

function DemoLabel({ onLeave }: { onLeave: () => void }) {
  return (
    <div role="note" aria-label={t("Example profile")} style={{ ...card, padding: "8px 12px", display: "flex", flexDirection: "column", gap: 4 }}>
      <span className="geo-micro" style={{ fontSize: 11, color: ACCENT.learn }}>{t("Example profile")}</span>
      <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        {t("Sample data. Bob isn’t a real player and nothing is saved.")}{" "}
        <button type="button" onClick={onLeave} className="pf-link" style={{ padding: 0, minHeight: 0, background: "transparent", border: "none", fontSize: 13, fontWeight: 600, color: ACCENT.learn, cursor: "pointer" }}>{t("Show my profile")}</button>
      </p>
    </div>
  )
}

export default function YouTab({ state, onNavigate, onSetName, onOpenPlayer }: {
  state: AppState
  onNavigate: (s: string) => void
  onSetName: (name: string) => void
  onOpenPlayer: (username: string) => void
}) {
  const tick = useProfileTick()
  const [accounts] = useState(accountsVisible)
  const [publicOn] = useState(profilesVisible)
  const [demo, setDemo] = useState(demoOn)
  const [signInOpen, setSignInOpen] = useState(() => SIGN_IN_RETURN || !!SIGN_IN_ERROR)
  const [findOpen, setFindOpen] = useState(false)
  const snap = useMemo<Snapshot>(() => ({ ...gameSnapshot(), [MAIN_KEY]: JSON.stringify(state) }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, tick])
  const demoView = useMemo(() => (demo ? demoData() : null), [demo])
  const stats = statsOf(snap)
  const unlocks = shownUnlocks(unlocksOf(snap))
  const openFind = () => {
    setFindOpen(true)
    window.requestAnimationFrame(() => {
      document.getElementById("you-find-card")?.scrollIntoView({ block: "center" })
      document.getElementById("player-search")?.focus({ preventScroll: true })
    })
  }
  const openSignIn = () => {
    setSignInOpen(true)
    window.requestAnimationFrame(() => document.getElementById("pf-signin")?.scrollIntoView({ block: "center" }))
  }

  return (
    <div className="carto-slide-up" style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {demoView ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <DemoLabel onLeave={() => { leaveDemo(); setDemo(false) }} />
          <ProfileView data={demoView} tools={<CardTool data={demoView} link={cardLink(null)} />} />
        </div>
      ) : (
        <YouProfile state={state} snap={snap} onSetName={onSetName} onNavigate={onNavigate} onSignIn={openSignIn} />
      )}

      {accounts && publicOn && (
        <Suspense fallback={null}><FriendsSection onOpen={onOpenPlayer} onFind={openFind} /></Suspense>
      )}

      <QuestCard snap={snap} unlocks={unlocks} onAll={() => onNavigate("achievements")} />

      <Progress state={state} onNavigate={onNavigate} stats={stats} unlocks={unlocks} />

      {(accounts || publicOn) && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {accounts && <SignInRow open={signInOpen} onToggle={() => setSignInOpen(o => !o)} />}
          {publicOn && (
            <div id="you-find-card" style={card}>
              <FoldRow icon="search" title={t("Find a player")} open={findOpen} onToggle={() => setFindOpen(o => !o)} id="you-find">
                <div style={{ marginLeft: -30 }}>
                  <Suspense fallback={<Loading text={t("Loading search…")} />}><FindPlayer onOpen={onOpenPlayer} /></Suspense>
                </div>
              </FoldRow>
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {SUPPORTER_LIVE && !state.premium && (
          <div style={card}><NavRow icon="heart" title={t("Support Globalio")} value={t("$2 one-time")} onClick={openSupporter} /></div>
        )}
        <a href={KOFI_URL} target="_blank" rel="noopener noreferrer" className="pf-row" style={{ ...rowStyle, ...card }}>
          <RowFace icon="heart" title={t("Support Globalio")} value="Ko-fi" end={<LineIcon name="chevronright" size={16} color={T.dim} />} />
        </a>
        <a href={feedbackHref()} className="pf-row" style={{ ...rowStyle, ...card }}>
          <RowFace icon="mail" title={t("Send feedback or ideas")} end={<LineIcon name="chevronright" size={16} color={T.dim} />} />
        </a>
      </div>

      <AdBox slot={AD_SLOTS.youFooter} />
    </div>
  )
}
