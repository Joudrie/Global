// Polish strings for batch E of the game screens: Flagle, Connections,
// Flag Forgery; Abroad (Countries and Cities), Native Names, Demonyms; the
// Codex's entries (a country's page, its flag history, cities, coats of arms,
// the Mega Codex); the Quest log and the achievements (their names and how-to
// text), the achievement toast, Patch notes, Supporter, Restore and the ad
// label.
//
// Exactly the keys of ../de/games-e.ts and the same `screens`. What stays
// English, on purpose: Connections' puzzles (their group names and wordplay
// are built on the English names), Demonyms' words (the game asks for the
// English word, and its lines say „po angielsku”), and the long data texts
// (the Codex's histories, the changelog). Abroad and Native Names take Polish
// answers ("Allemagne → Niemcy"; the English still counts). A {country} here
// is the name as shown: it stands alone ("Flaga: {country}", "Stolica · kraj:
// {country}", which may hold two names joined by " / ") or takes its case
// ("flag państwowych {country:gen}"); {name}, {place} and {city} are regions,
// cities and places, which have no forms, so they stand after a colon.
// Connections' tone words are feminine adjectives for „Grupa {tone}”. Keys
// shared with games-a … games-d (Spot the Error's explanations, "Rekord: {n}",
// "Łatwy"…) read the same there. The ad label is "Reklama". Plurals:
// plural(one, few, many) from ../types. Rules and names: ../README.md and
// ../glossary-pl.md.
import type { PackPart } from "../types"
import { plural } from "../types"

