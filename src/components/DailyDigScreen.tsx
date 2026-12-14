import { useEffect, useRef, useState } from "react"
// The questions and answers: fetched as their own file (about 90 KB gzipped).
import bankUrl from "../dailydig/bank.json?url"
import { DIG_KEY, DIG_PIC_KEY, mountDig } from "../dailydig/game"
import type { Bank } from "../dailydig/game"
import { t } from "../i18n"
import { readProfile } from "../profile/local"

/* Daily Dig (test site only: src/features.ts → DAILY_DIG_TEST): five
   questions a day; the rarer a right answer, the deeper the drill digs.
   The game itself is src/dailydig/game.ts, drawn on one canvas; this screen
   mounts it full height and hands it what the app knows: the player's name,
   their picture, today's saved answers and where Back and the Codex go.

   Saved per day in globalio_dailydig_v1 ({ day, ans }); the picture the
   player chose in globalio_dailydig_pic ({ id, custom }). */

interface Props {
  name: string | null
  onBack: () => void
  onFinish: () => void
  onCodex: (section: string) => void
}

const read = (key: string): unknown => { try { return JSON.parse(localStorage.getItem(key) ?? "null") } catch { return null } }
const write = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)) } catch { /* not saved */ } }

/** The picture to dig with: the one chosen here, else the profile's flag,
 *  else the country the browser's language names, else the UK's. */
function startPicture(bank: Bank): { id: string; custom: string | null } {
  const countries = bank.countries, ents = bank.ent
  const saved = read(DIG_PIC_KEY) as { id?: unknown; custom?: unknown } | null
  if (saved && typeof saved.id === "string") {
    if (saved.id === "custom" && typeof saved.custom === "string" && saved.custom.startsWith("data:image/")) return { id: "custom", custom: saved.custom }
    if (countries[saved.id] || ents[saved.id]) return { id: saved.id, custom: null }
  }
  const pic = readProfile().picture
  if (pic?.kind === "flag" && countries[pic.code.toUpperCase()]) return { id: pic.code.toUpperCase(), custom: null }
  for (const l of navigator.languages ?? []) {
    const region = l.split("-")[1]?.toUpperCase()
    if (region && countries[region]) return { id: region, custom: null }
  }
  return { id: "GB", custom: null }
}

export default function DailyDigScreen({ name, onBack, onFinish, onCodex }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [bank, setBank] = useState<Bank | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let live = true
    fetch(bankUrl).then(r => r.ok ? r.json() : Promise.reject(r.status)).then(b => { if (live) setBank(b) }, () => { if (live) setFailed(true) })
    return () => { live = false }
  }, [])
  const cb = useRef({ onBack, onFinish, onCodex })
  cb.current = { onBack, onFinish, onCodex }
  useEffect(() => {
    const el = box.current
    if (!el || !bank) return
    const pic = startPicture(bank)
    const saved = read(DIG_KEY) as { day?: unknown; ans?: unknown } | null
    return mountDig(el, {
      bank,
      name,
      pic: pic.id,
      custom: pic.custom,
      savePic: (id, custom) => write(DIG_PIC_KEY, { id, custom }),
      saved: saved && typeof saved.day === "string" && Array.isArray(saved.ans) ? { day: saved.day, ans: saved.ans } : null,
      save: (day, ans) => write(DIG_KEY, { day, ans }),
      onBack: () => cb.current.onBack(),
      onFinish: () => cb.current.onFinish(),
      onCodex: section => cb.current.onCodex(section),
      cheat: !!import.meta.env.DEV || import.meta.env.BASE_URL === "/Global/",
    })
    // Mounted once the questions are in: the name is read as the game starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bank])
  return (
    <div style={{ position: "fixed", inset: 0, background: "#140c08", zIndex: 1, display: "flex", justifyContent: "center" }}>
      <div ref={box} style={{ height: "100%", width: "100%", maxWidth: 480 }} />
      {!bank && (
        <div role="status" style={{ position: "absolute", inset: 0, display: "grid", placeItems: "center", color: "#d9c3a0", fontWeight: 700, textAlign: "center", padding: 24 }}>
          {failed ? <div>{t("Today’s dig couldn’t load. Check your connection and try again.")}<br /><button type="button" onClick={onBack} style={{ marginTop: 16, minHeight: 44, padding: "0 20px", borderRadius: 12, fontWeight: 800 }}>{t("Back")}</button></div> : t("Loading…")}
        </div>
      )}
    </div>
  )
}
