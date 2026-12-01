import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import type { AppState } from '../utils/storage'
import { MAIN_KEY } from '../utils/storage'
import { gameSnapshot } from '../utils/snapshot'
import type { Snapshot } from '../utils/mergeProgress'
import { ACHIEVEMENTS } from '../data/achievements'
import { questsOf, shownUnlocks, unlocksOf } from '../profile/achievements'
import type { Quest } from '../profile/achievements'
import { T, FONT } from '../ui/tokens'
import { ScreenHeader } from './ui'
import { LineIcon } from './icons'
import QuestRow from './QuestRow'
import { t } from '../i18n'

/* The quest log (screen id "achievements": ids are stored and linked, so it
   keeps the name). Every achievement and how close you are: those under way
   first, nearest to done; then the ones not started, in list order; and the
   finished ones folded away at the bottom, newest first, with the day each
   unlocked. A place to look, never a nag: nothing here pops up or pushes. */

interface Props {
  state: AppState
  onBack: () => void
}

const card = { borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` } as const

/** A quest with its words in the language in use: the achievement's name and
 *  how-to (data/achievements.ts marks them with msg()), and the meter's label
 *  ("Best", a region). */
const shown = (q: Quest): Quest => ({
  ...q,
  a: { ...q.a, title: t(q.a.title), how: t(q.a.how) },
  progress: q.progress && (q.progress.label ? { ...q.progress, label: t(q.progress.label) } : q.progress),
})

function QuestList({ quests, id }: { quests: Quest[]; id?: string }) {
  return (
    <ul id={id} style={{ ...card, listStyle: 'none', margin: 0, padding: 0 }}>
      {quests.map((q, i) => (
        <li key={q.a.id} style={{ borderTop: i ? `1px solid ${T.line}` : 'none' }}><QuestRow q={shown(q)} /></li>
      ))}
    </ul>
  )
}

function Head({ id, children, count }: { id: string; children: ReactNode; count: number }) {
  return (
    <h2 id={id} className="geo-display" style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 700, color: T.text }}>
      {children} <span style={{ fontFamily: FONT.mono, fontSize: 13, fontWeight: 400, color: T.muted, fontVariantNumeric: 'tabular-nums' }}>{count}</span>
    </h2>
  )
}

export default function AchievementsScreen({ state, onBack }: Props) {
  const [showDone, setShowDone] = useState(false)
  const log = useMemo(() => {
    const snap: Snapshot = { ...gameSnapshot(), [MAIN_KEY]: JSON.stringify(state) }
    return questsOf(snap, shownUnlocks(unlocksOf(snap)))
  }, [state])
  const { active, todo, done } = log

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text }}>
      <ScreenHeader title={t('Quest log')} onBack={onBack} subtitle={t('{n} of {total} achievements done', { n: done.length, total: ACHIEVEMENTS.length })} />

      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, padding: '4px 16px 40px' }}>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: T.muted }}>
          {t('Every achievement and how close you are. They fill in as you play; none of them is required.')}
        </p>

        {active.length > 0 && (
          <section aria-labelledby="quests-active">
            <Head id="quests-active" count={active.length}>{t('Under way')}</Head>
            <QuestList quests={active} />
          </section>
        )}

        {todo.length > 0 && (
          <section aria-labelledby="quests-todo">
            <Head id="quests-todo" count={todo.length}>{t('Not started')}</Head>
            <QuestList quests={todo} />
          </section>
        )}

        {!active.length && !todo.length && (
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: T.text }}>{t('Every achievement is done. New ones come with new games.')}</p>
        )}

        {done.length > 0 && (
          <section>
            <h2 style={{ margin: 0 }}>
              <button type="button" onClick={() => setShowDone(v => !v)} aria-expanded={showDone} aria-controls="quests-done" className="pf-row"
                style={{ ...card, width: '100%', minHeight: 52, display: 'flex', alignItems: 'center', gap: 12, padding: '4px 12px', textAlign: 'left', cursor: 'pointer' }}>
                <LineIcon name="check" size={18} color={T.gold} />
                <span className="geo-display" style={{ flex: 1, minWidth: 0, fontSize: 16, fontWeight: 700, color: T.text }}>{t('Completed ({n})', { n: done.length })}</span>
                <span aria-hidden style={{ display: 'flex', transform: showDone ? 'rotate(180deg)' : undefined }}><LineIcon name="chevrondown" size={16} color={T.dim} /></span>
              </button>
            </h2>
            {showDone && <div style={{ marginTop: 8 }}><QuestList quests={done} id="quests-done" /></div>}
          </section>
        )}
      </div>
    </div>
  )
}
