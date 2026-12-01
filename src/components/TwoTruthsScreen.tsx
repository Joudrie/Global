import { useState } from "react"
import { FLAGS } from "../data/flags"
import type { FlagRecord } from "../data/flags"
import { CAPITALS } from "../data/capitals"
import { neighborsOf, bordersAtAll, neighbourCountRange } from "../data/borders"
import { STATS } from "../data/countryStats"
import { OTHER_CAPITALS } from "../data/countryFacts"
import { T, ACCENT, tint, ink, over } from "../ui/tokens"
import FlagImage from "./FlagImage"
import { ScreenHeader } from "./ui"
import { HeaderStat, ResultCard, ResultHeader, PrimaryButton, SecondaryButton, AnswerMark } from "./gameUi"
import { t, msg } from "../i18n"
import { capitalName, nameOf } from "../i18n/places"
import { nameIn } from "../i18n/countryCase"

interface Props { onBack: () => void }

const ROUNDS = 6
const shuffle = <X,>(a: X[]): X[] => [...a].sort(() => Math.random() - 0.5)
const rand = <X,>(a: X[]): X => a[Math.floor(Math.random() * a.length)]
const NAME = (code: string) => FLAGS.find(f => f.code === code)?.name ?? code

const ALL_REGIONS = ["Europe", "Africa", "Asia", "Americas", "Oceania", "Middle East"]
const inRegion = (r: string) => r === "Middle East" || r === "Americas" ? `the ${r}` : r
// Countries in two continents: "It lies in Asia" is true of Turkey, so their
// region is never the lie.
const TRANSCONTINENTAL = new Set(["RU", "TR", "CY", "GE", "AM", "AZ", "KZ", "EG", "ID", "TL"])
// Other regions a country can fairly be said to lie in, through part of its
// territory or a wider definition, so they are never the lie: Spain's Canary
// Islands, Ceuta and Melilla, Portugal's Madeira, Italy's Lampedusa, France's
// overseas regions, Yemen's Socotra, Hawaii, Easter Island, Greenland, the
// Dutch Caribbean, and the "Greater Middle East" that takes in North Africa,
// Afghanistan and Pakistan.
const ALSO_LIES_IN: Record<string, string[]> = {
  ES: ["Africa"], PT: ["Africa"], IT: ["Africa"], FR: ["Africa", "Americas", "Oceania"], YE: ["Africa"],
  US: ["Oceania"], CL: ["Oceania"], DK: ["Americas"], NL: ["Americas"],
  DZ: ["Middle East"], LY: ["Middle East"], MA: ["Middle East"], TN: ["Middle East"], SD: ["Middle East"],
  MR: ["Middle East"], AF: ["Middle East"], PK: ["Middle East"],
}
const CAP = new Map(CAPITALS.map(c => [c.code, c]))
// A city the country also counts as its capital (La Paz, Cape Town, East
// Jerusalem...) or that people often take for it: never the fake capital.
const plain = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
const alsoCapital = (code: string, city: string) =>
  (OTHER_CAPITALS[code] ?? []).some(o => plain(o).includes(plain(city)) || plain(city).includes(plain(o)))
// The capital as a statement: South Africa has three, so say so.
const capitalText = (code: string, city: string) =>
  code === "ZA" ? `${city} is one of its three capitals.` : `Its capital is ${city.replace(/\.$/, "")}.`
const capitalStmt = (code: string, city: string, type: string): Stmt => ({ text: capitalText(code, city), type, vars: { city, three: code === "ZA" } })
// Israel and Palestine both claim Jerusalem: no capital statements for them.
const CONTESTED_CAPITAL = new Set(["IL", "PS"])

// Countries we can build statements for (need a capital). We avoid colour claims
// entirely — you can just look at the flag — and lean on capital, region and
// (plausible) border facts that actually require knowledge.
const POOL = FLAGS.filter(f => CAP.has(f.code))

