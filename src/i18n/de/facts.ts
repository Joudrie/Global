// German for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Wusstest du?, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the German is updated, never a stale fact.
// scripts/i18n.test.mjs fails until every country's fact and tip has German.
//
// Facts must stay true: numbers, dates and names as in the English; German
// country and capital names (places.ts); flag terms from glossary-de.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {

    // ── Europe ──────────────────────────────────────────────────────
    // AL Albania
    "Black double-headed eagle on red field — no other European flag has this eagle.":
      "Schwarzer Doppeladler auf rotem Grund – keine andere europäische Flagge hat diesen Adler.",
    "Albania's red flag with its black double-headed eagle was raised in Vlorë on 28 November 1912, the day the country declared independence.":
      "Albaniens rote Flagge mit dem schwarzen Doppeladler wurde am 28. November 1912 in Vlora gehisst, an dem Tag, an dem das Land seine Unabhängigkeit erklärte.",
    // AD Andorra
    "Vertical blue-yellow-red with a coat of arms in the yellow centre band.":
      "Senkrecht Blau-Gelb-Rot mit einem Wappen im gelben Mittelstreifen.",
    "Andorra is the only country in the world whose official language is Catalan.":
      "Andorra ist das einzige Land der Welt mit Katalanisch als Amtssprache.",
    // AT Austria
    "Simple horizontal red-white-red stripes — one of the oldest national flags still in use.":
      "Schlichte waagerechte Streifen in Rot-Weiß-Rot – eine der ältesten Nationalflaggen, die noch in Gebrauch sind.",
    "Legend says Austria's red-white-red flag began at the Siege of Acre in 1191, when Duke Leopold V's white tunic was soaked in blood except under his belt.":
      "Der Legende nach entstand Österreichs rot-weiß-rote Flagge 1191 bei der Belagerung von Akkon: Herzog Leopolds V. weißer Waffenrock war blutgetränkt, nur unter dem Gürtel blieb er weiß.",
    // BY Belarus
    "Red and green horizontal stripes with a decorative white-red vertical band at the hoist.":
      "Waagerechte Streifen in Rot und Grün mit einem senkrechten weiß-roten Zierband am Mast.",
    "The red-and-white ornament on Belarus's flag is a folk pattern designed in 1917 by Matrona Markevich, like those woven into ceremonial rushnyk towels.":
      "Das rot-weiße Ornament auf der Flagge von Belarus ist ein Volksmuster, das Matrona Markewitsch 1917 entwarf – ähnlich denen, die in festliche Ruschnyk-Tücher gewebt werden.",
    // BE Belgium
    "Vertical black-yellow-red stripes. Germany's similar colours are horizontal.":
      "Senkrechte Streifen in Schwarz-Gelb-Rot. Deutschlands ähnliche Farben verlaufen waagerecht.",
    "Belgium's flag officially has an unusual, almost square 13:15 shape, though it is rarely made in those proportions.":
      "Offiziell hat Belgiens Flagge ein ungewöhnliches, fast quadratisches Seitenverhältnis von 13:15, wird aber nur selten so hergestellt.",
    // BA Bosnia and Herzegovina
    "Blue field with a yellow right-angled triangle and diagonal white stars.":
      "Blau mit einem gelben rechtwinkligen Dreieck und einer schrägen Reihe weißer Sterne.",
    "Mostar's Stari Most, an Ottoman bridge completed in 1566, was destroyed in the Bosnian War in 1993 and rebuilt in 2004.":
      "Die Stari Most in Mostar, eine 1566 fertiggestellte osmanische Brücke, wurde 1993 im Bosnienkrieg zerstört und 2004 wieder aufgebaut.",
    // BG Bulgaria
    "Horizontal white-green-red. Hungary is red-white-green. Italy is vertical green-white-red.":
      "Waagerecht Weiß-Grün-Rot. Ungarn ist Rot-Weiß-Grün, Italien senkrecht Grün-Weiß-Rot.",
    "The Cyrillic alphabet was created in the First Bulgarian Empire in the 9th century and is now used by about 250 million people.":
      "Das kyrillische Alphabet entstand im 9. Jahrhundert im Ersten Bulgarischen Reich und wird heute von rund 250 Millionen Menschen genutzt.",
    // HR Croatia
    "Horizontal red-white-blue with a distinctive red-and-white checkerboard shield in the centre.":
      "Waagerecht Rot-Weiß-Blau mit dem markanten rot-weiß karierten Wappenschild in der Mitte.",
    "Croatia has 1,244 islands, islets and reefs along its Adriatic coast, but only about 50 of them are inhabited.":
      "Kroatien hat 1.244 Inseln, Inselchen und Riffe vor seiner Adriaküste, aber nur rund 50 davon sind bewohnt.",
    // CY Cyprus
    "White flag with a copper-coloured map of the island above two crossed olive branches.":
      "Weiße Flagge mit einer kupferfarbenen Karte der Insel über zwei gekreuzten Olivenzweigen.",
    "Cyprus is one of only two countries whose flag shows a map of the country. The other is Kosovo.":
      "Zypern ist eines von nur zwei Ländern, deren Flagge eine Karte des eigenen Landes zeigt. Das andere ist der Kosovo.",
    // CZ Czech Republic
    "Horizontal white-red with a blue triangle on the left (hoist) side.":
      "Waagerecht Weiß-Rot mit einem blauen Dreieck links (am Mast).",
    "The Czech Republic has the highest beer consumption per capita in the world.":
      "Tschechien hat den höchsten Bierkonsum pro Kopf weltweit.",
    // DK Denmark
    "Red with a white Nordic cross. Often called the oldest national flag in continuous use; legend says it fell from the sky in 1219.":
      "Rot mit weißem nordischem Kreuz. Gilt oft als älteste ununterbrochen genutzte Nationalflagge; der Legende nach fiel sie 1219 vom Himmel.",
    "Denmark consistently ranks as one of the happiest countries in the world.":
      "Dänemark landet regelmäßig unter den glücklichsten Ländern der Welt.",
    // EE Estonia
    "Horizontal blue-black-white — no other national flag has these three stripes.":
      "Waagerecht Blau-Schwarz-Weiß – keine andere Nationalflagge hat diese drei Streifen.",
    "Estonia was the first country to hold a nationwide election with internet voting, for local councils in 2005, and the first to use it for parliament, in 2007.":
      "Estland hielt als erstes Land eine landesweite Wahl mit Stimmabgabe im Internet ab, 2005 bei den Kommunalwahlen, und nutzte sie 2007 als erstes Land auch für die Parlamentswahl.",
    // FI Finland
    "White field with a blue Nordic cross slightly offset to the left.":
      "Weiß mit blauem nordischem Kreuz, leicht nach links versetzt.",
    "Finland has the most metal bands per capita of any country in the world.":
      "Finnland hat pro Kopf mehr Metal-Bands als jedes andere Land der Welt.",
    // FR France
    "Vertical blue-white-red. Italy is vertical green-white-red. Ireland is green-white-orange.":
      "Senkrecht Blau-Weiß-Rot. Italien ist senkrecht Grün-Weiß-Rot, Irland Grün-Weiß-Orange.",
    "France is the most visited country in the world, welcoming about 100 million foreign tourists a year.":
      "Frankreich ist das meistbesuchte Land der Welt, mit rund 100 Millionen ausländischen Touristen im Jahr.",
    // DE Germany
    "Horizontal black-red-gold. Belgium's similar colours are vertical.":
      "Waagerecht Schwarz-Rot-Gold. Belgiens ähnliche Farben verlaufen senkrecht.",
    "Germany gave the world Gutenberg's printing press and Benz's motor car, and has more UNESCO World Heritage Sites than almost any country.":
      "Deutschland schenkte der Welt Gutenbergs Druckerpresse und Benz’ Automobil und hat mehr UNESCO-Welterbestätten als fast jedes andere Land.",
    // GR Greece
    "Nine alternating blue-white horizontal stripes with a blue canton holding a white cross.":
      "Neun abwechselnd blaue und weiße waagerechte Streifen, im blauen Obereck ein weißes Kreuz.",
    "Popular tradition says the nine stripes on Greece's flag stand for the nine syllables of \"Eleftheria i Thanatos\" — \"Freedom or Death\".":
      "Der Überlieferung nach stehen die neun Streifen der griechischen Flagge für die neun Silben von „Eleftheria i Thanatos“ – „Freiheit oder Tod“.",
    // HU Hungary
    "Horizontal red-white-green (top to bottom). Italy is vertical green-white-red.":
      "Waagerecht Rot-Weiß-Grün (von oben nach unten). Italien ist senkrecht Grün-Weiß-Rot.",
    "Hungarian inventors gave the world the Rubik's Cube, the modern ballpoint pen and holography.":
      "Ungarische Erfinder schenkten der Welt den Zauberwürfel, den modernen Kugelschreiber und die Holografie.",
    // IS Iceland
    "Blue with a white-bordered red Nordic cross. Norway swaps the colours: red with a white-bordered blue cross.":
      "Blau mit rotem, weiß gesäumtem nordischem Kreuz. Norwegen tauscht die Farben: Rot mit blauem, weiß gesäumtem Kreuz.",
    "Iceland has no army and has not been at war with another country since gaining independence in 1944.":
      "Island hat keine Armee und war seit seiner Unabhängigkeit 1944 mit keinem anderen Land im Krieg.",
    // IE Ireland
    "Vertical green-white-orange. Côte d'Ivoire is the exact mirror: orange-white-green.":
      "Senkrecht Grün-Weiß-Orange. Die Elfenbeinküste ist genau spiegelverkehrt: Orange-Weiß-Grün.",
    "Halloween owes many customs, like dressing up and going door to door, to Samhain, an ancient Gaelic festival celebrated in Ireland.":
      "Viele Halloween-Bräuche wie das Verkleiden und das Klingeln von Tür zu Tür gehen auf Samhain zurück, ein uraltes gälisches Fest, das in Irland gefeiert wurde.",
    // IT Italy
    "Vertical green-white-red. Ireland is green-white-orange. France is blue-white-red. Mexico has the same colours but with a coat of arms in the centre.":
      "Senkrecht Grün-Weiß-Rot. Irland ist Grün-Weiß-Orange, Frankreich Blau-Weiß-Rot. Mexiko hat dieselben Farben, aber ein Wappen in der Mitte.",
    "Italy has more UNESCO World Heritage Sites than any other country in the world.":
      "Italien hat mehr UNESCO-Welterbestätten als jedes andere Land der Welt.",
    // XK Kosovo
    "Blue field with a golden map of Kosovo and six white stars above it.":
      "Blau mit einer goldenen Karte des Kosovo und sechs weißen Sternen darüber.",
    "Kosovo declared independence in 2008 and is recognised by over 100 UN member states.":
      "Der Kosovo erklärte 2008 seine Unabhängigkeit und wird von über 100 UN-Mitgliedstaaten anerkannt.",
    // LV Latvia
    "Horizontal dark carmine red-white-dark carmine red. One of the world's oldest flag designs, first recorded around 1279.":
      "Waagerecht in dunklem Karminrot, Weiß und dunklem Karminrot. Eines der ältesten Flaggenmotive der Welt, erstmals um 1279 erwähnt.",
    "Riga has the world's highest concentration of Art Nouveau buildings — about a third of all buildings in its city centre.":
      "Riga hat die höchste Dichte an Jugendstilbauten der Welt – rund ein Drittel aller Gebäude im Stadtzentrum.",
    // LI Liechtenstein
    "Horizontal blue-red with a small gold crown in the upper left.":
      "Waagerecht Blau-Rot mit einer kleinen goldenen Krone links oben.",
    "Liechtenstein is one of only two doubly landlocked countries, surrounded entirely by landlocked countries. The other is Uzbekistan.":
      "Liechtenstein ist einer von nur zwei doppelten Binnenstaaten: Es ist ganz von Ländern ohne Meerzugang umgeben. Der andere ist Usbekistan.",
    // LT Lithuania
    "Horizontal yellow-green-red — the only flag in Europe with these three colours in this order.":
      "Waagerecht Gelb-Grün-Rot – die einzige Flagge Europas mit diesen drei Farben in dieser Reihenfolge.",
    "Lithuania was the last country in Europe to officially adopt Christianity, in 1387.":
      "Litauen nahm 1387 als letztes Land Europas offiziell das Christentum an.",
    // LU Luxembourg
    "Nearly identical to Netherlands but the bottom stripe is lighter (sky blue vs. navy).":
      "Fast wie die Niederlande, aber der untere Streifen ist heller (Himmelblau statt Dunkelblau).",
    "Luxembourg has the highest GDP per person in the European Union and one of the highest in the world.":
      "Luxemburg hat das höchste BIP pro Kopf in der Europäischen Union und eines der höchsten der Welt.",
    // MT Malta
    "Vertical white-red with a George Cross medal in the white canton.":
      "Senkrecht Weiß-Rot mit dem Georgskreuz, einem Orden, im weißen Obereck.",
    "Malta is one of the world's smallest and most densely populated countries.":
      "Malta ist eines der kleinsten und am dichtesten besiedelten Länder der Welt.",
    // MD Moldova
    "Like Romania (blue-yellow-red) but has an eagle with a shield in the centre yellow stripe.":
      "Wie Rumänien (Blau-Gelb-Rot), aber mit einem Adler mit Schild im gelben Mittelstreifen.",
    "Moldova's Mileștii Mici cellars hold the world's largest wine collection, about 1.5 million bottles, according to Guinness World Records.":
      "In den Weinkellern von Mileștii Mici in Moldau lagert laut Guinness-Buch der Rekorde die größte Weinsammlung der Welt: rund 1,5 Millionen Flaschen.",
    // MC Monaco
    "Horizontal red-over-white in a roughly 4:5 ratio. Indonesia is wider (2:3). Poland is white-over-red.":
      "Oben Rot, unten Weiß, im Seitenverhältnis von etwa 4:5. Indonesien ist breiter (2:3). Polen ist oben Weiß, unten Rot.",
    "Monaco has no income tax, making it a magnet for the world's wealthiest people.":
      "Monaco erhebt keine Einkommensteuer und zieht deshalb die reichsten Menschen der Welt an.",
    // ME Montenegro
    "Gold-bordered red field with a golden eagle and coat of arms in the centre.":
      "Rot mit goldenem Rand, in der Mitte ein goldener Adler mit Wappen.",
    "Montenegro means \"Black Mountain\" in Venetian, a translation of its local name, Crna Gora, after the dark forests of Mount Lovćen.":
      "Montenegro bedeutet auf Venezianisch „Schwarzer Berg“ – eine Übersetzung des einheimischen Namens Crna Gora, nach den dunklen Wäldern des Lovćen.",
    // NL Netherlands
    "Horizontal red-white-blue. Luxembourg looks identical but has lighter blue. Russia's is also red-white-blue.":
      "Waagerecht Rot-Weiß-Blau. Luxemburg sieht genauso aus, hat aber ein helleres Blau. Russland hat dieselben drei Farben.",
    "The Netherlands has more bicycles than people — over 23 million bikes for about 18 million residents.":
      "In den Niederlanden gibt es mehr Fahrräder als Menschen – über 23 Millionen Räder bei rund 18 Millionen Einwohnern.",
    // MK North Macedonia
    "Red field with a golden sun with eight rays emanating from the centre.":
      "Rot mit einer goldenen Sonne, deren acht Strahlen von der Mitte ausgehen.",
    "Mother Teresa was born in Skopje, now the capital of North Macedonia, in 1910.":
      "Mutter Teresa wurde 1910 in Skopje geboren, der heutigen Hauptstadt Nordmazedoniens.",
    // NO Norway
    "Red with a white-bordered blue Nordic cross offset left. Iceland swaps the colours: blue with a white-bordered red cross.":
      "Rot mit blauem, weiß gesäumtem nordischem Kreuz, nach links versetzt. Island tauscht die Farben: Blau mit rotem, weiß gesäumtem Kreuz.",
    "Norway's sovereign wealth fund is the largest in the world, worth more than $2 trillion.":
      "Norwegens Staatsfonds ist der größte der Welt und mehr als 2 Billionen US-Dollar wert.",
    // PL Poland
    "Horizontal white-over-red. Indonesia and Monaco are red-over-white (red on top).":
      "Oben Weiß, unten Rot. Indonesien und Monaco sind umgekehrt: Rot oben.",
    "Poland has the largest population of storks in Europe — about 25% of the world's white storks.":
      "Polen hat die meisten Störche Europas – rund 25 % aller Weißstörche der Welt.",
    // PT Portugal
    "Vertical green-red with a complex coat of arms straddling the two colour sections.":
      "Senkrecht Grün-Rot mit einem aufwendigen Wappen genau auf der Grenze zwischen beiden Farben.",
    "Portugal's borders have barely changed since the Treaty of Alcañices in 1297, making them among the oldest in Europe.":
      "Portugals Grenzen haben sich seit dem Vertrag von Alcañices 1297 kaum verändert und gehören damit zu den ältesten Europas.",
    // RO Romania
    "Vertical blue-yellow-red. Chad is nearly identical, but its blue is darker.":
      "Senkrecht Blau-Gelb-Rot. Der Tschad ist fast gleich, nur sein Blau ist dunkler.",
    "Romania's Bran Castle is marketed as Dracula's Castle, though most historians agree Vlad the Impaler never lived there.":
      "Schloss Bran in Rumänien wird als Draculas Schloss vermarktet, obwohl die meisten Historiker sich einig sind, dass Vlad der Pfähler nie dort lebte.",
    // RU Russia
    "Horizontal white-blue-red. The Netherlands is also red-white-blue but in different order.":
      "Waagerecht Weiß-Blau-Rot. Die Niederlande haben dieselben Farben, aber in anderer Reihenfolge (Rot-Weiß-Blau).",
    "Russia is the largest country in the world, spanning 11 time zones.":
      "Russland ist das größte Land der Welt und erstreckt sich über 11 Zeitzonen.",
    // SM San Marino
    "Horizontal white-over-light blue with a coat of arms in the centre.":
      "Oben Weiß, unten Hellblau, mit einem Wappen in der Mitte.",
    "San Marino claims to be the world's oldest republic, founded in 301 AD.":
      "San Marino sieht sich als älteste Republik der Welt, gegründet im Jahr 301.",
    // RS Serbia
    "Horizontal red-blue-white with a small coat of arms on the left.":
      "Waagerecht Rot-Blau-Weiß mit einem kleinen Wappen links.",
    "Serbia is one of the world's top raspberry producers, alongside Russia, Mexico and Poland.":
      "Serbien gehört neben Russland, Mexiko und Polen zu den größten Himbeerproduzenten der Welt.",
    // SK Slovakia
    "Horizontal white-blue-red with a Slovak double cross shield on the left.":
      "Waagerecht Weiß-Blau-Rot, links ein Wappenschild mit dem slowakischen Doppelkreuz.",
    "Slovakia added its coat of arms to its white-blue-red flag in 1992, which helps tell it apart from Russia's.":
      "Die Slowakei setzte 1992 ihr Wappen auf ihre weiß-blau-rote Flagge – so lässt sie sich leichter von der russischen unterscheiden.",
    // SI Slovenia
    "Horizontal white-blue-red with a shield showing Mount Triglav and stars on the left.":
      "Waagerecht Weiß-Blau-Rot, links ein Wappen mit dem Berg Triglav und Sternen.",
    "Slovenia was the first former Yugoslav republic to join both NATO and the EU.":
      "Slowenien trat als erste ehemalige jugoslawische Republik sowohl der NATO als auch der EU bei.",
    // ES Spain
    "Horizontal red-yellow-red, the yellow twice as wide, with the national coat of arms set towards the hoist.":
      "Waagerecht Rot-Gelb-Rot, der gelbe Streifen doppelt so breit, mit dem Staatswappen zum Mast hin versetzt.",
    "Spain is home to La Tomatina — an annual festival where participants throw tomatoes at each other.":
      "In Spanien findet La Tomatina statt – ein Fest, bei dem sich die Teilnehmer jedes Jahr gegenseitig mit Tomaten bewerfen.",
    // SE Sweden
    "Blue with a yellow Nordic cross offset to the left.":
      "Blau mit gelbem nordischem Kreuz, nach links versetzt.",
    "Sweden has given the world IKEA, Spotify, Minecraft, and the Nobel Prize.":
      "Schweden schenkte der Welt IKEA, Spotify, Minecraft und den Nobelpreis.",
    // CH Switzerland
    "SQUARE (not rectangular) red flag with bold white plus sign that doesn't reach the edges.":
      "QUADRATISCHE (nicht rechteckige) rote Flagge mit einem kräftigen weißen Kreuz wie ein Pluszeichen, das nicht bis an den Rand reicht.",
    "Switzerland has been neutral in international armed conflicts since 1815.":
      "Die Schweiz ist seit 1815 in internationalen bewaffneten Konflikten neutral.",
    // UA Ukraine
    "Horizontal blue-over-yellow — the only European flag with exactly this simple two-colour horizontal split.":
      "Oben Blau, unten Gelb – die einzige europäische Flagge mit genau dieser schlichten waagerechten Zweiteilung.",
    "Ukraine has the largest territory of any country located entirely within Europe.":
      "Die Ukraine ist das größte Land, das vollständig in Europa liegt.",
    // GB United Kingdom
    "The Union Jack: overlapping red, white, and blue crosses of England, Scotland, and Ireland.":
      "Der Union Jack: übereinandergelegte Kreuze Englands, Schottlands und Irlands in Rot, Weiß und Blau.",
    "Britain gave the world modern football, cricket, golf and tennis, and a Briton, Tim Berners-Lee, invented the World Wide Web.":
      "Großbritannien schenkte der Welt den modernen Fußball, Cricket, Golf und Tennis, und ein Brite, Tim Berners-Lee, erfand das World Wide Web.",
    // VA Vatican City
    "Vertical yellow-white with the papal tiara and crossed keys emblem on the white half.":
      "Senkrecht Gelb-Weiß, auf der weißen Hälfte das Emblem aus Papstkrone (Tiara) und gekreuzten Schlüsseln.",
    "Vatican City is the world's smallest internationally recognised state at just 0.44 km².":
      "Die Vatikanstadt ist mit nur 0,44 km² der kleinste international anerkannte Staat der Welt.",

    // ── Africa ──────────────────────────────────────────────────────
    // DZ Algeria
    "Green-white vertical with a red crescent and star in the centre.":
      "Senkrecht Grün-Weiß mit rotem Halbmond und Stern in der Mitte.",
    "Algeria is the largest country in Africa and the Arab world by total area.":
      "Algerien ist flächenmäßig das größte Land Afrikas und der arabischen Welt.",
    // AO Angola
    "Horizontal red-over-black with a yellow machete, star, and half-gear wheel in the centre.":
      "Oben Rot, unten Schwarz, in der Mitte eine gelbe Machete, ein Stern und ein halbes Zahnrad.",
    "The machete and half cogwheel on Angola's flag stand for the country's farmers and industrial workers.":
      "Machete und halbes Zahnrad auf Angolas Flagge stehen für die Bauern und Industriearbeiter des Landes.",
    // BJ Benin
    "Vertical green stripe on the left, with horizontal yellow-red on the right.":
      "Links ein senkrechter grüner Streifen, rechts waagerecht Gelb über Rot.",
    "Benin is considered the birthplace of Vodun (Voodoo), which originated here and spread to the Americas.":
      "Benin gilt als Geburtsland des Vodun (Voodoo), der hier entstand und sich bis nach Amerika verbreitete.",
    // BW Botswana
    "Horizontal light blue-white-black-white-light blue stripes.":
      "Waagerechte Streifen in Hellblau-Weiß-Schwarz-Weiß-Hellblau.",
    "Botswana transformed from one of the poorest countries to a middle-income nation in just one generation through diamond revenues.":
      "Dank der Einnahmen aus Diamanten wurde Botswana innerhalb einer einzigen Generation von einem der ärmsten Länder zu einem Land mit mittlerem Einkommen.",
    // BF Burkina Faso
    "Horizontal red-over-green with a yellow five-pointed star in the centre.":
      "Oben Rot, unten Grün, mit einem gelben fünfzackigen Stern in der Mitte.",
    "Burkina Faso means \"Land of Incorruptible People\" in the Mossi and Dioula languages.":
      "Burkina Faso bedeutet in den Sprachen Mossi und Dioula „Land der unbestechlichen Menschen“.",
    // BI Burundi
    "Red-white-green divided diagonally by a white saltire, with three green-edged red stars on a white disc in the centre.":
      "Rot, Weiß und Grün, schräg geteilt durch ein weißes Andreaskreuz, in der Mitte eine weiße Scheibe mit drei grün gesäumten roten Sternen.",
    "Burundi's ritual dance of the royal drum has been on UNESCO's list of the Intangible Cultural Heritage of Humanity since 2014.":
      "Burundis ritueller Tanz der Königstrommel steht seit 2014 auf der UNESCO-Liste des immateriellen Kulturerbes der Menschheit.",
    // CM Cameroon
    "Vertical green-red-yellow with a single yellow star in the red centre.":
      "Senkrecht Grün-Rot-Gelb mit einem einzelnen gelben Stern im roten Mittelstreifen.",
    "Cameroon is often called \"Africa in miniature\" because it contains nearly every major climate zone found in Africa.":
      "Kamerun wird oft „Afrika im Kleinen“ genannt, weil es fast alle großen Klimazonen Afrikas hat.",
    // CV Cape Verde
    "Blue with a horizontal red stripe and a ring of ten yellow stars on the left.":
      "Blau mit einem waagerechten roten Streifen und einem Ring aus zehn gelben Sternen links.",
    "The ring of ten stars on Cape Verde's flag stands for the ten islands of the archipelago.":
      "Der Ring aus zehn Sternen auf der Flagge von Kap Verde steht für die zehn Inseln des Archipels.",
    // CF Central African Republic
    "Four horizontal stripes (blue, white, green, yellow) crossed by a vertical red stripe with a yellow star top left.":
      "Vier waagerechte Streifen (Blau, Weiß, Grün, Gelb), gekreuzt von einem senkrechten roten Streifen, links oben ein gelber Stern.",
    "The Central African Republic's flag joins France's blue and white to Africa's green and yellow with a red stripe for unity.":
      "Die Flagge der Zentralafrikanischen Republik verbindet das Blau und Weiß Frankreichs mit dem Grün und Gelb Afrikas – durch einen roten Streifen, der für Einheit steht.",
    // TD Chad
    "Vertical blue-yellow-red. Romania's blue is brighter; Chad's is a darker indigo.":
      "Senkrecht Blau-Gelb-Rot. Rumäniens Blau ist heller, das des Tschad ein dunkleres Indigo.",
    "Lake Chad, once one of Africa's largest lakes, lost about 90% of its open water between the 1960s and the 1980s.":
      "Der Tschadsee, einst einer der größten Seen Afrikas, verlor zwischen den 1960er- und den 1980er-Jahren rund 90 % seiner offenen Wasserfläche.",
    // KM Comoros
    "Four horizontal stripes of yellow, white, red and blue, with a green triangle at the hoist holding a white crescent and four stars.":
      "Vier waagerechte Streifen in Gelb, Weiß, Rot und Blau, am Mast ein grünes Dreieck mit weißem Halbmond und vier Sternen.",
    "Comoros is the world's largest producer of ylang-ylang, a flower used in perfumes.":
      "Die Komoren sind der weltgrößte Produzent von Ylang-Ylang, einer Blüte, die in Parfüms verwendet wird.",
    // CG Republic of the Congo
    "Diagonal green-yellow-red stripes from lower left to upper right.":
      "Schräge Streifen in Grün-Gelb-Rot, von links unten nach rechts oben.",
    "The Republic of the Congo has one of the highest urbanisation rates in sub-Saharan Africa.":
      "Die Republik Kongo hat einen der höchsten Verstädterungsgrade in Afrika südlich der Sahara.",
    // CD DR Congo
    "Blue with a diagonal red stripe edged in yellow and a yellow star in the upper left.":
      "Blau mit einem gelb gesäumten roten Schrägstreifen und einem gelben Stern links oben.",
    "The DR Congo contains the world's second-largest tropical rainforest, after the Amazon.":
      "In der DR Kongo liegt nach dem Amazonas-Regenwald der zweitgrößte tropische Regenwald der Welt.",
    // CI Côte d'Ivoire
    "Vertical orange-white-green. Ireland is the exact mirror: green-white-orange.":
      "Senkrecht Orange-Weiß-Grün. Irland ist genau spiegelverkehrt: Grün-Weiß-Orange.",
    "Côte d'Ivoire produces about 40% of the world's cocoa supply.":
      "Die Elfenbeinküste produziert rund 40 % des Kakaos der Welt.",
    // DJ Djibouti
    "Horizontal light blue-over-green with a white triangle on the left containing a red star.":
      "Oben Hellblau, unten Grün, links ein weißes Dreieck mit rotem Stern.",
    "Djibouti hosts more foreign military bases than almost any other country, due to its strategic location.":
      "Wegen seiner strategischen Lage beherbergt Dschibuti mehr ausländische Militärstützpunkte als fast jedes andere Land.",
    // EG Egypt
    "Horizontal red-white-black with the Eagle of Saladin in the centre white stripe.":
      "Waagerecht Rot-Weiß-Schwarz mit dem Adler Saladins im weißen Mittelstreifen.",
    "Egypt is home to the only surviving wonder of the ancient world — the Great Pyramid of Giza.":
      "In Ägypten steht das einzige erhaltene Weltwunder der Antike – die Cheops-Pyramide von Gizeh.",
    // GQ Equatorial Guinea
    "Horizontal green-white-red with a blue triangle at the hoist and a silk-cotton tree coat of arms.":
      "Waagerecht Grün-Weiß-Rot mit blauem Dreieck am Mast und einem Wappen mit Kapokbaum.",
    "Equatorial Guinea is the only Spanish-speaking country in sub-Saharan Africa.":
      "Äquatorialguinea ist das einzige spanischsprachige Land in Afrika südlich der Sahara.",
    // ER Eritrea
    "Red triangle on the left (hoist) with a yellow olive wreath; horizontal green-blue stripes behind.":
      "Rotes Dreieck links (am Mast) mit gelbem Olivenkranz, dahinter waagerechte Streifen in Grün und Blau.",
    "Eritrea gained independence from Ethiopia in 1993 after a 30-year war — one of Africa's longest.":
      "Eritrea wurde 1993 nach einem 30-jährigen Krieg von Äthiopien unabhängig – einem der längsten Kriege Afrikas.",
    // SZ Eswatini
    "Horizontal blue-yellow-red-yellow-blue with a black-and-white oxhide shield and spears in the centre.":
      "Waagerecht Blau-Gelb-Rot-Gelb-Blau, in der Mitte ein schwarz-weißer Schild aus Rinderhaut mit Speeren.",
    "Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.":
      "Eswatini (früher Swasiland) ist eine der letzten absoluten Monarchien der Welt.",
    // ET Ethiopia
    "Horizontal green-yellow-red with a blue disc and yellow star in the centre.":
      "Waagerecht Grün-Gelb-Rot mit blauer Scheibe und gelbem Stern in der Mitte.",
    "Ethiopia beat Italy at the Battle of Adwa in 1896, and its green, yellow and red were adopted by many newly independent African nations.":
      "Äthiopien besiegte Italien 1896 in der Schlacht von Adwa, und viele afrikanische Staaten übernahmen nach ihrer Unabhängigkeit sein Grün, Gelb und Rot.",
    // GA Gabon
    "Horizontal green-yellow-blue stripes, no symbol — one of the simplest African flags.":
      "Waagerecht Grün-Gelb-Blau, ohne Symbol – eine der schlichtesten Flaggen Afrikas.",
    "Gabon is over 85% forested and has set aside about 11% of its land as national parks.":
      "Gabun ist zu über 85 % bewaldet und hat rund 11 % seiner Fläche zu Nationalparks erklärt.",
    // GM Gambia
    "Horizontal red-blue-green stripes separated by thin white lines.":
      "Waagerecht Rot-Blau-Grün, getrennt durch schmale weiße Streifen.",
    "The Gambia is the smallest country in mainland Africa, a thin sliver of land surrounding the Gambia River.":
      "Gambia ist das kleinste Land auf dem afrikanischen Festland, ein schmaler Landstreifen beiderseits des Flusses Gambia.",
    // GH Ghana
    "Horizontal red-gold-green with a single black star in the centre gold stripe.":
      "Waagerecht Rot-Gold-Grün mit einem einzelnen schwarzen Stern im goldenen Mittelstreifen.",
    "Ghana was the first sub-Saharan African country to gain independence, in 1957.":
      "Ghana wurde 1957 als erstes Land Afrikas südlich der Sahara unabhängig.",
    // GN Guinea
    "Vertical red-yellow-green — the same colours as Mali but in reverse order.":
      "Senkrecht Rot-Gelb-Grün – dieselben Farben wie Mali, nur in umgekehrter Reihenfolge.",
    "Guinea holds the world's largest reserves of bauxite, the ore used to make aluminium.":
      "Guinea hat die größten Bauxitvorkommen der Welt – das Erz, aus dem Aluminium gewonnen wird.",
    // GW Guinea-Bissau
    "Vertical red stripe with a black star on the left; horizontal yellow-green on the right.":
      "Links ein senkrechter roter Streifen mit schwarzem Stern, rechts waagerecht Gelb über Grün.",
    "Guinea-Bissau's Bijagós Archipelago has about 88 islands and islets, but only 20 are inhabited all year.":
      "Der Bijagós-Archipel von Guinea-Bissau umfasst rund 88 Inseln und Inselchen, doch nur 20 sind das ganze Jahr über bewohnt.",
    // KE Kenya
    "Horizontal black-red-green with thin white borders, and a Maasai shield and spears in the centre.":
      "Waagerecht Schwarz-Rot-Grün mit schmalen weißen Säumen, in der Mitte ein Massai-Schild mit Speeren.",
    "Kenya is home to the Great Rift Valley, one of the most geologically significant places on Earth.":
      "In Kenia liegt das Great Rift Valley, der Große Grabenbruch, einer der geologisch bedeutendsten Orte der Erde.",
    // LS Lesotho
    "Horizontal blue-white-green with a black conical straw hat (mokorotlo) in the centre.":
      "Waagerecht Blau-Weiß-Grün mit einem schwarzen kegelförmigen Strohhut (Mokorotlo) in der Mitte.",
    "Lesotho is one of only three countries in the world that is completely surrounded by one other country (South Africa).":
      "Lesotho ist eines von nur drei Ländern der Welt, die vollständig von einem einzigen anderen Land umschlossen sind (Südafrika).",
    // LR Liberia
    "Similar to the US flag: 11 red-white stripes and a blue canton, but with only ONE white star.":
      "Ähnlich wie die US-Flagge: 11 rot-weiße Streifen und ein blaues Obereck, aber nur EIN weißer Stern.",
    "Liberia was founded in 1822 as a home for freed African Americans and in 1847 became Africa's first independent republic.":
      "Liberia wurde 1822 als Heimat für befreite Afroamerikaner gegründet und 1847 die erste unabhängige Republik Afrikas.",
    // LY Libya
    "Horizontal red-black-green with a white crescent and star in the centre.":
      "Waagerecht Rot-Schwarz-Grün mit weißem Halbmond und Stern in der Mitte.",
    "Libya has the largest proven oil reserves in Africa.":
      "Libyen hat die größten nachgewiesenen Ölreserven Afrikas.",
    // MG Madagascar
    "Vertical white stripe on the left, with horizontal red-over-green on the right.":
      "Links ein senkrechter weißer Streifen, rechts waagerecht Rot über Grün.",
    "Madagascar is the world's fourth-largest island and home to species found nowhere else on Earth.":
      "Madagaskar ist die viertgrößte Insel der Welt und Heimat von Arten, die es sonst nirgends auf der Erde gibt.",
    // MW Malawi
    "Horizontal black-red-green with a rising red sun in the centre of the black stripe.":
      "Waagerecht Schwarz-Rot-Grün mit einer aufgehenden roten Sonne mitten im schwarzen Streifen.",
    "Malawi is nicknamed \"the Warm Heart of Africa\" for the friendliness of its people.":
      "Malawi trägt wegen der Freundlichkeit seiner Menschen den Beinamen „das warme Herz Afrikas“.",
    // ML Mali
    "Vertical green-yellow-red with no symbol. Senegal has a green star; Guinea reverses the order.":
      "Senkrecht Grün-Gelb-Rot ohne Symbol. Senegal hat einen grünen Stern, Guinea die umgekehrte Reihenfolge.",
    "Timbuktu, a city in Mali, was once one of the wealthiest cities in the world and a major Islamic scholarship centre.":
      "Timbuktu in Mali war einst eine der reichsten Städte der Welt und ein bedeutendes Zentrum islamischer Gelehrsamkeit.",
    // MR Mauritania
    "Green with a yellow crescent and star, and horizontal red stripes top and bottom.":
      "Grün mit gelbem Halbmond und Stern, oben und unten je ein waagerechter roter Streifen.",
    "Mauritania was the last country in the world to officially abolish slavery, in 1981 (criminalised in 2007).":
      "Mauretanien schaffte 1981 als letztes Land der Welt offiziell die Sklaverei ab (unter Strafe gestellt wurde sie 2007).",
    // MU Mauritius
    "Horizontal red-blue-yellow-green stripes — four equal bands.":
      "Waagerecht Rot-Blau-Gelb-Grün – vier gleich breite Streifen.",
    "Mauritius is famous as the home of the now-extinct dodo bird.":
      "Mauritius ist berühmt als Heimat des ausgestorbenen Dodos.",
    // MA Morocco
    "Red with a green five-pointed star (the Seal of Solomon) in the centre.":
      "Rot mit einem grünen fünfzackigen Stern (dem Siegel Salomos) in der Mitte.",
    "Morocco's University of al-Qarawiyyin, founded in Fez in 859, is listed by UNESCO and Guinness as the world's oldest continually operating university.":
      "Die 859 in Fès gegründete Universität al-Qarawiyyin in Marokko gilt laut UNESCO und Guinness-Buch der Rekorde als älteste ununterbrochen betriebene Universität der Welt.",
    // MZ Mozambique
    "Horizontal green-black-yellow edged in white, with a red triangle at the hoist bearing a star, a Kalashnikov rifle, a hoe and a book.":
      "Waagerecht Grün-Schwarz-Gelb mit weißen Säumen, am Mast ein rotes Dreieck mit Stern, Kalaschnikow, Hacke und Buch.",
    "Mozambique has the only national flag with a modern assault rifle on it (an AK-47).":
      "Mosambiks Flagge ist die einzige Nationalflagge mit einem modernen Sturmgewehr darauf (einer AK-47).",
    // NA Namibia
    "Diagonal red-white stripe from lower left to upper right; blue in upper left, green in lower right, with a yellow sun.":
      "Roter, weiß gesäumter Schrägstreifen von links unten nach rechts oben; links oben Blau, rechts unten Grün, dazu eine gelbe Sonne.",
    "Namibia is one of the most sparsely populated countries in the world, with fewer than four people per square kilometre.":
      "Namibia ist eines der am dünnsten besiedelten Länder der Welt, mit weniger als vier Menschen pro Quadratkilometer.",
    // NE Niger
    "Horizontal orange-white-green with an orange circle in the centre white stripe.":
      "Waagerecht Orange-Weiß-Grün mit einem orangefarbenen Kreis im weißen Mittelstreifen.",
    "Niger is the largest country in West Africa and one of the hottest countries on Earth.":
      "Niger ist das größte Land Westafrikas und eines der heißesten der Erde.",
    // NG Nigeria
    "Two vertical green stripes flanking a white centre — no symbol, no other colours.":
      "Zwei senkrechte grüne Streifen links und rechts von einem weißen Mittelstreifen – kein Symbol, keine weiteren Farben.",
    "Nigeria is Africa's most populous country and home to more than 500 distinct languages.":
      "Nigeria ist das bevölkerungsreichste Land Afrikas, und dort werden mehr als 500 verschiedene Sprachen gesprochen.",
    // RW Rwanda
    "Horizontal light blue-yellow-green with a sun in the upper right corner.":
      "Waagerecht Hellblau-Gelb-Grün mit einer Sonne in der rechten oberen Ecke.",
    "Rwanda has one of the highest percentages of women in parliament in the world, over 60%.":
      "Ruanda hat einen der höchsten Frauenanteile im Parlament weltweit: über 60 %.",
    // ST São Tomé and Príncipe
    "Horizontal green-yellow-green with a red triangle at the hoist and two black stars in the yellow stripe.":
      "Waagerecht Grün-Gelb-Grün mit rotem Dreieck am Mast und zwei schwarzen Sternen im gelben Streifen.",
    "São Tomé and Príncipe is Africa's second-smallest country, and by 1905 it was the world's largest producer of cocoa.":
      "São Tomé und Príncipe ist das zweitkleinste Land Afrikas und war 1905 bereits der größte Kakaoproduzent der Welt.",
    // SN Senegal
    "Vertical green-yellow-red with a green star in the yellow centre band.":
      "Senkrecht Grün-Gelb-Rot mit einem grünen Stern im gelben Mittelstreifen.",
    "Dakar, Senegal's capital, was the finish line of the famous Paris-Dakar Rally for nearly 30 years.":
      "Senegals Hauptstadt Dakar war fast 30 Jahre lang das Ziel der berühmten Rallye Paris–Dakar.",
    // SC Seychelles
    "Five oblique bands of blue, yellow, red, white and green fanning out from the lower-hoist corner.":
      "Fünf schräge Streifen in Blau, Gelb, Rot, Weiß und Grün, die sich von der unteren Ecke am Mast aus auffächern.",
    "Seychelles is Africa's smallest country — an Indian Ocean archipelago of 115 islands, home to the giant Aldabra tortoise and the coco de mer, which bears the world's largest seed.":
      "Die Seychellen sind das kleinste Land Afrikas – ein Archipel aus 115 Inseln im Indischen Ozean, Heimat der Aldabra-Riesenschildkröte und der Seychellenpalme (Coco de Mer), die den größten Samen der Welt trägt.",
    // SL Sierra Leone
    "Horizontal green-white-blue stripes — simple, no symbol.":
      "Waagerecht Grün-Weiß-Blau – schlicht, ohne Symbol.",
    "Freetown, Sierra Leone's capital, has the largest natural harbour in Africa.":
      "Freetown, die Hauptstadt von Sierra Leone, hat den größten Naturhafen Afrikas.",
    // SO Somalia
    "Light blue field with a white five-pointed star in the centre.":
      "Hellblau mit einem weißen fünfzackigen Stern in der Mitte.",
    "The Somali coastline is the longest on the African mainland at about 3,333 km.":
      "Die Küste Somalias ist mit rund 3.333 km die längste auf dem afrikanischen Festland.",
    // ZA South Africa
    "Unique Y-shaped green chevron splitting red-blue horizontals from a black-yellow-white wedge at the hoist.":
      "Ein einzigartiges grünes, liegendes Y trennt Rot und Blau von einem Keil in Schwarz, Gelb und Weiß am Mast.",
    "South Africa has three capital cities: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).":
      "Südafrika hat drei Hauptstädte: Pretoria (Regierung), Kapstadt (Parlament) und Bloemfontein (Justiz).",
    // SS South Sudan
    "Horizontal black-red-green with white borders and a blue triangle at the hoist containing a yellow star.":
      "Waagerecht Schwarz-Rot-Grün mit weißen Säumen, am Mast ein blaues Dreieck mit gelbem Stern.",
    "South Sudan is the world's newest internationally recognised country, having gained independence in 2011.":
      "Der Südsudan ist der jüngste international anerkannte Staat der Welt; er wurde 2011 unabhängig.",
    // SD Sudan
    "Horizontal red-white-black with a green triangle at the hoist.":
      "Waagerecht Rot-Weiß-Schwarz mit grünem Dreieck am Mast.",
    "Sudan has more ancient pyramids than Egypt — over 200 pyramids built by the Kushite kingdoms.":
      "Im Sudan stehen mehr antike Pyramiden als in Ägypten – über 200, erbaut von den Königreichen von Kusch.",
    // TZ Tanzania
    "Diagonal black stripe with yellow borders going from lower left to upper right; green top left, blue bottom right.":
      "Schwarzer, gelb gesäumter Schrägstreifen von links unten nach rechts oben; links oben Grün, rechts unten Blau.",
    "Tanzania is home to Mount Kilimanjaro, the highest peak in Africa at 5,895 metres.":
      "In Tansania steht der Kilimandscharo, mit 5.895 Metern der höchste Berg Afrikas.",
    // TG Togo
    "Five horizontal stripes (green-yellow alternating) with a red canton and white star.":
      "Fünf waagerechte Streifen (abwechselnd Grün und Gelb) mit rotem Obereck und weißem Stern.",
    "Togo is a narrow strip of a country, less than 115 km wide between Ghana and Benin.":
      "Togo ist ein schmaler Landstreifen zwischen Ghana und Benin, keine 115 km breit.",
    // TN Tunisia
    "Red with a white circle containing a red crescent and star.":
      "Rot mit einem weißen Kreis, darin ein roter Halbmond und Stern.",
    "Luke Skywalker's home planet Tatooine is named after Tataouine in Tunisia, and his family's home was filmed in Matmata.":
      "Luke Skywalkers Heimatplanet Tatooine ist nach Tataouine in Tunesien benannt, und das Haus seiner Familie wurde in Matmata gedreht.",
    // UG Uganda
    "Six horizontal stripes (black-yellow-red repeating) with a white circle containing a grey crowned crane.":
      "Sechs waagerechte Streifen (zweimal Schwarz-Gelb-Rot) mit einem weißen Kreis, darin ein grauer Kronenkranich.",
    "Uganda's Bwindi Impenetrable Forest is home to almost half of the world's mountain gorillas.":
      "Im Bwindi Impenetrable Forest, dem „undurchdringlichen Wald“ Ugandas, lebt fast die Hälfte aller Berggorillas der Welt.",
    // ZM Zambia
    "Green field with a vertical stripe of red-black-orange on the right and an orange eagle in the top right.":
      "Grün, rechts ein Block senkrechter Streifen in Rot-Schwarz-Orange und rechts oben ein orangefarbener Adler.",
    "Zambia and Zimbabwe share Victoria Falls — one of the world's largest waterfalls.":
      "Sambia und Simbabwe teilen sich die Victoriafälle – einen der größten Wasserfälle der Welt.",
    // ZW Zimbabwe
    "Seven horizontal stripes (green-yellow-red-black-red-yellow-green) with a white triangle at the hoist bearing a bird and red star.":
      "Sieben waagerechte Streifen (Grün-Gelb-Rot-Schwarz-Rot-Gelb-Grün), am Mast ein weißes Dreieck mit einem Vogel und einem roten Stern.",
    "Zimbabwe has one of the highest literacy rates in Africa at over 90%.":
      "Simbabwe hat mit über 90 % eine der höchsten Alphabetisierungsraten Afrikas.",

    // ── Asia ────────────────────────────────────────────────────────
    // AF Afghanistan
    "Black-red-green vertical stripes with the Shahada and mosque emblem in the centre.":
      "Senkrechte Streifen in Schwarz-Rot-Grün mit dem Emblem aus Schahada und Moschee in der Mitte.",
    "Afghanistan has been a crossroads of civilisations for millennia, and caves at Bamiyan hold the oldest known oil paintings, from the 7th century.":
      "Afghanistan ist seit Jahrtausenden ein Kreuzungspunkt der Kulturen, und in den Höhlen von Bamiyan befinden sich die ältesten bekannten Ölgemälde, aus dem 7. Jahrhundert.",
    // AM Armenia
    "Horizontal red-blue-orange stripes.":
      "Waagerechte Streifen in Rot-Blau-Orange.",
    "Armenia was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD.":
      "Armenien führte als erstes Land der Welt das Christentum als Staatsreligion ein, der Überlieferung nach im Jahr 301.",
    // AZ Azerbaijan
    "Horizontal blue-red-green with a white crescent and eight-pointed star in the red stripe.":
      "Waagerecht Blau-Rot-Grün mit weißem Halbmond und achtzackigem Stern im roten Streifen.",
    "Azerbaijan was the world's first predominantly Muslim nation to operate as a democratic republic, in 1918.":
      "Aserbaidschan war 1918 das erste mehrheitlich muslimische Land der Welt, das als demokratische Republik regiert wurde.",
    // BD Bangladesh
    "Green field with a red disc offset slightly to the left. Japan is white with red disc.":
      "Grün mit einer roten Scheibe, leicht nach links versetzt. Japan ist weiß mit roter Scheibe.",
    "Bangladesh is home to the Sundarbans, the world's largest mangrove forest, shared with India.":
      "In Bangladesch liegen die Sundarbans, der größte Mangrovenwald der Welt, den sich das Land mit Indien teilt.",
    // BT Bhutan
    "Diagonally split yellow and orange with a white dragon (Druk) in the centre.":
      "Schräg geteilt in Gelb und Orange, in der Mitte ein weißer Drache (Druk).",
    "Bhutan measures its progress by Gross National Happiness, which its king declared in the 1970s to be \"more important than Gross National Product\".":
      "Bhutan misst seinen Fortschritt am Bruttonationalglück, das sein König in den 1970er-Jahren für „wichtiger als das Bruttosozialprodukt“ erklärte.",
    // BN Brunei
    "Yellow with black and white diagonal stripes and the Brunei coat of arms in the centre.":
      "Gelb mit einem schwarzen und einem weißen Schrägstreifen und dem Wappen Bruneis in der Mitte.",
    "Brunei's sultan is one of the wealthiest individuals in the world, with a 1,788-room palace.":
      "Bruneis Sultan gehört zu den reichsten Menschen der Welt und hat einen Palast mit 1.788 Zimmern.",
    // KH Cambodia
    "Horizontal blue-red-blue with an image of Angkor Wat in the centre.":
      "Waagerecht Blau-Rot-Blau mit einer Abbildung von Angkor Wat in der Mitte.",
    "Cambodia is home to Angkor Wat, the world's largest religious monument.":
      "In Kambodscha steht Angkor Wat, das größte religiöse Bauwerk der Welt.",
    // CN China
    "Red with one large yellow star and four smaller yellow stars in the upper left.":
      "Rot mit einem großen und vier kleineren gelben Sternen links oben.",
    "China is one of the world's oldest continuous civilisations, with written records going back more than 3,000 years.":
      "China ist eine der ältesten ununterbrochen bestehenden Zivilisationen der Welt, mit schriftlichen Zeugnissen aus mehr als 3.000 Jahren.",
    // GE Georgia
    "White with a large red cross and four smaller red crosses in each quadrant (Five Cross Flag).":
      "Weiß mit einem großen roten Kreuz und je einem kleineren roten Kreuz in den vier Feldern (Fünf-Kreuz-Flagge).",
    "Georgia's winemaking tradition dates back 8,000 years — it is considered the birthplace of wine.":
      "Georgiens Weinbautradition reicht 8.000 Jahre zurück – das Land gilt als Wiege des Weins.",
    // IN India
    "Horizontal saffron-white-green with a blue 24-spoke Ashoka Chakra in the white stripe.":
      "Waagerecht Safran-Weiß-Grün mit einem blauen Ashoka-Chakra mit 24 Speichen im weißen Streifen.",
    "Indian mathematicians gave the world zero as a number and the decimal place-value system, and chess grew from India's chaturanga.":
      "Indische Mathematiker schenkten der Welt die Null als Zahl und das dezimale Stellenwertsystem, und das Schach entstand aus dem indischen Chaturanga.",
    // ID Indonesia
    "Horizontal red-over-white. Monaco is red-over-white but narrower. Poland is the reverse: white-over-red.":
      "Oben Rot, unten Weiß. Monaco hat dieselben Farben, ist aber weniger breit. Polen ist umgekehrt: oben Weiß, unten Rot.",
    "Indonesia is the world's largest archipelago, comprising over 17,000 islands.":
      "Indonesien ist der größte Inselstaat der Welt und umfasst über 17.000 Inseln.",
    // JP Japan
    "White with a red disc (Hinomaru) in the exact centre. Bangladesh is green with its red disc set slightly left of centre.":
      "Weiß mit einer roten Scheibe (Hinomaru) genau in der Mitte. Bangladesch ist grün, seine rote Scheibe sitzt leicht links von der Mitte.",
    "Japan's Kongō Gumi, a temple builder founded in 578 AD, is often called the world's oldest company.":
      "Das japanische Tempelbauunternehmen Kongō Gumi, gegründet im Jahr 578, gilt oft als ältestes Unternehmen der Welt.",
    // KZ Kazakhstan
    "Light blue with a yellow sun and soaring eagle in the centre, and a decorative yellow ornament running down the hoist.":
      "Hellblau mit gelber Sonne und schwebendem Adler in der Mitte und einem gelben Ziermuster am Mast entlang.",
    "Kazakhstan is the world's largest landlocked country and the ninth-largest country overall.":
      "Kasachstan ist der größte Binnenstaat der Welt und insgesamt das neuntgrößte Land.",
    // KG Kyrgyzstan
    "Red with a yellow sun containing a stylised yurt top-opening design.":
      "Rot mit einer gelben Sonne, darin stilisiert die Dachöffnung einer Jurte.",
    "Kyrgyzstan is home to one of the world's largest walnut forests.":
      "In Kirgisistan wächst einer der größten Walnusswälder der Welt.",
    // LA Laos
    "Horizontal red-blue-red with a white circle in the blue centre stripe.":
      "Waagerecht Rot-Blau-Rot mit einem weißen Kreis im blauen Mittelstreifen.",
    "Laos is the most heavily bombed country per person in history: the US dropped over 2 million tons of bombs on it from 1964 to 1973.":
      "Laos ist pro Kopf das am stärksten bombardierte Land der Geschichte: Die USA warfen von 1964 bis 1973 über 2 Millionen Tonnen Bomben darauf ab.",
    // MY Malaysia
    "Fourteen alternating red-white stripes with a blue canton containing a crescent and 14-pointed star.":
      "Vierzehn abwechselnd rote und weiße Streifen, im blauen Obereck ein Halbmond und ein 14-zackiger Stern.",
    "The 14 stripes and 14-pointed star on Malaysia's flag stand for its 13 states and the federal territories.":
      "Die 14 Streifen und der 14-zackige Stern auf Malaysias Flagge stehen für die 13 Bundesstaaten und die Bundesterritorien.",
    // MV Maldives
    "Red border, green centre rectangle, white crescent.":
      "Roter Rand, grünes Rechteck in der Mitte, weißer Halbmond.",
    "The Maldives is the world's lowest-lying country, about 1.5 metres above sea level on average, and one of the most at risk from rising seas.":
      "Die Malediven sind das am tiefsten gelegene Land der Welt, im Schnitt nur rund 1,5 Meter über dem Meeresspiegel, und vom Anstieg der Meere besonders bedroht.",
    // MN Mongolia
    "Vertical red-blue-red with a golden Soyombo symbol on the left red stripe.":
      "Senkrecht Rot-Blau-Rot mit dem goldenen Sojombo-Symbol im linken roten Streifen.",
    "Mongolia has the lowest population density of any country in the world.":
      "Die Mongolei hat die geringste Bevölkerungsdichte aller Länder der Welt.",
    // MM Myanmar
    "Horizontal yellow-green-red with a large white five-pointed star in the centre.":
      "Waagerecht Gelb-Grün-Rot mit einem großen weißen fünfzackigen Stern in der Mitte.",
    "Myanmar produces more than 70% of the world's high-quality jadeite jade.":
      "Myanmar liefert mehr als 70 % der hochwertigen Jadeit-Jade der Welt.",
    // NP Nepal
    "The world's only non-rectangular national flag — two stacked red triangles with blue borders.":
      "Die einzige nicht rechteckige Nationalflagge der Welt – zwei übereinanderstehende rote Dreiecke mit blauem Rand.",
    "Nepal is home to eight of the world's ten tallest mountains, including Mount Everest.":
      "In Nepal stehen acht der zehn höchsten Berge der Welt, darunter der Mount Everest.",
    // KP North Korea
    "Horizontal blue-red-blue with white borders, and a white circle with a red star on the red stripe.":
      "Waagerecht Blau-Rot-Blau mit weißen Säumen, auf dem roten Streifen ein weißer Kreis mit rotem Stern.",
    "North Korea and South Korea are still technically at war — only an armistice, not a peace treaty, was signed in 1953.":
      "Nord- und Südkorea befinden sich formal noch im Krieg – 1953 wurde nur ein Waffenstillstand unterzeichnet, kein Friedensvertrag.",
    // PK Pakistan
    "Dark green with a white vertical stripe at the hoist and a white crescent and star.":
      "Dunkelgrün mit einem weißen senkrechten Streifen am Mast und weißem Halbmond mit Stern.",
    "Pakistan is home to five of the world's fourteen 8,000-metre peaks.":
      "In Pakistan stehen fünf der vierzehn Achttausender der Welt.",
    // PH Philippines
    "Horizontal blue-over-red with a white equilateral triangle at the hoist containing a sun and three stars.":
      "Oben Blau, unten Rot, am Mast ein weißes gleichseitiges Dreieck mit Sonne und drei Sternen.",
    "The Philippine flag is flown upside down, with red on top, to show that the country is at war.":
      "Die Flagge der Philippinen wird umgedreht gehisst, mit Rot oben, um zu zeigen, dass das Land im Krieg ist.",
    // SG Singapore
    "Horizontal red-over-white with a white crescent and five white stars on the red half.":
      "Oben Rot, unten Weiß, auf der roten Hälfte ein weißer Halbmond und fünf weiße Sterne.",
    "The five stars on Singapore's flag stand for democracy, peace, progress, justice and equality.":
      "Die fünf Sterne auf Singapurs Flagge stehen für Demokratie, Frieden, Fortschritt, Gerechtigkeit und Gleichheit.",
    // LK Sri Lanka
    "Dark red with a golden lion holding a sword, surrounded by four bo leaves; green and orange vertical stripes on the left.":
      "Dunkelrot mit einem goldenen Löwen, der ein Schwert hält, umgeben von vier Bodhi-Blättern; links senkrechte Streifen in Grün und Orange.",
    "In 1960 Sri Lanka elected the world's first female prime minister, Sirimavo Bandaranaike.":
      "1960 wählte Sri Lanka mit Sirimavo Bandaranaike die erste Premierministerin der Welt.",
    // KR South Korea
    "White with a red-blue yin-yang (Taeguk) circle and four black trigrams in the corners.":
      "Weiß mit einem rot-blauen Yin-Yang-Kreis (Taeguk) und vier schwarzen Trigrammen in den Ecken.",
    "South Korea's flag, the Taegukgi, surrounds its red-and-blue yin-yang with four trigrams for heaven, earth, water and fire.":
      "Südkoreas Flagge, die Taegukgi, umgibt ihr rot-blaues Yin-Yang mit vier Trigrammen für Himmel, Erde, Wasser und Feuer.",
    // TW Taiwan
    "Red field with a blue canton bearing a white sun of twelve rays — the \"Blue Sky, White Sun\".":
      "Rot mit blauem Obereck, darin eine weiße Sonne mit zwölf Strahlen – „Blauer Himmel, weiße Sonne“.",
    "Taiwan, officially the Republic of China, produces the majority of the world's most advanced semiconductors; Taipei 101 was the world's tallest building from 2004 to 2010.":
      "Taiwan, offiziell die Republik China, stellt den Großteil der modernsten Halbleiter der Welt her; Taipei 101 war von 2004 bis 2010 das höchste Gebäude der Welt.",
    // TJ Tajikistan
    "Horizontal red-white-green with a gold crown and seven stars in the centre white stripe.":
      "Waagerecht Rot-Weiß-Grün mit goldener Krone und sieben Sternen im weißen Mittelstreifen.",
    "Mountains cover more than 90% of Tajikistan, and its Pamirs are known as the \"Roof of the World\".":
      "Mehr als 90 % Tadschikistans sind von Bergen bedeckt, und sein Pamir gilt als „Dach der Welt“.",
    // TH Thailand
    "Horizontal red-white-blue-white-red — the blue centre stripe is twice the width of the others.":
      "Waagerecht Rot-Weiß-Blau-Weiß-Rot – der blaue Mittelstreifen ist doppelt so breit wie die anderen.",
    "Thailand is one of the world's biggest rice exporters and the only South-East Asian country never colonised by a European power.":
      "Thailand ist einer der größten Reisexporteure der Welt und das einzige Land Südostasiens, das nie von einer europäischen Macht kolonisiert wurde.",
    // TL Timor-Leste
    "Black triangle at hoist with a white star, red field, yellow triangle behind the black.":
      "Schwarzes Dreieck am Mast mit weißem Stern, dahinter ein gelbes Dreieck, der Rest rot.",
    "Timor-Leste is one of the world's newest countries, gaining independence in 2002.":
      "Osttimor ist einer der jüngsten Staaten der Welt; es wurde 2002 unabhängig.",
    // TM Turkmenistan
    "Dark green with a vertical red stripe near the hoist bearing intricate carpet gul patterns.":
      "Dunkelgrün mit einem senkrechten roten Streifen nahe am Mast, darauf kunstvolle Teppichmuster (Guls).",
    "Turkmenistan has one of the world's largest natural gas reserves and a burning crater called \"The Door to Hell.\"":
      "Turkmenistan hat eines der größten Erdgasvorkommen der Welt und einen brennenden Krater, der „Tor zur Hölle“ genannt wird.",
    // UZ Uzbekistan
    "Horizontal blue-white-green with thin red borders and a crescent with twelve stars on the blue stripe.":
      "Waagerecht Blau-Weiß-Grün mit schmalen roten Säumen, auf dem blauen Streifen ein Halbmond mit zwölf Sternen.",
    "Uzbekistan's Muruntau, in the Kyzylkum Desert, is one of the largest open-pit gold mines in the world.":
      "Muruntau in der Wüste Kysylkum in Usbekistan ist eine der größten Goldminen im Tagebau weltweit.",
    // VN Vietnam
    "Solid red with ONE large five-pointed yellow star in the centre. China has FIVE stars in the upper left.":
      "Ganz rot mit EINEM großen gelben fünfzackigen Stern in der Mitte. China hat FÜNF Sterne links oben.",
    "Vietnam is one of the world's largest exporters of coffee, second only to Brazil.":
      "Vietnam ist nach Brasilien der zweitgrößte Kaffeeexporteur der Welt.",

    // ── Middle East ─────────────────────────────────────────────────
    // BH Bahrain
    "Red with a white band at the hoist ending in five white points. Qatar is similar but maroon, longer and with nine points.":
      "Rot mit einem weißen Streifen am Mast, der in fünf weißen Zacken endet. Katar ist ähnlich, aber weinrot, länger und hat neun Zacken.",
    "Bahrain struck oil in 1932, the first discovery on the Arab side of the Persian Gulf.":
      "Bahrain stieß 1932 auf Öl – der erste Fund auf der arabischen Seite des Persischen Golfs.",
    // IR Iran
    "Horizontal green-white-red with the Allah emblem and \"Allahu Akbar\" inscribed on the borders.":
      "Waagerecht Grün-Weiß-Rot mit dem Allah-Emblem und dem Schriftzug „Allahu Akbar“ an den Streifenrändern.",
    "The words \"Allahu Akbar\" are written 22 times along the edges of Iran's flag, 11 times each on the green and red bands.":
      "Die Worte „Allahu Akbar“ stehen 22-mal an den Rändern der iranischen Flagge, je 11-mal auf dem grünen und dem roten Streifen.",
    // IQ Iraq
    "Horizontal red-white-black with the Takbir written in Arabic in the white stripe.":
      "Waagerecht Rot-Weiß-Schwarz mit dem Takbir in arabischer Schrift im weißen Streifen.",
    "Iraq (Mesopotamia) is called the cradle of civilisation: some of the earliest known writing, law codes and wheels come from there.":
      "Der Irak (Mesopotamien) gilt als Wiege der Zivilisation: Einige der frühesten bekannten Schriften, Gesetzessammlungen und Räder stammen von dort.",
    // IL Israel
    "White with two horizontal blue stripes and a blue Star of David in the centre.":
      "Weiß mit zwei waagerechten blauen Streifen und einem blauen Davidstern in der Mitte.",
    "The blue stripes on Israel's flag are modelled on the tallit, the Jewish prayer shawl.":
      "Die blauen Streifen auf Israels Flagge sind dem Tallit nachempfunden, dem jüdischen Gebetsschal.",
    // JO Jordan
    "Horizontal black-white-green with a red triangle at the hoist containing a white seven-pointed star.":
      "Waagerecht Schwarz-Weiß-Grün, am Mast ein rotes Dreieck mit einem weißen siebenzackigen Stern.",
    "Jordan is home to Petra, the ancient rose-red city carved into rock, one of the New Seven Wonders.":
      "In Jordanien liegt Petra, die antike rosarote Felsenstadt, eines der neuen sieben Weltwunder.",
    // KW Kuwait
    "Horizontal green-white-red with a black trapezoid at the hoist.":
      "Waagerecht Grün-Weiß-Rot mit einem schwarzen Trapez am Mast.",
    "Kuwait adopted a constitution in 1962 and elected a parliament in 1963, the first Arab Gulf monarchy to do so.":
      "Kuwait gab sich 1962 eine Verfassung und wählte 1963 ein Parlament – als erste arabische Monarchie am Golf.",
    // LB Lebanon
    "Horizontal red-white-red with a green cedar tree in the white centre.":
      "Waagerecht Rot-Weiß-Rot mit einer grünen Zeder im weißen Mittelstreifen.",
    "Lebanon's flag is one of the few national flags with a tree on it: the Lebanese cedar, which grows in the country's mountains.":
      "Die Flagge des Libanon ist eine der wenigen Nationalflaggen mit einem Baum: der Libanon-Zeder, die in den Bergen des Landes wächst.",
    // OM Oman
    "Horizontal white-red-green with a vertical red stripe at the hoist bearing the Omani coat of arms.":
      "Waagerecht Weiß-Rot-Grün mit einem senkrechten roten Streifen am Mast, darauf das Wappen Omans.",
    "Oman has been continuously ruled by the same family, the Al Said dynasty, since 1744.":
      "Der Oman wird seit 1744 ununterbrochen von derselben Familie regiert, der Al-Said-Dynastie.",
    // PS Palestine
    "Horizontal black-white-green with a red triangle at the hoist — similar to Jordan but no star.":
      "Waagerecht Schwarz-Weiß-Grün mit rotem Dreieck am Mast – wie Jordanien, aber ohne Stern.",
    "Palestine is recognised as a state by more than 150 of the 193 UN member states.":
      "Palästina wird von mehr als 150 der 193 UN-Mitgliedstaaten als Staat anerkannt.",
    // QA Qatar
    "Maroon (not red) with a serrated white stripe on the left. Bahrain is red, not maroon.":
      "Weinrot (nicht rot) mit einem gezackten weißen Streifen links. Bahrain ist rot, nicht weinrot.",
    "Qatar's flag is the only national flag more than twice as long as it is tall, at a ratio of 11:28.":
      "Katars Flagge ist die einzige Nationalflagge, die mehr als doppelt so lang wie hoch ist – im Seitenverhältnis 11:28.",
    // SA Saudi Arabia
    "Dark green with white Arabic script (the Shahada) and a white sword below it.":
      "Dunkelgrün mit weißer arabischer Schrift (der Schahada) und einem weißen Schwert darunter.",
    "Saudi Arabia is the world's largest country with no permanent river.":
      "Saudi-Arabien ist das größte Land der Welt ohne einen dauerhaft fließenden Fluss.",
    // SY Syria
    "Horizontal green-white-black with three red stars in the white stripe.":
      "Waagerecht Grün-Weiß-Schwarz mit drei roten Sternen im weißen Streifen.",
    "Syria is home to Damascus, one of the oldest continuously inhabited cities in the world.":
      "In Syrien liegt Damaskus, eine der ältesten durchgehend bewohnten Städte der Welt.",
    // TR Turkey
    "Red with a white crescent and five-pointed star. Tunisia is similar but has a white disc behind the crescent.":
      "Rot mit weißem Halbmond und fünfzackigem Stern. Tunesien ist ähnlich, hat aber eine weiße Scheibe hinter dem Halbmond.",
    "Istanbul straddles the Bosphorus, with about two-thirds of its people in Europe and the rest in Asia.":
      "Istanbul liegt auf beiden Seiten des Bosporus: Etwa zwei Drittel der Einwohner leben in Europa, der Rest in Asien.",
    // AE UAE
    "Horizontal green-white-black with a vertical red stripe at the hoist.":
      "Waagerecht Grün-Weiß-Schwarz mit einem senkrechten roten Streifen am Mast.",
    "The UAE is home to the world's tallest building, the Burj Khalifa, at 828 metres.":
      "In den Vereinigten Arabischen Emiraten steht das höchste Gebäude der Welt, der Burj Khalifa mit 828 Metern.",
    // YE Yemen
    "Simple horizontal red-white-black stripes, no symbol. Similar to Egypt and Iraq but with NO emblem.":
      "Schlichte waagerechte Streifen in Rot-Weiß-Schwarz, ohne Symbol. Ähnlich wie bei Ägypten und dem Irak, aber OHNE Emblem.",
    "Yemen is home to the ancient city of Shibam, nicknamed the \"Manhattan of the Desert\" for its skyscraper mudbrick towers.":
      "Im Jemen liegt die alte Stadt Schibam, wegen ihrer Hochhäuser aus Lehmziegeln „Manhattan der Wüste“ genannt.",

    // ── Americas ────────────────────────────────────────────────────
    // AG Antigua and Barbuda
    "Red field with a large V of black, blue and white, and a golden sun rising from the black band.":
      "Rot mit einem großen V in Schwarz, Blau und Weiß und einer goldenen Sonne, die aus dem schwarzen Streifen aufgeht.",
    "Antigua has 365 beaches — one for every day of the year, according to local legend.":
      "Antigua hat einer örtlichen Legende nach 365 Strände – einen für jeden Tag des Jahres.",
    // AR Argentina
    "Horizontal light blue-white-light blue with a yellow Sun of May in the centre.":
      "Waagerecht Hellblau-Weiß-Hellblau mit einer gelben Maisonne in der Mitte.",
    "Argentina has produced more Nobel Prize winners in the sciences than any other Latin American country.":
      "Argentinien hat mehr Nobelpreisträger in den Naturwissenschaften hervorgebracht als jedes andere Land Lateinamerikas.",
    // BS Bahamas
    "Horizontal blue-gold-blue with a black equilateral triangle at the hoist.":
      "Waagerecht Blau-Gold-Blau mit einem schwarzen gleichseitigen Dreieck am Mast.",
    "The Bahamas is made up of about 700 islands, and Columbus made his first landfall in the Americas there, in 1492.":
      "Die Bahamas bestehen aus rund 700 Inseln, und dort betrat Kolumbus 1492 zum ersten Mal amerikanischen Boden.",
    // BB Barbados
    "Vertical blue-gold-blue with a broken black trident (Neptune's trident) in the centre.":
      "Senkrecht Blau-Gold-Blau mit einem abgebrochenen schwarzen Dreizack (Neptuns Dreizack) in der Mitte.",
    "Barbados's parliament, first held in 1639, is the third-oldest legislature in the Americas.":
      "Das Parlament von Barbados, das 1639 zum ersten Mal tagte, ist das drittälteste Amerikas.",
    // BZ Belize
    "Royal blue with red stripes top and bottom, and a white circle with the coat of arms in the centre.":
      "Königsblau mit roten Streifen oben und unten und einem weißen Kreis mit Wappen in der Mitte.",
    "Belize is home to the world's second-largest barrier reef, the Mesoamerican Barrier Reef.":
      "Vor Belize liegt das zweitgrößte Barriereriff der Welt, das Mesoamerikanische Barriereriff.",
    // BO Bolivia
    "Horizontal red-yellow-green with the Bolivian coat of arms in the centre.":
      "Waagerecht Rot-Gelb-Grün mit dem bolivianischen Wappen in der Mitte.",
    "Bolivia has two capital cities: Sucre (constitutional) and La Paz (seat of government).":
      "Bolivien hat zwei Hauptstädte: Sucre (laut Verfassung) und La Paz (Regierungssitz).",
    // BR Brazil
    "Green field with a yellow diamond, blue globe with stars and the motto \"Ordem e Progresso.\"":
      "Grün mit einer gelben Raute, einer blauen Himmelskugel mit Sternen und dem Motto „Ordem e Progresso“.",
    "Brazil is the only country in the Americas where Portuguese is the official language.":
      "Brasilien ist das einzige Land Amerikas mit Portugiesisch als Amtssprache.",
    // CA Canada
    "Vertical red-white-red with a red maple leaf in the white centre.":
      "Senkrecht Rot-Weiß-Rot mit einem roten Ahornblatt im weißen Mittelfeld.",
    "Canada has the world's longest coastline at over 202,000 km and 20% of the world's freshwater.":
      "Kanada hat mit über 202.000 km die längste Küste der Welt und 20 % des Süßwassers der Erde.",
    // CL Chile
    "Horizontal white-over-red with a blue canton containing a white star in the upper left.":
      "Oben Weiß, unten Rot, links oben ein blaues Obereck mit weißem Stern.",
    "Chile stretches about 4,270 km from north to south but averages only 177 km wide.":
      "Chile erstreckt sich über rund 4.270 km von Nord nach Süd, ist im Schnitt aber nur 177 km breit.",
    // CO Colombia
    "Horizontal yellow-blue-red stripes, yellow being the widest.":
      "Waagerechte Streifen in Gelb-Blau-Rot, der gelbe ist der breiteste.",
    "Colombia is the world's largest producer of emeralds and the second-largest exporter of flowers, after the Netherlands.":
      "Kolumbien ist der größte Smaragdproduzent der Welt und nach den Niederlanden der zweitgrößte Blumenexporteur.",
    // CR Costa Rica
    "Horizontal blue-white-red-white-blue with a red centre band twice as wide as the others (the state flag adds a coat of arms).":
      "Waagerecht Blau-Weiß-Rot-Weiß-Blau, der rote Mittelstreifen doppelt so breit wie die anderen (die Staatsflagge hat zusätzlich ein Wappen).",
    "Costa Rica has no army — it abolished its military in 1948 and is one of the most biodiverse countries on Earth.":
      "Costa Rica hat keine Armee – es schaffte sein Militär 1948 ab – und ist eines der artenreichsten Länder der Erde.",
    // CU Cuba
    "Five horizontal stripes (blue-white alternating) with a red equilateral triangle and white star at the hoist.":
      "Fünf waagerechte Streifen (abwechselnd Blau und Weiß), am Mast ein rotes gleichseitiges Dreieck mit weißem Stern.",
    "Cuba has one of the highest literacy rates in the world at over 99%.":
      "Kuba hat mit über 99 % eine der höchsten Alphabetisierungsraten der Welt.",
    // DM Dominica
    "Green with a cross of yellow-black-white and a purple Sisserou parrot in the centre.":
      "Grün mit einem Kreuz aus Gelb, Schwarz und Weiß und einem violetten Sisserou-Papagei in der Mitte.",
    "Dominica's flag is one of very few with purple, on its Sisserou parrot; Nicaragua and El Salvador have a touch of it in their coats of arms.":
      "Dominicas Flagge ist eine der ganz wenigen mit Violett, am Sisserou-Papagei; Nicaragua und El Salvador haben einen Hauch davon in ihren Wappen.",
    // DO Dominican Republic
    "Quartered blue-red with a white cross and coat of arms in the centre.":
      "In Blau und Rot geviertelt, mit weißem Kreuz und Wappen in der Mitte.",
    "The Dominican Republic's flag is the only national flag with a Bible on it, open at the Gospel of John in the coat of arms.":
      "Die Flagge der Dominikanischen Republik ist die einzige Nationalflagge mit einer Bibel: Sie liegt im Wappen, aufgeschlagen beim Johannesevangelium.",
    // EC Ecuador
    "Horizontal yellow-blue-red with a double-width yellow stripe, like Colombia, but with a coat of arms (a condor above Mount Chimborazo) in the centre.":
      "Waagerecht Gelb-Blau-Rot mit doppelt breitem gelbem Streifen wie Kolumbien, aber mit einem Wappen in der Mitte (ein Kondor über dem Chimborazo).",
    "Ecuador is named after the Equator, which runs through the northern outskirts of its capital, Quito.":
      "Ecuador ist nach dem Äquator benannt, der durch die nördlichen Außenbezirke der Hauptstadt Quito verläuft.",
    // SV El Salvador
    "Horizontal blue-white-blue with the coat of arms in the white centre stripe.":
      "Waagerecht Blau-Weiß-Blau mit dem Wappen im weißen Mittelstreifen.",
    "El Salvador is the smallest country in Central America and the most densely populated.":
      "El Salvador ist das kleinste und am dichtesten besiedelte Land Mittelamerikas.",
    // GD Grenada
    "Red border with yellow stars, green-yellow-green triangles inside, and a red disc with a yellow star plus a nutmeg.":
      "Roter Rand mit gelben Sternen, innen grüne und gelbe Dreiecke, dazu eine rote Scheibe mit gelbem Stern und eine Muskatnuss.",
    "Grenada is known as the \"Island of Spice\", and a nutmeg, its best-known crop, appears on its flag.":
      "Grenada ist als „Gewürzinsel“ bekannt, und eine Muskatnuss, sein bekanntestes Erzeugnis, ist auf seiner Flagge zu sehen.",
    // GT Guatemala
    "Vertical light blue-white-light blue with the Guatemalan coat of arms in the white centre.":
      "Senkrecht Hellblau-Weiß-Hellblau mit dem guatemaltekischen Wappen im weißen Mittelfeld.",
    "Guatemala is home to Tikal, one of the largest Mayan cities and a UNESCO World Heritage Site.":
      "In Guatemala liegt Tikal, eine der größten Städte der Maya und UNESCO-Welterbe.",
    // GY Guyana
    "Green with a white-edged golden arrowhead, and a black-edged red triangle at the hoist (the Golden Arrowhead).":
      "Grün mit einer weiß gesäumten goldenen Pfeilspitze und einem schwarz gesäumten roten Dreieck am Mast („Goldene Pfeilspitze“).",
    "Guyana is the only English-speaking country in South America.":
      "Guyana ist das einzige englischsprachige Land Südamerikas.",
    // HT Haiti
    "Horizontal blue-over-red with the Haitian coat of arms on a white square in the centre.":
      "Oben Blau, unten Rot, in der Mitte das haitianische Wappen auf einem weißen Quadrat.",
    "Haiti was the first Black republic in history, achieving independence from France in 1804.":
      "Haiti war die erste Schwarze Republik der Geschichte und wurde 1804 von Frankreich unabhängig.",
    // HN Honduras
    "Horizontal blue-white-blue with five blue stars in the white stripe.":
      "Waagerecht Blau-Weiß-Blau mit fünf blauen Sternen im weißen Streifen.",
    "Honduras is home to Copán, one of the most important Maya archaeological sites in the world.":
      "In Honduras liegt Copán, eine der bedeutendsten Ausgrabungsstätten der Maya weltweit.",
    // JM Jamaica
    "Diagonal gold cross (saltire) dividing green upper/lower triangles from black left/right triangles.":
      "Ein goldenes Andreaskreuz teilt die Flagge in vier Dreiecke: oben und unten grün, links und rechts schwarz.",
    "Jamaica is the birthplace of reggae, and its black, green and gold flag is the only national flag with no red, white or blue.":
      "Jamaika ist die Heimat des Reggae, und seine schwarz-grün-goldene Flagge ist die einzige Nationalflagge ohne Rot, Weiß oder Blau.",
    // MX Mexico
    "Vertical green-white-red with a detailed eagle-on-cactus coat of arms in the white band.":
      "Senkrecht Grün-Weiß-Rot mit einem detailreichen Wappen im weißen Streifen: ein Adler auf einem Kaktus.",
    "Mexico City sits on a drained lake bed, and parts of it are sinking by more than 20 cm a year.":
      "Mexiko-Stadt steht auf einem trockengelegten Seebett, und Teile der Stadt sinken um mehr als 20 cm pro Jahr ab.",
    // NI Nicaragua
    "Horizontal blue-white-blue with the Nicaraguan coat of arms containing a rainbow and triangle.":
      "Waagerecht Blau-Weiß-Blau mit dem nicaraguanischen Wappen, darin ein Regenbogen und ein Dreieck.",
    "Lake Nicaragua, the largest lake in Central America, holds Ometepe, an island made of two volcanoes, one of them still active.":
      "Im Nicaraguasee, dem größten See Mittelamerikas, liegt Ometepe, eine Insel aus zwei Vulkanen, von denen einer noch aktiv ist.",
    // PA Panama
    "Quartered white-red (top) and blue-white (bottom) with a blue star and red star in the white quarters.":
      "Geviertelt: oben Weiß und Rot, unten Blau und Weiß, in den weißen Feldern ein blauer und ein roter Stern.",
    "The Panama Canal, opened in 1914, lets ships cross between the Atlantic and Pacific without sailing around South America.":
      "Durch den 1914 eröffneten Panamakanal kommen Schiffe vom Atlantik in den Pazifik, ohne Südamerika umrunden zu müssen.",
    // PY Paraguay
    "Horizontal red-white-blue — the only national flag with different emblems on each side.":
      "Waagerecht Rot-Weiß-Blau – die einzige Nationalflagge mit unterschiedlichen Emblemen auf Vorder- und Rückseite.",
    "Paraguay is one of the few countries where most people speak an indigenous language: Guaraní, official alongside Spanish.":
      "Paraguay ist eines der wenigen Länder, in denen die meisten Menschen eine indigene Sprache sprechen: Guaraní, neben Spanisch Amtssprache.",
    // PE Peru
    "Vertical red-white-red, no emblem on the plain national flag (coat of arms only on state flag).":
      "Senkrecht Rot-Weiß-Rot; die einfache Nationalflagge hat kein Emblem (das Wappen trägt nur die Staatsflagge).",
    "Peru is home to Machu Picchu and the Amazon River (measured by volume, the world's largest).":
      "In Peru liegen Machu Picchu und der Amazonas (gemessen an der Wassermenge der größte Fluss der Welt).",
    // KN Saint Kitts and Nevis
    "Diagonal green-black-red with two white stars on the black stripe.":
      "Schräg Grün-Schwarz-Rot mit zwei weißen Sternen auf dem schwarzen Streifen.",
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere.":
      "St. Kitts und Nevis ist der kleinste souveräne Staat der westlichen Hemisphäre.",
    // LC Saint Lucia
    "Cerulean blue with a white-edged black triangle and a smaller gold triangle in front of it.":
      "Azurblau mit einem weiß gesäumten schwarzen Dreieck und einem kleineren goldenen Dreieck davor.",
    "The triangles on Saint Lucia's flag represent the Pitons, the island's famous twin volcanic peaks.":
      "Die Dreiecke auf der Flagge von St. Lucia stehen für die Pitons, die berühmten vulkanischen Zwillingsgipfel der Insel.",
    // VC Saint Vincent and the Grenadines
    "Vertical blue-yellow-green with three green diamonds arranged in a V shape on the yellow stripe.":
      "Senkrecht Blau-Gelb-Grün mit drei grünen Rauten, die auf dem gelben Streifen ein V bilden.",
    "The three green diamonds on Saint Vincent's flag form a V for Vincent, giving the flag its nickname, \"the Gems\".":
      "Die drei grünen Rauten auf der Flagge von St. Vincent bilden ein V für Vincent. Auf Englisch heißen Rauten auch „diamonds“ – daher der Spitzname der Flagge: „the Gems“, „die Edelsteine“.",
    // SR Suriname
    "Horizontal green-white-red-white-green with a yellow star in the red stripe.":
      "Waagerecht Grün-Weiß-Rot-Weiß-Grün mit einem gelben Stern im roten Streifen.",
    "Suriname is the smallest independent country in South America.":
      "Suriname ist das kleinste unabhängige Land Südamerikas.",
    // TT Trinidad and Tobago
    "Red field with a black diagonal stripe bordered in white from upper left to lower right.":
      "Rot mit einem weiß gesäumten schwarzen Schrägstreifen von links oben nach rechts unten.",
    "Trinidad is the birthplace of the steelpan, developed from oil drums in the 1930s and 1940s and now the national instrument.":
      "Trinidad ist die Heimat der Steelpan: Sie entstand in den 1930er- und 1940er-Jahren aus Ölfässern und ist heute das Nationalinstrument.",
    // US United States
    "Thirteen red-white stripes with a blue canton bearing 50 white stars.":
      "Dreizehn rot-weiße Streifen und ein blaues Obereck mit 50 weißen Sternen.",
    "Today's 50-star US flag, flown since 1960, is the 27th official version of the design.":
      "Die heutige US-Flagge mit 50 Sternen weht seit 1960 und ist die 27. offizielle Version.",
    // UY Uruguay
    "Horizontal white and light blue stripes with a golden Sun of May in the white canton.":
      "Waagerechte Streifen in Weiß und Hellblau mit einer goldenen Maisonne im weißen Obereck.",
    "Uruguay was the first country to give a free laptop to every child in its state primary schools, through Plan Ceibal.":
      "Uruguay gab als erstes Land jedem Kind an staatlichen Grundschulen einen kostenlosen Laptop – mit dem Plan Ceibal.",
    // VE Venezuela
    "Horizontal yellow-blue-red with eight white stars in an arc on the blue stripe (the state flag adds a coat of arms on the left).":
      "Waagerecht Gelb-Blau-Rot mit acht weißen Sternen im Bogen auf dem blauen Streifen (die Staatsflagge hat zusätzlich links ein Wappen).",
    "Venezuela has the world's largest proven oil reserves and Angel Falls, the world's highest uninterrupted waterfall.":
      "Venezuela hat die größten nachgewiesenen Ölreserven der Welt und den Salto Ángel, den höchsten ununterbrochen fallenden Wasserfall der Welt.",

    // ── Oceania ─────────────────────────────────────────────────────
    // AU Australia
    "Union Jack + large 7-pointed Commonwealth Star + 5-star Southern Cross. New Zealand has only 4 stars.":
      "Union Jack + großer siebenzackiger Commonwealth-Stern + Kreuz des Südens aus 5 Sternen. Neuseeland hat nur 4 Sterne.",
    "Australia is the only country that covers a whole continental mainland, and it has more than twice as many sheep as people.":
      "Australien ist das einzige Land, das ein ganzes Kontinentalfestland einnimmt, und hat mehr als doppelt so viele Schafe wie Menschen.",
    // FJ Fiji
    "Light blue with the Union Jack in the canton and the Fijian shield on the right.":
      "Hellblau mit dem Union Jack im Obereck und dem fidschianischen Wappenschild rechts.",
    "Fiji is an archipelago of over 330 islands, of which about 110 are permanently inhabited.":
      "Fidschi ist ein Archipel aus über 330 Inseln, von denen rund 110 dauerhaft bewohnt sind.",
    // KI Kiribati
    "Red upper half with a yellow frigate bird over a rising sun; blue lower half with three wavy white stripes.":
      "Obere Hälfte rot mit einem gelben Fregattvogel über einer aufgehenden Sonne; untere Hälfte blau mit drei weißen Wellenlinien.",
    "Kiribati is the only country in the world to lie in all four hemispheres simultaneously.":
      "Kiribati ist das einzige Land der Welt, das gleichzeitig in allen vier Hemisphären liegt.",
    // MH Marshall Islands
    "Blue with diagonal orange-white stripes from lower left to upper right and a white sun in the upper left.":
      "Blau mit schrägen Streifen in Orange und Weiß von links unten nach rechts oben und einer weißen Sonne links oben.",
    "The Marshall Islands was the site of 67 US nuclear tests between 1946 and 1958.":
      "Die USA führten zwischen 1946 und 1958 auf den Marshallinseln insgesamt 67 Atomtests durch.",
    // FM Micronesia
    "Light blue with four white stars in a diamond pattern in the centre.":
      "Hellblau mit vier weißen Sternen in der Mitte, als Raute angeordnet.",
    "Micronesia is made up of over 600 islands spread across the western Pacific Ocean.":
      "Mikronesien besteht aus über 600 Inseln, verstreut über den westlichen Pazifik.",
    // NR Nauru
    "Blue with a yellow horizontal stripe and a white 12-pointed star below it on the left.":
      "Blau mit einem gelben waagerechten Streifen und links darunter einem weißen zwölfzackigen Stern.",
    "Nauru is the world's smallest island nation and the world's smallest republic.":
      "Nauru ist der kleinste Inselstaat und die kleinste Republik der Welt.",
    // NZ New Zealand
    "Union Jack + 4 red Southern Cross stars. Australia has 5 stars and a Commonwealth Star.":
      "Union Jack + 4 rote Sterne (Kreuz des Südens). Australien hat 5 Sterne und einen Commonwealth-Stern.",
    "New Zealand was the first country to grant women the right to vote, in 1893.":
      "Neuseeland führte 1893 als erstes Land das Frauenwahlrecht ein.",
    // PW Palau
    "Light blue with a yellow circle offset slightly to the left of centre.":
      "Hellblau mit einem gelben Kreis, leicht links von der Mitte.",
    "Palau's Jellyfish Lake is filled with millions of golden jellyfish, whose sting is too mild for swimmers to notice.":
      "Im Jellyfish Lake, dem Quallensee von Palau, leben Millionen goldener Quallen, deren Nesseln so schwach sind, dass Schwimmer sie nicht spüren.",
    // PG Papua New Guinea
    "Diagonal red-over-black with a yellow bird of paradise on the red and a white Southern Cross on the black.":
      "Schräg geteilt, Rot über Schwarz, mit einem gelben Paradiesvogel auf Rot und dem weißen Kreuz des Südens auf Schwarz.",
    "Papua New Guinea has the most languages of any country — over 800 distinct languages.":
      "In Papua-Neuguinea werden mehr Sprachen gesprochen als in jedem anderen Land – über 800 verschiedene.",
    // WS Samoa
    "Red with a blue rectangle in the upper left containing five white stars of the Southern Cross.":
      "Rot mit einem blauen Rechteck links oben, darin fünf weiße Sterne des Kreuzes des Südens.",
    "In 2011 Samoa moved to the west of the International Date Line, skipping 30 December entirely, so it is now one of the first countries to see each new day.":
      "2011 wechselte Samoa auf die Westseite der Datumsgrenze und ließ dafür den 30. Dezember ganz ausfallen; seitdem gehört es zu den ersten Ländern, die jeden neuen Tag erleben.",
    // SB Solomon Islands
    "Diagonal blue-green split with a yellow stripe and five white stars on the blue section.":
      "Schräg geteilt in Blau und Grün durch einen gelben Streifen, auf dem blauen Teil fünf weiße Sterne.",
    "The Solomon Islands was the site of some of the fiercest naval battles of World War II.":
      "Um die Salomonen tobten einige der heftigsten Seeschlachten des Zweiten Weltkriegs.",
    // TO Tonga
    "Red with a white canton containing a red Greek cross.":
      "Rot mit einem weißen Obereck, darin ein rotes griechisches Kreuz.",
    "Tonga is the only Pacific Island nation that was never fully colonised by a European power.":
      "Tonga ist der einzige pazifische Inselstaat, der nie vollständig von einer europäischen Macht kolonisiert wurde.",
    // TV Tuvalu
    "Light blue with the Union Jack in the canton and nine yellow stars, one for each of its nine islands.":
      "Hellblau mit dem Union Jack im Obereck und neun gelben Sternen für die neun Inseln.",
    "Tuvalu is the world's fourth-smallest country and one of the most threatened by rising sea levels.":
      "Tuvalu ist das viertkleinste Land der Welt und eines der am stärksten vom steigenden Meeresspiegel bedrohten.",
    // VU Vanuatu
    "Horizontal red-over-green split by a black triangle at the hoist with a yellow boar's tusk emblem.":
      "Oben Rot, unten Grün, getrennt durch ein schwarzes Dreieck am Mast mit einem gelben Eberhauer als Emblem.",
    "The curled boar's tusk on Vanuatu's flag is a symbol of prosperity, and the two namele leaves inside it stand for peace.":
      "Der gebogene Eberhauer auf Vanuatus Flagge ist ein Symbol für Wohlstand, und die zwei Namele-Blätter darin stehen für Frieden.",
  },
}

export default part
