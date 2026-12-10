// Italian for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Fun Fact, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Italian is updated, never a stale fact.
// Merged in ../it-data.ts, the chunk loaded right after the first render.
//
// Exactly the keys of ../de/facts.ts, in the same order (by region, then
// country, each with its code as a comment). Facts must stay true: numbers,
// dates and names as in the English; Italian country and capital names
// (places.ts); flag terms from glossary-it.md. A tip names other countries
// with their article ("quella del Ciad", "come quella della Romania"), as
// countryCase.ts → IT has them, and avoids naming its own country or demonym
// ("lo stemma nazionale"), as Describe-It leaves out a tip that names the
// answer. Numbers as Italian writes them ("1.244", "0,44 km²", "90%").
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {

    // ── Europe ──────────────────────────────────────────────────────
    // AL Albania
    "Black double-headed eagle on red field — no other European flag has this eagle.":
      "Aquila bicipite nera su campo rosso: nessun’altra bandiera europea ha quest’aquila.",
    "Albania's red flag with its black double-headed eagle was raised in Vlorë on November 28, 1912, the day the country declared independence.":
      "La bandiera rossa dell’Albania con l’aquila bicipite nera fu issata a Valona il 28 novembre 1912, il giorno in cui il paese dichiarò l’indipendenza.",
    // AD Andorra
    "Vertical blue-yellow-red with a coat of arms in the yellow center band.":
      "Tricolore verticale blu, giallo e rosso con uno stemma nella banda gialla centrale.",
    "Andorra is the only country in the world whose official language is Catalan.":
      "Andorra è l’unico paese al mondo in cui la lingua ufficiale è il catalano.",
    // AT Austria
    "Simple horizontal red-white-red stripes — one of the oldest national flags still in use.":
      "Semplici bande orizzontali rossa, bianca e rossa: una delle bandiere nazionali più antiche ancora in uso.",
    "Legend says Austria's red-white-red flag began at the Siege of Acre in 1191, when Duke Leopold V's white tunic was soaked in blood except under his belt.":
      "Secondo la leggenda, la bandiera rossa, bianca e rossa dell’Austria nacque all’assedio di Acri nel 1191, quando la tunica bianca del duca Leopoldo V si inzuppò di sangue tranne che sotto la cintura.",
    // BY Belarus
    "Red and green horizontal stripes with a decorative white-red vertical band at the hoist.":
      "Bande orizzontali rossa e verde con una banda verticale decorativa bianca e rossa vicino all’asta.",
    "The red-and-white ornament on Belarus's flag is a folk pattern designed in 1917 by Matrona Markevich, like those woven into ceremonial rushnyk towels.":
      "L’ornamento bianco e rosso sulla bandiera della Bielorussia è un motivo popolare disegnato nel 1917 da Matrona Markevič, come quelli tessuti nei rušnyk, gli asciugamani cerimoniali.",
    // BE Belgium
    "Vertical black-yellow-red stripes. Germany's similar colors are horizontal.":
      "Bande verticali nera, gialla e rossa. I colori simili della Germania sono in orizzontale.",
    "Belgium's flag officially has an unusual, almost square 13:15 shape, though it is rarely made in those proportions.":
      "Ufficialmente la bandiera del Belgio ha una forma insolita, quasi quadrata, in proporzioni 13:15, anche se raramente viene fatta così.",
    // BA Bosnia and Herzegovina
    "Blue field with a yellow right-angled triangle and diagonal white stars.":
      "Campo blu con un triangolo rettangolo giallo e stelle bianche in diagonale.",
    "Mostar's Stari Most, an Ottoman bridge completed in 1566, was destroyed in the Bosnian War in 1993 and rebuilt in 2004.":
      "Lo Stari Most di Mostar, un ponte ottomano completato nel 1566, fu distrutto durante la guerra in Bosnia nel 1993 e ricostruito nel 2004.",
    // BG Bulgaria
    "Horizontal white-green-red. Hungary is red-white-green. Italy is vertical green-white-red.":
      "Tricolore orizzontale bianco, verde e rosso. Quella dell’Ungheria è rossa, bianca e verde; quella dell’Italia è verticale: verde, bianca e rossa.",
    "The Cyrillic alphabet was created in the First Bulgarian Empire in the 9th century and is now used by about 250 million people.":
      "L’alfabeto cirillico nacque nel Primo Impero bulgaro nel IX secolo e oggi lo usano circa 250 milioni di persone.",
    // HR Croatia
    "Horizontal red-white-blue with a distinctive red-and-white checkerboard shield in the center.":
      "Tricolore orizzontale rosso, bianco e blu con un caratteristico scudo a scacchi bianchi e rossi al centro.",
    "Croatia has 1,244 islands, islets and reefs along its Adriatic coast, but only about 50 of them are inhabited.":
      "La Croazia ha 1.244 isole, isolotti e scogli lungo la costa adriatica, ma solo una cinquantina sono abitati.",
    // CY Cyprus
    "White flag with a copper-colored map of the island above two crossed olive branches.":
      "Bandiera bianca con la mappa dell’isola color rame sopra due rami d’ulivo incrociati.",
    "Cyprus is one of only two countries whose flag shows a map of the country. The other is Kosovo.":
      "Cipro è uno dei soli due paesi la cui bandiera mostra la mappa del paese. L’altro è il Kosovo.",
    // CZ Czech Republic
    "Horizontal white-red with a blue triangle on the left (hoist) side.":
      "Bande orizzontali bianca e rossa con un triangolo blu sul lato sinistro, quello dell’asta.",
    "The Czech Republic has the highest beer consumption per capita in the world.":
      "La Repubblica Ceca ha il consumo di birra pro capite più alto del mondo.",
    // DK Denmark
    "Red with a white Nordic cross. Often called the oldest national flag in continuous use; legend says it fell from the sky in 1219.":
      "Rossa con una croce nordica bianca. Spesso è detta la bandiera nazionale più antica in uso ininterrotto; secondo la leggenda cadde dal cielo nel 1219.",
    "Denmark consistently ranks as one of the happiest countries in the world.":
      "La Danimarca è costantemente tra i paesi più felici del mondo.",
    // EE Estonia
    "Horizontal blue-black-white — no other national flag has these three stripes.":
      "Tricolore orizzontale blu, nero e bianco: nessun’altra bandiera nazionale ha queste tre bande.",
    "Estonia was the first country to hold a nationwide election with internet voting, for local councils in 2005, and the first to use it for parliament, in 2007.":
      "L’Estonia è stata il primo paese a tenere un’elezione nazionale con voto via internet, per i consigli comunali nel 2005, e il primo a usarlo per il parlamento, nel 2007.",
    // FI Finland
    "White field with a blue Nordic cross slightly offset to the left.":
      "Campo bianco con una croce nordica blu leggermente spostata verso sinistra.",
    "Finland has the most metal bands per capita of any country in the world.":
      "La Finlandia ha più band metal pro capite di qualsiasi altro paese al mondo.",
    // FR France
    "Vertical blue-white-red. Italy is vertical green-white-red. Ireland is green-white-orange.":
      "Tricolore verticale blu, bianco e rosso. Quella dell’Italia è verde, bianca e rossa; quella dell’Irlanda verde, bianca e arancione.",
    "France is the most visited country in the world, welcoming about 100 million foreign tourists a year.":
      "La Francia è il paese più visitato al mondo, con circa 100 milioni di turisti stranieri all’anno.",
    // DE Germany
    "Horizontal black-red-gold. Belgium's similar colors are vertical.":
      "Tricolore orizzontale nero, rosso e oro. I colori simili del Belgio sono in verticale.",
    "Germany gave the world Gutenberg's printing press and Benz's motor car, and has more UNESCO World Heritage Sites than almost any country.":
      "La Germania ha dato al mondo la stampa a caratteri mobili di Gutenberg e l’automobile di Benz, e ha più siti Patrimonio dell’umanità UNESCO di quasi ogni altro paese.",
    // GR Greece
    "Nine alternating blue-white horizontal stripes with a blue canton holding a white cross.":
      "Nove bande orizzontali alternate blu e bianche con un cantone blu che porta una croce bianca.",
    "Popular tradition says the nine stripes on Greece's flag stand for the nine syllables of \"Eleftheria i Thanatos\" — \"Freedom or Death\".":
      "Secondo la tradizione popolare, le nove bande della bandiera della Grecia rappresentano le nove sillabe di «Eleftheria i Thanatos», «Libertà o morte».",
    // HU Hungary
    "Horizontal red-white-green (top to bottom). Italy is vertical green-white-red.":
      "Tricolore orizzontale rosso, bianco e verde (dall’alto in basso). Quella dell’Italia è verticale: verde, bianca e rossa.",
    "Hungarian inventors gave the world the Rubik's Cube, the modern ballpoint pen and holography.":
      "Gli inventori ungheresi hanno dato al mondo il cubo di Rubik, la penna a sfera moderna e l’olografia.",
    // IS Iceland
    "Blue with a white-bordered red Nordic cross. Norway swaps the colors: red with a white-bordered blue cross.":
      "Blu con una croce nordica rossa bordata di bianco. La Norvegia inverte i colori: rossa con una croce blu bordata di bianco.",
    "Iceland has no army and has not been at war with another country since gaining independence in 1944.":
      "L’Islanda non ha un esercito e non è più stata in guerra con un altro paese da quando ottenne l’indipendenza nel 1944.",
    // IE Ireland
    "Vertical green-white-orange. Côte d'Ivoire is the exact mirror: orange-white-green.":
      "Tricolore verticale verde, bianco e arancione. Quella della Costa d’Avorio è l’esatto opposto: arancione, bianca e verde.",
    "Halloween owes many customs, like dressing up and going door to door, to Samhain, an ancient Gaelic festival celebrated in Ireland.":
      "Halloween deve molte usanze, come travestirsi e andare di porta in porta, a Samhain, un’antica festa gaelica celebrata in Irlanda.",
    // IT Italy
    "Vertical green-white-red. Ireland is green-white-orange. France is blue-white-red. Mexico has the same colors but with a coat of arms in the center.":
      "Tricolore verticale verde, bianco e rosso. Quella dell’Irlanda è verde, bianca e arancione; quella della Francia blu, bianca e rossa. Quella del Messico ha gli stessi colori, ma con uno stemma al centro.",
    "Italy has more UNESCO World Heritage Sites than any other country in the world.":
      "L’Italia ha più siti Patrimonio dell’umanità UNESCO di qualsiasi altro paese al mondo.",
    // XK Kosovo
    "Blue field with a golden map of Kosovo and six white stars above it.":
      "Campo blu con la mappa dorata del paese e sei stelle bianche sopra.",
    "Kosovo declared independence in 2008 and is recognized by over 100 UN member states.":
      "Il Kosovo ha dichiarato l’indipendenza nel 2008 ed è riconosciuto da oltre 100 Stati membri dell’ONU.",
    // LV Latvia
    "Horizontal dark carmine red-white-dark carmine red. One of the world's oldest flag designs, first recorded around 1279.":
      "Bande orizzontali rosso carminio scuro, bianca e rosso carminio scuro. È uno dei disegni di bandiera più antichi del mondo, attestato per la prima volta intorno al 1279.",
    "Riga has the world's highest concentration of Art Nouveau buildings — about a third of all buildings in its city center.":
      "Riga ha la più alta concentrazione al mondo di edifici liberty: circa un terzo di tutti gli edifici del suo centro.",
    // LI Liechtenstein
    "Horizontal blue-red with a small gold crown in the upper left.":
      "Bicolore orizzontale blu e rosso con una piccola corona dorata in alto a sinistra.",
    "Liechtenstein is one of only two doubly landlocked countries, surrounded entirely by landlocked countries. The other is Uzbekistan.":
      "Il Liechtenstein è uno dei soli due paesi doppiamente senza sbocco sul mare, circondati solo da paesi senza sbocco sul mare. L’altro è l’Uzbekistan.",
    // LT Lithuania
    "Horizontal yellow-green-red — the only flag in Europe with these three colors in this order.":
      "Tricolore orizzontale giallo, verde e rosso: l’unica bandiera in Europa con questi tre colori in quest’ordine.",
    "Lithuania was the last country in Europe to officially adopt Christianity, in 1387.":
      "La Lituania fu l’ultimo paese d’Europa ad adottare ufficialmente il cristianesimo, nel 1387.",
    // LU Luxembourg
    "Nearly identical to Netherlands but the bottom stripe is lighter (sky blue vs. navy).":
      "Quasi identica a quella dei Paesi Bassi, ma la banda in basso è più chiara (azzurro invece di blu scuro).",
    "Luxembourg has the highest GDP per person in the European Union and one of the highest in the world.":
      "Il Lussemburgo ha il PIL pro capite più alto dell’Unione europea e uno dei più alti al mondo.",
    // MT Malta
    "Vertical white-red with a George Cross medal in the white canton.":
      "Bicolore verticale bianco e rosso con la medaglia della Croce di Giorgio nel cantone bianco.",
    "Malta is one of the world's smallest and most densely populated countries.":
      "Malta è uno dei paesi più piccoli e più densamente popolati del mondo.",
    // MD Moldova
    "Like Romania (blue-yellow-red) but has an eagle with a shield in the center yellow stripe.":
      "Come quella della Romania (blu, gialla e rossa), ma con un’aquila che regge uno scudo nella banda gialla centrale.",
    "Moldova's Mileștii Mici cellars hold the world's largest wine collection, about 1.5 million bottles, according to Guinness World Records.":
      "Le cantine di Mileștii Mici, in Moldavia, custodiscono la più grande collezione di vini al mondo, circa 1,5 milioni di bottiglie, secondo il Guinness dei primati.",
    // MC Monaco
    "Horizontal red-over-white in a roughly 4:5 ratio. Indonesia is wider (2:3). Poland is white-over-red.":
      "Rosso sopra bianco, in orizzontale, in proporzioni di circa 4:5. Quella dell’Indonesia è più allungata (2:3). Quella della Polonia ha il bianco sopra il rosso.",
    "Monaco has no income tax, making it a magnet for the world's wealthiest people.":
      "Monaco non ha un’imposta sul reddito, e per questo attira le persone più ricche del mondo.",
    // ME Montenegro
    "Gold-bordered red field with a golden eagle and coat of arms in the center.":
      "Campo rosso bordato d’oro con un’aquila dorata e uno stemma al centro.",
    "Montenegro means \"Black Mountain\" in Venetian, a translation of its local name, Crna Gora, after the dark forests of Mount Lovćen.":
      "Montenegro significa «montagna nera» in veneziano, traduzione del nome locale, Crna Gora, dovuto alle foreste scure del monte Lovćen.",
    // NL Netherlands
    "Horizontal red-white-blue. Luxembourg looks identical but has lighter blue. Russia's is also red-white-blue.":
      "Tricolore orizzontale rosso, bianco e blu. Quella del Lussemburgo sembra identica, ma ha un blu più chiaro. Anche quella della Russia è rossa, bianca e blu.",
    "The Netherlands has more bicycles than people — over 23 million bikes for about 18 million residents.":
      "I Paesi Bassi hanno più biciclette che abitanti: oltre 23 milioni di bici per circa 18 milioni di residenti.",
    // MK North Macedonia
    "Red field with a golden sun with eight rays emanating from the center.":
      "Campo rosso con un sole dorato a otto raggi che partono dal centro.",
    "Mother Teresa was born in Skopje, now the capital of North Macedonia, in 1910.":
      "Madre Teresa nacque nel 1910 a Skopje, oggi capitale della Macedonia del Nord.",
    // NO Norway
    "Red with a white-bordered blue Nordic cross offset left. Iceland swaps the colors: blue with a white-bordered red cross.":
      "Rossa con una croce nordica blu bordata di bianco, spostata a sinistra. L’Islanda inverte i colori: blu con una croce rossa bordata di bianco.",
    "Norway's sovereign wealth fund is the largest in the world, worth more than $2 trillion.":
      "Il fondo sovrano della Norvegia è il più grande del mondo, con un valore di oltre 2.000 miliardi di dollari.",
    // PL Poland
    "Horizontal white-over-red. Indonesia and Monaco are red-over-white (red on top).":
      "Bianco sopra rosso, in orizzontale. Quelle dell’Indonesia e di Monaco hanno il rosso sopra il bianco (il rosso in alto).",
    "Poland has the largest population of storks in Europe — about 25% of the world's white storks.":
      "La Polonia ha la più grande popolazione di cicogne d’Europa: circa il 25% delle cicogne bianche del mondo.",
    // PT Portugal
    "Vertical green-red with a complex coat of arms straddling the two color sections.":
      "Bicolore verticale verde e rosso con un complesso stemma a cavallo tra i due colori.",
    "Portugal's borders have barely changed since the Treaty of Alcañices in 1297, making them among the oldest in Europe.":
      "I confini del Portogallo sono quasi immutati dal Trattato di Alcañices del 1297, e sono tra i più antichi d’Europa.",
    // RO Romania
    "Vertical blue-yellow-red. Chad is nearly identical, but its blue is darker.":
      "Tricolore verticale blu, giallo e rosso. Quella del Ciad è quasi identica, ma il suo blu è più scuro.",
    "Romania's Bran Castle is marketed as Dracula's Castle, though most historians agree Vlad the Impaler never lived there.":
      "Il castello di Bran, in Romania, è promosso come il castello di Dracula, anche se per la maggior parte degli storici Vlad l’Impalatore non ci visse mai.",
    // RU Russia
    "Horizontal white-blue-red. The Netherlands is also red-white-blue but in different order.":
      "Tricolore orizzontale bianco, blu e rosso. Anche quella dei Paesi Bassi è rossa, bianca e blu, ma in un ordine diverso.",
    "Russia is the largest country in the world, spanning 11 time zones.":
      "La Russia è il paese più grande del mondo e si estende su 11 fusi orari.",
    // SM San Marino
    "Horizontal white-over-light blue with a coat of arms in the center.":
      "Bianco sopra azzurro, in orizzontale, con uno stemma al centro.",
    "San Marino claims to be the world's oldest republic, founded in 301 AD.":
      "San Marino rivendica il titolo di repubblica più antica del mondo, fondata nel 301 d.C.",
    // RS Serbia
    "Horizontal red-blue-white with a small coat of arms on the left.":
      "Tricolore orizzontale rosso, blu e bianco con un piccolo stemma a sinistra.",
    "Serbia is one of the world's top raspberry producers, alongside Russia, Mexico and Poland.":
      "La Serbia è tra i maggiori produttori di lamponi al mondo, insieme a Russia, Messico e Polonia.",
    // SK Slovakia
    "Horizontal white-blue-red with a Slovak double cross shield on the left.":
      "Tricolore orizzontale bianco, blu e rosso con uno scudo con la doppia croce sulla sinistra.",
    "Slovakia added its coat of arms to its white-blue-red flag in 1992, which helps tell it apart from Russia's.":
      "La Slovacchia aggiunse lo stemma alla sua bandiera bianca, blu e rossa nel 1992, e così è più facile distinguerla da quella della Russia.",
    // SI Slovenia
    "Horizontal white-blue-red with a shield showing Mount Triglav and stars on the left.":
      "Tricolore orizzontale bianco, blu e rosso con uno scudo sulla sinistra che mostra il monte Tricorno e delle stelle.",
    "Slovenia was the first former Yugoslav republic to join both NATO and the EU.":
      "La Slovenia è stata la prima ex repubblica jugoslava a entrare sia nella NATO sia nell’UE.",
    // ES Spain
    "Horizontal red-yellow-red, the yellow twice as wide, with the national coat of arms set towards the hoist.":
      "Bande orizzontali rossa, gialla e rossa, la gialla larga il doppio, con lo stemma nazionale spostato verso l’asta.",
    "Spain is home to La Tomatina — an annual festival where participants throw tomatoes at each other.":
      "In Spagna si tiene la Tomatina, una festa annuale in cui i partecipanti si tirano pomodori a vicenda.",
    // SE Sweden
    "Blue with a yellow Nordic cross offset to the left.":
      "Blu con una croce nordica gialla spostata verso sinistra.",
    "Sweden has given the world IKEA, Spotify, Minecraft, and the Nobel Prize.":
      "La Svezia ha dato al mondo IKEA, Spotify, Minecraft e il premio Nobel.",
    // CH Switzerland
    "SQUARE (not rectangular) red flag with bold white plus sign that doesn't reach the edges.":
      "Bandiera rossa QUADRATA (non rettangolare) con una grossa croce bianca che non arriva ai bordi.",
    "Switzerland has been neutral in international armed conflicts since 1815.":
      "La Svizzera è neutrale nei conflitti armati internazionali dal 1815.",
    // UA Ukraine
    "Horizontal blue-over-yellow — the only European flag with exactly this simple two-color horizontal split.":
      "Blu sopra giallo, in orizzontale: l’unica bandiera europea divisa esattamente in queste due semplici bande.",
    "Ukraine has the largest territory of any country located entirely within Europe.":
      "L’Ucraina ha il territorio più vasto tra i paesi che si trovano interamente in Europa.",
    // GB United Kingdom
    "The Union Jack: overlapping red, white, and blue crosses of England, Scotland, and Ireland.":
      "La Union Jack: le croci rosse, bianche e blu di Inghilterra, Scozia e Irlanda sovrapposte.",
    "Britain gave the world modern football, cricket, golf and tennis, and a Briton, Tim Berners-Lee, invented the World Wide Web.":
      "La Gran Bretagna ha dato al mondo il calcio moderno, il cricket, il golf e il tennis, e un britannico, Tim Berners-Lee, ha inventato il World Wide Web.",
    // VA Vatican City
    "Vertical yellow-white with the papal tiara and crossed keys emblem on the white half.":
      "Bicolore verticale giallo e bianco con l’emblema della tiara papale e delle chiavi incrociate nella metà bianca.",
    "Vatican City is the world's smallest internationally recognized state at just 0.44 km².":
      "La Città del Vaticano è lo Stato riconosciuto a livello internazionale più piccolo del mondo, con appena 0,44 km².",

    // ── Africa ──────────────────────────────────────────────────────
    // DZ Algeria
    "Green-white vertical with a red crescent and star in the center.":
      "Bicolore verticale verde e bianco con una mezzaluna e una stella rosse al centro.",
    "Algeria is the largest country in Africa and the Arab world by total area.":
      "L’Algeria è il paese più vasto dell’Africa e del mondo arabo per superficie totale.",
    // AO Angola
    "Horizontal red-over-black with a yellow machete, star, and half-gear wheel in the center.":
      "Rosso sopra nero, in orizzontale, con un machete giallo, una stella e mezza ruota dentata al centro.",
    "The machete and half cogwheel on Angola's flag stand for the country's farmers and industrial workers.":
      "Il machete e la mezza ruota dentata sulla bandiera dell’Angola rappresentano i contadini e gli operai del paese.",
    // BJ Benin
    "Vertical green stripe on the left, with horizontal yellow-red on the right.":
      "Banda verticale verde a sinistra, con le bande orizzontali gialla e rossa a destra.",
    "Benin is considered the birthplace of Vodun (Voodoo), which originated here and spread to the Americas.":
      "Il Benin è considerato la culla del vudù (vodun), nato qui e poi diffuso nelle Americhe.",
    // BW Botswana
    "Horizontal light blue-white-black-white-light blue stripes.":
      "Bande orizzontali azzurra, bianca, nera, bianca e azzurra.",
    "Botswana transformed from one of the poorest countries to a middle-income nation in just one generation through diamond revenues.":
      "Il Botswana è passato in una sola generazione da paese tra i più poveri a nazione a reddito medio, grazie ai proventi dei diamanti.",
    // BF Burkina Faso
    "Horizontal red-over-green with a yellow five-pointed star in the center.":
      "Rosso sopra verde, in orizzontale, con una stella gialla a cinque punte al centro.",
    "Burkina Faso means \"Land of Incorruptible People\" in the Mossi and Dioula languages.":
      "Burkina Faso significa «terra degli uomini integri» nelle lingue mossi e diula.",
    // BI Burundi
    "Red-white-green divided diagonally by a white saltire, with three green-edged red stars on a white disc in the center.":
      "Rossa e verde, divisa da una croce di Sant’Andrea bianca, con tre stelle rosse bordate di verde su un disco bianco al centro.",
    "Burundi's ritual dance of the royal drum has been on UNESCO's list of the Intangible Cultural Heritage of Humanity since 2014.":
      "La danza rituale del tamburo reale del Burundi è nella lista UNESCO del Patrimonio culturale immateriale dell’umanità dal 2014.",
    // CM Cameroon
    "Vertical green-red-yellow with a single yellow star in the red center.":
      "Tricolore verticale verde, rosso e giallo con un’unica stella gialla nella banda rossa centrale.",
    "Cameroon is often called \"Africa in miniature\" because it contains nearly every major climate zone found in Africa.":
      "Il Camerun è spesso chiamato «l’Africa in miniatura» perché ha quasi tutte le principali zone climatiche africane.",
    // CV Cape Verde
    "Blue with a horizontal red stripe and a ring of ten yellow stars on the left.":
      "Blu con una banda orizzontale rossa e un cerchio di dieci stelle gialle a sinistra.",
    "The ring of ten stars on Cape Verde's flag stands for the ten islands of the archipelago.":
      "Il cerchio di dieci stelle sulla bandiera di Capo Verde rappresenta le dieci isole dell’arcipelago.",
    // CF Central African Republic
    "Four horizontal stripes (blue, white, green, yellow) crossed by a vertical red stripe with a yellow star top left.":
      "Quattro bande orizzontali (blu, bianca, verde, gialla) attraversate da una banda verticale rossa, con una stella gialla in alto a sinistra.",
    "The Central African Republic's flag joins France's blue and white to Africa's green and yellow with a red stripe for unity.":
      "La bandiera della Repubblica Centrafricana unisce il blu e il bianco della Francia al verde e al giallo dell’Africa, con una banda rossa per l’unità.",
    // TD Chad
    "Vertical blue-yellow-red. Romania's blue is brighter; Chad's is a darker indigo.":
      "Tricolore verticale blu, giallo e rosso. Il blu della Romania è più vivo; questo è un indaco più scuro.",
    "Lake Chad, once one of Africa's largest lakes, lost about 90% of its open water between the 1960s and the 1980s.":
      "Il lago Ciad, un tempo tra i laghi più grandi d’Africa, ha perso circa il 90% delle sue acque aperte tra gli anni Sessanta e gli anni Ottanta.",
    // KM Comoros
    "Four horizontal stripes of yellow, white, red and blue, with a green triangle at the hoist holding a white crescent and four stars.":
      "Quattro bande orizzontali gialla, bianca, rossa e blu, con un triangolo verde all’asta che porta una mezzaluna bianca e quattro stelle.",
    "Comoros is the world's largest producer of ylang-ylang, a flower used in perfumes.":
      "Le Comore sono il primo produttore mondiale di ylang-ylang, un fiore usato nei profumi.",
    // CG Republic of the Congo
    "Diagonal green-yellow-red stripes from lower left to upper right.":
      "Bande diagonali verde, gialla e rossa, dal basso a sinistra all’alto a destra.",
    "The Republic of the Congo has one of the highest urbanization rates in sub-Saharan Africa.":
      "La Repubblica del Congo ha uno dei tassi di urbanizzazione più alti dell’Africa subsahariana.",
    // CD DR Congo
    "Blue with a diagonal red stripe edged in yellow and a yellow star in the upper left.":
      "Blu con una banda diagonale rossa bordata di giallo e una stella gialla in alto a sinistra.",
    "The DR Congo contains the world's second-largest tropical rainforest, after the Amazon.":
      "La RD Congo ospita la seconda foresta pluviale tropicale più grande del mondo, dopo l’Amazzonia.",
    // CI Côte d'Ivoire
    "Vertical orange-white-green. Ireland is the exact mirror: green-white-orange.":
      "Tricolore verticale arancione, bianco e verde. Quella dell’Irlanda è l’esatto opposto: verde, bianca e arancione.",
    "Côte d'Ivoire produces about 40% of the world's cocoa supply.":
      "La Costa d’Avorio produce circa il 40% del cacao mondiale.",
    // DJ Djibouti
    "Horizontal light blue-over-green with a white triangle on the left containing a red star.":
      "Azzurro sopra verde, in orizzontale, con un triangolo bianco a sinistra che contiene una stella rossa.",
    "Djibouti hosts more foreign military bases than almost any other country, due to its strategic location.":
      "Gibuti ospita più basi militari straniere di quasi ogni altro paese, per la sua posizione strategica.",
    // EG Egypt
    "Horizontal red-white-black with the Eagle of Saladin in the center white stripe.":
      "Tricolore orizzontale rosso, bianco e nero con l’aquila di Saladino nella banda bianca centrale.",
    "Egypt is home to the only surviving wonder of the ancient world — the Great Pyramid of Giza.":
      "In Egitto si trova l’unica meraviglia del mondo antico ancora in piedi: la Grande Piramide di Giza.",
    // GQ Equatorial Guinea
    "Horizontal green-white-red with a blue triangle at the hoist and a silk-cotton tree coat of arms.":
      "Tricolore orizzontale verde, bianco e rosso con un triangolo blu all’asta e uno stemma con un albero di ceiba.",
    "Equatorial Guinea is the only Spanish-speaking country in sub-Saharan Africa.":
      "La Guinea Equatoriale è l’unico paese di lingua spagnola dell’Africa subsahariana.",
    // ER Eritrea
    "Red triangle on the left (hoist) with a yellow olive wreath; horizontal green-blue stripes behind.":
      "Triangolo rosso a sinistra (all’asta) con una corona d’ulivo gialla; dietro, bande orizzontali verde e blu.",
    "Eritrea gained independence from Ethiopia in 1993 after a 30-year war — one of Africa's longest.":
      "L’Eritrea ottenne l’indipendenza dall’Etiopia nel 1993 dopo una guerra durata 30 anni, una delle più lunghe d’Africa.",
    // SZ Eswatini
    "Horizontal blue-yellow-red-yellow-blue with a black-and-white oxhide shield and spears in the center.":
      "Bande orizzontali blu, gialla, rossa, gialla e blu con uno scudo di pelle di bue bianco e nero e delle lance al centro.",
    "Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.":
      "L’Eswatini (ex Swaziland) è una delle ultime monarchie assolute al mondo.",
    // ET Ethiopia
    "Horizontal green-yellow-red with a blue disc and yellow star in the center.":
      "Tricolore orizzontale verde, giallo e rosso con un disco blu e una stella gialla al centro.",
    "Ethiopia beat Italy at the Battle of Adwa in 1896, and its green, yellow and red were adopted by many newly independent African nations.":
      "L’Etiopia sconfisse l’Italia nella battaglia di Adua nel 1896, e il suo verde, giallo e rosso fu adottato da molte nazioni africane appena indipendenti.",
    // GA Gabon
    "Horizontal green-yellow-blue stripes, no symbol — one of the simplest African flags.":
      "Bande orizzontali verde, gialla e blu, senza simboli: una delle bandiere africane più semplici.",
    "Gabon is over 85% forested and has set aside about 11% of its land as national parks.":
      "Il Gabon è coperto di foreste per oltre l’85% e ha destinato circa l’11% del suo territorio a parchi nazionali.",
    // GM Gambia
    "Horizontal red-blue-green stripes separated by thin white lines.":
      "Bande orizzontali rossa, blu e verde separate da sottili linee bianche.",
    "The Gambia is the smallest country in mainland Africa, a thin sliver of land surrounding the Gambia River.":
      "Il Gambia è il paese più piccolo dell’Africa continentale, una sottile striscia di terra attorno al fiume Gambia.",
    // GH Ghana
    "Horizontal red-gold-green with a single black star in the center gold stripe.":
      "Tricolore orizzontale rosso, oro e verde con un’unica stella nera nella banda dorata centrale.",
    "Ghana was the first sub-Saharan African country to gain independence, in 1957.":
      "Il Ghana è stato il primo paese dell’Africa subsahariana a ottenere l’indipendenza, nel 1957.",
    // GN Guinea
    "Vertical red-yellow-green — the same colors as Mali but in reverse order.":
      "Tricolore verticale rosso, giallo e verde: gli stessi colori di quella del Mali, ma in ordine inverso.",
    "Guinea holds the world's largest reserves of bauxite, the ore used to make aluminum.":
      "La Guinea ha le più grandi riserve al mondo di bauxite, il minerale da cui si ricava l’alluminio.",
    // GW Guinea-Bissau
    "Vertical red stripe with a black star on the left; horizontal yellow-green on the right.":
      "Banda verticale rossa con una stella nera a sinistra; bande orizzontali gialla e verde a destra.",
    "Guinea-Bissau's Bijagós Archipelago has about 88 islands and islets, but only 20 are inhabited all year.":
      "L’arcipelago delle Bijagós, in Guinea-Bissau, conta circa 88 isole e isolotti, ma solo 20 sono abitati tutto l’anno.",
    // KE Kenya
    "Horizontal black-red-green with thin white borders, and a Maasai shield and spears in the center.":
      "Tricolore orizzontale nero, rosso e verde con sottili bordi bianchi, e uno scudo masai con delle lance al centro.",
    "Kenya is home to the Great Rift Valley, one of the most geologically significant places on Earth.":
      "In Kenya si trova la Great Rift Valley, uno dei luoghi geologicamente più importanti della Terra.",
    // LS Lesotho
    "Horizontal blue-white-green with a black conical straw hat (mokorotlo) in the center.":
      "Tricolore orizzontale blu, bianco e verde con un cappello conico di paglia nero (mokorotlo) al centro.",
    "Lesotho is one of only three countries in the world that is completely surrounded by one other country (South Africa).":
      "Il Lesotho è uno dei soli tre paesi al mondo completamente circondati da un unico altro paese (il Sudafrica).",
    // LR Liberia
    "Similar to the US flag: 11 red-white stripes and a blue canton, but with only ONE white star.":
      "Simile a quella degli Stati Uniti: 11 strisce rosse e bianche e un cantone blu, ma con UNA sola stella bianca.",
    "Liberia was founded in 1822 as a home for freed African Americans and in 1847 became Africa's first independent republic.":
      "La Liberia fu fondata nel 1822 come patria per gli afroamericani liberati e nel 1847 divenne la prima repubblica indipendente dell’Africa.",
    // LY Libya
    "Horizontal red-black-green with a white crescent and star in the center.":
      "Tricolore orizzontale rosso, nero e verde con una mezzaluna e una stella bianche al centro.",
    "Libya has the largest proven oil reserves in Africa.":
      "La Libia ha le più grandi riserve accertate di petrolio dell’Africa.",
    // MG Madagascar
    "Vertical white stripe on the left, with horizontal red-over-green on the right.":
      "Banda verticale bianca a sinistra, con il rosso sopra il verde, in orizzontale, a destra.",
    "Madagascar is the world's fourth-largest island and home to species found nowhere else on Earth.":
      "Il Madagascar è la quarta isola più grande del mondo e ospita specie che non esistono in nessun altro luogo della Terra.",
    // MW Malawi
    "Horizontal black-red-green with a rising red sun in the center of the black stripe.":
      "Tricolore orizzontale nero, rosso e verde con un sole rosso nascente al centro della banda nera.",
    "Malawi is nicknamed \"the Warm Heart of Africa\" for the friendliness of its people.":
      "Il Malawi è soprannominato «il cuore caldo dell’Africa» per la cordialità della sua gente.",
    // ML Mali
    "Vertical green-yellow-red with no symbol. Senegal has a green star; Guinea reverses the order.":
      "Tricolore verticale verde, giallo e rosso senza simboli. Quella del Senegal ha una stella verde; quella della Guinea inverte l’ordine.",
    "Timbuktu, a city in Mali, was once one of the wealthiest cities in the world and a major Islamic scholarship center.":
      "Timbuctù, una città del Mali, fu un tempo una delle città più ricche del mondo e un grande centro di studi islamici.",
    // MR Mauritania
    "Green with a yellow crescent and star, and horizontal red stripes top and bottom.":
      "Verde con una mezzaluna e una stella gialle, e bande orizzontali rosse in alto e in basso.",
    "Mauritania was the last country in the world to officially abolish slavery, in 1981 (criminalized in 2007).":
      "La Mauritania è stata l’ultimo paese al mondo ad abolire ufficialmente la schiavitù, nel 1981 (diventata reato nel 2007).",
    // MU Mauritius
    "Horizontal red-blue-yellow-green stripes — four equal bands.":
      "Bande orizzontali rossa, blu, gialla e verde: quattro bande uguali.",
    "Mauritius is famous as the home of the now-extinct dodo bird.":
      "Mauritius è famosa come patria del dodo, un uccello oggi estinto.",
    // MA Morocco
    "Red with a green five-pointed star (the Seal of Solomon) in the center.":
      "Rossa con una stella verde a cinque punte (il sigillo di Salomone) al centro.",
    "Morocco's University of al-Qarawiyyin, founded in Fez in 859, is listed by UNESCO and Guinness as the world's oldest continually operating university.":
      "L’Università al-Qarawiyyin del Marocco, fondata a Fès nell’859, è riconosciuta dall’UNESCO e dal Guinness come la più antica università al mondo ancora in attività.",
    // MZ Mozambique
    "Horizontal green-black-yellow edged in white, with a red triangle at the hoist bearing a star, a Kalashnikov rifle, a hoe and a book.":
      "Tricolore orizzontale verde, nero e giallo bordato di bianco, con un triangolo rosso all’asta che porta una stella, un fucile Kalashnikov, una zappa e un libro.",
    "Mozambique has the only national flag with a modern assault rifle on it (an AK-47).":
      "Il Mozambico ha l’unica bandiera nazionale con un moderno fucile d’assalto (un AK-47).",
    // NA Namibia
    "Diagonal red-white stripe from lower left to upper right; blue in upper left, green in lower right, with a yellow sun.":
      "Banda diagonale rossa e bianca dal basso a sinistra all’alto a destra; blu in alto a sinistra, verde in basso a destra, con un sole giallo.",
    "Namibia is one of the most sparsely populated countries in the world, with fewer than four people per square kilometer.":
      "La Namibia è uno dei paesi meno densamente popolati del mondo, con meno di quattro abitanti per chilometro quadrato.",
    // NE Niger
    "Horizontal orange-white-green with an orange circle in the center white stripe.":
      "Tricolore orizzontale arancione, bianco e verde con un cerchio arancione nella banda bianca centrale.",
    "Niger is the largest country in West Africa and one of the hottest countries on Earth.":
      "Il Niger è il paese più grande dell’Africa occidentale e uno dei più caldi della Terra.",
    // NG Nigeria
    "Two vertical green stripes flanking a white center — no symbol, no other colors.":
      "Due bande verticali verdi ai lati di una banda bianca centrale: nessun simbolo, nessun altro colore.",
    "Nigeria is Africa's most populous country and home to more than 500 distinct languages.":
      "La Nigeria è il paese più popoloso dell’Africa e conta più di 500 lingue diverse.",
    // RW Rwanda
    "Horizontal light blue-yellow-green with a sun in the upper right corner.":
      "Bande orizzontali azzurra, gialla e verde con un sole nell’angolo in alto a destra.",
    "Rwanda has one of the highest percentages of women in parliament in the world, over 60%.":
      "Il Ruanda ha una delle percentuali di donne in parlamento più alte del mondo, oltre il 60%.",
    // ST São Tomé and Príncipe
    "Horizontal green-yellow-green with a red triangle at the hoist and two black stars in the yellow stripe.":
      "Bande orizzontali verde, gialla e verde con un triangolo rosso all’asta e due stelle nere nella banda gialla.",
    "São Tomé and Príncipe is Africa's second-smallest country, and by 1905 it was the world's largest producer of cocoa.":
      "São Tomé e Príncipe è il secondo paese più piccolo dell’Africa, e nel 1905 era il primo produttore di cacao al mondo.",
    // SN Senegal
    "Vertical green-yellow-red with a green star in the yellow center band.":
      "Tricolore verticale verde, giallo e rosso con una stella verde nella banda gialla centrale.",
    "Dakar, Senegal's capital, was the finish line of the famous Paris-Dakar Rally for nearly 30 years.":
      "Dakar, la capitale del Senegal, è stata per quasi 30 anni il traguardo del famoso rally Parigi-Dakar.",
    // SC Seychelles
    "Five oblique bands of blue, yellow, red, white and green fanning out from the lower-hoist corner.":
      "Cinque bande oblique blu, gialla, rossa, bianca e verde che si aprono a ventaglio dall’angolo in basso vicino all’asta.",
    "Seychelles is Africa's smallest country — an Indian Ocean archipelago of 115 islands, home to the giant Aldabra tortoise and the coco de mer, which bears the world's largest seed.":
      "Le Seychelles sono il paese più piccolo dell’Africa: un arcipelago di 115 isole nell’Oceano Indiano, patria della tartaruga gigante di Aldabra e del coco de mer, che produce il seme più grande del mondo.",
    // SL Sierra Leone
    "Horizontal green-white-blue stripes — simple, no symbol.":
      "Bande orizzontali verde, bianca e blu: semplice, senza simboli.",
    "Freetown, Sierra Leone's capital, has the largest natural harbor in Africa.":
      "Freetown, la capitale della Sierra Leone, ha il porto naturale più grande dell’Africa.",
    // SO Somalia
    "Light blue field with a white five-pointed star in the center.":
      "Campo azzurro con una stella bianca a cinque punte al centro.",
    "The Somali coastline is the longest on the African mainland at about 3,333 km.":
      "La costa della Somalia è la più lunga dell’Africa continentale, con circa 3.333 km.",
    // ZA South Africa
    "Unique Y-shaped green chevron splitting red-blue horizontals from a black-yellow-white wedge at the hoist.":
      "Un’inconfondibile Y verde orizzontale che separa le bande rossa e blu da un cuneo nero, giallo e bianco all’asta.",
    "South Africa has three capital cities: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).":
      "Il Sudafrica ha tre capitali: Pretoria (esecutiva), Città del Capo (legislativa) e Bloemfontein (giudiziaria).",
    // SS South Sudan
    "Horizontal black-red-green with white borders and a blue triangle at the hoist containing a yellow star.":
      "Tricolore orizzontale nero, rosso e verde con bordi bianchi e un triangolo blu all’asta che contiene una stella gialla.",
    "South Sudan is the world's newest internationally recognized country, having gained independence in 2011.":
      "Il Sud Sudan è il paese riconosciuto a livello internazionale più giovane del mondo: ha ottenuto l’indipendenza nel 2011.",
    // SD Sudan
    "Horizontal red-white-black with a green triangle at the hoist.":
      "Tricolore orizzontale rosso, bianco e nero con un triangolo verde all’asta.",
    "Sudan has more ancient pyramids than Egypt — over 200 pyramids built by the Kushite kingdoms.":
      "Il Sudan ha più piramidi antiche dell’Egitto: oltre 200, costruite dai regni di Kush.",
    // TZ Tanzania
    "Diagonal black stripe with yellow borders going from lower left to upper right; green top left, blue bottom right.":
      "Banda diagonale nera bordata di giallo dal basso a sinistra all’alto a destra; verde in alto a sinistra, blu in basso a destra.",
    "Tanzania is home to Mount Kilimanjaro, the highest peak in Africa at 5,895 meters.":
      "In Tanzania si trova il Kilimangiaro, la vetta più alta dell’Africa con 5.895 metri.",
    // TG Togo
    "Five horizontal stripes (green-yellow alternating) with a red canton and white star.":
      "Cinque bande orizzontali (verdi e gialle alternate) con un cantone rosso e una stella bianca.",
    "Togo is a narrow strip of a country, less than 115 km wide between Ghana and Benin.":
      "Il Togo è una stretta striscia di paese, larga meno di 115 km tra il Ghana e il Benin.",
    // TN Tunisia
    "Red with a white circle containing a red crescent and star.":
      "Rossa con un cerchio bianco che contiene una mezzaluna e una stella rosse.",
    "Luke Skywalker's home planet Tatooine is named after Tataouine in Tunisia, and his family's home was filmed in Matmata.":
      "Tatooine, il pianeta natale di Luke Skywalker, prende il nome da Tataouine, in Tunisia, e la casa della sua famiglia fu girata a Matmata.",
    // UG Uganda
    "Six horizontal stripes (black-yellow-red repeating) with a white circle containing a gray crowned crane.":
      "Sei bande orizzontali (nera, gialla e rossa, ripetute) con un cerchio bianco che contiene una gru coronata grigia.",
    "Uganda's Bwindi Impenetrable Forest is home to almost half of the world's mountain gorillas.":
      "La foresta impenetrabile di Bwindi, in Uganda, ospita quasi la metà dei gorilla di montagna del mondo.",
    // ZM Zambia
    "Green field with a vertical stripe of red-black-orange on the right and an orange eagle in the top right.":
      "Campo verde con bande verticali rossa, nera e arancione a destra e un’aquila arancione in alto a destra.",
    "Zambia and Zimbabwe share Victoria Falls — one of the world's largest waterfalls.":
      "Lo Zambia e lo Zimbabwe condividono le cascate Vittoria, tra le cascate più grandi del mondo.",
    // ZW Zimbabwe
    "Seven horizontal stripes (green-yellow-red-black-red-yellow-green) with a white triangle at the hoist bearing a bird and red star.":
      "Sette bande orizzontali (verde, gialla, rossa, nera, rossa, gialla, verde) con un triangolo bianco all’asta che porta un uccello e una stella rossa.",
    "Zimbabwe has one of the highest literacy rates in Africa at over 90%.":
      "Lo Zimbabwe ha uno dei tassi di alfabetizzazione più alti dell’Africa, oltre il 90%.",

    // ── Asia ────────────────────────────────────────────────────────
    // AF Afghanistan
    "Black-red-green vertical stripes with the Shahada and mosque emblem in the center.":
      "Bande verticali nera, rossa e verde con l’emblema della shahada e di una moschea al centro.",
    "Afghanistan has been a crossroads of civilizations for millennia, and caves at Bamiyan hold the oldest known oil paintings, from the 7th century.":
      "L’Afghanistan è da millenni un crocevia di civiltà, e le grotte di Bamiyan custodiscono i più antichi dipinti a olio conosciuti, del VII secolo.",
    // AM Armenia
    "Horizontal red-blue-orange stripes.":
      "Bande orizzontali rossa, blu e arancione.",
    "Armenia was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD.":
      "L’Armenia è stata il primo paese al mondo ad adottare il cristianesimo come religione di Stato, per tradizione nel 301 d.C.",
    // AZ Azerbaijan
    "Horizontal blue-red-green with a white crescent and eight-pointed star in the red stripe.":
      "Tricolore orizzontale blu, rosso e verde con una mezzaluna bianca e una stella a otto punte nella banda rossa.",
    "Azerbaijan was the world's first predominantly Muslim nation to operate as a democratic republic, in 1918.":
      "L’Azerbaigian è stato la prima nazione a maggioranza musulmana del mondo a reggersi come repubblica democratica, nel 1918.",
    // BD Bangladesh
    "Green field with a red disc offset slightly to the left. Japan is white with red disc.":
      "Campo verde con un disco rosso spostato leggermente a sinistra. Quella del Giappone è bianca con un disco rosso.",
    "Bangladesh is home to the Sundarbans, the world's largest mangrove forest, shared with India.":
      "In Bangladesh si trovano le Sundarbans, la foresta di mangrovie più grande del mondo, condivisa con l’India.",
    // BT Bhutan
    "Diagonally split yellow and orange with a white dragon (Druk) in the center.":
      "Divisa in diagonale, gialla e arancione, con un drago bianco (Druk) al centro.",
    "Bhutan measures its progress by Gross National Happiness, which its king declared in the 1970s to be \"more important than Gross National Product\".":
      "Il Bhutan misura il suo progresso con la Felicità interna lorda, che il suo re negli anni Settanta dichiarò «più importante del prodotto nazionale lordo».",
    // BN Brunei
    "Yellow with black and white diagonal stripes and the Brunei coat of arms in the center.":
      "Gialla con bande diagonali nera e bianca e lo stemma nazionale al centro.",
    "Brunei's sultan is one of the wealthiest individuals in the world, with a 1,788-room palace.":
      "Il sultano del Brunei è una delle persone più ricche del mondo, con un palazzo di 1.788 stanze.",
    // KH Cambodia
    "Horizontal blue-red-blue with an image of Angkor Wat in the center.":
      "Bande orizzontali blu, rossa e blu con un’immagine di Angkor Wat al centro.",
    "Cambodia is home to Angkor Wat, the world's largest religious monument.":
      "In Cambogia si trova Angkor Wat, il monumento religioso più grande del mondo.",
    // CN China
    "Red with one large yellow star and four smaller yellow stars in the upper left.":
      "Rossa con una grande stella gialla e quattro stelle gialle più piccole in alto a sinistra.",
    "China is one of the world's oldest continuous civilizations, with written records going back more than 3,000 years.":
      "La Cina è una delle civiltà ininterrotte più antiche del mondo, con documenti scritti di oltre 3.000 anni fa.",
    // GE Georgia
    "White with a large red cross and four smaller red crosses in each quadrant (Five Cross Flag).":
      "Bianca con una grande croce rossa e quattro croci rosse più piccole, una per ogni quarto (la «bandiera delle cinque croci»).",
    "Georgia's winemaking tradition dates back 8,000 years — it is considered the birthplace of wine.":
      "La tradizione vinicola della Georgia risale a 8.000 anni fa: è considerata la culla del vino.",
    // IN India
    "Horizontal saffron-white-green with a blue 24-spoke Ashoka Chakra in the white stripe.":
      "Tricolore orizzontale zafferano, bianco e verde con un Ashoka Chakra blu a 24 raggi nella banda bianca.",
    "Indian mathematicians gave the world zero as a number and the decimal place-value system, and chess grew from India's chaturanga.":
      "I matematici indiani hanno dato al mondo lo zero come numero e la notazione posizionale decimale, e gli scacchi sono nati dal chaturanga indiano.",
    // ID Indonesia
    "Horizontal red-over-white. Monaco is red-over-white but narrower. Poland is the reverse: white-over-red.":
      "Rosso sopra bianco, in orizzontale. Quella di Monaco è rossa sopra bianca, ma meno allungata. Quella della Polonia è l’opposto: bianca sopra rossa.",
    "Indonesia is the world's largest archipelago, comprising over 17,000 islands.":
      "L’Indonesia è l’arcipelago più grande del mondo, con oltre 17.000 isole.",
    // JP Japan
    "White with a red disc (Hinomaru) in the exact center. Bangladesh is green with its red disc set slightly left of center.":
      "Bianca con un disco rosso (Hinomaru) esattamente al centro. Quella del Bangladesh è verde, con il disco rosso leggermente a sinistra del centro.",
    "Japan's Kongō Gumi, a temple builder founded in 578 AD, is often called the world's oldest company.":
      "La Kongō Gumi, un’impresa giapponese di costruzione di templi fondata nel 578 d.C., è spesso considerata l’azienda più antica del mondo.",
    // KZ Kazakhstan
    "Light blue with a yellow sun and soaring eagle in the center, and a decorative yellow ornament running down the hoist.":
      "Azzurra con un sole giallo e un’aquila in volo al centro, e un ornamento decorativo giallo lungo il lato dell’asta.",
    "Kazakhstan is the world's largest landlocked country and the ninth-largest country overall.":
      "Il Kazakistan è il paese senza sbocco sul mare più grande del mondo e il nono paese più grande in assoluto.",
    // KG Kyrgyzstan
    "Red with a yellow sun containing a stylized yurt top-opening design.":
      "Rossa con un sole giallo che contiene il disegno stilizzato della sommità di una iurta.",
    "Kyrgyzstan is home to one of the world's largest walnut forests.":
      "Il Kirghizistan ospita una delle più grandi foreste di noci del mondo.",
    // LA Laos
    "Horizontal red-blue-red with a white circle in the blue center stripe.":
      "Bande orizzontali rossa, blu e rossa con un cerchio bianco nella banda blu centrale.",
    "Laos is the most heavily bombed country per person in history: the US dropped over 2 million tons of bombs on it from 1964 to 1973.":
      "Il Laos è il paese più bombardato della storia in rapporto agli abitanti: gli Stati Uniti vi sganciarono oltre 2 milioni di tonnellate di bombe dal 1964 al 1973.",
    // MY Malaysia
    "Fourteen alternating red-white stripes with a blue canton containing a crescent and 14-pointed star.":
      "Quattordici strisce alternate rosse e bianche con un cantone blu che contiene una mezzaluna e una stella a 14 punte.",
    "The 14 stripes and 14-pointed star on Malaysia's flag stand for its 13 states and the federal territories.":
      "Le 14 strisce e la stella a 14 punte della bandiera della Malaysia rappresentano i suoi 13 stati e i territori federali.",
    // MV Maldives
    "Red border, green center rectangle, white crescent.":
      "Bordo rosso, rettangolo verde al centro, mezzaluna bianca.",
    "The Maldives is the world's lowest-lying country, about 1.5 meters above sea level on average, and one of the most at risk from rising seas.":
      "Le Maldive sono il paese più basso del mondo, in media a circa 1,5 metri sul livello del mare, e uno dei più minacciati dall’innalzamento dei mari.",
    // MN Mongolia
    "Vertical red-blue-red with a golden Soyombo symbol on the left red stripe.":
      "Bande verticali rossa, blu e rossa con un simbolo Soyombo dorato sulla banda rossa di sinistra.",
    "Mongolia has the lowest population density of any country in the world.":
      "La Mongolia ha la densità di popolazione più bassa di tutti i paesi del mondo.",
    // MM Myanmar
    "Horizontal yellow-green-red with a large white five-pointed star in the center.":
      "Tricolore orizzontale giallo, verde e rosso con una grande stella bianca a cinque punte al centro.",
    "Myanmar produces more than 70% of the world's high-quality jadeite jade.":
      "Il Myanmar produce oltre il 70% della giadeite di alta qualità del mondo.",
    // NP Nepal
    "The world's only non-rectangular national flag — two stacked red triangles with blue borders.":
      "L’unica bandiera nazionale al mondo che non è rettangolare: due triangoli rossi sovrapposti con bordi blu.",
    "Nepal is home to eight of the world's ten tallest mountains, including Mount Everest.":
      "In Nepal si trovano otto delle dieci montagne più alte del mondo, tra cui l’Everest.",
    // KP North Korea
    "Horizontal blue-red-blue with white borders, and a white circle with a red star on the red stripe.":
      "Bande orizzontali blu, rossa e blu con bordi bianchi, e un cerchio bianco con una stella rossa sulla banda rossa.",
    "North Korea and South Korea are still technically at war — only an armistice, not a peace treaty, was signed in 1953.":
      "Corea del Nord e Corea del Sud sono tecnicamente ancora in guerra: nel 1953 fu firmato solo un armistizio, non un trattato di pace.",
    // PK Pakistan
    "Dark green with a white vertical stripe at the hoist and a white crescent and star.":
      "Verde scuro con una banda verticale bianca all’asta e una mezzaluna e una stella bianche.",
    "Pakistan is home to five of the world's fourteen 8,000-meter peaks.":
      "In Pakistan si trovano cinque dei quattordici ottomila del mondo, le vette sopra gli 8.000 metri.",
    // PH Philippines
    "Horizontal blue-over-red with a white equilateral triangle at the hoist containing a sun and three stars.":
      "Blu sopra rosso, in orizzontale, con un triangolo equilatero bianco all’asta che contiene un sole e tre stelle.",
    "The Philippine flag is flown upside down, with red on top, to show that the country is at war.":
      "La bandiera delle Filippine viene issata capovolta, con il rosso in alto, per indicare che il paese è in guerra.",
    // SG Singapore
    "Horizontal red-over-white with a white crescent and five white stars on the red half.":
      "Rosso sopra bianco, in orizzontale, con una mezzaluna bianca e cinque stelle bianche sulla metà rossa.",
    "The five stars on Singapore's flag stand for democracy, peace, progress, justice and equality.":
      "Le cinque stelle sulla bandiera di Singapore rappresentano democrazia, pace, progresso, giustizia e uguaglianza.",
    // LK Sri Lanka
    "Dark red with a golden lion holding a sword, surrounded by four bo leaves; green and orange vertical stripes on the left.":
      "Rosso scuro con un leone dorato che regge una spada, circondato da quattro foglie di bodhi; bande verticali verde e arancione a sinistra.",
    "In 1960 Sri Lanka elected the world's first female prime minister, Sirimavo Bandaranaike.":
      "Nel 1960 lo Sri Lanka elesse la prima donna primo ministro del mondo, Sirimavo Bandaranaike.",
    // KR South Korea
    "White with a red-blue yin-yang (Taeguk) circle and four black trigrams in the corners.":
      "Bianca con un cerchio yin-yang rosso e blu (Taeguk) e quattro trigrammi neri negli angoli.",
    "South Korea's flag, the Taegukgi, surrounds its red-and-blue yin-yang with four trigrams for heaven, earth, water and fire.":
      "La bandiera della Corea del Sud, la Taegukgi, circonda il suo yin-yang rosso e blu con quattro trigrammi che rappresentano cielo, terra, acqua e fuoco.",
    // TW Taiwan
    "Red field with a blue canton bearing a white sun of twelve rays — the \"Blue Sky, White Sun\".":
      "Campo rosso con un cantone blu che porta un sole bianco a dodici raggi: «Cielo blu, sole bianco».",
    "Taiwan, officially the Republic of China, produces the majority of the world's most advanced semiconductors; Taipei 101 was the world's tallest building from 2004 to 2010.":
      "Taiwan, ufficialmente Repubblica di Cina, produce la maggior parte dei semiconduttori più avanzati del mondo; il Taipei 101 è stato l’edificio più alto del mondo dal 2004 al 2010.",
    // TJ Tajikistan
    "Horizontal red-white-green with a gold crown and seven stars in the center white stripe.":
      "Tricolore orizzontale rosso, bianco e verde con una corona dorata e sette stelle nella banda bianca centrale.",
    "Mountains cover more than 90% of Tajikistan, and its Pamirs are known as the \"Roof of the World\".":
      "Le montagne coprono oltre il 90% del Tagikistan, e il suo Pamir è noto come il «tetto del mondo».",
    // TH Thailand
    "Horizontal red-white-blue-white-red — the blue center stripe is twice the width of the others.":
      "Bande orizzontali rossa, bianca, blu, bianca e rossa: la banda blu centrale è larga il doppio delle altre.",
    "Thailand is one of the world's biggest rice exporters and the only South-East Asian country never colonized by a European power.":
      "La Thailandia è tra i maggiori esportatori di riso al mondo ed è l’unico paese del Sud-Est asiatico mai colonizzato da una potenza europea.",
    // TL Timor-Leste
    "Black triangle at hoist with a white star, red field, yellow triangle behind the black.":
      "Triangolo nero all’asta con una stella bianca, campo rosso, un triangolo giallo dietro quello nero.",
    "Timor-Leste is one of the world's newest countries, gaining independence in 2002.":
      "Timor Est è uno dei paesi più giovani del mondo: ha ottenuto l’indipendenza nel 2002.",
    // TM Turkmenistan
    "Dark green with a vertical red stripe near the hoist bearing intricate carpet gul patterns.":
      "Verde scuro con una banda verticale rossa vicino all’asta che porta elaborati motivi gul dei tappeti.",
    "Turkmenistan has one of the world's largest natural gas reserves and a burning crater called \"The Door to Hell.\"":
      "Il Turkmenistan ha una delle più grandi riserve di gas naturale del mondo e un cratere in fiamme chiamato «la Porta dell’Inferno».",
    // UZ Uzbekistan
    "Horizontal blue-white-green with thin red borders and a crescent with twelve stars on the blue stripe.":
      "Tricolore orizzontale blu, bianco e verde con sottili bordi rossi e una mezzaluna con dodici stelle sulla banda blu.",
    "Uzbekistan's Muruntau, in the Kyzylkum Desert, is one of the largest open-pit gold mines in the world.":
      "Il giacimento di Muruntau, nel deserto del Kyzylkum, in Uzbekistan, è una delle più grandi miniere d’oro a cielo aperto del mondo.",
    // VN Vietnam
    "Solid red with ONE large five-pointed yellow star in the center. China has FIVE stars in the upper left.":
      "Tutta rossa con UNA grande stella gialla a cinque punte al centro. Quella della Cina ha CINQUE stelle in alto a sinistra.",
    "Vietnam is one of the world's largest exporters of coffee, second only to Brazil.":
      "Il Vietnam è uno dei maggiori esportatori di caffè al mondo, secondo solo al Brasile.",

    // ── Middle East ─────────────────────────────────────────────────
    // BH Bahrain
    "Red with a white band at the hoist ending in five white points. Qatar is similar but maroon, longer and with nine points.":
      "Rossa con una banda bianca all’asta che finisce in cinque punte bianche. Quella del Qatar è simile, ma bordeaux, più allungata e con nove punte.",
    "Bahrain struck oil in 1932, the first discovery on the Arab side of the Persian Gulf.":
      "Il Bahrein trovò il petrolio nel 1932, la prima scoperta sulla sponda araba del Golfo Persico.",
    // IR Iran
    "Horizontal green-white-red with the Allah emblem and \"Allahu Akbar\" inscribed on the borders.":
      "Tricolore orizzontale verde, bianco e rosso con l’emblema di Allah e la scritta «Allahu Akbar» lungo i bordi.",
    "The words \"Allahu Akbar\" are written 22 times along the edges of Iran's flag, 11 times each on the green and red bands.":
      "Le parole «Allahu Akbar» sono scritte 22 volte lungo i bordi della bandiera dell’Iran, 11 volte sulla banda verde e 11 su quella rossa.",
    // IQ Iraq
    "Horizontal red-white-black with the Takbir written in Arabic in the white stripe.":
      "Tricolore orizzontale rosso, bianco e nero con il takbir scritto in arabo nella banda bianca.",
    "Iraq (Mesopotamia) is called the cradle of civilization: some of the earliest known writing, law codes and wheels come from there.":
      "L’Iraq (la Mesopotamia) è detto la culla della civiltà: da qui vengono alcune delle prime forme di scrittura, dei primi codici di leggi e delle prime ruote conosciute.",
    // IL Israel
    "White with two horizontal blue stripes and a blue Star of David in the center.":
      "Bianca con due bande orizzontali blu e una stella di David blu al centro.",
    "The blue stripes on Israel's flag are modeled on the tallit, the Jewish prayer shawl.":
      "Le bande blu sulla bandiera di Israele si ispirano al tallit, lo scialle da preghiera ebraico.",
    // JO Jordan
    "Horizontal black-white-green with a red triangle at the hoist containing a white seven-pointed star.":
      "Tricolore orizzontale nero, bianco e verde con un triangolo rosso all’asta che contiene una stella bianca a sette punte.",
    "Jordan is home to Petra, the ancient rose-red city carved into rock, one of the New Seven Wonders.":
      "In Giordania si trova Petra, l’antica città rosa scavata nella roccia, una delle sette nuove meraviglie del mondo.",
    // KW Kuwait
    "Horizontal green-white-red with a black trapezoid at the hoist.":
      "Tricolore orizzontale verde, bianco e rosso con un trapezio nero all’asta.",
    "Kuwait adopted a constitution in 1962 and elected a parliament in 1963, the first Arab Gulf monarchy to do so.":
      "Il Kuwait adottò una costituzione nel 1962 ed elesse un parlamento nel 1963: fu la prima monarchia araba del Golfo a farlo.",
    // LB Lebanon
    "Horizontal red-white-red with a green cedar tree in the white center.":
      "Bande orizzontali rossa, bianca e rossa con un cedro verde al centro, sul bianco.",
    "Lebanon's flag is one of the few national flags with a tree on it: the Lebanese cedar, which grows in the country's mountains.":
      "La bandiera del Libano è una delle poche bandiere nazionali con un albero: il cedro del Libano, che cresce sulle montagne del paese.",
    // OM Oman
    "Horizontal white-red-green with a vertical red stripe at the hoist bearing the Omani coat of arms.":
      "Tricolore orizzontale bianco, rosso e verde con una banda verticale rossa all’asta che porta lo stemma nazionale.",
    "Oman has been continuously ruled by the same family, the Al Said dynasty, since 1744.":
      "L’Oman è governato ininterrottamente dalla stessa famiglia, la dinastia Al Said, dal 1744.",
    // PS Palestine
    "Horizontal black-white-green with a red triangle at the hoist — similar to Jordan but no star.":
      "Tricolore orizzontale nero, bianco e verde con un triangolo rosso all’asta: simile a quella della Giordania, ma senza stella.",
    "Palestine is recognized as a state by more than 150 of the 193 UN member states.":
      "La Palestina è riconosciuta come Stato da oltre 150 dei 193 Stati membri dell’ONU.",
    // QA Qatar
    "Maroon (not red) with a serrated white stripe on the left. Bahrain is red, not maroon.":
      "Bordeaux (non rossa) con una banda bianca dentellata a sinistra. Quella del Bahrein è rossa, non bordeaux.",
    "Qatar's flag is the only national flag more than twice as long as it is tall, at a ratio of 11:28.":
      "La bandiera del Qatar è l’unica bandiera nazionale lunga più del doppio della sua altezza, con proporzioni 11:28.",
    // SA Saudi Arabia
    "Dark green with white Arabic script (the Shahada) and a white sword below it.":
      "Verde scuro con una scritta araba bianca (la shahada) e una spada bianca sotto.",
    "Saudi Arabia is the world's largest country with no permanent river.":
      "L’Arabia Saudita è il paese più grande del mondo senza fiumi perenni.",
    // SY Syria
    "Horizontal green-white-black with three red stars in the white stripe.":
      "Tricolore orizzontale verde, bianco e nero con tre stelle rosse nella banda bianca.",
    "Syria is home to Damascus, one of the oldest continuously inhabited cities in the world.":
      "In Siria si trova Damasco, una delle città abitate ininterrottamente più antiche del mondo.",
    // TR Turkey
    "Red with a white crescent and five-pointed star. Tunisia is similar but has a white disc behind the crescent.":
      "Rossa con una mezzaluna e una stella a cinque punte bianche. Quella della Tunisia è simile, ma ha un disco bianco dietro la mezzaluna.",
    "Istanbul straddles the Bosphorus, with about two-thirds of its people in Europe and the rest in Asia.":
      "Istanbul si trova a cavallo del Bosforo, con circa due terzi dei suoi abitanti in Europa e il resto in Asia.",
    // AE UAE
    "Horizontal green-white-black with a vertical red stripe at the hoist.":
      "Tricolore orizzontale verde, bianco e nero con una banda verticale rossa all’asta.",
    "The UAE is home to the world's tallest building, the Burj Khalifa, at 828 meters.":
      "Negli Emirati Arabi Uniti si trova l’edificio più alto del mondo, il Burj Khalifa, di 828 metri.",
    // YE Yemen
    "Simple horizontal red-white-black stripes, no symbol. Similar to Egypt and Iraq but with NO emblem.":
      "Semplici bande orizzontali rossa, bianca e nera, senza simboli. Simile a quelle dell’Egitto e dell’Iraq, ma SENZA emblema.",
    "Yemen is home to the ancient city of Shibam, nicknamed the \"Manhattan of the Desert\" for its skyscraper mudbrick towers.":
      "Nello Yemen si trova l’antica città di Shibam, soprannominata la «Manhattan del deserto» per le sue torri di mattoni di fango simili a grattacieli.",

    // ── Americas ────────────────────────────────────────────────────
    // AG Antigua and Barbuda
    "Red field with a large V of black, blue and white, and a golden sun rising from the black band.":
      "Campo rosso con una grande V nera, blu e bianca, e un sole dorato che sorge dalla banda nera.",
    "Antigua has 365 beaches — one for every day of the year, according to local legend.":
      "Antigua ha 365 spiagge, una per ogni giorno dell’anno, secondo la tradizione locale.",
    // AR Argentina
    "Horizontal light blue-white-light blue with a yellow Sun of May in the center.":
      "Bande orizzontali azzurra, bianca e azzurra con un Sole di maggio giallo al centro.",
    "Argentina has produced more Nobel Prize winners in the sciences than any other Latin American country.":
      "L’Argentina ha avuto più premi Nobel scientifici di qualsiasi altro paese dell’America Latina.",
    // BS Bahamas
    "Horizontal blue-gold-blue with a black equilateral triangle at the hoist.":
      "Bande orizzontali blu, oro e blu con un triangolo equilatero nero all’asta.",
    "The Bahamas is made up of about 700 islands, and Columbus made his first landfall in the Americas there, in 1492.":
      "Le Bahamas sono formate da circa 700 isole, e fu qui che Colombo toccò per la prima volta le Americhe, nel 1492.",
    // BB Barbados
    "Vertical blue-gold-blue with a broken black trident (Neptune's trident) in the center.":
      "Bande verticali blu, oro e blu con un tridente nero spezzato (il tridente di Nettuno) al centro.",
    "Barbados's parliament, first held in 1639, is the third-oldest legislature in the Americas.":
      "Il parlamento di Barbados, riunito per la prima volta nel 1639, è la terza assemblea legislativa più antica delle Americhe.",
    // BZ Belize
    "Royal blue with red stripes top and bottom, and a white circle with the coat of arms in the center.":
      "Blu reale con strisce rosse in alto e in basso, e un cerchio bianco con lo stemma al centro.",
    "Belize is home to the world's second-largest barrier reef, the Mesoamerican Barrier Reef.":
      "In Belize si trova la seconda barriera corallina più grande del mondo, la barriera corallina mesoamericana.",
    // BO Bolivia
    "Horizontal red-yellow-green with the Bolivian coat of arms in the center.":
      "Tricolore orizzontale rosso, giallo e verde con lo stemma nazionale al centro.",
    "Bolivia has two capital cities: Sucre (constitutional) and La Paz (seat of government).":
      "La Bolivia ha due capitali: Sucre (costituzionale) e La Paz (sede del governo).",
    // BR Brazil
    "Green field with a yellow diamond, blue globe with stars and the motto \"Ordem e Progresso.\"":
      "Campo verde con un rombo giallo, un globo blu con stelle e il motto «Ordem e Progresso».",
    "Brazil is the only country in the Americas where Portuguese is the official language.":
      "Il Brasile è l’unico paese delle Americhe in cui la lingua ufficiale è il portoghese.",
    // CA Canada
    "Vertical red-white-red with a red maple leaf in the white center.":
      "Bande verticali rossa, bianca e rossa con una foglia d’acero rossa al centro, sul bianco.",
    "Canada has the world's longest coastline at over 202,000 km and 20% of the world's freshwater.":
      "Il Canada ha la costa più lunga del mondo, oltre 202.000 km, e il 20% dell’acqua dolce del pianeta.",
    // CL Chile
    "Horizontal white-over-red with a blue canton containing a white star in the upper left.":
      "Bianco sopra rosso, in orizzontale, con un cantone blu che contiene una stella bianca in alto a sinistra.",
    "Chile stretches about 4,270 km from north to south but averages only 177 km wide.":
      "Il Cile si estende per circa 4.270 km da nord a sud, ma è largo in media solo 177 km.",
    // CO Colombia
    "Horizontal yellow-blue-red stripes, yellow being the widest.":
      "Bande orizzontali gialla, blu e rossa, con la gialla più larga.",
    "Colombia is the world's largest producer of emeralds and the second-largest exporter of flowers, after the Netherlands.":
      "La Colombia è il primo produttore di smeraldi al mondo e il secondo esportatore di fiori, dopo i Paesi Bassi.",
    // CR Costa Rica
    "Horizontal blue-white-red-white-blue with a red center band twice as wide as the others (the state flag adds a coat of arms).":
      "Bande orizzontali blu, bianca, rossa, bianca e blu, con la banda rossa centrale larga il doppio delle altre (la bandiera di Stato aggiunge uno stemma).",
    "Costa Rica has no army — it abolished its military in 1948 and is one of the most biodiverse countries on Earth.":
      "La Costa Rica non ha un esercito (lo ha abolito nel 1948) ed è uno dei paesi con la maggiore biodiversità della Terra.",
    // CU Cuba
    "Five horizontal stripes (blue-white alternating) with a red equilateral triangle and white star at the hoist.":
      "Cinque bande orizzontali (blu e bianche alternate) con un triangolo equilatero rosso e una stella bianca all’asta.",
    "Cuba has one of the highest literacy rates in the world at over 99%.":
      "Cuba ha uno dei tassi di alfabetizzazione più alti del mondo, oltre il 99%.",
    // DM Dominica
    "Green with a cross of yellow-black-white and a purple Sisserou parrot in the center.":
      "Verde con una croce gialla, nera e bianca e un pappagallo sisserou viola al centro.",
    "Dominica's flag is one of very few with purple, on its Sisserou parrot; Nicaragua and El Salvador have a touch of it in their coats of arms.":
      "La bandiera di Dominica è una delle pochissime con il viola, sul suo pappagallo sisserou; il Nicaragua ed El Salvador ne hanno un tocco nei loro stemmi.",
    // DO Dominican Republic
    "Quartered blue-red with a white cross and coat of arms in the center.":
      "Inquartata blu e rossa con una croce bianca e uno stemma al centro.",
    "The Dominican Republic's flag is the only national flag with a Bible on it, open at the Gospel of John in the coat of arms.":
      "La bandiera della Repubblica Dominicana è l’unica bandiera nazionale con una Bibbia, aperta sul Vangelo di Giovanni, nello stemma.",
    // EC Ecuador
    "Horizontal yellow-blue-red with a double-width yellow stripe, like Colombia, but with a coat of arms (a condor above Mount Chimborazo) in the center.":
      "Bande orizzontali gialla, blu e rossa con la gialla larga il doppio, come quella della Colombia, ma con uno stemma (un condor sopra il Chimborazo) al centro.",
    "Ecuador is named after the Equator, which runs through the northern outskirts of its capital, Quito.":
      "L’Ecuador prende il nome dall’equatore, che passa per la periferia nord della sua capitale, Quito.",
    // SV El Salvador
    "Horizontal blue-white-blue with the coat of arms in the white center stripe.":
      "Bande orizzontali blu, bianca e blu con lo stemma nella banda bianca centrale.",
    "El Salvador is the smallest country in Central America and the most densely populated.":
      "El Salvador è il paese più piccolo dell’America centrale e il più densamente popolato.",
    // GD Grenada
    "Red border with yellow stars, green-yellow-green triangles inside, and a red disc with a yellow star plus a nutmeg.":
      "Bordo rosso con stelle gialle, triangoli verdi e gialli all’interno, e un disco rosso con una stella gialla, più una noce moscata.",
    "Grenada is known as the \"Island of Spice\", and a nutmeg, its best-known crop, appears on its flag.":
      "Grenada è nota come l’«isola delle spezie», e una noce moscata, la sua coltura più famosa, compare sulla sua bandiera.",
    // GT Guatemala
    "Vertical light blue-white-light blue with the Guatemalan coat of arms in the white center.":
      "Bande verticali azzurra, bianca e azzurra con lo stemma nazionale nella banda bianca centrale.",
    "Guatemala is home to Tikal, one of the largest Mayan cities and a UNESCO World Heritage Site.":
      "In Guatemala si trova Tikal, una delle più grandi città maya e sito Patrimonio dell’umanità UNESCO.",
    // GY Guyana
    "Green with a white-edged golden arrowhead, and a black-edged red triangle at the hoist (the Golden Arrowhead).":
      "Verde con una punta di freccia dorata bordata di bianco e un triangolo rosso bordato di nero all’asta (la «punta di freccia dorata»).",
    "Guyana is the only English-speaking country in South America.":
      "La Guyana è l’unico paese del Sud America in cui si parla inglese.",
    // HT Haiti
    "Horizontal blue-over-red with the Haitian coat of arms on a white square in the center.":
      "Blu sopra rosso, in orizzontale, con lo stemma nazionale su un quadrato bianco al centro.",
    "Haiti was the first Black republic in history, achieving independence from France in 1804.":
      "Haiti è stata la prima repubblica nera della storia: ottenne l’indipendenza dalla Francia nel 1804.",
    // HN Honduras
    "Horizontal blue-white-blue with five blue stars in the white stripe.":
      "Bande orizzontali blu, bianca e blu con cinque stelle blu nella banda bianca.",
    "Honduras is home to Copán, one of the most important Maya archaeological sites in the world.":
      "In Honduras si trova Copán, uno dei siti archeologici maya più importanti del mondo.",
    // JM Jamaica
    "Diagonal gold cross (saltire) dividing green upper/lower triangles from black left/right triangles.":
      "Croce di Sant’Andrea dorata che separa i triangoli verdi in alto e in basso da quelli neri a sinistra e a destra.",
    "Jamaica is the birthplace of reggae, and its black, green and gold flag is the only national flag with no red, white or blue.":
      "La Giamaica è la patria del reggae, e la sua bandiera nera, verde e oro è l’unica bandiera nazionale senza rosso, bianco o blu.",
    // MX Mexico
    "Vertical green-white-red with a detailed eagle-on-cactus coat of arms in the white band.":
      "Tricolore verticale verde, bianco e rosso con uno stemma dettagliato con un’aquila su un cactus nella banda bianca.",
    "Mexico City sits on a drained lake bed, and parts of it are sinking by more than 20 cm a year.":
      "Città del Messico sorge sul fondo di un lago prosciugato, e alcune sue zone sprofondano di oltre 20 cm all’anno.",
    // NI Nicaragua
    "Horizontal blue-white-blue with the Nicaraguan coat of arms containing a rainbow and triangle.":
      "Bande orizzontali blu, bianca e blu con lo stemma nazionale, che contiene un arcobaleno e un triangolo.",
    "Lake Nicaragua, the largest lake in Central America, holds Ometepe, an island made of two volcanoes, one of them still active.":
      "Il lago Nicaragua, il più grande dell’America centrale, ospita Ometepe, un’isola formata da due vulcani, uno dei quali ancora attivo.",
    // PA Panama
    "Quartered white-red (top) and blue-white (bottom) with a blue star and red star in the white quarters.":
      "Inquartata: bianco e rosso in alto, blu e bianco in basso, con una stella blu e una rossa nei quarti bianchi.",
    "The Panama Canal, opened in 1914, lets ships cross between the Atlantic and Pacific without sailing around South America.":
      "Il canale di Panama, aperto nel 1914, permette alle navi di passare tra l’Atlantico e il Pacifico senza circumnavigare il Sud America.",
    // PY Paraguay
    "Horizontal red-white-blue — the only national flag with different emblems on each side.":
      "Tricolore orizzontale rosso, bianco e blu: l’unica bandiera nazionale con emblemi diversi sui due lati.",
    "Paraguay is one of the few countries where most people speak an indigenous language: Guaraní, official alongside Spanish.":
      "Il Paraguay è uno dei pochi paesi in cui la maggior parte delle persone parla una lingua indigena: il guaraní, lingua ufficiale insieme allo spagnolo.",
    // PE Peru
    "Vertical red-white-red, no emblem on the plain national flag (coat of arms only on state flag).":
      "Bande verticali rossa, bianca e rossa, senza emblema sulla semplice bandiera nazionale (lo stemma c’è solo su quella di Stato).",
    "Peru is home to Machu Picchu and the Amazon River (measured by volume, the world's largest).":
      "In Perù si trovano Machu Picchu e il Rio delle Amazzoni (per portata, il fiume più grande del mondo).",
    // KN Saint Kitts and Nevis
    "Diagonal green-black-red with two white stars on the black stripe.":
      "Bande diagonali verde, nera e rossa con due stelle bianche sulla banda nera.",
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere.":
      "Saint Kitts e Nevis è lo Stato sovrano più piccolo dell’emisfero occidentale.",
    // LC Saint Lucia
    "Cerulean blue with a white-edged black triangle and a smaller gold triangle in front of it.":
      "Blu ceruleo con un triangolo nero bordato di bianco e un triangolo dorato più piccolo davanti.",
    "The triangles on Saint Lucia's flag represent the Pitons, the island's famous twin volcanic peaks.":
      "I triangoli sulla bandiera di Saint Lucia rappresentano i Pitons, i famosi picchi vulcanici gemelli dell’isola.",
    // VC Saint Vincent and the Grenadines
    "Vertical blue-yellow-green with three green diamonds arranged in a V shape on the yellow stripe.":
      "Bande verticali blu, gialla e verde con tre rombi verdi disposti a V sulla banda gialla.",
    "The three green diamonds on Saint Vincent's flag form a V for Vincent, giving the flag its nickname, \"the Gems\".":
      "I tre rombi verdi sulla bandiera di Saint Vincent formano una V come Vincent, e danno alla bandiera il suo soprannome, «le gemme».",
    // SR Suriname
    "Horizontal green-white-red-white-green with a yellow star in the red stripe.":
      "Bande orizzontali verde, bianca, rossa, bianca e verde con una stella gialla nella banda rossa.",
    "Suriname is the smallest independent country in South America.":
      "Il Suriname è il paese indipendente più piccolo del Sud America.",
    // TT Trinidad and Tobago
    "Red field with a black diagonal stripe bordered in white from upper left to lower right.":
      "Campo rosso con una banda diagonale nera bordata di bianco, dall’alto a sinistra al basso a destra.",
    "Trinidad is the birthplace of the steelpan, developed from oil drums in the 1930s and 1940s and now the national instrument.":
      "Trinidad è la patria dello steelpan, nato dai fusti di petrolio negli anni Trenta e Quaranta e oggi strumento nazionale.",
    // US United States
    "Thirteen red-white stripes with a blue canton bearing 50 white stars.":
      "Tredici strisce rosse e bianche con un cantone blu che porta 50 stelle bianche.",
    "Today's 50-star US flag, flown since 1960, is the 27th official version of the design.":
      "L’attuale bandiera degli Stati Uniti a 50 stelle, in uso dal 1960, è la 27ª versione ufficiale del disegno.",
    // UY Uruguay
    "Horizontal white and light blue stripes with a golden Sun of May in the white canton.":
      "Strisce orizzontali bianche e azzurre con un Sole di maggio dorato nel cantone bianco.",
    "Uruguay was the first country to give a free laptop to every child in its state primary schools, through Plan Ceibal.":
      "L’Uruguay è stato il primo paese a regalare un computer portatile a ogni bambino delle scuole primarie statali, con il Plan Ceibal.",
    // VE Venezuela
    "Horizontal yellow-blue-red with eight white stars in an arc on the blue stripe (the state flag adds a coat of arms on the left).":
      "Tricolore orizzontale giallo, blu e rosso con otto stelle bianche ad arco sulla banda blu (la bandiera di Stato aggiunge uno stemma a sinistra).",
    "Venezuela has the world's largest proven oil reserves and Angel Falls, the world's highest uninterrupted waterfall.":
      "Il Venezuela ha le più grandi riserve accertate di petrolio del mondo e il Salto Angel, la cascata a salto unico più alta del mondo.",

    // ── Oceania ─────────────────────────────────────────────────────
    // AU Australia
    "Union Jack + large 7-pointed Commonwealth Star + 5-star Southern Cross. New Zealand has only 4 stars.":
      "Union Jack + grande stella del Commonwealth a 7 punte + Croce del Sud di 5 stelle. Quella della Nuova Zelanda ha solo 4 stelle.",
    "Australia is the only country that covers a whole continental mainland, and it has more than twice as many sheep as people.":
      "L’Australia è l’unico paese che occupa un intero continente, e ha più del doppio delle pecore rispetto agli abitanti.",
    // FJ Fiji
    "Light blue with the Union Jack in the canton and the Fijian shield on the right.":
      "Azzurra con la Union Jack nel cantone e lo scudo nazionale a destra.",
    "Fiji is an archipelago of over 330 islands, of which about 110 are permanently inhabited.":
      "Le Figi sono un arcipelago di oltre 330 isole, di cui circa 110 abitate stabilmente.",
    // KI Kiribati
    "Red upper half with a yellow frigate bird over a rising sun; blue lower half with three wavy white stripes.":
      "Metà superiore rossa con una fregata gialla sopra un sole nascente; metà inferiore blu con tre strisce bianche ondulate.",
    "Kiribati is the only country in the world to lie in all four hemispheres simultaneously.":
      "Kiribati è l’unico paese al mondo che si trova contemporaneamente in tutti e quattro gli emisferi.",
    // MH Marshall Islands
    "Blue with diagonal orange-white stripes from lower left to upper right and a white sun in the upper left.":
      "Blu con strisce diagonali arancione e bianca dal basso a sinistra all’alto a destra e un sole bianco in alto a sinistra.",
    "The Marshall Islands was the site of 67 US nuclear tests between 1946 and 1958.":
      "Nelle Isole Marshall gli Stati Uniti condussero 67 test nucleari tra il 1946 e il 1958.",
    // FM Micronesia
    "Light blue with four white stars in a diamond pattern in the center.":
      "Azzurra con quattro stelle bianche disposte a rombo al centro.",
    "Micronesia is made up of over 600 islands spread across the western Pacific Ocean.":
      "La Micronesia è formata da oltre 600 isole sparse nel Pacifico occidentale.",
    // NR Nauru
    "Blue with a yellow horizontal stripe and a white 12-pointed star below it on the left.":
      "Blu con una banda orizzontale gialla e una stella bianca a 12 punte sotto, a sinistra.",
    "Nauru is the world's smallest island nation and the world's smallest republic.":
      "Nauru è lo Stato insulare più piccolo del mondo e la repubblica più piccola del mondo.",
    // NZ New Zealand
    "Union Jack + 4 red Southern Cross stars. Australia has 5 stars and a Commonwealth Star.":
      "Union Jack + 4 stelle rosse della Croce del Sud. Quella dell’Australia ha 5 stelle e una stella del Commonwealth.",
    "New Zealand was the first country to grant women the right to vote, in 1893.":
      "La Nuova Zelanda è stata il primo paese a concedere il diritto di voto alle donne, nel 1893.",
    // PW Palau
    "Light blue with a yellow circle offset slightly to the left of center.":
      "Azzurra con un cerchio giallo spostato leggermente a sinistra del centro.",
    "Palau's Jellyfish Lake is filled with millions of golden jellyfish, whose sting is too mild for swimmers to notice.":
      "Il Lago delle meduse di Palau è pieno di milioni di meduse dorate, la cui puntura è troppo leggera perché i nuotatori se ne accorgano.",
    // PG Papua New Guinea
    "Diagonal red-over-black with a yellow bird of paradise on the red and a white Southern Cross on the black.":
      "Divisa in diagonale, rosso sopra nero, con un uccello del paradiso giallo sul rosso e una Croce del Sud bianca sul nero.",
    "Papua New Guinea has the most languages of any country — over 800 distinct languages.":
      "La Papua Nuova Guinea ha più lingue di qualsiasi altro paese: oltre 800 lingue diverse.",
    // WS Samoa
    "Red with a blue rectangle in the upper left containing five white stars of the Southern Cross.":
      "Rossa con un rettangolo blu in alto a sinistra che contiene cinque stelle bianche della Croce del Sud.",
    "In 2011 Samoa moved to the west of the International Date Line, skipping December 30 entirely, so it is now one of the first countries to see each new day.":
      "Nel 2011 Samoa si è spostata a ovest della linea internazionale del cambio di data, saltando del tutto il 30 dicembre, e oggi è uno dei primi paesi a vedere ogni nuovo giorno.",
    // SB Solomon Islands
    "Diagonal blue-green split with a yellow stripe and five white stars on the blue section.":
      "Divisa in diagonale, blu e verde, con una banda gialla e cinque stelle bianche sulla parte blu.",
    "The Solomon Islands was the site of some of the fiercest naval battles of World War II.":
      "Le Isole Salomone furono teatro di alcune delle battaglie navali più accanite della Seconda guerra mondiale.",
    // TO Tonga
    "Red with a white canton containing a red Greek cross.":
      "Rossa con un cantone bianco che contiene una croce greca rossa.",
    "Tonga is the only Pacific Island nation that was never fully colonized by a European power.":
      "Tonga è l’unica nazione delle isole del Pacifico che non è mai stata colonizzata del tutto da una potenza europea.",
    // TV Tuvalu
    "Light blue with the Union Jack in the canton and nine yellow stars, one for each of its nine islands.":
      "Azzurra con la Union Jack nel cantone e nove stelle gialle, una per ciascuna delle sue nove isole.",
    "Tuvalu is the world's fourth-smallest country and one of the most threatened by rising sea levels.":
      "Tuvalu è il quarto paese più piccolo del mondo e uno dei più minacciati dall’innalzamento del livello del mare.",
    // VU Vanuatu
    "Horizontal red-over-green split by a black triangle at the hoist with a yellow boar's tusk emblem.":
      "Rosso sopra verde, in orizzontale, divisi da un triangolo nero all’asta con l’emblema giallo di una zanna di cinghiale.",
    "The curled boar's tusk on Vanuatu's flag is a symbol of prosperity, and the two namele leaves inside it stand for peace.":
      "La zanna di cinghiale ricurva sulla bandiera di Vanuatu è un simbolo di prosperità, e le due foglie di namele al suo interno rappresentano la pace.",
  },
}

export default part
