import { useState, useMemo, useEffect, useRef, lazy, Suspense } from "react"
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react"
import { createPortal } from "react-dom"
import { Award, Check, ChevronLeft, ChevronRight, CircleAlert, Gift, Layers, Lock, Smartphone, X } from "lucide-react"
import { FLAGS } from "../data/flags"
import { SUB_FLAGS } from "../data/subdivisions"
import { achievementById } from "../data/achievements"
import { todayString } from "../utils/prng"
import { T as PAPER, ACCENT as PAPER_ACCENT, FONT, tint } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { LineIcon } from "./icons"
import { PrimaryButton, SecondaryButton, ShareResultButton } from "./gameUi"
import { PinSpinner } from "./GachaRitual"
import { useAccount } from "../account/useAccount"
import { accountsConfigured, accountsVisible, hasStoredSession, SIGN_IN_RETURN } from "../accounts"
import { GiftError, hasUnlimitedPulls, nextPull, pullsLeft, pullsText } from "../account/gifts"
import type { GiftsBackend } from "../account/gifts"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import {
  ALBUMS, COUNTRIES, GACHA_SETS, SIGNUP_BONUS_PULLS, TRADE_COST, XP_DUPE,
  addPull, albumById, bonusLeft, chosenAlbum, collectedIn, completedSets, grantSignupBonus, hadSignupBonus, isVaultedSet, missingIn, newlyCompleted, pickPull,
  readGacha, setBadgeId, setById, setProgress, setsOfAlbum, sparesOf, spendBonus, totalCollected, trade, vaultedCount,
} from "../utils/gacha"
import type { Album, GachaSave, GachaSet, SetProgress } from "../utils/gacha"
import PinStage, { PIN_CSS, PinPicture, preloadPins } from "./PinStage"
import { countryName, nameOf, regionName } from "../i18n/places"
import { loadGachaNote, noteShown, noteSnoozed, saveGachaNote, shouldRemind } from "../profile/nudges"
import { t, lang } from "../i18n"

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
// Flag Gacha is night blue and gold throughout, like the stage its pins sit
// on: this screen's own palette, in place of the app's paper one. Gold reads
// on the blue as it is (ink() below never darkens it).
const NIGHT = { text: "#FFF7E6", muted: "#C3CCDD", dim: "#98A3B8", gold: "#E9C46F" }
const T = {
  ...PAPER,
  void: "#070B13", bg: "#0B111C", surface: "#18233A", surfaceHi: "#1F2C47",
  line: "#34435F", lineHi: "#4A5B7D",
  text: NIGHT.text, muted: NIGHT.muted, dim: NIGHT.dim, onAccent: "#2A1C08",
  amber: NIGHT.gold, gold: NIGHT.gold, green: "#86C79F", danger: "#FF8F78",
}
const ACCENT = { ...PAPER_ACCENT, codex: NIGHT.gold, today: NIGHT.gold }
const ink = (c: string, _on?: string) => c
/** `c` at `a` over `on` (the screen's blue), as a solid colour. */
const over = (c: string, a: number, on: string = T.bg) => {
  const rgb = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [rgb(c), rgb(on)]
  return "#" + x.map((v, i) => Math.round(v * a + y[i] * (1 - a)).toString(16).padStart(2, "0")).join("")
}
const NIGHT_BG = "radial-gradient(130% 70% at 50% 30%, #2b3b57 0%, #141d2e 58%, #0b111c 100%)"
const NIGHT_PRIMARY: CSSProperties = { background: "linear-gradient(180deg, #ECC873, #C9983F)", border: "1px solid #E2B85E", color: "#2A1C08" }
const NIGHT_OFF: CSSProperties = { background: "#1F2C47", border: "1px solid #34435F", color: NIGHT.dim }
const NIGHT_SECONDARY: CSSProperties = { background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.22)", color: NIGHT.text, padding: "0 10px" }
const gold = (off?: boolean) => (off ? NIGHT_OFF : NIGHT_PRIMARY)

