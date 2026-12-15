import { MousePointer2 } from "lucide-react"
import { T, tint } from "../ui/tokens"

// Flag Studio's poster: a flag being made. Blue and gold stripes, a red star
// mid-edit with its selection box and handles, and the pointer that placed it.
// Its own file so Today's carousel (MainTabs.tsx) can draw it without loading
// every game's poster (GamePoster.tsx uses it too). Fills its parent.

// The star's ten points, outer and inner, around (50, 34).
const STAR = Array.from({ length: 10 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.2 : 11
  return `${(50 + r * Math.cos(a)).toFixed(2)},${(34 + r * Math.sin(a)).toFixed(2)}`
}).join(" ")

// With `animate`, the pointer does the work in an 8-second loop (index.css → .fs-anim):
// it clicks the middle stripe (gold to white), drags the star in from the
// corner, clicks the top stripe (blue to red, the star turns blue), then
// rests. Still under prefers-reduced-motion.
export function FlagStudioArt({ hero = false, animate = false }: { hero?: boolean; animate?: boolean }) {
  return (
    <div className={animate ? "fs-anim" : undefined} style={{ position: "absolute", inset: 0 }}>
      <svg viewBox="0 0 100 66.7" preserveAspectRatio="none" style={{ width: "100%", height: "100%", display: "block" }}>
        <rect className="fs-band" x={0} y={0} width={100} height={16.7} fill="#0B3D91" />
        <rect className="fs-mid" x={0} y={16.7} width={100} height={33.3} fill="#FCD116" />
        <rect className="fs-band" x={0} y={50} width={100} height={16.7} fill="#0B3D91" />
        <g className="fs-star">
        <polygon className="fs-star-fill" points={STAR} fill="#C8102E" />
        <g className="fs-select">
        <rect x={37.5} y={21.5} width={25} height={25} fill="none" stroke="#5C8CA8" strokeWidth={0.6} strokeDasharray="1.6 1.2" />
        <line x1={50} y1={21.5} x2={50} y2={16} stroke="#5C8CA8" strokeWidth={0.6} />
        <circle cx={50} cy={15} r={1.6} fill="#FFFFFF" stroke="#5C8CA8" strokeWidth={0.6} />
        <rect x={61} y={45} width={3} height={3} rx={0.6} fill="#FFFFFF" stroke="#5C8CA8" strokeWidth={0.6} />
        </g>
        </g>
      </svg>
      <span className="fs-cursor" style={{ position: "absolute", left: "63%", top: "68%", filter: `drop-shadow(0 2px 3px ${tint(T.text, 0.5)})` }}>
        <MousePointer2 size={hero ? 26 : 16} color={T.text} fill="#FFFFFF" strokeWidth={1.6} />
      </span>
    </div>
  )
}
