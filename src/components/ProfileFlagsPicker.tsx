import { createPortal } from "react-dom"
import { T } from "../ui/tokens"
import { t, num } from "../i18n"
import PosterPicker from "./PosterPicker"
import { useMegaCodex } from "../utils/megaCodexLoad"
import { shownName } from "../utils/megaName"
import { MAX_PROFILE_FLAGS, flagsFromKeys, profileFlagsOf } from "../profile/flags"
import type { ProfileFlag } from "../profile/flags"

/* "Your flags" in Edit profile: any flag of the Mega Codex, up to three, found
   with Poster Maker's picker (its search, filters and kinds; ./PosterPicker.tsx).
   The flags already chosen start picked, in their order; new ones go after.
   A Nazi swastika flag shows, disabled, with the note why
   (data/posterBlocklist.ts). Loads the Codex only when opened.
   PictureFlagPicker: the same, for the profile picture: one flag. */

/** A plain page above Edit profile while the Codex loads (or if it can't). */
function Loading({ failed, label, onCancel }: { failed: boolean; label: string; onCancel: () => void }) {
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label}
      style={{ position: "fixed", inset: 0, zIndex: 2000, maxWidth: 720, margin: "0 auto", background: T.bg, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, padding: 16 }}>
      {failed ? (
        <div role="alert" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
          <p style={{ margin: 0, fontSize: 14, color: T.text, textAlign: "center" }}>{t("Couldn’t load the flags. Check your connection and try again.")}</p>
          <button type="button" onClick={onCancel}
            style={{ minHeight: 44, padding: "0 16px", borderRadius: 12, fontSize: 14, fontWeight: 600, color: T.text, background: T.surface, border: `1px solid ${T.line}`, cursor: "pointer" }}>{t("Back")}</button>
        </div>
      ) : (
        <p role="status" aria-busy="true" style={{ margin: 0, fontSize: 14, color: T.muted }}>{t("Loading flags…")}</p>
      )}
    </div>,
    document.body,
  )
}

export default function ProfileFlagsPicker({ chosen, onDone, onCancel }: {
  chosen: ProfileFlag[]
  onDone: (flags: ProfileFlag[]) => void
  onCancel: () => void
}) {
  const { all, failed, tags, byKey, getIndex } = useMegaCodex()
  // A chosen flag the Codex doesn't list here (a town while the towns load, a
  // switched-off section) can't show in the picker; it stays, after the others.
  const unknown = chosen.filter(f => !byKey.has(f.key))
  if (!all || !tags) return <Loading failed={failed} label={t("Your flags")} onCancel={onCancel} />
  return (
    <PosterPicker all={all} tags={tags} index={getIndex} byKey={byKey} nameOf={shownName}
      initial={chosen.map(f => f.key).filter(k => byKey.has(k))}
      max={MAX_PROFILE_FLAGS - unknown.length} bulk={false} title={t("Your flags")}
      fullNote={t("That’s {max} flags, the most your profile shows. Remove one to pick another.", { max: num(MAX_PROFILE_FLAGS) })}
      blockedNote={t("This flag can’t go on a profile.")}
      onDone={keys => onDone(profileFlagsOf([...flagsFromKeys(keys, byKey), ...unknown]))}
      onCancel={onCancel} />
  )
}

/** The profile picture from any flag of the Codex: one, or none (Done with nothing picked). */
export function PictureFlagPicker({ chosenKey, onDone, onCancel }: {
  chosenKey: string | null
  onDone: (flag: ProfileFlag | null) => void
  onCancel: () => void
}) {
  const { all, failed, tags, byKey, getIndex } = useMegaCodex()
  if (!all || !tags) return <Loading failed={failed} label={t("Picture")} onCancel={onCancel} />
  return (
    <PosterPicker all={all} tags={tags} index={getIndex} byKey={byKey} nameOf={shownName}
      initial={chosenKey && byKey.has(chosenKey) ? [chosenKey] : []}
      max={1} bulk={false} title={t("Picture")}
      blockedNote={t("This flag can’t go on a profile.")}
      onDone={keys => onDone(flagsFromKeys(keys, byKey)[0] ?? null)}
      onCancel={onCancel} />
  )
}
