# Polish glossary (Globalio po polsku)

Every game name, recurring term and style decision for Polish. The
translators of the parts (`pl/games-a.ts` … `games-e.ts`, `pl/facts.ts`,
`pl/content.ts`) follow it exactly; add to it whenever you name something new
and tell the others. The strings themselves live in `pl.ts` and `pl/*.ts`.
German's, Spanish's, Portuguese's, French's and Italian's decisions are in
`glossary-de.md` … `glossary-it.md`: every term decided there has its Polish
here.

Polish differs from every language before it in one way that shapes almost
every sentence: **nouns decline**. A country's name changes with its role in
the sentence ("Polska", "flaga Polski", "w Polsce", "z Polską"), so read
"Sentences with a country in them" before translating any line with a
placeholder.

## Style

- **Standard Polish, as a Polish app or game writes it.** Write what a player
  in Warszawa, Kraków, Gdańsk or Wrocław reads without noticing it was
  translated. No slang ("spoko", "ogarnij", "mega", "sztos"), no regionalisms,
  and no officialese ("dokonaj", "celem", "uprzejmie prosimy", "niniejszy").
- **ty** for the player, always: casual and friendly, as in a game. Its forms
  all the way through: "twój", "twoja", "twoje", "cię", "ci", "tobą" ("Twoje
  postępy", "Czeka na ciebie {n} gier"). Never "Pan/Pani" or "Państwo", never
  "wy" for one player, and never the two mixed in one screen. "ty", "twój"
  etc. take a small letter (the capital is for letters, not apps).
- **Never a gendered "ty".** Polish marks the subject's gender in the past
  tense ("zgadłeś/zgadłaś"), the conditional ("chciałbyś/chciałabyś") and
  adjectives ("gotowy/gotowa"), and we don't know the player's. Say it in the
  present, the future, the imperative or impersonally: "Udało się!",
  "Odblokowano: {achievement}", "Dobrze: 7 z 10", "Masz już tę flagę", "Na
  dziś gotowe", "Jest co poprawiać". Never "zgadłeś(-aś)" or "zgadłeś/aś".
- **Imperatives in the ty form**, as Polish games write them: "Dotknij",
  "Wybierz", "Zgadnij", "Przesuń", "Wpisz", "Przeciągnij", "Graj", "Znajdź",
  "Odkryj", "Rozpoznaj", "Zbuduj", "Narysuj", "Ułóż", "Połącz", "Uzupełnij".
  The perfective for one action ("Dotknij flagi"), the imperfective for an
  ongoing one ("Przesuwaj i poznawaj", "Pisz dalej").
- **my** for "we" ("Napisz do nas", "poprawimy", "Przetłumaczyliśmy");
  **wy** for more than one person ("Jesteście znajomymi", "zobaczycie").
  The developer writes in the first person singular where the English does
  ("czytam każdą wiadomość").
- **Loanwords Polish players expect, and no other anglicisms.** Keep: e-mail
  (with the hyphen, "e-mailem", "na e-mail"), link, quiz, profil, baner,
  emoji, beta, gacha, Pride, AI ("z pomocą AI"). Say in Polish what Polish
  says naturally: "udostępnij" (share), "pobierz" (download), "zaloguj się /
  wyloguj się" (sign in / out), "ustawienia" (settings), "przesuń" (swipe),
  "wyzwanie" (challenge), "ranking" (tier list), "projekt" (a player's
  design), "osiągnięcie" (achievement), "seria" (streak), "nazwa
  użytkownika" (username), "odznaka" (badge), "kopia zapasowa" (backup).
- Short and natural over literal. Polish runs about 20–30% longer than
  English and its words are long; buttons, tabs and tile subtitles have little
  room. Prefer the short natural phrase ("Graj", "Dalej", "Gotowe", "Zagraj
  jeszcze raz", "Sprawdź") and check at 320px.
- **Sentence case** everywhere, as Polish writes it: only the first word and
  proper names take a capital ("Flagi historyczne", "Mapa granic", "Gra
  dnia"). Never English Title Case.
- **Gender of people**: the generic masculine for roles and ranks ("gracz",
  "znajomy", "odkrywca", "twórca", "Wytrawny nawigator"), no slashes,
  asterisks or "-(a)". Where a neutral phrase is just as short, use it
  ("każdy", "nikt inny", "Zaprasza do znajomych").
- **Genders of things** that adjectives and past tenses must follow. **A
  flag is feminine: flaga**, so "prawdziwa", "podrobiona", "rzadka",
  "odblokowana", "twoja ulubiona", "Znajdź prawdziwą". Others: mapa (f.), seria
  (f.), próba (f.), wskazówka (f.), gra (f.), runda (f.), odznaka (f.); herb
  (m.), kraj (m.), projekt (m.), wynik (m.), rekord (m.), kafelek (m.), pas
  (m.), krzyż (m.); państwo (n.), pole (n.), godło (n.), osiągnięcie (n.),
  losowanie (n.).
- **Globalio never declines**, and takes no article (Polish has none): "w
  Globalio", "o Globalio", "Globalio tworzy jedna osoba", "Globalio ukryło
  twój profil" (neuter, as an indeclinable name). Brand game names don't
  decline either: "w Flagle", "w Connections".
- **Codex declines as a masculine noun**, written as Polish writes a foreign
  name ending in x (Linux, Linuksa): Codex, Codeksu, Codeksowi, Codex,
  Codeksem, Codeksie: "Otwórz Codex", "Czytaj w Codeksie", "Otwieranie
  Codeksu…". Mega Codex likewise ("w Mega Codeksie").
- Translated game names decline in a sentence ("w Siatce flag", "zagraj w
  Ruletkę prowincji"); where that reads oddly, put the name after a colon or
  in quotes in the nominative ("Dodaj do ulubionych: {title}", "w grze
  „Kontynenty na czas”"). A placeholder holding a game's title (`{title}`,
  `{game}`) never declines: give it a colon or a noun before it.

## Typography

One rule for every Polish string; `scripts/i18n.test.mjs` checks each one
(the test "Polish typography") and names the string and the spot:

| What | Rule | Example |
| --- | --- | --- |
| quotes | „…” (low 99, high 99: U+201E, U+201D), never "…", “…” or « » | „Przywróć”, „Pierwsza wyprawa” |
| quotes inside quotes | »…« or ‚…’ (rare: avoid) | |
| dash | the en dash – with a space on each side, never a spaced hyphen | "Na dziś zrobione – wróć jutro" |
| range | the en dash without spaces | "A–Z", "2–4", "S–F" |
| before : ; ! ? % | no space | "Język: Polski", "Brawo!", "39%" |
| ellipsis | the character …, no space before | "Ładowanie…", "Znajdź grę…" |
| apostrophe | ’ where a foreign name has one (Nuku’alofa); never ' | |
| hyphen | in compound names and e-mail | "Papua-Nowa Gwinea", "e-mail" |

- **Numbers come from `num()`**, never typed into a translation: "5000" (four
  digits stay together, as Polish style has it and Intl writes them), "50 000"
  and "1 234 567" (a no-break space from five digits), "3,5" (decimal
  comma). A round number fixed in the text is written the same: "ponad 5000
  flag", "6000 wysp", "12 500", "1,3 mld". Percent with no space: "39%".
- **Dates come from `localDate()`** and the like: "8 grudnia 2026", "1
  grudnia 2026" (the month in the genitive, as Intl writes it); a short date
  as Intl writes it ("1 gru 2026"). `localMonthYear()` gives the nominative
  ("listopad 2026"), which fits a heading or a label after a colon ("W grze
  od: listopad 2026"), not a sentence that needs the genitive ("od listopada
  2026"): put `{month}` after a colon. Months and weekdays are lower case. In
  text: "1 stycznia", centuries in Roman numerals ("XV wiek", "w XIX wieku",
  "III w. p.n.e."), "lata 90." (the nineties), years with "r." where Polish
  puts it ("od 1990 r.", "w 1918 roku"). A decade the code fills in
  (`{decade}s`, Dead or Alive's eras) holds the full year ("1380"), so it
  can't be "lata 80." (that needs the century as well: "lata 80. XIV
  wieku"): it reads „ok. 1380”, as an approximate start ("ok. 1380–1893").
  Write "lata 90." only in text where you know the century.
- **Punctuation the code adds** after translated text goes through
  `punct(":")`; in Polish it adds nothing, so "Język: Polski".
- **Abbreviations**: "np." (na przykład: "np. fan_map"), "itd.", "itp.",
  "min" (minuty), "godz.", "km", "km²", "nr", "r." (rok), "w." (wiek), "p.n.e. /
  n.e.", "mln", "mld", "maks." (maksymalnie), "pkt" (punkty: "{n} pkt", the
  same for every count), "ONZ", "UE", "NATO", "UA", "USA" (in labels;
  "Stany Zjednoczone" in text), "RPA" (accepted, not shown).
- Language names, demonym adjectives, months and weekdays are lower case in
  running text: "niemiecki", "po polsku", "flaga polska", "grudzień",
  "poniedziałek". People's demonyms take a capital ("Polak", "Niemka",
  "Włosi"). A language name that starts a label is capitalised ("Niemiecki:
  alfabet łaciński").
- Commas before "że", "który", "by", "gdy", "jeśli", "a" (contrast), "ale",
  as Polish requires: "Dotknij flagi, by poznać jej historię."

## Names: translate or keep?

Rule (as in the other languages): names that describe what something is are
translated; coined brand names and names of puzzle formats are kept. Brand
names still get an entry (mapping to themselves) so every decision is visible
in the dictionary.

### Kept (brand names)

| English | Polish |
| --- | --- |
| Globalio | Globalio (never declines) |
| Flagle | Flagle |
| WordUp | WordUp |
| Crown & Succession | Crown & Succession |
| GeoPaint | GeoPaint |
| Connections | Connections (the puzzle format's own name) |
| Codex | Codex (declines: Codeksu, w Codeksie) |
| Mega Codex | Mega Codex |
| Atlas | Atlas (also the Polish word) |

### Translated

| English | Polish | Note |
| --- | --- | --- |
| Today / Play / Codex / You (tabs) | Dziś / Graj / Codex / Profil | "Ty" reads oddly as a tab name |
| Settings | Ustawienia | what iOS and Android say |
| Flag of the Day | Flaga dnia | |
| Daily Expedition | Wyprawa dnia | |
| Daily Game (the daily quiz) | Gra dnia | |
| Daily Dig | Odwiert dnia | m.: "w Odwiercie dnia", „Odwiert dnia nr 12”; dig = wiercić, a dig = odwiert; drill = wiertło (n.: "Wiertło dotarło do płaszcza" keeps the player's gender out); fuel = paliwo; layers: skorupa (gleba, glina, piaskowiec, lita skała), płaszcz, jądro zewnętrzne / wewnętrzne; Inner Core Club → Klub jądra wewnętrznego; dead centre → sam środek; leaderboard → tabela wyników ("ranking" is Tier List Maker's) |
| Quick Play | Szybka gra | |
| The Arcade | Salon gier | "w salonie gier" |
| Daily rituals | Codzienne rytuały; the shelf "Daily Rituals" the same | |
| Flag Studio | Studio flag | "w Studiu flag", "ze Studia flag" |
| Flag Gacha | Gacha flag | "gacha" kept, feminine: "w Gacha flag", "kolekcja z gachy" |
| Flag Sets | Zestawy flag | one set: zestaw ("seria" is the streak) |
| Flashcards | Fiszki | what every Polish learner calls them |
| Historical Flags | Flagi historyczne | |
| Identity Flags | Flagi tożsamości | never "tożsamościowe" (political) |
| Province Roulette | Ruletka prowincji | |
| Subdivision Stumper | Zagadka regionów | "subdivision" = region in player-facing text |
| Fun Fact | Ciekawostka | "Did you know?" → „Czy wiesz, że…?” |
| World Cup 2026 | Mundial 2026 | "mundial"; team = drużyna, reprezentacja; host = gospodarz |
| Flag News | Wieści o flagach | |
| Flag Fusion | Fuzja flag | |
| Silhouette | Sylwetka | |
| The Crop | Kadr | zoom out = oddalić ("Oddalaj i zgaduj") |
| The Peel | Zdrapka | a scratch card, as every Polish kiosk sells; scratch = zdrapywać |
| Tile Flipper | Mozaika | a tile = kafelek |
| Flag Identifier | Rozpoznaj flagę | |
| Flag Map | Mapa flag | county and town names stay as written locally |
| Explore flags (Explore) | Odkrywaj flagi | refer to it as „Odkrywaj flagi” |
| Build the Flag | Zbuduj flagę | |
| Sketch the Flag | Narysuj flagę | |
| Flag Outline | Kontury | |
| Frankenflag | Frankenflaga | the pun works in Polish |
| Flag Bracket | Turniej flag | a round: runda (1/8 finału, ćwierćfinał, półfinał, finał) |
| Tier List Maker | Ranking flag | tiers S–F keep their letters; a tier = poziom |
| Odd One Out | Nie pasuje | the odd one: intruz (m., whatever it is) |
| Lookalikes | Sobowtóry | |
| Flag DNA | DNA flag | |
| Flag Grid | Siatka flag | a square = pole ("3 z 9 pól") |
| Symbol Hunt | Łowy na symbole | |
| Flag Families | Rodziny flag | |
| Spot the Error | Znajdź błąd | |
| Flag Forgery | Fałszywe flagi | doctored = podrobiona |
| Geography | Geografia | |
| Border Map | Mapa granic | |
| Border Path | Szlak granic | |
| Odd Border Out | Bez granicy | "Kto nie jest sąsiadem?" |
| Continent Sort | Kontynenty na czas | |
| Flag ID Challenge | Wskaż flagę | |
| Capital Cities | Stolice | |
| Capital Match | Pary stolic | |
| Abroad | Obce nazwy | takes Polish answers: „Allemagne → Niemcy” (English still counts) |
| Countries Abroad / Cities Abroad | Kraje / Miasta (its switch) | |
| Native Names | Nazwy rodzime | takes Polish answers: „Suomi → Finlandia” |
| Demonyms | Mieszkańcy | keeps the English words: it asks for the English demonym („po angielsku”), so its subtitle "Neapolitan or Nepalese?" stays English |
| Stat Clash | Starcie liczb | |
| Pride Roulette | Ruletka Pride | the rainbow flag: tęczowa flaga |
| US City Flags | Flagi miast USA | |
| Guess the Language | Zgadnij język | |
| Spoken Here | Tu się mówi | |
| Whose Arms? | Czyj to herb? | |
| Real or Bot | Prawdziwa czy bot? | the flag is feminine |
| Two Truths | Dwie prawdy | the lie: kłamstwo |
| Dead or Alive | Żywe czy martwe | the subject is a state (państwo, n.) |
| Lineage | Rodowód | |
| Flag Timeline | Oś czasu | |
| Higher / Lower | Więcej czy mniej? | |
| Describe-It | Portret pamięciowy | the police sketch, as the Italian "Identikit" |
| Gauntlet | Próba ognia | one life. "{region} Gauntlet" → „Próba ognia: {region}” |
| Challenge Mode | Tryb eksperta | |
| Progress Map | Mapa postępów | |
| Subdivision Stats | Statystyki regionów | |
| Quest log | Dziennik misji | a quest = misja |
| Achievements | Osiągnięcia | one: osiągnięcie (n.); unlock = odblokować ("Odblokowano"); the first one is „Pierwsza wyprawa” (shell) |
| badge | odznaka | "Pinned badges" → „Przypięte odznaki”; pin / unpin = przypiąć / odpiąć |
| streak | seria | "{n}-day streak" → „{n} dni z rzędu” |
| pull (gacha) | losowanie / losować | "bonus pulls" → „dodatkowe losowania”; "Pull now" → „Losuj teraz” |
| Back up / Restore | Kopia / Przywróć | the buttons share a row at 320px; the thing: kopia zapasowa |
| Patch notes | Lista zmian | its row's subtitle "What changed lately" → „Co nowego” |
| Supporter | Wspierający | „Wesprzyj Globalio” |
| username | nazwa użytkownika | |
| name (a profile's display name) | nazwa | not "imię": it needn't be one |
| profile card | karta profilu | |
| picture (a profile's) | zdjęcie profilowe; short: zdjęcie | |
| bio | opis | |
| design (Flag Studio) | projekt | "Choose from your designs" → „Wybierz spośród swoich projektów” |
| Daily Design Brief / brief | wyzwanie projektowe | |
| publish | opublikować | |
| Add friend (the button) | Dodaj do znajomych | the shell refers to it by this name |
| friend / friend request | znajomy / zaproszenie do znajomych | |
| Report a translation | Zgłoś błąd w tłumaczeniu | |
| Report a flag mistake | Zgłoś błąd we fladze | |

Shelves on Play: Learn the World → Poznaj świat; One Glance → Jedno
spojrzenie; Spot It → Bystre oko; Cartographer → Kartograf; Sharp Recall →
Żelazna pamięć; Loremaster → Dla znawców; Challenge → Wyzwanie; Beta Sandbox
→ Piaskownica beta; Collection → Kolekcja; Daily Rituals → Codzienne rytuały.

Explorer ranks (profile): Atlas Incarnate → Żywy atlas; Master Cartographer
→ Mistrz kartografii; Seasoned Navigator → Wytrawny nawigator; Wayfinder →
Tropiciel szlaków; Apprentice Cartographer → Uczeń kartografa; Armchair
Traveler → Podróżnik z kanapy. The default name, Explorer → Odkrywca.

Regions: Europe → Europa; Africa → Afryka; Asia → Azja; Americas → Ameryka
(one continent in Polish speech and atlases; "obie Ameryki" for the two);
Middle East → Bliski Wschód (short: Bl. Wschód); Oceania → Oceania; World →
Świat. In a sentence: "w Europie", "w Afryce", "w Azji", "w Ameryce", "na
Bliskim Wschodzie", "w Oceanii", "na świecie" (write these yourself: regions
have no forms in the pack). Continents as labels: North America → Ameryka
Północna, South America → Ameryka Południowa, Central America → Ameryka
Środkowa, Caribbean → Karaiby.

## Flag terms (vexillology)

| English | Polish | Note |
| --- | --- | --- |
| flag | flaga (f.) | "sztandar" for a standard or banner, "bandera" for a ship's ensign, "chorągiew" in historical or heraldic text |
| canton | kanton | the upper corner at the hoist ("w kantonie") |
| hoist (the side) | strona przy drzewcu; in a sentence "przy drzewcu" | "część czołowa" only in vexillological text |
| fly (the side) | strona swobodna, "przy swobodnym końcu" | "część swobodna" in vexillological text |
| field | pole ("na czerwonym polu"); "tło" in plain text | |
| charge | godło (heraldic); plain: symbol, motyw | |
| emblem | godło | herb when it is a coat of arms |
| coat of arms | herb (m.) | „herb lub godło” when it may be either; "tarcza" for the shield alone |
| national emblem | godło państwowe | the kind label "State emblem" → Godło państwowe |
| badge (a British colony's) | emblemat | the arms kind label "Badge" |
| seal / Great Seal | pieczęć / wielka pieczęć | |
| crest | klejnot (heraldic); plain: herb | |
| tricolour | trójkolorowa ("flaga trójkolorowa"), trikolor (n.) | |
| bicolour | dwukolorowa | |
| stripe / band | pas (m.) | "trzy pionowe pasy"; "paski" for many thin ones ("paski flagi USA") |
| horizontal / vertical | poziomy / pionowy | agree with pas: "poziome pasy" |
| Nordic cross | krzyż skandynawski | |
| diagonal cross (the shape) | skośny krzyż | the generic shape, as a trait or a Flag DNA pill: "Diagonal cross" → „Skośny krzyż” |
| saltire (the named cross) | krzyż świętego Andrzeja | the heraldic name, whoever's it is (Szkocja, Jamajka, Alabama): Flag Studio's layout "Saltire", "a saltire with a red sun"; short „krzyż św. Andrzeja”; Scotland's flag, "the Saltire", keeps its name: „Saltire · krzyż św. Andrzeja” |
| diagonal band | ukośny pas | |
| diagonal split | podział ukośny | |
| star / crescent | gwiazda / półksiężyc | |
| disc | tarcza, koło | the Japanese one: czerwone koło ("hinomaru") |
| hoist triangle | trójkąt przy drzewcu | |
| fimbriation | obramowanie, wąski brzeg | |
| swallowtail | jaskółczy ogon ("w kształcie jaskółczego ogona") | |
| pennant | proporzec | |
| ensign | bandera | |
| ratio (proportions) | proporcje | "2:3" stays |
| Union Jack | Union Jack (m.: "Union Jack w kantonie") | |
| vexillology / vexillologist | weksylologia / weksylolog | |
| subdivision | region (player-facing); jednostka administracyjna when precise | |
| subdivision flag | flaga regionu | |
| territory | terytorium (n.; plural terytoria) | |
| micronation | mikronacja | |
| pride flag | flaga Pride | the rainbow flag: tęczowa flaga |
| Southern Cross | Krzyż Południa | |

Colours, lower case: czerwony, biały, niebieski (blue), błękitny (light
blue), granatowy (navy), zielony, żółty, czarny, pomarańczowy, fioletowy,
różowy, brązowy, szary, bordowy, złoty, srebrny. A colour agrees with its
noun in gender, number and case ("czerwone pasy", "biała gwiazda", "na
zielonym polu"). Where the noun may be anything (a part, a placeholder), name
the colour as a noun or with "kolor": "czerwień", "biel", "kolor czerwony"
("should be red" → „powinien być w kolorze czerwonym” when the noun is
unknown). Combinations: "czerwono-biało-niebieska" (one flag), "czerwień,
biel i błękit" (the colours).

## Game terms

The same English is the same Polish everywhere; `scripts/i18n.test.mjs`
checks that no two files translate one key differently. Reuse these:

| English | Polish | Note |
| --- | --- | --- |
| Filters (Mega Codex) | Filtry |  |
| Era (a filter group) | Epoka |  |
| Theme (a filter group) | Motyw |  |
| Design (a filter group) | Wygląd | Its parts: Układ, Symbole, Kolory |
| Tricolor | Trójkolorowa |  |
| Best (a best score) | rekord | "Best {n}" → „Rekord: {n}”; "New best" → „Nowy rekord!” |
| Best streak | Najlepsza seria | |
| Best scores | Najlepsze wyniki | |
| streak | seria | "{n} days in a row" → „{n} dni z rzędu” |
| Score | Wynik | "punkty" where points are counted |
| points / pts | punkty / pkt | "{n} pkt" |
| Results | Wyniki | "See results" → „Zobacz wyniki”; "See result" → „Zobacz wynik” |
| round | runda | Province Roulette's spin: losowanie |
| Easy / Medium / Hard / Extreme | Łatwy / Średni / Trudny / Ekstremalny | agree with "poziom" |
| Type it / 4 choices | Wpisz / 4 odpowiedzi | |
| Give up / Skip | Poddaję się / Pomiń | |
| Next → | Dalej → | "Następna flaga" where the noun is there |
| Continue | Dalej | |
| Done | Gotowe | a status: gotowe / ukończone ("Na dziś gotowe") |
| Play again | Zagraj jeszcze raz | |
| How to play | Jak grać | |
| Check (a typed answer) | Sprawdź | |
| Guess (the button) | Zgadnij | |
| guess (the noun; a budget of them) | próba | "{n} guesses left" → „Zostały {n} próby” / „Zostało {n} prób” |
| mistake; strike | błąd | "Three strikes" → „Trzy błędy” |
| lives | życia | "jedno życie", "3 życia", "5 żyć" |
| hint / clue | wskazówka | |
| reveal | odsłonić / odkryć | The Peel's scratching: zdrapywać |
| Correct / Wrong (a verdict) | Dobrze! / Źle; Dobra odpowiedź / Zła odpowiedź | "✓ Correct — {name}" → „✓ Dobrze: {name}” |
| "The answer was {name}" | „Odpowiedź: {name}” | |
| Right: / Missed: (a tally) | Dobrze: / Pominięte: | |
| Restart? / Start over | Zacząć od nowa? / Zacznij od nowa | |
| Reset | Resetuj | |
| Try again | Spróbuj ponownie | |
| left / right (a position) | po lewej / po prawej | "Bottom right" → „Na dole po prawej” |
| mystery flag | tajemnicza flaga | |
| "Flag of {country}" | „Flaga: {country}” or „Flaga {country:gen}” | see below |
| People (a demonym's label) | Mieszkańcy | |
| Coming soon | Wkrótce | |
| deck | talia | "Codex deck" → „talia z Codeksu” |
| card (a deck's, the Gacha's) / profile or result card | karta | |
| spare (a Gacha duplicate) | duplikat | |
| rarity: Common / Rare / Legendary | Zwykła / Rzadka / Legendarna | agree with flaga (f.) |
| doctored | podrobiona | |
| pie (chart) | wykres kołowy | |
| Codex: Flag Proposals; a proposal | Propozycje flag; propozycja | a numbered one: „Propozycja 4” (projekt stays Flag Studio's) |
| Codex: Greek Life; fraternity; sorority | Bractwa studenckie; bractwo (fraternity); siostrzeństwo (sorority) | names and Greek letters stay as they are |
| Codex entry | hasło (w Codeksie) | |
| tile / square / piece | kafelek / pole / kawałek | |
| My champion (Flag Bracket) | Moja ulubiona; "Your champion" → „Twoja ulubiona” | the flag is feminine |
| Level | Poziom | |
| Share result | Udostępnij | one line on a result card at 320px |
| vs | kontra, – | „Ty kontra {name}”; a match: „Polska – Niemcy” |
| sign in / sign out | zalogować się / wylogować się | "Signing in…" → „Logowanie…”; "Signed in" → „Zalogowano” |
| account | konto | |
| email | e-mail | "adres e-mail" where it must be spelled out |
| favourites | ulubione | |
| loading | Ładowanie… | |
| tap / click | dotknąć (+ gen.) / kliknąć (+ acc.) | „Dotknij gwiazdki”, „Kliknij jej gwiazdkę” |
| swipe | przesunąć | |
| download / downloads | pobrać / pobrane pliki | |
| clipboard | schowek | |
| screenshot | zrzut ekranu | |

### Flag Studio

| English | Polish |
| --- | --- |
| Templates / Symbols / Emblems / Edit / Layers / Export / My flags | Szablony / Symbole / Godła / Edytuj / Warstwy / Eksportuj / Moje flagi |
| Random / Shuffle / Ideas / Reroll / Mirror | Losowo / Tasuj / Pomysły / Losuj ponownie / Odbij (the toolbar buttons must fit one row at 320px: „Tasuj”, not „Przetasuj”; the longer tooltips keep „Przetasuj kolory”) |
| design / layer / template | projekt / warstwa / szablon |
| like / post (Explore) | polubienie / wpis |
| Sticker (an export) | Naklejka |
| Undo / Redo | Cofnij / Ponów |
| Lock / Unlock / Show / Hide | Zablokuj / Odblokuj / Pokaż / Ukryj |
| Layouts: Plain field, Bicolour, Horizontal / Vertical tricolour | Jednolite pole, Dwukolorowa, Trójkolorowa pozioma / pionowa |
| Saltire, Canton, Hoist triangle, Quartered, Disc, Bordered | Krzyż świętego Andrzeja, Kanton, Trójkąt przy drzewcu, Czwórdzielna, Koło, Z obramowaniem |
| Nordic cross, Diagonal split | Krzyż skandynawski, Podział ukośny |
| New {country} (a design's name) | „Projekt: {country}” (no adjective to agree with the country) |

### Poster Maker (test site only)

Its strings are in `pl/posters.ts`. The message for a flag we don't print is Sean's own: keep its tone (plain, no hedging) and its apology.

| English | Polish |
| --- | --- |
| Poster Maker (the tool) | Kreator plakatów |
| poster | plakat |
| tile (a flag's box on the poster) | pole |
| True proportions / All 3:2 | Prawdziwe proporcje / Wszystkie 3:2 |
| Cropped / Whole flag | Przycięta / Cała flaga |
| Portrait / Landscape | Pionowo / Poziomo |
| in (inches) | cale („18 × 24 cali”) |
| Image credits | Autorzy obrazów |
| We don't print this flag … | Nie drukujemy tej flagi … („Przepraszamy za kłopot”) |

## Sentences with a country in them

Polish has no articles, but seven cases, and a country's name takes the one
its sentence needs:

| Case | Question | Use | Polska | Niemcy | Węgry | Francja | Peru |
| --- | --- | --- | --- | --- | --- | --- | --- |
| mianownik (nominative) | kto? co? | the subject, after a colon | Polska | Niemcy | Węgry | Francja | Peru |
| dopełniacz (genitive) | kogo? czego? | "flaga …", "z …", "do …", "od …", "bez …", "obok …", "większy od …" | Polski | Niemiec | Węgier | Francji | Peru |
| celownik (dative) | komu? czemu? | "dzięki …", "przeciw …", giving to | Polsce | Niemcom | Węgrom | Francji | Peru |
| biernik (accusative) | kogo? co? | the object ("wybierz …"), "na …" (to an island), "za …" | Polskę | Niemcy | Węgry | Francję | Peru |
| narzędnik (instrumental) | z kim? z czym? | "z …" (with), "graniczy z …", "między … a …", "przed …", "nad …", "pod …" | Polską | Niemcami | Węgrami | Francją | Peru |
| miejscownik (locative) | o kim? o czym? | "w …", "na …" (in), "o …" (about), "po …" | Polsce | Niemczech | Węgrzech | Francji | Peru |

### How a translation picks the case

A placeholder that holds a country (`{country}`, `{a}`, `{b}`, `{target}`,
`{answer}`…) gets the **nominative**, the name as shown, whichever function
fills it (`nameOf()`, `countryName()` or `nameIn()`/`caseOf()`). Ask for
another case with the placeholder's form:

| You write | You get |
| --- | --- |
| `{country}` | Polska, Niemcy, Węgry |
| `{country:gen}` | Polski, Niemiec, Węgier |
| `{country:dat}` | Polsce, Niemcom, Węgrom |
| `{country:acc}` | Polskę, Niemcy, Węgry |
| `{country:ins}` | Polską, Niemcami, Węgrami |
| `{country:loc}` | Polsce, Niemczech, Węgrzech |

`fill()` (`index.ts`) looks the value up in the Polish pack's `cases`
(`pl/places.ts`, made from `countryCase.ts → PL`, every country plus Anglia,
Szkocja, Walia and Irlandia Północna) and leaves any other value as it is
(a capital, a region, a player's name). So **use a form only where the value
is a country's name** (or a name you have added to `cases`); for anything
else let the name stand alone. The forms are `gen`, `dat`, `acc`, `ins`,
`loc` and nothing else, and only Polish may use them (tested).

The German comment beside a key ("// dative") names German's case, which
has nothing to do with Polish's: choose the case the Polish sentence needs.

### Prepositions: write "w", "do" and "z"; t() does the rest

Which preposition a country takes for "in" and "to" depends on the country,
so a translation writes the common one and `t()` fixes it once the
placeholders are in (`grammar.ts → prepositionsPolish`):

| You write | Polska | Węgry | Kuba | Francja | Włochy | Szwecja | Stany Zjednoczone |
| --- | --- | --- | --- | --- | --- | --- | --- |
| w {country:loc} (in) | w Polsce | na Węgrzech | na Kubie | we Francji | we Włoszech | w Szwecji | w Stanach Zjednoczonych |
| do {country:gen} (to) | do Polski | na Węgry | na Kubę | do Francji | do Włoch | do Szwecji | do Stanów Zjednoczonych |
| z {country:gen} (from) | z Polski | z Węgier | z Kuby | z Francji | z Włoch | ze Szwecji | ze Stanów Zjednoczonych |
| z {country:ins} (with) | z Polską | z Węgrami | z Kubą | z Francją | z Włochami | ze Szwecją | ze Stanami Zjednoczonymi |

- **"na" for "in" and "to"**: islands and island states (na Kubie, na
  Malcie, na Cyprze, na Islandii, na Filipinach, na Madagaskarze, na Haiti,
  na Jamajce, na Sri Lance, na Tajwanie, na Fidżi, na Malediwach, na
  Seszelach, na Wyspach Marshalla…), the neighbours that keep it by tradition
  (na Węgrzech, na Ukrainie, na Słowacji, na Litwie, na Łotwie, na
  Białorusi) and the Wybrzeże Kości Słoniowej (a coast). `countryCase.ts → PL`
  marks each one; `grammar.ts → PL_ON` lists the same ones (tested). Not
  every island: "w Irlandii", "w Wielkiej Brytanii", "w Japonii", "w
  Indonezji", "w Nowej Zelandii", "w Singapurze", "w Bahrajnie".
- **"we"** before a name starting with W or F and a consonant (we Francji,
  we Włoszech); **"ze"** before S, Z, Ś, Ź, Ż or Sz and a consonant (ze
  Szwecji, ze Szwajcarii, ze Słowacji, ze Stanów Zjednoczonych, ze Sri
  Lanki, ze Zjednoczonych Emiratów Arabskich). `t()` does both, for any
  name: "ze Szkocji" too.
- So **never write "na", "we" or "ze" before a placeholder yourself**, and
  write "do" for "to" even when you know the country takes "na".
- A sentence's start keeps its capital: "W {country:loc} …" → "Na
  Węgrzech …", "We Francji …".
- Other prepositions need nothing: "o {country:loc}" (about), "dla
  {country:gen}", "obok {country:gen}", "między {a:ins} a {b:ins}" ("między
  Francją a Niemcami"), "od {country:gen}" ("większa od Francji").

### Rules

- **Let the name stand alone where you can**, as every language does:
  „Flaga: {country}”, „Odpowiedź: {country}”, „{country}: flaga ma…”. It's
  never wrong.
- **Never make one country the subject of a verb or an adjective on its
  own.** Plural names change the verb (Niemcy są, Stany Zjednoczone mają,
  Filipiny leżą), and the gender changes the adjective and the past tense
  (Polska była, Meksyk był, Peru było). „{a} i {b} graniczą ze sobą” is
  fine (two are plural); „{country} jest mała” is not; „To państwo jest
  małe” is.
- Comparisons use "od" + genitive or "niż" + nominative: „większa od
  {country:gen}”, „większa niż {country}” (the subject, "ta flaga" or "ten
  kraj", carries the gender).
- The same goes for names written into your text (facts, tips, overviews):
  each in its case and with its preposition as `countryCase.ts → PL` has it
  ("flaga Czadu", "na Kubie", "w Hondurasie", "we Francji", "na Fidżi").
- US states, Canadian provinces, other regions and capitals decline too
  ("w Teksasie", "w Kalifornii", "w Quebecu", "w Warszawie") but have no
  forms in the pack: they stand alone („{state}: flaga stanu”), or add the
  name's forms to `cases` in `pl/places.ts` first.
- Usernames never decline: „od użytkownika {name}”, „Profil: {name}”.

### A name in bold or in a link: tr()

A line drawn with `tr()` (`react.tsx`) holds React elements in some
placeholders: a country's name in bold ("Narysuj z pamięci flagę **Włoch**"),
a link, a styled number. Write the form as for any placeholder: when the
element wraps nothing but a name (`<b>{country}</b>`), `tr()` gives that name
its form and `t()` its preposition before the element goes round it, so
„Jeden szczegół flagi {country:gen} jest błędny.” reads „Jeden szczegół
flagi **Włoch** jest błędny.”, never „flagi **Włochy**”, and „w
{country:loc}” reads „na **Węgrzech**” (tested: "tr() gives a bold country
its form…"). An element that wraps more than plain text (a link with an
icon, a number with markup) has no forms: let it stand alone („Obraz:
{link}”, „Rozświetlone kraje: {n} / {total}”).

## Plurals

Polish has three forms for counts, and `t()` picks them with
`Intl.PluralRules("pl")`:

| Form | Counts | Example |
| --- | --- | --- |
| one | 1 | 1 flaga, 1 gra, 1 dzień |
| few | 2–4, 22–24, 32–34… (not 12–14) | 2 flagi, 23 gry, 4 dni |
| many | 0, 5–21, 25–31, 112… | 0 flag, 5 gier, 12 dni, 25 flag |

Write every plural with `plural(one, few, many)` from `types.ts`:

```ts
"{n} flags": plural("{n} flaga", "{n} flagi", "{n} flag"),
"{n} guesses left": plural("Została {n} próba", "Zostały {n} próby", "Zostało {n} prób"),
```

- `plural()` also fills `other`, the form Intl gives fractions ("1,5
  flagi"), with the `few` form; a count is never a fraction. The test checks
  every Polish plural has one, few, many and other.
- The verb and adjective agree too: "Czeka na ciebie 1 gra", "Czekają na
  ciebie 3 gry", "Czeka na ciebie 5 gier" (5 and up take a singular neuter
  verb: "zostało", "czeka").
- A `one` form may leave out `{n}` ("Ostatni dzień" for "Last {n} days").
- Zero takes `many` ("0 flag", "0 dni z rzędu"), as Intl has it: no
  `PLURAL_OF_ZERO`.
- `{n}` may hold a number num() has written (`{ n: num(1145) }`): `t()`
  reads the whole number back and picks by it („1145 flag”, „1142 flagi”).
  A key whose count is in another placeholder (`{count}`, `{shown}`) gets
  `other` unless the call also passes `n`: write it so no noun
  has to agree ("Gry: {count}", "Poznane flagi: {learned} z {total}", "{n}
  z {total} pól": "z" takes the genitive plural whatever the count). A
  `plural()` entry is also right for an English plain string that has `{n}`:
  `t()` picks by `n` whenever the call passes a number.
- After "z" in a tally ("3 z 9") the noun is genitive plural: "3 z 9 pól",
  "7 z 10 flag".

## The shared result

What a player shares (utils/resultShare.ts) is Polish too: „🌍 Globalio ·
Gra dnia · 1 gru 2026”, „7/10 · 1240 pkt” (the number as the player's
region writes it) and the game's details. The link stays as it is.

## Country names

From the browser's `Intl.DisplayNames("pl")`, with overrides in
`pl/places.ts` (each with its reason). The rule: the short name the
Komisja Standaryzacji Nazw Geograficznych gives (KSNG, "Urzędowe nazwy
państw i terytoriów niesamodzielnych"), which the MSZ, atlases and the
press follow; official, older and other forms are still accepted when typed.
Typed answers ignore case, accents, hyphens and spaces, and take ł as l
(Węgry = Wegry, Łotwa = Lotwa, Wybrzeże Kości Słoniowej = Wybrzeze Kosci
Sloniowej); the English name always counts.

Decisions:

- **Wielka Brytania**, not Zjednoczone Królestwo. KSNG's short name, and what
  the press, sport and everyday speech say; Zjednoczone Królestwo (the
  official form's start), Anglia and UK are accepted.
- **Holandia**, not Niderlandy. Niderlandy is the official form (Królestwo
  Niderlandów) and the Dutch government's preference since 2020, but Polish
  usage, sport and the atlases say Holandia; Niderlandy is accepted.
- **Czechy**, not Czechia or Republika Czeska (both accepted).
- **DR Konga** for the Democratic Republic (too long in full for a button;
  never declines) and **Republika Konga** for its neighbour (Kongo accepted),
  as German and Italian keep the two apart.
- **Wybrzeże Kości Słoniowej**, never Côte d’Ivoire (accepted); "na
  Wybrzeżu Kości Słoniowej".
- **Mjanma** (KSNG), Birma and Myanmar accepted.
- **Republika Zielonego Przylądka**, **Republika Południowej Afryki** and
  **Wyspy Świętego Tomasza i Książęca**: KSNG's short names, long as they are
  (RPA, Wyspy Zielonego Przylądka and São Tomé i Príncipe accepted).
- **Dominikana** (KSNG's short name; Republika Dominikańska accepted) and
  **Dominika** are two countries; check which one a line means.
- **Salwador** (El Salvador accepted), **Watykan**, **Andora** (one r).

| Code | Shown | Why not the browser's |
| --- | --- | --- |
| CD | DR Konga | browser: "Demokratyczna Republika Konga", too long |
| CG | Republika Konga | browser: "Kongo"; keeps it apart from its neighbour |
| CI | Wybrzeże Kości Słoniowej | browser: "Côte d’Ivoire" |
| MM | Mjanma | browser: "Mjanma (Birma)", too long |
| PS | Palestyna | browser: "Terytoria Palestyńskie" |
| XK | Kosowo | not ISO: some browsers have none |
| CZ, MK, SZ, BY, TR, TL, KG, KZ, MD, SS, AD, VA, CV, ZA, ST, GB, NL, DO, SV | Czechy, Macedonia Północna, Eswatini, Białoruś, Turcja, Timor Wschodni, Kirgistan, Kazachstan, Mołdawia, Sudan Południowy, Andora, Watykan, Republika Zielonego Przylądka, Republika Południowej Afryki, Wyspy Świętego Tomasza i Książęca, Wielka Brytania, Holandia, Dominikana, Salwador | pinned: the browser's today, but older or newer ones may differ (Republika Czeska, Macedonia, Suazi, Türkiye…: accepted when typed), and the cases in `countryCase.ts → PL` are keyed by the name shown |

Every country's forms, gender and prepositions: `countryCase.ts → PL`.
Plural names (gender "p"): Niemcy, Czechy, Węgry, Włochy, Chiny, Indie,
Stany Zjednoczone, Zjednoczone Emiraty Arabskie, Filipiny, Malediwy, Komory,
Seszele, Bahamy, Wyspy Marshalla, Wyspy Salomona, Wyspy Świętego Tomasza i
Książęca, Saint Vincent i Grenadyny. Names that never change (neuter):
Peru, Chile, Togo, Monako, San Marino, Burundi, Malawi, Mali, Lesotho,
Dżibuti, Eswatini, Sierra Leone, Zimbabwe, Brunei, Belize, Haiti, Fidżi,
Kiribati, Nauru, Palau, Samoa, Tonga, Tuvalu, Vanuatu, Saint Kitts i Nevis
(and Saint Lucia, feminine; DR Konga, whose "Demokratyczna Republika" is
only abbreviated).

Places: Anglia, Szkocja, Walia, Irlandia Północna (with their forms in
`cases`); Falklandy, Grenlandia, Wyspy Owcze, Portoryko, Polinezja
Francuska, Nowa Kaledonia, Reunion, Gujana Francuska, Martynika, Gwadelupa,
Majotta, Bermudy, Kajmany, Wyspa Man, Hongkong (one word), Makau and the
others in `pl/places.ts`; Gibraltar, Jersey, Guernsey, Aruba, Curaçao, Guam
and Niue are the same as in English.

Capitals with a Polish name: Warszawa, Londyn, Paryż, Wiedeń, Rzym, Praga,
Ateny, Bruksela, Kopenhaga, Lizbona, Moskwa, Kijów, Mińsk, Wilno, Ryga, Zagrzeb, Budapeszt,
Bukareszt, Belgrad, Bratysława, Lublana, Sztokholm, Berno, Kiszyniów,
Nikozja, Sarajewo, Prisztina, Luksemburg, Monako, Watykan, Algier, Kair,
Trypolis, Chartum, Addis Abeba, Mogadiszu, Akra, Konakry, Kinszasa, Jaunde,
Ndżamena, Nawakszut, Niamej, Wagadugu, Sri Dźajawardanapura Kotte, Abudża, Dżuba, Pekin, Tokio, Seul, Pjongjang,
Tajpej, Nowe Delhi, Dżakarta, Katmandu, Ułan Bator, Erywań, Biszkek,
Duszanbe, Aszchabad, Taszkent, Wientian, Teheran, Bagdad, Damaszek, Bejrut,
Jerozolima, Rijad, Maskat, Abu Zabi, Sana, Kuwejt, Waszyngton, Meksyk (the
city too), Hawana, Gwatemala, Panama, San José, Asunción, Brasília,
Port-of-Spain, Tarawa Południowa, Nuku’alofa; Reykjavík, Lomé and São Tomé
with their accents. Victoria (the Seychelles') has no entry: a capital's
name also names the cities and regions spelt like it, and Australia's
state is Wiktoria while Canada's city is Victoria.

Subdivisions and cities: a state, province or city with a standard Polish
name gets it (Bawaria, Saksonia, Dolna Saksonia, Nadrenia
Północna-Westfalia, Katalonia, Andaluzja, Kraj Basków, Kalifornia, Floryda,
Georgia, Karolina Północna, Kolumbia Brytyjska, Nowa Szkocja,
Nowa Fundlandia, Quebec; Monachium, Kolonia, Akwizgran, Frankfurt,
Norymberga, Genewa, Bazylea, Zurych, Sewilla, Saragossa, Antwerpia, Brugia,
Gandawa, Nowy Orlean, Kapsztad, Nowy Jork, Wenecja, Mediolan, Neapol,
Florencja, Turyn, Genua…). They reach the screen through `regionName()` and
`cityName()` (`places.ts`), and the test lets Polish add a key German
doesn't have when it is such a name from the data. A name the same as the
English needs no entry. Patterns:

- Russia's oblasts and krais: „obwód moskiewski”, „Kraj Krasnodarski”;
  republics by their Polish names (Dagestan, Tatarstan, Czeczenia).
  Ukraine's regions: „obwód charkowski”.
- Directions in a region's name: "North X" → "X Północna/Północny"
  (Karolina Północna), "South X" → "X Południowa", "West X" → "X Zachodnia"
  (Jawa Zachodnia), "East X" → "X Wschodnia", "Central X" → "X Środkowa".
  On their own: północ, południe, wschód, zachód, środek.
- A region and a city of one English name: "Valencia (region)" →
  „Wspólnota Walencka” while the city is Walencja; "Hue (city)" → „Huế”.
- Abroad's cities answer in Polish names (Wenecja, Kolonia, Londyn, Pekin)
  from Wikidata's Polish labels and the dictionary; rounds that show a Polish
  name, or one a letter off it, never come up. If Wikidata gives a Polish
  label Polish players don't use, add it to `utils/citiesAbroad.ts →
  NOT_OURS.pl`.
- Language names start a label, so they're capitalised there (Niemiecki,
  Mandaryński, Hindi, Suahili, Tagalski, Hausa, Joruba, Keczua); in running
  text they're lower case („mandaryński”). Families agree with "języki"
  (plural): „Romańskie · Indoeuropejskie”.

## Terms the translators settled

The translators of the parts settled these while they worked; they're in the
dictionary already. Reuse them.

| English | Polish | Where |
| --- | --- | --- |
| Shuffle (a button) | Tasuj | Flag Studio's toolbar, Connections |
| Counties & Towns (Flag Map's places in the Codex) | Powiaty i gminy | „Powiaty i gminy · {n}”; "{n} flags of counties, municipalities and towns" → „Flagi powiatów, gmin i miast: {n}” |
| Unincorporated area (Flag Map) | obszar niemunicypalny | as Polish Wikipedia names the US's |
| Explore | „Odkrywaj flagi” (in quotes in a sentence) | like → polubić, likes → polubienia („Polubienia: {count}”), a post → wpis, report → zgłosić / zgłoszenie, take down → zdjąć; tabs Tydzień / Ogółem / Nowe / Zgłoszone; "Flag by {name}" → „Flaga użytkownika {name}”; Remix → „Przerób w Studiu flag” |
| Flag Grid's rules | Z czerwienią, Z bielą, Z niebieskim, Z gwiazdą, Ze zwierzęciem, Bez czerwieni, Herb lub godło, Roślina lub drzewo, Trójkąt przy drzewcu, Ukośny pas, Tylko dwa kolory, Cztery kolory lub więcej, Bez dostępu do morza, Państwo wyspiarskie, Ponad 50 mln mieszkańców | quoted in a sentence: „Podaj kraj, który pasuje do „{row}” i „{col}”.”; a square: pole ("3 z 9 pól"); rarity: rzadkość; why a guess fails: „{country}: poza Europą”, „Flaga {country:gen} nie ma czerwieni” |
| Flag features (Flag Identifier, Flag DNA) | Rodzaj / Kształt / Kolory / Szczegóły; the list: Wyniki | „Krok 1 z 4”; fits → pasować („Pasuje {count} flag”); close → podobne; colours are the adjective, as after "kolor" („czerwony”, „błękitny”) |
| Spot the Error | Podrobiona / Prawdziwa; „Znaleziono!” / „Nie całkiem”; „Zatwierdź →” | the parts: Lewy / Środkowy / Prawy / Górny / Dolny pas, Drugi / Trzeci / Czwarty pas, Tło, Krzyż, Zewnętrzny / Wewnętrzny krzyż; a wrong colour: „{part}: właściwy kolor to {right}, nie {wrong}.”; the hoist side "w stronę drzewca", the fly "w stronę swobodnego końca", dead centre "dokładnie pośrodku"; Flag Forgery's reasons are the same sentences |
| Flag Gacha | losowanie / losować | „Losuj flagę”, „Losuj jeszcze raz”, „Jedno darmowe losowanie dziennie”, „losowania w prezencie”, „dodatkowe losowania”; a spare: duplikat; trade: wymienić („Wymień {n} duplikatów na flagę”); an album: album; a set: zestaw („Odznaki za zestawy”); collected: „zebrano {n} z {total}”; rarities Zwykła / Rzadka / Legendarna, „nowa”, „duplikat”, „z wymiany” |
| Score 20 in … | Zdobądź 20 pkt w … | achievements |
| Play {n} games | Rozegraj {n} gier | "zagraj" takes "w" + the game |
| Decade ({decade}s) | ok. {decade} | see Typography |

**Codex territories** (Territories & Dependencies → „Terytoria zależne”;
data/territories.ts): Crown Dependency → Dependencja Korony; British Overseas
Territory → Brytyjskie terytorium zamorskie; Constituent country → Kraj
autonomiczny (the Kingdom of the Netherlands' and Denmark's; the UK's four
are „Kraje składowe”, Constituent Nations); Special municipality → Gmina
specjalna; Overseas collectivity → Wspólnota zamorska; Sui generis
collectivity → Wspólnota sui generis; Overseas department & region →
Departament i region zamorski; Unincorporated territory → Terytorium
nieinkorporowane; Commonwealth (unincorporated territory) → Commonwealth
(terytorium nieinkorporowane); Autonomous territory → Terytorium
autonomiczne; Associated state → Państwo stowarzyszone; Dependent territory
→ Terytorium zależne; External territory → Terytorium zewnętrzne; Special
Administrative Region → Specjalny region administracyjny. Plurals the same
way (Dependencje Korony, Brytyjskie terytoria zamorskie, Kraje autonomiczne).
Subdivisions → Regiony; "Council areas" (Scotland) → Okręgi; "Counties"
(the UK's, Ireland's) → Hrabstwa.

**Subdivision types** (the Codex's and Flag Map's groups and counts, as
Polish atlases and Wikipedia name each country's):

| English | Polish | Countries |
| --- | --- | --- |
| Voivodeships | województwa („16 województw”); one by the adjective Poles name it by, capitalised as a name: „Mazowieckie”, „Dolnośląskie”, „Kujawsko-Pomorskie”, „Warmińsko-Mazurskie” (each part of a compound); in running text „województwo mazowieckie” | Poland |
| Oblasts | obwody („27 obwodów”); one: „Obwód moskiewski”, „Obwód kijowski”, „Obwód miński” | Russia, Ukraine, Belarus, Kazakhstan, Kyrgyzstan |
| Krais | kraje; one: „Kraj Krasnodarski”, „Kraj Ałtajski” (both words capitalised, as Polish writes the name) | Russia |
| Autonomous okrugs | okręgi autonomiczne; one: „Okręg Nieniecki”, „Okręg Chanty-Mansyjski (Jugra)” | Russia |
| Governorates | muhafazy („27 muhafaz”) | Egypt, Syria, Iraq, Jordan… |
| Counties (Croatia) | żupanie („21 żupanii”); one: „Żupania zagrzebska” | Croatia |
| Counties (Hungary) | komitaty („20 komitatów”) | Hungary |
| Counties (Romania, Norway, Albania…) | okręgi („42 okręgi”) | where Polish atlases say "okręg" |
| Counties (Sweden) | regiony („21 regionów”) | Sweden's län |
| Counties (Estonia) | prowincje („15 prowincji”) | Estonia's maakonnad |
| Counties (UK, Ireland, Kenya, Liberia…) | hrabstwa („47 hrabstw”) | |
| Prefectures | prefektury | Japan |
| Departments | departamenty | France's, Latin America's |
| Districts | dystrykty (okręgi where the country's own word means one) | |
| Parishes | parafie | Andorra, Barbados, Jamaica… |
| Emirates | emiraty | the UAE |
| Municipalities | gminy; China's four „Miasta na prawach prowincji” | |
| Länder | kraje związkowe; the achievement „Wszystkie 16 landów” | Germany, Austria |

Region names: a type word that is part of the name takes a capital when the
rest is a noun or the name is fixed ("Kraj Krasnodarski", "Okręg
Nieniecki", "Terytorium Północne", "Region Stołeczny Brukseli",
"Żydowski Obwód Autonomiczny"), and a small letter before an adjective in
running text ("obwód moskiewski", "województwo mazowieckie", "żupania
zagrzebska"; a voivodeship by its adjective alone is a name: „Mazowieckie”); as a label it starts with a capital, like any label („Obwód
moskiewski”).

**Achievements** (games-e.ts; the name a title, the line under it an
imperative): First expedition → Pierwsza wyprawa; Flawless day →
Bezbłędny dzień; Regular → Stały bywalec; Week / Month of flags → Tydzień /
Miesiąc z flagami; Fifty flags → Pięćdziesiąt flag; Centurion → Centurion;
Atlas complete → Pełny atlas; First crown → Pierwsza korona; Crowned
everywhere → Korony wszędzie; Flagle solved → Flagle rozwiązane; Sharp eye
→ Wprawne oko; Flagle Master → Mistrz Flagle; Bot spotter → Łowca botów;
Real or Bot Master → Pogromca botów; Well traveled → Obieżyświat; Cities
Abroad Master → Mistrz obcych miast; First fusion → Pierwsza fuzja; Fusion
Master → Mistrz fuzji; Connected → Połączono; Perfect Connections →
Perfekcyjne Connections; Survivor → Przetrwanie; Iron will → Żelazna wola;
Forgery Expert → Ekspert od fałszerstw; Tile master → Mistrz kafelków; Flag
designer → Projektant flag; Seasoned player → Wytrawny gracz; Collector →
Kolekcjoner; Around the world → Dookoła świata; the Gacha albums' (Cała
Afryka, Obie Ameryki, Przez całą Azję, Wielka podróż po Europie, Na
rozstajach, Z wyspy na wyspę, Wszystkie 50 stanów, Od oceanu do oceanu do
oceanu, Od Baja po Jukatan, Dwadzieścia siedem gwiazd, Wszystkie 16 landów,
Każdy zakątek Hiszpanii, Wszystkie 47 prefektur, Na antypodach). "Master" is
„Mistrz …” (or „Pogromca …” where „Mistrz” would repeat). Unlocked:
„Odblokowano osiągnięcie”.

**Language families** agree with "języki" (plural, the noun left out) and
are capitalised as a label part: Romańskie · Indoeuropejskie, Germańskie,
Słowiańskie, Semickie, Chińsko-tybetańskie, Austronezyjskie, Drawidyjskie,
Tureckie, Uralskie; the creoles' bases lower case after it („Kreolskie · na
bazie francuskiego”); "Language isolate" → „Język izolowany” (singular: one
language). A language's own name is singular and masculine („Niemiecki”,
„Mandaryński”), or a noun („Łacina”, „Hindi”, „Suahili”).

## Content decisions

Record here every call on a fact's wording, a name or a sensitive term. The
French and Italian glossaries' decisions on facts hold for Polish too (the
Nobel Prizes in Stockholm and the Peace Prize in Oslo; Guinea-Bissau's
independence in 1973, recognised in 1974; Bolivia's lithium resources, not
reserves).

- Poland's own flag and emblem: "biało-czerwona" (the flag, as Poles call
  it), "godło Polski" (the White Eagle, Orzeł Biały). Facts about Poland are
  read by people who know them: check each one twice.
- Pride flags as Polish LGBTQ+ groups name them (flaga biseksualna, flaga
  transpłciowa, flaga lesbijska…); check each with the community's own
  Polish name.
- The Roma in a census note: „Romowie”.

## For the translators

- Your part must end with **exactly the keys of its German counterpart**
  (the test lists what's missing or extra) and the same `screens`. Copy the
  German file's keys in their order and comments, then translate from the
  English, using the other languages to see how a tricky line was solved.
  None of them declines, so for a country in a sentence follow this glossary,
  not them.
- Never touch `pl.ts` (the shell): a key there is already translated, and a
  part may not repeat it.
- A key in two parts must read the same in both: check the other parts'
  files before translating a shared one ("Next →", "See results", "Best
  {n}", "Easy").
- Keep every placeholder (`{n}`, `{country}`); a form (`{country:gen}`) is
  the same placeholder. Every plural is `plural(one, few, many)`.
- **Typography is tested**: „…” for quotes, " – " for a dash, no space
  before : ; ! ? %. Run `npm test` before you hand over; the test "Polish
  typography" names each string that misses one.
- For every `{country}`, `{a}`, `{b}`, `{target}`: is the value a country's
  name? Then choose: stand alone, or a form (`:gen`, `:loc`…) with "w", "do"
  or "z" written plainly. Anything else (a capital, a region, a player):
  stand alone.
- No gendered "ty": read each line for a past tense or adjective about the
  player.
- Facts must stay true: numbers, dates and names as in the English; Polish
  country and capital names from `pl/places.ts`, their forms and
  prepositions from `countryCase.ts → PL`.
- Check your screens at 320px with `?lang=pl` (the test site, or `npx vite`
  locally): Polish is about a quarter longer than English, and its long
  words don't wrap.
- Translate the meaning and the tone, not the words: a game's line should
  read as if it were written in Polish.

## Open questions

- **"Na Ukrainie" or "w Ukrainie".** Decided at launch: "na Ukrainie", the
  traditional form and still the commoner one in books, schools and most of
  the press; since 2022 many outlets, the government and Ukrainians
  themselves prefer "w Ukrainie", and the Rada Języka Polskiego accepts
  both. Revisit if usage moves: it's one line in `countryCase.ts → PL` and
  one in `grammar.ts → PL_ON`.
- **Holandia or Niderlandy; Wielka Brytania or Zjednoczone Królestwo.** See
  Country names: we follow usage over the official forms.
- **Codex's forms.** "w Codeksie" follows PWN's rule for foreign names in x;
  some players may expect "w Codexie" or an undeclined "Codex". Check with a
  Polish reader.
- **Samoa and Tonga.** We treat both as indeclinable ("na Samoa", "na
  Tonga"); some sources decline them ("na Tondze"). Kept simple.
- **Timor Wschodni and Bahrajn**: "w" (as the press writes them for the
  states), though both are islands.
- **"na Kosowie" or "w Kosowie".** We write "w Kosowie" (KSNG, the press);
  "na Kosowie" is also heard.
- **Age for an account.** The Polish says "co najmniej 13 lat", as the
  English does. Poland keeps the GDPR's default age of digital consent, 16
  (art. 8 RODO): check whether the sign-in rule should differ for players
  there.
