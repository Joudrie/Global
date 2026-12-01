import { Globe2, Flame } from 'lucide-react'
import { toPng } from 'html-to-image'
import type { ShareResult } from "../utils/storage"
import { quizShareText, resultGameId } from "../utils/resultShare"
import { T, FONT, tint } from "../ui/tokens"
import { ShareResultButton } from "./gameUi"
import { t, lang, locale } from '../i18n'

interface Props {
  result: ShareResult
  showCopyButton?: boolean
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (lang() !== 'en') {
    try { return new Date(y, m - 1, d).toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' }) } catch { /* below */ }
  }
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${months[m - 1]} ${d}, ${y}`
}

export default function ShareCard({ result, showCopyButton = true }: Props) {
  const { game, score, emojiGrid, date, streak } = result
  // The card is parchment with ochre accents.
  const accent = T.amber

  // Share sheet with the rendered card as a PNG where the phone takes files
  // (Instagram, X, Messages…), else the text, else the clipboard.
  const cardPicture = async (): Promise<File | null> => {
    const node = document.getElementById('share-card')
    if (!node || typeof navigator === 'undefined' || !navigator.canShare) return null
    const dataUrl = await toPng(node, { pixelRatio: 2, cacheBust: true })
    const blob = await (await fetch(dataUrl)).blob()
    return new File([blob], `globalio-${date}.png`, { type: 'image/png' })
  }

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      {/* Card */}
      <div
        id="share-card"
        style={{
          width: '100%', maxWidth: 320,
          background: 'linear-gradient(160deg, #FBF4E4, #F3E8CE)',
          border: `1px solid ${tint(accent, 0.45)}`,
          borderRadius: 20,
          padding: '20px 20px 18px',
          boxShadow: `0 10px 28px -18px ${tint(T.text, 0.55)}, 0 0 0 1px ${tint(accent, 0.1)} inset`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* subtle stippling texture on the parchment */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `radial-gradient(circle, ${tint(T.text, 0.1)} 1px, transparent 1px)`,
          backgroundSize: '24px 24px',
          opacity: 0.4,
        }} />

        {/* Top row: logo + game name */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, position: 'relative' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <Globe2 size={19} color={T.text} strokeWidth={1.6} absoluteStrokeWidth />
            <span style={{
              color: T.text, fontSize: 15, letterSpacing: '-0.3px',
              fontFamily: FONT.display, fontWeight: 800,
            }}>Globalio</span>
          </div>
          <span style={{ color: T.muted, fontSize: 11, fontWeight: 600 }}>{formatDate(date)}</span>
        </div>

        {/* Game label */}
        <div style={{
          fontSize: 12, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
          color: accent, marginBottom: 10, position: 'relative',
        }}>
          {t(game)}
        </div>

        {/* Answer grid (ink-friendly dots on parchment) */}
        {emojiGrid.length > 0 && (
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 14,
            justifyContent: emojiGrid.length <= 10 ? 'flex-start' : 'center',
            position: 'relative',
          }}>
            {emojiGrid.map((e, i) => (
              <span key={i} style={{
                width: 20, height: 20, borderRadius: 5, display: 'inline-block',
                background: e === '🟩' ? T.green : T.danger,
                border: `1px solid ${tint(T.text, 0.15)}`,
              }} />
            ))}
          </div>
        )}

        {/* Score */}
        <div style={{
          fontSize: 32, fontWeight: 900, color: T.text,
          letterSpacing: '-1px', marginBottom: 4, position: 'relative',
          textShadow: 'none',
          fontFamily: FONT.mono,
        }}>
          {score}
        </div>

        {/* Streak */}
        {streak ? (
          <div style={{
            fontSize: 13, color: T.amber, fontWeight: 700, marginBottom: 10, position: 'relative',
            display: 'flex', alignItems: 'center', gap: 5,
          }}>
            <Flame size={14} color={T.amber} strokeWidth={1.6} absoluteStrokeWidth />
            {t('{n}-day streak', { n: streak })}
          </div>
        ) : <div style={{ marginBottom: 10 }} />}

        {/* Divider */}
        <div style={{
          width: '100%', height: 1,
          background: `linear-gradient(90deg, transparent, ${tint(accent, 0.5)}, transparent)`,
          marginBottom: 10, position: 'relative',
        }} />

        {/* Footer */}
        <div style={{ fontSize: 11, color: T.muted, fontWeight: 600, letterSpacing: '0.05em', position: 'relative' }}>
          globalio.app
        </div>
      </div>

      {showCopyButton && <ShareResultButton text={quizShareText(result)} file={cardPicture} share={{ id: resultGameId(result), title: game }} />}
      <p style={{ fontSize: 11, color: T.dim, textAlign: 'center' }}>
        {t('Shares the card image — or screenshot it')}
      </p>
    </div>
  )
}