// `text` is the statement in English (the tests read it); `vars` are its
// parts, from which the screen says it in the language in use (say()).
interface Stmt { text: string; type: string; vars: { city?: string; three?: boolean; region?: string; n?: number; country?: string; more?: boolean } }

// A comparison country with stats and a CLEAR gap on `metric` — preferring a
// neighbour (most relatable), then a near-miss, then anyone in the region — so
// size/population statements are never a near-tie.
function comparatorFor(f: FlagRecord, metric: "area" | "pop"): string | null {
  if (!STATS[f.code]) return null
  const clear = (c: string) => {
    if (!STATS[c] || c === f.code) return false
    const a = STATS[f.code][metric], b = STATS[c][metric]
    const hi = Math.max(a, b), lo = Math.min(a, b)
    return lo > 0 && hi / lo >= 1.25
  }
  const direct = neighborsOf(f.code).filter(clear)
  if (direct.length) return rand(direct)
  const near = nearButNotNeighbour(f.code).filter(clear)
  if (near.length) return rand(near)
  const region = FLAGS.filter(x => x.region === f.region && clear(x.code)).map(x => x.code)
  return region.length ? rand(region) : null
}

const regionStmt = (region: string, type: string): Stmt => ({ text: `It lies in ${inRegion(region)}.`, type, vars: { region } })
const countStmt = (n: number, type: string): Stmt =>
  ({ text: n === 0 ? `It has no land borders.` : `It has ${n} land neighbour${n === 1 ? "" : "s"}.`, type, vars: { n } })
const areaStmt = (larger: boolean, c: string, type: string): Stmt =>
  ({ text: `It is ${larger ? "larger" : "smaller"} in area than ${NAME(c)}.`, type, vars: { more: larger, country: c } })
const popStmt = (more: boolean, c: string, type: string): Stmt =>
  ({ text: `It has ${more ? "more" : "fewer"} people than ${NAME(c)}.`, type, vars: { more, country: c } })
const borderStmt = (c: string, type: string): Stmt => ({ text: `It shares a land border with ${NAME(c)}.`, type, vars: { country: c } })

function trueStmt(type: string, f: FlagRecord): Stmt {
  const cap = CAP.get(f.code)!
  if (type === "capital") return capitalStmt(f.code, cap.capital, type)
  if (type === "region") return regionStmt(f.region, type)
  if (type === "borderCount") return countStmt(neighborsOf(f.code).length, type)
  if (type === "areaCmp") {
    const c = comparatorFor(f, "area")!
    return areaStmt(STATS[f.code].area >= STATS[c].area, c, type)
  }
  if (type === "popCmp") {
    const c = comparatorFor(f, "pop")!
    return popStmt(STATS[f.code].pop >= STATS[c].pop, c, type)
  }
  // border (true)
  const ns = neighborsOf(f.code)
  if (!ns.length) return countStmt(0, type)
  return borderStmt(rand(ns), type)
}

// Regions that are easy to mix up with each other — used to make a region lie
// tempting rather than absurd (a Middle East country "in Africa", not "in
// Oceania"). Never "Asia" for the Middle East: it is in Asia.
const REGION_NEAR: Record<string, string[]> = {
  "Middle East": ["Africa", "Europe"],
  "Europe": ["Asia", "Middle East", "Africa"],
  "Asia": ["Middle East", "Europe", "Oceania"],
  "Africa": ["Middle East", "Europe", "Asia"],
  "Americas": ["Oceania", "Europe"],
  "Oceania": ["Asia", "Americas"],
}

// Countries adjacent to our neighbours but NOT to us — the "near-miss" that a
// knowledgeable player actually confuses (Denmark doesn't border Finland, but
// its neighbour Sweden does).
function nearButNotNeighbour(code: string): string[] {
  const direct = new Set(neighborsOf(code))
  const near = new Set<string>()
  for (const n of direct) for (const nn of neighborsOf(n)) if (nn !== code && !direct.has(nn)) near.add(nn)
  return [...near]
}