/** The screen's header: back, the title, XP. */
function NightHeader({ title, subtitle, xp, onBack }: { title: string; subtitle?: string; xp: number; onBack: () => void }) {
  return (
    <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px 8px" }}>
      <button type="button" onClick={onBack} aria-label={t("Back")} className="gacha-night-back">
        <ChevronLeft size={22} strokeWidth={1.8} absoluteStrokeWidth aria-hidden />
      </button>
      <div style={{ flex: 1, minWidth: 0 }}>
        <h1 className="geo-display" style={{ margin: 0, color: NIGHT.text, fontWeight: 700, fontSize: 20, lineHeight: 1.1, overflowWrap: "break-word" }}>{title}</h1>
        {subtitle && <div style={{ color: NIGHT.dim, fontSize: 12, marginTop: 2 }}>{subtitle}</div>}
      </div>
      <span className="gacha-night-xp">{xp} XP</span>
    </header>
  )
}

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

// ── what a flag shows ───────────────────────────────────────────────────────
// A country is its enamel pin (src/pins/, PinStage): live 3D in the reveal and
// its sheet, the baked picture in the collection. A regional album's flags
// (in the vault for now) keep their own self-hosted flagUrl from SUB_FLAGS.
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
}
const FLAG_BY = new Map(FLAGS.map(f => [f.code, f]))
const SUB_BY = new Map(SUB_FLAGS.map(s => [s.code, s]))
function itemOf(album: string, code: string): Item {
  if (album === COUNTRIES) {
    const f = FLAG_BY.get(code)
    return { album, code, name: f?.name ?? code, label: f ? nameOf(f) : code, img: null, where: t(f?.region ?? ""), fact: f ? t(f.funFact) : "" }
  }
  const s = SUB_BY.get(code)
  const about = albumById(album)?.about
  return { album, code, name: s?.name ?? code, label: s ? regionName(s.name) : code, img: s?.flagUrl ?? null,
    where: s ? countryName(s.countryCode, s.countryName) : "", fact: about ? t(about) : "" }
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
      <div aria-hidden onClick={() => close.current()} style={{ position: "absolute", inset: 0, background: "rgba(3,6,12,.6)" }} />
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
        <PrimaryButton onClick={() => { if (picked) onTrade(picked.code) }} disabled={!picked} style={gold(!picked)}>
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

/** The stage a pin sits on: dark, with a soft light behind it, in both themes. */
const PIN_STAGE_BG = "radial-gradient(120% 90% at 50% 40%, #2b3b57 0%, #141d2e 60%, #0b111c 100%)"

/** A collected pin, in 3D to turn over, with its fact. */
function FlagSheet({ item, onClose }: { item: Item; onClose: () => void }) {
  const pin = item.album === COUNTRIES
  return (
    <Sheet title={item.label} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 4 }}>
        {pin ? (
          <div style={{ height: 240, borderRadius: 12, overflow: "hidden", background: PIN_STAGE_BG }}>
            <PinStage code={item.code} mode="view" />
          </div>
        ) : (
          <div style={{ height: 160, borderRadius: 12, overflow: "hidden", border: `1px solid ${T.line}`, background: item.img ? T.surfaceHi : T.surface, padding: item.img ? 12 : 0 }}>
            <FlagPic item={item} />
          </div>
        )}
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span style={{ fontSize: 13, color: T.muted }}>{item.where}</span>
          {pin && <span style={{ fontSize: 12, color: T.dim }}>{t("Drag to turn it over")}</span>}
        </div>
        {item.fact && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.text }}>{item.fact}</p>}
      </div>
    </Sheet>
  )
}

/** Every set and its badge: earned (gold) or how far along. */
/** The sets whose badges show: those in play, and any vaulted set already finished. */
const shownSets = (save: GachaSave) => GACHA_SETS.filter(s => !isVaultedSet(s) || setProgress(save, s).left === 0)

