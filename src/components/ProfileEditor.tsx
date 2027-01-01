import { lazy, Suspense, useEffect, useMemo, useReducer, useRef, useState } from "react"
import { createPortal } from "react-dom"
import type { ReactNode } from "react"
import { T, ACCENT, tint } from "../ui/tokens"
import { PrimaryButton, SecondaryButton } from "./gameUi"
import { LineIcon, SearchIcon } from "./icons"
import { ArrowDown, ArrowUp, X } from "lucide-react"
import { FlagThumb } from "./CodexParts"
import FlagImage from "./FlagImage"
import { DesignImage, avatarFor } from "./Avatar"
import { BannerArt, RingedAvatar } from "./ProfileView"
import { FLAGS } from "../data/flags"
import { BANNERS, bannerFlag, flagBanner } from "../profile/banners"
import { MAX_DESIGNS, PROFILE_EVENT, readProfile, saveProfile } from "../profile/local"
import { offeredDesigns, hasUpload } from "../profile/public"
import { gameSnapshot } from "../utils/backup"
import { bioLength, bioProblem, cleanBio, BIO_MAX, BIO_MESSAGE } from "../profile/text"
import { useBackToClose } from "../utils/backClose"
import { keepTabInside } from "../utils/focusTrap"
import { t, lang } from "../i18n"
import { nameOf } from "../i18n/places"
import { MAX_PROFILE_FLAGS, moveFlag, shownUrl } from "../profile/flags"
import type { ProfileFlag } from "../profile/flags"
import { shownName } from "../utils/megaName"

// The Mega Codex picker loads only when a flag slot is tapped.
const ProfileFlagsPicker = lazy(() => import("./ProfileFlagsPicker"))
const PictureFlagPicker = lazy(() => import("./ProfileFlagsPicker").then(m => ({ default: m.PictureFlagPicker })))

/* "Edit profile": name and username (passed in as `top`), then a preview of
   the banner and picture, "Your flags" (up to three flags from the Mega
   Codex, shown by your name: three slots, each opening the Codex's picker,
   moved up and down or removed; src/profile/flags.ts), the picture (any country's flag, any other
   flag of the Codex through the same picker, or one of your Flag Studio designs; no photo uploads), the banner (a flag-inspired preset
   on the site's tan, or any country's flag), the bio, and which designs show
   under Published flags. Every choice is saved on this device straight away;
   the bio when you press Save. A full-screen sheet with no ads, closed with
   Done or Escape. */

const Section = ({ title, children, note, action }: { title: string; children: ReactNode; note?: ReactNode; action?: ReactNode }) => (
  <section style={{ display: "flex", flexDirection: "column", gap: 8 }}>
    <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 24 }}>
      <h3 className="geo-display" style={{ flex: 1, margin: 0, fontSize: 16, fontWeight: 700, color: T.text }}>{title}</h3>
      {action}
    </div>
    {note && <p className="text-xs" style={{ margin: 0, color: T.muted, lineHeight: 1.6 }}>{note}</p>}
    {children}
  </section>
)

const choice = (on: boolean) => ({
  borderRadius: 8, padding: 0, overflow: "hidden", cursor: "pointer", background: T.surfaceHi,
  border: `2px solid ${on ? ACCENT.learn : T.line}`,
} as const)

const SmallLink = ({ children, onClick, color = ACCENT.learn }: { children: ReactNode; onClick: () => void; color?: string }) => (
  <button type="button" onClick={onClick} className="pf-link"
    style={{ minHeight: 44, margin: "-10px 0", padding: "0 4px", fontSize: 13, fontWeight: 600, color, background: "transparent", border: "none", cursor: "pointer", whiteSpace: "nowrap" }}>
    {children}
  </button>
)

/** A small square button with an icon (move, remove). */
function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="pf-row"
      style={{ width: 40, height: 44, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0, borderRadius: 8,
        background: "transparent", border: "1px solid transparent", color: disabled ? T.line : T.muted, cursor: disabled ? "default" : "pointer" }}>
      {children}
    </button>
  )
}

/** "Your flags": three slots in the order they show by the name. A filled
 *  slot opens the picker (tap the flag) and moves up, down or out; an empty
 *  one opens the picker. */
