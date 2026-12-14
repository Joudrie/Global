import { useState, useMemo, useEffect, useRef, lazy, Suspense } from "react"
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react"
import { createPortal } from "react-dom"
import { Award, Check, ChevronLeft, ChevronRight, CircleAlert, Gift, Layers, Smartphone, X } from "lucide-react"
import { FLAGS } from "../data/flags"
import { SUB_FLAGS } from "../data/subdivisions"
import { achievementById } from "../data/achievements"
import { todayString } from "../utils/prng"
import { T, ACCENT, FONT, tint, ink, over } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { LineIcon } from "./icons"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultHeader, PrimaryButton, SecondaryButton, ShareResultButton } from "./gameUi"
import { useAccount } from "../account/useAccount"
import { accountsConfigured, accountsVisible, hasStoredSession, SIGN_IN_RETURN } from "../accounts"
import { GiftError, hasUnlimitedPulls, nextPull, pullsLeft, pullsText } from "../account/gifts"
import type { GiftsBackend } from "../account/gifts"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import {
  ALBUMS, COUNTRIES, GACHA_SETS, SIGNUP_BONUS_PULLS, TRADE_COST, XP_DUPE,
  addPull, albumById, bonusLeft, chosenAlbum, collectedIn, completedSets, grantSignupBonus, hadSignupBonus, missingIn, newlyCompleted, pickPull,
  rarityOf, readGacha, setBadgeId, setById, setProgress, setsOfAlbum, sparesOf, spendBonus, totalCollected, trade,
} from "../utils/gacha"
import type { Album, GachaSave, GachaSet, Rarity, SetProgress } from "../utils/gacha"
import { countryName, nameOf, regionName } from "../i18n/places"
import { loadGachaNote, noteShown, noteSnoozed, saveGachaNote, shouldRemind } from "../profile/nudges"
import { t, msg, lang } from "../i18n"

// The same sign-in card as the You tab and Settings, loaded only when opened.
const AccountCard = lazy(() => import("./AccountCard"))

interface Props { onBack: () => void }

// Gift pulls (src/account/gifts.ts): extra pulls Globalio gave this player,
// kept on their account. Signed in only; hidden until the database has them.
type Gifts =
  | { status: "off" }
  | { status: "loading" }
  | { status: "ready"; count: number; backend: GiftsBackend }

/** Why a gift pull didn't open, in words. Nothing was spent here. */
function giftPullError(e: unknown): string {
  const kind = e instanceof GiftError ? e.kind : "offline"
  if (kind === "no_pulls") return t("Your gift pulls are used up.")
  if (kind === "signed_out") return t("Sign in again to use your gift pulls.")
  if (kind === "unavailable") return t("Gift pulls aren’t available right now.")
  return t("Couldn’t open a gift pull. Check your connection and try again.")
}

function PullError({ children }: { children: string }) {
  return (
    <div role="alert" style={{ display: "flex", alignItems: "flex-start", gap: 8, maxWidth: 280, width: "100%", margin: "0 auto", color: T.danger, fontSize: 13, lineHeight: 1.4 }}>
      <CircleAlert size={16} strokeWidth={1.6} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
      <span>{children}</span>
    </div>
  )
}

// ── rarity ──────────────────────────────────────────────────────────────────
// Rarity itself is in src/utils/gacha.ts (rarityOf). Palette tokens only:
// ochre, sky and ink-grey.
const RARITY_COLOR: Record<Rarity, string> = { legendary: T.gold, rare: T.cyan, common: T.muted }
const RARITY_LABEL: Record<Rarity, string> = { legendary: msg("Legendary"), rare: msg("Rare"), common: msg("Common") }

// ── what a flag shows ───────────────────────────────────────────────────────
// Country flags draw with FlagImage (self-hosted, with CDN fallbacks); a
// regional album's flags with their own self-hosted flagUrl from SUB_FLAGS.
interface Item {
  album: string
  code: string
  /** English (searched as well as the shown name). */
  name: string
  /** The name shown, in the language in use: a country's from places.ts, a region's from regionName(). */
  label: string
  /** A regional flag's picture; null for a country (FlagImage draws it). */
  img: string | null
  /** The country's region, or the subdivision's country. */
  where: string
  fact: string
  rarity: Rarity
}
const FLAG_BY = new Map(FLAGS.map(f => [f.code, f]))
const SUB_BY = new Map(SUB_FLAGS.map(s => [s.code, s]))
function itemOf(album: string, code: string): Item {
  const rarity = rarityOf(album, code)
  if (album === COUNTRIES) {
    const f = FLAG_BY.get(code)
    return { album, code, name: f?.name ?? code, label: f ? nameOf(f) : code, img: null, where: t(f?.region ?? ""), fact: f ? t(f.funFact) : "", rarity }
  }
  const s = SUB_BY.get(code)
  const about = albumById(album)?.about
  return { album, code, name: s?.name ?? code, label: s ? regionName(s.name) : code, img: s?.flagUrl ?? null,
    where: s ? countryName(s.countryCode, s.countryName) : "", fact: about ? t(about) : "", rarity }
}
const byName = (a: Item, b: Item) => a.label.localeCompare(b.label, lang())
const SET_ITEMS = new Map<string, Item[]>()
/** A set's flags, A to Z. */
function itemsOf(set: GachaSet): Item[] {
  let list = SET_ITEMS.get(set.id)
  if (!list) { list = set.codes.map(c => itemOf(set.album, c)).sort(byName); SET_ITEMS.set(set.id, list) }
  return list
}
/** "countries", "US states": what a count of an album's flags is of (English, for the share text). */
const nounOf = (a: Album) => (a.id === COUNTRIES ? "countries" : a.name)
/** The same, shown: "countries", "US-Bundesstaaten". */
const nounShown = (a: Album) => (a.id === COUNTRIES ? t("countries") : t(a.name))
/** An album's tab: its country's name, or "Countries". */
const tabOf = (a: Album) => (a.country ? countryName(a.country, a.tab) : t(a.tab))
/** "3 of 50 US states collected" */
const collectedLine = (a: Album, n: number, total: number) => t("{n} of {total} {noun} collected", { n, total, noun: nounShown(a) })

function SubFlag({ src, style }: { src: string; style: CSSProperties }) {
  const [bad, setBad] = useState(false)
  useEffect(() => { setBad(false) }, [src])
  if (bad) return <span style={{ ...style, display: "flex", alignItems: "center", justifyContent: "center", background: T.surfaceHi }}><LineIcon name="flag" size={20} color={T.dim} /></span>
  return <img src={src} alt="" loading="lazy" decoding="async" style={style} onError={() => setBad(true)} />
}

