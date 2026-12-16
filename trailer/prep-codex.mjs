// Trailer, the Codex shot: real rows from the app's own flag list (data/megaCodex.ts),
// a few per section, with each section's true count.
// Run: node --experimental-strip-types --import ./scripts/ts-resolve.mjs trailer/prep-codex.mjs → trailer/.cache/codex.json
import { writeFile, mkdir, access } from "node:fs/promises"
const { ALL_FLAGS_AZ } = await import("../src/data/megaCodex.ts")
const OUT = new URL("./.cache/", import.meta.url)
await mkdir(OUT, { recursive: true })

const PRESENT = 9999
const local = async f => { if (!f.url.startsWith("/")) return false; try { await access(new URL("../public" + f.url, import.meta.url)); return true } catch { return false } }
const of = kind => ALL_FLAGS_AZ.filter(f => f.kind === kind)
const sub = f => f.where ?? (f.years && f.years[1] !== PRESENT ? `${f.years[0]}–${f.years[1]}` : "")
const row = f => ({ title: f.title, sub: sub(f), url: f.url, fact: f.fact })
/** The rows whose titles match, in that order; short of `n`, topped up with others spread through the section. */
async function pick(kind, wanted, n = 6) {
  const all = of(kind), out = []
  for (const w of wanted) { const f = all.find(f => w.test(f.title) && !out.includes(f)); if (f && await local(f)) out.push(f) }
  for (let i = 0; out.length < n && i < all.length; i += Math.max(1, Math.floor(all.length / 40))) if (!out.includes(all[i]) && await local(all[i])) out.push(all[i])
  return out.slice(0, n).map(row)
}
// The countries around the row the shot opens, as the Codex lists them (A–Z).
const countries = of("country").filter(f => f.key?.startsWith("country:"))
const at = countries.findIndex(f => f.title === "Denmark")
const sections = [
  { label: "Cities", kind: "city", rows: await pick("city", [/^Chicago/, /^Amsterdam/, /^Tokyo/, /^Barcelona/, /^Montreal|^Montréal/, /^Rio de Janeiro/]) },
  { label: "States & provinces", kind: "subdivision", rows: await pick("subdivision", [/^Texas$/, /^Bavaria|^Bayern/, /^Quebec|^Québec/, /^Maryland$/, /^Okinawa/, /^Scotland$/, /^New Mexico$/]) },
  { label: "Former states", kind: "historical", rows: await pick("historical", [/^Soviet Union/, /^Ottoman Empire/, /^Yugoslavia/, /^Kingdom of Hawai/, /^Republic of Texas/, /^Prussia|^Kingdom of Prussia/, /^Byzantine/]) },
  { label: "Peoples", kind: "people", rows: await pick("people", [/^S[áa]mi/, /^Navajo/, /^M[āa]ori/, /^Basques?/, /^Cherokee/, /^Romani/, /^Acadian/]) },
  { label: "Micronations", kind: "micronation", rows: await pick("micronation", [/^Sealand/, /^Liberland/, /^Molossia/, /^Hutt River/, /^Conch Republic/, /^Ladonia/]) },
  { label: "Countries", kind: "country", rows: countries.slice(at - 4, at + 5).map(row) },
]
for (const s of sections) { s.count = of(s.kind).length; console.log(s.label, s.count, s.rows.map(r => r.title).join(" | ")) }
const family = ["Denmark", "Norway", "Iceland", "Sweden", "Finland"].map(n => row(countries.find(f => f.title === n)))
await writeFile(new URL("codex.json", OUT), JSON.stringify({ total: ALL_FLAGS_AZ.length, towns: of("town").length, sections, family }))
console.log("total", ALL_FLAGS_AZ.length, "towns", of("town").length, family.map(f => f.fact.length))