function FlagSlots({ flags, onChange, onPick }: { flags: ProfileFlag[]; onChange: (flags: ProfileFlag[]) => void; onPick: () => void }) {
  const slots = Array.from({ length: MAX_PROFILE_FLAGS }, (_, i) => flags[i] ?? null)
  return (
    <ol aria-label={t("Your flags")} style={{ listStyle: "none", margin: 0, padding: 0, borderRadius: 12, background: T.surface, border: `1px solid ${T.line}` }}>
      {slots.map((f, i) => (
        <li key={f?.key ?? `empty-${i}`} style={{ borderTop: i ? `1px solid ${T.line}` : "none" }}>
          {f ? (
            <div style={{ display: "flex", alignItems: "center", gap: 0, minHeight: 56, padding: "4px 4px 4px 0" }}>
              <button type="button" onClick={onPick} className="pf-row" aria-label={t("Flag {n}: {name}. Change your flags", { n: i + 1, name: shownName(f) })}
                style={{ flex: 1, minWidth: 0, minHeight: 48, display: "flex", alignItems: "center", gap: 12, padding: "4px 8px 4px 12px", textAlign: "left", background: "transparent", border: "1px solid transparent", borderRadius: 10, cursor: "pointer" }}>
                <FlagThumb src={shownUrl(f.url)} />
                <span style={{ minWidth: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.3, color: T.text, overflowWrap: "anywhere" }}>{shownName(f)}</span>
              </button>
              <IconButton label={t("Move {name} up", { name: shownName(f) })} disabled={i === 0} onClick={() => onChange(moveFlag(flags, i, i - 1))}><ArrowUp size={18} strokeWidth={1.8} aria-hidden /></IconButton>
              <IconButton label={t("Move {name} down", { name: shownName(f) })} disabled={i >= flags.length - 1} onClick={() => onChange(moveFlag(flags, i, i + 1))}><ArrowDown size={18} strokeWidth={1.8} aria-hidden /></IconButton>
              <IconButton label={t("Remove {name}", { name: shownName(f) })} onClick={() => onChange(flags.filter(x => x.key !== f.key))}><X size={18} strokeWidth={1.8} aria-hidden /></IconButton>
            </div>
          ) : (
            <button type="button" onClick={onPick} className="pf-row"
              style={{ width: "100%", minHeight: 56, display: "flex", alignItems: "center", gap: 12, padding: "4px 12px", textAlign: "left", background: "transparent", border: "1px solid transparent", borderRadius: 10, cursor: "pointer" }}>
              <span aria-hidden style={{ width: 46, height: 30, flexShrink: 0, borderRadius: 5, display: "flex", alignItems: "center", justifyContent: "center", border: `1.5px dashed ${T.lineHi}` }}>
                <LineIcon name="plus" size={14} color={T.muted} />
              </span>
              <span style={{ fontSize: 14, fontWeight: 600, color: ACCENT.learn }}>{t("Add a flag")}</span>
            </button>
          )}
        </li>
      ))}
    </ol>
  )
}

/** Search every country's flag and pick one, in a short box that scrolls. */
function FlagPicker({ chosen, onPick, label }: { chosen: string | null; onPick: (code: string) => void; label: "picture" | "banner" }) {
  const [q, setQ] = useState("")
  const query = q.trim().toLowerCase()
  // A–Z by the name shown, and found by it or the English one.
  const sorted = useMemo(() => [...FLAGS].sort((a, b) => nameOf(a).localeCompare(nameOf(b), lang())), [])
  const flags = query ? sorted.filter(f => nameOf(f).toLowerCase().includes(query) || f.name.toLowerCase().includes(query) || f.code.toLowerCase() === query) : sorted
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ position: "relative" }}>
        <span aria-hidden style={{ position: "absolute", left: 12, top: 13, display: "flex" }}><SearchIcon size={18} color={T.muted} strokeWidth={1.7} /></span>
        <input type="search" className="pf-input" value={q} onChange={e => setQ(e.target.value)} aria-label={label === "picture" ? t("Search countries for your picture") : t("Search countries for your banner")} placeholder={t("Search countries")}
          autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
          style={{ width: "100%", height: 44, padding: "0 12px 0 40px", borderRadius: 10, fontSize: 16, background: T.surface, border: `1px solid ${T.line}`, color: T.text }} />
      </div>
      {flags.length === 0
        ? <p className="text-xs" style={{ margin: 0, color: T.muted, overflowWrap: "anywhere" }}>{t("No country matches “{q}”.", { q: q.trim() })}</p>
        : (
          <div style={{ maxHeight: 196, overflowY: "auto", padding: 8, borderRadius: 10, background: T.surface, border: `1px solid ${T.line}` }}>
            <div role="group" aria-label={label === "picture" ? t("Flags for your picture") : t("Flags for your banner")} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(66px, 1fr))", gap: 8 }}>
              {flags.map(f => {
                const on = chosen === f.code
                return (
                  <button key={f.code} type="button" aria-pressed={on} aria-label={nameOf(f)} title={nameOf(f)} onClick={() => onPick(f.code)}
                    className="geo-row" style={{ ...choice(on), aspectRatio: "3 / 2" }}>
                    <FlagImage code={f.code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                  </button>
                )
              })}
            </div>
          </div>
        )}
    </div>
  )
}