const part: PackPart = {
  messages: {
    // ── Flagle (FlagleScreen) ────────────────────────────────────────────────
    "match": "zgadza się",
    "partial colors": "kolory częściowo",
    "no match": "nie zgadza się",
    "Colors": "Kolory",
    "Horizontal stripes": "Poziome pasy",
    "Vertical stripes": "Pionowe pasy",
    "Cross": "Krzyż",
    "Star": "Gwiazda",
    "Crescent": "Półksiężyc",
    "Emblem": "Godło",
    "Region": "Region",
    "{country}: {clues}.": "{country}: {clues}.",
    "{label} {word}": "{label}: {word}",
    "{label}: {word}": "{label}: {word}",
    "Daily flag puzzle": "Codzienna zagadka z flagą",
    "Type a country": "Wpisz kraj",
    "Guess a country…": "Zgadnij kraj…",
    "Solved in {n}": plural("Rozwiązane w {n} próbie", "Rozwiązane w {n} próbach", "Rozwiązane w {n} próbach"),
    "Out of guesses": "Koniec prób",
    "New flag every day · come back tomorrow": "Codziennie nowa flaga · wróć jutro",

    // ── Connections (ConnectionsScreen, utils/connections, connectionsTiles).
    //    The puzzles stay English: tiles, group names and their wordplay. ──
    "in {n} days": plural("za {n} dzień", "za {n} dni", "za {n} dni"),
    "in {h}h {m}m": "za {h} godz. {m} min",
    "in {m}m": "za {m} min",
    "Puzzle #{n} arrives tomorrow, {countdown}.": "Łamigłówka nr {n} pojawi się jutro, {countdown}.",
    "Puzzle #{n} arrives on {date}, {countdown}.": "Łamigłówka nr {n} pojawi się {date}, {countdown}.",
    "ocher": "ochrowa",
    "sage": "szałwiowa",
    "slate": "łupkowa",
    "plum": "śliwkowa",
    "capital": "stolica",
    "local name": "nazwa rodzima",
    "Already guessed.": "To już było.",
    "One away.": "Jeden kafelek nie pasuje.",
    "Not a group.": "To nie jest grupa.",
    "The marked flag is in that group.": "Zaznaczona flaga należy do tej grupy.",
    "{tile} is in that group.": "„{tile}” należy do tej grupy.",
    "Beta · a new puzzle every two weeks": "Beta · nowa łamigłówka co dwa tygodnie",
    "No.": "Nr",
    "{beta} · Connections is still being tuned, so for now a new puzzle comes every two weeks. A group that doesn’t fit? {tell}.":
      "{beta} · Connections wciąż dopracowujemy, więc na razie nowa łamigłówka pojawia się co dwa tygodnie. Któraś grupa nie pasuje? {tell}.",
    "Tell us": "Napisz do nas",
    "Find four groups of four. A tile shows a country, its capital, its flag or its own name for itself, and each group is all one kind.":
      "Znajdź cztery grupy po cztery. Kafelek pokazuje kraj, jego stolicę, flagę albo nazwę w jego własnym języku, a każda grupa ma jedną wspólną cechę. Łamigłówki są na razie po angielsku.",
    "{tone} group: {name}. Flags of {answers}. {why}": "Grupa {tone}: {name}. Flagi: {answers}. {why}",
    "{tone} group: {name}. {answers}. {why}": "Grupa {tone}: {name}. {answers}. {why}",
    "Hint: one group is {name}": "Wskazówka: jedna z grup to {name}",
    "Tiles": "Kafelki",
    "{tile} (hinted)": "{tile} (wskazany)",
    "Mistakes left:": "Pozostałe błędy:",
    "Deselect all": "Odznacz wszystko",
    "Submit": "Zatwierdź",
    "Hint ({n} left)": "Wskazówka (zostało: {n})",
    "No hints left": "Brak wskazówek",
    "Hints are free: the first names a group, the next two each mark one of its tiles.":
      "Wskazówki są darmowe: pierwsza podaje nazwę grupy, a dwie kolejne zaznaczają po jednym z jej kafelków.",
    "Perfect": "Perfekcyjnie",
    "Solved": "Rozwiązane",
    "Out of mistakes": "Za dużo błędów",
    "All four groups with {n} mistakes and no hints.":
      plural("Wszystkie cztery grupy z {n} błędem i bez wskazówek.", "Wszystkie cztery grupy z {n} błędami i bez wskazówek.", "Wszystkie cztery grupy z {n} błędami i bez wskazówek."),
    "All four groups with {n} mistakes and 1 hint.":
      plural("Wszystkie cztery grupy z {n} błędem i 1 wskazówką.", "Wszystkie cztery grupy z {n} błędami i 1 wskazówką.", "Wszystkie cztery grupy z {n} błędami i 1 wskazówką."),
    "All four groups with {n} mistakes and {hints} hints.":
      plural("Wszystkie cztery grupy z {n} błędem i {hints} wskazówkami.", "Wszystkie cztery grupy z {n} błędami i {hints} wskazówkami.", "Wszystkie cztery grupy z {n} błędami i {hints} wskazówkami."),
    "You found {n} of 4 groups.": "Znalezione grupy: {n} z 4.",
    "You found {n} of 4 groups, using 1 hint.": "Znalezione grupy: {n} z 4, z 1 wskazówką.",
    "You found {n} of 4 groups, using {hints} hints.": "Znalezione grupy: {n} z 4, wskazówki: {hints}.",
    "The rest are shown above.": "Pozostałe widać powyżej.",
    "Your guesses, one row each": "Twoje próby, każda w osobnym wierszu",
    "Solved with {n} mistakes, no hints":
      plural("Rozwiązane z {n} błędem, bez wskazówek", "Rozwiązane z {n} błędami, bez wskazówek", "Rozwiązane z {n} błędami, bez wskazówek"),
    "Solved with {n} mistakes, 1 hint":
      plural("Rozwiązane z {n} błędem, 1 wskazówka", "Rozwiązane z {n} błędami, 1 wskazówka", "Rozwiązane z {n} błędami, 1 wskazówka"),
    "Solved with {n} mistakes, {hints} hints":
      plural("Rozwiązane z {n} błędem, wskazówki: {hints}", "Rozwiązane z {n} błędami, wskazówki: {hints}", "Rozwiązane z {n} błędami, wskazówki: {hints}"),
    "Found {n} of {size} groups, no hints": "Znalezione grupy: {n} z {size}, bez wskazówek",
    "Found {n} of {size} groups, 1 hint": "Znalezione grupy: {n} z {size}, 1 wskazówka",
    "Found {n} of {size} groups, {hints} hints": "Znalezione grupy: {n} z {size}, wskazówki: {hints}",
    "{name}, country": "{name}, kraj",
    "{name}, capital city": "{name}, stolica",
    "{name}, local name": "{name}, nazwa rodzima",
    "Flag of {country}": "Flaga: {country}",

    // ── Flag Forgery (ForgeryScreen; the forgeries in data/fakeFlags.ts) ─────
    "Doctored! {what}.": "Podrobiona! {what}.",
    "Fooled — {country} was doctored. {what}.": "Pomyłka – ta flaga była podrobiona: {country}. {what}.",
    "Correct — that was the real {country}.": "Dobrze – to była prawdziwa flaga: {country}.",
    "That was the genuine {country}.": "To była prawdziwa flaga: {country}.",
    "Round complete": "Runda ukończona",
    "{n}/{total} forgeries spotted": "Wykryte fałszerstwa: {n}/{total}",
    "Eagle eyes": "Sokole oko",
    "Sharp work": "Dobra robota",
    "Good try": "Niezła próba",
    "You spotted {n} of {total} forgeries": "Wykryte fałszerstwa: {n} z {total}",
    "Score": "Wynik",
    "Best": "Rekord",
    "The forgeries": "Fałszerstwa",
    "✓ caught": "✓ wykryta",
    "✗ fooled you": "✗ umknęła",
    "False alarms — these were genuine: {flags}": "Fałszywe alarmy – te flagi były prawdziwe: {flags}",
    "New round": "Nowa runda",
    "Card {i} / {total} · Best {best}": "Karta {i} / {total} · Rekord: {best}",
    "Doctored": "Podrobiona",
    "Correct": "Prawdziwa",
    "Correct flag": "Prawdziwa flaga",
    "Swipe {right} if the flag is correct, {left} if it's been doctored.":
      "Przesuń {right}, jeśli flaga jest prawdziwa, albo {left}, jeśli jest podrobiona.",
    "right": "w prawo",
    "left": "w lewo",
    // What was doctored (data/fakeFlags.ts: short, then reason). Spot the Error shows the reasons too.
    "The crest was centered": "Herb był na środku",
    "The coat of arms sits dead center — on the real flag it's offset toward the hoist.":
      "Herb jest dokładnie pośrodku – na prawdziwej fladze jest przesunięty w stronę drzewca.",
    "The stripes ran the wrong way": "Pasy biegły w złą stronę",
    "The blue–yellow–red bands run horizontally — Andorra's tricolor is vertical.":
      "Niebiesko-żółto-czerwone pasy biegną poziomo – trójkolorowa flaga Andory jest pionowa.",
    "The motto lost its E": "Z dewizy zniknęło E",
    "The banner reads ORDEM PROGRESSO — the real motto is ORDEM E PROGRESSO.":
      "Na wstędze widnieje ORDEM PROGRESSO – prawdziwa dewiza to ORDEM E PROGRESSO.",
    "St Patrick's saltire was missing": "Brakowało krzyża św. Patryka",
    "The Union Jack is missing the red St Patrick's saltire that represents Northern Ireland.":
      "Union Jack nie ma czerwonego krzyża świętego Patryka, który symbolizuje Irlandię Północną.",
    "A second star sneaked in": "Wkradła się druga gwiazda",
    "There's an extra star in the lower fly — the real flag has a single star, up by the hoist.":
      "Na dole przy swobodnym końcu jest dodatkowa gwiazda – prawdziwa flaga ma tylko jedną, u góry przy drzewcu.",
    "Green and red traded places": "Zieleń i czerwień zamieniły się miejscami",
    "The stripes run red–white–green — on the real flag, green leads at the hoist.":
      "Pasy idą w kolejności: czerwony, biały, zielony – na prawdziwej fladze zielony jest przy drzewcu.",
    "The star was filled in": "Gwiazda była wypełniona",
    "The pentagram is solid green — the real star is an interlaced outline with red showing through.":
      "Pentagram jest cały zielony – prawdziwa gwiazda to splecione kontury, przez które prześwituje czerwień.",
    "The white stripe switched sides": "Biały pas zmienił stronę",
    "The white stripe sits at the fly end — it belongs at the hoist, before the green.":
      "Biały pas jest przy swobodnym końcu – powinien być przy drzewcu, przed zielenią.",
    "A star went missing": "Zniknęła gwiazda",
    "Only two red stars — the new Syrian flag carries three.":
      "Tylko dwie czerwone gwiazdy – nowa flaga Syrii ma trzy.",
    "The star lost its tilt": "Gwiazda się wyprostowała",
    "The star sits perfectly upright — on the real flag it's turned on its side, with one point aimed straight at the crescent.":
      "Gwiazda stoi idealnie prosto – na prawdziwej fladze jest obrócona na bok, a jedno jej ramię celuje prosto w półksiężyc.",
    "Green and black traded places": "Zieleń i czerń zamieniły się miejscami",
    "The hoist and fly triangles are green — on the real flag they're black, with green top and bottom.":
      "Trójkąty przy drzewcu i przy swobodnym końcu są zielone – na prawdziwej fladze są czarne, a zieleń jest u góry i u dołu.",
    "Red and black swapped places": "Czerwień i czerń zamieniły się miejscami",
    "The bands run red–black–gold — Germany's tricolor is black on top, then red, then gold.":
      "Pasy idą w kolejności: czerwony, czarny, złoty – na fladze Niemiec u góry jest czarny, potem czerwony, potem złoty.",
    "The sun lost its face": "Słońce straciło twarz",
    "The Sun of May is a blank golden disc — the real sun wears a human face.":
      "Słońce Majowe to gładka złota tarcza – prawdziwe słońce ma ludzką twarz.",
    "The lone star gained a point": "Samotna gwiazda zyskała ramię",
    "The star has six points — Cuba's is a five-pointed star.":
      "Gwiazda ma sześć ramion – gwiazda Kuby jest pięcioramienna.",
    "The cross was centered": "Krzyż był na środku",
    "The cross sits dead center — Norway's Nordic cross is shifted toward the hoist.":
      "Krzyż jest dokładnie pośrodku – na fladze Norwegii krzyż skandynawski jest przesunięty w stronę drzewca.",
    "A fourth star crept in": "Wkradła się czwarta gwiazda",
    "The white roundel holds four stars — Burundi's carries three.":
      "W białym kole są cztery gwiazdy – na fladze Burundi są trzy.",
    "The taegeuk was flipped": "Taegeuk był odwrócony",
    "The central taegeuk shows blue over red — on the real flag the red half sits on top.":
      "Taegeuk pośrodku ma niebieską połowę nad czerwoną – na prawdziwej fladze czerwona połowa jest u góry.",
    "The red star was upside down": "Czerwona gwiazda była do góry nogami",
    "The star in the fly quarter points downward — on Panama's flag both stars stand upright.":
      "Gwiazda w ćwiartce przy swobodnym końcu jest skierowana w dół – na fladze Panamy obie gwiazdy stoją prosto.",
    "The canton was inverted": "Kanton miał odwrócone barwy",
    "The upper-hoist canton shows a blue cross on white — Greece flies a white cross on a blue field.":
      "W kantonie przy drzewcu jest niebieski krzyż na białym tle – flaga Grecji ma biały krzyż na niebieskim polu.",
    "The star slipped off the crescent": "Gwiazda zsunęła się z półksiężyca",
    "The star floats clear of the crescent — on Algeria's flag it nestles between the horns.":
      "Gwiazda jest odsunięta od półksiężyca – na fladze Algierii tkwi między jego rogami.",
    "A small star went missing": "Zniknęła mała gwiazda",
    "Only three small stars curve around the big one — China's flag has four.":
      "Tylko trzy małe gwiazdy układają się łukiem wokół dużej – flaga Chin ma cztery.",
    "The cross ran to the edges": "Krzyż sięgał krawędzi",
    "The white cross reaches the edges of the flag — Switzerland's cross stands free in the middle of the red field.":
      "Biały krzyż sięga krawędzi flagi – na fladze Szwajcarii krzyż stoi wolno pośrodku czerwonego pola.",
    "The wheel went missing": "Zniknęło koło",
    "The white band is empty — India's flag has the navy Ashoka Chakra, a 24-spoke wheel, in the middle.":
      "Biały pas jest pusty – flaga Indii ma pośrodku granatowe koło Aśoki (Ashoka Chakra) o 24 szprychach.",
    "The crescent faced the wrong way": "Półksiężyc patrzył w złą stronę",
    "The crescent opens toward the hoist, with the star on that side — on Tunisia's flag it opens toward the fly.":
      "Półksiężyc jest otwarty w stronę drzewca, z gwiazdą po tej stronie – na fladze Tunezji otwiera się w stronę swobodnego końca.",
    "The disc slid toward the hoist": "Koło zsunęło się ku drzewcu",
    "The red disc sits off to the hoist side — on Japan's flag it's dead center.":
      "Czerwone koło jest przesunięte w stronę drzewca – na fladze Japonii jest dokładnie pośrodku.",
    "The disc was centered": "Koło było na środku",
    "The red disc sits dead center — on Bangladesh's flag it's set a little toward the hoist, so it looks centered when the flag flies.":
      "Czerwone koło jest dokładnie pośrodku – na fladze Bangladeszu jest lekko przesunięte w stronę drzewca, by na wietrze wyglądało na wyśrodkowane.",
    "The maple leaf was upside down": "Liść klonu był do góry nogami",
    "The maple leaf hangs upside down, stem at the top — on Canada's flag the stem is at the bottom.":
      "Liść klonu jest odwrócony, ogonkiem do góry – na fladze Kanady ogonek jest na dole.",
    "The black star turned green": "Czarna gwiazda zrobiła się zielona",
    "The star in the gold band is green — Ghana's is the Black Star of Africa.":
      "Gwiazda w złotym pasie jest zielona – na fladze Ghany to Czarna Gwiazda Afryki.",
    "The pattern moved to the fly": "Ornament przeniósł się na swobodny koniec",
    "The gold ornament runs down the fly edge — on Kazakhstan's flag it hangs along the hoist.":
      "Złoty ornament biegnie wzdłuż swobodnego brzegu – na fladze Kazachstanu ciągnie się wzdłuż drzewca.",

    // ── Abroad, Native Names, Demonyms (AbroadScreen and its games) ──────────
    "Easy": "Łatwy",
    "Medium": "Średni",
    "Hard": "Trudny",
    "Type it": "Wpisz",
    "4 choices": "4 odpowiedzi",
    "{name} — {languages} for {place}": "{name} – {place} ({languages})",
    "Answer": "Odpowiedź",
    "Typing scores double. Small slips in spelling still count.":
      "Wpisywanie daje podwójne punkty. Drobne literówki są zaliczane.",
    "Difficulty · tap to start": "Poziom · dotknij, by zacząć",
    "Start {level}": "Start: {level}",
    "last played": "ostatnio grane",
    "best {n}": "rekord: {n}",
    "Best {n}": "Rekord: {n}",
    "Best —": "Rekord: –",
    "Last played": "Ostatnio grane",
    "{n} of {total} strikes": "Błędy: {n} z {total}",
    "Right — it's spelled {answer} · +{points}": "Dobrze – pisze się {answer} · +{points}",
    "Right · +{points}": "Dobrze · +{points}",
    "Which one? It's {answer}": "Które dokładnie? Odpowiedź: {answer}",
    "Almost — it's spelled {answer}": "Prawie – pisze się {answer}",
    "It's {answer}": "Odpowiedź: {answer}",
    "Third strike: game over.": "Trzeci błąd: koniec gry.",
    "Strike {n} of {total}.": "Błąd {n} z {total}.",
    "{level} · {n}/{total} right · {points} pts": "{level} · {n}/{total} dobrze · {points}\u00a0pkt",
    "Right answers": "Dobre odpowiedzi",
    "{name}, in {languages}": "{name}, język: {languages}",
    "Worth {n} points.": "Do zdobycia: {n} pkt.",
    "Check": "Sprawdź",
    "See results": "Zobacz wyniki",
    "in {languages}": "język: {languages}",
    "In Latin letters:": "Alfabetem łacińskim:",
    "Hint used": "Wskazówka wykorzystana",
    "Hint, for half points": "Wskazówka za połowę punktów",
    "Hint · half points": "Wskazówka · ½ pkt",
    "Results · {level} · {mode}": "Wyniki · {level} · {mode}",
    "{n} right": "Dobrze: {n}",
    "New best": "Nowy rekord!",
    "Ten right": "Dziesięć dobrych",
    "Three strikes": "Trzy błędy",
    "You made it: {n} points": plural("Udało się: {n} punkt", "Udało się: {n} punkty", "Udało się: {n} punktów"),
    "Out with {n} right": "Koniec gry · dobrze: {n}",
    "No strikes · best {best}": "Bez błędów · rekord: {best}",
    "{n} strikes · best {best}":
      plural("{n} błąd · rekord: {best}", "{n} błędy · rekord: {best}", "{n} błędów · rekord: {best}"),
    "{n} points · best {best}":
      plural("{n} punkt · rekord: {best}", "{n} punkty · rekord: {best}", "{n} punktów · rekord: {best}"),
    "You learned": "Do zapamiętania",
    "Right:": "Dobrze:",
    "Missed:": "Pominięte:",
    "is": "to",
    "Change difficulty": "Zmień poziom",
    // Abroad's two switches, Countries and Cities
    "Names of": "Nazwy",
    "Countries": "Kraje",
    "Cities": "Miasta",
    "Loading the countries…": "Ładowanie krajów…",
    "Loading the cities…": "Ładowanie miast…",
    "Countries Abroad": "Obce nazwy: kraje",
    "Cities Abroad": "Obce nazwy: miasta",
    "Name the country from its name in another language.": "Rozpoznaj kraj po jego nazwie w innym języku.",
    "Name the city from its name in another language.": "Rozpoznaj miasto po jego nazwie w innym języku.",
    "Get ten right before three strikes. The further a name strays from English, the more it's worth.":
      "Zdobądź dziesięć dobrych odpowiedzi, zanim popełnisz trzy błędy. Im bardziej obco brzmi nazwa, tym więcej jest warta.",
    "The country to name": "Kraj do odgadnięcia",
    "The city to name": "Miasto do odgadnięcia",
    "Out of countries": "Koniec krajów",
    "Out of cities": "Skończyły się miasta",
    "Choose the country in English": "Wybierz kraj",
    "Choose the city in English": "Wybierz miasto",
    "Country in English": "Kraj, po polsku lub angielsku",
    "The country in English": "Nazwa kraju po polsku lub angielsku",
    "City in English": "Miasto, po polsku lub angielsku",
    "The city in English": "Nazwa miasta po polsku lub angielsku",
    "A country in Europe, starting with {letter}": "Kraj w Europie na literę {letter}",
    "A country in Africa, starting with {letter}": "Kraj w Afryce na literę {letter}",
    "A country in Asia, starting with {letter}": "Kraj w Azji na literę {letter}",
    "A country in the Americas, starting with {letter}": "Kraj w Ameryce na literę {letter}",
    "A country in the Middle East, starting with {letter}": "Kraj na Bliskim Wschodzie na literę {letter}",
    "A country in Oceania, starting with {letter}": "Kraj w Oceanii na literę {letter}",
    "A capital in Europe, starting with {letter}": "Stolica w Europie na literę {letter}",
    "A capital in Africa, starting with {letter}": "Stolica w Afryce na literę {letter}",
    "A capital in Asia, starting with {letter}": "Stolica w Azji na literę {letter}",
    "A capital in Americas, starting with {letter}": "Stolica w Ameryce na literę {letter}",
    "A capital in Middle East, starting with {letter}": "Stolica na Bliskim Wschodzie na literę {letter}",
    "A capital in Oceania, starting with {letter}": "Stolica w Oceanii na literę {letter}",
    "A city in Europe, starting with {letter}": "Miasto w Europie na literę {letter}",
    "A city in Africa, starting with {letter}": "Miasto w Afryce na literę {letter}",
    "A city in Asia, starting with {letter}": "Miasto w Azji na literę {letter}",
    "A city in Americas, starting with {letter}": "Miasto w Ameryce na literę {letter}",
    "A city in Middle East, starting with {letter}": "Miasto na Bliskim Wschodzie na literę {letter}",
    "A city in Oceania, starting with {letter}": "Miasto w Oceanii na literę {letter}",
    "The capital of {country}": "Stolica · kraj: {country}",
    "A city in {country}": "Miasto · kraj: {country}",
    // Native Names
    "Name the country from what it calls itself.": "Rozpoznaj kraj po nazwie w jego własnym języku.",
    // Demonyms: the game asks for the English word, and says so
    "What do you call someone from Naples?": "Jak po angielsku nazwać mieszkańca Neapolu?",
    "Get ten right before three strikes. Some wrong answers are real words for somewhere else.":
      "Zdobądź dziesięć dobrych odpowiedzi, zanim popełnisz trzy błędy. Chodzi o słowo angielskie, a niektóre złe odpowiedzi to prawdziwe nazwy mieszkańców innych miejsc.",
    "The place": "Miejsce",
    "Out of places": "Skończyły się miejsca",
    "Typing scores double. Spelling counts: one slip is allowed only in words of eight letters or more.":
      "Wpisywanie daje podwójne punkty. Pisownia się liczy: jedna literówka jest dozwolona tylko w słowach od ośmiu liter.",
    "Choose the word for someone from there": "Wybierz angielskie słowo na mieszkańca",
    "What do you call someone from": "Jak po angielsku nazwać mieszkańca?",
    "What do you call someone from {place}, {where}?": "Jak po angielsku nazwać mieszkańca: {place}, {where}?",
    "Someone from {place} is called {word} in English.": "{place}: mieszkaniec to po angielsku {word}.",
    "Starts with {letters}…": "Zaczyna się od {letters}…",
    "Ends in -{ending}": "Kończy się na -{ending}",
    "Type the word": "Wpisz angielskie słowo",
    "The word for someone from this place": "Angielskie słowo na mieszkańca tego miejsca",
    "{variant} counts too, but {word} is the usual word.": "{variant} też się liczy, ale zwykle mówi się {word}.",
    "{nickname} is a nickname; the word is {word}.": "{nickname} to przezwisko; właściwe słowo to {word}.",
    "Also called {nicknames}.": "Inne nazwy: {nicknames}.",

    // ── The Codex's entries (CodexCountry, CodexHistory, CodexArms, CodexCities).
    //    Their summaries, histories and notes are data and stay English. ────
    "Overview": "Przegląd",
    "show less": "pokaż mniej",
    "read more": "czytaj dalej",
    "Subdivisions": "Regiony",
    "{n} regions": plural("{n} region", "{n} regiony", "{n} regionów"),
    "Province": "Prowincja",
    "Nation": "Kraj",
    "Counties": "Hrabstwa",
    "Council areas": "Okręgi",
    "Flag History": "Historia flagi",
    "No earlier national flags are recorded for {country}.":
      "Brak zapisów o wcześniejszych flagach państwowych {country:gen}.",
    "Predecessor & Related States": "Państwa poprzednie i powiązane",
    "Vanished empires and states tied to this land's history — featured in the Historical Flag game.":
      "Dawne imperia i państwa związane z historią tych ziem – znajdziesz je w grze „Flagi historyczne”.",
    "Did you know?": "Czy wiesz, że…?",
    "How to tell it apart": "Jak ją rozpoznać",
    "Constituent Nations": "Kraje składowe",
    // Each nation's flag under its name (data/ukNations.ts → emblem)
    "St George's Cross": "Krzyż św. Jerzego",
    "The Saltire · St Andrew's Cross": "Saltire · krzyż św. Andrzeja",
    "Y Ddraig Goch · the Red Dragon": "Y Ddraig Goch · Czerwony Smok",
    "No official flag · Union Jack used": "Brak oficjalnej flagi · używa się Union Jacka",
    "England · Scotland · Wales · N. Ireland": "Anglia · Szkocja · Walia · Irlandia Płn.",
    "Click here to expand — 4 nations": "Dotknij, by rozwinąć – 4 kraje",
    "Territories & Dependencies": "Terytoria zależne",
    "Present-day territories and dependencies — self-governing or administered, but not sovereign countries of their own.":
      "Dzisiejsze terytoria zależne – samorządne lub zarządzane z zewnątrz, ale niebędące suwerennymi państwami.",
    "No flag": "Brak flagi",
    // Territories' status and groups (data/territories.ts), shown as they are
    "Crown Dependency": "Dependencja Korony",
    "British Overseas Territory": "Brytyjskie terytorium zamorskie",
    "Constituent country": "Kraj autonomiczny",
    "Special municipality": "Gmina specjalna",
    "Overseas collectivity": "Wspólnota zamorska",
    "Sui generis collectivity": "Wspólnota sui generis",
    "Overseas department & region": "Departament i region zamorski",
    "Commonwealth (unincorporated territory)": "Commonwealth (terytorium nieinkorporowane)",
    "Unincorporated territory": "Terytorium nieinkorporowane",
    "Autonomous territory": "Terytorium autonomiczne",
    "Associated state": "Państwo stowarzyszone",
    "Dependent territory": "Terytorium zależne",
    "External territory": "Terytorium zewnętrzne",
    "Special Administrative Region": "Specjalny region administracyjny",
    "Crown Dependencies": "Dependencje Korony",
    "British Overseas Territories": "Brytyjskie terytoria zamorskie",
    "Constituent countries": "Kraje autonomiczne",
    "Caribbean Netherlands (special municipalities)": "Holandia Karaibska (gminy specjalne)",
    "The flag of {name}.": "Flaga: {name}.",
    "{name} — one of this country's subdivisions.": "{name} – jeden z regionów tego kraju.",
    "The regional flag of {name}.": "Flaga regionalna: {name}.",
    "The banner of {name}.": "Chorągiew: {name}.",
    // "Source" and what it unfolds to (SourceCredit.tsx)
    "Source": "Źródło",
    "Article": "Artykuł",
    "Image": "Obraz",
    "Author": "Autor",
    "License": "Licencja",
    "It has no official flag of its own.": "Ten region nie ma własnej oficjalnej flagi.",
    "None of the {n} has an official flag of its own.": "Żaden z {n} regionów nie ma własnej oficjalnej flagi.",
    "Other": "Inne",
    "Date unknown": "Data nieznana",
    "{from} — Present": "{from} – dziś",
    "Previous flag": "Poprzednia flaga",
    "Next flag": "Następna flaga",
    "Previous emblem": "Poprzednie godło",
    "Next emblem": "Następne godło",
    "↑ Current flag": "↑ Obecna flaga",
    "Flown at the same time": "Używane równolegle",
    "{n} / {total} · newest → oldest": "{n} / {total} · od najnowszej do najstarszej",
    "Timeline — tap to jump": "Oś czasu – dotknij, by przejść",
    "Former coats of arms": "Dawne herby",
    "Former emblems": "Dawne godła",
    "Former seals": "Dawne pieczęcie",
    "Former crests": "Dawne klejnoty herbowe",
    "Unofficial": "Nieoficjalny",
    "Adopted {year}": "Od {year} r.",
    "Coming soon": "Wkrótce",
    "{n} cities": plural("{n} miasto", "{n} miasta", "{n} miast"),
    "North America": "Ameryka Północna",
    "South America": "Ameryka Południowa",
    "Cities are listed where their flag is on Wikimedia Commons, so some countries have none yet.":
      "Pokazujemy miasta, których flagi są w Wikimedia Commons, więc przy niektórych krajach jeszcze ich nie ma.",
    "Flag of {city}": "Flaga: {city}",
    "Capital": "Stolica",
    "Population {n}": "Ludność: {n}",
    "{n} million": "{n} mln",

    // Counties & Towns (CodexTowns, test site only): Flag Map's places below the countries, in the Codex.
    // The places keep the names Flag Map gives them (src/flagmap/names.ts).
    "Counties & Towns": "Powiaty i gminy",
    "{n} flags of counties, municipalities and towns · by continent":
      "Flagi powiatów, gmin i miast: {n} · według kontynentów",
    "{n} places": plural("{n} miejsce", "{n} miejsca", "{n} miejsc"),
    "Counties & towns · {n}": "Powiaty i gminy · {n}",
    "Type more of the name to see the other {n}.": "Wpisz więcej liter nazwy, by zobaczyć pozostałe ({n}).",
    "These flags couldn’t load. Check your connection.": "Nie udało się wczytać tych flag. Sprawdź połączenie.",
    "Show on Flag Map": "Pokaż na Mapie flag",
    "A local flag from {place}.": "Flaga lokalna: {place}.",

    // ── The Mega Codex's history themes (data/megaThemes.ts; "Indigenous peoples" is in games-b.ts) ──
    "Soviet Union": "Związek Radziecki",
    "Russian Civil War": "Rosyjska wojna domowa",
    "Russian Empire": "Imperium Rosyjskie",
    "Ottoman Empire": "Imperium Osmańskie",
    "Habsburg & Austria-Hungary": "Habsburgowie i Austro-Węgry",
    "Holy Roman Empire": "Święte Cesarstwo Rzymskie",
    "British Empire": "Imperium brytyjskie",
    "French colonial empire": "Francuskie imperium kolonialne",
    "Spanish Empire": "Imperium hiszpańskie",
    "Portuguese Empire": "Imperium portugalskie",
    "Dutch colonial empire": "Holenderskie imperium kolonialne",
    "German colonial empire": "Niemieckie imperium kolonialne",
    "Italian colonial empire": "Włoskie imperium kolonialne",
    "Empire of Japan": "Cesarstwo Japonii",
    "Napoleonic client states": "Państwa satelickie Napoleona",
    "Axis & occupation (WWII)": "Państwa Osi i okupacja (II wojna światowa)",
    "Yugoslavia & its breakup": "Jugosławia i jej rozpad",
    "Confederacy & the American Civil War": "Konfederacja i wojna secesyjna",
    "Caliphates & sultanates": "Kalifaty i sułtanaty",
    "Mongol & Turkic khanates": "Chanaty mongolskie i tureckie",
    "Chinese dynasties & warlord era": "Chińskie dynastie i era watażków",
    "Italian states before unification": "Państwa włoskie przed zjednoczeniem",
    "Apartheid homelands": "Bantustany apartheidu",
    "Pan-African colors": "Barwy panafrykańskie",
    "Pan-Arab colors": "Barwy panarabskie",
    "Pan-Slavic colors": "Barwy panslawistyczne",
    "Nordic countries": "Kraje nordyckie",
    "Communist states": "Państwa komunistyczne",
    "Monarchies today": "Współczesne monarchie",
    "Commonwealth members": "Członkowie Wspólnoty Narodów",
    "EU members": "Członkowie UE",
    "Arab League members": "Członkowie Ligi Arabskiej",

    // ── Quest log, the achievement toast and the achievements (data/achievements.ts) ──
    "{n} of {total} achievements done": "Zdobyte osiągnięcia: {n} z {total}",
    "Every achievement and how close you are. They fill in as you play; none of them is required.":
      "Wszystkie osiągnięcia i to, ile ci do nich brakuje. Wypełniają się w trakcie gry; żadne nie jest obowiązkowe.",
    "Under way": "W toku",
    "Not started": "Nierozpoczęte",
    "Every achievement is done. New ones come with new games.":
      "Wszystkie osiągnięcia zdobyte. Nowe pojawią się razem z nowymi grami.",
    "Completed ({n})": "Zdobyte ({n})",
    "Achievement unlocked: {what}. Close": "Odblokowano osiągnięcie: {what}. Zamknij",
    "{n} achievements": plural("{n} osiągnięcie", "{n} osiągnięcia", "{n} osiągnięć"),
    "Achievement unlocked": "Odblokowano osiągnięcie",
    "{title} and {n} more": "{title} i jeszcze {n}",
    "Flags": "Flagi",
    "First expedition": "Pierwsza wyprawa",
    "Finish a Daily Game.": "Ukończ Grę dnia.",
    "Flawless day": "Bezbłędny dzień",
    "Get every flag right in a Daily Game.": "Rozpoznaj wszystkie flagi w Grze dnia.",
    "Regular": "Stały bywalec",
    "Finish 10 Daily Games.": "Ukończ Grę dnia 10 razy.",
    "Week of flags": "Tydzień z flagami",
    "Play the Daily Game 7 days in a row.": "Zagraj w Grę dnia 7 dni z rzędu.",
    "Month of flags": "Miesiąc z flagami",
    "Play the Daily Game 30 days in a row.": "Zagraj w Grę dnia 30 dni z rzędu.",
    "Fifty flags": "Pięćdziesiąt flag",
    "Learn 50 country flags.": "Poznaj 50 flag państw.",
    "Centurion": "Centurion",
    "Learn 100 country flags.": "Poznaj 100 flag państw.",
    "Atlas complete": "Pełny atlas",
    "Learn every country flag.": "Poznaj flagi wszystkich państw.",
    "First crown": "Pierwsza korona",
    "Learn every flag in a Flag Set (World or a region).":
      "Poznaj wszystkie flagi z jednego z Zestawów flag (Świat lub region).",
    "Crowned everywhere": "Korony wszędzie",
    "Earn all seven Flag Set crowns.": "Zdobądź wszystkie siedem koron Zestawów flag.",
    "Flagle solved": "Flagle rozwiązane",
    "Solve a Flagle.": "Rozwiąż Flagle.",
    "Sharp eye": "Wprawne oko",
    "Solve a Flagle in 3 guesses or fewer.": "Rozwiąż Flagle w maksymalnie 3 próbach.",
    "Flagle Master": "Mistrz Flagle",
    "Solve a Flagle in 2 guesses or fewer.": "Rozwiąż Flagle w maksymalnie 2 próbach.",
    "Bot spotter": "Łowca botów",
    "Call 10 flags right in a row in Real or Bot.": "Oceń trafnie 10 flag z rzędu w grze „Prawdziwa czy bot?”.",
    "Real or Bot Master": "Pogromca botów",
    "Call 25 flags right in a row in Real or Bot.": "Oceń trafnie 25 flag z rzędu w grze „Prawdziwa czy bot?”.",
    "Well traveled": "Obieżyświat",
    "Win a game of Abroad on Cities (10 right).": "Wygraj „Obce nazwy” w wersji z miastami (10 dobrych odpowiedzi).",
    "Cities Abroad Master": "Mistrz obcych miast",
    "Win a game of Abroad on Cities, on Hard.": "Wygraj „Obce nazwy” w wersji z miastami na poziomie Trudny.",
    "First fusion": "Pierwsza fuzja",
    "Finish a game of Flag Fusion.": "Ukończ rozgrywkę w Fuzji flag.",
    "Fusion Master": "Mistrz fuzji",
    "Score 1,200 points on Hard in Flag Fusion.": "Zdobądź 1200 pkt na poziomie Trudny w Fuzji flag.",
    "Connected": "Połączono",
    "Solve a Connections puzzle.": "Rozwiąż łamigłówkę Connections.",
    "Perfect Connections": "Perfekcyjne Connections",
    "Solve Connections with no mistakes and no hints.": "Rozwiąż Connections bez błędów i bez wskazówek.",
    "Survivor": "Przetrwanie",
    "Pass any Gauntlet.": "Przejdź dowolną Próbę ognia.",
    "Iron will": "Żelazna wola",
    "Pass the World Gauntlet.": "Przejdź „Próbę ognia: Świat”.",
    "Forgery Expert": "Ekspert od fałszerstw",
    "Score 20 in Flag Forgery.": "Zdobądź 20 pkt w grze „Fałszywe flagi”.",
    "Tile master": "Mistrz kafelków",
    "Reach level 5 in Tile Flipper.": "Dojdź do poziomu 5 w Mozaice.",
    "Flag designer": "Projektant flag",
    "Save a design in Flag Studio.": "Zapisz projekt w Studiu flag.",
    "Seasoned player": "Wytrawny gracz",
    "Play 50 games.": "Rozegraj 50 gier.",
    "Collector": "Kolekcjoner",
    "Collect 25 flags in Flag Gacha.": "Zbierz 25 flag w Gacha flag.",
    "Around the world": "Dookoła świata",
    "Collect all 197 country flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 197 flag państw.",
    "All of Africa": "Cała Afryka",
    "Collect all 54 African flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 54 flagi Afryki.",
    "Pan-American": "Obie Ameryki",
    "Collect all 35 flags of the Americas in Flag Gacha.": "Zbierz w Gacha flag wszystkie 35 flag obu Ameryk.",
    "Across Asia": "Przez całą Azję",
    "Collect all 33 Asian flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 33 flagi Azji.",
    "Grand tour of Europe": "Wielka podróż po Europie",
    "Collect all 46 European flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 46 flag Europy.",
    "Crossroads": "Na rozstajach",
    "Collect all 15 Middle Eastern flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 15 flag Bliskiego Wschodu.",
    "Island hopper": "Z wyspy na wyspę",
    "Collect all 14 flags of Oceania in Flag Gacha.": "Zbierz w Gacha flag wszystkie 14 flag Oceanii.",
    "All 50 states": "Wszystkie 50 stanów",
    "Collect all 50 US state flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 50 flag stanów USA.",
    "Coast to coast to coast": "Od oceanu do oceanu do oceanu",
    "Collect all 13 flags of Canada's provinces and territories in Flag Gacha.":
      "Zbierz w Gacha flag wszystkie 13 flag prowincji i terytoriów Kanady.",
    "From Baja to Yucatán": "Od Baja po Jukatan",
    "Collect all 32 flags of Mexico's states and its capital in Flag Gacha.":
      "Zbierz w Gacha flag wszystkie 32 flagi stanów Meksyku i jego stolicy.",
    "Twenty-seven stars": "Dwadzieścia siedem gwiazd",
    "Collect all 27 flags of Brazil's states and its Federal District in Flag Gacha.":
      "Zbierz w Gacha flag wszystkie 27 flag stanów Brazylii i jej Dystryktu Federalnego.",
    "All 16 Länder": "Wszystkie 16 landów",
    "Collect all 16 German state flags in Flag Gacha.":
      "Zbierz w Gacha flag wszystkie 16 flag krajów związkowych Niemiec.",
    "Every corner of Spain": "Każdy zakątek Hiszpanii",
    "Collect all 19 Spanish regional flags in Flag Gacha.": "Zbierz w Gacha flag wszystkie 19 flag regionów Hiszpanii.",
    "All 47 prefectures": "Wszystkie 47 prefektur",
    "Collect all 47 Japanese prefecture flags in Flag Gacha.":
      "Zbierz w Gacha flag wszystkie 47 flag prefektur Japonii.",
    "Down Under": "Na antypodach",
    "Collect all 8 flags of Australia's states and territories in Flag Gacha.":
      "Zbierz w Gacha flag wszystkie 8 flag stanów i terytoriów Australii.",

    // ── Patch notes (PatchNotesScreen; the changelog's own text stays English) ──
    "{n} updates you haven't read":
      plural("{n} nieprzeczytana aktualizacja", "{n} nieprzeczytane aktualizacje", "{n} nieprzeczytanych aktualizacji"),
    "Every change to Globalio, newest first": "Wszystkie zmiany w Globalio, od najnowszych",
    "Contact support or request a feature": "Napisz do pomocy lub zaproponuj funkcję",
    "Something's not working, or a feature I'd like:": "Coś nie działa albo przydałaby mi się funkcja:",
    "New": "Nowe",
    "{n} new": "Nowe: {n}",
    "Open": "Otwórz",
    "Open {title}": "Otwórz: {title}",
    "Play {title}": "Zagraj: {title}",
    "Every update on one page: {link}": "Wszystkie aktualizacje na jednej stronie: {link}",

    // ── Supporter (the price and the payment flow are unchanged: $2, one-time) ──
    "Supporter": "Wspierający",
    "$2 once, no ads": "2 $ jednorazowo, bez reklam",
    "No ads, ever": "Koniec z reklamami",
    "Every ad disappears across the whole app.": "Znikają wszystkie reklamy w całej aplikacji.",
    "Keeps Globalio free": "Globalio zostaje darmowe",
    "Your $2 helps keep Globalio growing and free for everyone.":
      "Twoje 2 $ pomagają rozwijać Globalio i utrzymać je za darmo dla wszystkich.",
    "A real thank-you": "Prawdziwe podziękowanie",
    "A personal note from me — this is a one-person, human project.":
      "Osobista wiadomość ode mnie – Globalio to projekt jednego człowieka.",
    "Front-of-the-queue help": "Pomoc poza kolejką",
    "Questions and ideas from Supporters get answered first.":
      "Na pytania i pomysły Wspierających odpowiadam w pierwszej kolejności.",
    "You're a Supporter": "Wspierasz Globalio",
    "Become a Supporter": "Wesprzyj Globalio",
    "Thank you — ads are off on this device, and you're helping keep Globalio free and online for everyone.":
      "Dziękuję! Reklamy na tym urządzeniu są wyłączone, a ty pomagasz utrzymać Globalio za darmo i online dla wszystkich.",
    "Globalio is a one-person labor of love. A one-time $2 keeps it free and online for everyone — and turns off every ad for you.":
      "Globalio to projekt z pasji, tworzony przez jedną osobę. Jednorazowe 2 $ utrzymują je za darmo i online dla wszystkich – a tobie wyłączają wszystkie reklamy.",
    "$2 · one-time": "2 $ · jednorazowo",
    "No subscription. Supports a human, not a corporation.": "Bez subskrypcji. Wspierasz człowieka, nie korporację.",
    "Checkout coming soon": "Płatność już wkrótce",
    "Secure payment is being set up. Thank you for your patience.":
      "Trwa przygotowywanie bezpiecznej płatności. Dziękuję za cierpliwość.",

    // ── Restore (RestoreBackup): Back up / Restore = Sichern / Zurückholen ──
    "{count} flags learned, best streak {streak}":
      plural("{count} poznana flaga, najlepsza seria: {streak}", "{count} poznane flagi, najlepsza seria: {streak}", "{count} poznanych flag, najlepsza seria: {streak}"),
    "Subdivision flags learned": "Poznane flagi regionów",
    "Crowns": "Korony",
    "Best streak": "Najlepsza seria",
    "Current streak": "Obecna seria",
    "Daily Games played": "Rozegrane Gry dnia",
    "{count} best scores raised":
      plural("{count} poprawiony rekord", "{count} poprawione rekordy", "{count} poprawionych rekordów"),
    "the pasted code": "wklejonego kodu",
    "That doesn’t look like a Globalio backup code. Make sure you copied all of it, starting with GLOBALIO1:":
      "To nie wygląda na kod kopii zapasowej Globalio. Sprawdź, czy kod jest skopiowany w całości, od GLOBALIO1:",
    "That file is too big to be a Globalio backup. Choose the globalio-backup file you downloaded.":
      "Ten plik jest za duży jak na kopię zapasową Globalio. Wybierz pobrany plik globalio-backup.",
    "That file isn’t a Globalio backup. Choose the globalio-backup-….txt file you downloaded from Back up.":
      "Ten plik nie jest kopią zapasową Globalio. Wybierz plik globalio-backup-….txt pobrany przyciskiem „Kopia”.",
    "Couldn’t save to this device’s storage (it may be full or blocked), so nothing was changed.":
      "Nie udało się zapisać danych na tym urządzeniu (pamięć może być pełna lub zablokowana), więc nic nie zmieniono.",
    "Restore a backup": "Przywróć kopię zapasową",
    "Combine another backup": "Połącz kolejną kopię",
    "Paste the code you copied when you backed up, or choose the backup file you downloaded (globalio-backup-….txt).":
      "Wklej kod skopiowany przy tworzeniu kopii albo wybierz pobrany plik kopii (globalio-backup-….txt).",
    "Backup code": "Kod kopii",
    "Reading file…": "Wczytywanie pliku…",
    "Choose a backup file": "Wybierz plik kopii",
    "Combine or replace": "Połącz lub zastąp",
    "Backup found": "Znaleziono kopię",
    "From {from}: {flags} · best streak {streak} · {dailies}":
      "Z {from}: {flags} · najlepsza seria: {streak} · {dailies}",
    "{count} Daily Games": plural("{count} Gra dnia", "{count} Gry dnia", "{count} Gier dnia"),
    "What to do with this backup": "Co zrobić z tą kopią",
    "Combine with this device": "Połącz z tym urządzeniem",
    "Recommended": "Zalecane",
    "Keeps the best of both — higher scores, every flag learned, longest streaks.":
      "Zachowuje to, co najlepsze z obu – wyższe wyniki, wszystkie poznane flagi, najdłuższe serie.",
    "Replace this device": "Zastąp dane tego urządzenia",
    "This device’s progress is swapped for the backup’s. Anything not in the backup is lost.":
      "Postępy na tym urządzeniu zostaną zastąpione postępami z kopii. Wszystko, czego nie ma w kopii, przepadnie.",
    "Combine": "Połącz",
    "Replace this device’s progress": "Zastąp postępy na tym urządzeniu",
    "Restore finished": "Przywracanie zakończone",
    "Combined: {summary}": "Połączono: {summary}",
    "Replaced: {summary}": "Zastąpiono: {summary}",
    "This device already had everything in that backup, so nothing changed.":
      "To urządzenie miało już wszystko z tej kopii, więc nic się nie zmieniło.",
    "This device now has the backup’s progress.": "To urządzenie ma teraz postępy z kopii.",
    "{count} backups combined so far.":
      plural("Dotąd połączono {count} kopię.", "Dotąd połączono {count} kopie.", "Dotąd połączono {count} kopii."),

    // ── The ad label (AdBox): "Reklama", as Polish law and sites label ads ──
    "Advertisement": "Reklama",
  },
  // Whole screens in Polish. Connections and Demonyms are left out: their
  // puzzles and words are English on purpose (see the top of this file).
  screens: ["flagle", "forgery", "abroad", "nativenames"],
}

export default part
