import { T, tint } from "../ui/tokens"
import EarthLogo from "./EarthLogo"

import { ScreenHeader } from "./ui"
import { SecondaryButton, GameIcon } from "./gameUi"
import { t, msg } from "../i18n"

interface Props {
  onBack: () => void
  premium: boolean
  onSetPremium: (on: boolean) => void
}

const PERKS = [
  { icon: "shield", title: msg("No ads, ever"), body: msg("Every banner and break disappears across the whole app.") },
  { icon: "globe", title: msg("Keeps Globalio free"), body: msg("Your $2 helps cover hosting so the world keeps free access.") },
  { icon: "mail", title: msg("A real thank-you"), body: msg("A personal note from me — this is a one-person, human project.") },
  { icon: "quickplay", title: msg("Front-of-the-queue help"), body: msg("Questions and ideas from Supporters get answered first.") },
]

export default function SupporterScreen({ onBack, premium }: Props) {
  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg, color: T.text, overflowY: "auto" }}>
      <ScreenHeader title={t("Supporter")} subtitle={t("$2 once, no ads")} onBack={onBack} />
      <div className="w-full max-w-sm mx-auto flex flex-col gap-5 px-5 pb-10">

        <div className="flex flex-col items-center text-center gap-3">
          <EarthLogo size={52} />
          <div className="geo-display" style={{ fontWeight: 800, fontSize: 26, letterSpacing: "-0.02em" }}>
            {premium ? t("You're a Supporter") : t("Become a Supporter")}
          </div>
          <p style={{ color: T.muted, fontSize: 14, lineHeight: 1.55 }}>
            {premium
              ? t("Thank you — ads are off on this device, and you're helping keep Globalio free and online for everyone.")
              : t("Globalio is a one-person labour of love. A one-time $2 keeps it free and online for everyone — and turns off every ad for you.")}
          </p>
        </div>

        {/* Perks */}
        <div className="flex flex-col gap-3">
          {PERKS.map(p => (
            <div key={p.title} className="flex items-start gap-3 rounded-2xl p-4"
              style={{ background: T.surface, border: `1px solid ${T.line}` }}>
              <span style={{ display: "flex", flexShrink: 0, color: T.gold, marginTop: 2 }}><GameIcon name={p.icon} size={20} /></span>
              <div>
                <div className="geo-display" style={{ fontWeight: 700, fontSize: 15 }}>{t(p.title)}</div>
                <div style={{ color: T.muted, fontSize: 12.5, marginTop: 2, lineHeight: 1.45 }}>{t(p.body)}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Primary action */}
        {!premium && (
          <div className="rounded-2xl p-4 text-center" style={{ background: tint(T.gold, 0.1), border: `1px solid ${tint(T.gold, 0.4)}` }}>
            <div className="geo-display" style={{ fontWeight: 800, fontSize: 20, color: T.gold }}>{t("$2 · one-time")}</div>
            <div style={{ color: T.muted, fontSize: 11.5, marginTop: 2 }}>{t("No subscription. Supports a human, not a corporation.")}</div>
            <button disabled
              className="w-full mt-3 py-3 rounded-xl font-bold text-sm"
              style={{ background: tint(T.gold, 0.18), border: `1px solid ${tint(T.gold, 0.4)}`, color: T.gold, opacity: 0.85, cursor: "not-allowed" }}>
              {t("Checkout coming soon")}
            </button>
            <div style={{ color: T.dim, fontSize: 10.5, marginTop: 6 }}>{t("Secure payment is being set up. Thank you for your patience.")}</div>
          </div>
        )}

        <SecondaryButton onClick={onBack}>{t("Back")}</SecondaryButton>
      </div>
    </div>
  )
}
