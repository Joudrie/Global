import { PenTool } from "lucide-react"
import { T } from "../ui/tokens"
import { remixBase, openRemix } from "../utils/codexRemix"
import { t } from "../i18n"

// "Redesign this flag", under a flag in a Codex detail: opens Flag Studio on
// it, every shape recolourable (src/utils/codexRemix.ts). Nothing shows for a
// flag that can't be opened there yet (one still hotlinked from Commons).
export default function RemixButton({ url, name, style }: { url: string; name: string; style?: React.CSSProperties }) {
  const base = remixBase(url)
  if (!base) return null
  return (
    <button type="button" className="geo-tap codex-remix" title={t("Open {name} in Flag Studio to recolour and change it", { name })}
      onClick={e => { e.stopPropagation(); openRemix(base, name) }}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8, minHeight: 44, padding: "0 14px", borderRadius: 10,
        border: `1px solid ${T.line}`, background: T.surface, color: T.text, fontSize: 13, fontWeight: 600, cursor: "pointer", ...style }}>
      <PenTool size={15} strokeWidth={1.8} aria-hidden="true" /> {t("Redesign this flag")}
    </button>
  )
}
