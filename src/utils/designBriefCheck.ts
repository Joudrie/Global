// Flag Studio's Daily Design Brief, checked against a design: the live
// checklist in the brief card (src/components/FlagStudioBrief.tsx), and the
// blank layout "Start this brief" lays down. The brief itself is made in
// designBrief.ts, which Today's card uses without any of this.
//
// Everything is read from the design, plus what the studio measures as it
// draws it (BriefFacts): its colours exactly as the colour strip and the
// Design check count them, its height, and how many layers Layers lists.

import { FLAG_W, FULL_WIDTH_SYMBOLS, LAYOUTS, hueFamily, newDesign, stripesDesign } from "./flagStudio"
import type { Design, SymbolKind } from "./flagStudio"
import { SYMBOL_RULES } from "../data/designBriefs"
import type { LayoutId } from "../data/designBriefs"
import type { Brief, BriefRule } from "./designBrief"
import { t, lang } from "../i18n"

export interface BriefFacts {
  /** The flag's colours as the colour strip shows them: near-identical shades count once. */
  colours: string[]
  /** The flag's height when it's FLAG_W wide (its shape). */
  height: number
  /** Everything in Layers: the flag's own pieces and every layer over it, hidden ones too. */
  layers: number
}

type Checked = Pick<Design, "base" | "stripes" | "overlays">

const visible = (d: Checked) => d.overlays.filter(o => !o.hidden)

function layoutMet(id: LayoutId, d: Checked): boolean {
  if (d.base === `layout:${id}`) return true
  const sp = d.base === "stripes" ? d.stripes ?? { dir: "h", w: [1, 1, 1] } : null
  switch (id) {
    case "tricolour-h": return sp?.dir === "h" && sp.w.length === 3
    case "tricolour-v": return sp?.dir === "v" && sp.w.length === 3
    case "stripes": return !!sp && sp.w.length >= 5
    // The full-width symbols draw these over any flag.
    case "nordic": case "saltire": return visible(d).some(o => o.kind === id)
    default: return false
  }
}

/** Whether a design meets one rule. */
export function ruleMet(rule: BriefRule, d: Checked, f: BriefFacts): boolean {
  switch (rule.kind) {
    case "layout": return layoutMet(rule.id, d)
    case "symbol": {
      const kinds: readonly string[] = SYMBOL_RULES[rule.id].kinds
      // A flag's own emblem lifted out of it (Albania's eagle) is an emblem too.
      return visible(d).some(o => kinds.includes(o.kind) || (rule.id === "emblem" && o.kind === "piece" && !!o.piece?.e))
    }
    case "place": {
      // Where the middle of a symbol is; a full-width stripe or cross is everywhere.
      const charges = visible(d).filter(o => !FULL_WIDTH_SYMBOLS.has(o.kind as SymbolKind))
      return rule.at === "hoist"
        ? charges.some(o => o.x < FLAG_W / 3)
        : charges.some(o => o.x < FLAG_W / 2 && o.y < f.height / 2)
    }
    case "colours": return f.colours.length === rule.n
    case "colour": return f.colours.some(c => hueFamily(c) === rule.family)
    case "symbols": return visible(d).length <= rule.max
    case "layers": return f.layers <= rule.max
    case "shape": return f.height > 0 && Math.abs(FLAG_W / f.height - rule.ratio) < 0.03
  }
}

/** The brief's checklist: whether each rule is met, in the brief's order. */
export const checkBrief = (brief: Pick<Brief, "rules">, d: Checked, f: BriefFacts): boolean[] =>
  brief.rules.map(r => ruleMet(r, d, f))

/** What "Start this brief" lays down: the brief's blank layout, named for
 *  its theme, exactly as Templates → Start from a layout would. */
export function briefStartDesign(brief: Pick<Brief, "start" | "theme">): Design {
  const l = LAYOUTS.find(x => x.id === brief.start) ?? LAYOUTS[0]
  return l.stripes ? stripesDesign(l.stripes.dir, l.stripes.colors, brief.theme.name) : newDesign(`layout:${l.id}`, brief.theme.name)
}

/** "a blank Nordic cross layout", for the note under "Start this brief"
 *  (German "ein leeres Layout „Skandinavisches Kreuz“"). */
export function startName(brief: Pick<Brief, "start">): string {
  const name = (LAYOUTS.find(x => x.id === brief.start) ?? LAYOUTS[0]).name
  return t("a blank {layout} layout", { layout: lang() === "en" ? name.toLowerCase().replace("nordic", "Nordic") : t(name) })
}
