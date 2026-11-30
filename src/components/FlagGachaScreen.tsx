import { useState, useMemo, useEffect, useRef } from "react"
import type { CSSProperties, KeyboardEvent as ReactKeyboardEvent, ReactNode } from "react"
import { createPortal } from "react-dom"
import { Check, ChevronRight, CircleAlert, Gift, Layers, X } from "lucide-react"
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
import { accountsConfigured, hasStoredSession } from "../accounts"
import { GiftError, nextPull, pullsLeft, pullsText } from "../account/gifts"
import type { GiftsBackend } from "../account/gifts"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import {
  ALBUMS, COUNTRIES, GACHA_SETS, TRADE_COST, XP_DUPE,
  addPull, albumById, chosenAlbum, collectedIn, completedSets, missingIn, newlyCompleted, pickPull,
  rarityOf, readGacha, setBadgeId, setById, setProgress, setsOfAlbum, sparesOf, totalCollected, trade,
} from "../utils/gacha"
import type { Album, GachaSave, GachaSet, Rarity, SetProgress } from "../utils/gacha"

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
  if (kind === "no_pulls") return "Your gift pulls are used up."
  if (kind === "signed_out") return "Sign in again to use your gift pulls."
  if (kind === "unavailable") return "Gift pulls aren’t available right now."
  return "Couldn’t open a gift pull. Check your connection and try again."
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
const RARITY_LABEL: Record<Rarity, string> = { legendary: "Legendary", rare: "Rare", common: "Common" }

// ── what a flag shows ───────────────────────────────────────────────────────
// Country flags draw with FlagImage (self-hosted, with CDN fallbacks); a
// regional album's flags with their own self-hosted flagUrl from SUB_FLAGS.
interface Item {
  album: string
  code: string
  name: string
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
    return { album, code, name: f?.name ?? code, img: null, where: f?.region ?? "", fact: f?.funFact ?? "", rarity }
  }
  const s = SUB_BY.get(code)
  return { album, code, name: s?.name ?? code, img: s?.flagUrl ?? null, where: s?.countryName ?? "", fact: albumById(album)?.about ?? "", rarity }
}
const byName = (a: Item, b: Item) => a.name.localeCompare(b.name)
const SET_ITEMS = new Map<string, Item[]>()
/** A set's flags, A to Z. */
function itemsOf(set: GachaSet): Item[] {
  let list = SET_ITEMS.get(set.id)
  if (!list) { list = set.codes.map(c => itemOf(set.album, c)).sort(byName); SET_ITEMS.set(set.id, list) }
  return list
}
/** "countries", "US states": what a count of an album's flags is of. */
const nounOf = (a: Album) => (a.id === COUNTRIES ? "countries" : a.name)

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

