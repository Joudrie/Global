# Italian glossary (Globalio in italiano)

Every game name, recurring term and style decision for Italian. The
translators of the parts (`it/games-a.ts` … `games-e.ts`, `it/facts.ts`,
`it/content.ts`) follow it exactly; add to it whenever you name something new
and tell the others. The strings themselves live in `it.ts` and `it/*.ts`.
German's, Spanish's, Portuguese's and French's decisions are in
`glossary-de.md`, `glossary-es.md`, `glossary-pt.md` and `glossary-fr.md`:
every term decided there has its Italian here.

## Style

- **Standard Italian, as Italy writes it, that reads naturally in Ticino and
  San Marino too.** Write what a player in Milano, Roma, Napoli, Lugano or
  Palermo reads without noticing it was translated. Avoid regional words and
  slang ("figo", "spaccare", "boh", "tipo" as a filler, "un casino di") and
  bureaucratic Italian ("effettuare", "procedere a", "si prega di").
- **tu** for the player, always: casual and friendly, as in a game. Its forms
  all the way through: "tuo", "tua", "tuoi", "tue", "ti" ("I tuoi progressi",
  "{n} giochi ti aspettano"). Never "Lei" or "voi" for one player, and never
  the two mixed in one screen.
- **Imperatives in the tu form**, as Italian games write them: "Tocca",
  "Scegli", "Indovina", "Scorri", "Scrivi", "Trascina", "Gioca", "Trova",
  "Scopri", "Riconosci", "Costruisci", "Disegna", "Ordina", "Collega",
  "Completa". With a pronoun it joins the verb: "Toccane una", "Creane una",
  "Disegnala", "Condividila".
- **voi** for more than one person ("Ora siete amici", "potete vedere");
  **noi** for "we" ("Scrivici", "lo correggiamo subito").