function falseStmt(type: string, f: FlagRecord): Stmt {
  const cap = CAP.get(f.code)!
  if (type === "capital") {
    // Tempting: the capital of a *nearby* country — a neighbour first, then a
    // neighbour-of-a-neighbour — the kind of mix-up someone who knows the region
    // might make, not a random far-flung capital.
    const direct = neighborsOf(f.code).filter(c => CAP.has(c))
    const near = nearButNotNeighbour(f.code).filter(c => CAP.has(c))
    const sameRegion = FLAGS.filter(x => x.region === f.region && CAP.has(x.code) && x.code !== f.code).map(x => x.code)
    // Never the real capital, nor a city the country also counts as its capital
    // (Palestine claims Jerusalem, its neighbour Israel's capital).
    const fake = (c: string) => CAP.get(c)!.capital !== cap.capital && !alsoCapital(f.code, CAP.get(c)!.capital)
    const pool = [direct, near, sameRegion].map(p => p.filter(fake)).find(p => p.length) ?? []
    const otherCap = pool.length ? CAP.get(rand(pool))!.capital : rand(CAPITALS.filter(c => fake(c.code))).capital
    return capitalStmt(f.code, otherCap, type)
  }
  if (type === "region") {
    const wrong = (r: string) => r !== f.region && !(ALSO_LIES_IN[f.code] ?? []).includes(r)
    const near = (REGION_NEAR[f.region] ?? ALL_REGIONS).filter(wrong)
    return regionStmt(rand(near.length ? near : ALL_REGIONS.filter(wrong)), type)
  }
  if (type === "borderCount") {
    // Off by one or two — close enough that you have to actually know the count.
    const n = neighborsOf(f.code).length
    // Never a count someone could defend: Serbia has 7 neighbours to those who
    // don't count Kosovo (neighbourCountRange).
    const [lo, hi] = neighbourCountRange(f.code)
    // Never "no land borders" for a country that has some: another statement
    // naming a neighbour would give the lie away.
    const opts = [n - 2, n - 1, n + 1, n + 2].filter(x => x >= (n > 0 ? 1 : 0) && (x < lo || x > hi))
    const fake = opts.length ? rand(opts) : n + 2
    return countStmt(fake, type)
  }
  if (type === "areaCmp") {
    const c = comparatorFor(f, "area")!  // wrong relation
    return areaStmt(!(STATS[f.code].area >= STATS[c].area), c, type)
  }
  if (type === "popCmp") {
    const c = comparatorFor(f, "pop")!  // wrong relation
    return popStmt(!(STATS[f.code].pop >= STATS[c].pop), c, type)
  }
  // border (false): prefer a near-miss (adjacent to a neighbour but not to us),
  // then any same-region non-neighbour, so the lie is genuinely confusable.
  // Never a country it meets only overseas or in disputed land (France and the
  // Netherlands on Saint Martin): that "lie" would be true.
  const apart = (c: string) => c !== f.code && !bordersAtAll(f.code, c)
  const near = nearButNotNeighbour(f.code).filter(apart)
  const sameRegion = FLAGS.filter(x => x.region === f.region && apart(x.code)).map(x => x.code)
  const pool = near.length ? near : sameRegion.length ? sameRegion : FLAGS.filter(x => apart(x.code)).map(x => x.code)
  return borderStmt(rand(pool), type)
}

interface Round { flag: FlagRecord; stmts: Stmt[]; falseIdx: number }

