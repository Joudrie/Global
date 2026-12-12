import { useEffect, useReducer, useRef, useState } from "react"
import { BookOpen, Anchor, Building2, ChevronDown, Crown, Globe2, GraduationCap, History, Landmark, Lightbulb, MapPin, Rainbow, Shield, Signpost, Star, Users, Vote, X } from "lucide-react"
import type { LucideIcon } from "lucide-react"
import { t } from "../i18n"
import { T, FONT, tint } from "../ui/tokens"
import { LineIcon } from "./icons"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { FAVORITES_EVENT, FAVORITES_KEY, readFavorites, setFavorite } from "../utils/favorites"
import { codexItems, favoriteItems, flagMapItem, gameItems, identifierItem, pageItems, posterItem } from "../ui/sideMenu"
import type { MenuItem } from "../ui/sideMenu"

/* The side menu (SIDE_MENU_TEST in src/features.ts). The ☰
   button at the top left of the home header (MainTabs.tsx) opens it: a drawer
   from the left over a dimmed page. Favourites first (every starred row, in
   the order starred; hidden until there is one), then Flag Map, Flag Identifier, Poster Maker (where it's on), Games and the
   Codex (both fold open), then the other pages. Each row has a star; tapping
   it stars or unstars without going anywhere. Choosing a row, the backdrop,
   the X, Escape or the phone's Back closes it; the keyboard stays inside
   while it's open and goes back to ☰ after. No ads in it. */

// The Codex's own section icons (CodexScreen.tsx).
const CODEX_ICONS: Record<string, LucideIcon> = {
  countries: Globe2, mega: BookOpen, peoples: Users, pride: Rainbow, separatist: MapPin, civic: Vote,
  micronations: Crown, extinct: Landmark, towns: Signpost, cities: Building2, orgs: Building2,
  signal: Anchor, arms: Shield, formerstates: History, proposals: Lightbulb, greek: GraduationCap,
}

// Which folds are open, kept while the page is open (not saved).
const folds = { games: false, codex: false }

const CSS = `
.sm-layer { position: absolute; inset: 0; z-index: 80; }
.sm-scrim { position: absolute; inset: 0; background: ${tint(T.text, 0.45)}; }
.sm-panel { position: absolute; top: 0; bottom: 0; left: 0; width: min(340px, calc(100% - 48px)); display: flex; flex-direction: column;
  background: ${T.bg}; border-right: 1px solid ${T.line}; box-shadow: 0 0 24px -8px ${tint(T.text, 0.5)};
  overflow-y: auto; overscroll-behavior: contain; padding-bottom: calc(16px + env(safe-area-inset-bottom)); }
@media (prefers-reduced-motion: no-preference) {
  .sm-panel { animation: smIn 0.2s ease-out both; }
  .sm-scrim { animation: smFade 0.2s ease-out both; }
  .sm-chev { transition: transform 0.15s ease; }
}
@keyframes smIn { from { transform: translateX(-100%); } to { transform: none; } }
@keyframes smFade { from { opacity: 0; } to { opacity: 1; } }
.sm-head { position: sticky; top: 0; z-index: 1; display: flex; align-items: center; gap: 8px; padding: 16px 8px 8px 16px; background: ${T.bg}; }
.sm-head h2 { flex: 1; min-width: 0; margin: 0; font-family: ${FONT.display}; font-size: 22px; font-weight: 700; color: ${T.text}; outline: none; }
.sm-x { width: 44px; height: 44px; flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 999px;
  background: ${T.surface}; border: 1px solid ${T.line}; color: ${T.muted}; }
.sm-label { margin: 0; padding: 16px 16px 4px; font-size: 10px; color: ${T.dim}; }
.sm-list { list-style: none; margin: 0; padding: 0; }
.sm-row { display: flex; align-items: stretch; border-bottom: 1px solid ${tint(T.line, 0.55)}; }
.sm-go { flex: 1; min-width: 0; min-height: 44px; display: flex; align-items: center; gap: 12px; padding: 8px 4px 8px 16px;
  background: transparent; border: none; text-align: left; color: ${T.text}; font-size: 14px; font-weight: 600; line-height: 1.25; cursor: pointer; }
.sm-go > span { min-width: 0; overflow-wrap: break-word; }
.sm-sub .sm-go { padding-left: 32px; font-weight: 500; }
.sm-star { width: 44px; min-height: 44px; flex-shrink: 0; display: flex; align-items: center; justify-content: center;
  background: transparent; border: none; color: ${T.muted}; cursor: pointer; }
.sm-star[aria-pressed="true"] { color: ${T.gold}; }
.sm-go:hover, .sm-star:hover, .sm-x:hover { background: ${tint(T.text, 0.04)}; }
.sm-go:focus-visible, .sm-star:focus-visible, .sm-x:focus-visible { outline: 2px solid ${T.cyan}; outline-offset: -2px; }
`

function Icon({ item, size = 18 }: { item: MenuItem; size?: number }) {
  const Codex = item.go.kind === "codex" ? CODEX_ICONS[item.icon] : undefined
  return Codex
    ? <Codex size={size} color={T.muted} strokeWidth={1.6} absoluteStrokeWidth aria-hidden />
    : <LineIcon name={item.icon} size={size} color={T.muted} />
}

