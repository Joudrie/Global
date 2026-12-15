import type { CSSProperties } from "react"
import { T, tint } from "../ui/tokens"
import { FavoriteStar } from "./ui"
import { GamePoster } from "./GamePoster"
import { englishOnly, t } from "../i18n"

/** An "English" badge on games whose own screen isn't translated yet into the
 *  language in use (englishOnly() in src/i18n). Off for now: the first German
 *  wave shows none. Switch it on to label them all at once. */
export const ENGLISH_ONLY_BADGES = false

// Its own file, not ui.tsx (which the home screen loads at once): a tile
// draws a GamePoster, and the posters load with the Play tab.

/* ── Flag tile: the flag-forward catalogue card. A framed GamePoster up top
   (art that *demonstrates* the game — see GamePoster), serif title beneath.
   The flag is inset with parchment around it so it reads calm, not loud.
   With onFavorite, a FavoriteStar sits in the poster's top-right corner. ─── */
export function FlagTile({ id, title, subtitle, accent, onClick, style, favorite = false, onFavorite }:
  { id: string; title: string; subtitle: string; accent: string; onClick: () => void; style?: CSSProperties
    favorite?: boolean; onFavorite?: (el: HTMLElement) => void }) {
  const card = (
    <button onClick={onClick} className="geo-tap carto-card"
      style={{
        width: 140, flexShrink: 0, textAlign: "left", padding: 7, borderRadius: 14,
        display: "flex", flexDirection: "column", gap: 8, position: "relative",
        ["--wash" as string]: tint(accent, 0.4),
        ...style,
        ...(onFavorite ? { width: "100%" } : null),
      }}>
      <div data-poster="" style={{ position: "relative", width: "100%", aspectRatio: "140 / 72", borderRadius: 9, overflow: "hidden", border: `1px solid ${T.line}`, background: tint(accent, 0.08) }}>
        <GamePoster id={id} accent={accent} />
        {ENGLISH_ONLY_BADGES && englishOnly(id) && (
          <span lang="en" title={t("This game is still in English")} style={{ position: "absolute", left: 4, bottom: 4, padding: "1px 5px", borderRadius: 4,
            fontSize: 9, fontWeight: 700, background: T.surface, color: T.muted, border: `1px solid ${T.line}` }}>EN</span>
        )}
      </div>
      <div style={{ padding: "0 3px 3px" }}>
        <div className="geo-display" style={{ color: T.text, fontWeight: 700, fontSize: 13, lineHeight: 1.14, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", minHeight: "2.28em" }}>{title}</div>
        <div style={{ color: T.muted, fontSize: 10, marginTop: 2, lineHeight: 1.2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{subtitle}</div>
      </div>
    </button>
  )
  if (!onFavorite) return card
  return (
    <div className="fav-host fav-tile" style={{ position: "relative", flexShrink: 0, width: style?.width ?? 140 }}>
      {card}
      {/* 4px inside the poster's corner (the card's padding is 7) */}
      <FavoriteStar on={favorite} title={title} onToggle={onFavorite} style={{ top: 11, right: 11 }} />
    </div>
  )
}