// The fact types we can build for this country, given the data we have. region
// always works; borderCount needs a count nobody disputes (none of France's
// overseas borders, see EXTRA_BORDERS); capital needs an undisputed capital;
// border needs a neighbour; the size/population comparisons need a stat
// comparator with a clear gap.
function availableTypes(f: FlagRecord): string[] {
  const t = ["region"]
  if (neighbourCountRange(f.code)[1] === neighborsOf(f.code).length) t.push("borderCount")
  if (CAP.has(f.code) && !CONTESTED_CAPITAL.has(f.code)) t.push("capital")
  if (neighborsOf(f.code).length) t.push("border")
  if (comparatorFor(f, "area")) t.push("areaCmp")
  if (comparatorFor(f, "pop")) t.push("popCmp")
  return t
}

function makeRound(f: FlagRecord): Round {
  // Three DIFFERENT fact types per round, drawn from whatever's available — so
  // it's not always capital / region / border.
  const chosen = shuffle(availableTypes(f)).slice(0, 3)
  const canLie = chosen.filter(t => !(t === "region" && TRANSCONTINENTAL.has(f.code)))
  const falseType = rand(canLie)
  const built = chosen.map(t => ({ stmt: t === falseType ? falseStmt(t, f) : trueStmt(t, f), isFalse: t === falseType }))
  const ordered = shuffle(built)
  return { flag: f, stmts: ordered.map(b => b.stmt), falseIdx: ordered.findIndex(b => b.isFalse) }
}

function buildRounds(): Round[] {
  return shuffle(POOL).slice(0, ROUNDS).map(makeRound)
}