function BadgeSheet({ save, onClose }: { save: GachaSave; onClose: () => void }) {
  const all = shownSets(save).map(s => setProgress(save, s))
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
/** On the pull's night-blue screen (NIGHT). */
function KeepPullsNote({ onSignIn, onLater }: { onSignIn: () => void; onLater: () => void }) {
  return (
    <div className="gacha-later" role="note" aria-labelledby="gacha-keep-title"
      style={{ width: "100%", display: "flex", flexDirection: "column", gap: 8, padding: 12, borderRadius: 14, background: "rgba(255,255,255,.06)", border: "1px solid rgba(255,255,255,.16)" }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <Smartphone size={18} strokeWidth={1.6} color={NIGHT.gold} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
          <span id="gacha-keep-title" style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.35, color: NIGHT.text }}>{t("Your pulls are saved only on this device")}</span>
          <span style={{ fontSize: 13, lineHeight: 1.4, color: NIGHT.muted }}>{t("Sign in to keep your flags, pulls and progress on every device.")}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: 8 }}>
        <button type="button" onClick={onLater}
          style={{ minHeight: 44, padding: "0 12px", borderRadius: 999, fontSize: 13, fontWeight: 600, cursor: "pointer", color: NIGHT.muted, background: "transparent", border: "1px solid transparent" }}>
          {t("Not now")}
        </button>
        <button type="button" onClick={onSignIn} aria-haspopup="dialog"
          style={{ minHeight: 44, padding: "0 16px", borderRadius: 999, fontSize: 13, fontWeight: 700, cursor: "pointer",
            color: "#2A1C08", background: "linear-gradient(180deg, #ECC873, #C9983F)", border: "1px solid #E2B85E" }}>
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
        {/* The account card is the app's own, on paper. */}
        <div style={{ padding: 12, borderRadius: 14, background: PAPER.bg }}>
          <AccountCard compact />
        </div>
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
  const sets = shownSets(save)
  const done = new Set(completedSets(save))
  const earned = sets.filter(s => done.has(s.id)).length
  return (
    <button type="button" onClick={onOpen} aria-haspopup="dialog" aria-label={t("Set badges: {n} of {total} earned", { n: earned, total: sets.length })}
      style={{ minHeight: 44, padding: "0 0 0 8px", display: "inline-flex", alignItems: "center", gap: 6, background: "transparent", border: "none", cursor: "pointer",
        fontSize: 13, fontWeight: 600, color: T.text }}>
      <Award size={16} strokeWidth={1.6} color={ink(T.gold)} aria-hidden />
      {t("Badges")}
      <span style={{ fontFamily: FONT.mono, fontSize: 12, color: ink(T.gold) }}>{earned}<span style={{ color: T.dim }}>/{sets.length}</span></span>
      <ChevronRight size={15} strokeWidth={1.6} absoluteStrokeWidth color={T.muted} aria-hidden />
    </button>
  )
}

/** A set's flags: each collected one its pin, the rest a quiet "?". */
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
        if (item.album === COUNTRIES) {
          return (
            <button key={item.code} type="button" onClick={() => onOpen(item)} aria-haspopup="dialog" aria-label={item.label} className="gacha-pin"
              style={{ ...tile, overflow: "visible", cursor: "pointer", border: "none", background: "transparent", padding: 4 }}>
              <PinPicture code={item.code} />
            </button>
          )
        }
        return (
          <button key={item.code} type="button" onClick={() => onOpen(item)} aria-haspopup="dialog" aria-label={item.label}
            style={{ ...tile, cursor: "pointer", border: `1px solid ${T.line}`, background: item.img ? T.surfaceHi : "#2A3858" }}>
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
      <VaultLine n={vaultedCount(save)} />
    </div>
  )
}

/** The regional flags a player collected, kept while their pins are made. */
function VaultLine({ n }: { n: number }) {
  if (n <= 0) return null
  return (
    <div role="note" style={{ display: "flex", alignItems: "flex-start", gap: 8, padding: 12, borderRadius: 12, border: `1px dashed ${T.lineHi}`, color: T.muted, fontSize: 13, lineHeight: 1.45 }}>
      <Lock size={16} strokeWidth={1.6} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
      <span>{t(["Your {n} regional flag is stored safely. It comes back when its 3D pin is ready.", "Your {n} regional flags are stored safely. They come back when their 3D pins are ready."], { n })}</span>
    </div>
  )
}

const VAULT_SEEN = "globalio_gacha_vault_seen"
/** Once per device, for a player with regional flags: where they went. */
function VaultNotice({ n, onClose }: { n: number; onClose: () => void }) {
  return (
    <div role="status" style={{ ...CARD, display: "flex", flexDirection: "column", gap: 8, borderColor: tint(T.gold, 0.45), background: tint(T.gold, 0.08) }}>
      <div style={{ display: "flex", alignItems: "flex-start", gap: 8 }}>
        <Lock size={18} strokeWidth={1.6} color={ink(T.gold)} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
        <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
          <span className="geo-display" style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.3, color: T.text }}>{t("Flag Gacha is now 3D pins")}</span>
          <span style={{ fontSize: 13, lineHeight: 1.45, color: T.muted }}>
            {t(["Pulls are national flags for now, each one an enamel pin. Your {n} regional flag is stored safely: you keep it, and it comes back when its pin is made.", "Pulls are national flags for now, each one an enamel pin. Your {n} regional flags are stored safely: you keep them, and they come back when their pins are made."], { n })}
          </span>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="button" onClick={onClose}
          style={{ minHeight: 44, padding: "0 16px", borderRadius: 999, fontSize: 13, fontWeight: 700, cursor: "pointer", color: T.text, background: T.surface, border: `1px solid ${T.line}` }}>
          {t("Got it")}
        </button>
      </div>
    </div>
  )
}