function Bar({ have, total, label }: { have: number; total: number; label?: string }) {
  const pct = total ? Math.round((have / total) * 100) : 0
  const track: CSSProperties = { height: 8, borderRadius: 999, background: tint(ACCENT.codex, 0.12), overflow: "hidden" }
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
function AlbumCover({ album }: { album: Album }) {
  if (!album.country) {
    return (
      <span aria-hidden style={{ width: 42, height: 42, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
        background: tint(ACCENT.codex, 0.1), border: `1px solid ${tint(ACCENT.codex, 0.3)}` }}>
        <LineIcon name="globe" size={20} color={ACCENT.codex} />
      </span>
    )
  }
  return (
    <span aria-hidden style={{ width: 42, height: 28, borderRadius: 4, overflow: "hidden", flexShrink: 0, border: `1px solid ${T.line}`, display: "block" }}>
      <FlagImage code={album.country} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
    </span>
  )
}

/** One set's progress: its badge, the count, a bar and how many to go. */
function SetHeader({ p, heading }: { p: SetProgress; heading: "h2" | "h3" }) {
  const b = badgeOf(p.set)
  const done = p.left === 0
  const H = heading
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
      <BadgeFace icon={b?.icon ?? "flag"} earned={done} size={36} />
      <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
          <H className="geo-display" style={{ margin: 0, fontWeight: 700, fontSize: heading === "h2" ? 16 : 14, color: T.text, minWidth: 0, overflowWrap: "anywhere" }}>{p.set.name}</H>
          <span style={{ fontFamily: FONT.mono, fontSize: 12, color: T.muted, flexShrink: 0 }}>{p.have}<span style={{ color: T.dim }}>/{p.total}</span></span>
        </div>
        <Bar have={p.have} total={p.total} label={`${p.set.name}: ${p.have} of ${p.total} collected`} />
        <div style={{ fontSize: 12, lineHeight: 1.4, color: done ? ink(T.gold) : T.muted }}>
          {done ? `Badge earned: ${b?.title ?? "set complete"}` : `${p.left} to go for the badge ${b ? `“${b.title}”` : ""}`}
        </div>
      </div>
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
          <button type="button" onClick={() => close.current()} aria-label="Close" className="geo-tap"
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
    <Sheet title="Choose an album" onClose={onClose}>
      <p style={{ margin: "0 0 12px", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        Your free pull and any gift pulls come from this album. You can switch whenever you like; every album keeps its own collection.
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
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{a.name}</span>
                  <span style={{ fontSize: 12, color: T.muted }}>{have >= total ? `All ${total} collected` : `${have} of ${total} collected`}</span>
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
  const shown = q.trim() ? missing.filter(i => plain(i.name).includes(plain(q.trim()))) : missing
  const picked = missing.find(i => i.code === pick)
  const spares = sparesOf(save)
  return (
    <Sheet title={`Trade ${TRADE_COST} spares for a flag`} onClose={onClose}
      footer={
        <PrimaryButton onClick={() => { if (picked) onTrade(picked.code) }} disabled={!picked} accent={ACCENT.codex}>
          {picked ? `Trade for ${picked.name}` : "Choose a flag first"}
        </PrimaryButton>
      }>
      <p style={{ margin: "0 0 12px", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
        You have {spares} spares. Pick any flag you’re missing from {album.name}; you’ll see it when it’s revealed.
      </p>
      {missing.length > 12 && (
        <label style={{ display: "block", marginBottom: 8 }}>
          <span style={{ display: "block", fontSize: 13, fontWeight: 600, color: T.text, marginBottom: 4 }}>Find a flag</span>
          <input type="search" value={q} onChange={e => setQ(e.target.value)} autoComplete="off" spellCheck={false}
            style={{ width: "100%", minWidth: 0, height: 44, padding: "0 12px", borderRadius: 10, border: `1px solid ${T.lineHi}`, background: T.bg, color: T.text, fontSize: 16 }} />
        </label>
      )}
      <ul aria-label={`Flags missing from ${album.name}`} style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {shown.map(i => {
          const on = i.code === pick
          return (
            <li key={i.code}>
              <button type="button" aria-pressed={on} onClick={() => setPick(i.code)}
                style={{ ...ROW, minHeight: 48, background: on ? tint(ACCENT.codex, 0.1) : "transparent", borderRadius: on ? 8 : 0 }}>
                <span aria-hidden style={{ width: 36, height: 24, borderRadius: 4, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                  border: `1px solid ${T.line}`, background: tint(T.muted, 0.08), color: T.dim, fontSize: 13 }}>?</span>
                <span style={{ flex: 1, minWidth: 0, fontSize: 15, fontWeight: on ? 600 : 400 }}>{i.name}</span>
                {album.id === COUNTRIES && <span style={{ fontSize: 12, color: T.muted, flexShrink: 0 }}>{i.where}</span>}
                <span aria-hidden style={{ width: 20, flexShrink: 0, display: "flex", justifyContent: "center" }}>
                  {on && <Check size={18} strokeWidth={2} color={ink(ACCENT.codex)} />}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      {shown.length === 0 && <p role="status" style={{ margin: "8px 0", fontSize: 13, color: T.muted }}>No missing flag matches “{q.trim()}”.</p>}
    </Sheet>
  )
}

/** A collected flag, larger, with its fact. */
function FlagSheet({ item, onClose }: { item: Item; onClose: () => void }) {
  const rc = RARITY_COLOR[item.rarity]
  return (
    <Sheet title={item.name} onClose={onClose}>
      <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 4 }}>
        <div style={{ height: 160, borderRadius: 12, overflow: "hidden", border: `2px solid ${rc}`, background: item.img ? T.surfaceHi : T.surface, padding: item.img ? 12 : 0 }}>
          <FlagPic item={item} />
        </div>
        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
          <span className="geo-micro" style={{ fontSize: 11, padding: "4px 8px", borderRadius: 999, color: ink(rc, over(rc, 0.12, T.surface)), background: tint(rc, 0.12), border: `1px solid ${tint(rc, 0.4)}` }}>{RARITY_LABEL[item.rarity]}</span>
          <span style={{ fontSize: 13, color: T.muted }}>{item.where}</span>
        </div>
        {item.fact && <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.text }}>{item.fact}</p>}
      </div>
    </Sheet>
  )
}

// ── the collection ──────────────────────────────────────────────────────────

/** Album tabs: arrow keys, Home and End move between them (ARIA tabs). */
function AlbumTabs({ value, save, onChange }: { value: string; save: GachaSave; onChange: (id: string) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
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
    <div role="tablist" aria-label="Albums" style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
      {ALBUMS.map((a, i) => {
        const on = a.id === value
        const wash = over(ACCENT.codex, 0.12, T.surface)
        return (
          <button key={a.id} ref={el => { refs.current[i] = el }} type="button" role="tab" id={`gacha-tab-${a.id}`}
            aria-selected={on} aria-controls="gacha-panel" tabIndex={on ? 0 : -1}
            onClick={() => onChange(a.id)} onKeyDown={e => onKey(e, i)}
            style={{ minHeight: 44, padding: "0 14px", borderRadius: 999, display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 600, cursor: "pointer",
              color: on ? ink(ACCENT.codex, wash) : T.text, background: on ? wash : T.surface, border: `1px solid ${on ? ACCENT.codex : T.line}` }}>
            {a.tab}
            {done.has(a.id === COUNTRIES ? "world" : a.id) && <Check size={14} strokeWidth={2} color={ink(T.gold, on ? wash : T.surface)} aria-label="complete" role="img" />}
          </button>
        )
      })}
    </div>
  )
}

/** Every set badge earned so far, across every album. */
function BadgeShelf({ save }: { save: GachaSave }) {
  const earned = completedSets(save).map(id => setById(id)).filter((s): s is GachaSet => !!s)
  return (
    <section aria-labelledby="gacha-badges" style={CARD}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
        <h2 id="gacha-badges" className="geo-display" style={{ margin: 0, fontWeight: 700, fontSize: 16, color: T.text }}>Set badges</h2>
        <span style={{ fontFamily: FONT.mono, fontSize: 13, color: ink(T.gold) }}>{earned.length}<span style={{ color: T.dim }}>/{GACHA_SETS.length}</span></span>
      </div>
      {earned.length ? (
        <ul style={{ listStyle: "none", margin: "12px 0 0", padding: 0, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {earned.map(s => {
            const b = badgeOf(s)
            return (
              <li key={s.id} style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 12px 4px 4px", borderRadius: 999, background: tint(T.gold, 0.08), border: `1px solid ${tint(T.gold, 0.3)}`, maxWidth: "100%" }}>
                <BadgeFace icon={b?.icon ?? "flag"} earned size={28} />
                <span style={{ fontSize: 13, fontWeight: 600, color: T.text, minWidth: 0, overflowWrap: "anywhere" }}>{b?.title ?? s.name}</span>
              </li>
            )
          })}
        </ul>
      ) : (
        <p style={{ margin: "8px 0 0", fontSize: 13, lineHeight: 1.5, color: T.muted }}>
          Finish a set to earn its badge: a region, all 197 countries, or a whole album. Badges also show on your profile.
        </p>
      )}
    </section>
  )
}

function Tiles({ items, have, onOpen }: { items: Item[]; have: Set<string>; onOpen: (item: Item) => void }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))", gap: 8 }}>
      {items.map(item => {
        const got = have.has(item.code)
        const tile: CSSProperties = { aspectRatio: "3/2", minHeight: 44, width: "100%", padding: 0, borderRadius: 6, overflow: "hidden", position: "relative", display: "block" }
        if (!got) {
          return (
            <div key={item.code} role="img" aria-label="Not collected yet"
              style={{ ...tile, border: `1px solid ${T.line}`, background: tint(T.muted, 0.08), display: "flex", alignItems: "center", justifyContent: "center", color: T.dim, fontSize: 14 }}>?</div>
          )
        }
        return (
          <button key={item.code} type="button" onClick={() => onOpen(item)} aria-haspopup="dialog" aria-label={`${item.name}, ${RARITY_LABEL[item.rarity]}`}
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
    <div role="tabpanel" id="gacha-panel" aria-labelledby={`gacha-tab-${album.id}`} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <div style={CARD}><SetHeader p={setProgress(save, whole)} heading="h2" /></div>
      {regions.length === 0 && <Tiles items={itemsOf(whole)} have={have} onOpen={onOpen} />}
      {regions.map(set => (
        <section key={set.id} aria-label={set.name} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <SetHeader p={setProgress(save, set)} heading="h3" />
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

interface Reveal { item: Item; dupe: boolean; traded: boolean; sets: string[]; n: number }
type SheetState = null | { kind: "albums" } | { kind: "trade" } | { kind: "flag"; item: Item }

export default function FlagGachaScreen({ onBack }: Props) {
  const [save, setSave] = useState<Save>(load)
  const [reveal, setReveal] = useState<null | Reveal>(null)
  // Tapping the card during the reveal skips straight to the flag.
  const [skip, setSkip] = useState(false)
  // Open on the pull when today's pull is waiting; otherwise straight into the
  // collection, so "Gacha Collection" is one tap to the grid. New players (no
  // pulls yet) start on pulls.
  const [browse, setBrowseState] = useState(() => totalCollected(save) > 0 && save.tokens <= 0)
  const chose = useRef(false)
  const setBrowse = (on: boolean) => { chose.current = true; setBrowseState(on) }
  const [sheet, setSheet] = useState<SheetState>(null)
  // The album pulls come from (kept in the save), and the one the collection shows.
  const albumId = chosenAlbum(save)
  const album = albumById(albumId) ?? ALBUMS[0]
  const [view, setView] = useState(albumId)
  const viewAlbum = albumById(view) ?? ALBUMS[0]

  // Gift pulls: looked up once the account is known (signed-in players only).
  const { svc, view: account } = useAccount()
  const signedIn = !!account?.ready && account.signedIn
  const who = signedIn ? account?.email ?? "" : null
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
  // Gift pulls waiting: open on the pull, unless the player already chose.
  useEffect(() => { if (giftCount && !chose.current) setBrowseState(false) }, [giftCount])

  const [busy, setBusy] = useState(false)
  const [pullError, setPullError] = useState<string | null>(null)
  const left = pullsLeft(save.tokens, giftCount)

  // Save, then show the flag with the reveal (a pull or a trade).
  const show = (next: Save, r: Omit<Reveal, "n">) => {
    setSave(next); persist(next); setSkip(false); setSheet(null)
    setReveal(prev => ({ ...r, n: (prev?.n ?? 0) + 1 }))
  }

  // Show a new flag from the chosen album (src/utils/gacha.ts pickPull: most
  // pulls are a flag still missing). The daily pull is spent here; a gift
  // pull was already spent on the server (spendDaily false).
  const reveal1 = (spendDaily: boolean) => {
    const code = pickPull(album.codes, collectedIn(save, albumId))
    const pulled = addPull(save, albumId, code)
    const next: Save = { ...pulled.save, tokens: spendDaily ? save.tokens - 1 : save.tokens }
    show(next, { item: itemOf(albumId, code), dupe: pulled.dupe, traded: false, sets: newlyCompleted(save, next) })
  }

  // The free pull of the day first, then a gift pull: the server takes one
  // first, and the flag only shows once it has.
  const pull = async () => {
    if (busy) return
    const source = nextPull(save.tokens, giftCount)
    if (!source) return
    setPullError(null)
    if (source === "daily") { reveal1(true); return }
    if (gifts.status !== "ready") return
    setBusy(true)
    try {
      const count = await gifts.backend.use()
      setGifts({ ...gifts, count })
      reveal1(false)
    } catch (e) {
      if (e instanceof GiftError && e.kind === "no_pulls") setGifts({ ...gifts, count: 0 })
      if (e instanceof GiftError && e.kind === "unavailable") setGifts({ status: "off" })
      setPullError(giftPullError(e))
    } finally {
      setBusy(false)
    }
  }
  const pullLabel = (idle: string) => (busy ? "Opening a gift pull…" : idle)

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
    const how = reveal.traded ? "Traded in" : reveal.dupe ? "Duplicate" : "New"
    return (
      <div className="gacha-root min-h-screen flex flex-col" style={{ background: T.bg }}>
        <style>{GACHA_CSS}</style>
        <ScreenHeader title="Flag Gacha" subtitle={reveal.traded ? "Your trade" : "Your pull"} onBack={onBack}
          right={<HeaderStat accent={ACCENT.codex}>{save.xp} XP</HeaderStat>} />
        <div key={reveal.n} className={`w-full max-w-sm mx-auto px-5 pb-8${skip ? " gacha-skip" : ""}`}
          style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16, ["--rc" as string]: rc, ["--rt" as string]: tint(rc, 0.14) }}>
          <div className="gacha-later">
            <ResultHeader icon="gift" accent={rc}
              eyebrow={`${RARITY_LABEL[r]}, ${how.toLowerCase()}`}
              title={reveal.item.name}
              score={reveal.dupe ? `+${XP_DUPE} XP and 1 spare (already collected)` : `${have} of ${a.codes.length} ${nounOf(a)} collected`} />
          </div>
          <button type="button" className="gacha-stage" onClick={() => setSkip(true)} aria-label={`Your ${reveal.traded ? "trade" : "pull"}: ${reveal.item.name}`}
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
                  <span style={{ padding: "12px 16px", color: T.muted, fontSize: 12, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{reveal.item.fact}</span>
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
                      <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text, overflowWrap: "anywhere" }}>{s.name} complete: new badge</div>
                      <div style={{ fontSize: 13, color: ink(T.gold, over(T.gold, 0.1)), marginTop: 2 }}>{b?.title}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
          <div className="gacha-later" style={{ display: "flex", flexDirection: "column", gap: 12, width: "100%" }}>
            {left > 0
              ? <PrimaryButton onClick={() => void pull()} disabled={busy} aria-busy={busy} accent={ACCENT.codex}>{pullLabel(`Pull again (${left})`)}</PrimaryButton>
              : <PrimaryButton onClick={() => { setReveal(null); setPullError(null) }} accent={ACCENT.codex}>Done</PrimaryButton>}
            {pullError && <PullError>{pullError}</PullError>}
            {/* A random pull, so naming the flag spoils nothing. */}
            <ShareResultButton accent={ACCENT.codex}
              share={{ score: `${RARITY_LABEL[r]} pull: ${reveal.item.name}`, details: [`${have}/${a.codes.length} ${nounOf(a)}`, ...done.map(s => `${s.name} complete`)] }} />
            <SecondaryButton onClick={() => { setReveal(null); setPullError(null); setView(a.id); setBrowse(true) }}>Collection</SecondaryButton>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title="Flag Gacha" subtitle="One free pull a day" onBack={onBack}
        right={<HeaderStat accent={ACCENT.codex}>{save.xp} XP</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "8px 16px 24px", gap: 16, width: "100%", maxWidth: 640, margin: "0 auto" }}>
        {!browse ? (
          <>
            {/* The album pulls come from: tap to choose another. */}
            <button type="button" onClick={() => setSheet({ kind: "albums" })} aria-haspopup="dialog"
              aria-label={`Pulling from ${album.name}: ${albumHave} of ${album.codes.length} collected. Change album`}
              style={{ ...CARD, width: "100%", textAlign: "left", display: "flex", flexDirection: "column", gap: 8, cursor: "pointer", color: T.text }}>
              <span style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
                <AlbumCover album={album} />
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span className="geo-micro" style={{ display: "block", fontSize: 11, color: T.muted }}>Pulling from</span>
                  <span className="geo-display" style={{ display: "block", fontWeight: 700, fontSize: 16, color: T.text, overflowWrap: "anywhere" }}>{album.name}</span>
                </span>
                <span style={{ fontFamily: FONT.mono, fontSize: 13, color: ink(ACCENT.codex), flexShrink: 0 }}>{albumHave}<span style={{ color: T.dim }}>/{album.codes.length}</span></span>
              </span>
              <span style={{ display: "block", width: "100%" }}><Bar have={albumHave} total={album.codes.length} /></span>
              <span style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, width: "100%", fontSize: 12, color: T.muted }}>
                <span>{albumLeft ? `${albumLeft} to go` : "Album complete. Choose another to keep collecting."}</span>
                <span style={{ display: "inline-flex", alignItems: "center", gap: 2, fontWeight: 600, color: ink(ACCENT.codex), flexShrink: 0 }}>
                  Change album <ChevronRight size={15} color={ink(ACCENT.codex)} strokeWidth={1.6} absoluteStrokeWidth aria-hidden />
                </span>
              </span>
            </button>

            {/* Spares: one per duplicate, TRADE_COST of them for any missing flag. */}
            <div style={{ ...CARD, display: "flex", alignItems: "center", gap: 12 }}>
              <span aria-hidden style={{ width: 40, height: 40, borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center",
                background: tint(ACCENT.codex, 0.1), border: `1px solid ${tint(ACCENT.codex, 0.3)}` }}>
                <Layers size={18} strokeWidth={1.6} color={ACCENT.codex} />
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="geo-display" style={{ fontWeight: 700, fontSize: 15, color: T.text }}>{spares} {spares === 1 ? "spare" : "spares"}</div>
                <div style={{ fontSize: 12, lineHeight: 1.4, color: T.muted, marginTop: 2 }}>
                  {albumLeft === 0 ? "Every flag in this album is yours."
                    : spares >= TRADE_COST ? `Trade ${TRADE_COST} for any flag you’re missing.`
                    : `A duplicate pull gives you a spare. ${TRADE_COST - spares} more and you can trade for a flag you choose.`}
                </div>
              </div>
              {albumLeft > 0 && spares >= TRADE_COST && (
                <button type="button" onClick={() => setSheet({ kind: "trade" })} aria-haspopup="dialog" aria-label={`Trade ${TRADE_COST} spares for a flag`}
                  style={{ minHeight: 44, padding: "0 16px", borderRadius: 999, flexShrink: 0, fontWeight: 700, fontSize: 14, cursor: "pointer",
                    color: T.onAccent, background: ink(ACCENT.codex, T.onAccent), border: `1px solid ${ink(ACCENT.codex, T.onAccent)}` }}>
                  Trade
                </button>
              )}
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <div style={{ width: 112, height: 112, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: tint(ACCENT.codex, 0.1), border: `2px dashed ${tint(ACCENT.codex, 0.4)}` }}><LineIcon name="gift" size={44} color={ACCENT.codex} /></div>
              {!!giftCount && (
                <div style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "8px 12px", borderRadius: 999,
                  background: tint(ACCENT.codex, 0.1), border: `1px solid ${tint(ACCENT.codex, 0.3)}`, color: T.text, fontSize: 13, fontWeight: 600 }}>
                  <Gift size={16} strokeWidth={1.6} color={ACCENT.codex} aria-hidden />
                  Gift pulls from Globalio: {giftCount}
                </div>
              )}
              {left > 0 ? (
                <>
                  <PrimaryButton onClick={() => void pull()} disabled={busy} aria-busy={busy} accent={ACCENT.codex} style={{ maxWidth: 280 }}>{pullLabel("Pull a flag")}</PrimaryButton>
                  <div className="geo-mono" style={{ fontSize: 11, color: T.muted }}>{pullsText(save.tokens, giftCount)}</div>
                </>
              ) : gifts.status === "loading" ? (
                <div role="status" aria-busy="true" style={{ color: T.muted, fontSize: 13 }}>Checking for gift pulls…</div>
              ) : (
                <div style={{ textAlign: "center" }}>
                  <div className="geo-display" style={{ fontWeight: 700, fontSize: 16, color: T.text }}>Out of pulls</div>
                  <div style={{ color: T.muted, fontSize: 12, marginTop: 4 }}>
                    {giftCount === 0 && pullError ? "You’ve used every gift pull. " : ""}Come back tomorrow for a free pull.
                  </div>
                </div>
              )}
              {pullError && !(left === 0 && giftCount === 0) && <PullError>{pullError}</PullError>}
              <SecondaryButton onClick={() => { setView(albumId); setBrowse(true) }} style={{ maxWidth: 280 }}>View collection →</SecondaryButton>
            </div>
          </>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <button onClick={() => setBrowse(false)} className="geo-micro geo-tap" style={{ alignSelf: "flex-start", color: T.muted, background: "transparent", minHeight: 44, fontSize: 12 }}>← Back to pulls</button>
            <BadgeShelf save={save} />
            <AlbumTabs value={viewAlbum.id} save={save} onChange={setView} />
            <Collection save={save} album={viewAlbum} onOpen={item => setSheet({ kind: "flag", item })} />
          </div>
        )}
      </div>
      {sheets}
    </div>
  )
}