- **Loanwords Italian players expect, and no other anglicisms.** Keep: email,
  account, quiz (invariable), badge (invariable), app, link, backup, round,
  record, bio, banner, community, gacha, emoji, tag, beta, flashcard
  (invariable: "le flashcard"), screenshot, download ("i download"), Pride,
  privacy. Say in Italian what Italian says naturally: "condividi" (share),
  "scarica" (download), "accedi / esci" (sign in / out), "impostazioni"
  (settings), "scorri" (swipe), "sfida" (challenge), "classifica" (ranking,
  tier list), "creazione" (a player's design), "obiettivo" (achievement),
  "serie" (streak), "nome utente" (username).
- Short and natural over literal. Italian runs about 15–25% longer than
  English; buttons, tabs and tile subtitles have little room. Prefer the
  short natural phrase ("Gioca", "Avanti", "Fatto", "Gioca ancora",
  "Verifica") and check at 320px.
- **Sentence case** everywhere, as Italian writes it: only the first word and
  proper names take a capital ("Bandiere storiche", "Mappa dei confini",
  "Gioco del giorno"). Never English Title Case. Accented capitals are real
  letters: "È", never "E'".
- **Gender**: the generic masculine for people ("giocatore", "amico",
  "esploratore", "creatore"), no schwa (ə), asterisk or slash. Where a
  neutral phrase is just as short, use it ("chiunque", "nessun altro", "Ti ha
  chiesto l’amicizia").
  **A flag is feminine: la bandiera**, so "rara", "falsa", "vera",
  "alterata", "sbloccata", "l’intrusa", "la tua preferita" (not "il tuo
  campione"). Other recurring genders: la mappa, la serie (invariable), la
  casella, la creazione, la banda, la croce, lo stemma (m.!), l’emblema (m.),
  il badge, l’obiettivo (m.), la sfida, il tentativo, l’indizio (m.), il
  round, il record.
- **Globalio and the games take no article**, as apps do: "Globalio è
  disponibile anche in italiano", "su Globalio", "gioca a Flagle", "in
  Connections". A translated game name with its own article keeps it ("La
  sala giochi", "L’intruso") and merges in a sentence ("nella sala giochi");
  as a title it stays ("le regole de «L’intruso»" is wrong: rephrase, "le
  regole del gioco L’intruso").

## Typography

One rule for every Italian string; `scripts/i18n.test.mjs` checks each one
(the test "Italian typography") and names the string and the spot:

| What | Rule | Example |
| --- | --- | --- |
| apostrophe | always ’ (U+2019), never the straight ' | "l’Italia", "c’è", "un’altra", "dell’Iran", "Costa d’Avorio" |
| accented capital | the letter itself | "È", "À"; never "E'" |
| quotes | « » (caporali), no space inside; “ ” only inside them | «Vera o bot?», «Ripristina» |
| before : ; ! ? % | no space | "Lingua: Italiano", "Bravo!", "39%" |
| ellipsis | the character …, no space before | "Caricamento…", "Trova un gioco…" |
| dash | the English "—" usually becomes a colon or a comma | "Fatto per oggi: torna domani" |

- `t()` writes ’ when it merges an article ("di l’Italia" → "dell’Italia"),
  and keeps a straight ' if a translation used one; use ’.
- **Numbers come from `num()`**, never typed into a translation: "5.000",
  "50.000", "3,5" (decimal comma). Intl leaves a four-digit number ungrouped
  in Italian ("5000"); `num()` groups it ("5.000", `grammar.ts →
  GROUP_ALWAYS`), as Italian news and apps do. A round number fixed in the
  text is written the same: "oltre 5.000 bandiere", "6.000 isole", "1,3
  miliardi". Percent with no space: "39%".
- **Dates come from `localDate()`** and the like: "8 dicembre 2026", "1
  dicembre 2026", "novembre 2026"; a short date as Intl writes it ("1 dic
  2026"). Months and weekdays are lower case. In text: "il 1º gennaio" (the
  ordinal for the first), centuries as "XV secolo" or "il Quattrocento",
  "III secolo a.C.", "gli anni Novanta".
- **Punctuation the code adds** after translated text goes through
  `punct(":")`; in Italian it adds nothing, so "Lingua: Italiano".
- **Abbreviations**: "es." (per esempio: "es. amante_delle_mappe"), "ecc.",
  "min", "h" (ore), "km", "km²", "n." (numero), "a.C. / d.C.", "ONU", "UE",
  "NATO", "UA", "USA" (in labels; "Stati Uniti" in text), "pt" (punti: "{n}
  pt").
- Language names, demonyms, months and weekdays are lower case in running
  text: "il tedesco", "l’italiano", "gli italiani", "la bandiera italiana",
  "dicembre", "lunedì". A language name that starts a label is capitalised
  ("Tedesco: alfabeto latino").
- "Stato" takes a capital when it means a country as an institution ("lo
  Stato italiano") and is lower case in the common use ("gli stati USA",
  "stati scomparsi"), as the press writes it; be consistent within a screen.

## Names: translate or keep?

Rule (as in the other languages): names that describe what something is are
translated; coined brand names and names of puzzle formats are kept. Brand
names still get an entry (mapping to themselves) so every decision is visible
in the dictionary.

### Kept (brand names)

| English | Italian |
| --- | --- |
| Globalio | Globalio (no article) |
| Flagle | Flagle |
| WordUp | WordUp |
| Crown & Succession | Crown & Succession |
| GeoPaint | GeoPaint |
| Connections | Connections (the puzzle format's own name) |
| Codex | Codex ("il Codex") |
| Mega Codex | Mega Codex |
| Atlas | Atlas |
| Silhouette | Silhouette (also used in Italian) |

### Translated

| English | Italian | Note |
| --- | --- | --- |
| Today / Play / Codex / You (tabs) | Oggi / Gioca / Codex / Profilo | "Tu" reads oddly as a tab name |
| Settings | Impostazioni | what iOS and Android say |
| Flag of the Day | Bandiera del giorno | |
| Daily Expedition | Spedizione del giorno | |
| Daily Game (the daily quiz) | Gioco del giorno | |
| Daily Dig (test site) | Scavo del giorno | in `it/dailydig.ts`. dig → scavare / uno scavo; the drill → la trivella; its button "Drill" → «Scava»; fuel (the timer) → carburante; layers: crosta (terriccio, argilla, arenaria, roccia madre), mantello, nucleo esterno, nucleo interno; Inner Core Club → Club del nucleo interno; deep cut → una chicca; leaderboard → classifica; "Daily Dig #{n}" → «Scavo del giorno n. {n}» |
| Quick Play | Partita veloce | |
| The Arcade | La sala giochi | |
| The Vault | Il caveau | |
| Daily rituals | Rituali del giorno; the shelf "Daily Rituals" → Rituali quotidiani | |
| Flag Studio | Studio di bandiere | "lo Studio di bandiere" in a sentence |
| Flag Gacha | Gacha di bandiere | "gacha" kept as the loanword it is; "il gacha" |
| Flag Sets | Raccolte di bandiere | one set: una raccolta ("serie" is the streak) |
| Flashcards | Flashcard | invariable: "una flashcard", "le flashcard" |
| Historical Flags | Bandiere storiche | |
| Identity Flags | Bandiere d’identità | never "identitarie" (also a political movement) |
| Province Roulette | Roulette delle province | |
| Subdivision Stumper | Rompicapo delle regioni | "subdivision" = regione in player-facing text |
| Fun Fact | Curiosità | the card's label "Did you know?" → «Lo sapevi?» |
| World Cup 2026 | Mondiali 2026 | "i Mondiali"; team = nazionale; host nation = paese ospitante |
| Flag News | Notizie sulle bandiere | |
| Flag Fusion | Fusione di bandiere | |
| The Crop | Primo piano | zoom out = allargare ("Allarga per indovinare") |
| The Peel | Gratta e scopri | a scratch card, as the "Gratta e vinci" every Italian knows; scratching = grattare |
| Tile Flipper | Mosaico | a tile = una tessera |
| Flag Identifier | Identifica la bandiera | |
| Flag Map | Mappa delle bandiere | modes: Fill = «Riempi», Label = «Nomi»; views: Map = «Mappa», Globe = «Globo»; county and town names stay as written locally |
| Explore flags (Explore) | Esplora bandiere | refer to it as «Esplora bandiere» |
| Build the Flag | Costruisci la bandiera | |
| Sketch the Flag | Disegna la bandiera | |
| Flag Outline | Contorni | |
| Frankenflag | Frankenbandiera | the pun works in Italian |
| Flag Bracket | Torneo di bandiere | a round: un turno (ottavi, quarti, semifinali, finale) |
| Tier List Maker | Classifica di bandiere | tiers S–F keep their letters; a tier = una fascia |
| Odd One Out | L’intruso | the odd flag: l’intrusa (la bandiera) |
| Lookalikes | Sosia | invariable |
| Flag DNA | DNA delle bandiere | |
| Flag Grid | Griglia di bandiere | a square = una casella |
| Symbol Hunt | Caccia ai simboli | |
| Flag Families | Famiglie di bandiere | |
| Spot the Error | Trova l’errore | |
| Flag Forgery | Bandiere false | doctored = alterata |
| Geography | Geografia | |
| Border Map | Mappa dei confini | |
| Border Path | Percorso dei confini | |
| Continent Sort | Smista per continente | |
| Flag ID Challenge | Riconosci la bandiera | |
| Capital Cities | Capitali | |
| Abroad | Nomi stranieri | takes Italian answers: «Allemagne → Germania» (English still counts) |
| Countries Abroad / Cities Abroad | Paesi / Città (its switch) | |
| Native Names | Nomi originali | takes Italian answers: «Suomi → Finlandia» |
| Demonyms | Gentilizi | keeps the English words: it asks for the English demonym («in inglese»), so its subtitle "Neapolitan or Nepalese?" stays English |
| Stat Clash | Duello di numeri | |
| Pride Roulette | Roulette del Pride | Pride = il Pride (the marches too); the rainbow flag: la bandiera arcobaleno |
| US City Flags | Bandiere delle città USA | |
| Guess the Language | Indovina la lingua | "lingua", never "linguaggio" |
| Spoken Here | Qui si parla | as the shop signs say ("Qui si parla italiano") |
| Whose Arms? | Di chi è lo stemma? | |
| Real or Bot | Vera o bot? | «Vera o bot?» inside a sentence |
| Two Truths | Due verità | |
| Dead or Alive | Vivo o morto | |
| Lineage | Genealogia | |
| Flag Timeline | Linea del tempo | |
| Gauntlet | Prova del fuoco | one life: the first mistake ends it. "{region} Gauntlet" → «Prova del fuoco: {region}» |
| Challenge Mode | Modalità esperto | |
| Capital Match | Coppie di capitali | |
| Higher / Lower | Più o meno? | |
| Odd Border Out | Non confina | |
| Describe-It | Identikit | |
| Progress Map | Mappa dei progressi | |
| Subdivision Stats | Statistiche delle regioni | |
| Quest log | Diario delle missioni | a quest = una missione |
| Achievements | Obiettivi | one: un obiettivo, as Xbox and Steam say it in Italian; unlock = sbloccare; the first one is «Prima spedizione» (shell) |
| badge | badge | "Badge in evidenza"; pin = mettere in evidenza |
| streak | serie; "{n}-day streak" → «{n} giorni di fila» | |
| pull (gacha) | estrazione / estrarre | "bonus pulls" → «estrazioni bonus»; "Pull now" → «Estrai ora»; a gift pull: un’estrazione in regalo |
| Back up / Restore | Backup / Ripristina | the thing: il backup |
| Patch notes | Note di versione | its row's subtitle "What changed lately" → «Cosa c’è di nuovo» |
| Supporter | Sostenitore | «Sostieni Globalio» |
| username | nome utente | |
| profile card | scheda profilo | |
| picture (a profile's) | immagine | |
| banner | banner | |
| design (Flag Studio) | creazione | "Choose from your designs" → «Scegli tra le tue creazioni» |
| Daily Design Brief / brief | sfida creativa | "Today's flag brief" → «Sfida creativa del giorno» |
| publish | pubblicare | |
| Add friend (the button) | Aggiungi agli amici | the shell refers to it by this name |
| Report a translation | Segnala un errore di traduzione | |
| Report a flag mistake | Segnala un errore su una bandiera | |

Shelves on Play: Learn the World → Scopri il mondo; One Glance → A colpo
d’occhio; Spot It → Occhio vigile; Cartographer → Cartografia; Sharp Recall
→ Memoria di ferro; Loremaster → Per esperti; Challenge → Sfida; Beta Sandbox
→ Area di prova beta; Collection → Collezione; Daily Rituals → Rituali
quotidiani.

Explorer ranks (profile): Atlas Incarnate → Atlante vivente; Master
Cartographer → Maestro cartografo; Seasoned Navigator → Navigatore esperto;
Wayfinder → Apripista; Apprentice Cartographer → Apprendista cartografo;
Armchair Traveler → Viaggiatore da divano. The default name, Explorer →
Esploratore.

Regions: Europe → Europa; Africa → Africa; Asia → Asia; Americas →
Americhe; Middle East → Medio Oriente (short: M. Oriente); Oceania →
Oceania; World → Mondo. In a sentence "in Europa", "in Africa", "in Asia",
"in Oceania", "in Medio Oriente", "nelle Americhe" (write these yourself:
regions don't go through `nameIn()`). Continents as labels: North America →
America del Nord, South America → America del Sud, Central America →
America centrale, Caribbean → Caraibi.

## Flag terms (vexillology)

| English | Italian | Note |
| --- | --- | --- |
| flag | bandiera (f.) | "vessillo" only in historical text; "stendardo" for a banner or standard; "bandiera navale" for an ensign |
| canton | cantone | the upper corner at the hoist |
| hoist (the side) | lato dell’asta; in a sentence "vicino all’asta" | "inferitura" only in vexillological text |
| fly (the side) | lato al vento ("battente" only in vexillological text) | |
| field | campo ("su campo rosso"); "fondo" in plain text | |
| charge | figura (heraldic); plain: simbolo, motivo | |
| emblem | emblema (m.); stemma when it is one | |
| coat of arms | stemma (m.: "lo stemma", "gli stemmi") | «stemma o emblema» when it may be either; "scudo" for the shield alone |
| national emblem, state emblem | emblema nazionale; stemma nazionale when it is arms | the kind label "State emblem" → Emblema nazionale |
| badge (a British colony's) | distintivo | the arms kind label "Badge" |
| seal / Great Seal | sigillo / gran sigillo | |
| crest | cimiero (heraldic); plain: stemma | |
| tricolour | tricolore ("una bandiera tricolore"); Italy's own is "il Tricolore" | |
| bicolour | bicolore | |
| stripe / band | banda | horizontal or vertical ("tre bande verticali"); "strisce" for many thin ones ("le strisce della bandiera americana") |
| horizontal / vertical | orizzontale / verticale | "bande orizzontali" |
| Nordic cross | croce nordica | the Codex may mention "croce scandinava" once |
| saltire, diagonal cross | croce di Sant’Andrea | whoever's it is (Scozia, Giamaica, Alabama); "decussata" only in heraldic text |
| diagonal band | banda diagonale | |
| diagonal split | divisa in diagonale | "trinciata"/"tagliata" only in heraldic text |
| star / crescent | stella / mezzaluna | |
| disc | disco | |
| triangle at the hoist, hoist triangle | triangolo all’asta | |
| fimbriation | bordatura | |
| swallowtail | a coda di rondine | |
| pennant | gagliardetto | |
| ensign | bandiera navale | |
| ratio (proportions) | proporzioni | "2:3" stays |
| Union Jack | Union Jack (f., as la bandiera: "la Union Jack") | |
| vexillology / vexillologist | vessillologia / vessillologo | |
| subdivision | regione (player-facing); suddivisione when precise | |
| subdivision flag | bandiera regionale | |
| Subdivisions (a tab) | Regioni | |
| territory | territorio | |
| micronation | micronazione | |
| pride flag | bandiera del Pride | the rainbow flag: la bandiera arcobaleno |
| Southern Cross | Croce del Sud | |

Colours, lower case: rosso, bianco, blu, azzurro (light blue: Italian tells
the two apart, as everyone who has watched the Azzurri knows), verde,
giallo, nero, arancione, viola, rosa, marrone, grigio, bordeaux, oro (gold;
"dorato" as an adjective), argento. A colour after a noun agrees with it
("bande rosse", "stella bianca", "campo verde"), except the ones that never
change: blu, rosa, viola, beige, bordeaux, oro, argento and the compounds
(azzurro chiaro, verde scuro): "bande blu", "stelle verde scuro". Where the
noun may be masculine or feminine (a part, a placeholder), name the colour
as a noun: "di colore rosso", "il rosso" ("should have the color red" →
«dovrebbe essere rossa» only when the noun is known; else «dovrebbe essere di
colore rosso»). Combinations: "rosso, bianco e blu".

## Game terms

The same English is the same Italian everywhere; `scripts/i18n.test.mjs`
checks that no two files translate one key differently. Reuse these:

| English | Italian | Note |
| --- | --- | --- |
| Filters (Mega Codex) | Filtri |  |
| Era (a filter group) | Epoca |  |
| Theme (a filter group) | Tema |  |
| Design (a filter group) | Design | Its parts: Struttura, Simboli, Colori |
| Tricolor | Tricolore |  |
| Best (a best score) | record | "Best {n}" → «Record: {n}»; "New best" → «Nuovo record!» |
| Best streak | Serie migliore | |
| Best scores | Punteggi migliori | |
| streak | serie | "{n}-day streak" → «{n} giorni di fila»; "{n} days in a row" → the same |
| Score | Punti | the label over a score («Punti», as the translators settled it in every part); "Punteggio" only in running text; "Score 20 in …" → «Fai 20 punti in …» |
| points / pts | punti / pt | "{n} pt" |
| Results | Risultati | "See results" → «Vedi i risultati»; "See result" → «Vedi il risultato» |
| round | round (invariable) | Province Roulette's spin: un giro |
| Easy / Medium / Hard / Extreme | Facile / Medio / Difficile / Estremo | agree with "livello" |
| Type it / 4 choices | Scrivi / 4 opzioni | |
| Give up / Skip | Mi arrendo / Salta | |
| Next → | Avanti → | "Prossima bandiera" where the noun is there |
| Next flag | Prossima bandiera | everywhere |
| Continue | Continua | |
| Done | Fatto | a status: fatto / completato ("Fatto oggi") |
| Play again / Go again | Gioca ancora | |
| How to play | Come si gioca | |
| Check (a typed answer) | Verifica | everywhere |
| Guess (the button) | Prova | a typed guess of a year: la tua risposta |
| guess (the noun; a budget of them) | tentativo | "{n} guesses left" → «Ti restano {n} tentativi» |
| mistake; strike (three strikes) | errore | "Three strikes" → «Tre errori»; "Strike {n} of {total}." → «Errore {n} su {total}.» |
| lives | vite | |
| hint / clue | indizio | Italian has one word for both |
| reveal | rivelare / scoprire | The Peel's scratching: grattare |
| Correct / Wrong (a verdict) | Risposta esatta / Risposta sbagliata; short: Giusto / Sbagliato | "✓ Correct — {name}" → «✓ Esatto: {name}» |
| "The answer was {name}" | «Risposta: {name}» | |
| Right: / Missed: (a tally) | Esatte: / Mancate: | agree with "risposte" |
| Solved (a verdict) | Risolto | |
| Every one (all right) | Senza errori! | |
| Restart? / Start over | Ricominciare? / Ricomincia | |
| Reset (colours, a shape) | Reimposta | |
| Try again | Riprova | |
| left / right (a position) | a sinistra / a destra | "Bottom right" → «In basso a destra» |
| mystery flag | bandiera misteriosa | |
| solution line | Risposta | «Risposta: {country}» |
| "Flag of {country}" | «Bandiera: {country}» | the name stands alone (see below) |
| People (a demonym's label) | Abitanti | |
| Coming soon | In arrivo | |
| Survival mode | Modalità sopravvivenza | |
| deck | mazzo | "Codex deck" → «mazzo del Codex» |
| card (a deck's, the Gacha's, a swipe's) / profile or result card | carta / scheda | |
| Fun Facts | Curiosità | "Did you know?" → «Lo sapevi?» |
| spare (a Gacha duplicate) | doppione | as with stickers ("i doppioni") |
| rarity: Common / Rare / Legendary | Comune / Rara / Leggendaria | agree with bandiera (f.) |
| doctored | alterata | |
| spotted (a forgery, a lie) | smascherata | |
| pie (chart) | grafico a torta | |
| Codex: Flag Proposals; a proposal | Proposte di bandiera; proposta | a numbered one: «Proposta 4» (creazione stays Flag Studio's) |
| Codex: Greek Life; fraternity; sorority | Confraternite universitarie; confraternita maschile (fraternity); confraternita femminile (sorority) | names and Greek letters stay as they are |
| Codex entry | scheda (del Codex) | |
| Connections' tile colours: ocher, sage, slate, plum | ocra, salvia, ardesia, prugna | |
| tile / square / piece | tessera / casella / pezzo | |
| tier (Tier List) | fascia | |
| My champion (Flag Bracket) | La mia preferita; "Your champion" → «La tua preferita» | the flag is feminine |
| Level | Livello | |
| Share result | Condividi | one line on a result card at 320px; "Copied to clipboard" → «Testo copiato» |
| vs | contro | «Tu contro {name}»; a match: «Italia – Brasile» |
| sign in / sign out | accedere / uscire | "Signing in…" → «Accesso…»; "Signed in" → «Accesso eseguito» |
| account | account | |
| email | email | "indirizzo email" where it must be spelled out |
| friend request | richiesta di amicizia | add a friend: aggiungere agli amici |
| favourites | preferiti | |
| loading | Caricamento… | |
| tap / click | toccare / cliccare (su) | «Tocca la stella», «Clicca sulla sua stella» |
| swipe | scorrere | |
| download / downloads | scaricare / download | |
| clipboard | appunti | |
| screenshot | screenshot | |

### Flag Studio

| English | Italian |
| --- | --- |
| Templates / Symbols / Emblems / Edit / Layers / Export / My flags | Modelli / Simboli / Emblemi / Modifica / Livelli / Esporta / Le mie bandiere |
| Random / Shuffle / Ideas / Reroll / Mirror | Casuale / Mescola / Idee / Rilancia / Specchia (the three toolbar buttons must fit one row at 320px) |
| design / layer / template | creazione / livello / modello |
| like / post (Explore) | mi piace / una pubblicazione |
| Sticker (an export) | Adesivo |
| Undo / Redo | Annulla / Ripeti |
| Lock / Unlock / Show / Hide | Blocca / Sblocca / Mostra / Nascondi |
| Layouts: Plain field, Bicolour, Horizontal / Vertical tricolour | Tinta unita, Bicolore, Tricolore orizzontale / verticale |
| Saltire, Canton, Hoist triangle, Quartered, Disc, Bordered | Croce di Sant’Andrea, Cantone, Triangolo all’asta, Inquartata, Disco, Bordata |
| Nordic cross, Diagonal split | Croce nordica, Divisa in diagonale |
| New {country} (a design's name) | «Progetto {country}» (no adjective to agree with the country; designCheck.ts reads the fixed words, so tell whoever owns it) |

### Poster Maker (test site only)

Its strings are in `it/posters.ts`. The message for a flag we don't print is Sean's own: keep its tone (plain, no hedging) and its apology.

| English | Italian |
| --- | --- |
| Poster Maker (the tool) | Crea poster |
| poster | poster (m., invariable) |
| tile (a flag's box on the poster) | casella |
| True proportions / All 3:2 | Proporzioni reali / Tutte 3:2 |
| Cropped / Whole flag | Ritagliata / Bandiera intera |
| Portrait / Landscape | Verticale / Orizzontale |
| Image credits | Crediti delle immagini |
| We don't print this flag … | Non stampiamo questa bandiera … («Ci scusiamo per il disagio») |

## Sentences with a country in them

Like French and Portuguese, Italian gives most country names an article, and
it's part of the sentence: "la Francia", "il Brasile", "lo Yemen",
"l’Italia", "gli Stati Uniti", "i Paesi Bassi", "le Filippine". Island and
city states and a few others take none: Cuba, Cipro, Malta, Monaco, San
Marino, Singapore, Taiwan, Haiti, Israele, Andorra, El Salvador and the
others marked "" in `countryCase.ts → IT`, which lists every country with
its article, its gender and its in/to form (checked by the test).

`t()` applies Italian's rules once the placeholders are in (`grammar.ts →
contractItalian`):

| You write | "il Brasile" | "la Francia" | "l’Italia" | "gli Stati Uniti" | "le Maldive" | "Cuba" |
| --- | --- | --- | --- | --- | --- | --- |
| di {country} | del Brasile | della Francia | dell’Italia | degli Stati Uniti | delle Maldive | di Cuba |
| a {country} | al Brasile | alla Francia | all’Italia | agli Stati Uniti | alle Maldive | a Cuba |
| da / su {country} | dal / sul Brasile | dalla / sulla Francia | dall’ / sull’Italia | dagli / sugli Stati Uniti | dalle / sulle Maldive | da / su Cuba |
| in {country} (in or to it) | in Brasile | in Francia | in Italia | negli Stati Uniti | alle Maldive | a Cuba |
| con / per / tra {country} | con il Brasile | con la Francia | con l’Italia | con gli Stati Uniti | con le Maldive | con Cuba |

- **"in {country}" is the place**: in it, to it ("Succede in {country}",
  "La bandiera è cambiata in {country}"). `t()` writes "in Francia", "in
  Brasile", "nel Regno Unito", "nella Repubblica Ceca", "negli Stati Uniti",
  "nelle Filippine", "alle Maldive", "a Cuba", "ad Haiti", "in Israele", as
  each country needs. Never write "nel {country}" or "a {country}" for a
  place.
- **"a {country}" is the dative**: belonging to, given to ("appartiene a
  {country}" → "appartiene al Brasile", "alla Francia").
- **Comparisons use "di"**: «più grande di {country}» → "più grande della
  Francia", "di Cuba".
- "a" becomes "ad" before a name starting with A and before Haiti ("ad
  Amsterdam", "ad Antigua e Barbuda", "ad Haiti"); `t()` does it.
- A capital's own article merges too: "di {capital}" with Il Cairo → "del
  Cairo", "a {capital}" with L’Avana → "all’Avana". "La Valletta" and "La
  Paz" keep theirs.
- "con" stays apart ("con il", never "col"); "per", "tra" and "fra" never
  merge.

Two ways to write a sentence with a country in it:

- **Let the name stand alone** (the default, as in every language):
  «Bandiera: {country}», «Risposta: {country}», «{country}: la bandiera
  ha…». A placeholder filled by `nameOf()` gets the bare name ("Brasile",
  "Francia"), so never write "di {country}", "del {country}" or "in
  {country}" for those: "la bandiera di Brasile" and "in Stati Uniti" are
  both wrong, and no wording is right for every country.
- **Where the code uses `nameIn()` / `caseOf()`** (`countryCase.ts`; the
  German comment beside the key names a case, e.g. `// dative`), the
  placeholder gets the name with its article ("il Brasile", "Cuba"). Write
  the preposition alone, as in the table above, and let `t()` do the rest:
  «Confina con {country}…», «Più grande di {country}», «Nessun confine tra
  {a} e {b}». Never "del {country}" or "nel {country}" yourself. Where the
  code passes `start` (the German comment says "sentence start"), begin the
  sentence with that placeholder: its article is capitalised ("La Francia e
  la Spagna…").
- **Never make one country the subject of a verb or an adjective on its
  own.** Plural names change the verb (gli Stati Uniti sono, le Filippine
  hanno), and the gender changes the adjective (la Francia è piccola, il
  Brasile è grande, Cuba?). «{a} e {b} confinano» is fine; «{country} è
  piccolo» is not; «Questo paese è piccolo» is.
- The same goes for names written into your text (facts, tips, overviews):
  give each its article and form as `countryCase.ts → IT` has it ("la
  bandiera del Ciad", "come quella di Monaco", "in Honduras", "alle Figi").
- US states, Canadian provinces and other regions take articles too ("il
  Texas", "la California", "l’Ohio", "il Québec") and don't go through
  `nameIn()`: they stand alone («{state}: bandiera dello stato»).

## Plurals

Give plural keys `one` and `other`: `{ one: "{n} bandiera", other: "{n}
bandiere" }`. In Italian `one` is 1 only; 0 takes the plural ("0 bandiere",
"0 giorni di fila"), as `Intl` reads it and Italian writes it, so Italian
needs no `PLURAL_OF_ZERO`. `Intl` also has `many` for round millions
("1.000.000 di bandiere"); a `many` form is optional (it falls back to
`other`). A `one` form may leave out `{n}` ("Ultimo giorno"). "{count}" keys
(no `{n}`) always take the `other` form. Invariable nouns stay the same ("1
novità", "12 novità", "3 quiz", "5 badge", "2 serie").

## The shared result

What a player shares (utils/resultShare.ts) is Italian too: «🌍 Globalio ·
Gioco del giorno · 1 dic 2026», «7/10 · 1.240 pt» (the number as the
player's region writes it) and the game's details. The link stays as it is.

## Country names

From the browser's `Intl.DisplayNames("it")`, with overrides in
`it/places.ts` (each with its reason). The rule: the name the Italian press
and atlases use (the Farnesina's pages, Treccani, De Agostini), as read in
Italy, Ticino and San Marino; official, older and other forms are still
accepted when typed. Typed answers ignore case, accents, hyphens and
apostrophes (Perù = Peru = Peru', Costa d’Avorio = Costa d'Avorio); the
English name always counts.

| Code | Shown | Why not the browser's |
| --- | --- | --- |
| CD | RD Congo | browser: "Congo - Kinshasa"; as the press and football write it (Repubblica Democratica del Congo, RDC accepted) |
| CG | Repubblica del Congo | browser: "Congo-Brazzaville"; keeps it apart from its neighbour |
| CI | Costa d’Avorio | pinned with the typographic apostrophe |
| MM | Myanmar | browser: "Myanmar (Birmania)", too long; Birmania accepted |
| PS | Palestina | browser: "Territori Palestinesi" |
| XK | Kosovo | not ISO: some browsers have none |
| CZ | Repubblica Ceca | browser: "Cechia", official but hardly used yet (accepted) |
| MK, SZ, BY, TR, TL, KG, KZ, MD, SS, BH, VA | Macedonia del Nord, Eswatini, Bielorussia, Turchia, Timor Est, Kirghizistan, Kazakistan, Moldavia, Sud Sudan, Bahrein, Città del Vaticano | pinned: older or newer browsers show other names (Macedonia, Swaziland, Türkiye, Kazakhstan, Moldova…; accepted when typed) |

Kept from the browser: Regno Unito (Inghilterra, Gran Bretagna accepted),
Stati Uniti (USA, America accepted), Paesi Bassi (Olanda accepted), Emirati
Arabi Uniti (EAU accepted), Germania, Capo Verde, São Tomé e Príncipe,
Saint Kitts e Nevis, Saint Vincent e Grenadine, Repubblica Centrafricana,
Repubblica Dominicana, Ruanda (Rwanda accepted), Figi, Comore, Thailandia.

Places: Inghilterra, Scozia, Galles, Irlanda del Nord; Isole Falkland,
Groenlandia, Isole Fær Øer, Porto Rico, Polinesia francese, Nuova Caledonia,
Riunione, Guyana francese, Martinica, Guadalupa, Gibilterra, Isola di Man,
Macao and the others in `it/places.ts`.

Capitals with an Italian name: Londra, Parigi, Berlino, Pechino, Mosca,
Varsavia, Lisbona, Bruxelles, Copenaghen, Praga, Atene, Dublino, Roma,
Bucarest, Belgrado, Lubiana, Stoccolma, Berna, Zagabria, La Valletta,
Lussemburgo, Algeri, Il Cairo, Tunisi, Addis Abeba, Mogadiscio, Khartum,
Erevan, Dacca, Nuova Delhi, Giacarta, Ulan Bator, Teheran, Gerusalemme,
Mascate, Riad, Damasco, L’Avana, Città del Messico, Città del Guatemala,
Città di Panama, Città del Kuwait, Washington, Tarawa Sud; accents and ’
where the English list leaves them out (Yaoundé, Lomé, N’Djamena, São Tomé,
Bogotà, Brasília, Asunción, San José, Saint John’s, Nuku’alofa). Kiev, as
most of the Italian press still writes it (see Open questions). Santiago
stays Santiago: a capital's name also names the cities and regions spelt
like it, and the Dominican Republic's Santiago is no Chilean city.

Subdivisions and cities: a state, province or city with a standard Italian
name gets it (Baviera, Renania Settentrionale-Vestfalia, Bassa Sassonia,
Catalogna, Andalusia, Paesi Baschi, California, Florida, Georgia, Carolina
del Nord, Columbia Britannica, Nuova Scozia, Terranova, Québec; Monaco di
Baviera, Colonia, Aquisgrana, Francoforte, Norimberga, Ginevra, Basilea,
Zurigo, Siviglia, Saragozza, Anversa, Bruges, Gand, Città del Capo,
Johannesburg…; New Orleans stays New Orleans, as Italian writes it, never
«Nuova Orléans»); Italian cities in their Italian names (Venezia,
Milano, Napoli, Firenze, Torino, Genova). They reach the screen through
`regionName()` and `cityName()` (`places.ts`), and the test lets Italian
add a key German doesn't have when it is such a name from the data. A name
the same as the English needs no entry. Patterns:

- Russia's oblasts and krai: «Oblast’ di Mosca», «Territorio di
  Krasnodar» («Territorio dell’Altaj», «della Kamčatka»); the republics by
  their Italian names (Daghestan, Tatarstan, Cecenia). Ukraine's regions:
  «Oblast’ di Charkiv», «Oblast’ della Transcarpazia», the cities themselves
  apart (Charkiv, Leopoli). "oblast’" is invariable, with its apostrophe
  (the soft sign): "Oblasts" → «Oblast’», "27 Oblasts" → «27 oblast’»;
  "Krais" → «Territori».
- Directions in a region's name: "North X" → "X del Nord" (Carolina del
  Nord), "South X" → "X del Sud", "West X" → "X occidentale" (Giava
  occidentale, Bengala Occidentale), "East X" → "X orientale", "Central X"
  → "X centrale". On their own: Nord, Sud, Est, Ovest, Nord-Est, Nord-Ovest,
  Sud-Est, Sud-Ovest, Centro.
- A region and a city of one English name: "Valencia (region)" →
  «Comunità Valenciana» while the city is Valencia; "Hue (city)" → «Huế».
- Abroad's cities answer in Italian names (Venezia, Colonia, Londra,
  Pechino) from Wikidata's Italian labels and the dictionary; rounds that
  show an Italian name, or one a letter off it, never come up. If Wikidata
  gives an Italian label Italian players don't use, add it to
  `utils/citiesAbroad.ts → NOT_OURS.it`.
- Language names start a label, so they're capitalised there (Tedesco,
  Mandarino, Hindi, Swahili, Tagalog, Hausa, Yoruba, Quechua); in running
  text they're lower case («il mandarino»). Families agree with "lingua"
  (f.): «Romanza · Indoeuropea».

## Terms the translators settled

The four translators of the parts settled these while they worked; they're
in the dictionary already. Reuse them.

| English | Italian | Where |
| --- | --- | --- |
| Score (a label) | Punti | Higher / Lower, Flag Forgery's results, the shared results |
| puzzle (Connections, a day's puzzle) | rompicapo (pl. rompicapi) | «Il rompicapo n. {n} arriva domani»; "Solve a Connections puzzle." → «Risolvi un rompicapo di Connections.» |
| tile (Tile Flipper, Connections) | tessera | «{n} tessere girate su {total}» |
| Combine / Replace (restoring a backup) | Unisci / Sostituisci | «Unisci a questo dispositivo», «Sostituisci questo dispositivo», «Unisci o sostituisci» |
| "{n} million" | «{n} mln» | "{n} M people" → «{n} mln di abitanti»; the number from `num()` ("3,5 mln") |
| Round of {n} (Flag Bracket) | «Turno a {n}» | the named rounds stay: ottavi, quarti, semifinali, finale |
| From / To (Border Path) | Partenza / Arrivo | a hop: un passo ("{n} hops" → «{n} passi»; "undo last hop" → «annulla l’ultimo passo») |
| Krais / Oblasts | Territori / Oblast’ | «Territorio di …», «Oblast’ di …» (see Subdivisions) |

**Achievements** (games-e.ts; the name is a title, the line under it a tu
imperative): First expedition → Prima spedizione; Flawless day → Giornata
perfetta; Regular → Assiduo; Week / Month of flags → Una settimana / Un mese
di bandiere; Fifty flags → Cinquanta bandiere; Centurion → Centurione; Atlas
complete → Atlante completo; First crown → Prima corona; Crowned everywhere
→ Incoronato ovunque; Flagle solved → Flagle risolto; Sharp eye → Occhio di
lince; Flagle Master → Maestro di Flagle; Bot spotter → Cacciatore di bot;
Real or Bot Master → Gran cacciatore di bot; Well traveled → Giramondo;
Cities Abroad Master → Maestro delle città; First fusion → Prima fusione;
Fusion Master → Maestro della fusione; Connected → Collegati; Perfect
Connections → Connections perfetto; Survivor → Sopravvissuto; Iron will →
Volontà di ferro; Forgery Expert → Esperto di falsi; Tile master → Maestro
del mosaico; Flag designer → Creatore di bandiere; Seasoned player →
Giocatore esperto; Collector → Collezionista; Around the world → Il giro del
mondo; the Gacha albums' (Tutta l’Africa, Panamericano, Attraverso l’Asia,
Il grand tour d’Europa, Crocevia, Di isola in isola, Tutti e 50 gli stati,
Da un oceano all’altro, Dalla Bassa California allo Yucatán, Ventisette
stelle, Tutti e 16 i Länder, Ogni angolo della Spagna, Tutte e 47 le
prefetture, Agli antipodi). "Master" is «Maestro di …» (or «Gran …» where a
«Maestro» would stack two nouns). Unlocked: «Obiettivo sbloccato».

**Territories' status** (the Codex's Territories & Dependencies →
«Territori e dipendenze»; data/territories.ts): Crown Dependency →
Dipendenza della Corona; British Overseas Territory → Territorio britannico
d’oltremare; Constituent country → Paese costitutivo; Special municipality →
Municipalità speciale; Overseas collectivity → Collettività d’oltremare; Sui
generis collectivity → Collettività sui generis; Overseas department &
region → Dipartimento e regione d’oltremare; Unincorporated territory →
Territorio non incorporato; Commonwealth (unincorporated territory) →
Commonwealth (territorio non incorporato); Autonomous territory → Territorio
autonomo; Associated state → Stato associato; Dependent territory →
Territorio dipendente; External territory → Territorio esterno; Special
Administrative Region → Regione amministrativa speciale. Plurals the same
way (Dipendenze della Corona, Territori britannici d’oltremare).

**Flag Gacha**: a pull → un’estrazione («Estrai una bandiera», «Estrai
ancora», «Un’estrazione gratis al giorno», «estrazioni in regalo»,
«estrazioni bonus»); a spare → un doppione; trade → scambiare («Scambia {n}
doppioni per una bandiera»); an album → un album (invariable); a set → una
raccolta («raccolta completa», «Badge delle raccolte»); collected → «in
collezione» («{n} su {total} in collezione»); rarities agree with la
bandiera: Comune / Rara / Leggendaria; «nuova», «doppione», «ottenuta con
uno scambio».

**Flag Identifier**: the steps Tipo / Forma / Colori / Dettagli and the list
«Risultati»; "Step 2 of 4" → «Passo 2 di 4»; fits → corrispondere («{count}
bandiere corrispondono», «Corrispondono alla tua descrizione»); close →
simili («Prima le più simili», «Simili: un dettaglio è diverso»); "Further
off" → «Più lontane»; kinds as adjectives: bandiere nazionali, regionali,
cittadine, storiche; «del Pride, di popoli e d’identità»; «separatiste e di
movimenti», «di organizzazioni». None (a detail) → «Nessuno».

**Language families** agree with «lingua» (f.), capitalised as a label
part: Romanza · Indoeuropea, Germanica, Slava, Semitica, Sino-tibetana,
Austronesiana, Niger-congo; the creoles' bases lower case after it
(«Creola · a base francese»); "Language isolate" → «Lingua isolata». A
family that is a people's name stays as it is (Maya, Quechua, Aymara,
Arawak).

## Content decisions

Record here every call on a fact's wording, a name or a sensitive term. The
French glossary's decisions on facts hold for Italian too (the Nobel Prizes
in Stockholm and the Peace Prize in Oslo; Guinea-Bissau's independence in
1973, recognised in 1974; Bolivia's lithium resources, not reserves).

- Challenge Mode's units lines say what a country really has: «26 stati +
  Distretto Federale» (Brazil), «31 stati + Città del Messico» (Mexico).
- Spot the Error names the right colour as a noun, so it fits every part:
  «La banda in alto dovrebbe essere di colore rosso, non verde.»
- Pride flags as Italian LGBTQ+ groups name them (bandiera bisessuale,
  bandiera transgender, bandiera lesbica…); check each with the community's
  own Italian name.
- The Roma in a census note: «rom».

## For the translators

- Your part must end with **exactly the keys of its German counterpart**
  (the test lists what's missing or extra) and the same `screens`. Copy the
  German file's keys in their order and comments, then translate from the
  English, using the French, Spanish and Portuguese to see how a tricky line
  was solved (French and Portuguese are the closest: they have articles and
  contractions as Italian does).
- Never touch `it.ts` (the shell): a key there is already translated, and a
  part may not repeat it. If your part needs a shell key, it's already
  shared.
- A key in two parts must read the same in both: check the other parts'
  files before translating a shared one ("Next →", "See results", "Best
  {n}", "Easy").
- Keep every placeholder (`{n}`, `{country}`) and every plural form's set.
- **Typography is tested**: ’ for every apostrophe, « » for quotes, no space
  before : ; ! ? %. Run `npm test` before you hand over; the test "Italian
  typography" names each string that misses one.
- For every `{country}`, `{a}`, `{b}`, `{target}`: look at the call. Filled
  by `nameOf()` → it stands alone. Filled by `nameIn()`/`caseOf()` → write
  "di/a/da/in/su {country}" and let `t()` merge it (see above).
- Facts must stay true: numbers, dates and names as in the English; Italian
  country and capital names from `it/places.ts`, their articles from
  `countryCase.ts → IT`.
- Check your screens at 320px with `?lang=it` (the test site, or `npx vite`
  locally): Italian is about a fifth longer than English.
- Translate the meaning and the tone, not the words: a game's line should
  read as if it were written in Italian.

## Open questions

- **Kiev or Kyiv.** Decided at launch: Kiev, as most of the Italian press
  (ANSA, Corriere, RAI) still writes it; Kyiv is accepted when typed. Revisit
  if the press moves.
- **Repubblica Ceca or Cechia.** Cechia is the official short name (and the
  browser's), but Italian usage hasn't followed. We show Repubblica Ceca.
- **Myanmar or Birmania.** Both are common; we show Myanmar (the
  Farnesina's) and accept Birmania.
- **RD Congo: "in" or "nella".** We write "in RD Congo", as the press does;
  "nella Repubblica Democratica del Congo" for the long form.
- **Small island states.** "a Tonga", "a Samoa", "a Barbados" (no article);
  usage also has "nelle Tonga", "alle Barbados". We follow the bare form.
- **"5.000" or "5000".** Intl writes four-digit numbers without a separator
  in Italian; we group them (`GROUP_ALWAYS`), as the press does. Screens that
  call `toLocaleString(locale())` themselves still write "5000"; both are
  correct Italian.
- **Age for an account.** The Italian says "almeno 13 anni", as the English
  does. Italy sets the age of digital consent at 14 (D.lgs. 101/2018, art.
  2-quinquies): check whether the sign-in rule should differ for players
  there.
