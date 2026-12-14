# Spanish glossary (Globalio en español)

Every game name, recurring term and style decision for Spanish. The seven
translators of the parts (`es/games-a.ts` … `games-e.ts`, `es/facts.ts`,
`es/content.ts`) follow it exactly; add to it whenever you name something new
and tell the others. The strings themselves live in `es.ts` and `es/*.ts`.
German's decisions are in `glossary-de.md`: every term decided there has its
Spanish here.

## Style

- **Neutral Latin American Spanish that also reads naturally in Spain.** Write
  what a player in Mexico City, Bogotá, Buenos Aires or Madrid reads without
  noticing where it came from.
- **tú** for the player, always: casual and friendly, as in a game.
  Imperatives in the tú form: "Toca", "Elige", "Adivina", "Desliza",
  "Escribe". Never "usted".
- **ustedes** for more than one person ("Cuando acepte, podrán ver…"). Never
  **vosotros** (podéis, tenéis, vuestro) and never **voseo** (vos tenés, tocá).
- **Avoid regionalisms.** No "coger" (use "tomar", "elegir", "agarrar" only
  if nothing else fits), "ordenador" or "computadora" (say "dispositivo";
  "computadora" only where a computer must be named, as in "hechas por
  computadora"), "móvil" or "celular" (say "teléfono" or "dispositivo"),
  "vale", "guay", "chévere", "padre", "bacán", "pitazo"/"pitido" (say "el
  primer partido"), "pulsar" or "presionar" (say "tocar"; "hacer clic" for a
  mouse). Prefer **agregar** over "añadir", **recargar** over "refrescar",
  **descargar**, **compartir**, **guardar**.
- Short and natural over literal. Spanish runs about 20–30% longer than
  English; buttons, tabs and tile subtitles have little room. Prefer the short
  natural phrase ("Jugar", "Siguiente", "Listo", "Jugar otra vez") and check
  at 320px.
- Sentence case everywhere, as RAE writes it: only the first word and proper
  names take a capital ("Banderas históricas", "Mapa de fronteras"). Never
  English-style Title Case.
- Gender: the generic masculine for people ("jugador", "amigo",
  "explorador"), no "@", "x" or "e" endings. Where a neutral word is just as
  short, use it ("Te damos la bienvenida", "Quiere tu amistad", "Abrecaminos").
  A flag is feminine: "la bandera", so "rara", "falsificada", "tu campeona",
  "la impostora".

## Typography (RAE)

- **¿…? and ¡…!**, always opened: "¿Más rojo o más azul?", "¡Perfecto!". A
  question split over two lines of the UI opens on the first.
- **Quotes: “…”** (curly double quotes), with ‘…’ inside them. Not «…»: the
  English source already uses “…”, and they're what Latin American readers
  see on screen. Never straight "…" in shown text.
- **Ellipsis with no space**: "Cargando…", "Busca un juego…".
- **Percent and points with a non-breaking space**, as RAE spaces symbols:
  "39 %" (`"{pct}\u00a0%"`), "1240 pts" (`"{n}\u00a0pts"`), so a line never
  breaks between the number and its unit.
- **Numbers come from `num()`**, never typed into a translation: es-MX and
  es-419 write "5,000", es-ES "5000" and "50.000". A number fixed in the text
  ("más de 5000 banderas") is written without a separator below 10 000, which
  is right in every region, and with a non-breaking space from 10 000 up, as
  the RAE groups them ("más de 17\u00a000 islas", "385\u00a0000"). Decimals in
  words where they can be ("un millón y medio").
- **Dates come from `localDate()`** and the like: "1 de diciembre de 2026",
  "1 dic 2026". Months and weekdays are lower case.
- Abbreviations: "p. ej.", "EE. UU.", "D. C.", "min" (minutes), "US$". In
  shown text "EE. UU." takes a non-breaking space ("EE.\u00a0UU."), so a
  title never ends a line on "EE.".
- A colon before a list or an explanation, a dash only for a real aside: the
  English "—" usually becomes a colon or a comma in Spanish ("Listo por hoy:
  vuelve mañana").
- Language names and demonyms are lower case: "alemán", "español", "los
  franceses". Month and weekday names too.

## Names: translate or keep?

Rule (as in German): names that describe what something is are translated;
coined brand names and names of puzzle formats are kept. Brand names still get
an entry (mapping to themselves) so every decision is visible in the
dictionary.

### Kept (brand names)

| English | Spanish |
| --- | --- |
| Globalio | Globalio |
| Flagle | Flagle |
| WordUp | WordUp |
| Crown & Succession | Crown & Succession |
| GeoPaint | GeoPaint |
| Connections | Connections (the puzzle format's own name) |
| Codex | Codex ("el Codex"; "códice" would read as a manuscript) |
| Mega Codex | Mega Codex |
| Atlas | Atlas |
| Silhouette | Silhouette |

### Translated

| English | Spanish | Note |
| --- | --- | --- |
| Today / Play / Codex / You (tabs) | Hoy / Jugar / Codex / Perfil | "Tú" reads oddly as a tab name |
| Settings | Ajustes | |
| Flag of the Day | Bandera del día | |
| Daily Expedition | Expedición diaria | |
| Daily Dig | Excavación diaria | dig = cavar (the noun: excavación), fuel = combustible, Drill (the button) = Perforar, leaderboard = ranking, Inner Core Club = Club del Núcleo Interno (a club's name, so capitalised); layers: tierra vegetal, arcilla, arenisca, roca madre, manto, núcleo externo / interno |
| Daily Game (the daily quiz) | Juego diario | |
| Quick Play | Partida rápida | |
| The Arcade | La sala de juegos | |
| The Vault | La bóveda | |
| Daily rituals | Rituales diarios | |
| Flag Studio | Estudio de banderas | "el Estudio de banderas" in a sentence |
| Flag Gacha | Gacha de banderas | "gacha" kept as the loanword it is |
| Flag Sets | Sets de banderas | |
| Flashcards | Tarjetas de estudio | "tarjeta" for one card |
| Historical Flags | Banderas históricas | |
| Identity Flags | Banderas de identidad | |
| Province Roulette | Ruleta de provincias | |
| Subdivision Stumper | Acertijo de regiones | "subdivision" = región in player-facing text |
| Fun Fact | Dato curioso | the card's label "Did you know?" → “¿Sabías que…?” |
| World Cup 2026 | Mundial 2026 | team = selección |
| Flag News | Noticias de banderas | |
| Flag Fusion | Fusión de banderas | |
| The Crop | El recorte | |
| The Peel | Raspa la bandera | a scratch card; scratching = raspar |
| Tile Flipper | Mosaico | a tile = ficha |
| Flag Identifier | Identificador de banderas | |
| Flag Map | Mapa de banderas | Modes: Fill = “Rellenar”, Label = “Nombres”; views: Map = “Mapa”, Globe = “Globo”; county and town names stay as the Census writes them |
| Explore flags (Explore) | Explorar banderas | refer to it as “Explorar banderas” |
| Build the Flag | Arma la bandera | |
| Sketch the Flag | Dibuja la bandera | |
| Flag Outline | Contornos | |
| Frankenflag | Frankenbandera | the pun works in Spanish |
| Flag Bracket | Torneo de banderas | |
| Tier List Maker | Clasificación | tiers S–F keep their letters |
| Odd One Out | ¿Cuál sobra? | |
| Lookalikes | Parecidas | |
| Flag DNA | ADN de banderas | |
| Flag Grid | Cuadrícula de banderas | a square = casilla |
| Symbol Hunt | Caza de símbolos | |
| Flag Families | Familias de banderas | |
| Spot the Error | Encuentra el error | |
| Flag Forgery | Falsificaciones | |
| Geography | Geografía | |
| Border Map | Mapa de fronteras | |
| Border Path | Ruta fronteriza | |
| Continent Sort | Clasifica por continente | |
| Flag ID Challenge | Reconoce la bandera | |
| Capital Cities | Capitales | |
| Abroad | Nombres extranjeros | takes Spanish answers: “Allemagne → Alemania” (English still counts) |
| Countries Abroad / Cities Abroad | Países / Ciudades (its switch) | |
| Native Names | Nombres originales | takes Spanish answers: “Suomi → Finlandia” |
| Demonyms | Gentilicios | keeps the English words: it asks for the English demonym (“en inglés”), so its subtitle “Neapolitan or Nepalese?” stays English |
| Stat Clash | Duelo de cifras | |
| Pride Roulette | Ruleta del Orgullo | Pride = Orgullo (capitalised, as the event) |
| US City Flags | Banderas de ciudades de EE. UU. | |
| Guess the Language | Adivina el idioma | |
| Spoken Here | Se habla aquí | |
| Whose Arms? | ¿De quién es el escudo? | |
| Real or Bot | ¿Real o bot? | |
| Two Truths | Dos verdades | |
| Dead or Alive | Vivo o muerto | |
| Lineage | Linaje | |
| Flag Timeline | Línea de tiempo | |
| Gauntlet | Prueba de fuego | |
| Challenge Mode | Modo experto | |
| Capital Match | Parejas de capitales | |
| Higher / Lower | ¿Más o menos? | |
| Odd Border Out | No es vecino | |
| Describe-It | Ficha | |
| Atlas | Atlas | |
| Progress Map | Mapa de progreso | |
| Subdivision Stats | Estadísticas de regiones | |
| Quest log | Diario de misiones | a quest = misión |
| Achievements | Logros | |
| badge | insignia | |
| streak | racha; "{n}-day streak" → “{n} días seguidos” | |
| pull (gacha) | tirada / tirar | "bonus pulls" → “tiradas extra” |
| Back up / Restore | Guardar copia / Restaurar | the thing: copia de seguridad |
| Patch notes | Notas de la versión | |
| Supporter | Colaborador | |
| username | nombre de usuario | |
| profile card | tarjeta de perfil | |
| design (Flag Studio) | diseño | |
| Daily Design Brief / brief | reto de diseño | "Today's flag brief" → “Reto de diseño de hoy” |
| publish | publicar | |
| Report a translation | Avisar de un error de traducción | |
| Report a flag mistake | Avisar de un error en una bandera | |

Shelves on Play: Learn the World → Aprende el mundo; One Glance → De un
vistazo; Spot It → Ojo avizor; Cartographer → Cartografía; Sharp Recall →
Memoria rápida; Loremaster → Para expertos; Challenge → Desafío; Beta Sandbox
→ Zona beta; Collection → Colección; Daily Rituals → Rituales diarios.

Explorer ranks (profile): Atlas Incarnate → Atlas viviente; Master
Cartographer → Maestro cartógrafo; Seasoned Navigator → Navegante experto;
Wayfinder → Abrecaminos; Apprentice Cartographer → Aprendiz de cartógrafo;
Armchair Traveler → Trotamundos de sillón. The default name, Explorer →
Explorador.

Regions: Europe → Europa; Africa → África; Asia → Asia; Americas → América;
Middle East → Oriente Medio (short: O. Medio); Oceania → Oceanía; World →
Mundo. "the Middle East" as a heading → Oriente Medio, with no article.
Continents as labels (the subdivision games, Abroad): North America → América
del Norte, South America → América del Sur, Caribbean → Caribe; a fact's prose
may keep "Sudamérica".

## Flag terms (vexillology)

| English | Spanish | Note |
| --- | --- | --- |
| flag | bandera | "pabellón" only for a ship's flag |
| canton | cantón | the upper corner at the hoist |
| hoist (the side) | el lado del asta; in a sentence "junto al asta" | |
| fly (the side) | el extremo libre ("el batiente" only in heraldic text) | |
| field | campo; "paño" for the whole cloth | |
| charge | figura (heraldic); plain: motivo, símbolo | |
| emblem | emblema; escudo when it is one | |
| coat of arms | escudo (de armas) | “escudo o emblema” when it may be either |
| national emblem, state emblem | escudo nacional; emblema nacional when it is an emblem, not a shield | the Codex's and Whose Arms?'s kind label "State emblem" → Emblema nacional (India's, China's) |
| badge (a British colony's) | insignia | the arms kind label "Badge" |
| seal / Great Seal | sello / Gran Sello | |
| crest | cimera (heraldic); plain: escudo | |
| tricolour | tricolor ("una bandera tricolor"; "la tricolor") | |
| bicolour | bicolor | |
| stripe / band | franja | never "banda" for a stripe: in heraldry a banda is diagonal |
| horizontal / vertical | horizontal / vertical | "franjas horizontales" |
| Nordic cross | cruz nórdica | |
| saltire, diagonal cross | aspa | “en aspa” as an adjective; never "cruz diagonal". "cruz de San Andrés" only when it's that saint's (Scotland) |
| diagonal band | banda (diagonal) | |
| diagonal split | dividida en diagonal | |
| star / crescent | estrella / media luna | |
| disc | disco | |
| triangle at the hoist, hoist triangle | triángulo junto al asta | |
| fimbriation | borde (fimbriación) | |
| swallowtail | cola de golondrina | |
| pennant | banderín | |
| ensign | bandera, pabellón | |
| ratio (proportions) | proporción | "2:3" stays |
| Union Jack | Union Jack | feminine, as la bandera: “la Union Jack” |
| vexillology / vexillologist | vexilología / vexilólogo | |
| subdivision | región (player-facing); subdivisión when precise | |
| subdivision flag | bandera regional | |
| Subdivisions (a tab) | Regiones | |
| territory | territorio | |
| micronation | micronación | |
| pride flag | bandera del Orgullo | |

Colours as nouns, lower case: rojo, blanco, azul, verde, amarillo, negro,
naranja, morado, rosa, marrón, gris, celeste (light blue), granate (maroon).
A sentence names one as a noun ("el rojo", "de color rojo", "en rojo"), never
as an adjective left without its noun, which would have to agree: "should
have the color red" → “debería tener el color rojo”. Combinations: "rojo,
blanco y azul"; a flag's stripes: "franjas roja, blanca y azul" agree with
"franjas" only when the noun is there.

## Game terms

The same English is the same Spanish everywhere; `scripts/i18n.test.mjs`
checks that no two files translate one key differently. Reuse these:

| English | Spanish | Note |
| --- | --- | --- |
| Filters (Mega Codex) | Filtros |  |
| Era (a filter group) | Época |  |
| Theme (a filter group) | Tema |  |
| Design (a filter group) | Diseño | Its parts: Composición, Símbolos, Colores |
| Tricolor | Tricolor |  |
| Best (a best score) | récord | "Best {n}" → “Récord: {n}”; "New best" → “¡Nuevo récord!” |
| Best streak | Mejor racha | |
| Best scores | Mejores resultados | |
| streak | racha | "{n}-day streak" → “{n} días seguidos” |
| Score | Puntos | "puntuación" only where a word for the score itself is needed |
| points / pts | puntos / pts | "{n} pts" → “{n} pts” with a non-breaking space |
| Results | Resultado | "See results" → “Ver resultado” |
| round; Province Roulette's spin | ronda | |
| Easy / Medium / Hard / Extreme | Fácil / Medio / Difícil / Extremo | |
| Type it / 4 choices | Escribir / 4 opciones | |
| Give up / Skip | Rendirse / Saltar | |
| Next → | Siguiente → | |
| Next flag | Siguiente bandera | everywhere |
| Check (a typed answer) | Comprobar | Flag Grid's box leaves room for it at 320px |
| Restart / Reset | Reiniciar / Restablecer | "Restart?" → “¿Reiniciar?”; Reset (colours, a shape) → Restablecer |
| Start {level} (a difficulty button) | Empezar: {level} | |
| Last played (a tag) | Última partida | in a screen reader's list: “jugado la última vez” |
| Best — (no score yet) | Récord: – | an en dash |
| Right: / Missed: (a tally) | Aciertos: / Fallos: | |
| Hits (Province Roulette's stat) | Aciertos | |
| Misses, Mistakes | Fallos | |
| Try again | Intentar de nuevo (a button); “Inténtalo de nuevo” in a sentence | |
| left / right (a position) | a la izquierda / a la derecha | "Bottom right" → “Abajo a la derecha” |
| tile (Tile Flipper, Connections) | ficha | |
| Continue | Continuar | |
| Done | Listo | |
| Play again | Jugar otra vez | |
| How to play | Cómo se juega | |
| mistake; strike (three strikes) | fallo | "Three strikes" → “Tres fallos” |
| wrong guess (a budget of them) | intento fallido | |
| guess (the noun) | intento | "{n} guesses left" → “Quedan {n} intentos” |
| lives | vidas | |
| hint | pista | "Hint used" → “Pista usada” |
| clue (Describe-It, Atlas) | pista | |
| reveal | descubrir | The Peel's scratching: raspar |
| Correct / Right; Wrong (a verdict) | Correcto / Incorrecto; an answer: correcta / incorrecta | "✓ Correct — {name}" → “✓ Correcto: {name}” |
| "The answer was {name}" | “Respuesta correcta: {name}” | |
| mystery flag | bandera misteriosa | |
| "Names of" (a heading) | Buscamos | |
| solution line | Respuesta | “Respuesta: {country}” |
| "Flag of {country}" | “Bandera: {country}” | the name stands alone, as German has it (see below) |
| People (a demonym's label) | Habitantes | |
| Complete (a set, a stage) | Completado | |
| Coming soon | Próximamente | |
| "{region} Gauntlet" | “Prueba de fuego: {region}” | |
| Survival mode | Modo supervivencia | |
| deck | mazo | "Codex deck" → “mazo del Codex” |
| card | tarjeta | |
| Fun Facts | Datos curiosos | the card's label "Did you know?" → “¿Sabías que…?” |
| host nation | anfitrión | |
| spare (a Gacha duplicate) | repetida | as with stickers |
| rarity: Common / Rare / Legendary | Común / Rara / Legendaria | agrees with bandera |
| collection, album | colección, álbum | |
| doctored | falsificada | |
| spotted (a forgery, a lie) | descubierta | a mistake found in Spot the Error: encontrado |
| pie (chart) | gráfico circular | |
| Codex: Flag Proposals; a proposal | Propuestas de bandera; propuesta | a numbered one: "Propuesta 4" |
| Codex: Greek Life; fraternity; sorority | Fraternidades y sororidades; fraternidad; sororidad | names and Greek letters stay as they are |
| Codex: Predecessor & Related States | Estados anteriores | also the galleries' "Predecessor & former states" |
| Codex: Territories & Dependencies | Territorios dependientes | |
| Codex: Constituent Nations | Naciones constituyentes | |
| Connections' tile colours: ocher, sage, slate, plum | ocre, salvia, pizarra, ciruela | |
| My champion (Flag Bracket) | Mi campeona; "Your champion" → “Tu campeona” | the flag is feminine |
| Level | Nivel | |
| Share result | Compartir resultado | short, so it fits on one line at 320px |
| picture (a profile's) | imagen | it is a flag or a design, never a photo |
| sign in / sign out | iniciar sesión / cerrar sesión | |
| account | cuenta | |
| email | correo | "correo electrónico" only where it must be spelled out |
| friend request | solicitud de amistad | add a friend: agregar |
| favourites | favoritos | |
| loading | Cargando… | |
| tap / click | tocar / hacer clic | |
| swipe | deslizar | |

### Flag Studio

| English | Spanish |
| --- | --- |
| Templates / Symbols / Emblems / Edit / Layers / Export / My flags | Plantillas / Símbolos / Emblemas / Editar / Capas / Exportar / Mis banderas |
| Random / Shuffle / Ideas / Reroll / Mirror | Al azar / Mezclar / Ideas / Sortear / Reflejar (“Sortear” fits the toolbar) |
| New {country} (a design's name) | Mi {country} (“Nuevo/Nueva” would have to agree with each country) |
| layout (a blank one) | modelo ("Start from a layout" → “Empezar con un modelo”) |
| Ring (a star pattern) / Ring of {n} stars | Círculo / Círculo de {n} estrellas |
| Undo / Redo | Deshacer / Rehacer |
| Lock / Unlock / Show / Hide | Bloquear / Desbloquear / Mostrar / Ocultar |
| design / layer / template | diseño / capa / plantilla |
| Layouts: Plain field, Bicolour, Horizontal / Vertical tricolour | Liso, Bicolor, Tricolor horizontal / vertical |
| Saltire, Canton, Hoist triangle, Quartered, Disc, Bordered | Aspa, Cantón, Triángulo junto al asta, Cuartelado, Disco, Con borde |
| Nordic cross, Diagonal split | Cruz nórdica, Dividida en diagonal |

### Poster Maker (test site only)

Its strings are in `es/posters.ts`. The message for a flag we don't print is Sean's own: keep its tone (plain, no hedging) and its apology.

| English | Spanish |
| --- | --- |
| Poster Maker (the tool) | Creador de pósteres |
| poster | póster (m.) |
| tile (a flag's box on the poster) | casilla |
| True proportions / All 3:2 | Proporciones reales / Todas 3:2 |
| Cropped / Whole flag | Recortada / Bandera entera |
| Portrait / Landscape | Vertical / Horizontal |
| dpi | ppp |
| Image credits | Créditos de las imágenes |
| We don't print this flag … | No imprimimos esta bandera … (tú: «Disculpa las molestias») |

## Sentences with a country in them

Most Spanish country names take no article ("Francia", "Estados Unidos",
"México"); a few always do: el Reino Unido, los Países Bajos, los Emiratos
Árabes Unidos, el Líbano, la República Dominicana, la República
Centroafricana, la República (Democrática) del Congo, la Ciudad del Vaticano,
las Bahamas, las Islas Marshall, las Islas Salomón. Two ways to write a
sentence with a country in it:

- **Let the name stand alone** (the default, as in German): “Bandera:
  {country}”, “Respuesta: {country}”, “{country}: la bandera tiene…”. A
  placeholder filled by `nameOf()` gets the bare name, so never write
  "de {country}" or "en {country}" for those: "la bandera de Reino Unido" is
  wrong.
- **Where the code uses `nameIn()` / `caseOf()`** (`countryCase.ts`; the
  German comment beside the key names a case, e.g. `// dative`), the
  placeholder gets the name with its article when it takes one ("el Reino
  Unido") and the bare name otherwise. Write the sentence as Spanish wants
  it: “Limita con {country}”, “Es más grande que {country}”, “No hay frontera
  entre {a} y {b}”. "de {country}" and "a {country}" are fine too: `t()`
  contracts "de el" → "del" and "a el" → "al" (`grammar.ts`). Where the code
  passes `start` (the German comment says "sentence start"), begin the
  Spanish sentence with that placeholder: its article is capitalised. Plural
  names (los Países Bajos, las Bahamas) change the verb, so never make one
  country the subject of a verb on its own: “{a} y {b} son vecinos” is fine,
  “{a} limita con {b}” is not.

## The shared result

What a player shares (utils/resultShare.ts) is Spanish too: “🌍 Globalio ·
Juego diario · 30 nov 2026”, “7/10 · 1240 pts” (the number as the player's
region writes it) and the game's details. The link stays as it is.

## Country names

From the browser's `Intl.DisplayNames("es")`, with overrides in
`es/places.ts` (each with its reason). The rule: the name the RAE and Fundéu
recommend and Spanish-language news uses on both sides of the Atlantic; the
official or other regional form is still accepted when typed. Typed answers
ignore case, accents and ñ (España = Espana); the English name always counts.

| Code | Shown | Why not the browser's |
| --- | --- | --- |
| CG, CD | República del Congo, República Democrática del Congo | browser: "Congo" for one, which fits both |
| CI | Costa de Marfil | browser: "Côte d’Ivoire" (accepted when typed) |
| MM | Myanmar | browser: "Myanmar (Birmania)"; Birmania accepted |
| TL | Timor Oriental | browser: "Timor-Leste" (accepted when typed) |
| PS | Palestina | browser: "Territorios Palestinos" |
| SA | Arabia Saudita | browser: "Arabia Saudí" (Spain's form, accepted when typed) |
| XK | Kosovo | not ISO: some browsers have none |
| CZ, MK, SZ, BY, TR | Chequia, Macedonia del Norte, Esuatini, Bielorrusia, Turquía | pinned: older browsers show other names |

Kept from the browser: Reino Unido (Gran Bretaña, Inglaterra accepted),
Estados Unidos (EE. UU., EEUU, USA accepted), Países Bajos (Holanda
accepted), Emiratos Árabes Unidos (EAU accepted), Rumanía (Rumania matches
anyway), Bangladés, Baréin, Catar, Yibuti, Botsuana, Malaui, Esuatini.

Places: Inglaterra, Escocia, Gales, Irlanda del Norte; Islas Malvinas (the
name every Spanish-speaking country uses), Groenlandia, Islas Feroe, Curazao,
Martinica, Guadalupe, Reunión, Macao and the others in `es/places.ts`.

Capitals with a Spanish name: Londres, París, Berlín, Roma, Viena, Moscú,
Praga, Varsovia, Atenas, Bruselas, Copenhague, Estocolmo, Lisboa, Berna, Kiev,
Pekín, Tokio, Nueva Delhi, Seúl, Pionyang, Teherán, Bagdad, Riad, Damasco,
Jerusalén, El Cairo, Argel, Trípoli, Jartum, Adís Abeba, Ciudad de México, La
Habana, Ciudad de Guatemala, Ciudad de Panamá, Puerto Príncipe, Puerto España,
Washington D. C. and the others in `es/places.ts`; accents restored where our
English list drops them (Bogotá, Asunción, San José, Yaundé, Lomé).

Subdivisions and cities: a state or city with a standard Spanish name gets
it (Baviera, Renania del Norte-Westfalia, Nueva York, Luisiana, Columbia
Británica, Múnich, Colonia, Venecia, Florencia, Estambul…); others stay as
written locally. They reach the screen through `regionName()` and `cityName()`
(`places.ts`), and the test lets Spanish add a key German doesn't have when
it is such a name from the data (German writes Berlin, New York as English
does). Patterns:

- Russia's oblasts and krais: “Óblast de Moscú”, “Krai de Krasnodar”; the
  republics by their Spanish names (Daguestán, Tartaristán).
- Directions in a region's name: Norte, Sur, Este, Oeste, Noreste, Noroeste,
  Sudeste, Sudoeste, Extremo Norte; "North Kivu" → “Kivu del Norte”, "West
  Java" → “Java Occidental”, "East Kazakhstan" → “Kazajistán Oriental”
  (Spanish Wikipedia's forms).
- A region and a city of one English name: "Valencia (region)" →
  “Comunidad Valenciana” while the city stays Valencia; "Hue (city)" → “Hué”.
- A subdivision named like a capital takes the capital's name (Bakú, Riad,
  Ereván) from `places.ts`, with no key of its own.
- Abroad's cities answer in Spanish (Florencia, Múnich, Nápoles, Sevilla,
  Estambul, San Petersburgo) and skip the rounds that show that name or one
  a letter off it.

## Content decisions

- Burkina Faso: “tierra de los hombres íntegros” (the usual rendering).
- Maine's 1901 buff field: “fondo beige” (read everywhere; “beis” looks odd
  to many Latin American readers).
- Andorra's co-prince: “el obispo de Urgel” (the traditional Spanish name).
- Minnesota's North Star on its flag: “una estrella polar”.
- A decade in an era range (Dead or Alive): "1380s–1893" → “c. 1380–1893”.
- Progress Map's "lit" beside a whole region: “brilla” (a verb, so it agrees
  with every region's gender).
- Language names start a label, so they're capitalised there (“Suajili”,
  “Mandarín”, “Tailandés”); in running text they're lower case (“en tagalo”).
- Pride flags by the names Spanish-speaking communities use: “bandera
  aquileana / MLM”, “bandera demichico”, “bandera del orgullo oso”.
- The Challenge units line "31 States + Mexico City" (Mexico) → “32
  entidades federativas”, as Mexico counts them.

## For the seven translators

- Your part must end with **exactly the keys of its German counterpart** (the
  test lists what's missing or extra) and the same `screens`. The one
  exception: names from the data (regions, cities, languages) that German
  writes as English does may be added beyond German's keys. Copy the German
  file's keys in their order and comments, then translate from the English,
  using the German only to see how a tricky line was solved.
- Never touch `es.ts` (the shell): a key there is already translated, and a
  part may not repeat it. If your part needs a shell key, it's already shared.
- A key in two parts must read the same in both: check the other parts'
  files before translating a shared one ("Next →", "See results", "Best {n}",
  "Easy").
- Keep every placeholder (`{n}`, `{country}`) and every plural form's set;
  Spanish needs `one` and `other` (`{ one: "{n} bandera", other: "{n} banderas" }`).
- Facts must stay true: numbers, dates and names as in the English; Spanish
  country and capital names from `es/places.ts`.
- Check your screens at 320px with `?lang=es` (or a Spanish browser).

## Open questions

- **Kiev or Kyiv.** Fundéu still recommends Kiev; some outlets now write
  Kyiv. We show Kiev; Kyiv (the English) is accepted when typed.
- **Arabia Saudita / Saudí, Rumanía / Rumania.** Both are RAE-correct; we
  show the Latin American form where the browser's is Spain's and accept both.
- **Oriente Medio or Medio Oriente.** We show Oriente Medio (DPD's form, used
  on both sides); revisit if Latin American players ask.
- **Gendered words.** "Explorador", "Maestro cartógrafo", "jugador",
  "Colaborador" are generic masculine, as German's are. Decide together with
  German before more ranks or roles are added.
- **Age for an account.** The Spanish says "al menos 13 años", as the English
  does. Spain sets the GDPR age of consent at 14; check whether the sign-in
  rule should differ for players there.