function TwoTruthsGame({ onBack, onReplay }: Props & { onReplay: () => void }) {
  const [rounds] = useState(buildRounds)
  const [idx, setIdx] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [scores, setScores] = useState<boolean[]>([])
  const [done, setDone] = useState(false)

  const round = rounds[idx]
  const answered = picked !== null

  const choose = (i: number) => {
    if (answered) return
    setPicked(i)
    setScores(s => [...s, i === round.falseIdx])
  }
  const next = () => {
    if (idx + 1 >= rounds.length) { setDone(true); return }
    setIdx(i => i + 1); setPicked(null)
  }

  if (done) {
    const correct = scores.filter(Boolean).length
    return (
      <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
        <ScreenHeader title={t("Two Truths")} subtitle={t("Round complete")} onBack={onBack} />
        <div className="w-full max-w-sm mx-auto px-5 pb-8" style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <ResultCard share={{ score: correct, total: ROUNDS, rounds: scores }}>
            <ResultHeader icon={correct >= ROUNDS * 0.7 ? "twotruths" : "codex"} accent={ACCENT.codex}
              title={t("{n} of {total} lies spotted", { n: correct, total: ROUNDS })}
              score={correct >= ROUNDS * 0.7 ? t("A sharp eye for a fib.") : t("Every round teaches a new fact.")} />
          </ResultCard>
          <PrimaryButton onClick={onReplay} accent={ACCENT.codex}>{t("Play again")}</PrimaryButton>
          <SecondaryButton onClick={onBack}>{t("Home")}</SecondaryButton>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: T.bg }}>
      <ScreenHeader title={t("Two Truths")} subtitle={t("Spot the lie about a country")} onBack={onBack}
        right={<HeaderStat accent={ACCENT.codex}>{idx + 1} / {ROUNDS}</HeaderStat>} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", padding: "10px 18px 22px", gap: 16 }}>
        <div style={{ width: 220, height: 146, margin: "0 auto", borderRadius: 14, overflow: "hidden", border: `1px solid ${T.lineHi}`, boxShadow: "0 12px 28px -14px rgba(31,58,60,0.45)" }}>
          <FlagImage code={round.flag.code} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </div>
        <p className="geo-display" style={{ textAlign: "center", color: T.text, fontWeight: 700, fontSize: 18 }}>{nameOf(round.flag)}</p>
        <div style={{ textAlign: "center", fontSize: 12, color: T.muted, marginTop: -8 }}>{t("One of these is a lie. Tap it.")}</div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {round.stmts.map((s, i) => {
            const isLie = i === round.falseIdx
            let border = `2px solid ${T.line}`, bg = T.surface
            if (answered) {
              if (isLie) { border = `2px solid ${T.warm}`; bg = tint(T.warm, 0.1) }
              else if (i === picked) { border = `2px solid ${T.danger}` }
            }
            return (
              <button key={i} onClick={() => choose(i)} disabled={answered} className="geo-tap"
                style={{ textAlign: "left", padding: "13px 15px", borderRadius: 12, background: bg, border, color: T.text, fontSize: 14, fontWeight: 500, display: "flex", alignItems: "center", gap: 10, transition: "background 0.2s ease, border-color 0.2s ease" }}>
                <span style={{ flex: 1 }}>{say(s)}</span>
                {/* LIE / TRUE in words; the lie and a wrong pick also take a
                    check or a cross, named for screen readers (gameUi). */}
                {answered && isLie && <span style={{ color: ink(T.warm, over(T.warm, 0.1)), fontWeight: 700, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>{t("LIE")}<AnswerMark verdict="right" hue={T.warm} wash={0.1} size={14} /></span>}
                {answered && !isLie && <span style={{ color: i === picked ? T.danger : ACCENT.codex, fontWeight: 700, fontSize: 12, display: "inline-flex", alignItems: "center", gap: 4 }}>{t("TRUE")}{i === picked && <AnswerMark verdict="wrong" wash={0} size={14} />}</span>}
              </button>
            )
          })}
        </div>

        {answered && (
          <p role="status" style={{ textAlign: "center", fontSize: 13, fontWeight: 600, color: picked === round.falseIdx ? ACCENT.codex : T.danger }}>
            {picked === round.falseIdx ? t("✓ You caught the lie") : t("✗ That one's true. The lie is marked.")}
          </p>
        )}
        {answered && (
          <PrimaryButton onClick={next} accent={ACCENT.codex} style={{ marginTop: "auto" }}>
            {idx + 1 >= ROUNDS ? t("See result →") : t("Next →")}
          </PrimaryButton>
        )}
      </div>
    </div>
  )
}

// What a statement says, in the language in use. In English it is s.text.
const REGION_LINE: Record<string, string> = {
  Europe: msg("It lies in Europe."), Africa: msg("It lies in Africa."), Asia: msg("It lies in Asia."),
  Americas: msg("It lies in the Americas."), Oceania: msg("It lies in Oceania."), "Middle East": msg("It lies in the Middle East."),
}
const countryIn = (code: string, kase: "nom" | "acc") => nameIn(code, FLAGS.find(f => f.code === code)?.name ?? code, kase)
function say(s: Stmt): string {
  const v = s.vars
  if (s.type === "capital") {
    const city = capitalName(v.city ?? "")
    return v.three ? t("{city} is one of its three capitals.", { city }) : t("Its capital is {city}.", { city: city.replace(/\.$/, "") })
  }
  if (s.type === "region") return t(REGION_LINE[v.region ?? ""] ?? s.text)
  if (v.n !== undefined) return v.n === 0 ? t("It has no land borders.") : t(["It has {n} land neighbour.", "It has {n} land neighbours."], { n: v.n })
  const code = v.country ?? ""
  if (s.type === "areaCmp") return v.more
    ? t("It is larger in area than {country}.", { country: countryIn(code, "nom") })
    : t("It is smaller in area than {country}.", { country: countryIn(code, "nom") })
  if (s.type === "popCmp") return v.more
    ? t("It has more people than {country}.", { country: countryIn(code, "nom") })
    : t("It has fewer people than {country}.", { country: countryIn(code, "nom") })
  return t("It shares a land border with {country}.", { country: countryIn(code, "acc") })
}

export default function TwoTruthsScreen({ onBack }: Props) {
  const [k, setK] = useState(0)
  return <TwoTruthsGame key={k} onBack={onBack} onReplay={() => setK(n => n + 1)} />
}