/** The flag filling its box: a country's cropped to fit as before; a
 *  regional flag (pennants and odd shapes among them) shown whole. */
function FlagPic({ item }: { item: Item }) {
  const style: CSSProperties = { width: "100%", height: "100%", objectFit: item.img ? "contain" : "cover", display: "block" }
  return item.img ? <SubFlag src={item.img} style={style} /> : <FlagImage code={item.code} style={style} />
}

// ── small pieces ────────────────────────────────────────────────────────────
const CARD: CSSProperties = { borderRadius: 14, padding: 16, background: T.surface, border: `1px solid ${T.line}` }

function Bar({ have, total, label, thin = false }: { have: number; total: number; label?: string; thin?: boolean }) {
  const pct = total ? Math.round((have / total) * 100) : 0
  const track: CSSProperties = { height: thin ? 4 : 8, borderRadius: 999, background: tint(ACCENT.codex, 0.12), overflow: "hidden" }
  const fill = <div style={{ width: `${pct}%`, height: "100%", background: have >= total ? T.gold : ACCENT.codex, transition: "width 0.5s" }} />
  return label
    ? <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={have} style={track}>{fill}</div>
    : <div aria-hidden style={track}>{fill}</div>
}

/** A set's badge: gold once earned, dashed until then (as on the profile). */
function BadgeFace({ icon, earned, size }: { icon: string; earned: boolean; size: number }) {
  return (
    <span aria-hidden style={{ width: size, height: size, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
      ...(earned ? { background: tint(T.gold, 0.12), border: `1px solid ${tint(T.gold, 0.45)}` } : { border: `1px dashed ${T.lineHi}` }) }}>
      <LineIcon name={icon} size={Math.round(size * 0.46)} color={earned ? T.gold : T.dim} />
    </span>
  )
}
const badgeOf = (set: GachaSet) => achievementById(setBadgeId(set.id))

/** The album's cover: the globe for Countries, the country's flag for the rest. */
function AlbumCover({ album, small = false }: { album: Album; small?: boolean }) {
  const w = small ? 30 : 42
  if (!album.country) {
    return (
      <span aria-hidden style={{ width: w, height: small ? 20 : w, borderRadius: small ? 4 : "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
        background: tint(ACCENT.codex, 0.1), border: `1px solid ${tint(ACCENT.codex, 0.3)}` }}>
        <LineIcon name="globe" size={small ? 14 : 20} color={ACCENT.codex} />
      </span>
    )
  }
  return (
    <span aria-hidden style={{ width: w, height: Math.round(w * 2 / 3), borderRadius: 4, overflow: "hidden", flexShrink: 0, border: `1px solid ${T.line}`, display: "block" }}>
      <FlagImage code={album.country} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
    </span>
  )
}

/** One set's progress in a line: its badge (gold once earned), its name and
 *  count, and a thin bar. The badge's name is in the badge list. */
function SetLine({ p, heading }: { p: SetProgress; heading: "h2" | "h3" }) {
  const b = badgeOf(p.set)
  const done = p.left === 0
  const H = heading
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <BadgeFace icon={b?.icon ?? "flag"} earned={done} size={24} />
        <H className="geo-display" style={{ flex: 1, minWidth: 0, margin: 0, fontWeight: 700, fontSize: heading === "h2" ? 15 : 14, lineHeight: 1.25, color: T.text, overflowWrap: "anywhere" }}>{t(p.set.name)}</H>
        <span style={{ fontFamily: FONT.mono, fontSize: 12, color: done ? ink(T.gold) : T.muted, flexShrink: 0 }}>{p.have}<span style={{ color: done ? ink(T.gold) : T.dim }}>/{p.total}</span></span>
      </div>
      <Bar thin have={p.have} total={p.total} label={`${t("{set}: {n} of {total} collected", { set: t(p.set.name), n: p.have, total: p.total })}${done ? t(", badge earned: {badge}", { badge: b?.title ? t(b.title) : t("set complete") }) : ""}`} />
    </div>
  )
}

// ── sheets ──────────────────────────────────────────────────────────────────

/** A sheet from the bottom of the screen: the focus moves in and stays in
 *  (Tab wraps), Escape, the phone's Back, its X or a tap outside closes it,
 *  and the focus goes back to what opened it. No ads, ever. */
