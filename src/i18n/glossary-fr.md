# French glossary (Globalio en français)

Every game name, recurring term and style decision for French. The seven
translators of the parts (`fr/games-a.ts` … `games-e.ts`, `fr/facts.ts`,
`fr/content.ts`) follow it exactly; add to it whenever you name something new
and tell the others. The strings themselves live in `fr.ts` and `fr/*.ts`.
German's, Spanish's and Portuguese's decisions are in `glossary-de.md`,
`glossary-es.md` and `glossary-pt.md`: every term decided there has its
French here.

## Style

- **Standard French, as France writes it, that reads naturally in Belgium,
  Switzerland, Quebec and Africa.** Write what a player in Lyon, Liège,
  Lausanne, Montréal, Dakar or Abidjan reads without noticing it was
  translated. Avoid what only one country says: France's slang and verlan
  ("kiffer", "ouf", "chelou", "trop bien" as a verdict, "boulot", "pote"),
  Quebec's own words ("magasiner", "char", "courriel" where we say e-mail),
  Belgium's and Switzerland's numbers (never "septante", "huitante",
  "nonante": numbers are digits anyway).
- **tu** for the player, always: casual and friendly, as in a game. Its
  forms all the way through: "ton", "ta", "tes", "te", "toi" ("Ta
  progression", "{n} jeux t’attendent"). Never "vous" for the player, and
  never the two mixed in one screen.
- **Imperatives in the tu form**, as French games write them: "Touche",
  "Choisis", "Devine", "Glisse", "Tape", "Écris", "Fais glisser", "Joue",
  "Trouve", "Découvre", "Nomme", "Construis", "Dessine", "Range", "Relie",
  "Complète". Mind the -er verbs: no s ("Touche", "Devine"), except before
  "en" or "y" ("Touches-en un", "Crées-en une", "Penses-y").
- **vous** for more than one person ("Une fois ta demande acceptée, vous
  verrez…"). **on** for "we" in casual lines ("On corrige vite", "On l’a
  traduit avec soin"); "nous" only in formal text (the About page's facts).
- **Loanwords French players expect, and no other anglicisms.** Keep:
  e-mail, quiz (invariable: "des quiz"), badge, score, stats, bio, pseudo,
  bêta, gacha, emoji, tag, fan, pub (an ad), appli (the app; "application"
  in formal text). Say in French what French says naturally: "partager"
  (share), "télécharger" (download), "en ligne / hors ligne", "connexion"
  (sign-in), "réglages" (settings), "capture d’écran" (screenshot),
  "glisser" (swipe), "défi" (challenge), "classement" (ranking, tier list),
  "création" (a player's design), "succès" (achievement), "série" (streak).
- Short and natural over literal. French runs about 15–30% longer than
  English; buttons, tabs and tile subtitles have little room. Prefer the short
  natural phrase ("Jouer", "Suivant", "Terminé", "Rejouer", "Valider") and
  check at 320px.
- **Sentence case** everywhere, as French writes it: only the first word and
  proper names take a capital ("Drapeaux historiques", "Carte des
  frontières", "Jeu du jour"). Never English Title Case. Accented capitals
  keep their accent: "États", "Écosse", "À propos", "Ça".
- **Gender**: the generic masculine for people ("joueur", "ami",
  "explorateur", "créateur"), no point médian ("joueur·euse"), slash or
  "(e)". Where a neutral phrase is just as short, use it ("tout le monde",
  "personne d’autre", "T’a demandé en ami" rather than "veut être ton ami").
  **A flag is masculine: le drapeau**, so "rare", "truqué", "ton champion",
  "l’intrus", "débloqué", "le vrai". Other recurring genders: la carte, la
  série, la manche, la case, la création, la bande, la croix, les armoiries
  (f. pl.), le succès (invariable: "1 succès", "12 succès"), le badge, le
  défi, l’essai (m.), l’indice (m.).
- **Globalio and the games take no article**, as apps do: "Globalio existe
  aussi en français", "sur Globalio", "joue à Flagle", "dans Connections".
  A translated game name with its own article keeps it ("L’Intrus", "La
  salle d’arcade") and contracts in a sentence ("dans la salle d’arcade",
  "les règles de L’Intrus" stays as a title).

## Typography

One rule for every French string; `scripts/i18n.test.mjs` checks each one
(the test "French typography") and names the string and the spot:

| Where | Space | Example |
| --- | --- | --- |
| before `:` | no-break space, U+00A0 | "Réponse : {country}" |
| before `%` and a unit or symbol ("pts", "km", "$") | no-break space, U+00A0 | "{pct} %", "{n} pts", "2 $ US" |
| inside « » | no-break space, U+00A0, after « and before » | « Vrai ou bot ? » |
| before `;` `!` `?` | narrow no-break space, U+202F | "Bravo !", "Prêt ?", "glisser ; préviens-nous" |
| between a number and its noun, where a line must not break | no-break space, U+00A0 | "{n} jeux", "197 pays", "13 ans" |
| in a number's thousands | narrow no-break space, U+202F (as `num()` writes it) | "5 000", "17 000 îles" |

- The examples in this table carry the right spaces: copy them.
- This is the Imprimerie nationale's rule (Lexique des règles typographiques),
  which France's publishers follow; Quebec and Switzerland read it without a
  second look. `Intl` writes the same: "39 %" (U+00A0), "5 000" (U+202F).
- **Type the spaces as the characters themselves.** In a tool call,
  `\u00A0` and `\u202F` inside the French string become the characters; in an
  editor, copy one from `fr.ts`. They're invisible: the test tells you where
  one is missing or is the wrong one (a plain space, a U+00A0 before "?").
- `?!` together: the space goes before the first only ("Quoi ?!").
- A ratio or a time keeps its colon tight: "2:3", "1:1,65". Times are written
  French-style in text: "14 h 30"; `Intl` writes a time from the data.
- **Quotes: « … »** with the no-break spaces inside; “…” only for a quote
  inside a quote. Never straight "…" in shown text.
- **Apostrophe: ’** (U+2019), always: "l’Italie", "d’Israël", "aujourd’hui",
  "Côte d’Ivoire". Never the straight ' (the test checks, names included).
  `t()` writes ’ when it elides ("de Israël" → "d’Israël").
- **Ellipsis with no space before it**: "Chargement…", "Trouver un jeu…".
- **Dashes**: the English "—" usually becomes a colon or a comma ("C’est
  fait pour aujourd’hui : reviens demain"); a real aside takes spaced en
  dashes ( – … – ).
- **Numbers come from `num()`**, never typed into a translation: fr writes
  "5 000" and "3,5", fr-CA "5 000" with a no-break space, fr-CH its own. A
  round number fixed in the text uses U+202F: "plus de 5 000 drapeaux",
  "6 000 îles", "1,3 milliard". Decimal comma always.
- **Dates come from `localDate()`** and the like: "1er décembre 2026" (a long
  date gets the "1er" Intl leaves out: `grammar.ts → DATE_AFTER`),
  "novembre 2026"; a short date stays as Intl writes it, as French apps show
  it ("1 déc. 2026"). Months and weekdays are lower case. In text: "le 1er
  janvier", centuries in Roman numerals with a small e: "XVe siècle", "IIIe
  siècle av. J.-C.".
- **Punctuation the code adds** after translated text ("Langue : Français" in
  an aria-label, "Couleurs : Japon") goes through `punct(":")` from
  `src/i18n`, which adds French's space; never write `${t(x)}: ` in code.
- **Abbreviations**: "ex." (par exemple: "ex. : fan_de_cartes"), "etc.",
  "min" (minutes), "h" (heures), "km", "km²", "n°" (numéro), "2 $ US",
  "ONU", "UE", "OTAN", "UA", "J.-C.". Spell out "États-Unis" ("É.-U." reads as
  an abbreviation for officials only).
- Language names, demonyms, months and weekdays are lower case in running
  text: "l’allemand", "le français", "les Français" (the people take a
  capital, the adjective doesn't: "le drapeau français"), "décembre",
  "lundi". A language name that starts a label is capitalised
  ("Allemand : alphabet latin").
- Proper names of states keep their capitals ("États-Unis", "Royaume-Uni",
  "Cité du Vatican"); "État" takes a capital when it means a country or a
  state ("les États disparus", "un État des États-Unis"), not "état" (a
  condition).

## Names: translate or keep?

Rule (as in German, Spanish and Portuguese): names that describe what
something is are translated; coined brand names and names of puzzle formats
are kept. Brand names still get an entry (mapping to themselves) so every
decision is visible in the dictionary.

### Kept (brand names)

| English | French |
| --- | --- |
| Globalio | Globalio (no article) |
| Flagle | Flagle |
| WordUp | WordUp |
| Crown & Succession | Crown & Succession |
| GeoPaint | GeoPaint |
| Connections | Connections (the puzzle format's own name) |
| Codex | Codex ("le Codex"; "codex" is a French word too) |
| Mega Codex | Mega Codex |
| Atlas | Atlas |
| Silhouette | Silhouette (also the French word) |

### Translated

| English | French | Note |
| --- | --- | --- |
| Today / Play / Codex / You (tabs) | Aujourd’hui / Jouer / Codex / Profil | "Toi" reads oddly as a tab name |
| Settings | Réglages | short, and what iOS says; "Paramètres" is the other common word: don't mix them |
| Flag of the Day | Drapeau du jour | |
| Daily Expedition | Expédition du jour | |
| Daily Game (the daily quiz) | Jeu du jour | |
| Daily Dig (test site) | Forage du jour | in `fr/dailydig.ts`. dig → creuser (a dig, the day's run: un forage); the drill → la foreuse; its button "Drill" → « Creuser »; fuel (the timer) → carburant; layers: croûte (terre végétale, argile, grès, roche mère), manteau, noyau externe, noyau interne; Inner Core Club → Club du noyau interne; leaderboard → classement; "Daily Dig #{n}" → « Forage du jour n° {n} »; penguins are manchots |
| Quick Play | Partie rapide | |
| The Arcade | La salle d’arcade | |
| The Vault | Le coffre | |
| Daily rituals | Rituels du jour; the shelf "Daily Rituals" → Rituels quotidiens | |
| Flag Studio | Atelier de drapeaux | "l’Atelier de drapeaux" in a sentence; "l’Atelier" once named. Not "Studio": atelier is the French word for a maker's workshop |
| Flag Gacha | Gacha de drapeaux | "gacha" kept as the loanword it is; "le gacha" |
| Flag Sets | Ensembles de drapeaux | one set: un ensemble ("série" is the streak) |
| Flashcards | Cartes mémoire | one card: une carte |
| Historical Flags | Drapeaux historiques | |
| Identity Flags | Drapeaux d’identité | never "identitaires" (in French, a political movement) |
| Province Roulette | Roulette des provinces | |
| Subdivision Stumper | Casse-tête des régions | "subdivision" = région in player-facing text |
| Fun Fact | Anecdote | the card's label "Did you know?" → « Le savais-tu ? » |
| World Cup 2026 | Coupe du monde 2026 | "la Coupe du monde"; team = équipe (sélection in prose); host nation = pays hôte |
| Flag News | Actu des drapeaux | |
| Flag Fusion | Fusion de drapeaux | |
| Silhouette | Silhouette | |
| The Crop | Gros plan | zoom out = dézoomer |
| The Peel | À gratter | a scratch card; scratching = gratter |
| Tile Flipper | Mosaïque | a tile = un carreau |
| Flag Identifier | Identifier un drapeau | |
| Flag Map | Carte des drapeaux | Modes : Fill = « Remplir », Label = « Noms » ; views : Map = « Carte », Globe = « Globe » ; county and town names stay as the Census writes them |
| Explore flags (Explore) | Explorer les drapeaux | refer to it as « Explorer les drapeaux » |
| Build the Flag | Construis le drapeau | |
| GeoPaint | GeoPaint | |
| Sketch the Flag | Dessine le drapeau | |
| Flag Outline | Contours | |
| Frankenflag | Frankendrapeau | the pun works in French |
| Flag Bracket | Tournoi de drapeaux | the bracket: le tableau; a round: un tour (huitièmes, quarts, demi-finales, finale) |
| Tier List Maker | Classement de drapeaux | tiers S–F keep their letters; a tier = un rang |
| Odd One Out | L’Intrus | the odd flag: l’intrus (m., as le drapeau) |
| Lookalikes | Sosies | |
| Flag DNA | ADN des drapeaux | |
| Flag Grid | Grille de drapeaux | a square = une case |
| Symbol Hunt | Chasse aux symboles | |
| Flag Families | Familles de drapeaux | |
| Spot the Error | Trouve l’erreur | a mistake found: trouvée (l’erreur, f.) |
| Flag Forgery | Faux drapeaux | doctored = truqué |
| Connections | Connections | |
| Geography | Géographie | |
| Border Map | Carte des frontières | |
| Border Path | Chemin des frontières | |
| Continent Sort | Tri par continent | |
| Flag ID Challenge | Reconnais le drapeau | |
| Capital Cities | Capitales | |
| Abroad | Noms étrangers | takes French answers: « Alemania → Allemagne » (English still counts; "Allemagne" is French's own name, so its examples are Spanish's) |
| Countries Abroad / Cities Abroad | Pays / Villes (its switch) | |
| Native Names | Noms d’origine | takes French answers: « Suomi → Finlande » |
| Demonyms | Gentilés | keeps the English words: it asks for the English demonym (« en anglais »), so its subtitle "Neapolitan or Nepalese?" stays English |
| Stat Clash | Duel de chiffres | |
| Pride Roulette | Roulette des fiertés | Pride = les fiertés (the marches: la marche des fiertés) |
| US City Flags | Drapeaux de villes américaines | |
| Guess the Language | Devine la langue | "langue", never "langage" |
| Spoken Here | Ici, on parle | as the shop signs say ("Ici, on parle français") |
| Whose Arms? | À qui ces armoiries ? | |
| Real or Bot | Vrai ou bot ? | « Vrai ou bot ? » inside a sentence |
| Two Truths | Deux vérités | |
| Dead or Alive | Mort ou vif | |
| Lineage | Lignée | |
| Flag Timeline | Frise chronologique | |
| Gauntlet | Mort subite | one life: the first mistake ends it. "{region} Gauntlet" → « Mort subite : {region} » |
| Challenge Mode | Mode expert | |
| Capital Match | Paires de capitales | |
| Higher / Lower | Plus ou moins ? | |
| Odd Border Out | Pas voisin | |
| Describe-It | Portrait-robot | |
| Atlas | Atlas | |
| Progress Map | Carte de progression | |
| Subdivision Stats | Stats des régions | |
| Quest log | Journal de quêtes | a quest = une quête |
| Achievements | Succès | one: un succès (invariable), as Xbox and Steam say it; the first one is « Première expédition » (shell) |
| badge | badge | "Badges épinglés"; pin = épingler |
| streak | série; "{n}-day streak" → « {n} jours d’affilée » | |
| pull (gacha) | tirage / tirer | "bonus pulls" → « tirages bonus »; "Pull now" → « Tirer maintenant »; a gift pull: un tirage offert |
| Back up / Restore | Sauvegarder / Restaurer | the thing: la sauvegarde |
| Patch notes | Notes de version | its row's subtitle "What changed lately" → « Quoi de neuf ? » (short: the title beside it already takes two lines at 320px) |
| Supporter | Soutien | « Soutenir Globalio »; a supporter: un soutien |
| username | pseudo | |
| profile card | carte de profil | |
| picture (a profile's) | image | it is a flag or a design, rarely a photo |
| banner | bannière | |
| design (Flag Studio) | création | "Choose from your designs" → « Choisir parmi tes créations » |
| Daily Design Brief / brief | défi de création | "Today's flag brief" → « Défi de création du jour » |
| publish | publier | |
| Add friend (the button) | Ajouter en ami | the shell refers to it by this name |
| Report a translation | Signaler une erreur de traduction | |
| Report a flag mistake | Signaler une erreur de drapeau | |

Shelves on Play: Learn the World → Découvre le monde; One Glance → D’un
coup d’œil; Spot It → L’œil vif; Cartographer → Cartographie; Sharp Recall →
Mémoire vive; Loremaster → Pour les experts; Challenge → Défi; Beta Sandbox →
Bac à sable bêta; Collection → Collection; Daily Rituals → Rituels
quotidiens.

Explorer ranks (profile): Atlas Incarnate → Atlas incarné; Master
Cartographer → Maître cartographe; Seasoned Navigator → Navigateur
chevronné; Wayfinder → Éclaireur; Apprentice Cartographer → Apprenti
cartographe; Armchair Traveler → Voyageur de salon. The default name,
Explorer → Explorateur.

Regions: Europe → Europe; Africa → Afrique; Asia → Asie; Americas →
Amériques; Middle East → Moyen-Orient (short: M.-Orient); Oceania → Océanie;
World → Monde. "the Middle East" as a heading → Moyen-Orient, with no
article; in a sentence "en Europe", "en Afrique", "en Asie", "en Océanie",
"au Moyen-Orient", "dans les Amériques" (write these yourself: regions don't
go through `nameIn()`). Continents as labels: North America → Amérique du
Nord, South America → Amérique du Sud, Central America → Amérique centrale,
Caribbean → Caraïbes.

## Flag terms (vexillology)

| English | French | Note |
| --- | --- | --- |
| flag | drapeau (m.) | "pavillon" for a ship's flag and the signal flags; "bannière" only for a banner |
| canton | canton | the upper corner at the hoist |
| hoist (the side) | côté hampe; in a sentence "près de la hampe" | "guindant" only in vexillological text |
| fly (the side) | côté flottant ("le battant" only in vexillological text) | |
| field | fond ("sur fond rouge"); champ in heraldry | |
| charge | meuble (heraldic); plain: symbole, motif | |
| emblem | emblème; armoiries when they are | |
| coat of arms | armoiries (f. pl.: "les armoiries", "ses armoiries") | « armoiries ou emblème » when it may be either; "blason" for the shield alone |
| national emblem, state emblem | emblème national; armoiries nationales when they are arms | the kind label "State emblem" → Emblème national (India's, China's) |
| badge (a British colony's) | insigne | the arms kind label "Badge" |
| seal / Great Seal | sceau / grand sceau | |
| crest | cimier (heraldic); plain: armoiries | |
| tricolour | tricolore ("un drapeau tricolore"; "le tricolore") | |
| bicolour | bicolore | |
| stripe / band | bande | horizontal or vertical ("trois bandes verticales"); "rayures" only for many thin ones ("les rayures du drapeau américain") |
| horizontal / vertical | horizontale / verticale (with bande) | "bandes horizontales" |
| Nordic cross | croix nordique | the Codex may mention "croix scandinave" once as the other name |
| saltire, diagonal cross | croix de Saint-André | always this, whoever's it is (Écosse, Jamaïque, Alabama); "en sautoir" only in heraldic text; never "croix diagonale" |
| diagonal band | bande diagonale | spell it out: in heraldry "une bande" is diagonal by itself |
| diagonal split | divisé en diagonale | "tranché"/"taillé" only in heraldic text |
| star / crescent | étoile / croissant | "croissant de lune" where the moon must be named |
| disc | disque | |
| triangle at the hoist, hoist triangle | triangle côté hampe | |
| fimbriation | liseré | |
| swallowtail | à queue d’aronde | |
| pennant | fanion | |
| ensign | pavillon | |
| ratio (proportions) | proportions | "2:3" stays (no space: a ratio) |
| Union Jack | Union Jack (m.: "l’Union Jack") | |
| vexillology / vexillologist | vexillologie / vexillologue | |
| subdivision | région (player-facing); subdivision when precise | |
| subdivision flag | drapeau régional | |
| Subdivisions (a tab) | Régions | |
| territory | territoire | |
| micronation | micronation | |
| pride flag | drapeau des fiertés | the rainbow flag: le drapeau arc-en-ciel |
| Southern Cross | Croix du Sud | |

Colours, lower case: rouge, blanc, bleu, vert, jaune, noir, orange, violet,
rose, marron, gris, bleu clair, bordeaux (maroon), or (gold; "doré" as an
adjective), argent (silver). A colour after a noun agrees with it ("bandes
rouges", "étoile blanche", "fond vert"), except a noun used as a colour
(orange, marron, bordeaux, or, argent) and a compound one (bleu clair, vert
foncé), which never change: "des bandes orange", "des étoiles bleu clair".
Where the noun may be masculine or feminine (a part, a placeholder), name
the colour as a noun: "en rouge", "le rouge" ("should have the color red"
→ « devrait être en rouge »). Combinations: "rouge, blanc et bleu"; "the
blue, white and red" → « le bleu, le blanc et le rouge ».

## Game terms

The same English is the same French everywhere; `scripts/i18n.test.mjs`
checks that no two files translate one key differently. Reuse these:

| English | French | Note |
| --- | --- | --- |
| Filters (Mega Codex) | Filtres |  |
| Era (a filter group) | Époque |  |
| Theme (a filter group) | Thème |  |
| Design (a filter group) | Dessin | Its parts: Composition, Symboles, Couleurs |
| Tricolor | Tricolore |  |
| Best (a best score) | record | "Best {n}" → « Record : {n} »; "New best" → « Nouveau record ! »; "Best —" → « Record : – » |
| Best streak | Meilleure série | |
| Best scores | Meilleurs scores | |
| streak | série | "{n}-day streak" → « {n} jours d’affilée »; "{n} days in a row" → the same |
| Score | Score | "points" where points are counted |
| points / pts | points / pts | "{n} pts" with a no-break space |
| Results | Résultats | "See results" → « Voir les résultats »; "See result" → « Voir le résultat » |
| round | manche | Province Roulette's spin: un tour |
| Easy / Medium / Hard / Extreme | Facile / Moyen / Difficile / Extrême | |
| Type it / 4 choices | Écrire / 4 choix | |
| Give up / Skip | Abandonner / Passer | |
| Next → | Suivant → | "Drapeau suivant" where the noun is there |
| Next flag | Drapeau suivant | everywhere |
| Continue | Continuer | |
| Done | Terminé | a status: terminé / fait ("Fait aujourd’hui") |
| Play again / Go again | Rejouer | |
| How to play | Comment jouer | |
| Check (a typed answer) | Valider | everywhere |
| Guess (the button) | Proposer | "Make my guess →" → « Proposer → »; a typed guess of a year: ta proposition |
| guess (the noun; a budget of them) | essai | "{n} guesses left" → « Il te reste {n} essais » |
| wrong guess | essai raté | |
| mistake; strike (three strikes) | erreur | "Three strikes" → « Trois erreurs »; "Strike {n} of {total}." → « Erreur {n} sur {total}. » |
| wrong guesses left | erreurs | « Encore {n} erreurs permises » |
| lives | vies | |
| hint | indice | "Hint used" → « Indice utilisé »; "Hint · half points" → « Indice · moitié des points » |
| clue (Describe-It, Atlas) | indice | French has one word for both |
| reveal | révéler | The Peel's scratching: gratter |
| Correct / Right; Wrong (a verdict) | Bonne réponse / Mauvaise réponse; short: Juste / Faux | "✓ Correct — {name}" → « ✓ Bonne réponse : {name} » |
| "The answer was {name}" | « Réponse : {name} » | |
| Right: / Missed: (a tally) | Trouvés : / Ratés : | |
| Hits (a count of right answers) | Réussites | Province Roulette's stat and Flag Outline's counter |
| Misses, Mistakes | Erreurs | |
| Solved (a verdict) | Résolu | Connections, Flag DNA |
| Every one (all right) | Sans faute ! | |
| Restart? / Start over | Recommencer ? / Recommencer | |
| Reset (colours, a shape) | Réinitialiser | "Reset colors" → « Réinitialiser les couleurs » |
| Revealed (all of it) | Tout est révélé | |
| Start {level} (a difficulty button) | « Commencer : {level} » | |
| Last played (a tag) | Dernière partie | |
| Try again | Réessayer (a button); "Réessaie." in a sentence | |
| left / right (a position) | à gauche / à droite | "Bottom right" → « En bas à droite » |
| mystery flag | drapeau mystère | |
| "Names of" (a heading) | On cherche | |
| solution line | Réponse | « Réponse : {country} » |
| "Flag of {country}" | « Drapeau : {country} » | the name stands alone (see below) |
| People (a demonym's label) | Habitants | |
| Complete (a set, a stage) | Terminé / Complet | |
| Coming soon | Bientôt | |
| Survival mode | Mode survie | |
| deck | paquet | "Codex deck" → « paquet du Codex » |
| card (a deck's, the Gacha's, a swipe's, a profile or result card) | carte | a flashcard: carte mémoire |
| Fun Facts | Anecdotes | "Did you know?" → « Le savais-tu ? » |
| host nation | pays hôte | |
| spare (a Gacha duplicate) | double | as with stickers ("les doubles") |
| rarity: Common / Rare / Legendary | Commun / Rare / Légendaire | agrees with drapeau (m.) |
| collection, album | collection, album | |
| doctored | truqué | |
| spotted (a forgery, a lie) | démasqué | a mistake found in Spot the Error: trouvée |
| pie (chart) | camembert | |
| Codex: Flag Proposals; a proposal | Projets de drapeau ; projet | a numbered one: « Projet 4 » |
| Codex: Greek Life; fraternity; sorority | Fraternités et sororités ; fraternité ; sororité | names and Greek letters stay as they are |
| Codex: Predecessor & Related States | États prédécesseurs | also the galleries' "Predecessor & former states" → États prédécesseurs et anciens États |
| Codex: Territories & Dependencies | Territoires dépendants | |
| Codex: Constituent Nations | Nations constitutives | |
| Codex entry | fiche (du Codex) | |
| Connections' tile colours: ocher, sage, slate, plum | ocre, sauge, ardoise, prune | |
| tile (Tile Flipper, Connections) / square (Flag Grid) / piece (Frankenflag) | carreau / case / morceau | |
| quarter (of a flag) | quart | |
| tier (Tier List) | rang | |
| My champion (Flag Bracket) | Mon champion; "Your champion" → « Ton champion » | the flag is masculine |
| Level | Niveau | |
| Share result | Partager | one line on a result card at 320px; "Copied to clipboard" → « Texte copié » |
| Matches (Flag Identifier's last tab) | Liste | "Résultats" doesn't fit beside the other tabs |
| "Daily · {date}" (Flag Grid) | « {date} » | the day alone, so it fits at 320px |
| vs | contre | « Toi contre {name} »; a match: « France – Brésil » |
| Diamond / Crescent / Ring (star patterns, shapes) | Losange / Croissant / Cercle | "Ring of {n} stars" → « Cercle de {n} étoiles » |
| sign in / sign out | se connecter / se déconnecter | "Signing in…" → « Connexion… »; "Signed in" → « Connecté » |
| account | compte | |
| email | e-mail | "adresse e-mail" where it must be spelled out |
| friend request | demande d’ami | add a friend: ajouter en ami |
| favourites | favoris | |
| loading | Chargement… | |
| tap / click | toucher / cliquer (sur) | « Touche l’étoile », « Clique sur son étoile » |
| swipe | glisser / faire défiler | |
| download / downloads | télécharger / téléchargements | |
| clipboard | presse-papiers | |
| screenshot | capture d’écran | |

### Flag Studio

| English | French |
| --- | --- |
| Templates / Symbols / Emblems / Edit / Layers / Export / My flags | Modèles / Symboles / Emblèmes / Modifier / Calques / Exporter / Mes drapeaux |
| Random / Shuffle / Ideas / Reroll / Mirror | Hasard / Mélanger / Idées / Relancer / Miroir (the three toolbar buttons must fit one row at 320px; "Roll again" → « Relancer ») |
| layout (a blank one) / piece (of a flag) | disposition / pièce |
| New {country} (a design's name) | « Projet {country} » ("Nouveau/Nouvelle" would have to agree with each country, and the name must start with fixed words: designCheck.ts reads them) |
| like / post (Explore) | j’aime / une publication; "Reported" (the owner's tab) → Signalés |
| Sticker (an export) | Autocollant |
| Wave it / Wave your flag | Au vent / Fais flotter ton drapeau |
| Design check | Analyse de la création |
| Undo / Redo | Annuler / Rétablir |
| Lock / Unlock / Show / Hide | Verrouiller / Déverrouiller / Afficher / Masquer |
| design / layer / template | création / calque / modèle |
| Layouts: Plain field, Bicolour, Horizontal / Vertical tricolour | Uni, Bicolore, Tricolore horizontal / vertical |
| Saltire, Canton, Hoist triangle, Quartered, Disc, Bordered | Croix de Saint-André, Canton, Triangle côté hampe, Écartelé, Disque, Bordé |
| Nordic cross, Diagonal split | Croix nordique, Divisé en diagonale |
| make it yours | « à ta façon » |
| uploaded picture | ton image |

### Settled by the translators

Use these as they are; the parts already do.

| Part | Terms |
| --- | --- |
| A | tour (a round), Réussites, Épreuve réussie, Astuce, paquet, Me tester; Länder / comitats / voïvodies / départements / sujets fédéraux |
| B, C | étape, chemin, double, MENSONGE / VRAI, autochtone, Langue isolée, Turcique, Langues mongoles, Langue créole; right / left → à droite / à gauche; Connected → Reliés; Gave up → Abandon |
| D | Hasard (Random), Plusieurs, Égaliser, 5 min / 3 h / 2 j, écu, liseré, j’aime, signalement, Remixer, Semaine / Général / Récents / Signalés, Rangées, Cercle, Recommencer |
| E | Effacer, « Indice · ½ points », Historique, « {n} à lire », Subdivisions, « Depuis {year} », Reliés |

Kept as translated, open to a native reader's call: Azéri, Bosnien,
« années {decade} », bispirituel, grisexuel, drapeau bear, Haut-Ghana
oriental / occidental, Ukraine's oblasts by their bare names. In content:
enclavé, date au plus tard / au plus tôt, chamois, talibans, chahada.
Cities Abroad answers Juba, as the capitals do, never Wikidata's Djouba
(`utils/citiesAbroad.ts → NOT_OURS`).

### Poster Maker (test site only)

Its strings are in `fr/posters.ts`. The message for a flag we don't print is Sean's own: keep its tone (plain, no hedging) and its apology.

| English | French |
| --- | --- |
| Poster Maker (the tool) | Créateur d’affiches |
| poster | affiche (f.) |
| tile (a flag's box on the poster) | case |
| True proportions / All 3:2 | Proportions réelles / Tous en 3:2 |
| Cropped / Whole flag | Recadré / Drapeau entier |
| Portrait / Landscape | Portrait / Paysage |
| in (inches) / MB | po / Mo |
| Image credits | Crédits des images |
| We don't print this flag … | On n’imprime pas ce drapeau … (on, tu) |

## Sentences with a country in them

Like Portuguese, French gives most country names an article, and it's part
of the sentence: "la France", "le Japon", "l’Allemagne", "les États-Unis",
"les Pays-Bas", "le Royaume-Uni", "les Philippines". Island states and a few
others take none: Cuba, Chypre, Malte, Monaco, Madagascar, Maurice,
Singapour, Bahreïn, Oman, Israël, Haïti, Taïwan, Djibouti, Nauru, Saint-Marin,
Sainte-Lucie, Antigua-et-Barbuda, Trinité-et-Tobago and the others marked ""
in `countryCase.ts → FR`, which lists every country with its article, its
gender and its in/to form (articles and genders from the list of France's
Commission nationale de toponymie, CNT, 2025; checked by the test).

`t()` applies French's rules once the placeholders are in (`grammar.ts →
contractFrench`):

| You write | With "le Japon" | "la France" | "l’Iran" | "les États-Unis" | "Cuba" | "Israël" |
| --- | --- | --- | --- | --- | --- | --- |
| de {country} | du Japon | de la France | de l’Iran | des États-Unis | de Cuba | d’Israël |
| à {country} | au Japon | à la France | à l’Iran | aux États-Unis | à Cuba | à Israël |
| en {country} (in or to it) | au Japon | en France | en Iran | aux États-Unis | à Cuba | en Israël |
| que {country} | que le Japon | que la France | que l’Iran | que les États-Unis | que Cuba | qu’Israël |

- **"en {country}" is the place**: in it, to it ("Ça se passe en {country}",
  "Le drapeau a changé en {country}"). `t()` writes en, au, aux, à or à la
  as each country needs (à Cuba, à Malte, à la Barbade, à la Grenade, à la
  Dominique; en Haïti, en Israël). Never write "au {country}" or "à
  {country}" for a place.
- **"à {country}" is the dative**: belonging to, given to ("appartient à
  {country}" → "appartient au Japon", "à la France").
- **"de {country}"** always keeps the article: "le drapeau de la France",
  "la capitale de l’Italie", as French Wikipedia titles them. There is no
  article-less "de France" form, so avoid sentences where only "de France"
  sounds right ("venir de France", "l’équipe de France"): rephrase.
- `de` and `que` elide before a vowel or Haïti's mute h ("d’Oman",
  "qu’Israël", "d’Alice" for a player named Alice); not before a lone letter
  ("de A à Z"), a Y or an "Ou" said as w ("de Yaoundé", "de Ouagadougou"),
  nor an aspirated h ("de la Hongrie", "du Honduras" come with their
  article anyway). Elision after "lorsque", "puisque", "jusque" isn't
  handled: don't put a country after them.
- A city's own article contracts too: "de {capital}" with Le Caire → "du
  Caire", "à {capital}" with Le Cap → "au Cap". "La Havane" and "La Valette"
  keep theirs ("de La Havane").

Two ways to write a sentence with a country in it:

- **Let the name stand alone** (the default, as in German, Spanish and
  Portuguese): « Drapeau : {country} », « Réponse : {country} »,
  « {country} : le drapeau a… ». A placeholder filled by `nameOf()` gets the
  bare name ("Japon", "France"), so never write "de {country}", "du
  {country}" or "en {country}" for those: "le drapeau de Japon" and "en
  Japon" are both wrong, and no wording is right for every country.
- **Where the code uses `nameIn()` / `caseOf()`** (`countryCase.ts`; the
  German comment beside the key names a case, e.g. `// dative`), the
  placeholder gets the name with its article ("le Japon", "Cuba"). Write the
  preposition alone, as in the table above, and let `t()` do the rest:
  « Frontalier avec {country}… », « Plus grand que {country} », « Pas de
  frontière entre {a} et {b} », « le graphique de {twin} ». Never "du
  {country}", "des {country}" or "au {country}" yourself. Where the code
  passes `start` (the German comment says "sentence start"), begin the
  sentence with that placeholder: its article is capitalised ("La France
  et l’Espagne…").
- **Never make one country the subject of a verb or an adjective on its
  own.** Plural names change the verb (les États-Unis sont, les Philippines
  ont), and the gender changes the adjective (la France est petite, le
  Japon est petit, Cuba?). « {a} et {b} sont voisins » is fine (a masculine
  plural covers any pair); « {a} est frontalier de {b} » and « {country} est
  petit » are not; « Ce pays est petit » is.
- The same goes for names written into your text (facts, tips, overviews):
  give each its article and form as `countryCase.ts → FR` has it ("le
  drapeau du Tchad", "comme celui de Monaco", "au Honduras", "aux Fidji").
- US states, Canadian provinces and other regions take articles too ("le
  Texas", "la Californie", "l’Ohio", "le Québec") and don't go through
  `nameIn()`: they stand alone (« {state} : drapeau de l’État »).

## Plurals

Give plural keys `one` and `other`: `{ one: "{n} drapeau", other: "{n}
drapeaux" }`. In French `one` covers 0 and 1 (and 1,5): "0 drapeau", "1
drapeau", "2 drapeaux", as `Intl` reads it and French writes it. `Intl` also
has `many` for round millions ("1 000 000 de drapeaux"); a `many` form is
optional (it falls back to `other`). A `one` form may leave out `{n}`
("Dernier jour"). "{count}" keys (no `{n}`) always take the `other` form.
Invariable nouns stay the same ("1 succès", "12 succès", "3 quiz").

## The shared result

What a player shares (utils/resultShare.ts) is French too: « 🌍 Globalio ·
Jeu du jour · 1 déc. 2026 », « 7/10 · 1 240 pts » (the number as the
player's region writes it) and the game's details. The link stays as it is.
The verdict lines (« Sans faute ! Un vrai vexillologue 🏆 ») follow the
typography rules like any other string.

## Country names

From the browser's `Intl.DisplayNames("fr")`, with overrides in
`fr/places.ts` (each with its reason). The rule: the name of the CNT's list
("Pays, territoires et villes du monde", 2025), which the Quai d'Orsay and
the French-language press use, where it reads naturally everywhere French is
spoken; the official, older and other countries' forms are still accepted
when typed. Typed answers ignore case, accents, ç, œ, hyphens and
apostrophes (États-Unis = Etats Unis, Côte d’Ivoire = Cote d'Ivoire); the
English name always counts.

| Code | Shown | Why not the browser's |
| --- | --- | --- |
| CD | RD Congo | browser: "Congo-Kinshasa"; "la RD Congo" as the press and football write it (République démocratique du Congo, RDC accepted) |
| CG | République du Congo | browser: "Congo-Brazzaville"; the long form keeps it apart from its neighbour (the CNT's short "le Congo" accepted) |
| CF | Centrafrique | browser: "République centrafricaine": the CNT's short form, shorter and as common |
| CI | Côte d’Ivoire | pinned with the typographic apostrophe |
| MM | Birmanie | browser: "Myanmar (Birmanie)", too long; Myanmar accepted |
| PS | Palestine | browser: "Territoires palestiniens" |
| VA | Vatican | browser: "État de la Cité du Vatican" (Cité du Vatican, Saint-Siège accepted) |
| VN | Vietnam | browser: "Viêt Nam"; the CNT gives both, players write Vietnam |
| VC | Saint-Vincent-et-les-Grenadines | browser leaves out a hyphen |
| XK | Kosovo | not ISO: some browsers have none |
| CZ, MK, SZ, BY, TR, TL, KG | Tchéquie, Macédoine du Nord, Eswatini, Biélorussie, Turquie, Timor oriental, Kirghizstan | pinned: older browsers show other names (République tchèque, Macédoine, Swaziland, Kirghizistan; accepted when typed) |

Kept from the browser: Royaume-Uni (Angleterre, Grande-Bretagne accepted),
États-Unis (USA, Amérique accepted), Pays-Bas (Hollande accepted), Émirats
arabes unis (EAU accepted), Allemagne, Cap-Vert, Sao Tomé-et-Principe,
Saint-Christophe-et-Niévès (Saint-Kitts-et-Nevis accepted), Salvador (El
Salvador accepted), Palaos, Fidji, Bahreïn, Koweït, Liberia, Nigeria,
Guatemala, Venezuela (the CNT also gives Libéria, Nigéria, Guatémala,
Vénézuéla; we keep the forms players and the press use).

Places: Angleterre, Écosse, Pays de Galles, Irlande du Nord; Îles Malouines
(the French name), Groenland, Îles Féroé, Porto Rico, Polynésie française,
Nouvelle-Calédonie, La Réunion, Guyane, Saint-Pierre-et-Miquelon, Guernesey,
Île de Man, Bermudes, Macao and the others in `fr/places.ts`.

Capitals with a French name (the CNT's): Londres, Pékin, Moscou, Vienne,
Bruxelles, Copenhague, Athènes, Varsovie, Lisbonne, Bucarest, Berne,
Nicosie, La Valette, Andorre-la-Vieille, Alger, Le Caire, Addis-Abeba,
Mogadiscio, Kaboul, Erevan, Bakou, Dacca, Thimphou, Tbilissi, Bichkek,
Oulan-Bator, Katmandou, Manille, Séoul, Douchanbé, Achgabat, Tachkent,
Hanoï, Téhéran, Bagdad, Jérusalem, Beyrouth, Mascate, Riyad, Damas, Abou
Dhabi, Koweït, La Havane, Saint-Domingue, Mexico (the city), Guatemala,
Panama, Port-d’Espagne, Washington, Tarawa-Sud, Port-Vila; accents and ’
where the English list leaves them out (Yaoundé, Lomé, N’Djamena, Sao Tomé,
San José, Saint John’s, Nuku’alofa). Kiev, as the CNT still writes it (see
Open questions). Where the CNT keeps an old French form the press no longer
uses (Tananarive, Assomption, Djouba, Saint-Georges), the city's own name
stands: Antananarivo, Asunción, Juba, Saint George’s. Berlin, Tokyo, New
Delhi, Madrid, Rome, Prague… are the same in French and need no entry.

Subdivisions and cities: a state, province or city with a standard French
name gets it (Bavière, Rhénanie-du-Nord-Westphalie, Basse-Saxe, Catalogne,
Andalousie, Toscane, Lombardie, Californie, Floride, Géorgie, Caroline du
Nord, Colombie-Britannique, Nouvelle-Écosse, Terre-Neuve, Québec; Munich,
Cologne, Aix-la-Chapelle, Gênes, Florence, Venise, Naples, Turin, Milan,
Séville, Saragosse, Anvers, Bruges, Gand, Genève, Bâle, Zurich,
La Nouvelle-Orléans, Le Cap, Johannesbourg…); others stay as written locally.
They reach the screen through `regionName()` and `cityName()`
(`places.ts`), and the test lets French add a key German doesn't have when
it is such a name from the data (German writes Berlin, New York as English
does). A name the same as the English needs no entry. Patterns:

- Russia's oblasts and krais: « Oblast de Moscou », « Kraï de Krasnodar »
  (l’oblast, le kraï); the republics by their French names (Daghestan,
  Tatarstan, Tchétchénie). Ukraine's regions: « Oblast de Kharkiv »; the one
  that shares its centre's name is « Oblast de Kiev ».
- Directions in a region's name: "North X" → "X du Nord", "South X" → "X du
  Sud" (Caroline du Nord, Kivu du Sud, Sumatra du Nord), "West X" → "X
  occidental(e)" or the hyphenated official name (Java occidental,
  Bengale-Occidental), "East X" → "X oriental(e)" (Kazakhstan-Oriental),
  "Central X" → "X central(e)"; England's regions as « Nord-Est de
  l’Angleterre », « Midlands de l’Est ». On their own: Nord, Sud, Est,
  Ouest, Nord-Est, Nord-Ouest, Sud-Est, Sud-Ouest, Centre.
- -stan names keep -stan (Kurdistan, Baloutchistan, Nouristan,
  Karakalpakstan).
- A region and a city of one English name: "Valencia (region)" →
  « Communauté valencienne » while the city is Valence; "Hue (city)" →
  « Huê » (not Flag Studio's colour, Teinte).
- A subdivision named like a capital takes the capital's name (Berlin,
  Riyad, Bangkok) from `places.ts`, with no key of its own.
- Abroad's cities answer in French names (Venise, Cologne, Londres, Pékin)
  from Wikidata's French labels and the dictionary; rounds that show a
  French name, or one a letter off it, never come up. If Wikidata gives a
  French label French players don't use, add it to
  `utils/citiesAbroad.ts → NOT_OURS.fr`.
- Language names start a label, so they're capitalised there (Allemand,
  Mandarin, Hindi, Swahili, Tagalog, Haoussa, Yoruba, Quechua); in running
  text they're lower case (« le mandarin »). Families agree with "langue"
  (f.): « Romane · Indo-européenne ».

## Content decisions

Record here every call on a fact's wording, a name or a sensitive term, as
`glossary-pt.md` does. Already decided:

- The Nobel Prizes are awarded in Stockholm, the Peace Prize in Oslo; of
  Giza's pyramids, the Great Pyramid is the surviving wonder; Guinea-Bissau
  declared independence in 1973, recognised by Portugal in 1974; Bolivia has
  the largest lithium resources (not reserves). The English says the same.
- Challenge Mode's units lines say what a country really has: « 26 États +
  District fédéral » (Brazil), « 31 États + Mexico » (Mexico), « 31
  provinces + District national » (the Dominican Republic), « 23 provinces +
  Ville autonome de Buenos Aires » (Argentina), « 24 provinces » (Ecuador).
- Spot the Error names the right colour as a noun, so it fits every part:
  « La bande du haut devrait être en rouge, pas en vert. »
- Pride flags as French-speaking LGBTQ+ groups name them (drapeau
  bisexuel, drapeau transgenre, drapeau lesbien…); check each with the
  community's own French name.
- The Roma in a census note: « Roms ».

## For the seven translators

- Your part must end with **exactly the keys of its German counterpart**
  (the test lists what's missing or extra) and the same `screens`. Copy the
  German file's keys in their order and comments, then translate from the
  English, using the German, Spanish and Portuguese only to see how a tricky
  line was solved (Portuguese is the closest: it has articles and
  contractions as French does).
- Never touch `fr.ts` (the shell): a key there is already translated, and a
  part may not repeat it. If your part needs a shell key, it's already
  shared.
- A key in two parts must read the same in both: check the other parts'
  files before translating a shared one ("Next →", "See results", "Best
  {n}", "Easy").
- Keep every placeholder (`{n}`, `{country}`) and every plural form's set.
- **Typography is tested**: every `:` and `%` has U+00A0 before it, every
  `;` `!` `?` has U+202F, « » have U+00A0 inside, every apostrophe is ’.
  Run `npm test` before you hand over; the test "French typography" names
  each string that misses one.
- For every `{country}`, `{a}`, `{b}`, `{target}`: look at the call. Filled
  by `nameOf()` → it stands alone. Filled by `nameIn()`/`caseOf()` → write
  "de/à/en/que {country}" and let `t()` contract it (see above).
- Facts must stay true: numbers, dates and names as in the English; French
  country and capital names from `fr/places.ts`, their articles from
  `countryCase.ts → FR`.
- Check your screens at 320px with `?lang=fr` (the test site, or
  `npx vite` locally): French is about a quarter longer than English.
- Translate the meaning and the tone, not the words: a game's line should
  read as if it were written in French.

## Open questions

- **Kiev or Kyiv.** The CNT (2025) still writes Kiev; since 2022 much of the
  French press (Le Monde, AFP) writes Kyiv. We show Kiev and accept Kyiv
  when typed. Decide before launch whether to follow the press.
- **Kiribati, Tuvalu, Samoa.** The CNT makes them plural ("les Kiribati",
  "aux Tuvalu", "les Samoa"); the UN writes "Kiribati", "Tuvalu" (no
  article) and "le Samoa". We follow the CNT.
- **Trinité-et-Tobago.** The CNT gives "la"; usage (Larousse, the press) has
  none: "à Trinité-et-Tobago". We follow usage.
- **Biélorussie or Bélarus, Birmanie or Myanmar, Eswatini or Swaziland.**
  The CNT says Biélorussie, Birmanie and still Swaziland; the UN says
  Bélarus, Myanmar and Eswatini. We show Biélorussie, Birmanie and Eswatini
  and accept the others.
- **e-mail or courriel.** We say e-mail (France, Belgium, Switzerland,
  Africa); Quebec's players read it, though they'd write courriel. Revisit
  if Quebec players ask.
- **Réglages or Paramètres.** We chose Réglages (short, as iOS has it);
  Android and Windows say Paramètres. Don't mix them.
- **Age for an account.** The French says "au moins 13 ans", as the English
  does. France sets the age of digital consent at 15 (loi Informatique et
  libertés, art. 45), Belgium at 13, Quebec at 14: check whether the
  sign-in rule should differ for players there.