function Row({ item, starred, onChoose, onStar }: {
  item: MenuItem; starred: boolean; onChoose: (item: MenuItem) => void; onStar: (item: MenuItem) => void
}) {
  const title = t(item.title)
  return (
    <li className="sm-row">
      <button type="button" className="sm-go" onClick={() => onChoose(item)}>
        <Icon item={item} />
        <span>{title}</span>
      </button>
      <button type="button" className="sm-star" onClick={() => onStar(item)} aria-pressed={starred}
        aria-label={t("Add {title} to favorites", { title })} title={starred ? t("Remove from favorites") : t("Add to favorites")}>
        <Star size={18} strokeWidth={1.8} fill={starred ? T.gold : "none"} aria-hidden />
      </button>
    </li>
  )
}

function Fold({ id, title, icon, items, starred, onChoose, onStar }: {
  id: keyof typeof folds; title: string; icon: string; items: MenuItem[]
  starred: (id: string) => boolean; onChoose: (item: MenuItem) => void; onStar: (item: MenuItem) => void
}) {
  const [open, setOpen] = useState(folds[id])
  const toggle = () => setOpen(o => (folds[id] = !o))
  return (
    <li>
      <div className="sm-row">
        <button type="button" className="sm-go" onClick={toggle} aria-expanded={open} aria-controls={`sm-${id}`}>
          <LineIcon name={icon} size={18} color={T.muted} />
          <span>{title}</span>
          <ChevronDown size={17} color={T.muted} strokeWidth={1.6} absoluteStrokeWidth aria-hidden className="sm-chev"
            style={{ flexShrink: 0, marginLeft: "auto", marginRight: 12, transform: open ? "rotate(180deg)" : "none" }} />
        </button>
      </div>
      {open && (
        <ul id={`sm-${id}`} className="sm-list sm-sub">
          {items.map(i => <Row key={i.id} item={i} starred={starred(i.id)} onChoose={onChoose} onStar={onStar} />)}
        </ul>
      )}
    </li>
  )
}

export default function SideMenu({ onClose, onChoose }: { onClose: () => void; onChoose: (item: MenuItem) => void }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useBackToClose(onClose) // the phone's Back closes the menu, not the page
  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close.current(); else keepTabInside(e, dialog.current) }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      back?.focus?.()
    }
  }, [])

  // Redraw when a star changes here, on Play or in another tab.
  const [, bump] = useReducer((n: number) => n + 1, 0)
  useEffect(() => {
    const onStorage = (e: StorageEvent) => { if (e.key === null || e.key === FAVORITES_KEY) bump() }
    window.addEventListener(FAVORITES_EVENT, bump)
    window.addEventListener("storage", onStorage)
    return () => { window.removeEventListener(FAVORITES_EVENT, bump); window.removeEventListener("storage", onStorage) }
  }, [])
  const marks = readFavorites()
  const starred = (id: string) => marks[id]?.on === true
  const onStar = (item: MenuItem) => setFavorite(item.id, !starred(item.id))

  const map = flagMapItem(), identifier = identifierItem(), poster = posterItem()
  const games = gameItems(), codex = codexItems(), pages = pageItems()
  const favourites = favoriteItems(marks, [...(map ? [map] : []), ...(identifier ? [identifier] : []), ...(poster ? [poster] : []), ...games, ...codex, ...pages])

  return (
    <div className="sm-layer">
      <style>{CSS}</style>
      <div className="sm-scrim" onClick={() => close.current()} aria-hidden="true" />
      <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="sm-title" className="sm-panel">
        <div className="sm-head">
          <h2 id="sm-title" ref={heading} tabIndex={-1}>{t("Menu")}</h2>
          <button type="button" className="sm-x" onClick={() => close.current()} aria-label={t("Close")}><X size={20} aria-hidden /></button>
        </div>

        {favourites.length > 0 && (
          <section aria-labelledby="sm-favs">
            <h3 id="sm-favs" className="sm-label geo-micro">{t("Favorites")}</h3>
            <ul className="sm-list">
              {favourites.map(i => <Row key={i.id} item={i} starred onChoose={onChoose} onStar={onStar} />)}
            </ul>
          </section>
        )}

        <section aria-labelledby="sm-browse">
          <h3 id="sm-browse" className="sm-label geo-micro">{t("Browse")}</h3>
          <ul className="sm-list">
            {map && <Row item={map} starred={starred(map.id)} onChoose={onChoose} onStar={onStar} />}
            {identifier && <Row item={identifier} starred={starred(identifier.id)} onChoose={onChoose} onStar={onStar} />}
            {poster && <Row item={poster} starred={starred(poster.id)} onChoose={onChoose} onStar={onStar} />}
            <Fold id="games" title={t("Games")} icon="play" items={games} starred={starred} onChoose={onChoose} onStar={onStar} />
            <Fold id="codex" title={t("Codex")} icon="codex" items={codex} starred={starred} onChoose={onChoose} onStar={onStar} />
          </ul>
        </section>

        <section aria-labelledby="sm-more">
          <h3 id="sm-more" className="sm-label geo-micro">{t("More")}</h3>
          <ul className="sm-list">
            {pages.map(i => <Row key={i.id} item={i} starred={starred(i.id)} onChoose={onChoose} onStar={onStar} />)}
          </ul>
        </section>
      </div>
    </div>
  )
}