// The reveal itself is the pin's (src/pins/view.ts): face down and charging,
// a fast spin to face up, a landing and a shine. These are the screen's own:
// the confetti once it lands, and the words coming in under it.
const GACHA_CSS = `
.gacha-night { background: ${NIGHT_BG}; background-color: #0b111c; color: ${NIGHT.text}; }
.gacha-night-back { width: 44px; height: 44px; border-radius: 999px; display: flex; align-items: center; justify-content: center;
  background: rgba(255,255,255,.07); border: 1px solid rgba(255,255,255,.2); color: ${NIGHT.muted}; cursor: pointer; }
.gacha-night-xp { padding: 6px 12px; border-radius: 999px; font-weight: 700; font-size: 14px; color: ${NIGHT.gold};
  background: rgba(233,196,111,.1); border: 1px solid rgba(233,196,111,.4); }
.gacha-root { overflow-x: hidden; overflow-x: clip; } /* the burst flies past the screen's edges, never widens the page */
.gacha-chips { scrollbar-width: none; -webkit-overflow-scrolling: touch; }
.gacha-chips::-webkit-scrollbar { display: none; }
@media (hover: hover) and (pointer: fine) { .gacha-chips { scrollbar-width: thin; scrollbar-color: ${T.lineHi} transparent; } } /* a mouse can see and drag it */
.gacha-chip::before { content: ""; position: absolute; inset: -6px -3px; } /* a 44px tap target around a 32px chip */
.gacha-pin img { filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.3)); }
.gacha-burst { position: absolute; left: 50%; top: 50%; width: 0; height: 0; pointer-events: none; }
.gacha-burst i { position: absolute; left: -6px; top: -4px; width: 12px; height: 8px; border-radius: 2px; opacity: 0; }
@keyframes gachaName { from { opacity: 0; transform: translateY(8px) scale(.96); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; } }
@keyframes gachaIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
@keyframes gachaBurst { 0% { opacity: 1; transform: rotate(var(--a)) translateY(-60px) scale(1); }
  65% { opacity: 1; } 100% { opacity: 0; transform: rotate(var(--a)) translateY(calc(-1 * var(--d))) rotate(140deg) scale(0.7); } }
@media (prefers-reduced-motion: no-preference) {
  .gacha-in { animation: gachaIn 0.35s ease-out both; }
  .gacha-name { animation: gachaName 0.6s ease-out 1s both; }
  .gacha-after { animation: gachaIn 0.4s ease-out 1.35s both; }
  .gacha-later { animation: gachaIn 0.4s ease-out 1.6s both; }
  .gacha-burst i { animation: gachaBurst 1s cubic-bezier(0.15, 0.7, 0.3, 1) both; }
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
  // Tapping the stage during the reveal skips to the landing (a count, so
  // each tap is a new skip); `landed` is the reveal whose pin has landed.
  const [skip, setSkip] = useState(0)
  const [landed, setLanded] = useState(0)
  // The 3D code, loading while the player reads the screen.
  useEffect(() => { void preloadPins().catch(() => {}) }, [])
  // Once per device, for a player with regional flags: where they went.
  const [vaultNote, setVaultNote] = useState(() => {
    if (vaultedCount(save) === 0) return false
    try { return !localStorage.getItem(VAULT_SEEN) } catch { return false }
  })
  const closeVaultNote = () => { setVaultNote(false); try { localStorage.setItem(VAULT_SEEN, "1") } catch { /* ignore */ } }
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

  // Night blue to the screen's edges: past them too, when a phone bounces the page.
  useEffect(() => {
    const el = document.documentElement, was = el.style.backgroundColor
    el.style.backgroundColor = "#0b111c"
    // The phone's bars, in the same blue.
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]'), prevTint = meta?.content
    if (meta) meta.content = "#0b111c"
    return () => { el.style.backgroundColor = was; if (meta && prevTint != null) meta.content = prevTint }
  }, [])

  // Save, then show the flag with the reveal (a pull or a trade).
  const show = (next: Save, r: Omit<Reveal, "n">) => {
    setSave(next); persist(next); setSkip(0); setSheet(null)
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

  // ── the reveal ──
  // The pin comes in face down, charges, spins to face up and lands (about 2
  // s; a tap skips to the landing, and reduced motion shows it landed). Then
  // its name and fact, confetti for a new pin (more when it finishes a set,
  // with the new badge), and what to do next.
  if (reveal) {
    const a = albumById(reveal.item.album) ?? ALBUMS[0]
    const have = collectedIn(save, a.id).length
    const done = reveal.sets.map(id => setById(id)).filter((s): s is GachaSet => !!s)
    const down = landed === reveal.n
    const bits = done.length ? 30 : reveal.dupe ? 0 : 16
    const eyebrow = reveal.traded ? t("Traded in") : reveal.dupe ? t("Duplicate pin") : t("New pin")
    const n = reveal.n
    return (
      <div className="gacha-root gacha-night min-h-screen flex flex-col">
        <style>{GACHA_CSS + PIN_CSS}</style>
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "14px 16px 4px" }}>
          <button type="button" onClick={onBack} aria-label={t("Back")} className="gacha-night-back">
            <ChevronLeft size={22} strokeWidth={1.8} absoluteStrokeWidth aria-hidden />
          </button>
          <h1 className="sr-only">{t("Flag Gacha")}</h1>
          <span className="gacha-night-xp">{save.xp} XP</span>
        </header>
        <div key={n} className="w-full max-w-sm mx-auto px-5 pb-10" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          {/* New pin, top left; how many are collected, top right. */}
          <div className={down ? "gacha-in" : undefined} style={{ width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, minHeight: 24, visibility: down ? "visible" : "hidden" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 7, color: NIGHT.gold, fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", flexShrink: 0 }}>
              <Gift size={18} strokeWidth={1.7} absoluteStrokeWidth aria-hidden />{eyebrow}
            </span>
            <span style={{ color: NIGHT.dim, fontSize: 13, textAlign: "right" }}>{collectedLine(a, have, a.codes.length)}</span>
          </div>
          <div style={{ position: "relative", width: "100%" }}>
            <button type="button" onClick={() => setSkip(k => k + 1)} disabled={down}
              aria-label={reveal.traded ? t("Your trade: {flag}", { flag: reveal.item.label }) : t("Your pull: {flag}", { flag: reveal.item.label })}
              style={{ position: "relative", display: "block", width: "100%", height: 300, padding: 0, background: "transparent", border: "none", cursor: down ? "default" : "pointer" }}>
              <PinStage code={reveal.item.code} mode="reveal" skip={skip} onLand={() => setLanded(n)} />
            </button>
            {down && bits > 0 && (
              <span className="gacha-burst" aria-hidden>
                {Array.from({ length: bits }, (_, i) => (
                  <i key={i} style={{ ["--a" as string]: `${(360 / bits) * i + (i % 2 ? 8 : -8)}deg`, ["--d" as string]: `${170 + (i % 4) * 26}px`,
                    animationDelay: `${(i % 3) * 40}ms`, background: i % 3 === 0 ? NIGHT.gold : i % 3 === 1 ? "#8fb3ff" : "#fff" }} />
                ))}
              </span>
            )}
          </div>
          {!down && <p style={{ margin: 0, fontSize: 12, color: NIGHT.dim }}>{t("Tap to skip")}</p>}
          {down && (
            <>
              {/* The name, a second after the pin lands; then its fact. */}
              <h2 className="geo-display gacha-name" role="status" style={{ margin: 0, textAlign: "center", fontWeight: 800, fontSize: 30, lineHeight: 1.15, color: NIGHT.text, overflowWrap: "anywhere" }}>
                {reveal.item.label}
              </h2>
              {reveal.dupe && <p className="gacha-after" style={{ margin: "-6px 0 0", fontSize: 13, color: NIGHT.gold, textAlign: "center" }}>{t("+{xp} XP and 1 spare (already collected)", { xp: XP_DUPE })}</p>}
              {reveal.item.fact && <p className="gacha-after" style={{ margin: 0, width: "100%", fontSize: 15, lineHeight: 1.55, color: NIGHT.muted, textAlign: "center" }}>{reveal.item.fact}</p>}
              {/* A finished set: its new badge, named. */}
              {done.length > 0 && (
                <div className="gacha-after" role="status" style={{ width: "100%", display: "flex", flexDirection: "column", gap: 12, padding: 16, borderRadius: 14,
                  background: "rgba(233,196,111,.1)", border: "1px solid rgba(233,196,111,.45)" }}>
                  {done.map(s => {
                    const b = badgeOf(s)
                    return (
                      <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <BadgeFace icon={b?.icon ?? "flag"} earned size={44} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: NIGHT.text, overflowWrap: "anywhere" }}>{t("{set} complete: new badge", { set: t(s.name) })}</div>
                          <div style={{ fontSize: 13, color: NIGHT.gold, marginTop: 2 }}>{b?.title ? t(b.title) : null}</div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
              <div className="gacha-later" style={{ display: "flex", flexDirection: "column", gap: 10, width: "100%", marginTop: 6 }}>
                {left > 0
                  ? <PrimaryButton onClick={() => void pull()} disabled={busy} aria-busy={busy} style={gold(busy)}>{pullLabel(again)}</PrimaryButton>
                  : <PrimaryButton onClick={() => { setReveal(null); setPullError(null) }} style={NIGHT_PRIMARY}>{t("Done")}</PrimaryButton>}
                {pullError && <PullError>{pullError}</PullError>}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <SecondaryButton onClick={() => { setReveal(null); setPullError(null); setView(a.id); setBrowse(true) }} style={NIGHT_SECONDARY}>{t("Collection")}</SecondaryButton>
                  {/* A random pull, so naming the flag spoils nothing. */}
                  <ShareResultButton accent={NIGHT.gold} buttonStyle={NIGHT_SECONDARY}
                    share={{ score: `Pulled the ${reveal.item.name} pin`, details: [`${have}/${a.codes.length} ${nounOf(a)}`, ...done.map(s => `${s.name} complete`)] }} />
                </div>
              </div>
              {reveal.remind && signedOut && !laterSaid && (
                <KeepPullsNote onSignIn={() => setSheet({ kind: "signin" })}
                  onLater={() => { saveGachaNote(noteSnoozed(todayString())); setLaterSaid(true) }} />
              )}
            </>
          )}
        </div>
        {sheets}
      </div>
    )
  }

  return (
    <div className="gacha-root gacha-night min-h-screen flex flex-col">
      <NightHeader title={t("Flag Gacha")} subtitle={t("One free pull a day")} xp={save.xp} onBack={onBack} />
      <style>{GACHA_CSS + PIN_CSS}</style>

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "4px 16px 24px", gap: 12, width: "100%", maxWidth: 640, margin: "0 auto" }}>
        {!browse ? (
          <>
            {vaultNote && <VaultNotice n={vaultedCount(save)} onClose={closeVaultNote} />}
            {/* The album pulls come from (tap to choose another, when there's
                more than one in play), and spares. */}
            <div style={{ ...CARD, padding: 0, overflow: "hidden" }}>
              {ALBUMS.length > 1 ? (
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
              ) : (
                <div style={{ width: "100%", minHeight: 56, padding: "12px 16px", display: "flex", flexDirection: "column", gap: 8, color: T.text }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
                    <AlbumCover album={album} small />
                    <span className="geo-display" style={{ flex: 1, minWidth: 0, fontWeight: 700, fontSize: 15, lineHeight: 1.25, color: T.text, overflowWrap: "anywhere" }}>{t("Country pins")}</span>
                    <span style={{ fontFamily: FONT.mono, fontSize: 12, color: ink(ACCENT.codex), flexShrink: 0 }}>{albumHave}<span style={{ color: T.dim }}>/{album.codes.length}</span></span>
                  </span>
                  <Bar thin have={albumHave} total={album.codes.length} label={collectedLine(album, albumHave, album.codes.length)} />
                </div>
              )}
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
              <PinSpinner size={120} />
              {left > 0 ? (
                <>
                  <PrimaryButton onClick={() => void pull()} disabled={busy} aria-busy={busy} style={{ ...gold(busy), maxWidth: 280 }}>{pullLabel(t("Pull a flag"))}</PrimaryButton>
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
              <SecondaryButton onClick={() => { setView(albumId); setBrowse(true) }} style={{ ...NIGHT_SECONDARY, maxWidth: 280 }}>{t("View collection →")}</SecondaryButton>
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
            {ALBUMS.length > 1 && <AlbumTabs value={viewAlbum.id} save={save} onChange={setView} />}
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