function Sheet({ title, onClose, children, footer }: { title: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const head = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useBackToClose(onClose)
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    head.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); else keepTabInside(e, dialog.current) }
    document.addEventListener("keydown", onKey)
    const body = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = body; back?.focus?.() }
  }, [])
  return createPortal(
    <div style={{ position: "fixed", inset: 0, zIndex: 65, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
      <div aria-hidden onClick={() => close.current()} style={{ position: "absolute", inset: 0, background: tint(T.text, 0.32) }} />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="gacha-sheet-title"
        style={{ position: "relative", width: "100%", maxWidth: 560, margin: "0 auto", maxHeight: "85vh", display: "flex", flexDirection: "column",
          padding: "8px 16px calc(16px + env(safe-area-inset-bottom, 0px))", background: T.surface, borderTop: `1px solid ${T.line}`, borderRadius: "16px 16px 0 0" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, paddingBottom: 8 }}>
          <h2 id="gacha-sheet-title" ref={head} tabIndex={-1} className="geo-display"
            style={{ flex: 1, minWidth: 0, margin: 0, fontSize: 17, fontWeight: 700, color: T.text, outline: "none", overflowWrap: "anywhere" }}>{title}</h2>
          <button type="button" onClick={() => close.current()} aria-label={t("Close")} className="geo-tap"
            style={{ width: 44, height: 44, borderRadius: 999, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", background: T.surface, border: `1px solid ${T.line}`, color: T.muted }}>
            <X size={20} strokeWidth={1.6} aria-hidden />
          </button>
        </div>
        <div style={{ flex: "1 1 auto", minHeight: 0, overflowY: "auto" }}>{children}</div>
        {footer && <div style={{ paddingTop: 12 }}>{footer}</div>}
      </div>
    </div>,
    document.body,
  )
}

const ROW: CSSProperties = {
  width: "100%", minHeight: 56, padding: "8px 4px", display: "flex", alignItems: "center", gap: 12, textAlign: "left",
  background: "transparent", border: "none", borderTop: `1px solid ${T.line}`, color: T.text, cursor: "pointer",
}

function AlbumSheet({ save, chosen, onChoose, onClose }: { save: GachaSave; chosen: string; onChoose: (id: string) => void; onClose: () => void }) {
  return (
    <Sheet title={t("Choose an album")} onClose={onClose}>
      <p style={{ margin: "0 0 12px", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        {t("Pulls come from this album. Each album keeps its own collection.")}
      </p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {ALBUMS.map(a => {
          const have = collectedIn(save, a.id).length, total = a.codes.length
          const on = a.id === chosen
          return (
            <li key={a.id}>
              <button type="button" aria-pressed={on} onClick={() => onChoose(a.id)} style={ROW}>
                <AlbumCover album={a} />
                <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 4 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{t(a.name)}</span>
                  <span style={{ fontSize: 12, color: T.muted }}>{have >= total ? t("All {n} collected", { n: total }) : t("{n} of {total} collected", { n: have, total })}</span>
                  <Bar have={have} total={total} />
                </span>
                <span aria-hidden style={{ width: 24, flexShrink: 0, display: "flex", justifyContent: "center" }}>
                  {on && <Check size={20} strokeWidth={2} color={ink(ACCENT.codex)} />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}

const plain = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

/** Trade TRADE_COST spares for a missing flag: names only, so the picture is
 *  still a surprise; it shows with the reveal once the trade is made. */
function TradeSheet({ save, album, onTrade, onClose }: { save: GachaSave; album: Album; onTrade: (code: string) => void; onClose: () => void }) {
  const [pick, setPick] = useState<string | null>(null)
  const [q, setQ] = useState("")
  const missing = useMemo(() => missingIn(save, album.id).map(c => itemOf(album.id, c)).sort(byName), [save, album.id])
  // A country is found by its English name or its name in the language in use.
  const shown = q.trim() ? missing.filter(i => plain(i.name).includes(plain(q.trim())) || plain(i.label).includes(plain(q.trim()))) : missing
  const picked = missing.find(i => i.code === pick)
  const spares = sparesOf(save)
  return (
    <Sheet title={t("Trade {n} spares for a flag", { n: TRADE_COST })} onClose={onClose}
      footer={
        <PrimaryButton onClick={() => { if (picked) onTrade(picked.code) }} disabled={!picked} accent={ACCENT.codex}>
          {picked ? t("Trade for {flag}", { flag: picked.label }) : t("Choose a flag first")}
        </PrimaryButton>
      }>
      <p style={{ margin: "0 0 12px", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        {t("You have {n} spares. Pick a flag you’re missing; you’ll see it when it’s revealed.", { n: spares })}
      </p>
      {missing.length > 12 && (
        <label style={{ display: "block", marginBottom: 8 }}>
          <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 4 }}>{t("Find a flag")}</span>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} autoComplete="off" spellCheck={false}
            style={{ width: "100%", minWidth: 0, height: 44, padding: "0 12px", borderRadius: 10, border: `1px solid ${T.lineHi}`, background: T.bg, color: T.text, fontSize: 16 }} />
        </label>
      )}
      <ul aria-label={t("Flags missing from {album}", { album: t(album.name) })} style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {shown.map(i => {
          const on = i.code === pick
          return (
            <li key={i.code}>
              <button type="button" aria-pressed={on} onClick={() => setPick(i.code)}
                style={{ ...ROW, minHeight: 48, background: on ? tint(ACCENT.codex, 0.1) : "transparent", borderRadius: on ? 8 : 0 }}>
                <span aria-hidden style={{ width: 36, height: 24, borderRadius: 4, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  border: `1px solid ${T.line}`, background: tint(T.muted, 0.08), color: T.dim, fontSize: 13 }}>?</span>
                <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: on ? 600 : 400 }}>{i.label}</span>
                {album.id === COUNTRIES && <span style={{ fontSize: 12, color: T.muted, flexShrink: 0 }}>{i.where}</span>}
                <span aria-hidden style={{ width: 20, flexShrink: 0, display: "flex", justifyContent: "center" }}>
                  {on && <Check size={18} strokeWidth={2} color={ink(ACCENT.codex)} />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && <p role="status" style={{ margin: "8px 0", fontSize: 13, color: T.muted }}>{t("No missing flag matches “{q}”.", { q: q.trim() })}</p>}
    </Sheet>
  )
}

/** A collected flag, larger, with its fact. */
function FlagSheet({ item, onClose }: { item: Item; onClose: () => void }) {
  const rc = RARITY_COLOR[item.rarity]
  return (
    <Sheet title={item.label} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 4 }}>
        <div style={{ height: 160, borderRadius: 12, overflow: "hidden", border: `2px solid ${rc}`, background: item.img ? T.surfaceHi : T.surface, padding: item.img ? 12 : 0 }}>
          <FlagPic item={item} />
        </div>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span className="geo-micro" style={{ fontSize: 11, padding: "4px 8px", borderRadius: 999, color: ink(rc, over(rc, 0.12, T.surface)), background: tint(rc, 0.12), border: `1px solid ${tint(rc, 0.4)}` }}>{t(RARITY_LABEL[item.rarity])}</span>
          <span style={{ fontSize: 13, color: T.muted }}>{item.where}</span>
        </div>
        {item.fact && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.text }}>{item.fact}</p>}
      </div>
    </Sheet>
  )
}

/** Every set and its badge: earned (gold) or how far along. */
function BadgeSheet({ save, onClose }: { save: GachaSave; onClose: () => void }) {
  const all = GACHA_SETS.map(s => setProgress(save, s))
  const earned = all.filter(p => p.left === 0).length
  return (
    <Sheet title={t("Set badges")} onClose={onClose}>
      <p style={{ margin: "0 0 12px", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        {t("{n} of {total} earned. Finish a set to earn its badge; badges show on your profile too.", { n: earned, total: all.length })}
      </p>
      <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {all.map(p => {
          const b = badgeOf(p.set)
          const done = p.left === 0
          return (
            <li key={p.set.id} style={{ ...ROW, cursor: "default", minHeight: 52 }}>
              <BadgeFace icon={b?.icon ?? "flag"} earned={done} size={32} />
              <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 15, fontWeight: 600, overflowWrap: "anywhere" }}>{t(b?.title ?? p.set.name)}</span>
                <span style={{ fontSize: 12, color: T.muted, overflowWrap: "anywhere" }}>{t(p.set.name)}</span>
              </span>
              <span style={{ fontFamily: FONT.mono, fontSize: 12, flexShrink: 0, color: done ? ink(T.gold, T.surface) : T.muted }}>
                {done ? t("Earned") : <>{p.have}<span style={{ color: T.dim }}>/{p.total}</span></>}
              </span>
            </li>
          )
        })}
      </ul>
    </Sheet>
  )
}

/** After a pull, signed out: the pulls are only on this device (src/profile/nudges.ts:
 *  after the day's first pull at most, "Not now" for a week). A note under the
 *  reveal, never over it. */
function KeepPullsNote({ onSignIn, onLater }: { onSignIn: () => void; onLater: () => void }) {
  return (
    <div className="gacha-later" role="note" aria-labelledby="gacha-keep-title"
      style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8, padding: 12, borderRadius: 14, background: T.surface, border: `1px solid ${T.line}` }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <Smartphone size={18} strokeWidth={1.6} color={ink(ACCENT.codex)} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span id="gacha-keep-title" style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35, color: T.text }}>{t("Your pulls are saved only on this device")}</span>
          <span style={{ fontSize: 13, lineHeight: 1.4, color: T.muted }}>{t("Sign in to keep your flags, pulls and progress on every device.")}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
        <button type="button" onClick={onLater}
          style={{ minHeight: 44, padding: "0 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: "pointer", color: T.muted, background: "transparent", border: "1px solid transparent" }}>
          {t("Not now")}
        </button>
        <button type="button" onClick={onSignIn} aria-haspopup="dialog"
          style={{ minHeight: 44, padding: "0 16px", borderRadius: 999, fontSize: 13, fontWeight: 700, cursor: "pointer",
            color: T.onAccent, background: ink(ACCENT.codex, T.onAccent), border: `1px solid ${ink(ACCENT.codex, T.onAccent)}` }}>
          {t("Sign in")}
        </button>
      </div>
    </div>
  )
}

/** Sign in (the app's own account card): for the sign-up bonus, or (from the
 *  note after a pull, once the bonus was had) to keep the pulls. */
function SignInSheet({ bonus, onClose }: { bonus: boolean; onClose: () => void }) {
  return (
    <Sheet title={bonus ? t("Sign in for {n} bonus pulls", { n: SIGNUP_BONUS_PULLS }) : t("Sign in")} onClose={onClose}>
      <p style={{ margin: "0 0 12px", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        {bonus ? t("Your {n} bonus pulls are added once, the first time you sign in.", { n: SIGNUP_BONUS_PULLS }) : t("Your pulls and progress, on every device you sign in on.")}
      </p>
      <Suspense fallback={<p role="status" style={{ margin: 0, fontSize: 13, color: T.muted }}>{t("Loading sign-in…")}</p>}>
        <AccountCard compact />
      </Suspense>
    </Sheet>
  )
}

// ── the collection ──────────────────────────────────────────────────────────

/** Album tabs: one row of small chips that scrolls sideways. Arrow keys,
 *  Home and End move between them (ARIA tabs). */
function AlbumTabs({ value, save, onChange }: { value: string; save: GachaSave; onChange: (id: string) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const row = useRef<HTMLDivElement>(null)
  const first = useRef(true)
  // The chosen chip sits in the middle of the row where it can, so its
  // neighbours show (the last few start off the right edge). On opening it's
  // there at once; after a tap the row glides, unless motion is reduced.
  useEffect(() => {
    const r = row.current, el = refs.current[ALBUMS.findIndex(a => a.id === value)]
    if (!r || !el) return
    const left = Math.max(0, el.offsetLeft - (r.clientWidth - el.offsetWidth) / 2)
    const glide = !first.current && !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    first.current = false
    if (typeof r.scrollTo === "function") r.scrollTo({ left, behavior: glide ? "smooth" : "auto" })
    else r.scrollLeft = left
  }, [value])
  const onKey = (e: ReactKeyboardEvent, i: number) => {
    const n = ALBUMS.length
    const to = e.key === "ArrowRight" ? (i + 1) % n : e.key === "ArrowLeft" ? (i - 1 + n) % n : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1
    if (to < 0) return
    e.preventDefault()
    onChange(ALBUMS[to].id)
    refs.current[to]?.focus()
  }
  const done = new Set(completedSets(save))
  return (
    <div ref={row} role="tablist" aria-label={t("Albums")} className="gacha-chips"
      style={{ position: "relative", display: "flex", gap: 6, overflowX: "auto", margin: "0 -16px", padding: "6px 16px" }}>
      {ALBUMS.map((a, i) => {
        const on = a.id === value
        const wash = over(ACCENT.codex, 0.12, T.surface)
        return (
          <button key={a.id} ref={el => { refs.current[i] = el }} type="button" role="tab" id={`gacha-tab-${a.id}`}
            aria-selected={on} aria-controls="gacha-panel" tabIndex={on ? 0 : -1}
            onClick={() => onChange(a.id)} onKeyDown={e => onKey(e, i)} className="gacha-chip"
            style={{ position: "relative", flexShrink: 0, height: 32, padding: "0 12px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 4,
              fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", cursor: "pointer",
              color: on ? ink(ACCENT.codex, wash) : T.text, background: on ? wash : T.surface, border: `1px solid ${on ? ACCENT.codex : T.line}` }}>
            {tabOf(a)}
            {done.has(a.id === COUNTRIES ? "world" : a.id) && <Check size={13} strokeWidth={2} color={ink(T.gold, on ? wash : T.surface)} aria-label={t("complete")} role="img" />}
          </button>
        )
      })}
    </div>
  )
}

/** "Badges 0/15 ›": opens the list of every set badge. */
function BadgesButton({ save, onOpen }: { save: GachaSave; onOpen: () => void }) {
  const earned = completedSets(save).length
  return (
    <button type="button" onClick={onOpen} aria-haspopup="dialog" aria-label={t("Set badges: {n} of {total} earned", { n: earned, total: GACHA_SETS.length })}
      style={{ minHeight: 44, padding: "0 0 0 8px", display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", cursor: "pointer",
        fontSize: 13, fontWeight: 600, color: T.text }}>
      <Award size={16} strokeWidth={1.6} color={ink(T.gold)} aria-hidden />
      {t("Badges")}
      <span style={{ fontFamily: FONT.mono, fontSize: 12, color: ink(T.gold) }}>{earned}<span style={{ color: T.dim }}>/{GACHA_SETS.length}</span></span>
      <ChevronRight size={15} strokeWidth={1.6} absoluteStrokeWidth color={T.muted} aria-hidden />
    </button>
  )
}

function Tiles({ items, have, onOpen }: { items: Item[]; have: Set<string>; onOpen: (item: Item) => void }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(80px, 1fr))", gap: 8 }}>
      {items.map(item => {
        const got = have.has(item.code)
        const tile: CSSProperties = { aspectRatio: "3/2", minHeight: 44, width: "100%", padding: 0, borderRadius: 6, overflow: "hidden", position: "relative", display: "block" }
        if (!got) {
          // A mystery tile: there, but quieter than the flags.
          return (
            <div key={item.code} role="img" aria-label={t("Not collected yet")}
              style={{ ...tile, border: `1px solid ${tint(T.line, 0.6)}`, background: tint(T.muted, 0.05), display: "flex", alignItems: "center", justifyContent: "center", color: T.lineHi, fontSize: 13 }}>?</div>
          )
        }
        return (
          <button key={item.code} type="button" onClick={() => onOpen(item)} aria-haspopup="dialog" aria-label={`${item.label}, ${t(RARITY_LABEL[item.rarity])}`}
            style={{ ...tile, cursor: "pointer", border: `1px solid ${tint(RARITY_COLOR[item.rarity], 0.7)}`, background: item.img ? T.surfaceHi : "#fff" }}>
            <FlagPic item={item} />
          </button>
        )
      })}
    </div>
  )
}

function Collection({ save, album, onOpen }: { save: GachaSave; album: Album; onOpen: (item: Item) => void }) {
  const have = new Set(collectedIn(save, album.id))
  const sets = setsOfAlbum(album.id)
  const [whole, ...regions] = sets // Countries: the world, then its regions; any other album is one set
  return (
    <div role="tabpanel" id="gacha-panel" aria-labelledby={`gacha-tab-${album.id}`} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <SetLine p={setProgress(save, whole)} heading="h2" />
        {regions.length === 0 && <Tiles items={itemsOf(whole)} have={have} onOpen={onOpen} />}
      </div>
      {regions.map(set => (
        <section key={set.id} aria-label={t(set.name)} style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <SetLine p={setProgress(save, set)} heading="h3" />
          <Tiles items={itemsOf(set)} have={have} onOpen={onOpen} />
        </section>
      ))}
    </div>
  )
}

// The pull's reveal. The flip holds the back face up during the shake
// ("both" fill), then turns to the flag. With no animation (reduced motion or
// a skip) the card simply shows the flag.
const GACHA_CSS = `
.gacha-stage { perspective: 900px; }
.gacha-root { overflow-x: hidden; overflow-x: clip; } /* the burst flies past the screen's edges, never widens the page */
.gacha-chips { scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.gacha-chips::-webkit-scrollbar { display: none; }
@media (hover: hover) and (pointer: fine) { .gacha-chips { scrollbar-width: thin; scrollbar-color: ${T.lineHi} transparent; } } /* a mouse can see and drag it */
.gacha-chip::before { content: ""; position: absolute; inset: -6px -3px; } /* a 44px tap target around a 32px chip */
.gacha-flip { transform-style: preserve-3d; }
.gacha-face { position: absolute; inset: 0; display: block; backface-visibility: hidden; -webkit-backface-visibility: hidden; }
.gacha-back { transform: rotateY(180deg); border: 2px solid ${T.line}; background-color: ${T.surface}; }
.gacha-burst { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.gacha-burst i { position: absolute; left: -6px; top: -4px; width: 12px; height: 8px; border-radius: 2px; opacity: 0; }
@keyframes gachaShake { 0%, 100% { transform: none; } 12% { transform: rotate(-5deg) scale(1.02); } 26% { transform: rotate(5deg) scale(1.03); }
  40% { transform: rotate(-4deg) scale(1.04); } 54% { transform: rotate(4deg) scale(1.05); } 68% { transform: rotate(-2deg) scale(1.05); } 82% { transform: scale(1.05); } }
@keyframes gachaFlip { from { transform: rotateY(180deg); } to { transform: rotateY(0deg); } }
@keyframes gachaHint { from { border-color: ${T.line}; background-color: ${T.surface}; } to { border-color: var(--rc); background-color: var(--rt); } }
@keyframes gachaIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes gachaBurst { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-120px) scale(1); }
  65% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(-1 * var(--d))) rotate(140deg) scale(0.7); } }
@media (prefers-reduced-motion: no-preference) {
  .gacha-shake { animation: gachaShake 0.8s ease-in-out both; }
  .gacha-flip { animation: gachaFlip 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) 0.85s both; }
  .gacha-back { animation: gachaHint 0.45s ease-out 0.3s both; }
  .gacha-later { animation: gachaIn 0.3s ease-out 1.3s both; }
  .gacha-burst i { animation: gachaBurst 0.9s cubic-bezier(0.15, 0.7, 0.3, 1) 1.1s both; }
  .gacha-skip .gacha-shake, .gacha-skip .gacha-flip, .gacha-skip .gacha-back, .gacha-skip .gacha-later { animation: none; }
  .gacha-skip .gacha-burst { display: none; }
}
@media (prefers-reduced-motion: reduce) { .gacha-burst { display: none; } }
`

// ── persistence ──────────────────────────────────────────────────────────────
// The save's fields are listed in src/utils/gacha.ts; `collected` (country
// codes) is read and written exactly as before.
const KEY = "globalio_gacha"
type Save = GachaSave
function load(): Save {
  try {
    const raw = localStorage.getItem(KEY)
    const s: Save = raw ? readGacha(JSON.parse(raw)) : { ...readGacha({}), lastDaily: "", seeded: true }
    // Exactly one free pull per day — it does not stockpile.
    if (s.lastDaily !== todayString()) { s.tokens = 1; s.lastDaily = todayString(); s.seeded = true }
    return s
  } catch { return { ...readGacha({}), tokens: 1, lastDaily: todayString(), seeded: true } }
}
function persist(s: Save) { try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { /* ignore */ } }

interface Reveal { item: Item; dupe: boolean; traded: boolean; sets: string[]; n: number
  /** Signed out, the day's first pull: the "saved only on this device" note under it. */
  remind?: boolean }
type SheetState = null | { kind: "albums" } | { kind: "trade" } | { kind: "flag"; item: Item } | { kind: "badges" } | { kind: "signin" }

/** What a pull uses up on this device: the free pull of the day, a bonus
 *  pull, or nothing (a gift pull, already taken on the server, or the
 *  owner's unlimited pulls). */
type Spend = "daily" | "bonus" | "none"

export default function FlagGachaScreen({ onBack }: Props) {
  const [save, setSave] = useState<Save>(load)
  // The newest save, for a pull that finishes after a wait (a gift pull).
  const saveRef = useRef(save)
  saveRef.current = save
  const [reveal, setReveal] = useState<null | Reveal>(null)
  // Tapping the card during the reveal skips straight to the flag.
  const [skip, setSkip] = useState(false)
  // Open on the pull when a pull is waiting; otherwise straight into the
  // collection, so "Gacha Collection" is one tap to the grid. New players (no
  // pulls yet) start on pulls.
  const [browse, setBrowseState] = useState(() => totalCollected(save) > 0 && save.tokens <= 0 && bonusLeft(save) <= 0)
  const chose = useRef(false)
  const setBrowse = (on: boolean) => { chose.current = true; setBrowseState(on) }
  const [sheet, setSheet] = useState<SheetState>(null)
  // The album pulls come from (kept in the save), and the one the collection shows.
  const albumId = chosenAlbum(save)
  const album = albumById(albumId) ?? ALBUMS[0]
  const [view, setView] = useState(albumId)
  const viewAlbum = albumById(view) ?? ALBUMS[0]

  // A sync (or another tab) changed the save: show it, so nothing here is stale.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key == null || e.key === KEY) setSave(load()) }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [])

  // Gift pulls: looked up once the account is known (signed-in players only).
  const { svc, view: account } = useAccount()
  const signedIn = !!account?.ready && account.signedIn
  const who = signedIn ? account?.email ?? "" : null
  // The owner (the profile "sean") never runs out of pulls (src/account/gifts.ts).
  const unlimited = hasUnlimitedPulls(account)
  const [gifts, setGifts] = useState<Gifts>(() => (accountsConfigured() && hasStoredSession() ? { status: "loading" } : { status: "off" }))
  useEffect(() => {
    if (!account?.ready) return // still checking the stored session
    if (!svc || !signedIn) { setGifts({ status: "off" }); return }
    let live = true
    setGifts(g => (g.status === "ready" ? g : { status: "loading" }))
    svc.giftsBackend()
      .then(async backend => { const count = await backend.mine(); if (live) setGifts({ status: "ready", count, backend }) })
      .catch(() => { if (live) setGifts({ status: "off" }) }) // not set up yet, or offline: the daily pull only
    return () => { live = false }
  }, [svc, account?.ready, signedIn, who])
  // Never "checking" for long: a session that can't load shows the daily pull only.
  useEffect(() => {
    const t = window.setTimeout(() => setGifts(g => (g.status === "loading" ? { status: "off" } : g)), 10000)
    return () => window.clearTimeout(t)
  }, [])
  const giftCount = gifts.status === "ready" ? gifts.count : null
  // Pulls waiting (gift pulls, the owner's): open on the pull, unless the player already chose.
  useEffect(() => { if ((giftCount || unlimited) && !chose.current) setBrowseState(false) }, [giftCount, unlimited])

  // The sign-up bonus (src/utils/gacha.ts): SIGNUP_BONUS_PULLS once, for a
  // signed-in player, given once the account has synced (so a bonus given on
  // another device is here first and isn't given again). Signed out: none.
  const [bonusNote, setBonusNote] = useState(false)
  const synced = signedIn && account?.status === "synced"
  useEffect(() => {
    if (!synced) return
    const next = grantSignupBonus(load(), true) // the save as the sync left it
    if (!next) return
    persist(next); setSave(next); setBonusNote(true)
    if (!chose.current) setBrowseState(false)
  }, [synced])
  // Signing in from here: the sheet closes itself once it has worked.
  useEffect(() => { if (signedIn) setSheet(s => (s?.kind === "signin" ? null : s)) }, [signedIn])
  // Signed out (known, not still loading a session), with sign-in on offer and no bonus yet.
  const signedOut = account ? account.ready && !account.signedIn : !(hasStoredSession() || SIGN_IN_RETURN)
  const offerBonus = signedOut && accountsConfigured() && accountsVisible() && !hadSignupBonus(save)

  // "Not now" on the note after a pull: gone for this visit (and a week, nudges.ts).
  const [laterSaid, setLaterSaid] = useState(false)
  const [busy, setBusy] = useState(false)
  const [pullError, setPullError] = useState<string | null>(null)
  const bonus = bonusLeft(save)
  const left = pullsLeft(save.tokens, giftCount, bonus, unlimited)
  // Still finding out what this player has (gift pulls, or whether they're the owner).
  const checking = gifts.status === "loading" || (signedIn && account?.profile.status === "loading")

  // Save, then show the flag with the reveal (a pull or a trade).
  const show = (next: Save, r: Omit<Reveal, "n">) => {
    setSave(next); persist(next); setSkip(false); setSheet(null)
    setReveal(prev => ({ ...r, n: (prev?.n ?? 0) + 1 }))
  }

  // Show a new flag from the chosen album (src/utils/gacha.ts pickPull: most
  // pulls are a flag still missing), spending what the pull uses here.
  const reveal1 = (spend: Spend) => {
    const now = saveRef.current
    const base = spend === "daily" ? { ...now, tokens: now.tokens - 1 } : spend === "bonus" ? spendBonus(now) : now
    if (!base) return
    const code = pickPull(album.codes, collectedIn(base, albumId))
    const pulled = addPull(base, albumId, code)
    // Signed out: say once a day (at most) that the pulls stay on this device.
    let remind = false
    if (signedOut && accountsConfigured() && accountsVisible()) {
      const note = loadGachaNote(), today = todayString()
      if (shouldRemind(note, today)) { remind = true; saveGachaNote(noteShown(note, today)) }
    }
    show(pulled.save, { item: itemOf(albumId, code), dupe: pulled.dupe, traded: false, sets: newlyCompleted(now, pulled.save), remind })
  }

  // The owner's pull (spends nothing), then the free pull of the day, then a
  // bonus pull, then a gift pull: the server takes a gift pull first, and the
  // flag only shows once it has.
  const pull = async () => {
    if (busy) return
    const source = nextPull(save.tokens, giftCount, bonus, unlimited)
    if (!source) return
    setPullError(null); setBonusNote(false)
    if (source === "unlimited") { reveal1("none"); return }
    if (source === "daily" || source === "bonus") { reveal1(source); return }
    if (gifts.status !== "ready") return
    setBusy(true)
    try {
      const count = await gifts.backend.use()
      setGifts({ ...gifts, count })
      reveal1("none")
    } catch (e) {
      if (e instanceof GiftError && e.kind === "no_pulls") setGifts({ ...gifts, count: 0 })
      if (e instanceof GiftError && e.kind === "unavailable") setGifts({ status: "off" })
      setPullError(giftPullError(e))
    } finally {
      setBusy(false)
    }
  }
  const pullLabel = (idle: string) => (busy ? t("Opening a gift pull…") : idle)
  const again = unlimited ? t("Pull again") : t("Pull again ({n})", { n: left })

  // Trade TRADE_COST spares for a missing flag of the player's choosing.
  const tradeFor = (code: string) => {
    const next = trade(save, albumId, code)
    if (!next) return
    show(next, { item: itemOf(albumId, code), dupe: false, traded: true, sets: newlyCompleted(save, next) })
  }

  const choose = (id: string) => {
    const next: Save = { ...save, album: id }
    setSave(next); persist(next); setView(id); setSheet(null)
  }

  const spares = sparesOf(save)
  const albumHave = collectedIn(save, albumId).length
  const albumLeft = album.codes.length - albumHave

  const sheets = (
    <>
      {sheet?.kind === "albums" && <AlbumSheet save={save} chosen={albumId} onChoose={choose} onClose={() => setSheet(null)} />}
      {sheet?.kind === "trade" && <TradeSheet save={save} album={album} onTrade={tradeFor} onClose={() => setSheet(null)} />}
      {sheet?.kind === "flag" && <FlagSheet item={sheet.item} onClose={() => setSheet(null)} />}
      {sheet?.kind === "badges" && <BadgeSheet save={save} onClose={() => setSheet(null)} />}
      {sheet?.kind === "signin" && <SignInSheet bonus={offerBonus} onClose={() => setSheet(null)} />}
    </>
  )

  // ── reveal card ──
  // A face-down card shakes, its edge takes the rarity's colour, then it flips
  // to show the flag; rare and legendary pulls throw a little burst, and so
  // does a pull or trade that finishes a set (with its new badge below). About
  // 1.5 s in all, skipped by a tap, and shown straight away under reduced motion.
  if (reveal) {
    const r = reveal.item.rarity
    const rc = RARITY_COLOR[r]
    const a = albumById(reveal.item.album) ?? ALBUMS[0]
    const have = collectedIn(save, a.id).length
    const done = reveal.sets.map(id => setById(id)).filter((s): s is GachaSet => !!s)
    const bits = done.length ? 28 : r === "legendary" ? 22 : r === "rare" ? 12 : 0
    const rarity = t(RARITY_LABEL[r])
    const eyebrow = reveal.traded ? t("{rarity}, traded in", { rarity }) : reveal.dupe ? t("{rarity}, duplicate", { rarity }) : t("{rarity}, new", { rarity })
    return (
      <div className="gacha-root min-h-screen flex flex-col" style={{ background: T.bg }}>
        <style>{GACHA_CSS}</style>
        <ScreenHeader title={t("Flag Gacha")} subtitle={reveal.traded ? t("Your trade") : t("Your pull")} onBack={onBack}
          right={<HeaderStat accent={ACCENT.codex}>{save.xp} XP</HeaderStat>} />
        <div key={reveal.n} className={`w-full max-w-sm mx-auto px-5 pb-8${skip ? " gacha-skip" : ""}`}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, ["--rc" as string]: rc, ["--rt" as string]: tint(rc, 0.14) }}>
          <div className="gacha-later">
            <ResultHeader icon="gift" accent={rc}
              eyebrow={eyebrow}
              title={reveal.item.label}
              score={reveal.dupe ? t("+{xp} XP and 1 spare (already collected)", { xp: XP_DUPE }) : collectedLine(a, have, a.codes.length)} />
          </div>
          <button type="button" className="gacha-stage" onClick={() => setSkip(true)} aria-label={reveal.traded ? t("Your trade: {flag}", { flag: reveal.item.label }) : t("Your pull: {flag}", { flag: reveal.item.label })}
            style={{ position: "relative", width: 260, maxWidth: "100%", height: 252, padding: 0, background: "transparent", border: "none", cursor: skip ? "default" : "pointer" }}>
            {bits > 0 && (
              <span className="gacha-burst" aria-hidden>
                {Array.from({ length: bits }, (_, i) => (
                  <i key={i} style={{ ["--a" as string]: `${(360 / bits) * i + (i % 2 ? 8 : -8)}deg`, ["--d" as string]: `${215 + (i % 4) * 24}px`,
                    background: done.length ? (i % 3 === 2 ? rc : T.gold) : i % 3 === 2 ? T.text : rc }} />
                ))}
              </span>
            )}
            <span className="gacha-shake" style={{ position: "absolute", inset: 0, display: "block" }}>
              <span className="gacha-flip" style={{ position: "absolute", inset: 0, display: "block" }}>
                {/* Front: the flag and its fact */}
                <span className="gacha-face" style={{ borderRadius: 16, overflow: "hidden", border: `2px solid ${rc}`, background: T.surface, textAlign: "left" }}>
                  <span style={{ display: "block", height: 168, background: reveal.item.img ? T.surfaceHi : T.surface, padding: reveal.item.img ? 12 : 0 }}><FlagPic item={reveal.item} /></span>
                  {/* The padding sits outside the clamp, so a fourth line never peeks out under the third. */}
                  <span style={{ display: "block", padding: "12px 16px" }}>
                    <span style={{ color: T.muted, fontSize: 12, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{reveal.item.fact}</span>
                  </span>
                </span>
                {/* Back: face down until the flip */}
                <span className="gacha-face gacha-back" aria-hidden style={{ borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center",
                  backgroundImage: `repeating-linear-gradient(45deg, ${tint(ACCENT.codex, 0.07)} 0 10px, transparent 10px 20px)` }}>
                  <span style={{ width: 84, height: 84, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                    background: T.surface, border: `2px solid ${tint(ACCENT.codex, 0.35)}` }}>
                    <LineIcon name="gift" size={36} color={ACCENT.codex} />
                  </span>
                </span>
              </span>
            </span>
          </button>
          {/* A finished set: its new badge, named. */}
          {done.length > 0 && (
            <div className="gacha-later" role="status" style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 14,
              background: tint(T.gold, 0.1), border: `1px solid ${tint(T.gold, 0.45)}` }}>
              {done.map(s => {
                const b = badgeOf(s)
                return (
                  <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <BadgeFace icon={b?.icon ?? "flag"} earned size={44} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text, overflowWrap: "anywhere" }}>{t("{set} complete: new badge", { set: t(s.name) })}</div>
                      <div style={{ fontSize: 13, color: ink(T.gold, over(T.gold, 0.1)), marginTop: 2 }}>{b?.title ? t(b.title) : null}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          <div className="gacha-later" style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
            {left > 0
              ? <PrimaryButton onClick={() => void pull()} disabled={busy} aria-busy={busy} accent={ACCENT.codex}>{pullLabel(again)}</PrimaryButton>
              : <PrimaryButton onClick={() => { setReveal(null); setPullError(null) }} accent={ACCENT.codex}>{t("Done")}</PrimaryButton>}
            {pullError && <PullError>{pullError}</PullError>}
            {/* A random pull, so naming the flag spoils nothing. */}
            <ShareResultButton accent={ACCENT.codex}
              share={{ score: `${RARITY_LABEL[r]} pull: ${reveal.item.name}`, details: [`${have}/${a.codes.length} ${nounOf(a)}`, ...done.map(s => `${s.name} complete`)] }} />
            <SecondaryButton onClick={() => { setReveal(null); setPullError(null); setView(a.id); setBrowse(true) }}>{t("Collection")}</SecondaryButton>
          </div>
          {reveal.remind && signedOut && !laterSaid && (
            <KeepPullsNote onSignIn={() => setSheet({ kind: "signin" })}
              onLater={() => { saveGachaNote(noteSnoozed(todayString())); setLaterSaid(true) }} />
          )}
        </div>
        {sheets}
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <style>{GACHA_CSS}</style>
      <ScreenHeader title={t("Flag Gacha")} subtitle={t("One free pull a day")} onBack={onBack}
        right={<HeaderStat accent={ACCENT.codex}>{save.xp} XP</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "4px 16px 24px", gap: 12, width: "100%", maxWidth: 640, margin: "0 auto" }}>
        {!browse ? (
          <>
            {/* The album pulls come from (tap to choose another), and spares. */}
            <div style={{ ...CARD, padding: 0, overflow: "hidden" }}>
              <button type="button" onClick={() => setSheet({ kind: "albums" })} aria-haspopup="dialog"
                aria-label={t("Pulling from {album}: {n} of {total} collected. Change album", { album: t(album.name), n: albumHave, total: album.codes.length })}
                className="geo-row"
                style={{ width: "100%", minHeight: 56, padding: "12px 16px", textAlign: "left", display: "flex", flexDirection: "column", gap: 8, cursor: "pointer", color: T.text, background: "transparent", border: "none" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
                  <AlbumCover album={album} small />
                  <span className="geo-display" style={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: 15, lineHeight: 1.25, color: T.text, overflowWrap: "anywhere" }}>{t(album.name)}</span>
                  <span style={{ fontFamily: FONT.mono, fontSize: 12, color: ink(ACCENT.codex), flexShrink: 0 }}>{albumHave}<span style={{ color: T.dim }}>/{album.codes.length}</span></span>
                  <ChevronRight size={16} color={T.muted} strokeWidth={1.6} absoluteStrokeWidth aria-hidden style={{ flexShrink: 0 }} />
                </span>
                <span style={{ display: "block", width: "100%" }}><Bar thin have={albumHave} total={album.codes.length} /></span>
              </button>
              {/* Spares: one per duplicate, TRADE_COST of them for any missing flag. */}
              <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 52, padding: "4px 8px 4px 16px", borderTop: `1px solid ${T.line}` }}>
                <Layers size={16} strokeWidth={1.6} color={ACCENT.codex} aria-hidden style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, minWidth: 0, fontSize: 13, lineHeight: 1.4, color: T.muted }}>
                  <strong style={{ fontWeight: 700, color: T.text }}>{t(["{n} spare", "{n} spares"], { n: spares })}</strong>
                  {" · "}{albumLeft === 0 ? t("album complete") : t("trade {n} for any flag", { n: TRADE_COST })}
                </span>
                {albumLeft > 0 && spares >= TRADE_COST && (
                  <button type="button" onClick={() => setSheet({ kind: "trade" })} aria-haspopup="dialog" aria-label={t("Trade {n} spares for a flag", { n: TRADE_COST })}
                    style={{ minHeight: 36, padding: "0 16px", borderRadius: 999, flexShrink: 0, fontWeight: 700, fontSize: 13, cursor: "pointer",
                      color: T.onAccent, background: ink(ACCENT.codex, T.onAccent), border: `1px solid ${ink(ACCENT.codex, T.onAccent)}` }}>
                    {t("Trade")}
                  </button>
                )}
              </div>
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, paddingTop: 8 }}>
              <div style={{ width: 96, height: 96, marginBottom: 4, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: tint(ACCENT.codex, 0.1), border: `2px dashed ${tint(ACCENT.codex, 0.4)}` }}><LineIcon name="gift" size={40} color={ACCENT.codex} /></div>
              {left > 0 ? (
                <>
                  <PrimaryButton onClick={() => void pull()} disabled={busy} aria-busy={busy} accent={ACCENT.codex} style={{ maxWidth: 280 }}>{pullLabel(t("Pull a flag"))}</PrimaryButton>
                  <div className="geo-mono" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: T.muted }}>
                    {!!giftCount && !unlimited && <Gift size={13} strokeWidth={1.6} color={ACCENT.codex} aria-hidden />}
                    {pullsText(save.tokens, giftCount, bonus, unlimited)}
                  </div>
                </>
              ) : checking ? (
                <div role="status" aria-busy="true" style={{ color: T.muted, fontSize: 13 }}>{t("Checking your pulls…")}</div>
              ) : (
                <div style={{ textAlign: "center" }}>
                  <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text }}>{t("Out of pulls")}</div>
                  <div style={{ color: T.muted, fontSize: 12, marginTop: 4 }}>
                    {giftCount === 0 && pullError ? `${t("You’ve used every gift pull.")} ` : ""}{t("Come back tomorrow for a free pull.")}
                  </div>
                </div>
              )}
              {bonusNote && (
                <div role="status" style={{ display: "inline-flex", alignItems: "center", gap: 6, maxWidth: "100%", padding: "6px 12px", borderRadius: 12, fontSize: 12, lineHeight: 1.4, fontWeight: 600, color: T.text,
                  background: tint(ACCENT.codex, 0.1), border: `1px solid ${tint(ACCENT.codex, 0.3)}` }}>
                  <Gift size={15} strokeWidth={1.6} color={ACCENT.codex} aria-hidden />
                  {t("+{n} bonus pulls for connecting your email", { n: SIGNUP_BONUS_PULLS })}
                </div>
              )}
              {offerBonus && (
                <button type="button" onClick={() => setSheet({ kind: "signin" })} aria-haspopup="dialog"
                  style={{ minHeight: 44, padding: "0 8px", display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", cursor: "pointer",
                    fontSize: 13, fontWeight: 600, color: ink(ACCENT.codex) }}>
                  <Gift size={15} strokeWidth={1.6} aria-hidden />
                  {t("Sign in to get {n} bonus pulls", { n: SIGNUP_BONUS_PULLS })}
                </button>
              )}
              {pullError && !(left === 0 && giftCount === 0) && <PullError>{pullError}</PullError>}
              <SecondaryButton onClick={() => { setView(albumId); setBrowse(true) }} style={{ maxWidth: 280 }}>{t("View collection →")}</SecondaryButton>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <button type="button" onClick={() => setBrowse(false)}
                style={{ minHeight: 44, padding: "0 8px 0 0", display: "inline-flex", alignItems: "center", gap: 4, background: "transparent", border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, color: T.muted }}>
                <ChevronLeft size={16} strokeWidth={1.6} absoluteStrokeWidth aria-hidden />
                {t("Back to pulls")}
              </button>
              <BadgesButton save={save} onOpen={() => setSheet({ kind: "badges" })} />
            </div>
            <AlbumTabs value={viewAlbum.id} save={save} onChange={setView} />
            <div style={{ paddingTop: 4 }}>
              <Collection save={save} album={viewAlbum} onOpen={item => setSheet({ kind: "flag", item })} />
            </div>
          </div>
        )}
      </div>
      {sheets}
    </div>
  )
}
