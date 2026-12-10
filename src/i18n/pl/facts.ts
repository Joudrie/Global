// Polish for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Fun Fact, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Polish is updated, never a stale fact.
// Merged in ../pl-data.ts, the chunk loaded right after the first render.
//
// Exactly the keys of ../de/facts.ts, in the same order (by region, then
// country, each with its code as a comment). Facts must stay true: numbers,
// dates and names as in the English; Polish country and capital names
// (places.ts) in the case the sentence needs, with "w" or "na" as
// ../countryCase.ts → PL has it ("na Węgrzech", "we Francji", "na Wybrzeże
// Kości Słoniowej przypada…"); flag terms from glossary-pl.md. A tip lists a
// flag's stripes as „Poziome pasy: czerwony, biały i zielony” and names other
// flags through „flaga” („Flaga Rumunii ma jaśniejszy niebieski”), so no
// country has to agree with an adjective; it avoids naming its own country or
// its adjective („herb państwowy”, „mapa kraju”), as Describe-It leaves out a
// tip that names the answer. Numbers as Polish writes them ("1244", "17 000",
// "1,5 mln", "0,44 km²", "90%").
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {

    // ── Europe ──────────────────────────────────────────────────────
    // AL Albania
    "Black double-headed eagle on red field — no other European flag has this eagle.":
      "Czarny dwugłowy orzeł na czerwonym polu – żadna inna flaga w Europie nie ma takiego orła.",
    "Albania's red flag with its black double-headed eagle was raised in Vlorë on November 28, 1912, the day the country declared independence.":
      "Czerwoną flagę Albanii z czarnym dwugłowym orłem wciągnięto na maszt we Wlorze 28 listopada 1912 roku, w dniu ogłoszenia niepodległości kraju.",
    // AD Andorra
    "Vertical blue-yellow-red with a coat of arms in the yellow center band.":
      "Pionowe pasy: niebieski, żółty i czerwony, z herbem na środkowym, żółtym pasie.",
    "Andorra is the only country in the world whose official language is Catalan.":
      "Andora jest jedynym państwem na świecie, którego językiem urzędowym jest kataloński.",
    // AT Austria
    "Simple horizontal red-white-red stripes — one of the oldest national flags still in use.":
      "Proste poziome pasy: czerwony, biały i czerwony – jedna z najstarszych flag państwowych wciąż w użyciu.",
    "Legend says Austria's red-white-red flag began at the Siege of Acre in 1191, when Duke Leopold V's white tunic was soaked in blood except under his belt.":
      "Według legendy czerwono-biało-czerwona flaga Austrii narodziła się podczas oblężenia Akki w 1191 roku, gdy biała tunika księcia Leopolda V przesiąkła krwią wszędzie poza miejscem pod pasem.",
    // BY Belarus
    "Red and green horizontal stripes with a decorative white-red vertical band at the hoist.":
      "Poziome pasy: czerwony i zielony, z ozdobnym pionowym biało-czerwonym pasem przy drzewcu.",
    "The red-and-white ornament on Belarus's flag is a folk pattern designed in 1917 by Matrona Markevich, like those woven into ceremonial rushnyk towels.":
      "Biało-czerwony ornament na fladze Białorusi to ludowy wzór zaprojektowany w 1917 roku przez Matronę Markiewicz, podobny do tych tkanych na obrzędowych ręcznikach, rusznykach.",
    // BE Belgium
    "Vertical black-yellow-red stripes. Germany's similar colors are horizontal.":
      "Pionowe pasy: czarny, żółty i czerwony. Podobne barwy Niemiec są ułożone poziomo.",
    "Belgium's flag officially has an unusual, almost square 13:15 shape, though it is rarely made in those proportions.":
      "Oficjalnie flaga Belgii ma nietypowy, niemal kwadratowy kształt 13:15, choć rzadko wykonuje się ją w tych proporcjach.",
    // BA Bosnia and Herzegovina
    "Blue field with a yellow right-angled triangle and diagonal white stars.":
      "Niebieskie pole z żółtym trójkątem prostokątnym i ukośnym rzędem białych gwiazd.",
    "Mostar's Stari Most, an Ottoman bridge completed in 1566, was destroyed in the Bosnian War in 1993 and rebuilt in 2004.":
      "Stari Most w Mostarze, osmański most ukończony w 1566 roku, zniszczono w czasie wojny w Bośni w 1993 roku, a odbudowano w 2004.",
    // BG Bulgaria
    "Horizontal white-green-red. Hungary is red-white-green. Italy is vertical green-white-red.":
      "Poziome pasy: biały, zielony i czerwony. Flaga Węgier jest czerwono-biało-zielona, a Włoch – pionowa, zielono-biało-czerwona.",
    "The Cyrillic alphabet was created in the First Bulgarian Empire in the 9th century and is now used by about 250 million people.":
      "Cyrylicę stworzono w IX wieku w Pierwszym Carstwie Bułgarskim; dziś posługuje się nią około 250 mln ludzi.",
    // HR Croatia
    "Horizontal red-white-blue with a distinctive red-and-white checkerboard shield in the center.":
      "Poziome pasy: czerwony, biały i niebieski, z charakterystyczną tarczą w czerwono-białą szachownicę pośrodku.",
    "Croatia has 1,244 islands, islets and reefs along its Adriatic coast, but only about 50 of them are inhabited.":
      "Chorwacja ma 1244 wyspy, wysepki i rafy u wybrzeży Adriatyku, ale zamieszkanych jest tylko około 50 z nich.",
    // CY Cyprus
    "White flag with a copper-colored map of the island above two crossed olive branches.":
      "Biała flaga z miedzianą mapą wyspy nad dwiema skrzyżowanymi gałązkami oliwnymi.",
    "Cyprus is one of only two countries whose flag shows a map of the country. The other is Kosovo.":
      "Cypr jest jednym z zaledwie dwóch państw, których flaga przedstawia mapę kraju. Drugim jest Kosowo.",
    // CZ Czech Republic
    "Horizontal white-red with a blue triangle on the left (hoist) side.":
      "Poziome pasy: biały i czerwony, z niebieskim trójkątem po lewej stronie (przy drzewcu).",
    "The Czech Republic has the highest beer consumption per capita in the world.":
      "Czechy mają najwyższe na świecie spożycie piwa na mieszkańca.",
    // DK Denmark
    "Red with a white Nordic cross. Often called the oldest national flag in continuous use; legend says it fell from the sky in 1219.":
      "Czerwona z białym krzyżem skandynawskim. Często nazywana najstarszą nieprzerwanie używaną flagą państwową; według legendy spadła z nieba w 1219 roku.",
    "Denmark consistently ranks as one of the happiest countries in the world.":
      "Dania niezmiennie plasuje się wśród najszczęśliwszych krajów świata.",
    // EE Estonia
    "Horizontal blue-black-white — no other national flag has these three stripes.":
      "Poziome pasy: niebieski, czarny i biały – żadna inna flaga państwowa nie ma takich trzech pasów.",
    "Estonia was the first country to hold a nationwide election with internet voting, for local councils in 2005, and the first to use it for parliament, in 2007.":
      "Estonia jako pierwsze państwo przeprowadziła ogólnokrajowe wybory z głosowaniem przez internet – do władz lokalnych w 2005 roku – i jako pierwsza wykorzystała je w wyborach parlamentarnych, w 2007 roku.",
    // FI Finland
    "White field with a blue Nordic cross slightly offset to the left.":
      "Białe pole z niebieskim krzyżem skandynawskim lekko przesuniętym w lewo.",
    "Finland has the most metal bands per capita of any country in the world.":
      "Finlandia ma najwięcej zespołów metalowych na mieszkańca ze wszystkich krajów świata.",
    // FR France
    "Vertical blue-white-red. Italy is vertical green-white-red. Ireland is green-white-orange.":
      "Pionowe pasy: niebieski, biały i czerwony. Flaga Włoch ma pionowe pasy zielony, biały i czerwony, a Irlandii – zielony, biały i pomarańczowy.",
    "France is the most visited country in the world, welcoming about 100 million foreign tourists a year.":
      "Francja to najczęściej odwiedzany kraj świata: przyjmuje około 100 mln zagranicznych turystów rocznie.",
    // DE Germany
    "Horizontal black-red-gold. Belgium's similar colors are vertical.":
      "Poziome pasy: czarny, czerwony i złoty. Podobne barwy Belgii są ułożone pionowo.",
    "Germany gave the world Gutenberg's printing press and Benz's motor car, and has more UNESCO World Heritage Sites than almost any country.":
      "Niemcy dały światu prasę drukarską Gutenberga i samochód Benza, a obiektów z listy światowego dziedzictwa UNESCO mają więcej niż niemal każdy inny kraj.",
    // GR Greece
    "Nine alternating blue-white horizontal stripes with a blue canton holding a white cross.":
      "Dziewięć naprzemiennych niebieskich i białych pasów poziomych oraz niebieski kanton z białym krzyżem.",
    "Popular tradition says the nine stripes on Greece's flag stand for the nine syllables of \"Eleftheria i Thanatos\" — \"Freedom or Death\".":
      "Według popularnej tradycji dziewięć pasów na fladze Grecji odpowiada dziewięciu sylabom hasła „Eleftheria i Thanatos” – „Wolność albo śmierć”.",
    // HU Hungary
    "Horizontal red-white-green (top to bottom). Italy is vertical green-white-red.":
      "Poziome pasy: czerwony, biały i zielony (od góry). Flaga Włoch ma pionowe pasy zielony, biały i czerwony.",
    "Hungarian inventors gave the world the Rubik's Cube, the modern ballpoint pen and holography.":
      "Węgierscy wynalazcy dali światu kostkę Rubika, nowoczesny długopis i holografię.",
    // IS Iceland
    "Blue with a white-bordered red Nordic cross. Norway swaps the colors: red with a white-bordered blue cross.":
      "Niebieska z czerwonym krzyżem skandynawskim w białym obramowaniu. Flaga Norwegii ma zamienione barwy: czerwone pole z niebieskim krzyżem w białym obramowaniu.",
    "Iceland has no army and has not been at war with another country since gaining independence in 1944.":
      "Islandia nie ma armii i od uzyskania niepodległości w 1944 roku nie prowadziła wojny z żadnym innym państwem.",
    // IE Ireland
    "Vertical green-white-orange. Côte d'Ivoire is the exact mirror: orange-white-green.":
      "Pionowe pasy: zielony, biały i pomarańczowy. Flaga Wybrzeża Kości Słoniowej to dokładne lustrzane odbicie: pomarańczowy, biały, zielony.",
    "Halloween owes many customs, like dressing up and going door to door, to Samhain, an ancient Gaelic festival celebrated in Ireland.":
      "Wiele zwyczajów Halloween, takich jak przebieranie się i chodzenie od drzwi do drzwi, wywodzi się z Samhain – starożytnego gaelickiego święta obchodzonego w Irlandii.",
    // IT Italy
    "Vertical green-white-red. Ireland is green-white-orange. France is blue-white-red. Mexico has the same colors but with a coat of arms in the center.":
      "Pionowe pasy: zielony, biały i czerwony. Flaga Irlandii jest zielono-biało-pomarańczowa, a Francji – niebiesko-biało-czerwona. Flaga Meksyku ma te same barwy, ale z herbem pośrodku.",
    "Italy has more UNESCO World Heritage Sites than any other country in the world.":
      "Włochy mają więcej obiektów z listy światowego dziedzictwa UNESCO niż jakikolwiek inny kraj na świecie.",
    // XK Kosovo
    "Blue field with a golden map of Kosovo and six white stars above it.":
      "Niebieskie pole ze złotą mapą kraju i sześcioma białymi gwiazdami nad nią.",
    "Kosovo declared independence in 2008 and is recognized by over 100 UN member states.":
      "Kosowo ogłosiło niepodległość w 2008 roku i jest uznawane przez ponad 100 państw członkowskich ONZ.",
    // LV Latvia
    "Horizontal dark carmine red-white-dark carmine red. One of the world's oldest flag designs, first recorded around 1279.":
      "Poziome pasy: ciemnokarminowy, biały i ciemnokarminowy. Jeden z najstarszych wzorów flag na świecie, po raz pierwszy wzmiankowany około 1279 roku.",
    "Riga has the world's highest concentration of Art Nouveau buildings — about a third of all buildings in its city center.":
      "Ryga ma największe na świecie zagęszczenie budynków secesyjnych – to około jednej trzeciej wszystkich budynków w centrum miasta.",
    // LI Liechtenstein
    "Horizontal blue-red with a small gold crown in the upper left.":
      "Poziome pasy: niebieski i czerwony, z małą złotą koroną w lewym górnym rogu.",
    "Liechtenstein is one of only two doubly landlocked countries, surrounded entirely by landlocked countries. The other is Uzbekistan.":
      "Liechtenstein to jedno z zaledwie dwóch państw podwójnie śródlądowych, otoczonych wyłącznie przez państwa bez dostępu do morza. Drugim jest Uzbekistan.",
    // LT Lithuania
    "Horizontal yellow-green-red — the only flag in Europe with these three colors in this order.":
      "Poziome pasy: żółty, zielony i czerwony – jedyna flaga w Europie z tymi trzema barwami w tej kolejności.",
    "Lithuania was the last country in Europe to officially adopt Christianity, in 1387.":
      "Litwa jako ostatnie państwo Europy oficjalnie przyjęła chrześcijaństwo – w 1387 roku.",
    // LU Luxembourg
    "Nearly identical to Netherlands but the bottom stripe is lighter (sky blue vs. navy).":
      "Niemal identyczna jak flaga Holandii, ale dolny pas jest jaśniejszy (błękit zamiast granatu).",
    "Luxembourg has the highest GDP per person in the European Union and one of the highest in the world.":
      "Luksemburg ma najwyższy PKB na mieszkańca w Unii Europejskiej i jeden z najwyższych na świecie.",
    // MT Malta
    "Vertical white-red with a George Cross medal in the white canton.":
      "Pionowe pasy: biały i czerwony, z odznaczeniem Krzyż Jerzego w białym kantonie.",
    "Malta is one of the world's smallest and most densely populated countries.":
      "Malta to jedno z najmniejszych i najgęściej zaludnionych państw świata.",
    // MD Moldova
    "Like Romania (blue-yellow-red) but has an eagle with a shield in the center yellow stripe.":
      "Jak flaga Rumunii (niebiesko-żółto-czerwona), ale na środkowym, żółtym pasie widnieje orzeł z tarczą.",
    "Moldova's Mileștii Mici cellars hold the world's largest wine collection, about 1.5 million bottles, according to Guinness World Records.":
      "W piwnicach Mileștii Mici w Mołdawii znajduje się według Księgi rekordów Guinnessa największa kolekcja win na świecie – około 1,5 mln butelek.",
    // MC Monaco
    "Horizontal red-over-white in a roughly 4:5 ratio. Indonesia is wider (2:3). Poland is white-over-red.":
      "Poziome pasy: czerwony nad białym, w proporcjach około 4:5. Flaga Indonezji jest szersza (2:3). Flaga Polski ma biel nad czerwienią.",
    "Monaco has no income tax, making it a magnet for the world's wealthiest people.":
      "Monako nie pobiera podatku dochodowego, przez co przyciąga najbogatszych ludzi świata.",
    // ME Montenegro
    "Gold-bordered red field with a golden eagle and coat of arms in the center.":
      "Czerwone pole w złotym obramowaniu ze złotym orłem i herbem pośrodku.",
    "Montenegro means \"Black Mountain\" in Venetian, a translation of its local name, Crna Gora, after the dark forests of Mount Lovćen.":
      "Montenegro to po wenecku „Czarna Góra” – przekład miejscowej nazwy Crna Gora, nadanej od ciemnych lasów góry Lovćen.",
    // NL Netherlands
    "Horizontal red-white-blue. Luxembourg looks identical but has lighter blue. Russia's is also red-white-blue.":
      "Poziome pasy: czerwony, biały i niebieski. Flaga Luksemburga wygląda tak samo, ale ma jaśniejszy niebieski. Flaga Rosji też jest czerwono-biało-niebieska.",
    "The Netherlands has more bicycles than people — over 23 million bikes for about 18 million residents.":
      "W Holandii jest więcej rowerów niż ludzi – ponad 23 mln rowerów na około 18 mln mieszkańców.",
    // MK North Macedonia
    "Red field with a golden sun with eight rays emanating from the center.":
      "Czerwone pole ze złotym słońcem, którego osiem promieni rozchodzi się od środka.",
    "Mother Teresa was born in Skopje, now the capital of North Macedonia, in 1910.":
      "Matka Teresa urodziła się w 1910 roku w Skopju, dziś stolicy Macedonii Północnej.",
    // NO Norway
    "Red with a white-bordered blue Nordic cross offset left. Iceland swaps the colors: blue with a white-bordered red cross.":
      "Czerwona z niebieskim krzyżem skandynawskim w białym obramowaniu, przesuniętym w lewo. Flaga Islandii ma zamienione barwy: niebieskie pole z czerwonym krzyżem w białym obramowaniu.",
    "Norway's sovereign wealth fund is the largest in the world, worth more than $2 trillion.":
      "Norweski państwowy fundusz majątkowy jest największy na świecie – jest wart ponad 2 biliony dolarów.",
    // PL Poland
    "Horizontal white-over-red. Indonesia and Monaco are red-over-white (red on top).":
      "Poziome pasy: biały nad czerwonym. Flagi Indonezji i Monako są czerwono-białe (czerwień na górze).",
    "Poland has the largest population of storks in Europe — about 25% of the world's white storks.":
      "Polska ma największą populację bocianów w Europie – około 25% wszystkich bocianów białych na świecie.",
    // PT Portugal
    "Vertical green-red with a complex coat of arms straddling the two color sections.":
      "Pionowe pasy: zielony i czerwony, z bogato zdobionym herbem na granicy obu barw.",
    "Portugal's borders have barely changed since the Treaty of Alcañices in 1297, making them among the oldest in Europe.":
      "Granice Portugalii prawie się nie zmieniły od traktatu z Alcañices z 1297 roku, dzięki czemu należą do najstarszych w Europie.",
    // RO Romania
    "Vertical blue-yellow-red. Chad is nearly identical, but its blue is darker.":
      "Pionowe pasy: niebieski, żółty i czerwony. Flaga Czadu jest niemal identyczna, ale ma ciemniejszy niebieski.",
    "Romania's Bran Castle is marketed as Dracula's Castle, though most historians agree Vlad the Impaler never lived there.":
      "Zamek Bran w Rumunii reklamuje się jako zamek Drakuli, choć większość historyków zgadza się, że Wład Palownik nigdy w nim nie mieszkał.",
    // RU Russia
    "Horizontal white-blue-red. The Netherlands is also red-white-blue but in different order.":
      "Poziome pasy: biały, niebieski i czerwony. Flaga Holandii też jest czerwono-biało-niebieska, ale ma inną kolejność barw.",
    "Russia is the largest country in the world, spanning 11 time zones.":
      "Rosja jest największym państwem świata i rozciąga się na 11 strefach czasowych.",
    // SM San Marino
    "Horizontal white-over-light blue with a coat of arms in the center.":
      "Poziome pasy: biały nad błękitnym, z herbem pośrodku.",
    "San Marino claims to be the world's oldest republic, founded in 301 AD.":
      "San Marino uważa się za najstarszą republikę świata, założoną w 301 roku n.e.",
    // RS Serbia
    "Horizontal red-blue-white with a small coat of arms on the left.":
      "Poziome pasy: czerwony, niebieski i biały, z małym herbem po lewej.",
    "Serbia is one of the world's top raspberry producers, alongside Russia, Mexico and Poland.":
      "Serbia jest jednym z największych producentów malin na świecie, obok Rosji, Meksyku i Polski.",
    // SK Slovakia
    "Horizontal white-blue-red with a Slovak double cross shield on the left.":
      "Poziome pasy: biały, niebieski i czerwony, z tarczą z podwójnym krzyżem po lewej.",
    "Slovakia added its coat of arms to its white-blue-red flag in 1992, which helps tell it apart from Russia's.":
      "Słowacja dodała herb do swojej biało-niebiesko-czerwonej flagi w 1992 roku, co pomaga odróżnić ją od flagi Rosji.",
    // SI Slovenia
    "Horizontal white-blue-red with a shield showing Mount Triglav and stars on the left.":
      "Poziome pasy: biały, niebieski i czerwony, z tarczą z górą Triglav i gwiazdami po lewej.",
    "Slovenia was the first former Yugoslav republic to join both NATO and the EU.":
      "Słowenia jako pierwsza z byłych republik jugosłowiańskich weszła zarówno do NATO, jak i do UE.",
    // ES Spain
    "Horizontal red-yellow-red, the yellow twice as wide, with the national coat of arms set towards the hoist.":
      "Poziome pasy: czerwony, żółty i czerwony, żółty dwa razy szerszy, z herbem państwowym przesuniętym ku drzewcu.",
    "Spain is home to La Tomatina — an annual festival where participants throw tomatoes at each other.":
      "W Hiszpanii odbywa się La Tomatina – coroczne święto, podczas którego uczestnicy obrzucają się pomidorami.",
    // SE Sweden
    "Blue with a yellow Nordic cross offset to the left.":
      "Niebieska z żółtym krzyżem skandynawskim przesuniętym w lewo.",
    "Sweden has given the world IKEA, Spotify, Minecraft, and the Nobel Prize.":
      "Szwecja dała światu IKEA, Spotify, Minecrafta i Nagrodę Nobla.",
    // CH Switzerland
    "SQUARE (not rectangular) red flag with bold white plus sign that doesn't reach the edges.":
      "KWADRATOWA (nie prostokątna) czerwona flaga z wyraźnym białym krzyżem w kształcie plusa, który nie sięga krawędzi.",
    "Switzerland has been neutral in international armed conflicts since 1815.":
      "Szwajcaria od 1815 roku zachowuje neutralność w międzynarodowych konfliktach zbrojnych.",
    // UA Ukraine
    "Horizontal blue-over-yellow — the only European flag with exactly this simple two-color horizontal split.":
      "Poziome pasy: niebieski nad żółtym – jedyna flaga w Europie z dokładnie takim prostym, dwubarwnym podziałem poziomym.",
    "Ukraine has the largest territory of any country located entirely within Europe.":
      "Ukraina ma największe terytorium ze wszystkich państw leżących w całości w Europie.",
    // GB United Kingdom
    "The Union Jack: overlapping red, white, and blue crosses of England, Scotland, and Ireland.":
      "Union Jack: nałożone na siebie czerwone, białe i niebieskie krzyże Anglii, Szkocji i Irlandii.",
    "Britain gave the world modern football, cricket, golf and tennis, and a Briton, Tim Berners-Lee, invented the World Wide Web.":
      "Wielka Brytania dała światu nowoczesną piłkę nożną, krykieta, golfa i tenisa, a Brytyjczyk Tim Berners-Lee wynalazł World Wide Web.",
    // VA Vatican City
    "Vertical yellow-white with the papal tiara and crossed keys emblem on the white half.":
      "Pionowe pasy: żółty i biały, z godłem z tiarą papieską i skrzyżowanymi kluczami na białej połowie.",
    "Vatican City is the world's smallest internationally recognized state at just 0.44 km².":
      "Watykan to najmniejsze uznawane na arenie międzynarodowej państwo świata – ma zaledwie 0,44 km².",

    // ── Africa ──────────────────────────────────────────────────────
    // DZ Algeria
    "Green-white vertical with a red crescent and star in the center.":
      "Pionowo zielono-biała z czerwonym półksiężycem i gwiazdą pośrodku.",
    "Algeria is the largest country in Africa and the Arab world by total area.":
      "Algieria jest największym pod względem powierzchni państwem Afryki i świata arabskiego.",
    // AO Angola
    "Horizontal red-over-black with a yellow machete, star, and half-gear wheel in the center.":
      "Poziome pasy: czerwony nad czarnym, z żółtą maczetą, gwiazdą i połową koła zębatego pośrodku.",
    "The machete and half cogwheel on Angola's flag stand for the country's farmers and industrial workers.":
      "Maczeta i połowa koła zębatego na fladze Angoli symbolizują rolników i robotników przemysłowych kraju.",
    // BJ Benin
    "Vertical green stripe on the left, with horizontal yellow-red on the right.":
      "Pionowy zielony pas po lewej, a po prawej poziome pasy żółty i czerwony.",
    "Benin is considered the birthplace of Vodun (Voodoo), which originated here and spread to the Americas.":
      "Benin uchodzi za kolebkę wodun (wudu), które tu powstało i rozprzestrzeniło się na obie Ameryki.",
    // BW Botswana
    "Horizontal light blue-white-black-white-light blue stripes.":
      "Poziome pasy: błękitny, biały, czarny, biały i błękitny.",
    "Botswana transformed from one of the poorest countries to a middle-income nation in just one generation through diamond revenues.":
      "Botswana w ciągu zaledwie jednego pokolenia przeszła drogę od jednego z najbiedniejszych krajów świata do państwa o średnim dochodzie dzięki wpływom z diamentów.",
    // BF Burkina Faso
    "Horizontal red-over-green with a yellow five-pointed star in the center.":
      "Poziome pasy: czerwony nad zielonym, z żółtą pięcioramienną gwiazdą pośrodku.",
    "Burkina Faso means \"Land of Incorruptible People\" in the Mossi and Dioula languages.":
      "Burkina Faso znaczy w językach mossi i diula „Kraj nieprzekupnych ludzi”.",
    // BI Burundi
    "Red-white-green divided diagonally by a white saltire, with three green-edged red stars on a white disc in the center.":
      "Czerwień, biel i zieleń podzielone białym skośnym krzyżem, a pośrodku białe koło z trzema czerwonymi gwiazdami w zielonym obramowaniu.",
    "Burundi's ritual dance of the royal drum has been on UNESCO's list of the Intangible Cultural Heritage of Humanity since 2014.":
      "Rytualny taniec królewskiego bębna z Burundi jest od 2014 roku na liście niematerialnego dziedzictwa kulturowego ludzkości UNESCO.",
    // CM Cameroon
    "Vertical green-red-yellow with a single yellow star in the red center.":
      "Pionowe pasy: zielony, czerwony i żółty, z jedną żółtą gwiazdą na środkowym, czerwonym pasie.",
    "Cameroon is often called \"Africa in miniature\" because it contains nearly every major climate zone found in Africa.":
      "Kamerun często nazywa się „Afryką w miniaturze”, bo występują w nim niemal wszystkie główne strefy klimatyczne Afryki.",
    // CV Cape Verde
    "Blue with a horizontal red stripe and a ring of ten yellow stars on the left.":
      "Niebieska z poziomym czerwonym pasem i kręgiem dziesięciu żółtych gwiazd po lewej.",
    "The ring of ten stars on Cape Verde's flag stands for the ten islands of the archipelago.":
      "Krąg dziesięciu gwiazd na fladze Republiki Zielonego Przylądka symbolizuje dziesięć wysp archipelagu.",
    // CF Central African Republic
    "Four horizontal stripes (blue, white, green, yellow) crossed by a vertical red stripe with a yellow star top left.":
      "Cztery poziome pasy (niebieski, biały, zielony, żółty) przecięte pionowym czerwonym pasem, z żółtą gwiazdą w lewym górnym rogu.",
    "The Central African Republic's flag joins France's blue and white to Africa's green and yellow with a red stripe for unity.":
      "Flaga Republiki Środkowoafrykańskiej łączy niebieską i białą barwę Francji z zieloną i żółtą barwą Afryki, a czerwony pas oznacza jedność.",
    // TD Chad
    "Vertical blue-yellow-red. Romania's blue is brighter; Chad's is a darker indigo.":
      "Pionowe pasy: niebieski, żółty i czerwony. Flaga Rumunii ma jaśniejszy niebieski; tu jest to ciemniejsze indygo.",
    "Lake Chad, once one of Africa's largest lakes, lost about 90% of its open water between the 1960s and the 1980s.":
      "Jezioro Czad, niegdyś jedno z największych jezior Afryki, między latami 60. a 80. XX wieku straciło około 90% otwartej wody.",
    // KM Comoros
    "Four horizontal stripes of yellow, white, red and blue, with a green triangle at the hoist holding a white crescent and four stars.":
      "Cztery poziome pasy: żółty, biały, czerwony i niebieski, z zielonym trójkątem przy drzewcu, a w nim biały półksiężyc i cztery gwiazdy.",
    "Comoros is the world's largest producer of ylang-ylang, a flower used in perfumes.":
      "Komory są największym na świecie producentem ylang-ylang – kwiatu używanego w perfumach.",
    // CG Republic of the Congo
    "Diagonal green-yellow-red stripes from lower left to upper right.":
      "Ukośne pasy: zielony, żółty i czerwony, biegnące od lewego dolnego do prawego górnego rogu.",
    "The Republic of the Congo has one of the highest urbanization rates in sub-Saharan Africa.":
      "Republika Konga ma jeden z najwyższych wskaźników urbanizacji w Afryce Subsaharyjskiej.",
    // CD DR Congo
    "Blue with a diagonal red stripe edged in yellow and a yellow star in the upper left.":
      "Niebieska z ukośnym czerwonym pasem w żółtym obramowaniu i żółtą gwiazdą w lewym górnym rogu.",
    "The DR Congo contains the world's second-largest tropical rainforest, after the Amazon.":
      "Na terenie DR Konga rośnie drugi co do wielkości tropikalny las deszczowy świata, po Amazonii.",
    // CI Côte d'Ivoire
    "Vertical orange-white-green. Ireland is the exact mirror: green-white-orange.":
      "Pionowe pasy: pomarańczowy, biały i zielony. Flaga Irlandii to dokładne lustrzane odbicie: zielony, biały, pomarańczowy.",
    "Côte d'Ivoire produces about 40% of the world's cocoa supply.":
      "Na Wybrzeże Kości Słoniowej przypada około 40% światowych dostaw kakao.",
    // DJ Djibouti
    "Horizontal light blue-over-green with a white triangle on the left containing a red star.":
      "Poziome pasy: błękitny nad zielonym, z białym trójkątem po lewej, a w nim czerwona gwiazda.",
    "Djibouti hosts more foreign military bases than almost any other country, due to its strategic location.":
      "Dzięki strategicznemu położeniu Dżibuti gości więcej zagranicznych baz wojskowych niż niemal każde inne państwo.",
    // EG Egypt
    "Horizontal red-white-black with the Eagle of Saladin in the center white stripe.":
      "Poziome pasy: czerwony, biały i czarny, z orłem Saladyna na środkowym, białym pasie.",
    "Egypt is home to the only surviving wonder of the ancient world — the Great Pyramid of Giza.":
      "W Egipcie znajduje się jedyny zachowany cud świata starożytnego – Wielka Piramida w Gizie.",
    // GQ Equatorial Guinea
    "Horizontal green-white-red with a blue triangle at the hoist and a silk-cotton tree coat of arms.":
      "Poziome pasy: zielony, biały i czerwony, z niebieskim trójkątem przy drzewcu i herbem z puchowcem.",
    "Equatorial Guinea is the only Spanish-speaking country in sub-Saharan Africa.":
      "Gwinea Równikowa jest jedynym hiszpańskojęzycznym państwem Afryki Subsaharyjskiej.",
    // ER Eritrea
    "Red triangle on the left (hoist) with a yellow olive wreath; horizontal green-blue stripes behind.":
      "Czerwony trójkąt po lewej (przy drzewcu) z żółtym wieńcem oliwnym; za nim poziome pasy zielony i niebieski.",
    "Eritrea gained independence from Ethiopia in 1993 after a 30-year war — one of Africa's longest.":
      "Erytrea uzyskała niepodległość od Etiopii w 1993 roku po 30-letniej wojnie – jednej z najdłuższych w Afryce.",
    // SZ Eswatini
    "Horizontal blue-yellow-red-yellow-blue with a black-and-white oxhide shield and spears in the center.":
      "Poziome pasy: niebieski, żółty, czerwony, żółty i niebieski, z czarno-białą tarczą z wołowej skóry i włóczniami pośrodku.",
    "Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.":
      "Eswatini (dawniej Suazi) to jedna z ostatnich monarchii absolutnych na świecie.",
    // ET Ethiopia
    "Horizontal green-yellow-red with a blue disc and yellow star in the center.":
      "Poziome pasy: zielony, żółty i czerwony, z niebieskim kołem i żółtą gwiazdą pośrodku.",
    "Ethiopia beat Italy at the Battle of Adwa in 1896, and its green, yellow and red were adopted by many newly independent African nations.":
      "Etiopia pokonała Włochy w bitwie pod Aduą w 1896 roku, a jej zieleń, żółć i czerwień przyjęło wiele nowo niepodległych państw afrykańskich.",
    // GA Gabon
    "Horizontal green-yellow-blue stripes, no symbol — one of the simplest African flags.":
      "Poziome pasy: zielony, żółty i niebieski, bez symbolu – jedna z najprostszych flag Afryki.",
    "Gabon is over 85% forested and has set aside about 11% of its land as national parks.":
      "Ponad 85% powierzchni Gabonu pokrywają lasy, a około 11% kraju przeznaczono na parki narodowe.",
    // GM Gambia
    "Horizontal red-blue-green stripes separated by thin white lines.":
      "Poziome pasy: czerwony, niebieski i zielony, oddzielone wąskimi białymi paskami.",
    "The Gambia is the smallest country in mainland Africa, a thin sliver of land surrounding the Gambia River.":
      "Gambia to najmniejsze państwo Afryki kontynentalnej – wąski pas lądu wokół rzeki Gambia.",
    // GH Ghana
    "Horizontal red-gold-green with a single black star in the center gold stripe.":
      "Poziome pasy: czerwony, złoty i zielony, z jedną czarną gwiazdą na środkowym, złotym pasie.",
    "Ghana was the first sub-Saharan African country to gain independence, in 1957.":
      "Ghana jako pierwszy kraj Afryki Subsaharyjskiej uzyskała niepodległość – w 1957 roku.",
    // GN Guinea
    "Vertical red-yellow-green — the same colors as Mali but in reverse order.":
      "Pionowe pasy: czerwony, żółty i zielony – te same barwy co na fladze Mali, ale w odwrotnej kolejności.",
    "Guinea holds the world's largest reserves of bauxite, the ore used to make aluminum.":
      "Gwinea ma największe na świecie złoża boksytu – rudy, z której produkuje się aluminium.",
    // GW Guinea-Bissau
    "Vertical red stripe with a black star on the left; horizontal yellow-green on the right.":
      "Pionowy czerwony pas z czarną gwiazdą po lewej; po prawej poziome pasy żółty i zielony.",
    "Guinea-Bissau's Bijagós Archipelago has about 88 islands and islets, but only 20 are inhabited all year.":
      "Archipelag Bijagós w Gwinei Bissau liczy około 88 wysp i wysepek, ale tylko 20 z nich jest zamieszkanych przez cały rok.",
    // KE Kenya
    "Horizontal black-red-green with thin white borders, and a Maasai shield and spears in the center.":
      "Poziome pasy: czarny, czerwony i zielony z wąskimi białymi obramowaniami, a pośrodku tarcza Masajów i włócznie.",
    "Kenya is home to the Great Rift Valley, one of the most geologically significant places on Earth.":
      "W Kenii leży Wielki Rów Wschodni, jedno z najważniejszych pod względem geologicznym miejsc na Ziemi.",
    // LS Lesotho
    "Horizontal blue-white-green with a black conical straw hat (mokorotlo) in the center.":
      "Poziome pasy: niebieski, biały i zielony, z czarnym stożkowym kapeluszem ze słomy (mokorotlo) pośrodku.",
    "Lesotho is one of only three countries in the world that is completely surrounded by one other country (South Africa).":
      "Lesotho to jedno z zaledwie trzech państw świata całkowicie otoczonych przez jedno inne państwo (Republikę Południowej Afryki).",
    // LR Liberia
    "Similar to the US flag: 11 red-white stripes and a blue canton, but with only ONE white star.":
      "Podobna do flagi USA: 11 czerwono-białych pasów i niebieski kanton, ale tylko JEDNA biała gwiazda.",
    "Liberia was founded in 1822 as a home for freed African Americans and in 1847 became Africa's first independent republic.":
      "Liberia powstała w 1822 roku jako dom dla wyzwolonych Afroamerykanów, a w 1847 roku stała się pierwszą niepodległą republiką Afryki.",
    // LY Libya
    "Horizontal red-black-green with a white crescent and star in the center.":
      "Poziome pasy: czerwony, czarny i zielony, z białym półksiężycem i gwiazdą pośrodku.",
    "Libya has the largest proven oil reserves in Africa.":
      "Libia ma największe potwierdzone złoża ropy naftowej w Afryce.",
    // MG Madagascar
    "Vertical white stripe on the left, with horizontal red-over-green on the right.":
      "Pionowy biały pas po lewej, a po prawej poziome pasy: czerwony nad zielonym.",
    "Madagascar is the world's fourth-largest island and home to species found nowhere else on Earth.":
      "Madagaskar to czwarta co do wielkości wyspa świata; żyją na nim gatunki niespotykane nigdzie indziej na Ziemi.",
    // MW Malawi
    "Horizontal black-red-green with a rising red sun in the center of the black stripe.":
      "Poziome pasy: czarny, czerwony i zielony, z czerwonym wschodzącym słońcem pośrodku czarnego pasa.",
    "Malawi is nicknamed \"the Warm Heart of Africa\" for the friendliness of its people.":
      "Malawi nosi przydomek „Ciepłe serce Afryki” ze względu na życzliwość mieszkańców.",
    // ML Mali
    "Vertical green-yellow-red with no symbol. Senegal has a green star; Guinea reverses the order.":
      "Pionowe pasy: zielony, żółty i czerwony, bez symbolu. Flaga Senegalu ma zieloną gwiazdę, a Gwinei – odwrotną kolejność barw.",
    "Timbuktu, a city in Mali, was once one of the wealthiest cities in the world and a major Islamic scholarship center.":
      "Timbuktu, miasto w Mali, było niegdyś jednym z najbogatszych miast świata i ważnym ośrodkiem nauki islamskiej.",
    // MR Mauritania
    "Green with a yellow crescent and star, and horizontal red stripes top and bottom.":
      "Zielona z żółtym półksiężycem i gwiazdą oraz poziomymi czerwonymi pasami u góry i u dołu.",
    "Mauritania was the last country in the world to officially abolish slavery, in 1981 (criminalized in 2007).":
      "Mauretania jako ostatnie państwo świata oficjalnie zniosła niewolnictwo – w 1981 roku (karalne stało się w 2007 roku).",
    // MU Mauritius
    "Horizontal red-blue-yellow-green stripes — four equal bands.":
      "Poziome pasy: czerwony, niebieski, żółty i zielony – cztery równe pasy.",
    "Mauritius is famous as the home of the now-extinct dodo bird.":
      "Mauritius słynie jako ojczyzna wymarłego już ptaka dodo.",
    // MA Morocco
    "Red with a green five-pointed star (the Seal of Solomon) in the center.":
      "Czerwona z zieloną pięcioramienną gwiazdą (pieczęcią Salomona) pośrodku.",
    "Morocco's University of al-Qarawiyyin, founded in Fez in 859, is listed by UNESCO and Guinness as the world's oldest continually operating university.":
      "Marokański uniwersytet al-Karawijjin w Fezie, założony w 859 roku, UNESCO i Księga rekordów Guinnessa uznają za najstarszy nieprzerwanie działający uniwersytet świata.",
    // MZ Mozambique
    "Horizontal green-black-yellow edged in white, with a red triangle at the hoist bearing a star, a Kalashnikov rifle, a hoe and a book.":
      "Poziome pasy: zielony, czarny i żółty z białymi obramowaniami, a przy drzewcu czerwony trójkąt z gwiazdą, karabinem Kałasznikowa, motyką i książką.",
    "Mozambique has the only national flag with a modern assault rifle on it (an AK-47).":
      "Mozambik ma jedyną flagę państwową z nowoczesnym karabinem szturmowym (AK-47).",
    // NA Namibia
    "Diagonal red-white stripe from lower left to upper right; blue in upper left, green in lower right, with a yellow sun.":
      "Ukośny czerwono-biały pas od lewego dolnego do prawego górnego rogu; niebieski w lewym górnym rogu, zielony w prawym dolnym, z żółtym słońcem.",
    "Namibia is one of the most sparsely populated countries in the world, with fewer than four people per square kilometer.":
      "Namibia to jedno z najrzadziej zaludnionych państw świata – mniej niż cztery osoby na kilometr kwadratowy.",
    // NE Niger
    "Horizontal orange-white-green with an orange circle in the center white stripe.":
      "Poziome pasy: pomarańczowy, biały i zielony, z pomarańczowym kołem na środkowym, białym pasie.",
    "Niger is the largest country in West Africa and one of the hottest countries on Earth.":
      "Niger jest największym państwem Afryki Zachodniej i jednym z najgorętszych krajów na Ziemi.",
    // NG Nigeria
    "Two vertical green stripes flanking a white center — no symbol, no other colors.":
      "Dwa pionowe zielone pasy po bokach białego środka – bez symbolu i innych barw.",
    "Nigeria is Africa's most populous country and home to more than 500 distinct languages.":
      "Nigeria jest najludniejszym państwem Afryki; mówi się tam ponad 500 różnymi językami.",
    // RW Rwanda
    "Horizontal light blue-yellow-green with a sun in the upper right corner.":
      "Poziome pasy: błękitny, żółty i zielony, ze słońcem w prawym górnym rogu.",
    "Rwanda has one of the highest percentages of women in parliament in the world, over 60%.":
      "Rwanda ma jeden z najwyższych na świecie odsetków kobiet w parlamencie – ponad 60%.",
    // ST São Tomé and Príncipe
    "Horizontal green-yellow-green with a red triangle at the hoist and two black stars in the yellow stripe.":
      "Poziome pasy: zielony, żółty i zielony, z czerwonym trójkątem przy drzewcu i dwiema czarnymi gwiazdami na żółtym pasie.",
    "São Tomé and Príncipe is Africa's second-smallest country, and by 1905 it was the world's largest producer of cocoa.":
      "Wyspy Świętego Tomasza i Książęca to drugie najmniejsze państwo Afryki, a do 1905 roku stały się największym producentem kakao na świecie.",
    // SN Senegal
    "Vertical green-yellow-red with a green star in the yellow center band.":
      "Pionowe pasy: zielony, żółty i czerwony, z zieloną gwiazdą na środkowym, żółtym pasie.",
    "Dakar, Senegal's capital, was the finish line of the famous Paris-Dakar Rally for nearly 30 years.":
      "Dakar, stolica Senegalu, przez prawie 30 lat był metą słynnego Rajdu Paryż–Dakar.",
    // SC Seychelles
    "Five oblique bands of blue, yellow, red, white and green fanning out from the lower-hoist corner.":
      "Pięć ukośnych pasów – niebieski, żółty, czerwony, biały i zielony – rozchodzących się wachlarzem od dolnego rogu przy drzewcu.",
    "Seychelles is Africa's smallest country — an Indian Ocean archipelago of 115 islands, home to the giant Aldabra tortoise and the coco de mer, which bears the world's largest seed.":
      "Seszele to najmniejsze państwo Afryki – archipelag 115 wysp na Oceanie Indyjskim, gdzie żyją żółwie olbrzymie z Aldabry i rośnie lodoicja seszelska (coco de mer), która ma największe nasiona na świecie.",
    // SL Sierra Leone
    "Horizontal green-white-blue stripes — simple, no symbol.":
      "Poziome pasy: zielony, biały i niebieski – prosto, bez symbolu.",
    "Freetown, Sierra Leone's capital, has the largest natural harbor in Africa.":
      "Freetown, stolica Sierra Leone, ma największy naturalny port w Afryce.",
    // SO Somalia
    "Light blue field with a white five-pointed star in the center.":
      "Błękitne pole z białą pięcioramienną gwiazdą pośrodku.",
    "The Somali coastline is the longest on the African mainland at about 3,333 km.":
      "Wybrzeże Somalii jest najdłuższe w kontynentalnej Afryce – ma około 3333 km.",
    // ZA South Africa
    "Unique Y-shaped green chevron splitting red-blue horizontals from a black-yellow-white wedge at the hoist.":
      "Niepowtarzalny zielony pas w kształcie litery Y oddziela poziome pasy czerwony i niebieski od czarno-żółto-białego klina przy drzewcu.",
    "South Africa has three capital cities: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).":
      "Republika Południowej Afryki ma trzy stolice: Pretorię (wykonawczą), Kapsztad (ustawodawczą) i Bloemfontein (sądowniczą).",
    // SS South Sudan
    "Horizontal black-red-green with white borders and a blue triangle at the hoist containing a yellow star.":
      "Poziome pasy: czarny, czerwony i zielony z białymi obramowaniami oraz niebieski trójkąt przy drzewcu z żółtą gwiazdą.",
    "South Sudan is the world's newest internationally recognized country, having gained independence in 2011.":
      "Sudan Południowy jest najmłodszym państwem świata uznawanym na arenie międzynarodowej – niepodległość uzyskał w 2011 roku.",
    // SD Sudan
    "Horizontal red-white-black with a green triangle at the hoist.":
      "Poziome pasy: czerwony, biały i czarny, z zielonym trójkątem przy drzewcu.",
    "Sudan has more ancient pyramids than Egypt — over 200 pyramids built by the Kushite kingdoms.":
      "Sudan ma więcej starożytnych piramid niż Egipt – ponad 200 piramid zbudowanych przez kuszyckie królestwa.",
    // TZ Tanzania
    "Diagonal black stripe with yellow borders going from lower left to upper right; green top left, blue bottom right.":
      "Ukośny czarny pas z żółtymi obramowaniami od lewego dolnego do prawego górnego rogu; zielony u góry po lewej, niebieski u dołu po prawej.",
    "Tanzania is home to Mount Kilimanjaro, the highest peak in Africa at 5,895 meters.":
      "W Tanzanii wznosi się Kilimandżaro, najwyższy szczyt Afryki, o wysokości 5895 m.",
    // TG Togo
    "Five horizontal stripes (green-yellow alternating) with a red canton and white star.":
      "Pięć poziomych pasów (na przemian zielone i żółte) z czerwonym kantonem i białą gwiazdą.",
    "Togo is a narrow strip of a country, less than 115 km wide between Ghana and Benin.":
      "Togo to wąski pas lądu – między Ghaną a Beninem ma mniej niż 115 km szerokości.",
    // TN Tunisia
    "Red with a white circle containing a red crescent and star.":
      "Czerwona z białym kołem, a w nim czerwony półksiężyc i gwiazda.",
    "Luke Skywalker's home planet Tatooine is named after Tataouine in Tunisia, and his family's home was filmed in Matmata.":
      "Tatooine, rodzinna planeta Luke’a Skywalkera, wzięła nazwę od miasta Tataouine w Tunezji, a dom jego rodziny filmowano w Matmacie.",
    // UG Uganda
    "Six horizontal stripes (black-yellow-red repeating) with a white circle containing a gray crowned crane.":
      "Sześć poziomych pasów (czarny, żółty i czerwony, dwa razy) z białym kołem, a w nim koronnik szary (żuraw).",
    "Uganda's Bwindi Impenetrable Forest is home to almost half of the world's mountain gorillas.":
      "W Nieprzeniknionym Lesie Bwindi w Ugandzie żyje prawie połowa wszystkich goryli górskich na świecie.",
    // ZM Zambia
    "Green field with a vertical stripe of red-black-orange on the right and an orange eagle in the top right.":
      "Zielone pole z pionowymi pasami czerwonym, czarnym i pomarańczowym po prawej i pomarańczowym orłem w prawym górnym rogu.",
    "Zambia and Zimbabwe share Victoria Falls — one of the world's largest waterfalls.":
      "Zambia i Zimbabwe dzielą się wodospadem Wiktorii – jednym z największych wodospadów świata.",
    // ZW Zimbabwe
    "Seven horizontal stripes (green-yellow-red-black-red-yellow-green) with a white triangle at the hoist bearing a bird and red star.":
      "Siedem poziomych pasów (zielony, żółty, czerwony, czarny, czerwony, żółty, zielony) z białym trójkątem przy drzewcu, a na nim ptak i czerwona gwiazda.",
    "Zimbabwe has one of the highest literacy rates in Africa at over 90%.":
      "Zimbabwe ma jeden z najwyższych wskaźników alfabetyzacji w Afryce – ponad 90%.",

    // ── Asia ────────────────────────────────────────────────────────
    // AF Afghanistan
    "Black-red-green vertical stripes with the Shahada and mosque emblem in the center.":
      "Pionowe pasy: czarny, czerwony i zielony, z szahadą i godłem z meczetem pośrodku.",
    "Afghanistan has been a crossroads of civilizations for millennia, and caves at Bamiyan hold the oldest known oil paintings, from the 7th century.":
      "Afganistan od tysiącleci jest skrzyżowaniem cywilizacji, a w jaskiniach Bamianu znajdują się najstarsze znane obrazy olejne, z VII wieku.",
    // AM Armenia
    "Horizontal red-blue-orange stripes.": "Poziome pasy: czerwony, niebieski i pomarańczowy.",
    "Armenia was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD.":
      "Armenia jako pierwsza na świecie uczyniła chrześcijaństwo religią państwową – według tradycji w 301 roku n.e.",
    // AZ Azerbaijan
    "Horizontal blue-red-green with a white crescent and eight-pointed star in the red stripe.":
      "Poziome pasy: niebieski, czerwony i zielony, z białym półksiężycem i ośmioramienną gwiazdą na czerwonym pasie.",
    "Azerbaijan was the world's first predominantly Muslim nation to operate as a democratic republic, in 1918.":
      "Azerbejdżan był w 1918 roku pierwszym na świecie państwem o przeważnie muzułmańskiej ludności, które działało jako republika demokratyczna.",
    // BD Bangladesh
    "Green field with a red disc offset slightly to the left. Japan is white with red disc.":
      "Zielone pole z czerwonym kołem lekko przesuniętym w lewo. Flaga Japonii jest biała z czerwonym kołem.",
    "Bangladesh is home to the Sundarbans, the world's largest mangrove forest, shared with India.":
      "W Bangladeszu leżą Sundarbany, największy las namorzynowy na świecie, wspólny z Indiami.",
    // BT Bhutan
    "Diagonally split yellow and orange with a white dragon (Druk) in the center.":
      "Podzielona ukośnie na żółć i pomarańcz, z białym smokiem (Druk) pośrodku.",
    "Bhutan measures its progress by Gross National Happiness, which its king declared in the 1970s to be \"more important than Gross National Product\".":
      "Bhutan mierzy swój rozwój Szczęściem Narodowym Brutto, które jego król w latach 70. uznał za „ważniejsze niż Produkt Narodowy Brutto”.",
    // BN Brunei
    "Yellow with black and white diagonal stripes and the Brunei coat of arms in the center.":
      "Żółta z czarnym i białym pasem ukośnym oraz herbem państwowym pośrodku.",
    "Brunei's sultan is one of the wealthiest individuals in the world, with a 1,788-room palace.":
      "Sułtan Brunei należy do najbogatszych ludzi świata; jego pałac ma 1788 pokoi.",
    // KH Cambodia
    "Horizontal blue-red-blue with an image of Angkor Wat in the center.":
      "Poziome pasy: niebieski, czerwony i niebieski, z wizerunkiem Angkor Wat pośrodku.",
    "Cambodia is home to Angkor Wat, the world's largest religious monument.":
      "W Kambodży znajduje się Angkor Wat, największa budowla sakralna na świecie.",
    // CN China
    "Red with one large yellow star and four smaller yellow stars in the upper left.":
      "Czerwona z jedną dużą żółtą gwiazdą i czterema mniejszymi żółtymi gwiazdami w lewym górnym rogu.",
    "China is one of the world's oldest continuous civilizations, with written records going back more than 3,000 years.":
      "Chiny to jedna z najstarszych nieprzerwanie istniejących cywilizacji świata – jej pisane zapiski sięgają ponad 3000 lat wstecz.",
    // GE Georgia
    "White with a large red cross and four smaller red crosses in each quadrant (Five Cross Flag).":
      "Biała z dużym czerwonym krzyżem i czterema mniejszymi czerwonymi krzyżami w każdej ćwiartce (flaga pięciu krzyży).",
    "Georgia's winemaking tradition dates back 8,000 years — it is considered the birthplace of wine.":
      "Gruzińska tradycja winiarska liczy 8000 lat – Gruzja uchodzi za kolebkę wina.",
    // IN India
    "Horizontal saffron-white-green with a blue 24-spoke Ashoka Chakra in the white stripe.":
      "Poziome pasy: szafranowy, biały i zielony, z niebieskim kołem Aśoki (Ashoka Chakra) o 24 szprychach na białym pasie.",
    "Indian mathematicians gave the world zero as a number and the decimal place-value system, and chess grew from India's chaturanga.":
      "Indyjscy matematycy dali światu zero jako liczbę i pozycyjny system dziesiątkowy, a szachy wyrosły z indyjskiej czaturangi.",
    // ID Indonesia
    "Horizontal red-over-white. Monaco is red-over-white but narrower. Poland is the reverse: white-over-red.":
      "Poziome pasy: czerwony nad białym. Flaga Monako też jest czerwono-biała, ale węższa. Flaga Polski jest odwrotna: biel nad czerwienią.",
    "Indonesia is the world's largest archipelago, comprising over 17,000 islands.":
      "Indonezja to największy archipelag świata – liczy ponad 17\u00a0000 wysp.",
    // JP Japan
    "White with a red disc (Hinomaru) in the exact center. Bangladesh is green with its red disc set slightly left of center.":
      "Biała z czerwonym kołem (hinomaru) dokładnie pośrodku. Flaga Bangladeszu jest zielona, a jej czerwone koło jest lekko przesunięte w lewo od środka.",
    "Japan's Kongō Gumi, a temple builder founded in 578 AD, is often called the world's oldest company.":
      "Japońska firma Kongō Gumi, budowniczy świątyń założony w 578 roku n.e., często nazywana jest najstarszym przedsiębiorstwem świata.",
    // KZ Kazakhstan
    "Light blue with a yellow sun and soaring eagle in the center, and a decorative yellow ornament running down the hoist.":
      "Błękitna z żółtym słońcem i szybującym orłem pośrodku oraz ozdobnym żółtym ornamentem biegnącym wzdłuż drzewca.",
    "Kazakhstan is the world's largest landlocked country and the ninth-largest country overall.":
      "Kazachstan jest największym na świecie państwem bez dostępu do morza i dziewiątym co do wielkości państwem w ogóle.",
    // KG Kyrgyzstan
    "Red with a yellow sun containing a stylized yurt top-opening design.":
      "Czerwona z żółtym słońcem, a w nim stylizowane zwieńczenie jurty.",
    "Kyrgyzstan is home to one of the world's largest walnut forests.":
      "W Kirgistanie rośnie jeden z największych lasów orzechowych na świecie.",
    // LA Laos
    "Horizontal red-blue-red with a white circle in the blue center stripe.":
      "Poziome pasy: czerwony, niebieski i czerwony, z białym kołem na środkowym, niebieskim pasie.",
    "Laos is the most heavily bombed country per person in history: the US dropped over 2 million tons of bombs on it from 1964 to 1973.":
      "Laos to najciężej bombardowany kraj w historii w przeliczeniu na mieszkańca: w latach 1964–1973 Stany Zjednoczone zrzuciły na niego ponad 2 mln ton bomb.",
    // MY Malaysia
    "Fourteen alternating red-white stripes with a blue canton containing a crescent and 14-pointed star.":
      "Czternaście naprzemiennych czerwonych i białych pasów oraz niebieski kanton z półksiężycem i czternastoramienną gwiazdą.",
    "The 14 stripes and 14-pointed star on Malaysia's flag stand for its 13 states and the federal territories.":
      "Czternaście pasów i czternastoramienna gwiazda na fladze Malezji oznaczają jej 13 stanów i terytoria federalne.",
    // MV Maldives
    "Red border, green center rectangle, white crescent.":
      "Czerwona obwódka, zielony prostokąt pośrodku, biały półksiężyc.",
    "The Maldives is the world's lowest-lying country, about 1.5 meters above sea level on average, and one of the most at risk from rising seas.":
      "Malediwy to najniżej położone państwo świata – średnio około 1,5 metra nad poziomem morza – i jedno z najbardziej zagrożonych podnoszeniem się poziomu mórz.",
    // MN Mongolia
    "Vertical red-blue-red with a golden Soyombo symbol on the left red stripe.":
      "Pionowe pasy: czerwony, niebieski i czerwony, ze złotym symbolem sojombo na lewym, czerwonym pasie.",
    "Mongolia has the lowest population density of any country in the world.":
      "Mongolia ma najmniejszą gęstość zaludnienia ze wszystkich państw świata.",
    // MM Myanmar
    "Horizontal yellow-green-red with a large white five-pointed star in the center.":
      "Poziome pasy: żółty, zielony i czerwony, z dużą białą pięcioramienną gwiazdą pośrodku.",
    "Myanmar produces more than 70% of the world's high-quality jadeite jade.":
      "Z Mjanmy pochodzi ponad 70% światowego jadeitu wysokiej jakości.",
    // NP Nepal
    "The world's only non-rectangular national flag — two stacked red triangles with blue borders.":
      "Jedyna na świecie nieprostokątna flaga państwowa – dwa czerwone trójkąty jeden nad drugim, w niebieskim obramowaniu.",
    "Nepal is home to eight of the world's ten tallest mountains, including Mount Everest.":
      "W Nepalu wznosi się osiem z dziesięciu najwyższych gór świata, w tym Mount Everest.",
    // KP North Korea
    "Horizontal blue-red-blue with white borders, and a white circle with a red star on the red stripe.":
      "Poziome pasy: niebieski, czerwony i niebieski z białymi obramowaniami oraz białe koło z czerwoną gwiazdą na czerwonym pasie.",
    "North Korea and South Korea are still technically at war — only an armistice, not a peace treaty, was signed in 1953.":
      "Korea Północna i Korea Południowa formalnie wciąż są w stanie wojny – w 1953 roku podpisano tylko rozejm, a nie traktat pokojowy.",
    // PK Pakistan
    "Dark green with a white vertical stripe at the hoist and a white crescent and star.":
      "Ciemnozielona z białym pionowym pasem przy drzewcu oraz białym półksiężycem i gwiazdą.",
    "Pakistan is home to five of the world's fourteen 8,000-meter peaks.":
      "W Pakistanie wznosi się pięć z czternastu ośmiotysięczników świata.",
    // PH Philippines
    "Horizontal blue-over-red with a white equilateral triangle at the hoist containing a sun and three stars.":
      "Poziome pasy: niebieski nad czerwonym, z białym trójkątem równobocznym przy drzewcu, a w nim słońce i trzy gwiazdy.",
    "The Philippine flag is flown upside down, with red on top, to show that the country is at war.":
      "Flagę Filipin wywiesza się odwróconą, czerwienią do góry, na znak, że kraj jest w stanie wojny.",
    // SG Singapore
    "Horizontal red-over-white with a white crescent and five white stars on the red half.":
      "Poziome pasy: czerwony nad białym, z białym półksiężycem i pięcioma białymi gwiazdami na czerwonej połowie.",
    "The five stars on Singapore's flag stand for democracy, peace, progress, justice and equality.":
      "Pięć gwiazd na fladze Singapuru oznacza demokrację, pokój, postęp, sprawiedliwość i równość.",
    // LK Sri Lanka
    "Dark red with a golden lion holding a sword, surrounded by four bo leaves; green and orange vertical stripes on the left.":
      "Ciemnoczerwona ze złotym lwem trzymającym miecz, otoczonym czterema liśćmi drzewa bo; po lewej pionowe pasy zielony i pomarańczowy.",
    "In 1960 Sri Lanka elected the world's first female prime minister, Sirimavo Bandaranaike.":
      "W 1960 roku Sri Lanka wybrała pierwszą na świecie kobietę premiera – Sirimavo Bandaranaike.",
    // KR South Korea
    "White with a red-blue yin-yang (Taeguk) circle and four black trigrams in the corners.":
      "Biała z czerwono-niebieskim kołem yin-yang (taeguk) i czterema czarnymi trygramami w rogach.",
    "South Korea's flag, the Taegukgi, surrounds its red-and-blue yin-yang with four trigrams for heaven, earth, water and fire.":
      "Flaga Korei Południowej, Taegukgi, otacza czerwono-niebieskie yin-yang czterema trygramami oznaczającymi niebo, ziemię, wodę i ogień.",
    // TW Taiwan
    "Red field with a blue canton bearing a white sun of twelve rays — the \"Blue Sky, White Sun\".":
      "Czerwone pole z niebieskim kantonem, a w nim białe słońce o dwunastu promieniach – „Błękitne niebo, białe słońce”.",
    "Taiwan, officially the Republic of China, produces the majority of the world's most advanced semiconductors; Taipei 101 was the world's tallest building from 2004 to 2010.":
      "Tajwan, oficjalnie Republika Chińska, wytwarza większość najbardziej zaawansowanych półprzewodników na świecie; Taipei 101 był najwyższym budynkiem świata w latach 2004–2010.",
    // TJ Tajikistan
    "Horizontal red-white-green with a gold crown and seven stars in the center white stripe.":
      "Poziome pasy: czerwony, biały i zielony, ze złotą koroną i siedmioma gwiazdami na środkowym, białym pasie.",
    "Mountains cover more than 90% of Tajikistan, and its Pamirs are known as the \"Roof of the World\".":
      "Góry zajmują ponad 90% powierzchni Tadżykistanu, a jego Pamir nazywany jest „Dachem Świata”.",
    // TH Thailand
    "Horizontal red-white-blue-white-red — the blue center stripe is twice the width of the others.":
      "Poziome pasy: czerwony, biały, niebieski, biały i czerwony – środkowy, niebieski pas jest dwa razy szerszy od pozostałych.",
    "Thailand is one of the world's biggest rice exporters and the only South-East Asian country never colonized by a European power.":
      "Tajlandia jest jednym z największych eksporterów ryżu na świecie i jedynym krajem Azji Południowo-Wschodniej, którego nigdy nie skolonizowało żadne mocarstwo europejskie.",
    // TL Timor-Leste
    "Black triangle at hoist with a white star, red field, yellow triangle behind the black.":
      "Czarny trójkąt przy drzewcu z białą gwiazdą, czerwone pole, a za czarnym trójkątem żółty.",
    "Timor-Leste is one of the world's newest countries, gaining independence in 2002.":
      "Timor Wschodni to jedno z najmłodszych państw świata – niepodległość uzyskał w 2002 roku.",
    // TM Turkmenistan
    "Dark green with a vertical red stripe near the hoist bearing intricate carpet gul patterns.":
      "Ciemnozielona z pionowym czerwonym pasem blisko drzewca, na którym widnieją misterne wzory dywanowe (göl).",
    "Turkmenistan has one of the world's largest natural gas reserves and a burning crater called \"The Door to Hell.\"":
      "Turkmenistan ma jedne z największych złóż gazu ziemnego na świecie i płonący krater zwany „Wrotami Piekła”.",
    // UZ Uzbekistan
    "Horizontal blue-white-green with thin red borders and a crescent with twelve stars on the blue stripe.":
      "Poziome pasy: niebieski, biały i zielony z wąskimi czerwonymi obramowaniami oraz półksiężyc z dwunastoma gwiazdami na niebieskim pasie.",
    "Uzbekistan's Muruntau, in the Kyzylkum Desert, is one of the largest open-pit gold mines in the world.":
      "Muruntau w Uzbekistanie, na pustyni Kyzył-kum, to jedna z największych odkrywkowych kopalń złota na świecie.",
    // VN Vietnam
    "Solid red with ONE large five-pointed yellow star in the center. China has FIVE stars in the upper left.":
      "Jednolita czerwień z JEDNĄ dużą pięcioramienną żółtą gwiazdą pośrodku. Flaga Chin ma PIĘĆ gwiazd w lewym górnym rogu.",
    "Vietnam is one of the world's largest exporters of coffee, second only to Brazil.":
      "Wietnam jest jednym z największych eksporterów kawy na świecie – ustępuje tylko Brazylii.",

    // ── Middle East ─────────────────────────────────────────────────
    // BH Bahrain
    "Red with a white band at the hoist ending in five white points. Qatar is similar but maroon, longer and with nine points.":
      "Czerwona z białym pasem przy drzewcu zakończonym pięcioma białymi zębami. Flaga Kataru jest podobna, ale bordowa, dłuższa i ma dziewięć zębów.",
    "Bahrain struck oil in 1932, the first discovery on the Arab side of the Persian Gulf.":
      "W 1932 roku w Bahrajnie natrafiono na ropę – było to pierwsze odkrycie po arabskiej stronie Zatoki Perskiej.",
    // IR Iran
    "Horizontal green-white-red with the Allah emblem and \"Allahu Akbar\" inscribed on the borders.":
      "Poziome pasy: zielony, biały i czerwony, z godłem „Allah” i napisem „Allahu akbar” na krawędziach pasów.",
    "The words \"Allahu Akbar\" are written 22 times along the edges of Iran's flag, 11 times each on the green and red bands.":
      "Słowa „Allahu akbar” powtarzają się 22 razy wzdłuż krawędzi flagi Iranu – po 11 razy na zielonym i na czerwonym pasie.",
    // IQ Iraq
    "Horizontal red-white-black with the Takbir written in Arabic in the white stripe.":
      "Poziome pasy: czerwony, biały i czarny, z takbirem zapisanym po arabsku na białym pasie.",
    "Iraq (Mesopotamia) is called the cradle of civilization: some of the earliest known writing, law codes and wheels come from there.":
      "Irak (Mezopotamia) nazywa się kolebką cywilizacji: stamtąd pochodzą jedne z najwcześniejszych znanych pism, kodeksów praw i kół.",
    // IL Israel
    "White with two horizontal blue stripes and a blue Star of David in the center.":
      "Biała z dwoma poziomymi niebieskimi pasami i niebieską Gwiazdą Dawida pośrodku.",
    "The blue stripes on Israel's flag are modeled on the tallit, the Jewish prayer shawl.":
      "Niebieskie pasy na fladze Izraela wzorowane są na tałesie, żydowskim szalu modlitewnym.",
    // JO Jordan
    "Horizontal black-white-green with a red triangle at the hoist containing a white seven-pointed star.":
      "Poziome pasy: czarny, biały i zielony, z czerwonym trójkątem przy drzewcu, a w nim biała siedmioramienna gwiazda.",
    "Jordan is home to Petra, the ancient rose-red city carved into rock, one of the New Seven Wonders.":
      "W Jordanii leży Petra, starożytne różowoczerwone miasto wykute w skale, jeden z nowych siedmiu cudów świata.",
    // KW Kuwait
    "Horizontal green-white-red with a black trapezoid at the hoist.":
      "Poziome pasy: zielony, biały i czerwony, z czarnym trapezem przy drzewcu.",
    "Kuwait adopted a constitution in 1962 and elected a parliament in 1963, the first Arab Gulf monarchy to do so.":
      "Kuwejt przyjął konstytucję w 1962 roku i wybrał parlament w 1963 roku – jako pierwsza arabska monarchia nad Zatoką Perską.",
    // LB Lebanon
    "Horizontal red-white-red with a green cedar tree in the white center.":
      "Poziome pasy: czerwony, biały i czerwony, z zielonym cedrem na środkowym, białym pasie.",
    "Lebanon's flag is one of the few national flags with a tree on it: the Lebanese cedar, which grows in the country's mountains.":
      "Flaga Libanu jest jedną z nielicznych flag państwowych z drzewem: to cedr libański, który rośnie w górach tego kraju.",
    // OM Oman
    "Horizontal white-red-green with a vertical red stripe at the hoist bearing the Omani coat of arms.":
      "Poziome pasy: biały, czerwony i zielony, z pionowym czerwonym pasem przy drzewcu, na którym widnieje herb państwowy.",
    "Oman has been continuously ruled by the same family, the Al Said dynasty, since 1744.":
      "Omanem od 1744 roku nieprzerwanie rządzi ta sama rodzina, dynastia Al Said.",
    // PS Palestine
    "Horizontal black-white-green with a red triangle at the hoist — similar to Jordan but no star.":
      "Poziome pasy: czarny, biały i zielony, z czerwonym trójkątem przy drzewcu – podobna do flagi Jordanii, ale bez gwiazdy.",
    "Palestine is recognized as a state by more than 150 of the 193 UN member states.":
      "Palestynę jako państwo uznaje ponad 150 ze 193 państw członkowskich ONZ.",
    // QA Qatar
    "Maroon (not red) with a serrated white stripe on the left. Bahrain is red, not maroon.":
      "Bordowa (nie czerwona) z ząbkowanym białym pasem po lewej. Flaga Bahrajnu jest czerwona, nie bordowa.",
    "Qatar's flag is the only national flag more than twice as long as it is tall, at a ratio of 11:28.":
      "Flaga Kataru jako jedyna flaga państwowa jest ponad dwa razy dłuższa niż wysoka – ma proporcje 11:28.",
    // SA Saudi Arabia
    "Dark green with white Arabic script (the Shahada) and a white sword below it.":
      "Ciemnozielona z białym arabskim napisem (szahadą) i białym mieczem pod nim.",
    "Saudi Arabia is the world's largest country with no permanent river.":
      "Arabia Saudyjska to największe państwo świata bez żadnej stałej rzeki.",
    // SY Syria
    "Horizontal green-white-black with three red stars in the white stripe.":
      "Poziome pasy: zielony, biały i czarny, z trzema czerwonymi gwiazdami na białym pasie.",
    "Syria is home to Damascus, one of the oldest continuously inhabited cities in the world.":
      "W Syrii leży Damaszek, jedno z najstarszych nieprzerwanie zamieszkanych miast świata.",
    // TR Turkey
    "Red with a white crescent and five-pointed star. Tunisia is similar but has a white disc behind the crescent.":
      "Czerwona z białym półksiężycem i pięcioramienną gwiazdą. Flaga Tunezji jest podobna, ale za półksiężycem ma białe koło.",
    "Istanbul straddles the Bosphorus, with about two-thirds of its people in Europe and the rest in Asia.":
      "Stambuł leży po obu stronach Bosforu: około dwóch trzecich mieszkańców żyje w Europie, a reszta w Azji.",
    // AE UAE
    "Horizontal green-white-black with a vertical red stripe at the hoist.":
      "Poziome pasy: zielony, biały i czarny, z pionowym czerwonym pasem przy drzewcu.",
    "The UAE is home to the world's tallest building, the Burj Khalifa, at 828 meters.":
      "W Zjednoczonych Emiratach Arabskich stoi najwyższy budynek świata, Burdż Chalifa, mierzący 828 metrów.",
    // YE Yemen
    "Simple horizontal red-white-black stripes, no symbol. Similar to Egypt and Iraq but with NO emblem.":
      "Proste poziome pasy: czerwony, biały i czarny, bez symbolu. Podobna do flag Egiptu i Iraku, ale BEZ godła.",
    "Yemen is home to the ancient city of Shibam, nicknamed the \"Manhattan of the Desert\" for its skyscraper mudbrick towers.":
      "W Jemenie leży starożytne miasto Szibam, nazywane „Manhattanem pustyni” ze względu na wieżowce z suszonej cegły.",

    // ── Americas ────────────────────────────────────────────────────
    // AG Antigua and Barbuda
    "Red field with a large V of black, blue and white, and a golden sun rising from the black band.":
      "Czerwone pole z dużą literą V w barwach czarnej, niebieskiej i białej oraz złotym słońcem wschodzącym z czarnego pasa.",
    "Antigua has 365 beaches — one for every day of the year, according to local legend.":
      "Antigua ma 365 plaż – według miejscowej legendy po jednej na każdy dzień roku.",
    // AR Argentina
    "Horizontal light blue-white-light blue with a yellow Sun of May in the center.":
      "Poziome pasy: błękitny, biały i błękitny, z żółtym Słońcem Majowym pośrodku.",
    "Argentina has produced more Nobel Prize winners in the sciences than any other Latin American country.":
      "Argentyna ma więcej laureatów Nagrody Nobla w dziedzinach naukowych niż jakikolwiek inny kraj Ameryki Łacińskiej.",
    // BS Bahamas
    "Horizontal blue-gold-blue with a black equilateral triangle at the hoist.":
      "Poziome pasy: niebieski, złoty i niebieski, z czarnym trójkątem równobocznym przy drzewcu.",
    "The Bahamas is made up of about 700 islands, and Columbus made his first landfall in the Americas there, in 1492.":
      "Bahamy składają się z około 700 wysp; to tam w 1492 roku Kolumb po raz pierwszy dotarł do lądu w Ameryce.",
    // BB Barbados
    "Vertical blue-gold-blue with a broken black trident (Neptune's trident) in the center.":
      "Pionowe pasy: niebieski, złoty i niebieski, ze złamanym czarnym trójzębem (trójzębem Neptuna) pośrodku.",
    "Barbados's parliament, first held in 1639, is the third-oldest legislature in the Americas.":
      "Parlament Barbadosu, który po raz pierwszy zebrał się w 1639 roku, jest trzecim najstarszym organem ustawodawczym w obu Amerykach.",
    // BZ Belize
    "Royal blue with red stripes top and bottom, and a white circle with the coat of arms in the center.":
      "Ciemnoniebieska z czerwonymi pasami u góry i u dołu oraz białym kołem z herbem pośrodku.",
    "Belize is home to the world's second-largest barrier reef, the Mesoamerican Barrier Reef.":
      "W Belize znajduje się druga co do wielkości rafa barierowa świata – Mezoamerykańska Rafa Barierowa.",
    // BO Bolivia
    "Horizontal red-yellow-green with the Bolivian coat of arms in the center.":
      "Poziome pasy: czerwony, żółty i zielony, z herbem państwowym pośrodku.",
    "Bolivia has two capital cities: Sucre (constitutional) and La Paz (seat of government).":
      "Boliwia ma dwie stolice: Sucre (konstytucyjną) i La Paz (siedzibę rządu).",
    // BR Brazil
    "Green field with a yellow diamond, blue globe with stars and the motto \"Ordem e Progresso.\"":
      "Zielone pole z żółtym rombem, niebieskim globusem z gwiazdami i dewizą „Ordem e Progresso”.",
    "Brazil is the only country in the Americas where Portuguese is the official language.":
      "Brazylia jest jedynym państwem obu Ameryk, w którym językiem urzędowym jest portugalski.",
    // CA Canada
    "Vertical red-white-red with a red maple leaf in the white center.":
      "Pionowe pasy: czerwony, biały i czerwony, z czerwonym liściem klonu na środkowym, białym polu.",
    "Canada has the world's longest coastline at over 202,000 km and 20% of the world's freshwater.":
      "Kanada ma najdłuższą linię brzegową na świecie – ponad 202\u00a0000 km – i 20% światowych zasobów słodkiej wody.",
    // CL Chile
    "Horizontal white-over-red with a blue canton containing a white star in the upper left.":
      "Poziome pasy: biały nad czerwonym, z niebieskim kantonem z białą gwiazdą w lewym górnym rogu.",
    "Chile stretches about 4,270 km from north to south but averages only 177 km wide.":
      "Chile ciągnie się z północy na południe przez około 4270 km, ale ma średnio tylko 177 km szerokości.",
    // CO Colombia
    "Horizontal yellow-blue-red stripes, yellow being the widest.":
      "Poziome pasy: żółty, niebieski i czerwony, przy czym żółty jest najszerszy.",
    "Colombia is the world's largest producer of emeralds and the second-largest exporter of flowers, after the Netherlands.":
      "Kolumbia jest największym na świecie producentem szmaragdów i drugim, po Holandii, eksporterem kwiatów.",
    // CR Costa Rica
    "Horizontal blue-white-red-white-blue with a red center band twice as wide as the others (the state flag adds a coat of arms).":
      "Poziome pasy: niebieski, biały, czerwony, biały i niebieski, z czerwonym pasem środkowym dwa razy szerszym od pozostałych (wersja urzędowa ma dodatkowo herb).",
    "Costa Rica has no army — it abolished its military in 1948 and is one of the most biodiverse countries on Earth.":
      "Kostaryka nie ma armii – zlikwidowała wojsko w 1948 roku – i należy do najbardziej bioróżnorodnych państw na Ziemi.",
    // CU Cuba
    "Five horizontal stripes (blue-white alternating) with a red equilateral triangle and white star at the hoist.":
      "Pięć poziomych pasów (na przemian niebieskie i białe) z czerwonym trójkątem równobocznym i białą gwiazdą przy drzewcu.",
    "Cuba has one of the highest literacy rates in the world at over 99%.":
      "Kuba ma jeden z najwyższych wskaźników alfabetyzacji na świecie – ponad 99%.",
    // DM Dominica
    "Green with a cross of yellow-black-white and a purple Sisserou parrot in the center.":
      "Zielona z krzyżem w barwach żółtej, czarnej i białej oraz fioletową papugą sisserou pośrodku.",
    "Dominica's flag is one of very few with purple, on its Sisserou parrot; Nicaragua and El Salvador have a touch of it in their coats of arms.":
      "Flaga Dominiki jest jedną z nielicznych z kolorem fioletowym – na papudze sisserou; Nikaragua i Salwador mają odrobinę fioletu w herbach.",
    // DO Dominican Republic
    "Quartered blue-red with a white cross and coat of arms in the center.":
      "Podzielona na niebieskie i czerwone ćwiartki, z białym krzyżem i herbem pośrodku.",
    "The Dominican Republic's flag is the only national flag with a Bible on it, open at the Gospel of John in the coat of arms.":
      "Flaga Dominikany jest jedyną flagą państwową z Biblią – otwartą w herbie na Ewangelii według św. Jana.",
    // EC Ecuador
    "Horizontal yellow-blue-red with a double-width yellow stripe, like Colombia, but with a coat of arms (a condor above Mount Chimborazo) in the center.":
      "Poziome pasy: żółty, niebieski i czerwony, z żółtym pasem podwójnej szerokości, jak na fladze Kolumbii, ale z herbem (kondor nad górą Chimborazo) pośrodku.",
    "Ecuador is named after the Equator, which runs through the northern outskirts of its capital, Quito.":
      "Ekwador wziął nazwę od równika, który przebiega przez północne obrzeża jego stolicy, Quito.",
    // SV El Salvador
    "Horizontal blue-white-blue with the coat of arms in the white center stripe.":
      "Poziome pasy: niebieski, biały i niebieski, z herbem na środkowym, białym pasie.",
    "El Salvador is the smallest country in Central America and the most densely populated.":
      "Salwador to najmniejsze i najgęściej zaludnione państwo Ameryki Środkowej.",
    // GD Grenada
    "Red border with yellow stars, green-yellow-green triangles inside, and a red disc with a yellow star plus a nutmeg.":
      "Czerwone obramowanie z żółtymi gwiazdami, wewnątrz trójkąty zielony, żółty i zielony, a pośrodku czerwone koło z żółtą gwiazdą i gałka muszkatołowa.",
    "Grenada is known as the \"Island of Spice\", and a nutmeg, its best-known crop, appears on its flag.":
      "Grenada nazywana jest „Wyspą Przypraw”, a gałka muszkatołowa, jej najbardziej znany plon, widnieje na jej fladze.",
    // GT Guatemala
    "Vertical light blue-white-light blue with the Guatemalan coat of arms in the white center.":
      "Pionowe pasy: błękitny, biały i błękitny, z herbem państwowym na środkowym, białym pasie.",
    "Guatemala is home to Tikal, one of the largest Mayan cities and a UNESCO World Heritage Site.":
      "W Gwatemali leży Tikal, jedno z największych miast Majów, wpisane na listę światowego dziedzictwa UNESCO.",
    // GY Guyana
    "Green with a white-edged golden arrowhead, and a black-edged red triangle at the hoist (the Golden Arrowhead).":
      "Zielona ze złotym grotem strzały w białym obramowaniu i czerwonym trójkątem w czarnym obramowaniu przy drzewcu („Złoty Grot”).",
    "Guyana is the only English-speaking country in South America.":
      "Gujana jest jedynym anglojęzycznym państwem Ameryki Południowej.",
    // HT Haiti
    "Horizontal blue-over-red with the Haitian coat of arms on a white square in the center.":
      "Poziome pasy: niebieski nad czerwonym, z herbem państwowym na białym kwadracie pośrodku.",
    "Haiti was the first Black republic in history, achieving independence from France in 1804.":
      "Haiti było pierwszą czarną republiką w historii – niepodległość od Francji uzyskało w 1804 roku.",
    // HN Honduras
    "Horizontal blue-white-blue with five blue stars in the white stripe.":
      "Poziome pasy: niebieski, biały i niebieski, z pięcioma niebieskimi gwiazdami na białym pasie.",
    "Honduras is home to Copán, one of the most important Maya archaeological sites in the world.":
      "W Hondurasie leży Copán, jedno z najważniejszych stanowisk archeologicznych Majów na świecie.",
    // JM Jamaica
    "Diagonal gold cross (saltire) dividing green upper/lower triangles from black left/right triangles.":
      "Ukośny złoty krzyż (krzyż świętego Andrzeja) oddziela zielone trójkąty u góry i u dołu od czarnych po lewej i prawej.",
    "Jamaica is the birthplace of reggae, and its black, green and gold flag is the only national flag with no red, white or blue.":
      "Jamajka to ojczyzna reggae, a jej czarno-zielono-złota flaga jest jedyną flagą państwową bez koloru czerwonego, białego i niebieskiego.",
    // MX Mexico
    "Vertical green-white-red with a detailed eagle-on-cactus coat of arms in the white band.":
      "Pionowe pasy: zielony, biały i czerwony, ze szczegółowym herbem z orłem na kaktusie na białym pasie.",
    "Mexico City sits on a drained lake bed, and parts of it are sinking by more than 20 cm a year.":
      "Miasto Meksyk stoi na dnie osuszonego jeziora, a niektóre jego części zapadają się o ponad 20 cm rocznie.",
    // NI Nicaragua
    "Horizontal blue-white-blue with the Nicaraguan coat of arms containing a rainbow and triangle.":
      "Poziome pasy: niebieski, biały i niebieski, z herbem państwowym z tęczą i trójkątem.",
    "Lake Nicaragua, the largest lake in Central America, holds Ometepe, an island made of two volcanoes, one of them still active.":
      "Na jeziorze Nikaragua, największym w Ameryce Środkowej, leży Ometepe – wyspa złożona z dwóch wulkanów, z których jeden jest wciąż czynny.",
    // PA Panama
    "Quartered white-red (top) and blue-white (bottom) with a blue star and red star in the white quarters.":
      "Podzielona na ćwiartki: biała i czerwona (u góry), niebieska i biała (u dołu), z niebieską i czerwoną gwiazdą w białych ćwiartkach.",
    "The Panama Canal, opened in 1914, lets ships cross between the Atlantic and Pacific without sailing around South America.":
      "Kanał Panamski, otwarty w 1914 roku, pozwala statkom przepłynąć między Atlantykiem a Pacyfikiem bez opływania Ameryki Południowej.",
    // PY Paraguay
    "Horizontal red-white-blue — the only national flag with different emblems on each side.":
      "Poziome pasy: czerwony, biały i niebieski – jedyna flaga państwowa z różnymi godłami po obu stronach.",
    "Paraguay is one of the few countries where most people speak an indigenous language: Guaraní, official alongside Spanish.":
      "Paragwaj to jeden z nielicznych krajów, w których większość ludzi mówi w języku rdzennym: guarani, urzędowym obok hiszpańskiego.",
    // PE Peru
    "Vertical red-white-red, no emblem on the plain national flag (coat of arms only on state flag).":
      "Pionowe pasy: czerwony, biały i czerwony; zwykła flaga narodowa nie ma godła (herb jest tylko na wersji urzędowej).",
    "Peru is home to Machu Picchu and the Amazon River (measured by volume, the world's largest).":
      "W Peru znajdują się Machu Picchu i Amazonka (pod względem przepływu wody największa rzeka świata).",
    // KN Saint Kitts and Nevis
    "Diagonal green-black-red with two white stars on the black stripe.":
      "Ukośne pasy: zielony, czarny i czerwony, z dwiema białymi gwiazdami na czarnym pasie.",
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere.":
      "Saint Kitts i Nevis to najmniejsze suwerenne państwo półkuli zachodniej.",
    // LC Saint Lucia
    "Cerulean blue with a white-edged black triangle and a smaller gold triangle in front of it.":
      "Lazurowa z czarnym trójkątem w białym obramowaniu i mniejszym złotym trójkątem przed nim.",
    "The triangles on Saint Lucia's flag represent the Pitons, the island's famous twin volcanic peaks.":
      "Trójkąty na fladze Saint Lucia przedstawiają Pitony, słynne bliźniacze szczyty wulkaniczne wyspy.",
    // VC Saint Vincent and the Grenadines
    "Vertical blue-yellow-green with three green diamonds arranged in a V shape on the yellow stripe.":
      "Pionowe pasy: niebieski, żółty i zielony, z trzema zielonymi rombami ułożonymi w literę V na żółtym pasie.",
    "The three green diamonds on Saint Vincent's flag form a V for Vincent, giving the flag its nickname, \"the Gems\".":
      "Trzy zielone romby na fladze Saint Vincent i Grenadyn tworzą literę V jak Vincent, stąd przydomek flagi – „Klejnoty”.",
    // SR Suriname
    "Horizontal green-white-red-white-green with a yellow star in the red stripe.":
      "Poziome pasy: zielony, biały, czerwony, biały i zielony, z żółtą gwiazdą na czerwonym pasie.",
    "Suriname is the smallest independent country in South America.":
      "Surinam jest najmniejszym niepodległym państwem Ameryki Południowej.",
    // TT Trinidad and Tobago
    "Red field with a black diagonal stripe bordered in white from upper left to lower right.":
      "Czerwone pole z czarnym ukośnym pasem w białym obramowaniu, biegnącym od lewego górnego do prawego dolnego rogu.",
    "Trinidad is the birthplace of the steelpan, developed from oil drums in the 1930s and 1940s and now the national instrument.":
      "Trynidad to ojczyzna steelpanu – instrumentu zrobionego z beczek po ropie w latach 30. i 40. XX wieku, dziś instrumentu narodowego.",
    // US United States
    "Thirteen red-white stripes with a blue canton bearing 50 white stars.":
      "Trzynaście czerwonych i białych pasów oraz niebieski kanton z 50 białymi gwiazdami.",
    "Today's 50-star US flag, flown since 1960, is the 27th official version of the design.":
      "Dzisiejsza flaga USA z 50 gwiazdami, używana od 1960 roku, to 27. oficjalna wersja tego wzoru.",
    // UY Uruguay
    "Horizontal white and light blue stripes with a golden Sun of May in the white canton.":
      "Poziome pasy białe i błękitne, ze złotym Słońcem Majowym w białym kantonie.",
    "Uruguay was the first country to give a free laptop to every child in its state primary schools, through Plan Ceibal.":
      "Urugwaj jako pierwszy kraj dał darmowego laptopa każdemu dziecku w państwowych szkołach podstawowych – w ramach programu Plan Ceibal.",
    // VE Venezuela
    "Horizontal yellow-blue-red with eight white stars in an arc on the blue stripe (the state flag adds a coat of arms on the left).":
      "Poziome pasy: żółty, niebieski i czerwony, z ośmioma białymi gwiazdami ułożonymi w łuk na niebieskim pasie (wersja urzędowa ma dodatkowo herb po lewej).",
    "Venezuela has the world's largest proven oil reserves and Angel Falls, the world's highest uninterrupted waterfall.":
      "Wenezuela ma największe potwierdzone złoża ropy naftowej na świecie i Salto Ángel – najwyższy wodospad świata o nieprzerwanym spadku.",

    // ── Oceania ─────────────────────────────────────────────────────
    // AU Australia
    "Union Jack + large 7-pointed Commonwealth Star + 5-star Southern Cross. New Zealand has only 4 stars.":
      "Union Jack + duża siedmioramienna Gwiazda Wspólnoty + pięć gwiazd Krzyża Południa. Flaga Nowej Zelandii ma tylko 4 gwiazdy.",
    "Australia is the only country that covers a whole continental mainland, and it has more than twice as many sheep as people.":
      "Australia to jedyne państwo zajmujące cały ląd kontynentalny, a owiec ma ponad dwa razy więcej niż ludzi.",
    // FJ Fiji
    "Light blue with the Union Jack in the canton and the Fijian shield on the right.":
      "Błękitna z Union Jackiem w kantonie i tarczą herbową po prawej.",
    "Fiji is an archipelago of over 330 islands, of which about 110 are permanently inhabited.":
      "Fidżi to archipelag ponad 330 wysp, z których około 110 jest stale zamieszkanych.",
    // KI Kiribati
    "Red upper half with a yellow frigate bird over a rising sun; blue lower half with three wavy white stripes.":
      "Czerwona górna połowa z żółtą fregatą (ptakiem) nad wschodzącym słońcem; niebieska dolna połowa z trzema falistymi białymi pasami.",
    "Kiribati is the only country in the world to lie in all four hemispheres simultaneously.":
      "Kiribati to jedyne państwo na świecie leżące jednocześnie na wszystkich czterech półkulach.",
    // MH Marshall Islands
    "Blue with diagonal orange-white stripes from lower left to upper right and a white sun in the upper left.":
      "Niebieska z ukośnymi pasami pomarańczowym i białym od lewego dolnego do prawego górnego rogu oraz białym słońcem w lewym górnym rogu.",
    "The Marshall Islands was the site of 67 US nuclear tests between 1946 and 1958.":
      "Na Wyspach Marshalla w latach 1946–1958 Stany Zjednoczone przeprowadziły 67 prób jądrowych.",
    // FM Micronesia
    "Light blue with four white stars in a diamond pattern in the center.":
      "Błękitna z czterema białymi gwiazdami ułożonymi w romb pośrodku.",
    "Micronesia is made up of over 600 islands spread across the western Pacific Ocean.":
      "Mikronezja składa się z ponad 600 wysp rozsianych po zachodnim Pacyfiku.",
    // NR Nauru
    "Blue with a yellow horizontal stripe and a white 12-pointed star below it on the left.":
      "Niebieska z żółtym poziomym pasem i białą dwunastoramienną gwiazdą pod nim po lewej.",
    "Nauru is the world's smallest island nation and the world's smallest republic.":
      "Nauru to najmniejsze wyspiarskie państwo świata i najmniejsza republika świata.",
    // NZ New Zealand
    "Union Jack + 4 red Southern Cross stars. Australia has 5 stars and a Commonwealth Star.":
      "Union Jack + 4 czerwone gwiazdy Krzyża Południa. Flaga Australii ma 5 gwiazd i Gwiazdę Wspólnoty.",
    "New Zealand was the first country to grant women the right to vote, in 1893.":
      "Nowa Zelandia jako pierwsza na świecie przyznała kobietom prawo głosu – w 1893 roku.",
    // PW Palau
    "Light blue with a yellow circle offset slightly to the left of center.":
      "Błękitna z żółtym kołem lekko przesuniętym w lewo od środka.",
    "Palau's Jellyfish Lake is filled with millions of golden jellyfish, whose sting is too mild for swimmers to notice.":
      "Jezioro Meduz na Palau pełne jest milionów złotych meduz, których parzenie jest zbyt słabe, by pływacy je poczuli.",
    // PG Papua New Guinea
    "Diagonal red-over-black with a yellow bird of paradise on the red and a white Southern Cross on the black.":
      "Podzielona ukośnie: czerwień u góry, czerń u dołu, z żółtym rajskim ptakiem na czerwieni i białym Krzyżem Południa na czerni.",
    "Papua New Guinea has the most languages of any country — over 800 distinct languages.":
      "Papua-Nowa Gwinea ma najwięcej języków ze wszystkich państw – ponad 800 odrębnych języków.",
    // WS Samoa
    "Red with a blue rectangle in the upper left containing five white stars of the Southern Cross.":
      "Czerwona z niebieskim prostokątem w lewym górnym rogu, a na nim pięć białych gwiazd Krzyża Południa.",
    "In 2011 Samoa moved to the west of the International Date Line, skipping December 30 entirely, so it is now one of the first countries to see each new day.":
      "W 2011 roku na Samoa przeniesiono kalendarz na zachodnią stronę międzynarodowej linii zmiany daty, pomijając cały dzień 30 grudnia – dlatego to jeden z pierwszych krajów, które witają każdy nowy dzień.",
    // SB Solomon Islands
    "Diagonal blue-green split with a yellow stripe and five white stars on the blue section.":
      "Podzielona ukośnie żółtym pasem na błękit i zieleń, z pięcioma białymi gwiazdami na niebieskiej części.",
    "The Solomon Islands was the site of some of the fiercest naval battles of World War II.":
      "Wyspy Salomona były areną jednych z najzaciętszych bitew morskich II wojny światowej.",
    // TO Tonga
    "Red with a white canton containing a red Greek cross.":
      "Czerwona z białym kantonem, a w nim czerwony krzyż grecki.",
    "Tonga is the only Pacific Island nation that was never fully colonized by a European power.":
      "Tonga to jedyne państwo wyspiarskie Pacyfiku, którego nigdy w pełni nie skolonizowało żadne mocarstwo europejskie.",
    // TV Tuvalu
    "Light blue with the Union Jack in the canton and nine yellow stars, one for each of its nine islands.":
      "Błękitna z Union Jackiem w kantonie i dziewięcioma żółtymi gwiazdami – po jednej na każdą z dziewięciu wysp kraju.",
    "Tuvalu is the world's fourth-smallest country and one of the most threatened by rising sea levels.":
      "Tuvalu to czwarte najmniejsze państwo świata i jedno z najbardziej zagrożonych podnoszeniem się poziomu morza.",
    // VU Vanuatu
    "Horizontal red-over-green split by a black triangle at the hoist with a yellow boar's tusk emblem.":
      "Czerwień nad zielenią, rozdzielone czarnym trójkątem przy drzewcu z żółtym godłem – kłem dzika.",
    "The curled boar's tusk on Vanuatu's flag is a symbol of prosperity, and the two namele leaves inside it stand for peace.":
      "Zakręcony kieł dzika na fladze Vanuatu to symbol dobrobytu, a dwa liście namele wewnątrz niego oznaczają pokój.",
  },
}

export default part
