import { useId, useState } from "react"
import type { CSSProperties } from "react"
import { ChevronDown } from "lucide-react"
import { T, ink } from "../ui/tokens"
import { t, msg, punct } from "../i18n"

/* "Source": the one credit every picture and fact in the app carries. A small
   button that reads as a link; tapping it unfolds the details right under it
   (the text's source, the image's, its author and its license, each linked
   where there's a page to go to), and tapping again folds them away. Used by
   the Codex (coats of arms, cities, towns, subdivisions, former state flags,
   the identity and historical rows), Flag Map's place card, Whose Arms and
   Flag Studio. The content pages (scripts/prerender.mjs) keep their own
   credit lines. No ads here, ever. */

export type SourceLine = {
  /** What the line credits: a msg() key ("Article", "Image", "Author", "License" …). */
  label: string
  /** The name shown: "Wikipedia", "Wikimedia Commons", an author, a license. */
  text: string
  href?: string
}

export const SOURCE_LABELS = {
  article: msg("Article"),
  image: msg("Image"),
  author: msg("Author"),
  license: msg("License"),
  flagImage: msg("Flag image"),
  mapData: msg("Map data"),
}

/** The page of a Creative Commons license (or CC0), from its short name; else undefined. */
export function licenseUrl(name: string | undefined): string | undefined {
  if (!name) return undefined
  const m = /^CC[- ]?(BY(?:-(?:SA|ND|NC|NC-SA|NC-ND))?)[- ]?(\d\.\d)/i.exec(name.trim())
  if (m) return `https://creativecommons.org/licenses/${m[1].toLowerCase()}/${m[2]}/`
  if (/^CC0\b/i.test(name.trim())) return "https://creativecommons.org/publicdomain/zero/1.0/"
  return undefined
}

/** A Wikimedia Commons picture's credit, as the Codex's coats of arms carry it. */
export type CommonsCredit = { commons: string; author?: string; licence?: string; licenceUrl?: string }

/** The lines for a Commons picture, with the text's own source first when it has one. */
export function commonsLines(c: CommonsCredit | null | undefined, opts: { article?: string; imageLabel?: string } = {}): SourceLine[] {
  const lines: SourceLine[] = []
  if (opts.article) lines.push({ label: SOURCE_LABELS.article, text: "Wikipedia", href: opts.article })
  if (c?.commons) lines.push({ label: opts.imageLabel ?? SOURCE_LABELS.image, text: c.commons.includes("//commons.") ? "Wikimedia Commons" : "Wikipedia", href: c.commons })
  if (c?.author) lines.push({ label: SOURCE_LABELS.author, text: c.author })
  if (c?.licence) lines.push({ label: SOURCE_LABELS.license, text: c.licence, href: c.licenceUrl ?? licenseUrl(c.licence) })
  return lines
}

/** Flag Map's credit for a place's flag ([Commons page, license, author];
 *  flagmap/types.ts → fc): the picture, its author and its license. */
export function flagMapCreditLines(credit: readonly string[] | null | undefined): SourceLine[] {
  if (!credit?.[0]) return []
  const [page, licence, author] = credit
  const lines: SourceLine[] = [{ label: SOURCE_LABELS.flagImage, text: "Wikimedia Commons", href: page }]
  if (author) lines.push({ label: SOURCE_LABELS.author, text: author })
  if (licence) lines.push({ label: SOURCE_LABELS.license, text: licence, href: licenseUrl(licence) })
  return lines
}

export default function SourceCredit({ lines, color, style }: { lines: SourceLine[]; color?: string; style?: CSSProperties }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  const shown = lines.filter(l => l.text)
  if (!shown.length) return null
  const linkColor = ink(color ?? T.muted, T.surface)
  return (
    <div className="src-credit" style={style}>
      <style>{SOURCE_CSS}</style>
      <button type="button" className="src-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen(o => !o)}
        style={{ color: linkColor }}>
        {t("Source")}
        <ChevronDown size={12} strokeWidth={2} aria-hidden style={{ transform: open ? "rotate(180deg)" : "none" }} />
      </button>
      {open && (
        <dl id={id} className="src-list">
          {shown.map((l, i) => (
            <div key={i} className="src-row">
              <dt>{t(l.label)}{punct(":")}</dt>
              <dd>{l.href
                ? <a href={l.href} target="_blank" rel="noopener noreferrer" style={{ color: linkColor }}>{l.text}</a>
                : l.text}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

const SOURCE_CSS = `
.src-credit { font-size: 12px; line-height: 1.5; }
.src-btn { display: inline-flex; align-items: center; gap: 4px; min-height: 44px; padding: 0; margin: 0; background: none; border: 0;
  font: inherit; font-size: 12px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
.src-list { margin: 0 0 4px; padding: 8px 12px; border-radius: 8px; background: ${T.bg}; border: 1px solid ${T.line}; color: ${T.muted};
  display: grid; gap: 4px; overflow-wrap: anywhere; }
.src-row { display: flex; flex-wrap: wrap; gap: 0 4px; }
.src-row dt { margin: 0; color: ${T.dim}; }
.src-row dd { margin: 0; color: ${T.text}; }
.src-row a { font-weight: 600; text-decoration: underline; text-underline-offset: 2px; }
`