export default function ProfileEditor({ onClose, publicOn, top, startAt }: {
  onClose: () => void
  /** Public profiles are on (the notes say who sees what). */
  publicOn: boolean
  /** Sections first: the name and (while profiles are on) the username. */
  top?: ReactNode
  /** Open scrolled to the designs to show ("Choose from your designs"), or to Your flags. */
  startAt?: "designs" | "flags"
}) {
  const [, refresh] = useReducer((n: number) => n + 1, 0)
  const profile = readProfile()
  const snap = useMemo(() => gameSnapshot(), [])
  const designs = useMemo(() => offeredDesigns(snap), [snap])
  const [tab, setTab] = useState<"flag" | "design">(profile.picture?.kind === "design" ? "design" : "flag")
  const bannerCode = bannerFlag(profile.banner)
  const [anyFlag, setAnyFlag] = useState(false)
  const [bio, setBio] = useState(profile.bio)
  const [bioSaid, setBioSaid] = useState("")
  const [failed, setFailed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const dialog = useRef<HTMLDivElement>(null)
  const designsRef = useRef<HTMLDivElement>(null)
  const flagsRef = useRef<HTMLDivElement>(null)
  const [picking, setPicking] = useState(false)
  // The parent hands a new onClose on every render (a saved choice, a name, a
  // sync re-renders it). Read it through a ref so this setup runs once: re-running
  // it moved the focus to the heading (and scrolled back to the designs) after
  // every pick and while typing.
  const close = useRef(onClose)
  close.current = onClose
  const pickingRef = useRef(false)
  pickingRef.current = picking
  // The phone's Back closes the editor (it used to leave the site).
  useBackToClose(onClose)

  useEffect(() => {
    const back = document.activeElement as HTMLElement | null
    heading.current?.focus()
    if (startAt === "designs") designsRef.current?.scrollIntoView({ block: "start" })
    if (startAt === "flags") flagsRef.current?.scrollIntoView({ block: "start" })
    const onKey = (e: KeyboardEvent) => {
      if (pickingRef.current) return // the flag picker has the keyboard
      if (e.key === "Escape") close.current(); else keepTabInside(e, dialog.current)
    }
    document.addEventListener("keydown", onKey)
    window.addEventListener(PROFILE_EVENT, refresh)
    const body = document.body.style.overflow
    document.body.style.overflow = "hidden"
    return () => {
      document.removeEventListener("keydown", onKey)
      window.removeEventListener(PROFILE_EVENT, refresh)
      document.body.style.overflow = body
      back?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = (patch: Parameters<typeof saveProfile>[0]) => setFailed(!saveProfile(patch))
  const bioClean = cleanBio(bio)
  const bioBad = bioProblem(bio)
  const bioChanged = bioClean !== profile.bio
  const pictureFlag = profile.picture?.kind === "flag" ? profile.picture.code : null
  const codexPicture = profile.picture?.kind === "codex" ? profile.picture.flag : null
  const [pickingPicture, setPickingPicture] = useState(false)
  /** A Codex flag as the picture: a country's is kept as a country (it shows on the public profile too). */
  const pickPicture = (f: ProfileFlag | null) => {
    const code = f?.key.startsWith("country:") ? f.key.slice(8) : null
    if (!f) save({ picture: null })
    else if (code && FLAGS.some(x => x.code === code)) save({ picture: { kind: "flag", code } })
    else save({ picture: { kind: "codex", flag: f } })
    setPickingPicture(false)
  }

  // On <body>: the You tab's own transform would otherwise pin the sheet to the tab.
  return createPortal(
    <div ref={dialog} role="dialog" aria-modal="true" aria-labelledby="profile-editor-title"
      style={{ position: "fixed", inset: 0, zIndex: 60, background: T.bg, display: "flex", flexDirection: "column", maxWidth: 720, margin: "0 auto" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderBottom: `1px solid ${T.line}`, background: T.bg }}>
        <h2 id="profile-editor-title" ref={heading} tabIndex={-1} className="geo-display"
          style={{ flex: 1, margin: 0, fontSize: 20, fontWeight: 700, color: T.text, outline: "none" }}>{t("Edit profile")}</h2>
        <PrimaryButton accent={ACCENT.learn} onClick={() => close.current()} style={{ width: "auto", height: 44 }}>{t("Done")}</PrimaryButton>
      </header>
      <div style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: "16px 16px 48px", display: "flex", flexDirection: "column", gap: 24 }}>
        {failed && <p role="alert" className="text-xs" style={{ margin: 0, color: T.danger }}>{t("Couldn’t save on this device: its storage is full or blocked.")}</p>}
        {top}

        {/* What the top of your profile looks like now */}
        <div aria-label={t("Preview")} role="img" style={{ display: "flex", flexDirection: "column" }}>
          <BannerArt id={profile.banner} style={{ width: "100%", aspectRatio: "18 / 5", minHeight: 72, maxHeight: 112, borderRadius: 12, border: `1px solid ${T.line}` }} />
          <div style={{ marginTop: -32, paddingLeft: 8 }}><RingedAvatar source={avatarFor(profile.picture, snap)} size={56} /></div>
        </div>

        <div ref={flagsRef} style={{ scrollMarginTop: 16 }}>
          <Section title={t("Your flags")} note={t("Up to {n} flags from the Codex, shown next to your name: a country, a state, a city, a fraternity or sorority… Only you see them for now: they aren’t on your public profile.", { n: MAX_PROFILE_FLAGS })}>
            <FlagSlots flags={profile.flags} onChange={flags => save({ flags })} onPick={() => setPicking(true)} />
          </Section>
        </div>

        <Section title={t("Picture")} note={t("Any flag in the Codex, or one of your Flag Studio designs.")}
          action={profile.picture ? <SmallLink color={T.danger} onClick={() => save({ picture: null })}>{t("Remove")}</SmallLink> : undefined}>
          <div role="tablist" aria-label={t("Picture")} style={{ display: "flex", padding: 4, gap: 4, borderRadius: 12, background: T.surfaceHi, border: `1px solid ${T.line}` }}>
            {([["flag", t("Country flag")], ["design", t("My designs")]] as const).map(([id, label]) => {
              const on = tab === id
              return (
                <button key={id} role="tab" type="button" aria-selected={on} onClick={() => setTab(id)} className={on ? undefined : "pf-row"}
                  style={{ flex: 1, minWidth: 0, minHeight: 44, borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: "pointer",
                    color: on ? T.text : T.muted, background: on ? T.surface : "transparent", border: `1px solid ${on ? T.lineHi : "transparent"}` }}>
                  {label}
                </button>
              )
            })}
          </div>
          {tab === "flag" ? (
            <>
              {codexPicture && (
                <div style={{ display: "flex", alignItems: "center", gap: 12, padding: 8, borderRadius: 10, background: T.surface, border: `2px solid ${T.text}` }}>
                  <FlagThumb src={shownUrl(codexPicture.url)} />
                  <span style={{ minWidth: 0, fontSize: 14, fontWeight: 600, lineHeight: 1.3, color: T.text, overflowWrap: "anywhere" }}>{shownName(codexPicture)}</span>
                </div>
              )}
              <FlagPicker chosen={pictureFlag} label="picture" onPick={code => save({ picture: { kind: "flag", code } })} />
              <SecondaryButton onClick={() => setPickingPicture(true)} style={{ height: 44, fontSize: 14 }}>{t("Search every flag in the Codex")}</SecondaryButton>
              {codexPicture && publicOn && <p className="text-xs" style={{ margin: 0, color: T.muted, lineHeight: 1.6 }}>{t("Other players see your picture only when it’s a country’s flag or one of your designs.")}</p>}
            </>
          ) : designs.length === 0 ? (
            <p className="text-xs" style={{ margin: 0, color: T.muted, lineHeight: 1.6 }}>{t("Save a design in Flag Studio and it can be your picture.")}</p>
          ) : (
            <>
              <p className="text-xs" style={{ margin: 0, color: T.muted, lineHeight: 1.6 }}>{t("Your newest {n} saved designs. A design with an uploaded picture in it can’t be used.", { n: Math.min(designs.length, MAX_DESIGNS) })}</p>
              <div style={{ maxHeight: 196, overflowY: "auto", padding: 8, borderRadius: 10, background: T.surface, border: `1px solid ${T.line}` }}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(72px, 1fr))", gap: 8 }}>
                  {designs.map((d, i) => {
                    const id = String(d.id)
                    const blocked = hasUpload(d)
                    const on = profile.picture?.kind === "design" && profile.picture.id === id
                    const name = typeof d.name === "string" && d.name.trim() ? d.name : t("Design {n}", { n: i + 1 })
                    return (
                      <button key={id} type="button" aria-pressed={on} disabled={blocked} aria-label={blocked ? t("{name} (has an uploaded picture)", { name }) : name}
                        onClick={() => save({ picture: { kind: "design", id } })} className="geo-row"
                        style={{ ...choice(on), aspectRatio: "3 / 2", cursor: blocked ? "not-allowed" : "pointer", opacity: blocked ? 0.45 : 1 }}>
                        <DesignImage design={d} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                      </button>
                    )
                  })}
                </div>
              </div>
            </>
          )}
        </Section>

        <Section title={t("Banner")} note={t("The site’s tan paper with one color, after a flag. Or any country’s flag.")}>
          <div role="group" aria-label={t("Banners")} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(88px, 1fr))", gap: 8 }}>
            {BANNERS.map(b => {
              const on = profile.banner === b.id
              return (
                <button key={b.id} type="button" aria-pressed={on} onClick={() => { save({ banner: b.id }); setAnyFlag(false) }} className="geo-row"
                  style={{ ...choice(on), display: "flex", flexDirection: "column", textAlign: "left" }}>
                  <BannerArt id={b.id} style={{ width: "100%", aspectRatio: "3 / 1" }} />
                  <span style={{ padding: "4px 8px", fontSize: 12, lineHeight: "16px", fontWeight: 600, color: on ? ACCENT.learn : T.text, overflowWrap: "break-word", hyphens: "auto" }}>{t(b.name)}</span>
                </button>
              )
            })}
            <button type="button" aria-pressed={!!bannerCode} aria-expanded={anyFlag} aria-controls="profile-banner-flags" onClick={() => setAnyFlag(v => !v)} className="geo-row"
              style={{ ...choice(!!bannerCode), display: "flex", flexDirection: "column", textAlign: "left" }}>
              {bannerCode
                ? <BannerArt id={profile.banner} style={{ width: "100%", aspectRatio: "3 / 1" }} />
                : <span aria-hidden style={{ width: "100%", aspectRatio: "3 / 1", display: "flex", alignItems: "center", justifyContent: "center", background: tint(T.text, 0.04) }}><LineIcon name="flag" size={16} color={T.muted} /></span>}
              <span style={{ padding: "4px 8px", fontSize: 12, lineHeight: "16px", fontWeight: 600, color: bannerCode ? ACCENT.learn : T.text }}>{t("Any flag")}</span>
            </button>
          </div>
          {anyFlag && (
            <div id="profile-banner-flags">
              <FlagPicker chosen={bannerCode} label="banner" onPick={code => save({ banner: flagBanner(code) })} />
            </div>
          )}
        </Section>

        <Section title={t("Bio")} note={t("A line about you, up to {n} characters. No links.", { n: BIO_MAX })}>
          <label htmlFor="profile-bio" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>{t("Bio")}</label>
          <textarea id="profile-bio" className="pf-input" value={bio} onChange={e => { setBio(e.target.value); setBioSaid("") }} rows={3}
            autoComplete="off" spellCheck placeholder={t("e.g. Learning every flag in Africa this year")}
            aria-invalid={!!bioBad} aria-describedby="profile-bio-help"
            style={{ width: "100%", padding: 12, borderRadius: 10, fontSize: 16, lineHeight: 1.5, resize: "vertical", background: T.surface, border: `1px solid ${bioBad ? T.danger : T.line}`, color: T.text, fontFamily: "inherit" }} />
          <div id="profile-bio-help" style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
            <span role="alert" className="text-xs" style={{ color: bioBad ? T.danger : T.green }}>{bioBad ? BIO_MESSAGE[bioBad] : bioSaid}</span>
            <span className="text-xs" style={{ flexShrink: 0, color: bioLength(bioClean) > BIO_MAX ? T.danger : T.dim, fontVariantNumeric: "tabular-nums" }}>{bioLength(bioClean)}/{BIO_MAX}</span>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <SecondaryButton disabled={!!bioBad || !bioChanged} onClick={() => { save({ bio: bioClean }); setBio(bioClean); setBioSaid(t("Bio saved.")) }} style={{ flex: "1 1 140px", width: "auto" }}>{t("Save bio")}</SecondaryButton>
            {profile.bio && <SecondaryButton onClick={() => { save({ bio: "" }); setBio(""); setBioSaid(t("Bio removed.")) }} style={{ flex: "1 1 140px", width: "auto" }}>{t("Remove bio")}</SecondaryButton>}
          </div>
        </Section>

        <div ref={designsRef} style={{ scrollMarginTop: 16 }}>
          <Section title={t("Published flags")} note={publicOn
            ? t("Choose which of your Flag Studio designs show under Published flags. Anyone can see them on your public profile. Their names stay private.")
            : t("Choose which of your Flag Studio designs show under Published flags on your profile. Their names stay private.")}>
            {designs.length === 0 ? (
              <p className="text-xs" style={{ margin: 0, color: T.muted }}>{t("You haven’t saved any designs yet.")}</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(88px, 1fr))", gap: 8 }}>
                {designs.map((d, i) => {
                  const id = String(d.id)
                  const blocked = hasUpload(d)
                  const on = profile.designs.includes(id)
                  const name = typeof d.name === "string" && d.name.trim() ? d.name : t("Design {n}", { n: i + 1 })
                  return (
                    <button key={id} type="button" aria-pressed={on} disabled={blocked}
                      aria-label={blocked ? t("{name}: has an uploaded picture, so it can’t be shown", { name }) : t("Show {name}", { name })}
                      onClick={() => save({ designs: on ? profile.designs.filter(x => x !== id) : [...profile.designs, id] })}
                      className="geo-row" style={{ ...choice(on), position: "relative", aspectRatio: "3 / 2", cursor: blocked ? "not-allowed" : "pointer", opacity: blocked ? 0.45 : 1 }}>
                      <DesignImage design={d} style={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }} />
                      {on && (
                        <span aria-hidden style={{ position: "absolute", top: 4, right: 4, width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: ACCENT.learn }}>
                          <LineIcon name="check" size={12} color={T.onAccent} strokeWidth={2.2} />
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            )}
            {designs.some(hasUpload) && <p className="text-xs" style={{ margin: 0, color: T.muted, background: tint(T.amber, 0.08), padding: 8, borderRadius: 8 }}>{t("Designs with an uploaded picture can’t go on a public profile.")}</p>}
          </Section>
        </div>
      </div>
      {picking && (
        <Suspense fallback={<div role="status" aria-busy="true" style={{ position: "fixed", inset: 0, zIndex: 2000, maxWidth: 720, margin: "0 auto", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: T.muted }}>{t("Loading flags…")}</div>}>
          <ProfileFlagsPicker chosen={profile.flags} onCancel={() => setPicking(false)} onDone={flags => { save({ flags }); setPicking(false) }} />
        </Suspense>
      )}
      {pickingPicture && (
        <Suspense fallback={<div role="status" aria-busy="true" style={{ position: "fixed", inset: 0, zIndex: 2000, maxWidth: 720, margin: "0 auto", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: T.muted }}>{t("Loading flags…")}</div>}>
          <PictureFlagPicker chosenKey={codexPicture?.key ?? (pictureFlag ? `country:${pictureFlag}` : null)} onCancel={() => setPickingPicture(false)} onDone={pickPicture} />
        </Suspense>
      )}
    </div>,
    document.body,
  )
}
