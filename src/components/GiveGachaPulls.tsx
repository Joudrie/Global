import { t, num } from "../i18n"
import { useState } from "react"
import type { ReactNode } from "react"
import { Check, CircleAlert, Gift, Minus, Plus } from "lucide-react"
import { T, ACCENT } from "../ui/tokens"
import { PrimaryButton } from "./gameUi"
import { loadAccountService } from "../accounts"
import { GIFT_MESSAGE, GIVE_DEFAULT, GIVE_MAX, GIVE_MIN, GiftError, gaveText, giveCount, notFoundText, playerName } from "../account/gifts"

/* Settings → Creator tools → Give Gacha pulls: the owner gives a player extra
   Flag Gacha pulls, by username. Shown to the profile "sean" only; the
   database checks that again (give_gacha_pulls in
   supabase/migrations/20261130100000_gift_pulls.sql), so nobody else can give
   pulls even with this on screen. */

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "done" | "error"; text: string }

const ACC = ACCENT.codex
const FIELD = { minHeight: 44, padding: "8px 12px", borderRadius: 10, fontSize: 16, background: T.surfaceHi, border: `1px solid ${T.line}`, color: T.text } as const
const LABEL = { display: "block", fontSize: 12, fontWeight: 600, color: T.muted, margin: "12px 0 4px" } as const

function StepButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled: boolean; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} className="geo-row"
      style={{ width: 44, height: 44, flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: 10,
        background: T.surface, border: `1px solid ${T.line}`, color: disabled ? T.dim : T.text, cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1 }}>
      {children}
    </button>
  )
}

export default function GiveGachaPulls() {
  const [name, setName] = useState("")
  const [count, setCount] = useState(String(GIVE_DEFAULT))
  const [status, setStatus] = useState<Status>({ kind: "idle" })
  const busy = status.kind === "busy"
  const n = giveCount(count)
  const typed = name.trim().replace(/^@/, "")
  const step = (d: number) => setCount(c => String(Math.min(GIVE_MAX, Math.max(GIVE_MIN, (giveCount(c) ?? GIVE_DEFAULT) + d))))
  const edit = (set: () => void) => { set(); if (status.kind !== "busy") setStatus({ kind: "idle" }) }

  const give = async () => {
    if (!typed || busy) return
    if (n == null) { setStatus({ kind: "error", text: GIFT_MESSAGE.bad_pulls }); return }
    const player = playerName(typed)
    if (!player) { setStatus({ kind: "error", text: notFoundText(typed) }); return }
    setStatus({ kind: "busy" })
    try {
      const svc = await loadAccountService()
      const total = await (await svc.giftsBackend()).give(player, n)
      setStatus({ kind: "done", text: gaveText(player, n, total) })
    } catch (e) {
      const err = e instanceof GiftError ? e : new GiftError("offline")
      setStatus({ kind: "error", text: err.kind === "not_found" ? notFoundText(player) : err.message })
    }
  }

  return (
    <div style={{ borderRadius: 14, padding: 16, background: T.surface, border: `1px solid ${T.line}` }}>
      <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: 0, fontSize: 14, fontWeight: 600, color: T.text }}>
        <Gift size={16} strokeWidth={1.6} color={ACC} aria-hidden /> {t("Give Gacha pulls")}
      </h3>
      <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.5, color: T.muted }}>
        {t("Extra Flag Gacha pulls for a player, used after their free pull of the day. They wait on the player’s account.")}
      </p>

      <label htmlFor="gift-player" style={LABEL}>{t("Username")}</label>
      <input id="gift-player" className="pf-input" value={name} autoComplete="off" autoCapitalize="none" spellCheck={false}
        placeholder={t("Their username")} maxLength={21}
        onChange={e => edit(() => setName(e.target.value))}
        onKeyDown={e => { if (e.key === "Enter") void give() }}
        style={{ ...FIELD, width: "100%", minWidth: 0, boxSizing: "border-box" }} />

      <label htmlFor="gift-count" style={LABEL}>{t("Pulls ({min} to {max})", { min: GIVE_MIN, max: GIVE_MAX })}</label>
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <StepButton label={t("One fewer")} onClick={() => edit(() => step(-1))} disabled={busy || (n ?? GIVE_DEFAULT) <= GIVE_MIN}><Minus size={16} strokeWidth={1.8} aria-hidden /></StepButton>
          <input id="gift-count" className="pf-input" value={count} inputMode="numeric" pattern="[0-9]*" maxLength={3}
            onChange={e => edit(() => setCount(e.target.value.replace(/[^0-9]/g, "")))}
            onBlur={() => setCount(c => String(Math.min(GIVE_MAX, Math.max(GIVE_MIN, Number(c) || GIVE_DEFAULT))))}
            onKeyDown={e => { if (e.key === "Enter") void give() }}
            style={{ ...FIELD, width: 64, textAlign: "center", fontVariantNumeric: "tabular-nums" }} />
          <StepButton label={t("One more")} onClick={() => edit(() => step(1))} disabled={busy || (n ?? GIVE_DEFAULT) >= GIVE_MAX}><Plus size={16} strokeWidth={1.8} aria-hidden /></StepButton>
        </div>
        <PrimaryButton accent={ACC} onClick={() => void give()} disabled={!typed || busy} aria-busy={busy}
          style={{ flex: "1 1 140px", width: "auto", height: 44, fontSize: 15 }}>
          {busy ? t("Giving…") : n == null ? t("Give pulls") : t(["Give {n} pull", "Give {n} pulls"], { n })}
        </PrimaryButton>
      </div>

      <div role="status" aria-live="polite" style={{ minHeight: 20, marginTop: 12 }}>
        {(status.kind === "done" || status.kind === "error") && (
          <span style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 13, lineHeight: 1.4, color: status.kind === "done" ? T.green : T.danger }}>
            {status.kind === "done"
              ? <Check size={16} strokeWidth={1.8} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />
              : <CircleAlert size={16} strokeWidth={1.6} aria-hidden style={{ flexShrink: 0, marginTop: 1 }} />}
            <span>{status.text}</span>
          </span>
        )}
      </div>
      <p style={{ margin: "4px 0 0", fontSize: 12, lineHeight: 1.5, color: T.dim }}>
        {t("Only your profile “sean” can give pulls; the server checks. A player holds up to {n}.", { n: num(1000) })}
      </p>
    </div>
  )
}
