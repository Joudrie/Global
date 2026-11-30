// One game's share card: its poster from the app (src/components/GamePoster.tsx)
// beside its name and tagline (scripts/game-pages.mjs). scripts/og/games.mjs
// calls window.renderCard(id) for each game, waits for it, and screenshots it.
import { createRoot } from "react-dom/client"
import { GamePoster } from "../../src/components/GamePoster"
import { REGISTRY } from "../../src/ui/registry"
import { ACCENT, tint } from "../../src/ui/tokens"
import { GAME_PAGES } from "../game-pages.mjs"

const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

function Card({ id }: { id: string }) {
  const entry = REGISTRY.find(e => e.id === id)
  const page = (GAME_PAGES as Record<string, { tagline: string }>)[id]
  if (!entry || !page) throw new Error(`No game ${id}`)
  const accent = ACCENT[entry.accent]
  return (
    <div className="card">
      <div className="art">
        <div className="poster" style={{ background: `linear-gradient(${tint(accent, 0.08)}, ${tint(accent, 0.08)}), #FFFCF4` }}>
          <GamePoster id={id} accent={accent} variant="hero" />
        </div>
      </div>
      <div className="text">
        <div className="eyebrow">{entry.tool ? "A GLOBALIO TOOL" : "A GLOBALIO GAME"}</div>
        <h1>{entry.title}</h1>
        <div className="tagline">{cap(page.tagline)}</div>
        <div className="rule" />
        <div className="credit">{entry.tool ? "Free to use" : "Free to play"} · globalio.app</div>
      </div>
    </div>
  )
}

const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

// The name as large as fits on one line, from 84px down to 56px (a longer
// name then takes two lines).
function fitTitle() {
  const h1 = document.querySelector("h1")
  if (!h1) return
  for (let size = 84; size >= 56; size -= 4) {
    h1.style.fontSize = `${size}px`
    if (h1.scrollWidth <= h1.clientWidth && h1.offsetHeight < size * 1.5) return
  }
}

// Fonts, every image (a flag that fails falls back to another source, which
// loads anew) and the map shapes, which size themselves after their first paint.
async function settle() {
  await frame()
  await document.fonts.ready
  for (let i = 0; i < 200; i++) {
    if ([...document.images].every(img => img.complete)) break
    await wait(50)
  }
  fitTitle()
  await frame()
  await wait(150)
}

const root = createRoot(document.getElementById("root")!)
declare global { interface Window { renderCard: (id: string) => Promise<void> } }
window.renderCard = async (id: string) => {
  root.render(<Card key={id} id={id} />)
  await settle()
}
document.body.dataset.ready = "1"
