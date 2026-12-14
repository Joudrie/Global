// German for data text shown in play: the Codex's country overviews (also on
// the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the German is updated, never a stale fact.
// Left as published, on purpose: Flag News sources' names (our words in them are
// translated), and each Atlas map's catalogue
// record (title, maker, publisher, credit). scripts/i18n.test.mjs checks every
// one of these texts has German here.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
    // ── Codex: country overviews (data/codex.ts CODEX_SUMMARIES), by region ──
    // AL
    "Albania is a small Balkan nation on the Adriatic and Ionian coasts of southeastern Europe, bordered by Montenegro, Kosovo, North Macedonia, and Greece. Once one of the most isolated countries in the world under communist rule until 1991, it has since opened significantly to the wider world. The country is known for its ancient Illyrian heritage, its distinctive double-headed eagle national symbol, and its well-preserved Ottoman-era cities such as UNESCO-listed Gjirokastër.":
      "Albanien ist ein kleines Balkanland an Adria und Ionischem Meer im Südosten Europas und grenzt an Montenegro, Kosovo, Nordmazedonien und Griechenland. Unter kommunistischer Herrschaft war es bis 1991 eines der abgeschottetsten Länder der Welt; seitdem hat es sich deutlich geöffnet. Bekannt ist das Land für sein antikes illyrisches Erbe, den markanten Doppeladler als Nationalsymbol und gut erhaltene Städte aus osmanischer Zeit wie Gjirokastër, das zum UNESCO-Welterbe gehört.",
    // AD
    "Andorra is a tiny microstate nestled in the Pyrenean mountains between France and Spain, one of Europe's smallest countries. It has been jointly governed as a co-principality by the French head of state and the Bishop of Urgell since 1278, an arrangement unique in the modern world. Despite its small size, Andorra is a popular destination known for duty-free shopping, skiing, and spectacular mountain scenery.":
      "Andorra ist ein winziger Kleinstaat in den Pyrenäen zwischen Frankreich und Spanien und eines der kleinsten Länder Europas. Seit 1278 regieren es das französische Staatsoberhaupt und der Bischof von Urgell gemeinsam als Kofürstentum – eine Regelung, die es heute nirgendwo sonst gibt. Trotz seiner geringen Größe ist Andorra ein beliebtes Reiseziel, bekannt für zollfreies Einkaufen, Skifahren und spektakuläre Berglandschaften.",
    // AT
    "Austria is a landlocked country in Central Europe known for its alpine scenery, imperial architecture, and extraordinary musical heritage. For centuries it was the center of the Habsburg Empire, one of Europe's most powerful dynasties, which shaped the culture of the entire continent. Vienna, the capital, was home to Mozart, Beethoven, Schubert, Brahms, and Mahler, and remains one of the world's preeminent cultural cities.":
      "Österreich ist ein Binnenland in Mitteleuropa, bekannt für seine Alpenlandschaft, seine kaiserliche Architektur und sein außergewöhnliches musikalisches Erbe. Jahrhundertelang war es das Zentrum des Habsburgerreichs; die Habsburger zählten zu den mächtigsten Dynastien Europas und prägten die Kultur des ganzen Kontinents. In der Hauptstadt Wien lebten Mozart, Beethoven, Schubert, Brahms und Mahler, und sie zählt bis heute zu den bedeutendsten Kulturstädten der Welt.",
    // BY
    "Belarus is a landlocked country in Eastern Europe bordered by Russia, Ukraine, Poland, Lithuania, and Latvia, maintaining close political and economic ties with Russia. Minsk, the capital, was almost entirely destroyed during World War II and was meticulously rebuilt in an imposing Soviet architectural style with wide boulevards and grand public squares. The country has a rich tradition of folk art, weaving, and woodcraft.":
      "Belarus ist ein Binnenland in Osteuropa, grenzt an Russland, die Ukraine, Polen, Litauen und Lettland und pflegt enge politische und wirtschaftliche Beziehungen zu Russland. Die Hauptstadt Minsk wurde im Zweiten Weltkrieg fast vollständig zerstört und danach sorgfältig im wuchtigen sowjetischen Baustil wiederaufgebaut, mit breiten Boulevards und großen Plätzen. Das Land hat eine reiche Tradition in Volkskunst, Weberei und Holzhandwerk.",
    // BE
    "Belgium is a small but densely populated country in Western Europe that serves as the de facto capital of the European Union, hosting the EU's major institutions in Brussels. The country is divided into three linguistic communities — Dutch-speaking Flanders, French-speaking Wallonia, and a small German-speaking area — giving it a complex federal structure. Belgium is celebrated globally for its chocolate, beer, waffles, and its rich tradition of comic art.":
      "Belgien ist ein kleines, aber dicht besiedeltes Land in Westeuropa und gilt als heimliche Hauptstadt der Europäischen Union: In Brüssel sitzen die wichtigsten EU-Institutionen. Das Land teilt sich in drei Sprachgemeinschaften – das niederländischsprachige Flandern, die französischsprachige Wallonie und ein kleines deutschsprachiges Gebiet –, deshalb ist der Bundesstaat kompliziert aufgebaut. Weltweit bekannt ist Belgien für Schokolade, Bier, Waffeln und seine große Comic-Tradition.",
    // BA
    "Bosnia and Herzegovina is a country in the western Balkans with a complex administrative structure established by the 1995 Dayton Agreement following the Bosnian War. The country is home to a mix of Bosniak, Serb, and Croat communities sharing a mountainous, almost landlocked landscape threaded with rivers. Sarajevo, the capital, famously hosted the 1984 Winter Olympics and is known for its blend of Ottoman, Austro-Hungarian, and socialist architectural heritage.":
      "Bosnien und Herzegowina ist ein Land im westlichen Balkan mit einer komplizierten Verwaltungsstruktur, die 1995 nach dem Bosnienkrieg mit dem Dayton-Abkommen geschaffen wurde. Bosniaken, Serben und Kroaten leben hier in einer bergigen, von Flüssen durchzogenen Landschaft fast ohne Zugang zum Meer. Die Hauptstadt Sarajevo war 1984 Gastgeber der Olympischen Winterspiele und ist bekannt für ihre Mischung aus osmanischer, österreichisch-ungarischer und sozialistischer Architektur.",
    // BG
    "Bulgaria is a country in southeastern Europe on the Black Sea coast with one of the longest recorded national histories in Europe, having been founded as a state in 681 AD. The Cyrillic alphabet, now used by hundreds of millions of people, was developed in the First Bulgarian Empire in the 9th century by disciples of Saints Cyril and Methodius. Bulgaria is known for its rose oil production, ancient Thracian treasures, Black Sea resorts, and UNESCO-listed Rila Monastery.":
      "Bulgarien liegt im Südosten Europas am Schwarzen Meer und hat eine der am längsten belegten Staatsgeschichten Europas: Der Staat wurde 681 n. Chr. gegründet. Das kyrillische Alphabet, das heute Hunderte Millionen Menschen nutzen, entstand im 9. Jahrhundert im Ersten Bulgarischen Reich, entwickelt von Schülern der Heiligen Kyrill und Method. Bulgarien ist bekannt für sein Rosenöl, antike thrakische Schätze, seine Badeorte am Schwarzen Meer und das Rila-Kloster, das zum UNESCO-Welterbe gehört.",
    // HR
    "Croatia stretches along the eastern Adriatic Sea and is known for its dramatic coastline, more than a thousand islands, and well-preserved medieval cities. Dubrovnik, encircled by massive limestone walls, is one of Europe's most iconic historic cities and has been a UNESCO World Heritage Site since 1979. Croatia joined the European Union in 2013 and is famous worldwide for the crystalline waterfalls of Plitvice Lakes National Park.":
      "Kroatien erstreckt sich entlang der östlichen Adria und ist bekannt für seine spektakuläre Küste, mehr als tausend Inseln und gut erhaltene mittelalterliche Städte. Dubrovnik, umgeben von mächtigen Kalksteinmauern, gehört zu den berühmtesten Altstädten Europas und ist seit 1979 UNESCO-Welterbe. Kroatien trat 2013 der Europäischen Union bei und ist weltweit berühmt für die kristallklaren Wasserfälle im Nationalpark Plitvicer Seen.",
    // CY
    "Cyprus is an island nation in the Eastern Mediterranean — the third-largest island in the sea — known as the mythological birthplace of the goddess Aphrodite. The island has been divided since 1974, with the northern portion under Turkish administration and the internationally recognized Republic of Cyprus governing the south. It is famous for its warm climate, ancient ruins, Venetian walls, and the unique copper-colored map depicted on its national flag.":
      "Zypern ist ein Inselstaat im östlichen Mittelmeer – die drittgrößte Insel dieses Meeres – und gilt in der Mythologie als Geburtsort der Göttin Aphrodite. Seit 1974 ist die Insel geteilt: Der Norden steht unter türkischer Verwaltung, den Süden regiert die international anerkannte Republik Zypern. Berühmt ist Zypern für sein warmes Klima, antike Ruinen, venezianische Stadtmauern und die einzigartige kupferfarbene Landkarte auf seiner Nationalflagge.",
    // CZ
    "The Czech Republic, also called Czechia, is a landlocked Central European country celebrated for its medieval architecture, rich brewing tradition, and wealth of historic towns. Prague, the capital, served as an imperial seat of the Holy Roman Empire and remains one of the best-preserved Gothic and Baroque cities in Europe. Czechoslovakia peacefully dissolved into the Czech Republic and Slovakia in 1993, an event known as the Velvet Divorce.":
      "Tschechien, offiziell Tschechische Republik, ist ein Binnenland in Mitteleuropa, berühmt für seine mittelalterliche Architektur, seine reiche Brautradition und seine vielen historischen Städte. Die Hauptstadt Prag war einst Kaisersitz des Heiligen Römischen Reiches und ist bis heute eine der am besten erhaltenen gotischen und barocken Städte Europas. 1993 teilte sich die Tschechoslowakei friedlich in Tschechien und die Slowakei – ein Ereignis, das als „samtene Scheidung“ bekannt ist.",
    // DK
    "Denmark is a Nordic nation comprising the Jutland Peninsula and numerous islands, consistently ranking among the world's happiest and most prosperous countries. The Danish flag, the Dannebrog, is the oldest national flag still in use by an independent nation, dating to at least 1370. Denmark is a constitutional monarchy with a long maritime trading tradition, and its territories include Greenland, the world's largest island.":
      "Dänemark ist ein nordisches Land aus der Halbinsel Jütland und zahlreichen Inseln und zählt regelmäßig zu den glücklichsten und wohlhabendsten Ländern der Welt. Die dänische Flagge, der Dannebrog, ist die älteste Nationalflagge, die ein unabhängiger Staat noch heute führt: Es gibt sie seit mindestens 1370. Dänemark ist eine konstitutionelle Monarchie mit langer Tradition im Seehandel, und zum Königreich gehört auch Grönland, die größte Insel der Welt.",
    // EE
    "Estonia is one of the three Baltic states on the eastern shore of the Baltic Sea, having re-declared independence from the Soviet Union in 1991 as one of its first republics to do so. It rapidly transformed into one of the world's most digitally advanced societies, pioneering e-government, digital voting, and the concept of e-residency. Tallinn, the capital, has one of the best-preserved medieval old towns in all of Northern Europe.":
      "Estland ist einer der drei baltischen Staaten an der Ostküste der Ostsee und erklärte sich 1991 als eine der ersten Sowjetrepubliken wieder unabhängig. Danach wurde es rasch zu einer der digitalsten Gesellschaften der Welt – ein Vorreiter bei E-Government, Online-Wahlen und der E-Residency. Die Hauptstadt Tallinn hat eine der am besten erhaltenen mittelalterlichen Altstädte ganz Nordeuropas.",
    // FI
    "Finland is a Nordic country bordering Sweden, Norway, and Russia, known for its vast forests, tens of thousands of lakes, and the spectacular aurora borealis. It was part of Sweden for more than five centuries before becoming a Russian Grand Duchy in 1809 and declaring independence in 1917. Finland consistently ranks at the very top of global happiness, education, and quality-of-life indices.":
      "Finnland ist ein nordisches Land an der Grenze zu Schweden, Norwegen und Russland, bekannt für seine riesigen Wälder, Zehntausende Seen und spektakuläre Polarlichter. Mehr als fünf Jahrhunderte gehörte es zu Schweden, wurde 1809 ein russisches Großfürstentum und erklärte 1917 seine Unabhängigkeit. In weltweiten Ranglisten zu Glück, Bildung und Lebensqualität steht Finnland regelmäßig ganz oben.",
    // FR
    "France is one of the world's most visited countries, attracting around 100 million foreign tourists annually, and a founding member of the European Union and a permanent member of the UN Security Council. It has been a major cultural, philosophical, and political force in Western civilization for centuries. Paris, the capital, is globally associated with art, fashion, gastronomy, the Eiffel Tower, and some of the world's greatest museums.":
      "Frankreich ist mit rund 100 Millionen ausländischen Touristen im Jahr eines der meistbesuchten Länder der Welt, Gründungsmitglied der Europäischen Union und ständiges Mitglied im UN-Sicherheitsrat. Seit Jahrhunderten prägt es die westliche Kultur, Philosophie und Politik. Die Hauptstadt Paris steht weltweit für Kunst, Mode, feine Küche, den Eiffelturm und einige der größten Museen der Welt.",
    // DE
    "Germany is the most populous country in the European Union and the largest economy in Europe, known worldwide for its engineering, automotive industry, and precision manufacturing. Reunified in 1990 after four decades of division, Germany became a leading force in European politics and global trade. Berlin, the capital, is one of Europe's most culturally vibrant cities with a history that spans Prussian grandeur, division, and remarkable reunification.":
      "Deutschland ist das bevölkerungsreichste Land der Europäischen Union und die größte Volkswirtschaft Europas, weltweit bekannt für Ingenieurskunst, Autoindustrie und Präzisionsfertigung. Nach vier Jahrzehnten der Teilung 1990 wiedervereinigt, wurde Deutschland zu einer führenden Kraft in der europäischen Politik und im Welthandel. Die Hauptstadt Berlin ist eine der kulturell lebendigsten Städte Europas, mit einer Geschichte von preußischer Pracht über die Teilung bis zur bemerkenswerten Wiedervereinigung.",
    // GR
    "Greece is widely regarded as the cradle of Western civilization, birthplace of democracy, Western philosophy, the Olympic Games, and significant foundations of modern literature and science. The country consists of a mountainous mainland peninsula and about 6,000 islands and islets, of which about 230 are inhabited. Athens, one of the world's oldest cities, has a recorded history of more than 3,400 years and is home to the ancient Acropolis.":
      "Griechenland gilt als Wiege der westlichen Zivilisation: Hier entstanden die Demokratie, die westliche Philosophie, die Olympischen Spiele und wichtige Grundlagen der modernen Literatur und Wissenschaft. Das Land besteht aus einem gebirgigen Festland auf einer Halbinsel und rund 6.000 Inseln und Inselchen, von denen etwa 230 bewohnt sind. Athen, eine der ältesten Städte der Welt, hat eine überlieferte Geschichte von mehr als 3.400 Jahren und ist die Heimat der antiken Akropolis.",
    // HU
    "Hungary is a landlocked Central European country with a language unrelated to its Slavic and Germanic neighbors, belonging to the Finno-Ugric language family. Budapest, formed by the union of Buda and Pest in 1873, is often called the 'Paris of the East' for its grand boulevards, thermal baths, and ornate parliament building on the Danube. Hungary was a major power within the Austro-Hungarian Empire and joined the European Union in 2004.":
      "Ungarn ist ein Binnenland in Mitteleuropa, dessen Sprache mit denen seiner slawischen und germanischen Nachbarn nicht verwandt ist: Sie gehört zur finno-ugrischen Sprachfamilie. Budapest, 1873 aus der Vereinigung von Buda und Pest entstanden, wird wegen seiner Prachtboulevards, Thermalbäder und des prunkvollen Parlamentsgebäudes an der Donau oft „Paris des Ostens“ genannt. Ungarn war eine bedeutende Macht in Österreich-Ungarn und trat 2004 der Europäischen Union bei.",
    // IS
    "Iceland is a Nordic island nation in the North Atlantic, the most sparsely populated country in Europe and one of the most geologically active places on Earth, home to active volcanoes, geysers, hot springs, and vast lava fields. Despite its position near the Arctic Circle, the Gulf Stream keeps its coastal areas relatively mild. Iceland's parliament, the Althing, founded in 930 AD, is often called the world's oldest parliament.":
      "Island ist ein nordischer Inselstaat im Nordatlantik, das am dünnsten besiedelte Land Europas und einer der geologisch aktivsten Orte der Erde, mit aktiven Vulkanen, Geysiren, heißen Quellen und weiten Lavafeldern. Obwohl es nahe am Polarkreis liegt, hält der Golfstrom die Küstengebiete verhältnismäßig mild. Islands Parlament, das Althing, wurde 930 n. Chr. gegründet und gilt oft als ältestes Parlament der Welt.",
    // IE
    "Ireland is an island nation in northwestern Europe known for its lush green landscapes, rich literary heritage from writers like Oscar Wilde and James Joyce, and vibrant Celtic culture. The island is divided between the Republic of Ireland and Northern Ireland, which is part of the United Kingdom. Ireland joined the European Economic Community in 1973 and has since become one of Europe's most prosperous economies, home to the European headquarters of many global technology companies.":
      "Irland ist ein Inselstaat im Nordwesten Europas, bekannt für seine sattgrünen Landschaften, sein reiches literarisches Erbe mit Autoren wie Oscar Wilde und James Joyce und seine lebendige keltische Kultur. Die Insel ist geteilt zwischen der Republik Irland und Nordirland, das zum Vereinigten Königreich gehört. Irland trat 1973 der Europäischen Wirtschaftsgemeinschaft bei und wurde seitdem zu einer der wohlhabendsten Volkswirtschaften Europas; viele weltweit tätige Technologiekonzerne haben hier ihren Europasitz.",
    // IT
    "Italy is a southern European country occupying the boot-shaped peninsula that reaches into the Mediterranean, together with the islands of Sicily and Sardinia. The heart of the ancient Roman Empire and the birthplace of the Renaissance, Italy has shaped Western art, architecture, music, and cuisine more than almost any other nation. It holds more UNESCO World Heritage Sites than any country on Earth, and Rome, the capital, completely surrounds the independent Vatican City. Italy unified into a single kingdom only in 1861.":
      "Italien liegt in Südeuropa auf der stiefelförmigen Halbinsel, die ins Mittelmeer ragt, und umfasst dazu die Inseln Sizilien und Sardinien. Als Herz des antiken Römischen Reiches und Geburtsland der Renaissance hat Italien westliche Kunst, Architektur, Musik und Küche geprägt wie kaum ein anderes Land. Es hat mehr UNESCO-Welterbestätten als jedes andere Land der Erde, und die Hauptstadt Rom umschließt die unabhängige Vatikanstadt vollständig. Zu einem einzigen Königreich vereinigte sich Italien erst 1861.",
    // XK
    "Kosovo is one of the world's newest countries, having declared independence from Serbia in 2008 following a period of international administration after the 1998-99 conflict. It is recognized by over 100 UN member states and is a predominantly Albanian-populated territory with significant Serbian Orthodox cultural heritage, including medieval monasteries that are UNESCO World Heritage Sites. Pristina is its rapidly developing capital and largest city.":
      "Kosovo ist eines der jüngsten Länder der Welt: Es erklärte 2008 seine Unabhängigkeit von Serbien, nach einer Zeit unter internationaler Verwaltung infolge des Konflikts von 1998/99. Über 100 UN-Mitgliedstaaten erkennen es an. Die Bevölkerung ist überwiegend albanisch, doch das Land hat auch ein bedeutendes serbisch-orthodoxes Kulturerbe, darunter mittelalterliche Klöster, die zum UNESCO-Welterbe gehören. Pristina ist die schnell wachsende Hauptstadt und größte Stadt.",
    // LV
    "Latvia is one of the three Baltic states, situated between Estonia and Lithuania on the eastern shore of the Baltic Sea. It regained independence from the Soviet Union in 1991 and joined both NATO and the European Union in 2004. Riga, the capital, is the largest city in the Baltic states and is renowned for its outstanding collection of Art Nouveau architecture — the highest concentration of such buildings in the world.":
      "Lettland ist einer der drei baltischen Staaten und liegt zwischen Estland und Litauen an der Ostküste der Ostsee. 1991 erlangte es seine Unabhängigkeit von der Sowjetunion zurück und trat 2004 der NATO und der Europäischen Union bei. Die Hauptstadt Riga ist die größte Stadt des Baltikums und berühmt für ihre herausragende Jugendstil-Architektur – nirgendwo auf der Welt stehen solche Gebäude dichter.",
    // LI
    "Liechtenstein is a tiny doubly landlocked microstate in Central Europe nestled between Switzerland and Austria, and is one of only two countries in the world entirely surrounded by landlocked countries. Despite covering just 160 square kilometers, it has one of the world's highest per-capita incomes and is a significant international financial center. Liechtenstein is a constitutional monarchy ruled by the Prince of Liechtenstein and has no airport.":
      "Liechtenstein ist ein winziger Kleinstaat in Mitteleuropa zwischen der Schweiz und Österreich und ein doppelter Binnenstaat: eines von nur zwei Ländern der Welt, die ausschließlich von Binnenländern umgeben sind. Obwohl es nur 160 Quadratkilometer groß ist, hat es eines der höchsten Pro-Kopf-Einkommen der Welt und ist ein bedeutender internationaler Finanzplatz. Liechtenstein ist eine konstitutionelle Monarchie unter dem Fürsten von Liechtenstein und hat keinen Flughafen.",
    // LT
    "Lithuania is the southernmost and largest of the three Baltic states and was historically the center of the Grand Duchy of Lithuania, one of the largest states in medieval Europe. It was the first Soviet republic to declare independence in 1990 and joined both NATO and the EU in 2004. Vilnius, the capital, is known for its remarkably well-preserved Baroque old town, a UNESCO World Heritage Site.":
      "Litauen ist der südlichste und größte der drei baltischen Staaten und war historisch das Zentrum des Großfürstentums Litauen, eines der größten Staaten im mittelalterlichen Europa. 1990 erklärte es als erste Sowjetrepublik seine Unabhängigkeit und trat 2004 der NATO und der EU bei. Die Hauptstadt Vilnius ist bekannt für ihre bemerkenswert gut erhaltene barocke Altstadt, die zum UNESCO-Welterbe gehört.",
    // LU
    "Luxembourg is a small landlocked grand duchy in Western Europe, bordered by Belgium, France, and Germany, and is one of the wealthiest countries in the world per capita. It hosts key European Union institutions and is a major center for European banking and finance. Despite its tiny size, Luxembourg has three official languages — Luxembourgish, French, and German — reflecting its position at the crossroads of European cultures.":
      "Luxemburg ist ein kleines Großherzogtum ohne Meerzugang in Westeuropa, grenzt an Belgien, Frankreich und Deutschland und gehört pro Kopf zu den reichsten Ländern der Welt. Hier sitzen wichtige Institutionen der Europäischen Union, und das Land ist ein bedeutender Banken- und Finanzplatz Europas. Trotz seiner geringen Größe hat Luxemburg drei Amtssprachen – Luxemburgisch, Französisch und Deutsch –, ein Zeichen seiner Lage an der Schnittstelle europäischer Kulturen.",
    // MT
    "Malta is a small Mediterranean archipelago south of Sicily and one of the world's smallest and most densely populated countries. Its strategic location has made it a crossroads of civilizations for millennia, ruled by the Phoenicians, Romans, Arabs, Normans, Knights of St John, French, and British. The island has an extraordinary concentration of prehistoric temples, Baroque architecture, and ancient fortifications, and joined the EU in 2004.":
      "Malta ist eine kleine Inselgruppe im Mittelmeer südlich von Sizilien und eines der kleinsten und am dichtesten besiedelten Länder der Welt. Wegen seiner strategischen Lage war es jahrtausendelang ein Kreuzungspunkt der Kulturen, beherrscht von Phöniziern, Römern, Arabern, Normannen, dem Johanniterorden, Franzosen und Briten. Die Insel hat außergewöhnlich viele prähistorische Tempel, Barockbauten und alte Festungen und trat 2004 der EU bei.",
    // MD
    "Moldova is a small landlocked country in Eastern Europe bordered by Romania and Ukraine, one of Europe's least visited yet historically fascinating nations. Gaining independence from the Soviet Union in 1991, it navigates the challenge of the breakaway region of Transnistria, which has functioned as a de facto separate state since 1990. Moldova has a long winemaking tradition stretching back thousands of years and is known for producing excellent wines.":
      "Moldau ist ein kleines Binnenland in Osteuropa zwischen Rumänien und der Ukraine – eines der am wenigsten besuchten, aber geschichtlich faszinierendsten Länder Europas. Seit seiner Unabhängigkeit von der Sowjetunion 1991 ringt es mit der abtrünnigen Region Transnistrien, die seit 1990 faktisch als eigener Staat funktioniert. Moldau hat eine jahrtausendealte Weinbautradition und ist für ausgezeichnete Weine bekannt.",
    // MC
    "Monaco is a tiny city-state on the French Riviera, the world's second-smallest country by area after Vatican City, and the most densely populated sovereign state in the world. Synonymous with luxury, it is home to the famous Monte Carlo Casino, the Formula One Monaco Grand Prix, and a high concentration of the world's wealthiest individuals. The Grimaldi family has ruled Monaco since 1297, making it one of the world's oldest ruling dynasties.":
      "Monaco ist ein winziger Stadtstaat an der Côte d’Azur, nach der Vatikanstadt das zweitkleinste Land der Welt und der am dichtesten besiedelte souveräne Staat der Erde. Es steht für Luxus: Hier liegen das berühmte Casino von Monte-Carlo und die Strecke des Formel-1-Grand-Prix von Monaco, und hier leben besonders viele der reichsten Menschen der Welt. Die Familie Grimaldi regiert Monaco seit 1297 und ist damit eine der ältesten herrschenden Dynastien der Welt.",
    // ME
    "Montenegro is a small Balkan nation on the Adriatic Sea that declared independence from the State Union of Serbia and Montenegro in 2006. Its name means 'Black Mountain' in Venetian, after the dark forests of Mount Lovćen. The country is known for its dramatic mountain landscape, medieval walled towns, and the stunning Bay of Kotor, sometimes described as Europe's southernmost fjord.":
      "Montenegro ist ein kleines Balkanland an der Adria, das sich 2006 vom Staatenbund Serbien und Montenegro unabhängig erklärte. Sein Name bedeutet auf Venezianisch „Schwarzer Berg“, nach den dunklen Wäldern des Lovćen. Bekannt ist das Land für seine spektakulären Berge, mittelalterliche ummauerte Städte und die atemberaubende Bucht von Kotor, die manchmal als südlichster Fjord Europas bezeichnet wird.",
    // NL
    "The Netherlands is a densely populated country in Western Europe famous for its flat landscape, extensive canal systems, windmills, tulip fields, and masters of Dutch Golden Age painting such as Rembrandt and Vermeer. A historically significant maritime and trading nation, the Netherlands built a major colonial empire during its 17th-century Golden Age. Amsterdam is the constitutional capital while The Hague is the seat of government and home to the International Court of Justice.":
      "Die Niederlande sind ein dicht besiedeltes Land in Westeuropa, berühmt für ihre flache Landschaft, die vielen Kanäle, Windmühlen und Tulpenfelder und die Maler des Goldenen Zeitalters wie Rembrandt und Vermeer. Als bedeutende See- und Handelsnation bauten die Niederlande in diesem Goldenen Zeitalter im 17. Jahrhundert ein großes Kolonialreich auf. Amsterdam ist laut Verfassung die Hauptstadt, Den Haag dagegen Regierungssitz und Sitz des Internationalen Gerichtshofs.",
    // MK
    "North Macedonia is a small landlocked country in the southern Balkans that was part of Yugoslavia until 1991. A prolonged dispute with Greece over the use of the name 'Macedonia' was resolved in 2019 when it officially became the Republic of North Macedonia. Skopje, the capital, was largely destroyed by a devastating earthquake in 1963 and was rebuilt over subsequent decades, and is home to one of the largest and oldest bazaars in the Balkans.":
      "Nordmazedonien ist ein kleines Binnenland im südlichen Balkan, das bis 1991 zu Jugoslawien gehörte. Ein langer Streit mit Griechenland um den Namen „Mazedonien“ wurde 2019 beigelegt: Seitdem heißt das Land offiziell Republik Nordmazedonien. Die Hauptstadt Skopje wurde 1963 durch ein verheerendes Erdbeben weitgehend zerstört und in den folgenden Jahrzehnten wiederaufgebaut; sie hat einen der größten und ältesten Basare des Balkans.",
    // NO
    "Norway is a Nordic country occupying the western part of the Scandinavian Peninsula, famous for its dramatic fjords, the aurora borealis, the midnight sun, and a remarkably high standard of living. The country manages one of the world's largest sovereign wealth funds, generated from its offshore oil and gas revenues. Norway has a strong tradition of international peacekeeping and humanitarian aid and consistently ranks among the best countries in the world for human development.":
      "Norwegen ist ein nordisches Land im Westen der Skandinavischen Halbinsel, berühmt für seine spektakulären Fjorde, Polarlichter, die Mitternachtssonne und einen bemerkenswert hohen Lebensstandard. Das Land verwaltet einen der größten Staatsfonds der Welt, gespeist aus den Einnahmen aus Öl und Gas vor seiner Küste. Norwegen engagiert sich seit Langem in internationalen Friedensmissionen und in der humanitären Hilfe und zählt bei der menschlichen Entwicklung regelmäßig zu den besten Ländern der Welt.",
    // PL
    "Poland is one of the largest countries in Central Europe, with a turbulent history shaped by centuries of partition and occupation by neighboring empires. Warsaw, the capital, was almost entirely destroyed during World War II and was painstakingly rebuilt by its citizens, with the historic center now a UNESCO World Heritage Site. Poland joined NATO in 1999 and the European Union in 2004 and has become one of Europe's fastest-growing economies.":
      "Polen ist eines der größten Länder Mitteleuropas, mit einer bewegten Geschichte, geprägt von jahrhundertelangen Teilungen und Besetzungen durch benachbarte Großmächte. Die Hauptstadt Warschau wurde im Zweiten Weltkrieg fast vollständig zerstört und von ihren Bewohnern mühsam wiederaufgebaut; die historische Altstadt ist heute UNESCO-Welterbe. Polen trat 1999 der NATO und 2004 der Europäischen Union bei und hat eine der am schnellsten wachsenden Volkswirtschaften Europas.",
    // PT
    "Portugal occupies the southwestern tip of continental Europe and was once the center of one of history's most far-reaching maritime empires. Portuguese navigators in the 15th and 16th centuries opened sea routes to Africa, Asia, and the Americas, fundamentally reshaping global trade. Today Portugal is known for its fado music, azulejo tilework, pastel de nata custard tarts, port wine, and is one of the oldest nation-states in Europe.":
      "Portugal liegt an der Südwestspitze des europäischen Festlands und war einst das Zentrum eines der weitreichendsten Seereiche der Geschichte. Portugiesische Seefahrer erschlossen im 15. und 16. Jahrhundert Seewege nach Afrika, Asien und Amerika und veränderten so den Welthandel grundlegend. Heute ist Portugal bekannt für den Fado, seine Azulejo-Fliesen, die Puddingtörtchen Pastéis de Nata und den Portwein, und es ist einer der ältesten Nationalstaaten Europas.",
    // RO
    "Romania is a country at the intersection of Central, Eastern, and Southeastern Europe, home to the legendary Transylvania region, the Carpathian Mountains, and the biodiverse Danube Delta. The country emerged dramatically from communist rule in December 1989, when Nicolae Ceaușescu's government was overthrown in the only violent revolution of the Eastern Bloc's 1989 wave. Romania joined the EU in 2007 and is known for its medieval citadels, painted monasteries of Bucovina, and unique folk traditions.":
      "Rumänien liegt an der Schnittstelle von Mittel-, Ost- und Südosteuropa; hier liegen das sagenumwobene Siebenbürgen (Transsilvanien), die Karpaten und das artenreiche Donaudelta. Im Dezember 1989 endete die kommunistische Herrschaft dramatisch: Die Regierung von Nicolae Ceaușescu wurde gestürzt – die einzige gewaltsame Revolution in der Umbruchswelle des Ostblocks von 1989. Rumänien trat 2007 der EU bei und ist bekannt für seine mittelalterlichen Burgen, die bemalten Klöster der Bukowina und einzigartige Volkstraditionen.",
    // RU
    "Russia is the world's largest country by land area, spanning eleven time zones and stretching from Eastern Europe across northern Asia to the Pacific Ocean. Moscow, the capital, is one of Europe's largest cities and a major global political, economic, and cultural center. Russia has an extraordinarily rich literary and artistic heritage, with writers like Tolstoy and Dostoevsky, composers like Tchaikovsky and Stravinsky, and a deep tradition of classical ballet.":
      "Russland ist flächenmäßig das größte Land der Welt: Es erstreckt sich über elf Zeitzonen von Osteuropa quer durch Nordasien bis zum Pazifik. Die Hauptstadt Moskau ist eine der größten Städte Europas und ein bedeutendes politisches, wirtschaftliches und kulturelles Zentrum der Welt. Russland hat ein außergewöhnlich reiches Erbe in Literatur und Kunst, mit Schriftstellern wie Tolstoi und Dostojewski, Komponisten wie Tschaikowsky und Strawinsky und einer großen Tradition im klassischen Ballett.",
    // SM
    "San Marino is a landlocked microstate entirely surrounded by Italy, and according to tradition was founded in 301 AD, making it the world's oldest republic still in existence. Its territory consists of the slopes of Mount Titano, topped by three medieval fortified towers that have overlooked the surrounding Italian plain for centuries. Despite being completely surrounded by Italian territory, San Marino maintains its own government, passport, and distinct national identity.":
      "San Marino ist ein Kleinstaat ohne Zugang zum Meer, vollständig von Italien umgeben. Der Überlieferung nach wurde es 301 n. Chr. gegründet und ist damit die älteste noch bestehende Republik der Welt. Sein Gebiet umfasst die Hänge des Monte Titano, auf dessen Gipfel drei mittelalterliche Wehrtürme seit Jahrhunderten über die italienische Ebene blicken. Obwohl es ganz von italienischem Gebiet umschlossen ist, hat San Marino eine eigene Regierung, eigene Pässe und eine eigene nationale Identität.",
    // RS
    "Serbia is a landlocked Balkan country that was historically the dominant republic within the former Yugoslavia. Belgrade, the capital, sits at the confluence of the Sava and Danube rivers and has been an important regional hub for thousands of years — it has been destroyed and rebuilt more than 40 times in its history. Serbia is known for its vibrant music scene, including the Exit Festival, and a rich Eastern Orthodox Christian heritage with important medieval monasteries.":
      "Serbien ist ein Binnenland auf dem Balkan und war historisch die führende Republik im ehemaligen Jugoslawien. Die Hauptstadt Belgrad liegt am Zusammenfluss von Save und Donau und ist seit Jahrtausenden ein wichtiges regionales Zentrum – im Lauf ihrer Geschichte wurde sie mehr als 40-mal zerstört und wiederaufgebaut. Serbien ist bekannt für seine lebendige Musikszene, etwa das Exit Festival, und ein reiches orthodoxes Erbe mit bedeutenden mittelalterlichen Klöstern.",
    // SK
    "Slovakia is a landlocked Central European country sharing borders with Austria, Czech Republic, Hungary, Poland, and Ukraine. It was joined with the Czech Republic in Czechoslovakia until the two nations amicably separated in 1993 in the Velvet Divorce. Bratislava, the capital, is the only national capital that borders two other countries, Austria and Hungary, and lies less than 60 kilometers from Vienna.":
      "Die Slowakei ist ein Binnenland in Mitteleuropa und grenzt an Österreich, Tschechien, Ungarn, Polen und die Ukraine. Bis 1993 bildete sie mit Tschechien die Tschechoslowakei, dann trennten sich beide Länder einvernehmlich – die „samtene Scheidung“. Die Hauptstadt Bratislava ist die einzige Hauptstadt, die an zwei andere Länder grenzt, Österreich und Ungarn, und liegt weniger als 60 Kilometer von Wien entfernt.",
    // SI
    "Slovenia is one of the smallest and most prosperous countries in Central Europe, known for its alpine terrain, pristine lakes, medieval old towns, and remarkable biodiversity packed into a small area. It was the first former Yugoslav republic to join the European Union in 2004. Lake Bled, with its island church and clifftop castle reflected in turquoise glacial waters, is one of Europe's most photographed and widely recognized landscapes.":
      "Slowenien ist eines der kleinsten und wohlhabendsten Länder Mitteleuropas, bekannt für seine Alpenlandschaft, klare Seen, mittelalterliche Altstädte und eine bemerkenswerte Artenvielfalt auf kleinem Raum. 2004 trat es als erste ehemalige jugoslawische Republik der Europäischen Union bei. Der Bleder See mit seiner Inselkirche und der Burg auf dem Felsen, die sich im türkisfarbenen Gletscherwasser spiegeln, gehört zu den meistfotografierten und bekanntesten Landschaften Europas.",
    // ES
    "Spain is the second-largest country in the European Union by area, situated on the Iberian Peninsula with additional territory in the Canary Islands, Balearic Islands, and two cities on the North African coast. It has a rich cultural heritage blending Roman, Moorish, and Christian traditions, visible in its architecture, art, cuisine, and festivals. Spain has more UNESCO World Heritage Sites than almost any other country and is one of the world's most visited nations.":
      "Spanien ist flächenmäßig das zweitgrößte Land der Europäischen Union. Es liegt auf der Iberischen Halbinsel; dazu gehören die Kanarischen Inseln, die Balearen und zwei Städte an der nordafrikanischen Küste. Sein reiches Kulturerbe verbindet römische, maurische und christliche Traditionen, sichtbar in Architektur, Kunst, Küche und Festen. Spanien hat mehr UNESCO-Welterbestätten als fast jedes andere Land und ist eines der meistbesuchten Länder der Welt.",
    // SE
    "Sweden is the largest country in Northern Europe and is known for its progressive social model, high standard of living, and a long tradition of neutrality, which it set aside to join NATO in 2024. It is home to the Nobel Prizes, awarded each year in Stockholm (the Peace Prize in Oslo), and has produced globally influential exports including IKEA, Spotify, Volvo, ABBA, and a remarkable tradition of children's literature. Sweden joined the European Union in 1995 and has one of the world's highest rates of gender equality.":
      "Schweden ist das größte Land Nordeuropas, bekannt für sein fortschrittliches Sozialmodell, seinen hohen Lebensstandard und seine lange Tradition der Neutralität, die es 2024 mit dem NATO-Beitritt aufgab. Jedes Jahr werden in Stockholm die Nobelpreise verliehen (der Friedensnobelpreis in Oslo), und aus Schweden kommen weltweit erfolgreiche Exporte wie IKEA, Spotify, Volvo, ABBA und eine bemerkenswerte Tradition an Kinderbüchern. Schweden trat 1995 der Europäischen Union bei und gehört bei der Gleichstellung der Geschlechter zu den führenden Ländern der Welt.",
    // CH
    "Switzerland is a landlocked country in Central Europe famous for its stunning alpine scenery, precision watchmaking, chocolate, cheese, and centuries of political neutrality. The Swiss Confederation, traditionally dated to 1291, is one of the world's oldest federations and has maintained armed neutrality in European conflicts since 1815. Switzerland is home to the International Red Cross (founded there in 1863), numerous United Nations agencies, and has four official national languages: German, French, Italian, and Romansh.":
      "Die Schweiz ist ein Binnenland in Mitteleuropa, berühmt für ihre atemberaubende Alpenlandschaft, präzise Uhren, Schokolade, Käse und jahrhundertelange politische Neutralität. Die Schweizerische Eidgenossenschaft, traditionell auf 1291 datiert, ist eine der ältesten Föderationen der Welt und hält sich seit 1815 in europäischen Konflikten bewaffnet neutral. In der Schweiz sitzen das Internationale Rote Kreuz (1863 dort gegründet) und zahlreiche Organisationen der Vereinten Nationen, und das Land hat vier Landessprachen: Deutsch, Französisch, Italienisch und Rätoromanisch.",
    // UA
    "Ukraine is the largest country situated entirely within Europe, a vast nation with a rich agricultural tradition — it was once called the 'breadbasket of Europe' — and significant mineral and industrial resources. Kyiv, one of Eastern Europe's oldest and most historic cities, was the capital of the medieval Kyivan Rus state, a major cultural and political center of early medieval Europe. Ukraine declared independence from the Soviet Union in 1991 and has resisted a full-scale Russian invasion since 2022.":
      "Die Ukraine ist das größte Land, das vollständig in Europa liegt: ein weites Land mit großer landwirtschaftlicher Tradition – einst nannte man es die „Kornkammer Europas“ – und bedeutenden Bodenschätzen und Industrien. Kiew, eine der ältesten und geschichtsträchtigsten Städte Osteuropas, war die Hauptstadt der mittelalterlichen Kiewer Rus, eines bedeutenden kulturellen und politischen Zentrums im frühmittelalterlichen Europa. Die Ukraine erklärte 1991 ihre Unabhängigkeit von der Sowjetunion und wehrt sich seit 2022 gegen eine umfassende russische Invasion.",
    // GB
    "The United Kingdom consists of four constituent nations — England, Scotland, Wales, and Northern Ireland — and was historically the center of the world's largest empire, covering approximately a quarter of Earth's land surface at its peak. London, the capital, is one of the world's leading financial, cultural, and political cities, home to institutions from the British Museum to the Houses of Parliament. The UK is a founding member of NATO and a permanent member of the UN Security Council.":
      "Das Vereinigte Königreich besteht aus vier Landesteilen – England, Schottland, Wales und Nordirland – und war historisch das Zentrum des größten Weltreichs, das auf seinem Höhepunkt etwa ein Viertel der Landfläche der Erde umfasste. Die Hauptstadt London ist eine der führenden Finanz-, Kultur- und Politikmetropolen der Welt, mit Institutionen vom British Museum bis zu den Houses of Parliament. Das Vereinigte Königreich ist Gründungsmitglied der NATO und ständiges Mitglied im UN-Sicherheitsrat.",
    // VA
    "Vatican City is the world's smallest internationally recognized country, an independent city-state entirely within Rome covering just 44 hectares. It serves as the headquarters of the Roman Catholic Church and the residence of the Pope, giving this tiny territory immense religious significance for over 1.3 billion Catholics worldwide. Vatican City is home to St Peter's Basilica, the Sistine Chapel with Michelangelo's famous ceiling fresco, and some of the world's most important art and historical collections.":
      "Die Vatikanstadt ist das kleinste international anerkannte Land der Welt: ein unabhängiger Stadtstaat mitten in Rom, nur 44 Hektar groß. Sie ist Sitz der römisch-katholischen Kirche und Wohnsitz des Papstes, was dem winzigen Gebiet für über 1,3 Milliarden Katholiken weltweit eine enorme religiöse Bedeutung gibt. Hier stehen der Petersdom und die Sixtinische Kapelle mit Michelangelos berühmtem Deckenfresko, und hier befinden sich einige der wichtigsten Kunst- und Geschichtssammlungen der Welt.",
    // DZ
    "Algeria is the largest country in Africa and in the Arab world by area, located in North Africa with a Mediterranean coastline in the north and the Sahara Desert covering more than four-fifths of its territory. The country gained independence from France in 1962 after a long and costly eight-year independence war. Algeria has significant oil and natural gas reserves, and its capital Algiers — known as 'Alger la Blanche' (Algiers the White) — is one of North Africa's most striking cities.":
      "Algerien ist flächenmäßig das größte Land Afrikas und der arabischen Welt. Es liegt in Nordafrika, im Norden am Mittelmeer, während die Sahara mehr als vier Fünftel seines Gebiets bedeckt. 1962 wurde das Land nach einem langen, verlustreichen achtjährigen Unabhängigkeitskrieg von Frankreich unabhängig. Algerien hat große Öl- und Erdgasvorkommen, und seine Hauptstadt Algier – bekannt als „Alger la Blanche“ (Algier, die Weiße) – ist eine der eindrucksvollsten Städte Nordafrikas.",
    // AO
    "Angola is a large country on the southwestern coast of Africa, rich in oil, diamonds, and other natural resources. It was under Portuguese rule for about four centuries before gaining independence in 1975, which was immediately followed by a devastating civil war that lasted until 2002. Luanda, the capital, grew rapidly into one of Africa's most expensive cities due to the oil boom, though the country's wealth remains very unevenly distributed.":
      "Angola ist ein großes Land an der Südwestküste Afrikas, reich an Öl, Diamanten und anderen Bodenschätzen. Rund vier Jahrhunderte stand es unter portugiesischer Herrschaft, bevor es 1975 unabhängig wurde – direkt danach begann ein verheerender Bürgerkrieg, der bis 2002 dauerte. Die Hauptstadt Luanda wurde durch den Ölboom rasch zu einer der teuersten Städte Afrikas, doch der Reichtum des Landes ist sehr ungleich verteilt.",
    // BJ
    "Benin is a small West African nation historically home to the powerful Kingdom of Dahomey, known for its sophisticated military, its all-female royal regiment called the Agojie, and its significant role in the Atlantic slave trade. The country is considered the birthplace of Vodun (Voodoo) religion, which spread to Haiti and other parts of the Americas through the slave trade. Benin was renamed from the Republic of Dahomey in 1975.":
      "Benin ist ein kleines Land in Westafrika, in dem einst das mächtige Königreich Dahomey lag – bekannt für sein schlagkräftiges Heer, sein königliches Frauenregiment, die Agojie, und seine bedeutende Rolle im atlantischen Sklavenhandel. Das Land gilt als Ursprung der Vodun-Religion (Voodoo), die sich durch den Sklavenhandel nach Haiti und in andere Teile Amerikas verbreitete. 1975 wurde die Republik Dahomey in Benin umbenannt.",
    // BW
    "Botswana is a landlocked country in Southern Africa that has undergone one of history's most remarkable development transformations, going from one of Africa's poorest nations at independence in 1966 to a middle-income country driven by diamond mining and stable governance. It is home to the Okavango Delta, one of the world's largest inland deltas, which floods seasonally to create an extraordinary wildlife-rich oasis in the Kalahari Desert. Botswana has maintained democratic governance since independence.":
      "Botswana ist ein Binnenland im südlichen Afrika und hat eine der bemerkenswertesten Entwicklungen der Geschichte erlebt: Bei der Unabhängigkeit 1966 eines der ärmsten Länder Afrikas, wurde es dank Diamantenabbau und stabiler Regierungsführung zu einem Land mit mittlerem Einkommen. Hier liegt das Okavango-Delta, eines der größten Binnendeltas der Welt, das jahreszeitlich überflutet wird und mitten in der Kalahari eine außergewöhnlich tierreiche Oase entstehen lässt. Seit der Unabhängigkeit wird Botswana demokratisch regiert.",
    // BF
    "Burkina Faso is a landlocked West African country with a rich tradition of art, music, and film despite being one of the world's least economically developed nations. It was formerly known as Upper Volta before being renamed in 1984 to mean 'Land of Incorruptible People' in two local languages. The country hosts FESPACO, one of Africa's most prestigious film and television festivals, held every two years in the capital Ouagadougou.":
      "Burkina Faso ist ein Binnenland in Westafrika mit einer reichen Tradition in Kunst, Musik und Film, obwohl es wirtschaftlich zu den am wenigsten entwickelten Ländern der Welt gehört. Früher hieß es Obervolta; 1984 wurde es umbenannt – der neue Name bedeutet in zwei Landessprachen „Land der unbestechlichen Menschen“. Alle zwei Jahre findet in der Hauptstadt Ouagadougou das FESPACO statt, eines der renommiertesten Film- und Fernsehfestivals Afrikas.",
    // BI
    "Burundi is one of Africa's smallest and most densely populated countries, a landlocked nation in the Great Rift Valley of Central Africa. It shares significant ethnic, linguistic, and cultural ties with Rwanda to the north. Despite having fertile agricultural land and a beautiful landscape of hills and lakes overlooking Lake Tanganyika, Burundi is consistently ranked among the world's least developed nations.":
      "Burundi ist eines der kleinsten und am dichtesten besiedelten Länder Afrikas, ein Binnenland im Großen Afrikanischen Grabenbruch in Zentralafrika. Mit Ruanda im Norden verbinden es enge ethnische, sprachliche und kulturelle Bande. Trotz fruchtbarer Böden und einer schönen Landschaft aus Hügeln und Seen über dem Tanganjikasee zählt Burundi regelmäßig zu den am wenigsten entwickelten Ländern der Welt.",
    // CM
    "Cameroon is located at the junction of West and Central Africa and is often called 'Africa in miniature' for its extraordinary geographical and cultural diversity, encompassing Atlantic beaches, volcanic mountains, savanna grasslands, tropical rainforests, and the Saharan fringes. The country has over 250 ethnic groups and was formerly divided between British and French colonial administration. Yaoundé is the political capital while Douala is the main port city and economic hub.":
      "Kamerun liegt am Übergang von West- nach Zentralafrika und wird wegen seiner außergewöhnlichen geografischen und kulturellen Vielfalt oft „Afrika im Kleinen“ genannt: Es hat Atlantikstrände, Vulkanberge, Savannen, tropischen Regenwald und Ausläufer der Sahara. Im Land leben über 250 Volksgruppen, und es war früher zwischen britischer und französischer Kolonialverwaltung geteilt. Yaoundé ist die politische Hauptstadt, Douala die wichtigste Hafenstadt und das Wirtschaftszentrum.",
    // CV
    "Cape Verde is an archipelago of ten volcanic islands in the central Atlantic Ocean, located about 570 kilometers off the coast of West Africa. The islands had no indigenous population and were uninhabited until Portuguese colonization in the 15th century. Cape Verde is known internationally for its distinctive morna music, associated with the legendary singer Cesária Évora, and has developed a stable democratic government and relatively strong economy for a small island nation.":
      "Kap Verde ist eine Inselgruppe aus zehn Vulkaninseln im mittleren Atlantik, etwa 570 Kilometer vor der Küste Westafrikas. Die Inseln hatten keine Urbevölkerung und waren unbewohnt, bis Portugal sie im 15. Jahrhundert kolonisierte. International bekannt ist Kap Verde für die Morna, eine eigene Musikrichtung, die mit der legendären Sängerin Cesária Évora verbunden ist; für einen kleinen Inselstaat hat es eine stabile Demokratie und eine relativ starke Wirtschaft aufgebaut.",
    // CF
    "The Central African Republic is a landlocked country in Central Africa, one of the world's least developed and most sparsely populated nations despite having significant timber, diamond, gold, and uranium resources. Bangui, the capital, sits on the Ubangi River which forms the border with the Democratic Republic of the Congo. The country has experienced persistent political instability and armed conflict since independence from France in 1960.":
      "Die Zentralafrikanische Republik ist ein Binnenland in Zentralafrika und eines der am wenigsten entwickelten und am dünnsten besiedelten Länder der Welt, obwohl es reich an Holz, Diamanten, Gold und Uran ist. Die Hauptstadt Bangui liegt am Ubangi, der die Grenze zur DR Kongo bildet. Seit der Unabhängigkeit von Frankreich 1960 erlebt das Land immer wieder politische Instabilität und bewaffnete Konflikte.",
    // TD
    "Chad is the fifth-largest country in Africa, a vast landlocked nation spanning from the Sahara Desert in the north — where the Tibesti Mountains contain dramatic desert landscapes — to tropical savannas and wetlands in the south. Lake Chad, which gives the country its name, was once one of Africa's largest lakes but has shrunk dramatically since the 1960s due to drought and agricultural water use. Chad is among the world's most remote and least developed countries.":
      "Der Tschad ist das fünftgrößte Land Afrikas, ein riesiges Binnenland, das von der Sahara im Norden – wo das Tibesti-Gebirge spektakuläre Wüstenlandschaften bildet – bis zu tropischen Savannen und Feuchtgebieten im Süden reicht. Der Tschadsee, nach dem das Land benannt ist, war einst einer der größten Seen Afrikas, ist aber seit den 1960er-Jahren durch Dürren und den Wasserverbrauch der Landwirtschaft dramatisch geschrumpft. Der Tschad gehört zu den abgelegensten und am wenigsten entwickelten Ländern der Welt.",
    // KM
    "Comoros is a small archipelago nation in the Indian Ocean between northern Madagascar and the coast of Mozambique, consisting of three main volcanic islands. It is one of the world's smallest and least developed nations and has experienced remarkable political instability since gaining independence from France in 1975. The Comoros islands are a major global producer of ylang-ylang, an essential oil widely used in the fragrance and cosmetics industry.":
      "Die Komoren sind ein kleiner Inselstaat im Indischen Ozean zwischen dem Norden Madagaskars und der Küste Mosambiks und bestehen aus drei großen Vulkaninseln. Sie gehören zu den kleinsten und am wenigsten entwickelten Ländern der Welt und haben seit der Unabhängigkeit von Frankreich 1975 außergewöhnlich viel politische Instabilität erlebt. Die Komoren sind einer der wichtigsten Produzenten von Ylang-Ylang, einem ätherischen Öl, das in Parfüm und Kosmetik weit verbreitet ist.",
    // CG
    "The Republic of the Congo, sometimes called Congo-Brazzaville, is a Central African country along the Congo River, distinct from the much larger Democratic Republic of the Congo across the water. It gained independence from France in 1960 and has significant offshore oil reserves. Its capital Brazzaville sits directly across the Congo River from Kinshasa, making them the world's closest pair of capital cities apart from Rome and Vatican City, visible to each other across the water.":
      "Die Republik Kongo, manchmal Kongo-Brazzaville genannt, ist ein Land in Zentralafrika am Kongo – nicht zu verwechseln mit der viel größeren DR Kongo am anderen Ufer. 1960 wurde sie von Frankreich unabhängig, und vor ihrer Küste liegen große Ölvorkommen. Ihre Hauptstadt Brazzaville liegt direkt gegenüber von Kinshasa am anderen Ufer des Kongo: Abgesehen von Rom und der Vatikanstadt liegen keine zwei Hauptstädte der Welt näher beieinander, und man sieht über das Wasser hinweg die jeweils andere.",
    // CD
    "The Democratic Republic of the Congo is the second-largest country in Africa and home to the Congo Rainforest, the world's second-largest tropical rainforest, sometimes called the 'lungs of Africa.' The country has extraordinary mineral wealth, including the majority of the world's cobalt reserves along with significant coltan, diamonds, and gold, though this has been a persistent source of conflict. Kinshasa is one of the most populous cities in Africa.":
      "Die Demokratische Republik Kongo ist das zweitgrößte Land Afrikas. Hier liegt der Kongo-Regenwald, der zweitgrößte tropische Regenwald der Welt, der manchmal „Lunge Afrikas“ genannt wird. Das Land ist außergewöhnlich reich an Bodenschätzen: Es hat den Großteil der weltweiten Kobaltreserven und dazu viel Coltan, Diamanten und Gold – doch genau das ist immer wieder Ursache von Konflikten. Kinshasa ist eine der bevölkerungsreichsten Städte Afrikas.",
    // CI
    "Côte d'Ivoire (Ivory Coast) is the world's largest producer of cocoa beans, supplying around 40 per cent of the global supply, and is a major economic hub in West Africa. It has two capitals: Yamoussoukro, the official political capital home to the enormous Basilica of Our Lady of Peace, and Abidjan, the economic and commercial center. The country has a diverse cultural heritage and significant mineral resources.":
      "Die Elfenbeinküste (Côte d’Ivoire) ist der größte Kakaoproduzent der Welt, liefert rund 40 Prozent der weltweiten Kakaobohnen und ist ein wichtiges Wirtschaftszentrum Westafrikas. Sie hat zwei Hauptstädte: Yamoussoukro, die offizielle politische Hauptstadt mit der riesigen Basilika Unserer Lieben Frau vom Frieden, und Abidjan, das Wirtschafts- und Handelszentrum. Das Land hat ein vielfältiges kulturelles Erbe und bedeutende Bodenschätze.",
    // DJ
    "Djibouti is a tiny nation at the Horn of Africa where the Red Sea meets the Gulf of Aden, occupying one of the world's most strategically important maritime chokepoints. This location has made it home to multiple foreign military bases — American, French, Chinese, Japanese, and Italian — a unique concentration for such a small country. Despite limited natural resources, Djibouti generates significant revenue from port services and serves as the main trade gateway for landlocked Ethiopia.":
      "Dschibuti ist ein winziges Land am Horn von Afrika, wo das Rote Meer auf den Golf von Aden trifft – an einem der strategisch wichtigsten Nadelöhre der Seefahrt. Wegen dieser Lage gibt es hier mehrere ausländische Militärstützpunkte – amerikanische, französische, chinesische, japanische und italienische –, eine einzigartige Häufung für ein so kleines Land. Trotz weniger Bodenschätze verdient Dschibuti viel mit seinen Häfen und ist das wichtigste Handelstor für das Binnenland Äthiopien.",
    // EG
    "Egypt is a transcontinental country spanning northeastern Africa and the Sinai Peninsula of Asia, home to one of the world's oldest and most influential civilizations, which flourished for over 3,000 years along the Nile River. The country is home to iconic ancient monuments including the Pyramids of Giza, whose Great Pyramid is the only surviving wonder of the ancient world, and the Sphinx. Egypt controls the Suez Canal, one of the world's most strategically vital shipping routes, connecting the Mediterranean and Red Seas.":
      "Ägypten erstreckt sich über zwei Kontinente: den Nordosten Afrikas und die zu Asien gehörende Sinai-Halbinsel. Hier blühte über 3.000 Jahre lang entlang des Nils eine der ältesten und einflussreichsten Zivilisationen der Welt. Im Land stehen berühmte antike Monumente wie die Pyramiden von Gizeh, deren Große Pyramide das einzige erhaltene der antiken Weltwunder ist, und die Sphinx. Ägypten kontrolliert den Suezkanal, eine der strategisch wichtigsten Schifffahrtsrouten der Welt, die das Mittelmeer mit dem Roten Meer verbindet.",
    // GQ
    "Equatorial Guinea is the only African country with Spanish as an official language, a legacy of its history as a Spanish territory. It consists of a mainland region called Río Muni and several islands including Bioko, home to Malabo, the capital until the government moved it to mainland Ciudad de la Paz in 2026. The discovery of significant offshore oil deposits in the 1990s dramatically increased national income, though wealth distribution remains highly unequal among the population.":
      "Äquatorialguinea ist das einzige Land Afrikas mit Spanisch als Amtssprache, ein Erbe seiner Zeit als spanisches Gebiet. Es besteht aus einem Festlandsteil namens Río Muni und mehreren Inseln, darunter Bioko mit Malabo, das Hauptstadt war, bis die Regierung sie 2026 nach Ciudad de la Paz auf dem Festland verlegte. Die Entdeckung großer Ölvorkommen vor der Küste in den 1990er-Jahren ließ das Volkseinkommen stark steigen, doch der Reichtum ist in der Bevölkerung sehr ungleich verteilt.",
    // ER
    "Eritrea is a small nation on the Horn of Africa with a long Red Sea coastline, bordering Sudan, Ethiopia, and Djibouti. It gained independence from Ethiopia in 1993 following a 30-year independence war. The country has nine officially recognized ethnic groups and maintains a mandatory national service program. Its port city of Massawa and capital Asmara feature distinctive Italian colonial architecture, and Asmara's modernist buildings are a UNESCO World Heritage Site.":
      "Eritrea ist ein kleines Land am Horn von Afrika mit langer Küste am Roten Meer und grenzt an den Sudan, Äthiopien und Dschibuti. Nach einem 30-jährigen Unabhängigkeitskrieg wurde es 1993 von Äthiopien unabhängig. Das Land hat neun offiziell anerkannte Volksgruppen und einen verpflichtenden Nationaldienst. Die Hafenstadt Massawa und die Hauptstadt Asmara prägt eine markante italienische Kolonialarchitektur; Asmaras Bauten der Moderne sind UNESCO-Welterbe.",
    // SZ
    "Eswatini (formerly Swaziland, renamed in 2018) is a small landlocked kingdom in Southern Africa almost entirely surrounded by South Africa. It is one of the world's last remaining absolute monarchies, ruled by King Mswati III. The country is known for its colorful cultural traditions, including the annual Umhlanga (Reed Dance) ceremony and the Incwala first fruits festival.":
      "Eswatini (früher Swasiland, 2018 umbenannt) ist ein kleines Königreich ohne Meerzugang im südlichen Afrika, das fast vollständig von Südafrika umgeben ist. Es ist eine der letzten absoluten Monarchien der Welt, regiert von König Mswati III. Bekannt ist das Land für seine farbenfrohen Traditionen, etwa die jährliche Umhlanga-Zeremonie (Schilftanz) und Incwala, das Fest der ersten Früchte.",
    // ET
    "Ethiopia is one of the world's oldest nations and kept its independence through the European scramble for Africa, defeating Italy at the Battle of Adwa in 1896, though Italy occupied it from 1936 to 1941. It is the second most populous country in Africa and the most populous landlocked country in the world. Ethiopia is widely considered the birthplace of coffee and is home to some of humanity's earliest known fossil remains, including the famous 'Lucy' skeleton discovered in 1974.":
      "Äthiopien ist eines der ältesten Länder der Welt und bewahrte seine Unabhängigkeit, als die Europäer Afrika unter sich aufteilten: 1896 besiegte es Italien in der Schlacht von Adwa, auch wenn Italien es von 1936 bis 1941 besetzte. Es ist das zweitbevölkerungsreichste Land Afrikas und das bevölkerungsreichste Binnenland der Welt. Äthiopien gilt weithin als Ursprungsland des Kaffees, und hier fand man einige der frühesten bekannten Fossilien der Menschheit, darunter das berühmte, 1974 entdeckte Skelett „Lucy“.",
    // GA
    "Gabon is a Central African country on the Atlantic coast known for its exceptional tropical rainforest, which covers more than 85% of its territory and is home to forest elephants, gorillas, chimpanzees, and the world's largest population of mandrills. The country has significant offshore oil reserves and manganese deposits, making it one of the more prosperous nations in sub-Saharan Africa. Gabon has committed to protecting large portions of its territory in national parks.":
      "Gabun ist ein Land in Zentralafrika an der Atlantikküste, bekannt für seinen außergewöhnlichen tropischen Regenwald, der mehr als 85 % seiner Fläche bedeckt; hier leben Waldelefanten, Gorillas, Schimpansen und die größte Mandrill-Population der Welt. Dank großer Ölvorkommen vor der Küste und Manganlagerstätten gehört das Land zu den wohlhabenderen Ländern Subsahara-Afrikas. Gabun hat sich verpflichtet, große Teile seines Gebiets in Nationalparks zu schützen.",
    // GM
    "Gambia is the smallest country on mainland Africa, a narrow strip of land less than 50 kilometers wide that follows the Gambia River inland for more than 300 kilometers, almost entirely surrounded by Senegal. The Gambia River region was a significant area for the Atlantic slave trade. Today the country is known for its abundant birdlife, attracting birdwatchers from across Europe, and the Kunta Kinteh Island, a UNESCO World Heritage Site connected to the history of slavery.":
      "Gambia ist das kleinste Land auf dem afrikanischen Festland: ein schmaler, weniger als 50 Kilometer breiter Landstreifen, der dem Gambia-Fluss über mehr als 300 Kilometer ins Landesinnere folgt und fast vollständig vom Senegal umgeben ist. Die Region am Gambia-Fluss spielte im atlantischen Sklavenhandel eine wichtige Rolle. Heute ist das Land bekannt für seine reiche Vogelwelt, die Vogelbeobachter aus ganz Europa anlockt, und für die Insel Kunta Kinteh, eine UNESCO-Welterbestätte, die mit der Geschichte der Sklaverei verbunden ist.",
    // GH
    "Ghana was the first sub-Saharan African country to gain independence from colonial rule, achieving it in 1957 under Kwame Nkrumah, inspiring independence movements across the continent. Known during the colonial era as the Gold Coast, the country chose the name Ghana after the ancient Ghana Empire. Ghana has developed into one of West Africa's most stable democracies and is a significant producer of gold, cocoa, and increasingly, oil.":
      "Ghana wurde als erstes Land in Subsahara-Afrika von der Kolonialherrschaft unabhängig: 1957 unter Kwame Nkrumah – ein Vorbild für Unabhängigkeitsbewegungen auf dem ganzen Kontinent. In der Kolonialzeit hieß das Land Goldküste; den Namen Ghana wählte es nach dem alten Reich Ghana. Ghana hat sich zu einer der stabilsten Demokratien Westafrikas entwickelt und ist ein wichtiger Produzent von Gold, Kakao und zunehmend auch Öl.",
    // GN
    "Guinea is a West African nation on the Atlantic coast, sometimes called Guinea-Conakry to distinguish it from Guinea-Bissau and Equatorial Guinea. It is one of the world's largest producers of bauxite, the ore from which aluminum is refined, and has significant iron ore, gold, and diamond deposits. Despite this mineral wealth, Guinea is one of the world's least developed countries, with most of its population depending on agriculture.":
      "Guinea ist ein Land in Westafrika an der Atlantikküste, manchmal Guinea-Conakry genannt, um es von Guinea-Bissau und Äquatorialguinea zu unterscheiden. Es ist einer der größten Produzenten von Bauxit, dem Erz, aus dem Aluminium gewonnen wird, und hat große Vorkommen an Eisenerz, Gold und Diamanten. Trotz dieses Reichtums an Bodenschätzen gehört Guinea zu den am wenigsten entwickelten Ländern der Welt; die meisten Menschen leben von der Landwirtschaft.",
    // GW
    "Guinea-Bissau is a small West African nation bordering Senegal and Guinea and is one of the world's least developed countries. The country includes the Bijagós Archipelago, a UNESCO biosphere reserve of extraordinary ecological richness, home to saltwater hippopotamuses and rare marine turtles. Guinea-Bissau declared independence from Portugal in 1973, which Portugal recognized in 1974, and has experienced significant political instability since.":
      "Guinea-Bissau ist ein kleines Land in Westafrika, grenzt an den Senegal und Guinea und gehört zu den am wenigsten entwickelten Ländern der Welt. Zum Land gehört der Bijagós-Archipel, ein UNESCO-Biosphärenreservat von außergewöhnlichem ökologischem Reichtum, in dem Flusspferde im Salzwasser und seltene Meeresschildkröten leben. Guinea-Bissau erklärte sich 1973 von Portugal unabhängig, was Portugal 1974 anerkannte, und hat seitdem viel politische Instabilität erlebt.",
    // KE
    "Kenya is a country in East Africa straddling the equator, renowned worldwide for the Maasai Mara ecosystem and the spectacular annual Great Migration of wildebeest and zebra. Nairobi, the capital, is one of East Africa's largest cities and a major hub for international organizations and multinational companies. Kenya has long dominated international long-distance running, producing world record-holders and Olympic champions across distances from the 800 meters to the marathon.":
      "Kenia ist ein Land in Ostafrika am Äquator, weltberühmt für das Ökosystem der Maasai Mara und die spektakuläre jährliche Große Tierwanderung der Gnus und Zebras. Die Hauptstadt Nairobi ist eine der größten Städte Ostafrikas und ein wichtiger Standort internationaler Organisationen und multinationaler Unternehmen. Kenia dominiert seit Langem den internationalen Langstreckenlauf und bringt Weltrekordler und Olympiasieger hervor, von 800 Metern bis zum Marathon.",
    // LS
    "Lesotho is a completely landlocked country entirely surrounded by South Africa, one of only three countries in the world with this geography. Known as the 'Kingdom in the Sky,' it is the only country in the world whose entire territory lies above 1,000 meters in elevation, giving it cool temperatures and spectacular mountain scenery. The Basotho people are known for their distinctive woven blankets and conical grass hats called mokorotlo.":
      "Lesotho ist ein Binnenland, das vollständig von Südafrika umgeben ist – eines von nur drei Ländern der Welt mit dieser Lage. Als „Königreich im Himmel“ bekannt, ist es das einzige Land der Welt, dessen gesamtes Gebiet über 1.000 Metern Höhe liegt; das sorgt für kühle Temperaturen und spektakuläre Berglandschaften. Die Basotho sind bekannt für ihre markanten gewebten Decken und kegelförmigen Strohhüte, die Mokorotlo.",
    // LR
    "Liberia is Africa's oldest republic, founded in 1847 by free Black Americans and formerly enslaved people who returned from the United States with the support of the American Colonization Society. This unusual history means Liberia's capital Monrovia is named after US President James Monroe, and the country's flag closely resembles the American flag. Liberia experienced devastating civil wars from 1989 to 2003 but has since made significant progress in rebuilding its institutions.":
      "Liberia ist die älteste Republik Afrikas, 1847 gegründet von freien schwarzen Amerikanern und ehemals versklavten Menschen, die mit Unterstützung der American Colonization Society aus den USA zurückkehrten. Wegen dieser ungewöhnlichen Geschichte ist Liberias Hauptstadt Monrovia nach US-Präsident James Monroe benannt, und die Flagge des Landes ähnelt stark der amerikanischen. Liberia erlebte von 1989 bis 2003 verheerende Bürgerkriege, hat seitdem aber große Fortschritte beim Wiederaufbau seiner Institutionen gemacht.",
    // LY
    "Libya is the fourth-largest country in Africa, situated in North Africa on the Mediterranean coast between Egypt and Tunisia. It has the continent's largest proven oil reserves, discovered in 1959, which transformed the country's economy. Libya was an Italian colonial territory from 1911 and gained independence in 1951. The ancient Roman cities of Leptis Magna and Sabratha on its Mediterranean coast are UNESCO World Heritage Sites of extraordinary grandeur.":
      "Libyen ist das viertgrößte Land Afrikas und liegt in Nordafrika an der Mittelmeerküste zwischen Ägypten und Tunesien. Es hat die größten nachgewiesenen Ölreserven des Kontinents; sie wurden 1959 entdeckt und veränderten die Wirtschaft des Landes grundlegend. Ab 1911 war Libyen italienische Kolonie und wurde 1951 unabhängig. Die antiken römischen Städte Leptis Magna und Sabratha an der Mittelmeerküste sind UNESCO-Welterbestätten von außergewöhnlicher Pracht.",
    // MG
    "Madagascar is the world's fourth-largest island, located in the Indian Ocean off the southeastern coast of Africa. It is one of the world's most important biodiversity hotspots, with over 90% of its wildlife found nowhere else on Earth — including all of its lemur species, most of the world's chameleon species, and iconic baobab trees. Madagascar separated from the Indian subcontinent approximately 88 million years ago and was first settled by seafarers from Borneo around 2,000 years ago.":
      "Madagaskar ist die viertgrößte Insel der Welt und liegt im Indischen Ozean vor der Südostküste Afrikas. Es ist einer der wichtigsten Hotspots der Artenvielfalt: Über 90 % seiner Tier- und Pflanzenwelt gibt es nirgendwo sonst auf der Erde – darunter alle seine Lemurenarten, die meisten Chamäleonarten der Welt und die berühmten Affenbrotbäume. Madagaskar trennte sich vor etwa 88 Millionen Jahren vom indischen Subkontinent und wurde vor rund 2.000 Jahren zuerst von Seefahrern aus Borneo besiedelt.",
    // MW
    "Malawi is a small landlocked country in southeastern Africa known as the 'Warm Heart of Africa' for the warmth and friendliness of its people. Lake Malawi, one of Africa's Great Rift Valley lakes, covers about a fifth of the country's area and contains more species of fish than any other lake on Earth. Despite this ecological richness, Malawi is one of the world's least developed nations with most of the population living in rural areas.":
      "Malawi ist ein kleines Binnenland im Südosten Afrikas und wird wegen der Herzlichkeit und Freundlichkeit seiner Menschen „das warme Herz Afrikas“ genannt. Der Malawisee, einer der Seen im Großen Afrikanischen Grabenbruch, bedeckt etwa ein Fünftel der Landesfläche und beherbergt mehr Fischarten als jeder andere See der Erde. Trotz dieses ökologischen Reichtums gehört Malawi zu den am wenigsten entwickelten Ländern der Welt; die meisten Menschen leben auf dem Land.",
    // ML
    "Mali is a large landlocked country in West Africa, much of which is covered by the Sahara Desert. It was home to three successive powerful empires — the Ghana, Mali, and Songhai Empires — which were major centers of trans-Saharan trade and Islamic scholarship from the 8th to the 16th centuries. Timbuktu, once one of the world's great centers of Islamic learning, is a UNESCO World Heritage Site in northern Mali.":
      "Mali ist ein großes Binnenland in Westafrika, das zu großen Teilen von der Sahara bedeckt ist. Hier bestanden nacheinander drei mächtige Reiche – Ghana, Mali und Songhai –, die vom 8. bis zum 16. Jahrhundert bedeutende Zentren des Transsahara-Handels und der islamischen Gelehrsamkeit waren. Timbuktu im Norden Malis, einst eines der großen Zentren islamischer Bildung, ist UNESCO-Welterbe.",
    // MR
    "Mauritania is a large country in northwestern Africa, serving as a cultural and geographical bridge between the Arab Maghreb of North Africa and sub-Saharan West Africa. The Sahara Desert covers most of its territory, with most of the population concentrated in the south. Mauritania was the last country in the world to officially abolish slavery, doing so in 1981, though enforcement continues to be a challenge.":
      "Mauretanien ist ein großes Land im Nordwesten Afrikas und eine kulturelle und geografische Brücke zwischen dem arabischen Maghreb Nordafrikas und dem subsaharischen Westafrika. Die Sahara bedeckt den größten Teil des Landes; die meisten Menschen leben im Süden. Als letztes Land der Welt schaffte Mauretanien 1981 offiziell die Sklaverei ab, doch das Verbot durchzusetzen, ist bis heute schwierig.",
    // MU
    "Mauritius is a small island nation in the Indian Ocean, lying about 2,000 kilometers off the southeastern coast of Africa, with no indigenous human population before Portuguese sailors arrived in 1507. Mauritius was the only known habitat of the dodo, the large flightless bird that became extinct in the late 17th century after human arrival. Today it is known for its diverse culture, pristine beaches, and has developed into one of Africa's higher-income economies through tourism and financial services.":
      "Mauritius ist ein kleiner Inselstaat im Indischen Ozean, etwa 2.000 Kilometer vor der Südostküste Afrikas; bis portugiesische Seefahrer 1507 ankamen, lebten hier keine Menschen. Mauritius war der einzige bekannte Lebensraum des Dodos, des großen flugunfähigen Vogels, der nach der Ankunft der Menschen Ende des 17. Jahrhunderts ausstarb. Heute ist die Insel bekannt für ihre vielfältige Kultur und traumhafte Strände und hat sich durch Tourismus und Finanzdienstleistungen zu einer der einkommensstärkeren Volkswirtschaften Afrikas entwickelt.",
    // MA
    "Morocco is a country in northwestern Africa at the crossroads of the Arab, Berber, and Mediterranean worlds, separated from Spain by only 14 kilometers at the Strait of Gibraltar. It is home to four UNESCO-listed imperial cities — Fes, Marrakech, Meknès, and Rabat — each with a historic old city of extraordinary character. Morocco's Atlas Mountains, Sahara Desert, Atlantic and Mediterranean coasts make it one of Africa's most geographically and culturally diverse countries.":
      "Marokko liegt im Nordwesten Afrikas am Schnittpunkt der arabischen, berberischen und mediterranen Welt und ist an der Straße von Gibraltar nur 14 Kilometer von Spanien entfernt. Hier liegen vier Königsstädte, die zum UNESCO-Welterbe gehören – Fès, Marrakesch, Meknès und Rabat –, jede mit einer historischen Altstadt von außergewöhnlichem Charakter. Mit dem Atlasgebirge, der Sahara und Küsten an Atlantik und Mittelmeer ist Marokko eines der geografisch und kulturell vielfältigsten Länder Afrikas.",
    // MZ
    "Mozambique is a country in southeastern Africa with a long Indian Ocean coastline of 2,470 kilometers. It gained independence from Portugal in 1975 after a decade-long independence war, followed by a civil war lasting until 1992. Mozambique has significant natural gas reserves off its northern coast, attracting major international energy investment, and is known for its vibrant music, cuisine, and the historic island of Mozambique, a UNESCO World Heritage Site.":
      "Mosambik ist ein Land im Südosten Afrikas mit einer langen Küste am Indischen Ozean von 2.470 Kilometern. Nach einem zehnjährigen Unabhängigkeitskrieg wurde es 1975 von Portugal unabhängig; danach folgte ein Bürgerkrieg, der bis 1992 dauerte. Vor seiner Nordküste liegen große Erdgasvorkommen, die große internationale Investitionen in Energie anziehen, und das Land ist bekannt für seine lebendige Musik, seine Küche und die historische Insel Mosambik, eine UNESCO-Welterbestätte.",
    // NA
    "Namibia is a southern African country known for the Namib Desert — one of the world's oldest deserts, having been arid for at least 55 million years — from which the country takes its name. It is one of Africa's most sparsely populated countries despite being larger than France. Namibia has spectacular wildlife experiences including the desert-adapted elephants and lions of Damaraland and the vast seal colonies of Cape Cross.":
      "Namibia ist ein Land im südlichen Afrika, bekannt für die Namib – eine der ältesten Wüsten der Welt, seit mindestens 55 Millionen Jahren trocken –, nach der das Land benannt ist. Obwohl es größer als Frankreich ist, gehört es zu den am dünnsten besiedelten Ländern Afrikas. Namibia bietet spektakuläre Tierbeobachtungen, etwa die an die Wüste angepassten Elefanten und Löwen im Damaraland und die riesigen Robbenkolonien am Kreuzkap (Cape Cross).",
    // NE
    "Niger is the largest country in West Africa by area, though the vast majority of its territory is covered by the Sahara Desert, with most of the population concentrated in a narrow fertile zone along its southern border. Named after the Niger River that passes through its southwestern corner, the country has significant uranium deposits making it one of the world's top uranium producers. Niger consistently ranks near the very bottom of global human development indices.":
      "Niger ist flächenmäßig das größte Land Westafrikas, doch der allergrößte Teil ist von der Sahara bedeckt; die meisten Menschen leben in einem schmalen fruchtbaren Streifen an der Südgrenze. Benannt ist das Land nach dem Fluss Niger, der durch seinen Südwesten fließt, und dank großer Uranvorkommen gehört es zu den größten Uranproduzenten der Welt. Bei der menschlichen Entwicklung steht Niger in weltweiten Ranglisten regelmäßig ganz unten.",
    // NG
    "Nigeria is Africa's most populous country, home to over 200 million people and more than 500 distinct languages and ethnic groups, making it one of the world's most diverse nations. It is one of Africa's largest economies and a significant oil exporter, with a vibrant creative culture including Nollywood (the world's second-largest film industry by volume) and Afrobeats music that has gained enormous global influence. Nigeria's celebrated writers include Chinua Achebe and Nobel Prize laureate Wole Soyinka.":
      "Nigeria ist das bevölkerungsreichste Land Afrikas: Hier leben über 200 Millionen Menschen mit mehr als 500 Sprachen und Volksgruppen – eines der vielfältigsten Länder der Welt. Es ist eine der größten Volkswirtschaften Afrikas und ein wichtiger Ölexporteur, mit einer lebendigen Kreativszene: Nollywood ist nach Zahl der Filme die zweitgrößte Filmindustrie der Welt, und Afrobeats hat weltweit enormen Einfluss gewonnen. Zu Nigerias gefeierten Schriftstellern zählen Chinua Achebe und Nobelpreisträger Wole Soyinka.",
    // RW
    "Rwanda is a small, densely populated landlocked country in Central Africa that has undergone an extraordinary transformation following the 1994 genocide, in which an estimated 500,000 to 800,000 people, most of them Tutsi, were killed in about 100 days — one of history's swiftest mass atrocities. In the decades since, Rwanda has achieved remarkable political stability, rapid economic growth, and progressive environmental policies. Kigali, the capital, is consistently rated one of Africa's cleanest, safest, and most organized cities.":
      "Ruanda ist ein kleines, dicht besiedeltes Binnenland in Zentralafrika, das sich nach dem Völkermord von 1994 außergewöhnlich gewandelt hat: Damals wurden in etwa 100 Tagen schätzungsweise 500.000 bis 800.000 Menschen getötet, die meisten von ihnen Tutsi – eines der schnellsten Massenverbrechen der Geschichte. In den Jahrzehnten seitdem hat Ruanda bemerkenswerte politische Stabilität, rasches Wirtschaftswachstum und eine fortschrittliche Umweltpolitik erreicht. Die Hauptstadt Kigali gilt regelmäßig als eine der saubersten, sichersten und am besten organisierten Städte Afrikas.",
    // ST
    "São Tomé and Príncipe is a small island nation in the Gulf of Guinea and was uninhabited until Portuguese settlement in the 15th century made it one of Africa's first colonial outposts. The islands became a major sugar-producing center using enslaved labor and were a crucial node in the Atlantic slave trade. Today São Tomé and Príncipe is known for its rich biodiversity, its peaceful transition to multiparty democracy in 1990, and the production of high-quality fine-flavor cacao.":
      "São Tomé und Príncipe ist ein kleiner Inselstaat im Golf von Guinea. Die Inseln waren unbewohnt, bis Portugiesen sie im 15. Jahrhundert besiedelten und zu einem der ersten kolonialen Außenposten in Afrika machten. Mit der Arbeit Versklavter wurden sie zu einem großen Zentrum der Zuckerproduktion und zu einem wichtigen Knotenpunkt im atlantischen Sklavenhandel. Heute ist São Tomé und Príncipe bekannt für seine große Artenvielfalt, seinen friedlichen Übergang zur Mehrparteiendemokratie 1990 und hochwertigen Edelkakao.",
    // SN
    "Senegal is located on the westernmost tip of the African mainland and is one of West Africa's most stable and long-standing democracies. Known as the 'Gateway to Africa,' its capital Dakar was historically the administrative capital of French West Africa. Senegal's culture is celebrated for its traditional wrestling, its rich griot oral historian tradition, and internationally renowned artists like Youssou N'Dour.":
      "Der Senegal liegt an der westlichsten Spitze des afrikanischen Festlands und ist eine der stabilsten und ältesten Demokratien Westafrikas. Seine Hauptstadt Dakar, bekannt als „Tor nach Afrika“, war historisch die Verwaltungshauptstadt von Französisch-Westafrika. Gefeiert wird die Kultur des Senegal für das traditionelle Ringen, die reiche Tradition der Griots, der mündlichen Geschichtsbewahrer, und international bekannte Künstler wie Youssou N’Dour.",
    // SC
    "Seychelles is an archipelago of 115 islands in the Indian Ocean off East Africa, and is Africa's smallest sovereign country by both area and population. Long uninhabited, it was settled under French rule and later held by Britain before independence in 1976. Today it has the highest GDP per capita in Africa, driven by upmarket tourism and tuna fishing, and is celebrated for its biodiversity — including the giant Aldabra tortoise and the coco de mer palm, which produces the largest seed in the plant kingdom.":
      "Die Seychellen sind eine Inselgruppe aus 115 Inseln im Indischen Ozean vor Ostafrika und das kleinste souveräne Land Afrikas, nach Fläche wie nach Einwohnern. Lange unbewohnt, wurden sie unter französischer Herrschaft besiedelt und später von Großbritannien gehalten, bevor sie 1976 unabhängig wurden. Heute haben die Seychellen dank gehobenem Tourismus und Thunfischfang das höchste Pro-Kopf-BIP Afrikas und sind berühmt für ihre Artenvielfalt – etwa die Aldabra-Riesenschildkröte und die Seychellenpalme (Coco de Mer), die den größten Samen im Pflanzenreich hervorbringt.",
    // SL
    "Sierra Leone is a West African country with a history deeply intertwined with the transatlantic slave trade. Freetown, the capital, grew from a 1787 settlement for freed slaves from Britain and was founded in 1792 by Black settlers from Nova Scotia, and its name reflects that founding purpose. The country has extraordinary natural resources including diamonds, titanium, and bauxite, and was severely affected by a civil war from 1991 to 2002.":
      "Sierra Leone ist ein Land in Westafrika, dessen Geschichte eng mit dem transatlantischen Sklavenhandel verflochten ist. Die Hauptstadt Freetown („Freie Stadt“) ging aus einer Siedlung von 1787 für befreite Sklaven aus Großbritannien hervor und wurde 1792 von schwarzen Siedlern aus Nova Scotia gegründet; ihr Name erinnert an diesen Zweck. Das Land ist außergewöhnlich reich an Bodenschätzen wie Diamanten, Titan und Bauxit und litt schwer unter einem Bürgerkrieg von 1991 bis 2002.",
    // SO
    "Somalia occupies the Horn of Africa and has the longest coastline in mainland Africa, stretching more than 3,300 kilometers. Despite having a common language, culture, and religion shared across its population — unusual in a region of great ethnic diversity — Somalia was without a functioning central government from 1991 until 2012 and has experienced prolonged clan-based conflict. Somali culture has a rich tradition of poetry, and the country is sometimes called a 'nation of poets.'":
      "Somalia liegt am Horn von Afrika und hat mit mehr als 3.300 Kilometern die längste Küste des afrikanischen Festlands. Obwohl die Bevölkerung eine gemeinsame Sprache, Kultur und Religion teilt – ungewöhnlich in einer Region mit großer ethnischer Vielfalt –, hatte Somalia von 1991 bis 2012 keine funktionierende Zentralregierung und erlebte lange Konflikte zwischen Clans. Die somalische Kultur hat eine reiche Dichtungstradition, und das Land wird manchmal „Nation der Dichter“ genannt.",
    // ZA
    "South Africa is the southernmost country in Africa and one of the continent's most economically developed and culturally diverse nations. The country peacefully ended its apartheid system of racial segregation in 1994, holding its first fully democratic elections that year and electing Nelson Mandela as president. South Africa has extraordinary natural diversity spanning the Cape Floristic Region, Kruger National Park, and the Drakensberg Mountains, and is the only country to have built its own nuclear weapons and then voluntarily given them up.":
      "Südafrika ist das südlichste Land Afrikas und eines der wirtschaftlich am weitesten entwickelten und kulturell vielfältigsten Länder des Kontinents. 1994 beendete das Land friedlich die Apartheid, sein System der Rassentrennung: In jenem Jahr fanden die ersten vollständig demokratischen Wahlen statt, und Nelson Mandela wurde Präsident. Südafrika hat eine außergewöhnliche Naturvielfalt, von der Kapflorenregion über den Krüger-Nationalpark bis zu den Drakensbergen, und ist das einzige Land, das eigene Atomwaffen gebaut und dann freiwillig aufgegeben hat.",
    // SS
    "South Sudan is the world's newest internationally recognized country, gaining independence from Sudan in July 2011 following a 2005 peace agreement and a referendum in which 98.83% voted for independence. Despite significant oil reserves, it is one of the world's least developed nations and was quickly embroiled in a devastating civil war starting in 2013. Juba, the capital, sits on the Nile River and is a rapidly growing frontier city.":
      "Der Südsudan ist das jüngste international anerkannte Land der Welt: Im Juli 2011 wurde er vom Sudan unabhängig, nach einem Friedensabkommen von 2005 und einem Referendum, in dem 98,83 % für die Unabhängigkeit stimmten. Trotz großer Ölreserven gehört er zu den am wenigsten entwickelten Ländern der Welt und geriet ab 2013 schnell in einen verheerenden Bürgerkrieg. Die Hauptstadt Juba liegt am Nil und ist eine rasant wachsende Stadt im Aufbruch.",
    // SD
    "Sudan is the third-largest country in Africa and was the continent's largest until South Sudan seceded in 2011. Located in northeastern Africa, Sudan is home to more ancient pyramids than Egypt — the Nubian kingdoms at Meroe, Nuri, and El-Kurru have hundreds of smaller, steeper pyramids scattered across the desert. Sudan gained independence from British-Egyptian rule in 1956 and the Nile flows through the country from south to north.":
      "Der Sudan ist das drittgrößte Land Afrikas und war bis zur Abspaltung des Südsudan 2011 das größte des Kontinents. Im Nordosten Afrikas gelegen, hat der Sudan mehr antike Pyramiden als Ägypten: In den nubischen Königreichen bei Meroe, Nuri und El-Kurru stehen Hunderte kleinere, steilere Pyramiden verstreut in der Wüste. 1956 wurde der Sudan von der britisch-ägyptischen Herrschaft unabhängig, und der Nil durchfließt das Land von Süden nach Norden.",
    // TZ
    "Tanzania is one of East Africa's largest countries and home to some of the continent's most iconic landscapes and wildlife. Mount Kilimanjaro, Africa's highest peak, the Serengeti's annual wildebeest migration, and the Ngorongoro Crater are all within its borders. The semi-autonomous archipelago of Zanzibar, once a powerful independent sultanate and center of the Indian Ocean spice trade, merged with mainland Tanganyika to form Tanzania in 1964.":
      "Tansania ist eines der größten Länder Ostafrikas und hat einige der berühmtesten Landschaften und Tierwelten des Kontinents. Der Kilimandscharo, der höchste Berg Afrikas, die jährliche Gnuwanderung in der Serengeti und der Ngorongoro-Krater liegen alle innerhalb seiner Grenzen. Die halbautonome Inselgruppe Sansibar, einst ein mächtiges unabhängiges Sultanat und Zentrum des Gewürzhandels im Indischen Ozean, schloss sich 1964 mit dem Festland Tanganjika zu Tansania zusammen.",
    // TG
    "Togo is one of Africa's narrowest nations, stretching from the Gulf of Guinea in the south to Burkina Faso in the north. It was a German protectorate before being divided between France and Britain after World War I, with the French portion becoming independent Togo in 1960. Lomé, the capital, sits on the Atlantic coast and is known as one of West Africa's more pleasant and accessible cities.":
      "Togo ist eines der schmalsten Länder Afrikas und reicht vom Golf von Guinea im Süden bis nach Burkina Faso im Norden. Es war deutsches Schutzgebiet, bevor es nach dem Ersten Weltkrieg zwischen Frankreich und Großbritannien aufgeteilt wurde; der französische Teil wurde 1960 als Togo unabhängig. Die Hauptstadt Lomé liegt an der Atlantikküste und gilt als eine der angenehmeren und zugänglicheren Städte Westafrikas.",
    // TN
    "Tunisia is the northernmost country in Africa, with only about 145 kilometers of sea separating it from the Italian island of Sicily. The ancient Carthaginian civilization, a rival of Rome, was centered near modern-day Tunis. Tunisia was the birthplace of the Arab Spring in late 2010, when protests sparked a wave of revolutionary movements that spread across the Arab world.":
      "Tunesien ist das nördlichste Land Afrikas: Nur etwa 145 Kilometer Meer trennen es von der italienischen Insel Sizilien. Die antike Zivilisation Karthagos, eine Rivalin Roms, hatte ihr Zentrum nahe dem heutigen Tunis. Ende 2010 nahm in Tunesien der Arabische Frühling seinen Anfang: Proteste lösten eine Welle revolutionärer Bewegungen aus, die sich über die ganze arabische Welt ausbreitete.",
    // UG
    "Uganda is a landlocked East African country known as the 'Pearl of Africa' for its extraordinary natural beauty and biodiversity. The country is home to approximately half of the world's remaining mountain gorillas, and the source of the Nile River is at the northern end of Lake Victoria within Uganda. Kampala, the capital, is a rapidly growing city built across multiple hills and is one of East Africa's most dynamic urban centers.":
      "Uganda ist ein Binnenland in Ostafrika und wird wegen seiner außergewöhnlichen Naturschönheit und Artenvielfalt „Perle Afrikas“ genannt. Hier lebt etwa die Hälfte der verbliebenen Berggorillas der Welt, und die Quelle des Nils liegt am Nordende des Victoriasees in Uganda. Die Hauptstadt Kampala ist eine schnell wachsende Stadt auf mehreren Hügeln und eines der dynamischsten Zentren Ostafrikas.",
    // ZM
    "Zambia is a landlocked country in southern Africa, formerly known as Northern Rhodesia, which gained independence from Britain in 1964. It is named after the Zambezi River, one of Africa's great rivers and the site of Victoria Falls on the Zambia-Zimbabwe border — one of the world's most spectacular waterfalls. Zambia is a significant copper producer, and the Copperbelt region in the north was historically one of the world's richest copper deposits.":
      "Sambia ist ein Binnenland im südlichen Afrika, früher als Nordrhodesien bekannt, und wurde 1964 von Großbritannien unabhängig. Benannt ist es nach dem Sambesi, einem der großen Flüsse Afrikas, an dem an der Grenze zwischen Sambia und Simbabwe die Victoriafälle liegen – einer der spektakulärsten Wasserfälle der Welt. Sambia ist ein wichtiger Kupferproduzent, und der Copperbelt im Norden war historisch eine der reichsten Kupferlagerstätten der Welt.",
    // ZW
    "Zimbabwe is a landlocked country in southern Africa home to the ruins of Great Zimbabwe, a medieval stone city that at its peak housed up to 18,000 people and gave the country its name. Victoria Falls, shared with Zambia and one of the Seven Natural Wonders of the World, lies on its northwestern border. Once the 'breadbasket of Africa' for its agricultural productivity, Zimbabwe experienced severe economic difficulties in the 2000s and has been in a period of recovery since.":
      "Simbabwe ist ein Binnenland im südlichen Afrika. Hier liegen die Ruinen von Great Zimbabwe, einer mittelalterlichen Steinstadt, in der auf ihrem Höhepunkt bis zu 18.000 Menschen lebten und die dem Land seinen Namen gab. An der Nordwestgrenze liegen die Victoriafälle, die es sich mit Sambia teilt und die zu den Sieben Naturwundern der Welt zählen. Einst wegen seiner ertragreichen Landwirtschaft die „Kornkammer Afrikas“, geriet Simbabwe in den 2000er-Jahren in schwere wirtschaftliche Schwierigkeiten und erholt sich seitdem.",
    // AF
    "Afghanistan is a landlocked country at the crossroads of Central and South Asia, bordered by Pakistan, Iran, Turkmenistan, Uzbekistan, Tajikistan, and China. It has been at the center of geopolitical competition for centuries, often described as the 'Graveyard of Empires' for the many foreign powers who have attempted to subdue it. Afghanistan has extraordinary untapped mineral deposits, including lithium deposits that the Pentagon once compared to Bolivia's, along with significant iron, copper, gold, and rare earth minerals.":
      "Afghanistan ist ein Binnenland am Schnittpunkt von Zentral- und Südasien und grenzt an Pakistan, den Iran, Turkmenistan, Usbekistan, Tadschikistan und China. Seit Jahrhunderten steht es im Mittelpunkt geopolitischer Machtkämpfe und wird oft „Friedhof der Imperien“ genannt, nach den vielen fremden Mächten, die versucht haben, es zu unterwerfen. Afghanistan hat außergewöhnliche, bisher ungenutzte Bodenschätze, darunter Lithiumvorkommen, die das Pentagon einmal mit denen Boliviens verglich, dazu viel Eisen, Kupfer, Gold und Seltene Erden.",
    // AM
    "Armenia is a small landlocked country in the South Caucasus with one of the world's oldest continuous civilizations, and was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD. The country is home to some of the world's earliest Christian churches and monasteries, including Etchmiadzin Cathedral, and has a 6,000-year winemaking tradition evidenced by archaeological finds. Armenia has a deep cultural identity shaped significantly by the Armenian Genocide of 1915.":
      "Armenien ist ein kleines Binnenland im Südkaukasus mit einer der ältesten durchgehend bestehenden Zivilisationen der Welt. Als erstes Land der Welt machte es das Christentum zur Staatsreligion, traditionell auf das Jahr 301 n. Chr. datiert. Hier stehen einige der frühesten christlichen Kirchen und Klöster der Welt, darunter die Kathedrale von Etschmiadsin, und archäologische Funde belegen eine 6.000 Jahre alte Weinbautradition. Armeniens kulturelle Identität ist tief vom Völkermord an den Armeniern 1915 geprägt.",
    // AZ
    "Azerbaijan is a South Caucasian country bordering the Caspian Sea, Georgia, Russia, Iran, and Armenia, and is one of the oldest oil-producing regions in the world, with records of oil collection dating to the 10th century. Baku, the capital, is known for its striking contrast of medieval walls and winding old city lanes alongside futuristic modern architecture including the flame-shaped Flame Towers. The country is also home to Yanar Dag ('Burning Mountain'), a natural gas fire that burns constantly on a hillside near Baku.":
      "Aserbaidschan ist ein Land im Südkaukasus am Kaspischen Meer, grenzt an Georgien, Russland, den Iran und Armenien und ist eine der ältesten Ölregionen der Welt: Aufzeichnungen über die Ölgewinnung reichen bis ins 10. Jahrhundert zurück. Die Hauptstadt Baku ist bekannt für den markanten Kontrast zwischen mittelalterlichen Mauern und verwinkelten Altstadtgassen auf der einen und futuristischer Architektur wie den flammenförmigen Flame Towers auf der anderen Seite. Außerdem liegt hier der Yanar Dag („Brennender Berg“), ein Erdgasfeuer, das an einem Hang bei Baku ununterbrochen brennt.",
    // BD
    "Bangladesh is a South Asian country almost entirely surrounded by India, with a small border with Myanmar, and is one of the world's most densely populated countries, with more than 170 million people in an area only slightly larger than Greece. It achieved independence from Pakistan in 1971 following a liberation war. Bangladesh is the world's second-largest garment exporter and has made remarkable progress in poverty reduction, women's education, and reducing child mortality.":
      "Bangladesch ist ein Land in Südasien, das fast vollständig von Indien umgeben ist und nur eine kurze Grenze zu Myanmar hat. Es gehört zu den am dichtesten besiedelten Ländern der Welt: Mehr als 170 Millionen Menschen leben auf einer Fläche, die nur wenig größer als Griechenland ist. Nach einem Befreiungskrieg wurde es 1971 von Pakistan unabhängig. Bangladesch ist der zweitgrößte Bekleidungsexporteur der Welt und hat bemerkenswerte Fortschritte bei der Armutsbekämpfung, der Bildung von Frauen und der Senkung der Kindersterblichkeit gemacht.",
    // BT
    "Bhutan is a small Himalayan Buddhist kingdom between India and China, known for its unique philosophy of measuring national progress through 'Gross National Happiness' rather than purely economic indicators. It was one of the last countries in the world to introduce television and the internet, both in 1999. Bhutan is entirely carbon negative, absorbing far more carbon dioxide than it produces due to its vast protected forests, and conservation is central to national policy.":
      "Bhutan ist ein kleines buddhistisches Königreich im Himalaya zwischen Indien und China, bekannt für seine einzigartige Philosophie, den Fortschritt des Landes am „Bruttonationalglück“ zu messen statt nur an wirtschaftlichen Kennzahlen. Als eines der letzten Länder der Welt führte es Fernsehen und Internet ein, beides 1999. Bhutan ist vollständig CO₂-negativ: Dank seiner riesigen geschützten Wälder nimmt es weit mehr Kohlendioxid auf, als es ausstößt, und Naturschutz steht im Mittelpunkt seiner Politik.",
    // BN
    "Brunei is a small, wealthy sultanate on the island of Borneo in Southeast Asia, entirely surrounded by Malaysia except for its South China Sea coastline. It has one of the highest per-capita incomes in the world due to its substantial oil and natural gas reserves, and is governed by Sultan Hassanal Bolkiah, one of the world's longest-reigning monarchs. Brunei maintains Islamic law alongside civil law and is one of the few remaining absolute monarchies.":
      "Brunei ist ein kleines, reiches Sultanat auf der Insel Borneo in Südostasien, das bis auf seine Küste am Südchinesischen Meer vollständig von Malaysia umgeben ist. Dank großer Öl- und Erdgasreserven hat es eines der höchsten Pro-Kopf-Einkommen der Welt; regiert wird es von Sultan Hassanal Bolkiah, einem der am längsten regierenden Monarchen der Welt. In Brunei gilt islamisches Recht neben dem Zivilrecht, und es ist eine der wenigen verbliebenen absoluten Monarchien.",
    // KH
    "Cambodia is a Southeast Asian country home to Angkor Wat, the world's largest religious monument, a 12th-century Hindu temple complex later converted to Buddhism. The country suffered the devastating Khmer Rouge genocide from 1975 to 1979, during which an estimated 1.7 to 2.5 million people — roughly a quarter of the population — died from execution, starvation, disease, and forced labor. Cambodia has since rebuilt significantly and attracts millions of tourists to the magnificent temples of Angkor.":
      "Kambodscha ist ein Land in Südostasien, in dem Angkor Wat steht, das größte religiöse Bauwerk der Welt: eine hinduistische Tempelanlage aus dem 12. Jahrhundert, die später buddhistisch wurde. Von 1975 bis 1979 erlitt das Land den verheerenden Völkermord der Roten Khmer, bei dem schätzungsweise 1,7 bis 2,5 Millionen Menschen – etwa ein Viertel der Bevölkerung – durch Hinrichtungen, Hunger, Krankheiten und Zwangsarbeit starben. Seitdem hat Kambodscha viel wiederaufgebaut und zieht Millionen Touristen zu den prächtigen Tempeln von Angkor.",
    // CN
    "China is one of the world's two most populous countries and has the world's second-largest economy, home to one of history's longest continuous civilizations, with written records going back more than 3,000 years. The Great Wall, the Terracotta Army, the Forbidden City, and the Li River karst landscape are among its most iconic landmarks. China's 'Four Great Inventions' — paper, printing, gunpowder, and the compass — transformed human civilization worldwide, and the country has been a center of philosophical, scientific, and artistic achievement throughout recorded history.":
      "China ist eines der beiden bevölkerungsreichsten Länder der Welt, hat die zweitgrößte Volkswirtschaft der Welt und ist die Heimat einer der am längsten durchgehend bestehenden Zivilisationen der Geschichte, mit schriftlichen Zeugnissen aus mehr als 3.000 Jahren. Die Große Mauer, die Terrakotta-Armee, die Verbotene Stadt und die Karstlandschaft am Li-Fluss gehören zu seinen berühmtesten Wahrzeichen. Chinas „Vier große Erfindungen“ – Papier, Buchdruck, Schießpulver und Kompass – veränderten die Zivilisation weltweit, und das Land war in der gesamten überlieferten Geschichte ein Zentrum der Philosophie, Wissenschaft und Kunst.",
    // GE
    "Georgia is a country at the crossroads of Eastern Europe and Western Asia in the South Caucasus, bordered by Russia, Turkey, Armenia, and Azerbaijan. It is one of the world's oldest winemaking regions, with an 8,000-year tradition of fermenting wine in clay vessels called qvevri buried underground. Georgia adopted Christianity as its state religion in the 4th century AD and has one of the world's oldest and most distinctive alphabets, the Georgian script, dating to at least the 5th century.":
      "Georgien liegt im Südkaukasus am Schnittpunkt von Osteuropa und Westasien und grenzt an Russland, die Türkei, Armenien und Aserbaidschan. Es ist eine der ältesten Weinregionen der Welt, mit einer 8.000 Jahre alten Tradition, Wein in vergrabenen Tongefäßen, den Qvevri, zu vergären. Georgien machte das Christentum im 4. Jahrhundert n. Chr. zur Staatsreligion und hat eines der ältesten und eigenständigsten Alphabete der Welt, die georgische Schrift, die mindestens aus dem 5. Jahrhundert stammt.",
    // IN
    "India is the world's most populous country, home to one of history's oldest civilizations and extraordinary diversity in language, religion, culture, and geography — it has 22 officially recognized languages and hundreds more spoken across the subcontinent. It is the birthplace of four major world religions: Hinduism, Buddhism, Jainism, and Sikhism. India has the world's largest film industry by number of productions and has made fundamental contributions to mathematics, astronomy, medicine, and philosophy throughout history.":
      "Indien ist das bevölkerungsreichste Land der Welt, Heimat einer der ältesten Zivilisationen der Geschichte und von außergewöhnlicher Vielfalt in Sprache, Religion, Kultur und Landschaft: Es hat 22 offiziell anerkannte Sprachen, und auf dem Subkontinent werden Hunderte weitere gesprochen. Hier entstanden vier große Weltreligionen: Hinduismus, Buddhismus, Jainismus und Sikhismus. Indien hat nach Zahl der Produktionen die größte Filmindustrie der Welt und hat im Lauf der Geschichte grundlegende Beiträge zu Mathematik, Astronomie, Medizin und Philosophie geleistet.",
    // ID
    "Indonesia is the world's largest archipelago nation, consisting of more than 17,000 islands and home to the world's fourth-largest population. It spans a vast area straddling the equator in Southeast Asia and has extraordinary biodiversity including orangutans, Komodo dragons, Sumatran tigers, and pygmy elephants. Indonesia has the world's largest Muslim population, though it is not an Islamic state and officially recognizes six religions, and is home to a remarkable diversity of more than 700 languages.":
      "Indonesien ist der größte Inselstaat der Welt, mit mehr als 17.000 Inseln und der viertgrößten Bevölkerung der Welt. Es erstreckt sich über ein riesiges Gebiet beiderseits des Äquators in Südostasien und hat eine außergewöhnliche Artenvielfalt mit Orang-Utans, Komodowaranen, Sumatra-Tigern und Zwergelefanten. Indonesien hat die größte muslimische Bevölkerung der Welt, ist aber kein islamischer Staat und erkennt offiziell sechs Religionen an; außerdem werden hier mehr als 700 Sprachen gesprochen.",
    // JP
    "Japan is an island nation in the Pacific Ocean comprising four main islands plus more than 14,000 smaller ones, home to a society that uniquely blends ancient traditions with cutting-edge modernity. The Japanese imperial dynasty traditionally traces its line back to 660 BC and is the world's oldest continuous hereditary monarchy. Japan is famous for its cherry blossom festivals, tea ceremony, manga and anime, sushi, precision engineering, and has made profound contributions to global culture, design, and technology.":
      "Japan ist ein Inselstaat im Pazifik aus vier Hauptinseln und mehr als 14.000 kleineren Inseln, mit einer Gesellschaft, die alte Traditionen auf einzigartige Weise mit modernster Technik verbindet. Das japanische Kaiserhaus führt seine Linie traditionell bis 660 v. Chr. zurück und ist die älteste durchgehend bestehende Erbmonarchie der Welt. Japan ist berühmt für seine Kirschblütenfeste, die Teezeremonie, Manga und Anime, Sushi und präzise Ingenieurskunst und hat Kultur, Design und Technik weltweit tief geprägt.",
    // KZ
    "Kazakhstan is the world's largest landlocked country, a vast Central Asian nation spanning parts of both Europe and Asia, about the size of Western Europe. It was the last Soviet republic to declare independence in 1991 and has significant oil, natural gas, and mineral deposits that have driven rapid economic development. Astana, the capital since 1997, features striking futuristic architecture rising from the Kazakh steppe.":
      "Kasachstan ist das größte Binnenland der Welt, ein riesiges Land in Zentralasien mit Gebieten in Europa und Asien, etwa so groß wie Westeuropa. 1991 erklärte es als letzte Sowjetrepublik seine Unabhängigkeit; große Vorkommen an Öl, Erdgas und Mineralien sorgten seitdem für eine rasche wirtschaftliche Entwicklung. Astana, seit 1997 die Hauptstadt, beeindruckt mit futuristischer Architektur, die sich aus der kasachischen Steppe erhebt.",
    // KG
    "Kyrgyzstan is a small, mountainous Central Asian country where more than 90% of the territory lies above 1,500 meters in elevation. It is known for its spectacular alpine scenery, nomadic heritage, and one of the world's longest epic poems — the Manas — which runs to approximately 500,000 lines and is still recited by professional storytellers. Kyrgyzstan created the World Nomad Games, first held there in 2014, a celebration of traditional nomadic sports and culture from across Central Asia.":
      "Kirgisistan ist ein kleines, bergiges Land in Zentralasien, in dem mehr als 90 % des Gebiets über 1.500 Metern Höhe liegen. Bekannt ist es für seine spektakulären Hochgebirgslandschaften, sein Nomadenerbe und eines der längsten Epen der Welt, den Manas: rund 500.000 Verszeilen, die professionelle Erzähler noch heute vortragen. Kirgisistan rief die World Nomad Games ins Leben, die 2014 dort zum ersten Mal stattfanden – ein Fest der traditionellen Nomadensportarten und -kultur aus ganz Zentralasien.",
    // LA
    "Laos is the only landlocked country in Southeast Asia and one of the world's few remaining single-party communist states. During the Vietnam War era, Laos was the most heavily bombed country per capita in history, with over 2 million tonnes of ordnance dropped between 1964 and 1973. Despite this history, modern Laos is known for its Buddhist temple culture, the Mekong River, and the charming UNESCO-listed ancient capital Luang Prabang.":
      "Laos ist das einzige Binnenland Südostasiens und einer der wenigen verbliebenen kommunistischen Einparteienstaaten der Welt. Zur Zeit des Vietnamkriegs wurde Laos pro Kopf so stark bombardiert wie kein anderes Land in der Geschichte: Zwischen 1964 und 1973 fielen über 2 Millionen Tonnen Munition. Trotz dieser Geschichte ist das heutige Laos bekannt für seine buddhistische Tempelkultur, den Mekong und die bezaubernde alte Hauptstadt Luang Prabang, die zum UNESCO-Welterbe gehört.",
    // MY
    "Malaysia is a Southeast Asian country consisting of two distinct regions separated by the South China Sea — Peninsular Malaysia (bordering Thailand) and Malaysian Borneo. It is a multicultural melting pot of Malay, Chinese, Indian, and indigenous cultures, reflected in its extraordinarily diverse food, festivals, and languages. The Petronas Twin Towers in Kuala Lumpur were the world's tallest buildings from 1998 to 2004 and remain iconic symbols of Malaysia's rapid development.":
      "Malaysia ist ein Land in Südostasien aus zwei getrennten Teilen, zwischen denen das Südchinesische Meer liegt: der Malaiischen Halbinsel (an der Grenze zu Thailand) und dem malaysischen Teil Borneos. Malaiische, chinesische, indische und indigene Kulturen mischen sich hier, was sich in einer außergewöhnlich vielfältigen Küche, vielen Festen und Sprachen zeigt. Die Petronas Towers in Kuala Lumpur waren von 1998 bis 2004 die höchsten Gebäude der Welt und sind bis heute Symbole für Malaysias rasante Entwicklung.",
    // MV
    "The Maldives is an archipelago nation in the Indian Ocean south of India, consisting of 26 coral atolls and more than 1,000 individual coral islands. It is the world's lowest-lying country, with an average ground elevation of just 1.5 meters above sea level, making it acutely vulnerable to rising sea levels caused by climate change. The Maldives has developed a successful tourism economy centered on its legendary overwater bungalows, crystal-clear lagoons, and exceptional marine biodiversity.":
      "Die Malediven sind ein Inselstaat im Indischen Ozean südlich von Indien, bestehend aus 26 Korallenatollen und mehr als 1.000 einzelnen Koralleninseln. Sie sind das am tiefsten gelegene Land der Welt: Im Durchschnitt liegt der Boden nur 1,5 Meter über dem Meeresspiegel, weshalb der Anstieg des Meeresspiegels durch den Klimawandel sie akut bedroht. Die Malediven leben erfolgreich vom Tourismus, mit ihren legendären Wasserbungalows, kristallklaren Lagunen und einer außergewöhnlich artenreichen Unterwasserwelt.",
    // MN
    "Mongolia is a vast landlocked country in East Asia between Russia and China, and is the world's most sparsely populated sovereign state, with only about 3.5 million people spread across an area nearly three times the size of France. It was the center of the Mongol Empire under Genghis Khan in the 13th century, the largest contiguous land empire in history. A significant portion of Mongolia's population still maintains a semi-nomadic lifestyle, living seasonally in traditional portable dwellings called gers.":
      "Die Mongolei ist ein riesiges Binnenland in Ostasien zwischen Russland und China und der am dünnsten besiedelte souveräne Staat der Welt: Nur etwa 3,5 Millionen Menschen leben auf einer Fläche, die fast dreimal so groß ist wie Frankreich. Im 13. Jahrhundert war sie unter Dschingis Khan das Zentrum des Mongolischen Reiches, des größten zusammenhängenden Landreiches der Geschichte. Ein großer Teil der Bevölkerung lebt noch halbnomadisch und wohnt je nach Jahreszeit in traditionellen transportablen Zelten, den Jurten (Ger).",
    // MM
    "Myanmar (also known as Burma) is a Southeast Asian country with remarkable ethnic and cultural diversity, home to more than 135 distinct ethnic groups. Its ancient city of Bagan has more than 2,000 surviving Buddhist temples and pagodas spread across a plain of about 100 square kilometers, one of Asia's most extraordinary archaeological landscapes. Myanmar has a deeply complex modern political history and is navigating significant internal challenges.":
      "Myanmar (auch Birma oder Burma) ist ein Land in Südostasien mit bemerkenswerter ethnischer und kultureller Vielfalt: Hier leben mehr als 135 verschiedene Volksgruppen. In der alten Stadt Bagan stehen auf einer Ebene von etwa 100 Quadratkilometern mehr als 2.000 erhaltene buddhistische Tempel und Pagoden – eine der außergewöhnlichsten archäologischen Landschaften Asiens. Myanmar hat eine äußerst komplizierte jüngere politische Geschichte und steht vor großen inneren Herausforderungen.",
    // NP
    "Nepal is a small Himalayan country between India and China, home to eight of the world's ten highest mountain peaks, including Mount Everest at 8,849 meters. It is the birthplace of Siddhartha Gautama, the historical Buddha, born in Lumbini, traditionally around 563 BCE. Despite being one of Asia's poorest nations, Nepal attracts hundreds of thousands of trekkers and mountaineers every year drawn by its extraordinary Himalayan landscapes and spiritual heritage.":
      "Nepal ist ein kleines Land im Himalaya zwischen Indien und China. Hier stehen acht der zehn höchsten Berge der Welt, darunter der 8.849 Meter hohe Mount Everest. Nepal ist das Geburtsland von Siddhartha Gautama, dem historischen Buddha, der traditionell um 563 v. Chr. in Lumbini geboren wurde. Obwohl es zu den ärmsten Ländern Asiens gehört, zieht Nepal jedes Jahr Hunderttausende Trekker und Bergsteiger an, angelockt von seinen außergewöhnlichen Himalaya-Landschaften und seinem spirituellen Erbe.",
    // KP
    "North Korea (the Democratic People's Republic of Korea) occupies the northern half of the Korean Peninsula and operates as one of the world's most isolated and secretive states, governed by a single family dynasty — the Kim family — since its founding. The country declared itself a nuclear weapons state in 2005 and maintains one of the world's largest standing armies. Despite its isolation, North Korea has ancient Buddhist temples, the Paektu Mountain crater lake, and a highly developed domestic cultural tradition.":
      "Nordkorea (die Demokratische Volksrepublik Korea) liegt im Norden der Koreanischen Halbinsel und ist einer der abgeschottetsten und verschlossensten Staaten der Welt, seit seiner Gründung regiert von einer einzigen Familiendynastie, den Kims. 2005 erklärte sich das Land zur Atommacht, und es unterhält eine der größten stehenden Armeen der Welt. Trotz seiner Abschottung hat Nordkorea alte buddhistische Tempel, den Kratersee am Paektu-Berg und eine hoch entwickelte eigene Kulturtradition.",
    // PK
    "Pakistan is a South Asian country created from British India in 1947 as a homeland for South Asian Muslims during Partition. It is the world's second-most populous Muslim-majority country and has a complex ethnic tapestry including Punjabis, Pashtuns, Sindhis, and Baloch peoples. Pakistan is home to K2 (the world's second-highest mountain), the ancient Indus Valley city of Mohenjo-daro, and some of the most spectacular mountain scenery on Earth in the Karakoram and Hindu Kush ranges.":
      "Pakistan ist ein Land in Südasien, das 1947 bei der Teilung Britisch-Indiens als Heimat für die Muslime Südasiens entstand. Es ist das zweitbevölkerungsreichste Land mit muslimischer Mehrheit und hat ein vielschichtiges Gefüge von Volksgruppen, darunter Punjabis, Paschtunen, Sindhis und Belutschen. In Pakistan liegen der K2 (der zweithöchste Berg der Welt), die antike Stadt Mohenjo-Daro aus der Indus-Kultur und einige der spektakulärsten Berglandschaften der Erde im Karakorum und im Hindukusch.",
    // PH
    "The Philippines is a Southeast Asian archipelago of more than 7,600 islands, named after King Philip II of Spain, reflecting more than 300 years of Spanish colonial rule that ended in 1898. It is one of the world's largest English-speaking countries and has a culture uniquely blending indigenous, Malay, Spanish, and American influences. The Philippines has extraordinary marine biodiversity, with Palawan and the Tubbataha Reef sitting within the Coral Triangle, the global center of marine biodiversity.":
      "Die Philippinen sind ein Inselstaat in Südostasien aus mehr als 7.600 Inseln, benannt nach König Philipp II. von Spanien – ein Erbe von mehr als 300 Jahren spanischer Kolonialherrschaft, die 1898 endete. Sie gehören zu den größten englischsprachigen Ländern der Welt, und ihre Kultur verbindet auf einzigartige Weise indigene, malaiische, spanische und amerikanische Einflüsse. Die Philippinen haben eine außergewöhnliche Meeresartenvielfalt: Palawan und das Tubbataha-Riff liegen im Korallendreieck, dem weltweiten Zentrum der marinen Artenvielfalt.",
    // SG
    "Singapore is a city-state and island nation at the southern tip of the Malay Peninsula, one of the world's most prosperous countries and a major global hub for finance, trade, aviation, and logistics. Despite having no natural resources, Singapore has built a remarkable economy through strategic port management, manufacturing, and financial services. It is the world's most densely populated country after Monaco, with more than 6 million people in about 740 square kilometers.":
      "Singapur ist ein Stadtstaat und Inselstaat an der Südspitze der Malaiischen Halbinsel, eines der wohlhabendsten Länder der Welt und ein globales Zentrum für Finanzen, Handel, Luftfahrt und Logistik. Obwohl es keine Bodenschätze hat, hat Singapur mit einem klug geführten Hafen, Industrie und Finanzdienstleistungen eine bemerkenswerte Wirtschaft aufgebaut. Nach Monaco ist es das am dichtesten besiedelte Land der Welt: Mehr als 6 Millionen Menschen leben auf etwa 740 Quadratkilometern.",
    // LK
    "Sri Lanka is a teardrop-shaped island nation in the Indian Ocean off the southern tip of India, known as the 'Pearl of the Indian Ocean.' It has one of the oldest documented histories in Asia, with a chronicle of rulers, the Mahavamsa, that traditionally begins in the 6th century BCE. Sri Lanka is one of the world's leading tea exporters, famous for Ceylon tea, and has a rich Buddhist heritage with ancient cities such as Anuradhapura and Polonnaruwa, both UNESCO World Heritage Sites.":
      "Sri Lanka ist ein tropfenförmiger Inselstaat im Indischen Ozean vor der Südspitze Indiens, bekannt als „Perle des Indischen Ozeans“. Es hat eine der am längsten dokumentierten Geschichten Asiens: Die Herrscherchronik Mahavamsa beginnt traditionell im 6. Jahrhundert v. Chr. Sri Lanka gehört zu den führenden Teeexporteuren der Welt, ist berühmt für Ceylon-Tee und hat ein reiches buddhistisches Erbe mit alten Städten wie Anuradhapura und Polonnaruwa, die beide zum UNESCO-Welterbe gehören.",
    // KR
    "South Korea occupies the southern portion of the Korean Peninsula and has achieved one of the most dramatic economic transformations in history, going from one of the world's poorest nations after the 1950-53 Korean War to a high-income, technologically advanced society in a single generation. It is home to globally recognized companies including Samsung, LG, Hyundai, and Kia. South Korean pop culture — K-pop, K-drama, and films such as the Oscar-winning Parasite — has achieved extraordinary global reach.":
      "Südkorea liegt im Süden der Koreanischen Halbinsel und hat einen der dramatischsten wirtschaftlichen Aufstiege der Geschichte erlebt: Nach dem Koreakrieg 1950–53 eines der ärmsten Länder der Welt, wurde es innerhalb einer einzigen Generation zu einer wohlhabenden, technisch hoch entwickelten Gesellschaft. Hier sitzen weltbekannte Unternehmen wie Samsung, LG, Hyundai und Kia. Südkoreas Popkultur – K-Pop, K-Dramen und Filme wie der oscarprämierte „Parasite“ – hat eine außergewöhnliche weltweite Reichweite erreicht.",
    // TJ
    "Tajikistan is the smallest country in Central Asia by area, yet more than 90% of it is covered by mountains, including the Pamir range — often called the 'Roof of the World.' It is the poorest of the former Soviet Central Asian republics. Tajikistan is the only Persian-speaking former Soviet republic and has heritage closely tied to ancient Persian civilization; the Sogdian people, ancestors of modern Tajiks, played a major role on the Silk Road.":
      "Tadschikistan ist flächenmäßig das kleinste Land Zentralasiens, doch mehr als 90 % davon sind von Bergen bedeckt, darunter der Pamir, oft „Dach der Welt“ genannt. Es ist die ärmste der ehemaligen sowjetischen Republiken Zentralasiens. Tadschikistan ist die einzige persischsprachige ehemalige Sowjetrepublik, und sein Erbe ist eng mit der alten persischen Zivilisation verbunden: Die Sogdier, Vorfahren der heutigen Tadschiken, spielten an der Seidenstraße eine große Rolle.",
    // TH
    "Thailand is a Southeast Asian country known as the 'Land of Smiles' and is the only country in mainland Southeast Asia never to have been colonized by a European power. Bangkok, the capital, is one of the world's most visited cities, known for its ornate temples, vibrant street food culture, and famous floating markets. Thailand is a constitutional monarchy where the king holds deep cultural reverence, and has a strong Theravada Buddhist tradition.":
      "Thailand ist ein Land in Südostasien, bekannt als „Land des Lächelns“, und das einzige Land auf dem südostasiatischen Festland, das nie von einer europäischen Macht kolonisiert wurde. Die Hauptstadt Bangkok ist eine der meistbesuchten Städte der Welt, bekannt für ihre prunkvollen Tempel, ihre lebendige Streetfood-Kultur und berühmte schwimmende Märkte. Thailand ist eine konstitutionelle Monarchie, in der der König tief verehrt wird, und hat eine starke Tradition des Theravada-Buddhismus.",
    // TW
    "Taiwan, officially the Republic of China, is an island state off the southeast coast of mainland China. The ROC government relocated to Taiwan in 1949 after losing the Chinese Civil War, and the island has since grown into a prosperous, high-tech democracy. Its political status is disputed — the People's Republic of China claims it as a province — but it functions as a self-governing state with its own military, currency and elections. Taiwan is the world's leading producer of advanced semiconductors and is known for its night markets, dramatic mountain scenery and vibrant civil society.":
      "Taiwan, offiziell Republik China, ist ein Inselstaat vor der Südostküste des chinesischen Festlands. Die Regierung der Republik China zog 1949 nach ihrer Niederlage im Chinesischen Bürgerkrieg nach Taiwan, und die Insel hat sich seitdem zu einer wohlhabenden Hightech-Demokratie entwickelt. Ihr politischer Status ist umstritten – die Volksrepublik China beansprucht sie als Provinz –, doch Taiwan funktioniert als selbstverwalteter Staat mit eigener Armee, eigener Währung und eigenen Wahlen. Taiwan ist der weltweit führende Hersteller modernster Halbleiter und bekannt für seine Nachtmärkte, spektakuläre Berglandschaften und eine lebendige Zivilgesellschaft.",
    // TL
    "Timor-Leste (East Timor) is one of the world's newest countries, gaining independence in 2002 after 24 years of Indonesian occupation following Portugal's withdrawal from its former colony. Located on the eastern half of the island of Timor in Southeast Asia, it is one of only two predominantly Roman Catholic nations in Asia. Timor-Leste has significant offshore oil and gas reserves and is home to remarkable coral reef systems in the Coral Triangle.":
      "Osttimor (Timor-Leste) ist eines der jüngsten Länder der Welt: Es wurde 2002 unabhängig, nach 24 Jahren indonesischer Besatzung, die auf den Rückzug Portugals aus seiner früheren Kolonie gefolgt war. Es liegt auf der Osthälfte der Insel Timor in Südostasien und ist eines von nur zwei überwiegend römisch-katholischen Ländern Asiens. Osttimor hat große Öl- und Gasvorkommen vor der Küste und bemerkenswerte Korallenriffe im Korallendreieck.",
    // TM
    "Turkmenistan is a Central Asian country bordered by Kazakhstan, Uzbekistan, Afghanistan, Iran, and the Caspian Sea, and is one of the world's most isolated and authoritarian states. It holds the world's fourth-largest natural gas reserves and uses this wealth to provide heavily subsidized utilities and fuel to citizens. The country is home to the Darvaza gas crater — a natural gas field reportedly set alight in 1971 that still burns today, nicknamed the 'Door to Hell.'":
      "Turkmenistan ist ein Land in Zentralasien, grenzt an Kasachstan, Usbekistan, Afghanistan, den Iran und das Kaspische Meer und ist einer der abgeschottetsten und autoritärsten Staaten der Welt. Es hat die viertgrößten Erdgasreserven der Welt und nutzt diesen Reichtum, um seinen Bürgern Strom, Wasser, Gas und Treibstoff stark subventioniert anzubieten. Im Land liegt der Gaskrater von Darvaza – ein Erdgasfeld, das Berichten zufolge 1971 angezündet wurde und bis heute brennt, Spitzname „Tor zur Hölle“.",
    // UZ
    "Uzbekistan is a double-landlocked Central Asian country that was the heartland of the ancient Silk Road, the trade network connecting China to the Mediterranean world. Cities like Samarkand and Bukhara were among the medieval world's greatest centers of Islamic scholarship, architecture, and commerce, with breathtaking tilework that rivals anything on Earth. Uzbekistan is also the birthplace of medieval mathematician al-Khwarizmi, from whose name the word 'algorithm' is ultimately derived.":
      "Usbekistan ist ein doppelter Binnenstaat in Zentralasien und war das Herzland der alten Seidenstraße, des Handelsnetzes, das China mit dem Mittelmeerraum verband. Städte wie Samarkand und Buchara gehörten zu den größten Zentren islamischer Gelehrsamkeit, Baukunst und des Handels der mittelalterlichen Welt, mit atemberaubenden Fliesenarbeiten, die ihresgleichen suchen. Usbekistan ist auch die Heimat des mittelalterlichen Mathematikers al-Chwarizmi, von dessen Namen sich letztlich das Wort „Algorithmus“ ableitet.",
    // VN
    "Vietnam is a Southeast Asian country stretching 1,650 kilometers along the eastern Indochinese Peninsula with an extraordinarily long and varied coastline. Despite centuries of Chinese rule, French colonization, and a devastating war with American involvement that ended in 1975, Vietnam has maintained a strong and distinct cultural identity. Since the Doi Moi economic reforms of 1986, Vietnam has become one of Asia's fastest-growing economies, transforming from an agricultural society to a major manufacturing and export hub.":
      "Vietnam ist ein Land in Südostasien, das sich über 1.650 Kilometer entlang der Ostseite der Indochinesischen Halbinsel erstreckt, mit einer außergewöhnlich langen und abwechslungsreichen Küste. Trotz jahrhundertelanger chinesischer Herrschaft, französischer Kolonialzeit und eines verheerenden Kriegs mit amerikanischer Beteiligung, der 1975 endete, hat Vietnam eine starke, eigenständige kulturelle Identität bewahrt. Seit den Doi-Moi-Wirtschaftsreformen von 1986 ist Vietnam eine der am schnellsten wachsenden Volkswirtschaften Asiens und hat sich von einer Agrargesellschaft zu einem großen Produktions- und Exportstandort entwickelt.",
    // BH
    "Bahrain is a small island nation in the Persian Gulf and in 1932 made the first oil discovery in the Gulf outside Iran. It was the site of the ancient Dilmun civilization, one of the ancient world's great trading centers, and has been a regional hub for commerce and pearl diving for thousands of years. Bahrain is often considered one of the most socially liberal Gulf monarchies and has a cosmopolitan, diverse population.":
      "Bahrain ist ein kleiner Inselstaat im Persischen Golf, in dem 1932 der erste Ölfund am Golf außerhalb des Iran gelang. Hier lag die antike Dilmun-Kultur, eines der großen Handelszentren der Antike, und seit Jahrtausenden ist Bahrain ein regionales Zentrum für Handel und Perlentaucherei. Bahrain gilt oft als eine der gesellschaftlich liberalsten Monarchien am Golf und hat eine weltoffene, vielfältige Bevölkerung.",
    // IR
    "Iran, historically known as Persia, is home to one of the world's oldest continuous civilizations with a history spanning more than 5,000 years, including some of antiquity's greatest empires such as the Achaemenid Empire under Cyrus the Great. It is the world's largest Shia Muslim-majority country and has about 30 UNESCO World Heritage Sites including Persepolis, the ceremonial capital of the ancient Persian Empire. Iran holds the world's second-largest natural gas reserves and some of its largest oil reserves.":
      "Der Iran, historisch als Persien bekannt, ist die Heimat einer der ältesten durchgehend bestehenden Zivilisationen der Welt mit einer über 5.000-jährigen Geschichte, darunter einige der größten Reiche der Antike wie das Achämenidenreich unter Kyros dem Großen. Er ist das größte Land der Welt mit schiitischer Mehrheit und hat rund 30 UNESCO-Welterbestätten, darunter Persepolis, die zeremonielle Hauptstadt des alten Perserreichs. Der Iran besitzt die zweitgrößten Erdgasreserven der Welt und einige der größten Ölreserven.",
    // IQ
    "Iraq is located in the Fertile Crescent of western Asia, in the region of ancient Mesopotamia — the 'land between the rivers' of the Tigris and Euphrates — widely regarded as a cradle of civilization, where some of the earliest known writing, law codes and cities emerged. The ancient city of Babylon was one of the ancient world's most magnificent metropolises. Iraq holds the world's fifth-largest proven oil reserves and has extraordinary archaeological heritage including the ancient Sumerian city of Ur.":
      "Der Irak liegt im Fruchtbaren Halbmond Westasiens, im Gebiet des antiken Mesopotamien – des „Zweistromlands“ an Euphrat und Tigris –, das weithin als eine Wiege der Zivilisation gilt: Hier entstanden einige der frühesten bekannten Schriften, Gesetzessammlungen und Städte. Die antike Stadt Babylon war eine der prächtigsten Metropolen der Alten Welt. Der Irak hat die fünftgrößten nachgewiesenen Ölreserven der Welt und ein außergewöhnliches archäologisches Erbe, darunter die antike sumerische Stadt Ur.",
    // IL
    "Israel is a small Middle Eastern country on the eastern shore of the Mediterranean Sea, established in 1948 as the world's only Jewish-majority state and the historical homeland of the Jewish people. Jerusalem, its proclaimed capital, is one of the world's oldest continuously inhabited cities and is sacred to Judaism, Christianity, and Islam. Israel has developed one of the world's most innovative technology sectors, often called 'Silicon Wadi,' with more startup companies per capita than almost any other nation.":
      "Israel ist ein kleines Land im Nahen Osten an der Ostküste des Mittelmeers, 1948 gegründet als einziger Staat der Welt mit jüdischer Mehrheit und historische Heimat des jüdischen Volkes. Jerusalem, die von Israel ausgerufene Hauptstadt, ist eine der ältesten durchgehend bewohnten Städte der Welt und Judentum, Christentum und Islam heilig. Israel hat einen der innovativsten Technologiesektoren der Welt, oft „Silicon Wadi“ genannt, mit mehr Start-ups pro Kopf als fast jedes andere Land.",
    // JO
    "Jordan is a small Arab kingdom in the heart of the Middle East, home to Petra — the ancient Nabataean city carved into rose-red sandstone cliffs — one of the world's most spectacular archaeological sites and one of the New Seven Wonders of the World. The Dead Sea on Jordan's western border is the lowest land on Earth, about 440 meters below sea level and still falling, and its hypersaline waters allow bathers to float effortlessly. Jordan has been a relatively stable center in a volatile region and hosts millions of refugees.":
      "Jordanien ist ein kleines arabisches Königreich im Herzen des Nahen Ostens. Hier liegt Petra – die antike Stadt der Nabatäer, gemeißelt in rosarote Sandsteinfelsen –, eine der spektakulärsten archäologischen Stätten der Welt und eines der neuen sieben Weltwunder. Das Tote Meer an Jordaniens Westgrenze ist der tiefste Punkt der Landfläche der Erde, etwa 440 Meter unter dem Meeresspiegel und weiter sinkend; in seinem extrem salzhaltigen Wasser treibt man mühelos. Jordanien ist ein relativ stabiler Pol in einer unruhigen Region und hat Millionen Geflüchtete aufgenommen.",
    // KW
    "Kuwait is a small emirate in the northwestern Persian Gulf with some of the world's largest proven oil reserves. It was occupied by Iraq in 1990 and liberated by a US-led coalition in the 1991 Gulf War, an event that shaped modern Middle Eastern geopolitics. Kuwait has used its oil wealth to develop generous social services for its citizens, including free healthcare, education, and no personal income tax.":
      "Kuwait ist ein kleines Emirat im Nordwesten des Persischen Golfs mit einigen der größten nachgewiesenen Ölreserven der Welt. 1990 wurde es vom Irak besetzt und im Golfkrieg 1991 von einer Koalition unter Führung der USA befreit – ein Ereignis, das die moderne Geopolitik des Nahen Ostens prägte. Mit seinem Ölreichtum finanziert Kuwait großzügige Sozialleistungen für seine Bürger, darunter kostenlose Gesundheitsversorgung und Bildung, und es gibt keine Einkommensteuer.",
    // LB
    "Lebanon is a small country on the eastern Mediterranean coast with an extraordinarily diverse cultural heritage shaped by Phoenician, Greek, Roman, Arab, Crusader, Ottoman, and French influences. Once called the 'Switzerland of the Middle East' for its banking sector and cosmopolitan lifestyle, Beirut was a major regional cultural and commercial center. Lebanon is home to the ancient cedars of Lebanon, celebrated in the Bible and depicted prominently on the national flag and coat of arms.":
      "Der Libanon ist ein kleines Land an der Ostküste des Mittelmeers mit einem außergewöhnlich vielfältigen Kulturerbe, geprägt von phönizischen, griechischen, römischen, arabischen, osmanischen und französischen Einflüssen und denen der Kreuzfahrer. Wegen seines Bankwesens und seines weltoffenen Lebensstils wurde das Land einst „Schweiz des Nahen Ostens“ genannt, und Beirut war ein bedeutendes kulturelles und wirtschaftliches Zentrum der Region. Im Libanon wachsen die uralten Libanon-Zedern, die schon in der Bibel gepriesen werden und groß auf der Nationalflagge und im Wappen zu sehen sind.",
    // OM
    "Oman is located on the southeastern corner of the Arabian Peninsula with coastlines on the Arabian Sea and Gulf of Oman, and is one of the oldest independent states in the Arab world with a seafaring and trading tradition stretching back 5,000 years. The Sultan of Oman has historically pursued a carefully balanced foreign policy, maintaining good relations across regional political divides. Oman is known for its beautiful wadis, ancient forts, and frankincense production from the southern Dhofar region.":
      "Oman liegt an der Südostecke der Arabischen Halbinsel mit Küsten am Arabischen Meer und am Golf von Oman und ist einer der ältesten unabhängigen Staaten der arabischen Welt, mit einer 5.000 Jahre alten Tradition in Seefahrt und Handel. Der Sultan von Oman verfolgt traditionell eine sorgfältig ausbalancierte Außenpolitik und pflegt gute Beziehungen über die politischen Gräben der Region hinweg. Oman ist bekannt für seine schönen Wadis, alte Festungen und den Weihrauch aus der südlichen Region Dhofar.",
    // PS
    "Palestine refers to the Palestinian territories of the West Bank and the Gaza Strip, home to a population of around 5 million Palestinians. The region has deep historical and religious significance to Judaism, Christianity, and Islam — Jerusalem contains some of the most sacred sites for all three faiths. The Palestinian Authority, established following the 1993 Oslo Accords, exercises limited self-governance in parts of the West Bank.":
      "Palästina bezeichnet die palästinensischen Gebiete Westjordanland und Gazastreifen, in denen rund 5 Millionen Palästinenser leben. Die Region hat für Judentum, Christentum und Islam tiefe historische und religiöse Bedeutung – in Jerusalem liegen einige der heiligsten Stätten aller drei Religionen. Die Palästinensische Autonomiebehörde, gegründet nach den Osloer Abkommen von 1993, übt in Teilen des Westjordanlands eine begrenzte Selbstverwaltung aus.",
    // QA
    "Qatar is a small peninsula in the Persian Gulf with one of the world's highest per-capita incomes, driven by its enormous natural gas reserves — the world's third-largest. It is home to Al Jazeera, one of the world's most widely watched international news networks, launched in 1996. Qatar hosted the 2022 FIFA World Cup, becoming the first Arab and Muslim-majority country to host the tournament, a milestone of major cultural significance.":
      "Katar ist eine kleine Halbinsel im Persischen Golf mit einem der höchsten Pro-Kopf-Einkommen der Welt, dank enormer Erdgasreserven – der drittgrößten der Welt. Hier sitzt Al Jazeera, einer der meistgesehenen internationalen Nachrichtensender der Welt, gestartet 1996. Katar war 2022 Gastgeber der FIFA-WM und damit das erste arabische und mehrheitlich muslimische Land, das das Turnier ausrichtete – ein Meilenstein von großer kultureller Bedeutung.",
    // SA
    "Saudi Arabia is the largest country in the Middle East and the birthplace of Islam, home to its two holiest cities — Mecca and Medina — which together receive millions of Muslim pilgrims every year for the Hajj and Umrah. The country holds the world's second-largest proven oil reserves and is the world's largest oil exporter, making it a central player in global energy markets. Saudi Arabia is governed as an absolute monarchy by the Al Saud royal family and is undergoing significant social and economic reform.":
      "Saudi-Arabien ist das größte Land des Nahen Ostens und das Ursprungsland des Islam: Hier liegen seine beiden heiligsten Städte, Mekka und Medina, in die jedes Jahr Millionen muslimischer Pilger zum Haddsch und zur Umra kommen. Das Land hat die zweitgrößten nachgewiesenen Ölreserven der Welt und ist der größte Ölexporteur der Welt, was es zu einem zentralen Akteur auf den globalen Energiemärkten macht. Saudi-Arabien ist eine absolute Monarchie unter der Königsfamilie Al Saud und durchläuft tiefgreifende gesellschaftliche und wirtschaftliche Reformen.",
    // SY
    "Syria is one of the oldest inhabited regions in the world, home to some of humanity's earliest permanent settlements, and Damascus is often cited as the world's oldest continuously inhabited city. The country has extraordinary historical heritage, including the ancient cities of Aleppo, Palmyra, and Bosra, all UNESCO World Heritage Sites. Syria experienced a devastating civil war from 2011 until the fall of Bashar al-Assad in December 2024, which caused immense destruction to its people and to irreplaceable archaeological sites.":
      "Syrien ist eine der ältesten bewohnten Regionen der Welt mit einigen der frühesten dauerhaften Siedlungen der Menschheit, und Damaskus gilt oft als älteste durchgehend bewohnte Stadt der Welt. Das Land hat ein außergewöhnliches historisches Erbe, darunter die antiken Städte Aleppo, Palmyra und Bosra, die alle zum UNESCO-Welterbe gehören. Von 2011 bis zum Sturz Baschar al-Assads im Dezember 2024 erlebte Syrien einen verheerenden Bürgerkrieg, der unermessliches Leid über die Menschen brachte und unersetzliche archäologische Stätten zerstörte.",
    // TR
    "Turkey is a transcontinental country bridging Europe and Asia, with most of its territory on the Anatolian Peninsula. Istanbul, its largest city, was historically known as Constantinople and served as the imperial capital of both the Byzantine and Ottoman Empires for over a millennium. Turkey is home to extraordinary natural and archaeological wonders including Cappadocia's surreal rock formations, the ancient Greek city of Ephesus, and the Hagia Sophia.":
      "Die Türkei ist ein Land auf zwei Kontinenten, das Europa und Asien verbindet; der größte Teil ihres Gebiets liegt auf der Halbinsel Anatolien. Istanbul, ihre größte Stadt, hieß früher Konstantinopel und war über ein Jahrtausend lang Hauptstadt des Byzantinischen und des Osmanischen Reiches. In der Türkei gibt es außergewöhnliche Natur- und Kulturwunder wie die surrealen Felsformationen Kappadokiens, die antike griechische Stadt Ephesos und die Hagia Sophia.",
    // AE
    "The United Arab Emirates is a federation of seven emirates on the southeastern Arabian Peninsula that has transformed from a collection of small fishing and pearl-diving communities into one of the world's wealthiest nations in barely five decades, driven by oil revenues and economic diversification. Dubai is home to the Burj Khalifa, the world's tallest building, and has become a global hub for aviation, finance, tourism, and international business. Abu Dhabi, the capital emirate, holds the majority of the federation's oil wealth.":
      "Die Vereinigten Arabischen Emirate sind eine Föderation aus sieben Emiraten im Südosten der Arabischen Halbinsel. In kaum fünf Jahrzehnten wurden aus kleinen Fischer- und Perlentaucherdörfern dank Öleinnahmen und einer breiter aufgestellten Wirtschaft eines der reichsten Länder der Welt. In Dubai steht der Burj Khalifa, das höchste Gebäude der Welt, und die Stadt ist ein globales Zentrum für Luftfahrt, Finanzen, Tourismus und internationale Geschäfte. Abu Dhabi, das Hauptstadt-Emirat, besitzt den Großteil des Ölreichtums der Föderation.",
    // YE
    "Yemen is located at the southern tip of the Arabian Peninsula where the Red Sea meets the Gulf of Aden, and is home to some of the Arabian Peninsula's oldest human settlements. The ancient city of Sana'a, the capital, features distinctive tower houses decorated with geometric plasterwork and is a UNESCO World Heritage Site. Yemen is one of the Arab world's poorest nations and the island of Socotra — part of Yemen — is sometimes called the 'Galápagos of the Indian Ocean' for its extraordinary endemic biodiversity.":
      "Der Jemen liegt an der Südspitze der Arabischen Halbinsel, wo das Rote Meer auf den Golf von Aden trifft, und hat einige der ältesten menschlichen Siedlungen der Arabischen Halbinsel. Die uralte Hauptstadt Sanaa ist bekannt für ihre markanten Turmhäuser mit geometrischem Stuckschmuck und gehört zum UNESCO-Welterbe. Der Jemen ist eines der ärmsten Länder der arabischen Welt; die jemenitische Insel Sokotra wird wegen ihrer außergewöhnlichen endemischen Artenvielfalt manchmal „Galápagos des Indischen Ozeans“ genannt.",
    // AG
    "Antigua and Barbuda is a twin-island Caribbean nation said to have 365 beaches — one for each day of the year — and for hosting Antigua Sailing Week, one of the world's most celebrated regattas. The island of Antigua was a major British Royal Navy base in the 18th century, with English Harbour preserving the historic dockyard where Admiral Horatio Nelson was stationed. The country gained independence from Britain in 1981.":
      "Antigua und Barbuda ist ein Karibikstaat aus zwei Inseln, der angeblich 365 Strände hat – einen für jeden Tag des Jahres – und die Antigua Sailing Week ausrichtet, eine der berühmtesten Regatten der Welt. Die Insel Antigua war im 18. Jahrhundert ein wichtiger Stützpunkt der britischen Royal Navy; in English Harbour ist die historische Werft erhalten, auf der Admiral Horatio Nelson stationiert war. 1981 wurde das Land von Großbritannien unabhängig.",
    // AR
    "Argentina is the second-largest country in South America, stretching from the subtropical north down to sub-Antarctic Patagonia and Tierra del Fuego. Buenos Aires, the capital, is a cosmopolitan city strongly influenced by European immigration and known for its tango music and dance, vibrant cultural scene, and world-class restaurants. Argentina has won the FIFA World Cup three times and produced celebrated writers including Jorge Luis Borges.":
      "Argentinien ist das zweitgrößte Land Südamerikas und reicht vom subtropischen Norden bis ins subantarktische Patagonien und nach Feuerland. Die Hauptstadt Buenos Aires ist eine weltoffene, stark von europäischer Einwanderung geprägte Stadt, bekannt für den Tango als Musik und Tanz, eine lebendige Kulturszene und Spitzenrestaurants. Argentinien hat dreimal die FIFA-WM gewonnen und gefeierte Schriftsteller wie Jorge Luis Borges hervorgebracht.",
    // BS
    "The Bahamas is an archipelago of about 700 islands and 2,400 cays in the Atlantic Ocean north of Cuba, and is the site of Christopher Columbus's first landfall in the Americas on October 12, 1492. Today the Bahamas is one of the Caribbean's most prosperous nations, with tourism and offshore financial services as its main economic pillars. Its turquoise waters, coral reefs, and marine life make it a world-class scuba diving and sailing destination.":
      "Die Bahamas sind eine Inselgruppe aus etwa 700 Inseln und 2.400 Cays im Atlantik nördlich von Kuba; hier betrat Christoph Kolumbus am 12. Oktober 1492 zum ersten Mal amerikanischen Boden. Heute gehören die Bahamas zu den wohlhabendsten Ländern der Karibik, mit Tourismus und Offshore-Finanzdienstleistungen als wichtigsten Wirtschaftszweigen. Türkisfarbenes Wasser, Korallenriffe und eine reiche Meereswelt machen sie zu einem erstklassigen Ziel zum Tauchen und Segeln.",
    // BB
    "Barbados is the easternmost island in the Caribbean and is widely credited as the birthplace of rum — production from molasses began on Barbadian sugar plantations in the 17th century. The island was continuously under British rule from 1625 until independence in 1966, making it one of the most stable British colonial territories. In 2021, Barbados transitioned from a constitutional monarchy to a republic, with Rihanna — its most famous daughter — named a National Hero.":
      "Barbados ist die östlichste Insel der Karibik und gilt weithin als Geburtsort des Rums: Im 17. Jahrhundert begann man auf den Zuckerplantagen der Insel, ihn aus Melasse herzustellen. Von 1625 bis zur Unabhängigkeit 1966 stand die Insel durchgehend unter britischer Herrschaft und war damit eine der stabilsten britischen Kolonien. 2021 wurde Barbados von einer konstitutionellen Monarchie zur Republik, und Rihanna – die berühmteste Tochter der Insel – wurde zur Nationalheldin ernannt.",
    // BZ
    "Belize is the only Central American country with English as its official language and has extraordinary natural and cultural heritage. The Mesoamerican Barrier Reef, the second-longest coral reef in the world, runs along its entire Caribbean coastline. Belize also contains a remarkable concentration of ancient Maya sites scattered throughout its jungles, including the great city of Caracol, and gained independence from Britain (as British Honduras) in 1981.":
      "Belize ist das einzige Land Mittelamerikas mit Englisch als Amtssprache und hat ein außergewöhnliches Natur- und Kulturerbe. Das Mesoamerikanische Barriereriff, das zweitlängste Korallenriff der Welt, verläuft entlang seiner gesamten Karibikküste. Außerdem liegen in den Dschungeln von Belize bemerkenswert viele antike Maya-Stätten, darunter die große Stadt Caracol, und 1981 wurde das frühere Britisch-Honduras von Großbritannien unabhängig.",
    // BO
    "Bolivia is a landlocked South American country with one of the world's highest and most isolated seats of government — La Paz, the administrative capital, sits at over 3,600 meters above sea level. The country has the world's largest salt flat, Salar de Uyuni (10,582 sq km), which becomes the world's largest natural mirror when flooded with a thin film of water. Bolivia also holds the world's largest known lithium resources, a metal critical for electric vehicle batteries.":
      "Bolivien ist ein Binnenland in Südamerika mit einem der höchstgelegenen und abgelegensten Regierungssitze der Welt: La Paz, die Verwaltungshauptstadt, liegt über 3.600 Meter über dem Meeresspiegel. Im Land liegt die größte Salzpfanne der Welt, der Salar de Uyuni (10.582 km²), der zum größten natürlichen Spiegel der Welt wird, wenn ihn ein dünner Wasserfilm bedeckt. Bolivien hat außerdem die größten bekannten Lithiumvorkommen der Welt, eines Metalls, das für die Akkus von Elektroautos entscheidend ist.",
    // BR
    "Brazil is the largest country in South America and the fifth-largest in the world, home to the Amazon Rainforest — the world's largest tropical rainforest — which contains roughly 10% of all species on Earth. Brazil has one of the world's most diverse populations, shaped by Indigenous, African, Portuguese, and subsequent immigrant heritage from around the world. It is renowned for its Carnival festival, passionate football culture, and the music genres of samba and bossa nova.":
      "Brasilien ist das größte Land Südamerikas und das fünftgrößte der Welt. Hier liegt der Amazonas-Regenwald – der größte tropische Regenwald der Welt –, in dem rund 10 % aller Arten der Erde leben. Brasilien hat eine der vielfältigsten Bevölkerungen der Welt, geprägt vom Erbe der Indigenen, Afrikaner und Portugiesen und späterer Einwanderer aus aller Welt. Berühmt ist es für den Karneval, seine leidenschaftliche Fußballkultur und die Musikstile Samba und Bossa Nova.",
    // CA
    "Canada is the second-largest country in the world by total area, spanning six time zones from the Atlantic to the Pacific to the Arctic Ocean. It is a bilingual nation with English and French as official languages, reflecting its complex colonial history and the distinct heritage of its Francophone population, particularly in Quebec. Canada is known for its vast and diverse natural landscapes, multicultural cities, and a universal healthcare system.":
      "Kanada ist nach Gesamtfläche das zweitgrößte Land der Welt und erstreckt sich über sechs Zeitzonen zwischen Atlantik, Pazifik und Arktischem Ozean. Es ist ein zweisprachiges Land mit Englisch und Französisch als Amtssprachen – ein Spiegel seiner komplexen Kolonialgeschichte und des eigenen Erbes seiner französischsprachigen Bevölkerung, besonders in Québec. Kanada ist bekannt für seine riesigen, vielfältigen Naturlandschaften, multikulturelle Städte und ein Gesundheitssystem für alle.",
    // CL
    "Chile is a long, narrow country stretching approximately 4,300 kilometers along South America's western coast, from the world's driest non-polar desert in the north to Patagonian glaciers and Cape Horn in the south. The Atacama Desert in northern Chile is so dry that in some areas no rainfall has ever been recorded. Easter Island (Rapa Nui), famous for its mysterious moai statues carved by the Rapa Nui people, is a Chilean Pacific territory.":
      "Chile ist ein langes, schmales Land, das sich rund 4.300 Kilometer entlang der Westküste Südamerikas erstreckt, von der trockensten nichtpolaren Wüste der Welt im Norden bis zu den Gletschern Patagoniens und Kap Hoorn im Süden. Die Atacama-Wüste im Norden Chiles ist so trocken, dass in manchen Gegenden noch nie Regen gemessen wurde. Die Osterinsel (Rapa Nui), berühmt für die rätselhaften Moai-Statuen, die das Volk der Rapa Nui schuf, ist ein chilenisches Gebiet im Pazifik.",
    // CO
    "Colombia is the only South American country with coastlines on both the Caribbean Sea and the Pacific Ocean, situated in the continent's northwestern corner. It is the world's top producer of emeralds and also produces significant coal, oil, and the world-famous Colombian coffee. Colombia has more bird species (over 1,900) than any other country on Earth, making it a premier destination for birdwatchers.":
      "Kolumbien liegt im Nordwesten Südamerikas und ist das einzige Land des Kontinents mit Küsten am Karibischen Meer und am Pazifik. Es ist der größte Smaragdproduzent der Welt, fördert außerdem viel Kohle und Öl und baut den weltberühmten kolumbianischen Kaffee an. Kolumbien hat mehr Vogelarten (über 1.900) als jedes andere Land der Erde und ist damit ein Top-Ziel für Vogelbeobachter.",
    // CR
    "Costa Rica is a Central American country celebrated for its pioneering environmental policies and extraordinary biodiversity, protecting more than 25% of its territory in national parks, wildlife refuges, and biological reserves. It abolished its military in 1948 and has since channeled resources into education and healthcare. Costa Rica generates the vast majority of its electricity from renewable sources, primarily hydropower, wind, and geothermal energy from its chain of active volcanoes.":
      "Costa Rica ist ein Land in Mittelamerika, gefeiert für seine wegweisende Umweltpolitik und außergewöhnliche Artenvielfalt: Mehr als 25 % seines Gebiets stehen als Nationalparks, Wildschutzgebiete und biologische Reservate unter Schutz. 1948 schaffte es seine Armee ab und steckt die Mittel seitdem in Bildung und Gesundheit. Costa Rica erzeugt den allergrößten Teil seines Stroms aus erneuerbaren Quellen, vor allem aus Wasserkraft, Wind und Erdwärme aus seiner Kette aktiver Vulkane.",
    // CU
    "Cuba is the largest island in the Caribbean Sea, known internationally for its preserved classic American cars from the 1950s, hand-rolled cigars, rum, and vibrant music and dance traditions including salsa, son cubano, and mambo. The country has been governed by a communist government since the Cuban Revolution of 1959. Despite economic challenges, Cuba has an unusually high number of doctors per capita and has developed a significant pharmaceutical and medical biotechnology sector.":
      "Kuba ist die größte Insel der Karibik und international bekannt für seine erhaltenen amerikanischen Oldtimer aus den 1950er-Jahren, handgerollte Zigarren, Rum und eine lebendige Musik- und Tanztradition mit Salsa, Son Cubano und Mambo. Seit der Kubanischen Revolution 1959 wird das Land kommunistisch regiert. Trotz wirtschaftlicher Probleme hat Kuba ungewöhnlich viele Ärzte pro Kopf und eine bedeutende Pharma- und Medizin-Biotechnologiebranche aufgebaut.",
    // DM
    "Dominica is known as the 'Nature Isle of the Caribbean' for its lush, volcanic landscape, hot springs, and some of the last well-preserved primary rainforest in the Eastern Caribbean. Not to be confused with the Dominican Republic, Dominica is home to the Kalinago people — descendants of the island's pre-Columbian inhabitants — who maintain their own territory on the island's eastern coast. The island has a growing eco-tourism industry.":
      "Dominica ist wegen seiner üppigen Vulkanlandschaft, heißer Quellen und einiger der letzten gut erhaltenen Primärregenwälder der östlichen Karibik als „Naturinsel der Karibik“ bekannt. Nicht zu verwechseln mit der Dominikanischen Republik: Auf Dominica leben die Kalinago – Nachkommen der vorkolumbischen Bewohner der Insel –, die an der Ostküste ein eigenes Gebiet verwalten. Der Ökotourismus auf der Insel wächst.",
    // DO
    "The Dominican Republic shares the island of Hispaniola with Haiti and its capital, Santo Domingo, founded by Bartholomew Columbus in 1496, is the oldest continuously inhabited European settlement in the Americas. It is the most visited country in the Caribbean, with large resort areas along its northern and eastern coasts. Santo Domingo is home to the Cathedral of Santa María la Menor (1512), the oldest cathedral in the Americas.":
      "Die Dominikanische Republik teilt sich die Insel Hispaniola mit Haiti. Ihre Hauptstadt Santo Domingo, 1496 von Bartolomeo Kolumbus gegründet, ist die älteste durchgehend bewohnte europäische Siedlung in Amerika. Sie ist das meistbesuchte Land der Karibik, mit großen Ferienanlagen an der Nord- und Ostküste. In Santo Domingo steht die Kathedrale Santa María la Menor (1512), die älteste Kathedrale Amerikas.",
    // EC
    "Ecuador is a small country on South America's northwestern coast named after the equator that runs through its territory. It is considered one of the world's most biodiverse countries by land area, and the Galápagos Islands — an Ecuadorian archipelago 1,000 kilometers offshore — are where Charles Darwin developed key insights that led to his theory of natural selection. Ecuador was the first country to enshrine the legal rights of nature in its national constitution, in 2008.":
      "Ecuador ist ein kleines Land an der Nordwestküste Südamerikas, benannt nach dem Äquator, der durch sein Gebiet verläuft. Gemessen an seiner Fläche gilt es als eines der artenreichsten Länder der Welt, und auf den Galápagosinseln – einem ecuadorianischen Archipel 1.000 Kilometer vor der Küste – gewann Charles Darwin wichtige Erkenntnisse, die zu seiner Theorie der natürlichen Selektion führten. Als erstes Land der Welt schrieb Ecuador 2008 Rechte der Natur in seine Verfassung.",
    // SV
    "El Salvador is the smallest and most densely populated country in Central America and the only one without a Caribbean coastline. It is known for its surf culture along the Pacific coast, the ancient Maya village of Joya de Cerén (preserved by volcanic ash and called the 'Pompeii of the Americas'), and its chain of active volcanoes. El Salvador became the first country in the world to adopt Bitcoin as legal tender in 2021, though it dropped that status in 2025.":
      "El Salvador ist das kleinste und am dichtesten besiedelte Land Mittelamerikas und das einzige ohne Karibikküste. Bekannt ist es für seine Surfkultur an der Pazifikküste, das antike Maya-Dorf Joya de Cerén (unter Vulkanasche erhalten und „Pompeji Amerikas“ genannt) und seine Kette aktiver Vulkane. 2021 führte El Salvador als erstes Land der Welt Bitcoin als gesetzliches Zahlungsmittel ein, gab diesen Status 2025 aber wieder auf.",
    // GD
    "Grenada, the 'Spice Isle,' is famous for its nutmeg and mace, along with cinnamon, cloves, and ginger. This small Caribbean island gained independence from Britain in 1974. St George's, the capital, with its horseshoe-shaped harbor ringed by colorful colonial buildings and overlooked by a French fort, is widely considered one of the most beautiful harbor towns in the Caribbean.":
      "Grenada, die „Gewürzinsel“, ist berühmt für Muskatnuss und Macis sowie Zimt, Nelken und Ingwer. Die kleine Karibikinsel wurde 1974 von Großbritannien unabhängig. Die Hauptstadt St. George’s mit ihrem hufeisenförmigen Hafen, umringt von bunten Kolonialbauten und überragt von einem französischen Fort, gilt als eine der schönsten Hafenstädte der Karibik.",
    // GT
    "Guatemala is the most populous country in Central America and was the heartland of the ancient Maya civilization, which built cities with sophisticated astronomical observatories and developed one of the few fully developed writing systems in the pre-Columbian Americas. The Maya Long Count calendar, whose great cycle ended in December 2012, attracted global attention that year. The colonial capital Antigua Guatemala is a UNESCO World Heritage Site.":
      "Guatemala ist das bevölkerungsreichste Land Mittelamerikas und war das Kernland der antiken Maya-Zivilisation, die Städte mit ausgeklügelten astronomischen Observatorien baute und eines der wenigen voll entwickelten Schriftsysteme im vorkolumbischen Amerika schuf. Der Maya-Kalender der Langen Zählung, dessen großer Zyklus im Dezember 2012 endete, erregte in jenem Jahr weltweit Aufmerksamkeit. Die alte Kolonialhauptstadt Antigua Guatemala ist UNESCO-Welterbe.",
    // GY
    "Guyana is the only English-speaking country in South America, sharing borders with Venezuela, Brazil, and Suriname, and was formerly British Guiana before independence in 1966. More than 80% of its territory is covered by tropical rainforest, among the most intact in South America. The discovery of major offshore oil reserves in 2015 has made Guyana one of the world's fastest-growing economies.":
      "Guyana ist das einzige englischsprachige Land Südamerikas, grenzt an Venezuela, Brasilien und Suriname und hieß bis zur Unabhängigkeit 1966 Britisch-Guayana. Mehr als 80 % des Landes sind von tropischem Regenwald bedeckt, der zu den unberührtesten Südamerikas gehört. Seit 2015 große Ölvorkommen vor der Küste entdeckt wurden, gehört Guyana zu den am schnellsten wachsenden Volkswirtschaften der Welt.",
    // HT
    "Haiti occupies the western third of Hispaniola in the Caribbean and in 1804 became the first Black republic in the world and the first nation established through a successful slave revolt — the Haitian Revolution inspired abolitionists worldwide. Haiti has a rich culture deeply connected to West African traditions, with Haitian Creole spoken nationwide and Vodou practiced alongside Roman Catholicism. Despite significant challenges, it has a vibrant artistic tradition including internationally recognized painting and sculpture.":
      "Haiti liegt im westlichen Drittel der Karibikinsel Hispaniola und wurde 1804 die erste schwarze Republik der Welt und der erste Staat, der aus einem erfolgreichen Sklavenaufstand hervorging – die Haitianische Revolution inspirierte Gegner der Sklaverei auf der ganzen Welt. Haiti hat eine reiche Kultur, die eng mit westafrikanischen Traditionen verbunden ist: Im ganzen Land wird haitianisches Kreolisch gesprochen, und Vodou wird neben dem römisch-katholischen Glauben praktiziert. Trotz großer Schwierigkeiten hat Haiti eine lebendige Kunsttradition, darunter international anerkannte Malerei und Bildhauerei.",
    // HN
    "Honduras is a Central American country with coastlines on the Caribbean Sea and the Pacific, home to Copán — one of the most important archaeological sites of the ancient Maya, known for its elaborately carved stelae and hieroglyphic stairway. The Bay Islands off the Caribbean coast are renowned for scuba diving due to their position on the Mesoamerican Barrier Reef. Honduras is one of Central America's most biodiverse countries.":
      "Honduras ist ein Land in Mittelamerika mit Küsten am Karibischen Meer und am Pazifik. Hier liegt Copán – eine der wichtigsten archäologischen Stätten der antiken Maya, bekannt für kunstvoll gemeißelte Stelen und eine Hieroglyphentreppe. Die Islas de la Bahía vor der Karibikküste sind bei Tauchern berühmt, weil sie am Mesoamerikanischen Barriereriff liegen. Honduras ist eines der artenreichsten Länder Mittelamerikas.",
    // JM
    "Jamaica is a small Caribbean island that has had a cultural influence on the world far exceeding its size. It is the birthplace of reggae music, popularized globally by Bob Marley, and of Rastafarianism. Jamaica has produced some of history's greatest sprinters, including Usain Bolt who set world records at the 2009 World Championships, and gained independence from Britain in 1962. The island is known for its Blue Mountains, vibrant markets, and jerk cuisine.":
      "Jamaika ist eine kleine Karibikinsel, deren kultureller Einfluss auf die Welt weit über ihre Größe hinausgeht. Hier entstanden der Reggae, den Bob Marley weltweit bekannt machte, und die Rastafari-Bewegung. Jamaika hat einige der größten Sprinter der Geschichte hervorgebracht, darunter Usain Bolt, der bei der Leichtathletik-WM 2009 Weltrekorde aufstellte, und wurde 1962 von Großbritannien unabhängig. Bekannt ist die Insel für ihre Blue Mountains, lebendige Märkte und die würzige Jerk-Küche.",
    // MX
    "Mexico is one of the world's largest countries by area, located in southern North America, and Mexico City — built on the ancient Aztec capital Tenochtitlan — is one of the Western Hemisphere's largest and most historic cities. Mexico was the center of major pre-Columbian civilizations including the Aztec Empire and the Maya, and today is the world's largest silver producer. Its culinary tradition has been recognized by UNESCO as Intangible Cultural Heritage of Humanity.":
      "Mexiko ist eines der flächenmäßig größten Länder der Welt und liegt im Süden Nordamerikas. Mexiko-Stadt – erbaut auf der alten Aztekenhauptstadt Tenochtitlan – ist eine der größten und geschichtsträchtigsten Städte der westlichen Hemisphäre. Mexiko war das Zentrum großer vorkolumbischer Zivilisationen wie des Aztekenreichs und der Maya und ist heute der größte Silberproduzent der Welt. Seine Küche hat die UNESCO als immaterielles Kulturerbe der Menschheit anerkannt.",
    // NI
    "Nicaragua is the largest country in Central America by area, known as the 'Land of Lakes and Volcanoes' for its dramatic landscape. Lake Nicaragua is famous for its bull sharks, which swim up the San Juan River from the Caribbean Sea, leaping its rapids like salmon. Nicaragua gained independence from Spain in 1821 and was the site of significant revolutionary conflict in the late 1970s and 1980s.":
      "Nicaragua ist flächenmäßig das größte Land Mittelamerikas und wird wegen seiner spektakulären Landschaft „Land der Seen und Vulkane“ genannt. Der Nicaraguasee ist berühmt für seine Bullenhaie, die vom Karibischen Meer den Río San Juan hinaufschwimmen und dabei wie Lachse über seine Stromschnellen springen. Nicaragua wurde 1821 von Spanien unabhängig und war Ende der 1970er- und in den 1980er-Jahren Schauplatz schwerer revolutionärer Konflikte.",
    // PA
    "Panama is located at the narrow isthmus connecting North and South America and is home to the Panama Canal, one of the world's most important engineering achievements, connecting the Pacific and Atlantic Oceans and handling around 5% of global trade. The canal was completed in 1914 and transferred to Panamanian sovereignty in 1999. Panama has extraordinary biodiversity, with more bird species than the continental United States and Canada combined.":
      "Panama liegt auf der schmalen Landenge zwischen Nord- und Südamerika. Hier verläuft der Panamakanal, eine der bedeutendsten Ingenieursleistungen der Welt: Er verbindet Pazifik und Atlantik und wickelt rund 5 % des Welthandels ab. Der Kanal wurde 1914 fertiggestellt und 1999 an Panama übergeben. Panama hat eine außergewöhnliche Artenvielfalt, mit mehr Vogelarten als das US-Festland und Kanada zusammen.",
    // PY
    "Paraguay is a landlocked South American country bordered by Argentina, Brazil, and Bolivia, and is one of only two landlocked countries on the continent. Despite its landlocked status, it is a major electricity exporter from the Itaipú Dam, one of the world's largest hydroelectric power plants. Paraguay is notable for being the only country in the Americas where most of the population speaks an indigenous language, Guaraní, which is official alongside Spanish.":
      "Paraguay ist ein Binnenland in Südamerika, grenzt an Argentinien, Brasilien und Bolivien und ist eines von nur zwei Binnenländern des Kontinents. Trotzdem ist es ein großer Stromexporteur – dank des Itaipú-Staudamms mit einem der größten Wasserkraftwerke der Welt. Bemerkenswert ist Paraguay als einziges Land Amerikas, in dem die Mehrheit der Bevölkerung eine indigene Sprache spricht: Guaraní, das neben Spanisch Amtssprache ist.",
    // PE
    "Peru is located in western South America and was the center of the Inca Empire, the largest empire in pre-Columbian America, which at its peak stretched from present-day Colombia to Chile. Machu Picchu, the 15th-century Inca citadel perched at 2,430 meters in the Andes, is one of the world's most visited and photographed archaeological sites. Peru has extraordinary ecological diversity spanning the Andes mountains, the Amazon jungle (covering over 60% of the country), and a coastal desert.":
      "Peru liegt im Westen Südamerikas und war das Zentrum des Inkareichs, des größten Reiches im vorkolumbischen Amerika, das sich auf seinem Höhepunkt vom heutigen Kolumbien bis nach Chile erstreckte. Machu Picchu, die Inka-Zitadelle aus dem 15. Jahrhundert auf 2.430 Metern Höhe in den Anden, ist eine der meistbesuchten und meistfotografierten archäologischen Stätten der Welt. Peru hat eine außergewöhnliche ökologische Vielfalt: die Anden, den Amazonas-Regenwald (über 60 % des Landes) und eine Küstenwüste.",
    // KN
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere by both area and population, a twin-island Caribbean nation in the Lesser Antilles. Saint Kitts was Britain's first Caribbean colony, established in 1623, and served as the base for subsequent colonization of other islands. The country gained independence in 1983 and Brimstone Hill Fortress — a UNESCO World Heritage Site — stands as an impressive reminder of the colonial era.":
      "St. Kitts und Nevis ist nach Fläche und Einwohnerzahl der kleinste souveräne Staat der westlichen Hemisphäre, ein Karibikstaat aus zwei Inseln in den Kleinen Antillen. St. Kitts war 1623 Großbritanniens erste Kolonie in der Karibik und diente als Ausgangspunkt für die Kolonisierung weiterer Inseln. 1983 wurde das Land unabhängig; die Festung Brimstone Hill – UNESCO-Welterbe – erinnert eindrucksvoll an die Kolonialzeit.",
    // LC
    "Saint Lucia is a Caribbean island nation sometimes called 'Helen of the West Indies' because it was fought over so intensely that it changed hands between Britain and France fourteen times. The Pitons — two dramatic volcanic spires rising from the sea on the island's southwestern coast — are a UNESCO World Heritage Site. Saint Lucia is known for its rum production, jazz festival, and one of the highest densities of Nobel Prize winners per capita of any country in the world.":
      "St. Lucia ist ein Inselstaat in der Karibik, der manchmal „Helena der Westindischen Inseln“ genannt wird: So erbittert wurde um ihn gekämpft, dass er vierzehnmal zwischen Großbritannien und Frankreich den Besitzer wechselte. Die Pitons – zwei spektakuläre Vulkankegel, die an der Südwestküste aus dem Meer ragen – sind UNESCO-Welterbe. St. Lucia ist bekannt für seinen Rum, sein Jazzfestival und eine der höchsten Dichten an Nobelpreisträgern pro Kopf weltweit.",
    // VC
    "Saint Vincent and the Grenadines is a Caribbean island nation consisting of the main island of Saint Vincent and 32 smaller Grenadine islands and cays. The Grenadines — including Bequia and the Tobago Cays — are among the Caribbean's most sought-after sailing destinations. Saint Vincent is home to La Soufrière, an active volcano that erupted dramatically in 2021, and is one of the Caribbean's leading producers of arrowroot.":
      "St. Vincent und die Grenadinen ist ein Inselstaat in der Karibik aus der Hauptinsel St. Vincent und 32 kleineren Inseln und Cays der Grenadinen. Die Grenadinen – darunter Bequia und die Tobago Cays – gehören zu den begehrtesten Segelrevieren der Karibik. Auf St. Vincent liegt La Soufrière, ein aktiver Vulkan, der 2021 heftig ausbrach, und das Land ist einer der führenden Produzenten von Pfeilwurz in der Karibik.",
    // SR
    "Suriname is the smallest sovereign country in South America by area and the only South American country where Dutch is the official language, a legacy of its colonial history as Dutch Guiana. More than 90% of its territory is covered by tropical rainforest, one of the most intact such ecosystems in the world. Paramaribo, the capital, has a historic inner city of Dutch colonial wooden architecture that is a UNESCO World Heritage Site.":
      "Suriname ist flächenmäßig das kleinste souveräne Land Südamerikas und das einzige des Kontinents mit Niederländisch als Amtssprache, ein Erbe seiner Kolonialgeschichte als Niederländisch-Guayana. Mehr als 90 % seines Gebiets sind von tropischem Regenwald bedeckt, einem der unberührtesten Ökosysteme dieser Art weltweit. Die Hauptstadt Paramaribo hat eine historische Innenstadt mit niederländischer Holzarchitektur aus der Kolonialzeit, die zum UNESCO-Welterbe gehört.",
    // TT
    "Trinidad and Tobago is a twin-island Caribbean nation just off the northeastern coast of Venezuela and is the birthplace of two distinctive cultural contributions. Trinidad is the origin of the steelpan, the national instrument developed in the 1930s and 1940s from oil drums. It is also the birthplace of Caribbean Carnival as it developed, with Trinidad's annual Carnival renowned worldwide for its elaborate masquerade bands and calypso and soca music.":
      "Trinidad und Tobago ist ein Karibikstaat aus zwei Inseln direkt vor der Nordostküste Venezuelas, und von hier stammen zwei besondere kulturelle Beiträge. Auf Trinidad entstand die Steelpan, das Nationalinstrument, das in den 1930er- und 1940er-Jahren aus Ölfässern entwickelt wurde. Außerdem ist Trinidad die Wiege des karibischen Karnevals, wie er sich entwickelt hat: Der jährliche Karneval der Insel ist weltberühmt für seine aufwendig kostümierten Maskengruppen und für Calypso- und Soca-Musik.",
    // US
    "The United States of America is the world's third- or fourth-largest country by area, depending on how it is measured, and the third-most-populous, a federal republic of 50 states that declared independence from Britain in 1776. It has been the world's largest economy for over a century and has dominated global political, military, and cultural influence in the modern era. The United States has made profound contributions to global science, technology, literature, music, and film, and hosts the world's most prestigious universities and research institutions.":
      "Die Vereinigten Staaten von Amerika sind je nach Messweise das dritt- oder viertgrößte Land der Welt und das drittbevölkerungsreichste, eine Bundesrepublik aus 50 Bundesstaaten, die 1776 ihre Unabhängigkeit von Großbritannien erklärte. Seit über einem Jahrhundert sind sie die größte Volkswirtschaft der Welt und haben in der Moderne die Welt politisch, militärisch und kulturell geprägt wie kein anderes Land. Die USA haben Wissenschaft, Technik, Literatur, Musik und Film weltweit tief beeinflusst, und hier stehen die renommiertesten Universitäten und Forschungseinrichtungen der Welt.",
    // UY
    "Uruguay is the second-smallest country in South America and is regularly ranked among Latin America's most democratic, transparent, and socially progressive nations. It legalized same-sex marriage in 2013, three years after Argentina, and was the first country in the world to fully legalize recreational cannabis (2013). Uruguay has a strong tradition of public education dating to the 19th century and a high level of human development relative to its regional neighbors.":
      "Uruguay ist das zweitkleinste Land Südamerikas und zählt regelmäßig zu den demokratischsten, transparentesten und gesellschaftlich fortschrittlichsten Ländern Lateinamerikas. 2013 legalisierte es die gleichgeschlechtliche Ehe, drei Jahre nach Argentinien, und war das erste Land der Welt, das Cannabis als Genussmittel vollständig legalisierte (2013). Uruguay hat eine starke Tradition öffentlicher Bildung, die bis ins 19. Jahrhundert zurückreicht, und einen im Vergleich zu seinen Nachbarn hohen Entwicklungsstand.",
    // VE
    "Venezuela is located on the northern coast of South America and has the world's largest proven oil reserves, though managing this wealth has been a central challenge throughout its modern history. The country is home to Angel Falls (Salto Ángel), the world's highest uninterrupted waterfall at 979 meters, located in the Canaima National Park in the tepui highlands. Venezuela has an extraordinary ecological range encompassing the Andes, the Orinoco River delta, Caribbean beaches, and the unique table-top tepui mountains.":
      "Venezuela liegt an der Nordküste Südamerikas und hat die größten nachgewiesenen Ölreserven der Welt, doch der Umgang mit diesem Reichtum war in seiner gesamten jüngeren Geschichte eine zentrale Herausforderung. Hier liegt der Salto Ángel, mit 979 Metern der höchste ununterbrochene Wasserfall der Welt, im Nationalpark Canaima im Hochland der Tepuis. Venezuela hat eine außergewöhnliche ökologische Bandbreite: die Anden, das Orinoco-Delta, Karibikstrände und die einzigartigen Tafelberge, die Tepuis.",
    // AU
    "Australia is the world's sixth-largest country by area and the only nation that covers a whole continental mainland, a vast land with ecological diversity from tropical rainforests to scorching deserts to temperate forests. It is home to unique wildlife such as kangaroos, koalas and wombats, and to the platypus and echidnas, the world's only egg-laying mammals. The Great Barrier Reef, stretching 2,300 kilometers along the Queensland coast, is the world's largest coral reef system.":
      "Australien ist flächenmäßig das sechstgrößte Land der Welt und das einzige, das ein ganzes Kontinentalfestland umfasst – ein riesiges Land mit Landschaften von tropischen Regenwäldern über glühend heiße Wüsten bis zu Wäldern der gemäßigten Zone. Hier leben einzigartige Tiere wie Kängurus, Koalas und Wombats sowie Schnabeltier und Ameisenigel, die einzigen Eier legenden Säugetiere der Welt. Das Great Barrier Reef, das sich 2.300 Kilometer entlang der Küste von Queensland erstreckt, ist das größte Korallenriffsystem der Welt.",
    // FJ
    "Fiji is a South Pacific archipelago of more than 330 islands, of which about 110 are permanently inhabited, located northeast of New Zealand. The country is known for its crystal-clear lagoons, vibrant coral reefs, and a culture of warm hospitality centered around the greeting 'bula' (life, health, and happiness). Fiji has a diverse population of indigenous Fijians and Indo-Fijians descended from laborers brought by British colonial authorities, and has been independent since 1970.":
      "Fidschi ist eine Inselgruppe im Südpazifik nordöstlich von Neuseeland mit mehr als 330 Inseln, von denen etwa 110 dauerhaft bewohnt sind. Bekannt ist das Land für kristallklare Lagunen, farbenprächtige Korallenriffe und eine herzliche Gastfreundschaft rund um den Gruß „Bula“ (Leben, Gesundheit und Glück). Fidschi hat eine vielfältige Bevölkerung aus indigenen Fidschianern und Indo-Fidschianern, den Nachkommen von Arbeitern, die die britische Kolonialverwaltung ins Land holte, und ist seit 1970 unabhängig.",
    // KI
    "Kiribati (pronounced 'Kiribas') is a Pacific island nation spanning three island groups across the central Pacific and is the world's only country to straddle all four hemispheres — north, south, east, and west. Its 32 atolls and one raised coral island are spread across an ocean area larger than India. Kiribati faces an existential threat from rising sea levels, with most of its land just one to two meters above sea level.":
      "Kiribati (ausgesprochen „Kiribas“) ist ein Inselstaat aus drei Inselgruppen im zentralen Pazifik und das einzige Land der Welt, das auf allen vier Halbkugeln liegt – Nord, Süd, Ost und West. Seine 32 Atolle und eine gehobene Koralleninsel verteilen sich über eine Meeresfläche, die größer ist als Indien. Kiribati ist durch den steigenden Meeresspiegel in seiner Existenz bedroht: Der größte Teil des Landes liegt nur ein bis zwei Meter über dem Meer.",
    // MH
    "The Marshall Islands is an archipelago of 1,156 islands and islets in the central Pacific and was the site of multiple US nuclear weapons tests from 1946 to 1958, including the Castle Bravo test in 1954 — the largest US nuclear test ever conducted, more than 1,000 times the power of the Hiroshima bomb. The nation gained independence from US administration in 1986. Like Kiribati, the Marshall Islands faces a severe existential threat from rising sea levels.":
      "Die Marshallinseln sind eine Inselgruppe aus 1.156 Inseln und Inselchen im zentralen Pazifik. Von 1946 bis 1958 testeten die USA hier zahlreiche Atomwaffen, darunter 1954 Castle Bravo – der stärkste Atomtest der USA überhaupt, mehr als 1.000-mal so stark wie die Hiroshima-Bombe. 1986 wurde das Land von der US-Verwaltung unabhängig. Wie Kiribati sind die Marshallinseln durch den steigenden Meeresspiegel ernsthaft in ihrer Existenz bedroht.",
    // FM
    "The Federated States of Micronesia is an island group of 607 islands in the western Pacific, organized into four states: Yap, Chuuk, Pohnpei, and Kosrae. The islands were administered by the United States under a UN Trusteeship until independence in 1986. Micronesia is celebrated for its extraordinary marine biodiversity, particularly the Japanese WWII wrecks in Chuuk Lagoon, which attract scuba divers from around the world.":
      "Die Föderierten Staaten von Mikronesien sind eine Inselgruppe aus 607 Inseln im westlichen Pazifik, gegliedert in vier Bundesstaaten: Yap, Chuuk, Pohnpei und Kosrae. Bis zur Unabhängigkeit 1986 verwalteten die Vereinigten Staaten die Inseln als UN-Treuhandgebiet. Mikronesien ist berühmt für seine außergewöhnliche Unterwasserwelt, besonders die japanischen Wracks aus dem Zweiten Weltkrieg in der Chuuk-Lagune, die Taucher aus aller Welt anziehen.",
    // NR
    "Nauru is the world's smallest island nation, a single oval-shaped island of just 21 square kilometers in the central Pacific, roughly halfway between Hawaii and Australia. In the 1970s, Nauru briefly had one of the world's highest per-capita incomes from phosphate mining, before deposits were exhausted and the island's interior left as a barren, strip-mined landscape. Today Nauru faces significant economic and environmental challenges and has one of the world's highest rates of obesity.":
      "Nauru ist der kleinste Inselstaat der Welt: eine einzige ovale Insel von nur 21 Quadratkilometern im zentralen Pazifik, etwa auf halbem Weg zwischen Hawaii und Australien. In den 1970er-Jahren hatte Nauru dank Phosphatabbau kurzzeitig eines der höchsten Pro-Kopf-Einkommen der Welt, bis die Vorkommen erschöpft waren und das Inselinnere als karge, im Tagebau ausgebeutete Landschaft zurückblieb. Heute steht Nauru vor großen wirtschaftlichen und ökologischen Problemen und hat eine der höchsten Raten an Fettleibigkeit der Welt.",
    // NZ
    "New Zealand is an island country in the southwestern Pacific known for its dramatic and diverse landscapes of fjords, mountains, volcanoes, beaches, and geothermal areas — landscapes that served as the filming location for the Lord of the Rings trilogy. In 1893 New Zealand became the first self-governing country in the world where all women could vote in parliamentary elections. The indigenous Māori culture, with its haka, whakairo (carving), and te reo Māori language, has a deep and growing influence on national identity.":
      "Neuseeland ist ein Inselstaat im Südwestpazifik, bekannt für seine spektakulären, vielfältigen Landschaften aus Fjorden, Bergen, Vulkanen, Stränden und Thermalgebieten – die Drehorte der „Herr der Ringe“-Trilogie. 1893 wurde Neuseeland das erste selbstverwaltete Land der Welt, in dem alle Frauen bei Parlamentswahlen wählen durften. Die indigene Kultur der Māori mit dem Haka, der Schnitzkunst Whakairo und der Sprache Te Reo Māori prägt die nationale Identität tief und immer stärker.",
    // PW
    "Palau is an archipelago of about 340 islands in the western Pacific, home to some of the world's most pristine marine ecosystems. Jellyfish Lake, where millions of golden jellyfish, with no predators to fend off, evolved stings too mild for people to notice, is one of Palau's most famous attractions. Palau gained independence from US administration in 1994 and has established some of the Pacific's strictest marine protection zones.":
      "Palau ist eine Inselgruppe aus etwa 340 Inseln im westlichen Pazifik mit einigen der unberührtesten Meeresökosysteme der Welt. Der Quallensee (Jellyfish Lake), in dem Millionen goldener Quallen ohne Fressfeinde leben und deshalb Nesseln entwickelt haben, die so schwach sind, dass Menschen sie nicht spüren, ist eine der berühmtesten Attraktionen Palaus. 1994 wurde Palau von der US-Verwaltung unabhängig und hat einige der strengsten Meeresschutzgebiete im Pazifik eingerichtet.",
    // PG
    "Papua New Guinea occupies the eastern half of the island of New Guinea and is one of the world's most linguistically diverse countries, with over 800 languages spoken by a population of about 10 million — more languages than any other country on Earth. The country has extraordinary biodiversity with large areas of intact tropical rainforest and species found nowhere else. Papua New Guinea achieved independence from Australian administration in 1975.":
      "Papua-Neuguinea liegt auf der Osthälfte der Insel Neuguinea und ist eines der sprachlich vielfältigsten Länder der Welt: Etwa 10 Millionen Menschen sprechen über 800 Sprachen – mehr als in jedem anderen Land der Erde. Das Land hat eine außergewöhnliche Artenvielfalt mit großen unberührten tropischen Regenwäldern und Arten, die es nirgendwo sonst gibt. 1975 wurde Papua-Neuguinea von der australischen Verwaltung unabhängig.",
    // WS
    "Samoa is a Polynesian island nation in the South Pacific consisting of two main islands and several smaller ones. It was the first Pacific Island country to gain independence, in 1962. Samoan culture is deeply centered on fa'a Samoa (the Samoan way), which emphasizes community, family, and respect for elders. In 2011, Samoa shifted its position relative to the International Date Line to better align its trading week with Australia and New Zealand.":
      "Samoa ist ein polynesischer Inselstaat im Südpazifik aus zwei Hauptinseln und mehreren kleineren Inseln. 1962 wurde es als erster pazifischer Inselstaat unabhängig. Im Zentrum der samoanischen Kultur steht Fa’a Samoa (der samoanische Weg), der Gemeinschaft, Familie und Respekt vor den Älteren betont. 2011 wechselte Samoa auf die andere Seite der Datumsgrenze, um seine Handelswoche besser an Australien und Neuseeland anzupassen.",
    // SB
    "The Solomon Islands is an archipelago of nearly 1,000 islands in the southwestern Pacific and was the site of some of the Pacific War's most strategically significant battles during World War II, particularly the Guadalcanal campaign of 1942-43. The islands have extraordinary marine biodiversity with some of the healthiest coral reefs in the Pacific. The Solomon Islands gained independence from Britain in 1978.":
      "Die Salomonen sind eine Inselgruppe aus fast 1.000 Inseln im Südwestpazifik. Im Zweiten Weltkrieg fanden hier einige der strategisch wichtigsten Schlachten des Pazifikkriegs statt, vor allem der Kampf um Guadalcanal 1942/43. Die Inseln haben eine außergewöhnliche Unterwasserwelt mit einigen der gesündesten Korallenriffe im Pazifik. 1978 wurden die Salomonen von Großbritannien unabhängig.",
    // TO
    "Tonga is an archipelago kingdom of 171 islands in the South Pacific and the only indigenous monarchy left in the Pacific islands. It is the only Pacific nation never to have been fully colonized by a European power, maintaining sovereignty throughout the 19th century under the Tupou dynasty. Tongan culture has a passionate sporting tradition, particularly in rugby union, with the national team competing regularly in Rugby World Cups despite a population of only about 100,000.":
      "Tonga ist ein Inselkönigreich aus 171 Inseln im Südpazifik und die letzte indigene Monarchie der pazifischen Inselwelt. Als einziges Land im Pazifik wurde es nie vollständig von einer europäischen Macht kolonisiert und bewahrte im 19. Jahrhundert unter der Tupou-Dynastie seine Souveränität. Die Tongaer lieben den Sport, vor allem Rugby Union: Die Nationalmannschaft spielt regelmäßig bei Rugby-Weltmeisterschaften, obwohl das Land nur etwa 100.000 Einwohner hat.",
    // TV
    "Tuvalu is one of the world's smallest, most remote, and most threatened nations — a Polynesian island group in the central Pacific with a highest point of just 4.6 meters above sea level. The country faces an existential threat from rising sea levels caused by climate change, with much of its land at risk of flooding and saltwater intrusion. Tuvalu licenses its highly sought-after '.tv' internet domain extension for significant revenue, providing crucial income for this tiny nation.":
      "Tuvalu ist eines der kleinsten, abgelegensten und am stärksten bedrohten Länder der Welt – eine polynesische Inselgruppe im zentralen Pazifik, deren höchster Punkt nur 4,6 Meter über dem Meeresspiegel liegt. Der durch den Klimawandel steigende Meeresspiegel bedroht die Existenz des Landes: Große Teile sind durch Überflutung und eindringendes Salzwasser gefährdet. Tuvalu vergibt Lizenzen für seine begehrte Internetendung „.tv“ und erzielt damit beträchtliche Einnahmen, die für den winzigen Staat lebenswichtig sind.",
    // VU
    "Vanuatu is an archipelago of about 80 islands in the southwestern Pacific that gained independence from joint British-French colonial administration in 1980. It is notable for its extraordinary linguistic diversity — over 100 distinct local languages are spoken by a population of only about 300,000, giving it the world's highest concentration of languages per capita. Vanuatu is home to some of the world's most accessible active volcanoes, including Mount Yasur on Tanna island, where visitors can walk to the crater rim.":
      "Vanuatu ist eine Inselgruppe aus etwa 80 Inseln im Südwestpazifik, die 1980 von der gemeinsamen britisch-französischen Kolonialverwaltung unabhängig wurde. Bemerkenswert ist seine außergewöhnliche Sprachenvielfalt: Nur etwa 300.000 Menschen sprechen über 100 verschiedene lokale Sprachen – die weltweit höchste Zahl an Sprachen pro Kopf. In Vanuatu liegen einige der am leichtesten zugänglichen aktiven Vulkane der Welt, darunter der Yasur auf der Insel Tanna, wo Besucher bis zum Kraterrand gehen können.",

    // ── World Cup 2026: the teams without a Codex overview (data/worldCup2026.ts WC_BLURB) ──
    // gb-eng
    "England is the largest nation of the United Kingdom and the birthplace of modern football, codifying the game's first laws in 1863. The Three Lions' sole World Cup triumph came on home soil in 1966, and they remain one of the sport's most-watched sides.":
      "England ist der größte Landesteil des Vereinigten Königreichs und das Mutterland des modernen Fußballs: 1863 wurden hier die ersten Regeln des Spiels festgeschrieben. Ihren einzigen WM-Titel holten die Three Lions 1966 im eigenen Land, und sie gehören bis heute zu den meistbeachteten Mannschaften der Welt.",
    // gb-sct
    "Scotland, the northern nation of the United Kingdom, is famed for its highlands, lochs and tartan heritage. Its football team is one of the oldest in the world, having contested the very first international match in 1872 — and reaches the 2026 finals after a long absence.":
      "Schottland, der nördliche Landesteil des Vereinigten Königreichs, ist berühmt für seine Highlands, seine Lochs und seine Tartan-Tradition. Seine Fußballnationalmannschaft ist eine der ältesten der Welt – sie bestritt 1872 das allererste Länderspiel – und erreicht nach langer Abwesenheit die WM-Endrunde 2026.",
    // CW
    "Curaçao is a Dutch Caribbean island off the coast of Venezuela, known for the pastel waterfront of UNESCO-listed Willemstad, its coral reefs and the namesake blue liqueur. The 2026 World Cup is its first ever — among the smallest nations by population to qualify.":
      "Curaçao ist eine niederländische Karibikinsel vor der Küste Venezuelas, bekannt für die pastellfarbene Uferfront von Willemstad, die zum UNESCO-Welterbe gehört, für ihre Korallenriffe und den gleichnamigen blauen Likör. Die WM 2026 ist ihre allererste – Curaçao gehört zu den bevölkerungsmäßig kleinsten Ländern, die sich je qualifiziert haben.",

    // ── Flag News sources: the outlets' names stay as published; only our
    //    own words in a label are translated (its language, "the bill"). ──
    "AP (via WJLA)": "AP (über WJLA)",
    "Alwihda Info (French)": "Alwihda Info (französisch)",
    "Banque des Territoires (French)": "Banque des Territoires (französisch)",
    "Constitutional Declaration, Article 6": "Verfassungserklärung, Artikel 6",
    "El Heraldo (Spanish)": "El Heraldo (spanisch)",
    "El Heraldo: the September 2026 bill (Spanish)": "El Heraldo: der Gesetzentwurf vom September 2026 (spanisch)",
    "Estrategia y Negocios (Spanish)": "Estrategia y Negocios (spanisch)",
    "French Senate: the bill (French)": "Französischer Senat: der Gesetzentwurf (französisch)",
    "La Prensa (Spanish)": "La Prensa (spanisch)",
    "Le360 Afrique (French)": "Le360 Afrique (französisch)",

    // ── Flag News (data/flagNews.ts): headline, story, captions and alt texts ──
    // German headline style: short, present tense. Alt texts include the ones
    // flagNews.ts builds ("Flag of <place>, <label>") when a story names none.
    // north-korea-2026
    "North Korea makes its flag shorter":
      "Nordkorea kürzt seine Flagge",
    "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.":
      "Nordkoreas Flagge hat jetzt das Seitenverhältnis 1:1,65 statt 1:2 – die erste Änderung ihrer Form seit 1948. Das neue Verhältnis steht in Artikel 166 der überarbeiteten Verfassung Nordkoreas, die am 13. November bekannt wurde, als die staatliche Website Naenara den Text veröffentlichte. Roter Stern, weiße Scheibe und Streifen bleiben, allerdings fiel NK News auf, dass die weißen Streifen etwas breiter sind.",
    "Before (1:2)":
      "Vorher (1:2)",
    "Now (1:1.65)":
      "Jetzt (1:1,65)",
    "North Korea's flag before 2026, twice as wide as it is tall":
      "Nordkoreas Flagge vor 2026, doppelt so breit wie hoch",
    "North Korea's flag from 2026, 1.65 times as wide as it is tall":
      "Nordkoreas Flagge ab 2026, 1,65-mal so breit wie hoch",
    // new-caledonia-2026
    "No flag of its own for New Caledonia yet":
      "Vorerst keine eigene Flagge für Neukaledonien",
    "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.":
      "Die französische Nationalversammlung lehnte am 2. April 2026 das Gesetz für einen „Staat Neukaledonien“ mit 190 zu 107 Stimmen ab. Der Plan aus dem Abkommen von Bougival vom Juli 2025 hätte es Neukaledoniens Kongress erlaubt, eigene Identitätszeichen wie eine Flagge zu wählen. Neukaledonien bleibt ein französisches Gebiet und kein eigenes Land: Die französische Trikolore ist seine einzige offizielle Flagge, und die meisten Orte hissen daneben auch die Flagge der Kanak (FLNKS).",
    "Official flag":
      "Offizielle Flagge",
    "Flown beside it":
      "Weht daneben",
    "The French tricolor, New Caledonia's official flag":
      "Die französische Trikolore, die offizielle Flagge Neukaledoniens",
    "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia":
      "Die Flagge der Kanak (FLNKS), die in Neukaledonien neben der französischen Flagge weht",
    // honduras-2026
    "Honduras goes back to navy blue":
      "Honduras kehrt zu Marineblau zurück",
    "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.":
      "Der neue Kongress von Honduras führte in seiner ersten Sitzung am 25. Januar 2026 die marineblaue Flagge wieder ein und beendete damit vier Jahre Türkis. Die regierende Nationale Partei hatte den Wechsel versprochen. Im Gesetz steht er noch nicht: Das Dekret von 1949, das die Flagge beschreibt, nennt weiterhin Türkis, und ein Gesetzentwurf, der das dunklere Blau offiziell machen soll, wurde im September 2026 eingebracht.",
    "Turquoise, 2022–2026":
      "Türkis, 2022–2026",
    "Navy, from 2026":
      "Marineblau, ab 2026",
    "Flag of Honduras, turquoise, 2022–2026":
      "Flagge von Honduras in Türkis, 2022–2026",
    "Flag of Honduras, navy, from 2026":
      "Flagge von Honduras in Marineblau, ab 2026",
    // syria-2025
    "Syria's three-star flag becomes official":
      "Syriens Drei-Sterne-Flagge wird offiziell",
    "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.":
      "Syriens Verfassungserklärung vom 13. März 2025 machte die grün-weiß-schwarze Flagge mit drei roten Sternen zur Nationalflagge. Die Menschen in Syrien hissten sie schon seit dem Sturz der Regierung von Baschar al-Assad am 8. Dezember 2024, anstelle der rot-weiß-schwarzen Flagge mit zwei grünen Sternen. Es ist die Flagge, die Syrien vor 1963 führte und die der Aufstand von 2011 aufgegriffen hatte.",
    "Flag of Syria, before":
      "Flagge von Syrien, vorher",
    "Flag of Syria, after":
      "Flagge von Syrien, nachher",
    // illinois-2025
    "Illinois votes to keep its flag":
      "Illinois stimmt für seine alte Flagge",
    "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.":
      "Illinois ließ die Öffentlichkeit über 13 Entwürfe für seine Staatsflagge abstimmen, und die bisherige Flagge gewann mit rund 43 % von fast 385.000 Stimmen, wie das Büro des Secretary of State am 6. März 2025 bekannt gab. Die Abstimmung war nur eine Empfehlung an die Flaggenkommission des Bundesstaats: Über eine neue Flagge entscheidet am Ende das Parlament, die General Assembly.",
    "Kept":
      "Bleibt",
    "Flag of Illinois, the state seal on white":
      "Flagge von Illinois: das Staatssiegel auf Weiß",
    // sahel-states-2025
    "The Alliance of Sahel States gets a flag":
      "Allianz der Sahelstaaten bekommt eine Flagge",
    "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.":
      "Mali, Burkina Faso und Niger stellten am 22. Februar 2025 in Bamako eine Flagge für ihre Allianz der Sahelstaaten vor. Sie ist grün, für die Hoffnung und die natürlichen Reichtümer der Region, mit dem Logo der Allianz in der Mitte. Jedes Land behält seine eigene Nationalflagge.",
    // maine-2024
    "Maine voters keep their state flag":
      "Maine behält seine Staatsflagge",
    "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.":
      "Die Wähler in Maine lehnten am 5. November 2024 eine neue Staatsflagge mit rund 56 % zu 44 % ab. Vorgeschlagen war eine grüne Kiefer mit einem blauen Stern auf beigefarbenem Grund, nach der Staatsflagge, die Maine von 1901 bis 1909 führte. Die blaue Flagge mit dem Staatswappen bleibt.",
    "Turned down":
      "Abgelehnt",
    "The proposed Maine flag: a pine tree and a blue star on a buff field":
      "Die vorgeschlagene Flagge von Maine: eine Kiefer und ein blauer Stern auf beigefarbenem Grund",
    "Flag of Maine, the state coat of arms on blue":
      "Flagge von Maine: das Staatswappen auf Blau",
    // minnesota-2024
    "Minnesota raises its new flag":
      "Minnesota hisst seine neue Flagge",
    "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.":
      "Minnesotas neue Flagge wurde am Statehood Day, dem 11. Mai 2024, offiziell. Eine dunkelblaue Fläche in der Form des Bundesstaats trägt einen weißen, achtzackigen Nordstern, daneben steht ein hellblaues Feld für die Seen und Flüsse des Bundesstaats. Eine Kommission des Bundesstaats wählte den Entwurf im Dezember 2023 aus; er ersetzte das Staatssiegel auf blauem Grund.",
    "Flag of Minnesota, United States, before":
      "Flagge von Minnesota, vorher",
    "Flag of Minnesota, United States, after":
      "Flagge von Minnesota, nachher",
    // utah-2024
    "Utah's beehive flag becomes official":
      "Utahs Bienenkorb-Flagge wird offiziell",
    "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.":
      "Utahs neue Flagge wurde am Utah State Flag Day, dem 9. März 2024, offiziell, ein Jahr nachdem Gouverneur Spencer Cox das Gesetz dazu unterzeichnet hatte. Ein Bienenkorb in einem goldgerahmten Sechseck sitzt auf Streifen in Blau, Weiß und Rot – für den Himmel, die verschneiten Berge und die roten Felsschluchten. Die alte Flagge mit dem Staatssiegel bleibt als historische Staatsflagge erhalten.",
    "Flag of Utah, United States, before":
      "Flagge von Utah, vorher",
    "Flag of Utah, United States, after":
      "Flagge von Utah, nachher",
    // kyrgyzstan-2023
    "Kyrgyzstan straightens its sun's rays":
      "Kirgisistan begradigt seine Sonnenstrahlen",
    "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.":
      "Präsident Sadyr Dschaparow unterzeichnete Kirgisistans neues Flaggengesetz am 22. Dezember 2023, zwei Tage nachdem das Parlament es beschlossen hatte. Die gewellten Strahlen der gelben Sonne wurden gerade. Abgeordnete sagten, durch die alten Strahlen sehe die Sonne aus wie eine Sonnenblume – ein Wort, das auf Kirgisisch eine wenig schmeichelhafte zweite Bedeutung hat.",
    "Flag of Kyrgyzstan, before":
      "Flagge von Kirgisistan, vorher",
    "Flag of Kyrgyzstan, after":
      "Flagge von Kirgisistan, nachher",
    // honduras-2022
    "Honduras switches to turquoise":
      "Honduras wechselt zu Türkis",
    "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.":
      "Als Xiomara Castro am 27. Januar 2022 Präsidentin wurde, begann Honduras, seine Flagge in Türkis statt Marineblau zu hissen. Türkis ist die Farbe, die ein Dekret von 1949 für die Streifen und Sterne nennt, und die Nationaluniversität UNAH hatte empfohlen, zu ihr zurückzukehren.",
    "Flag of Honduras, before":
      "Flagge von Honduras, vorher",
    "Flag of Honduras, after":
      "Flagge von Honduras, nachher",
    // afghanistan-2021
    "The Taliban's white flag returns to Afghanistan":
      "Weiße Taliban-Flagge kehrt nach Afghanistan zurück",
    "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.":
      "Nachdem die Taliban am 15. August 2021 Kabul eingenommen hatten, ersetzte ihre weiße Flagge mit der Schahada, dem muslimischen Glaubensbekenntnis, in Schwarz an Regierungsgebäuden die schwarz-rot-grüne Trikolore. Über dem Präsidentenpalast hissten sie sie am 11. September 2021. Bei den Vereinten Nationen und bei Olympischen Spielen wird die Trikolore weiterhin verwendet.",
    "Before (still used at the UN)":
      "Vorher (bei der UNO weiter genutzt)",
    "Taliban flag":
      "Taliban-Flagge",
    "Flag of Afghanistan, before (still used at the UN)":
      "Flagge von Afghanistan vor 2021, bei der UNO weiter genutzt",
    "Flag of Afghanistan, the Taliban flag":
      "Die Flagge der Taliban in Afghanistan",
    // mississippi-2021
    "Mississippi adopts the magnolia flag":
      "Mississippi führt die Magnolien-Flagge ein",
    "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.":
      "Mississippis neue Flagge wurde am 11. Januar 2021 Gesetz, nachdem die Wähler den Entwurf im November 2020 angenommen hatten. Eine weiße Magnolie sitzt in einem Kranz aus Sternen, mit einem goldenen Stern für die indigenen Völker des Bundesstaats und den Worten „In God We Trust“. Sie ersetzte die Flagge von 1894, die letzte Flagge eines US-Bundesstaats mit dem Kampfemblem der Konföderierten, die das Parlament im Juni 2020 abgeschafft hatte.",
    "The new flag":
      "Die neue Flagge",
    "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands":
      "Flagge von Mississippi: eine weiße Magnolie in einem Kranz aus Sternen auf einem blauen Streifen zwischen roten Streifen",

    // ── Atlas: hints and clues (data/atlasWhen.ts STRINGS) ──
    "Look at North America and the names used for Australia.":
      "Sieh dir Nordamerika an und wie Australien hier heißt.",
    "Australia is labeled New Holland. The British Admiralty adopted “Australia” in 1824, so this name favors a map before then, although older names could persist.":
      "Australien ist als Neuholland (New Holland) beschriftet. Die britische Admiralität übernahm den Namen „Australia“ 1824, daher spricht dieser Name für eine Karte von davor – auch wenn sich ältere Namen halten konnten.",
    "The United States is already named, following its Declaration of Independence in 1776. Combined with New Holland, that suggests the late eighteenth or early nineteenth century.":
      "Die Vereinigten Staaten sind schon eingezeichnet, nach ihrer Unabhängigkeitserklärung von 1776. Zusammen mit Neuholland deutet das auf das späte 18. oder frühe 19. Jahrhundert.",
    "Spanish territories still dominate the Americas: Mexico’s independence in 1821 would substantially change that political picture.":
      "Spanische Gebiete beherrschen noch Amerika: Mexikos Unabhängigkeit 1821 würde dieses politische Bild deutlich verändern.",
    "Try the newly independent countries of the Americas.":
      "Achte auf die jungen unabhängigen Staaten Amerikas.",
    "Colombia covers present-day Venezuela and Ecuador as well as Colombia. This is Gran Colombia, which existed from 1819 to 1831.":
      "Kolumbien umfasst neben Kolumbien auch das heutige Venezuela und Ecuador. Das ist Großkolumbien, das von 1819 bis 1831 bestand.",
    "Mexico is already separate from Spain, following independence in 1821. Combine that with Gran Colombia to get a window of roughly 1821–31.":
      "Mexiko ist schon von Spanien getrennt, nach der Unabhängigkeit 1821. Zusammen mit Großkolumbien ergibt das einen Zeitraum von etwa 1821–31.",
    "Alaska is still Russian America, before the 1867 transfer to the United States.":
      "Alaska ist noch Russisch-Amerika, vor dem Übergang an die Vereinigten Staaten 1867.",
    "Look for the Soviet Union, and compare colonial territories with independent states.":
      "Such die Sowjetunion und vergleiche Kolonialgebiete mit unabhängigen Staaten.",
    "Manchukuo is printed over northeast China. This Japanese-controlled state existed from 1932 to 1945, immediately narrowing the political geography to those years.":
      "Über dem Nordosten Chinas steht Mandschukuo. Dieser von Japan kontrollierte Staat bestand von 1932 bis 1945 – das grenzt die politische Landkarte sofort auf diese Jahre ein.",
    "The Soviet Union is already shown: it was established in 1922 and dissolved in 1991. Manchukuo provides the much tighter constraint.":
      "Die Sowjetunion ist schon eingezeichnet: Sie wurde 1922 gegründet und 1991 aufgelöst. Mandschukuo grenzt den Zeitraum viel enger ein.",
    "Korea is shown under Japanese control, which lasted from 1910 until 1945. This agrees with the 1932–45 window.":
      "Korea steht unter japanischer Herrschaft, die von 1910 bis 1945 dauerte. Das passt zum Zeitraum 1932–45.",
    "Check country names and territorial borders in the Americas, Europe and Australia.":
      "Prüf die Ländernamen und Grenzen in Amerika, Europa und Australien.",
    "The US–Mexico boundary changed after the 1848 treaty ending the Mexican–American War, then again with the Gadsden Purchase agreed in 1853. Compare the southwestern US border.":
      "Die Grenze zwischen den USA und Mexiko änderte sich nach dem Vertrag von 1848, der den Mexikanisch-Amerikanischen Krieg beendete, und noch einmal mit dem 1853 vereinbarten Gadsden-Kauf. Vergleiche die Südwestgrenze der USA.",
    "Van Diemen’s Land → Tasmania in 1856: the older island name favors the early 1850s or before.":
      "Van-Diemens-Land → Tasmanien 1856: Der ältere Inselname spricht für die frühen 1850er-Jahre oder davor.",
    "Alaska remained Russian until its transfer to the United States in 1867. “Russian America” gives another upper-bound check.":
      "Alaska blieb russisch, bis es 1867 an die Vereinigten Staaten ging. „Russisch-Amerika“ liefert eine weitere Obergrenze.",
    "Congo Free State existed from 1885 until Belgian annexation in 1908. That exact name is much more useful than “colonial Africa” as a general impression.":
      "Den Kongo-Freistaat gab es von 1885 bis zur Annexion durch Belgien 1908. Genau dieser Name hilft viel mehr als der allgemeine Eindruck „koloniales Afrika“.",
    "German South West Africa was established in 1884; German rule ended during the First World War in 1915. Compare the label over present-day Namibia.":
      "Deutsch-Südwestafrika entstand 1884; die deutsche Herrschaft endete im Ersten Weltkrieg 1915. Vergleiche die Beschriftung über dem heutigen Namibia.",
    "Austria-Hungary existed from 1867 to 1918. Its combined territory provides another upper-bound check.":
      "Österreich-Ungarn bestand von 1867 bis 1918. Sein gemeinsames Gebiet liefert eine weitere Obergrenze.",
    "Compare the names and borders in central Europe and Africa.":
      "Vergleiche die Namen und Grenzen in Mitteleuropa und Afrika.",
    "Zaire has become the Democratic Republic of the Congo: the name changed in May 1997, putting this after that change.":
      "Aus Zaire ist die Demokratische Republik Kongo geworden: Der Name änderte sich im Mai 1997, die Karte ist also jünger.",
    "Yugoslavia still labels the Serbia–Montenegro federation. It was renamed Serbia and Montenegro on February 4, 2003, providing an upper bound.":
      "Jugoslawien steht noch über dem Bundesstaat aus Serbien und Montenegro. Am 4. Februar 2003 wurde er in Serbien und Montenegro umbenannt – das ist eine Obergrenze.",
    "Eritrea is already separate from Ethiopia, following independence in 1993. Combining the Congo and Yugoslavia labels narrows the map to roughly 1997–2003.":
      "Eritrea ist schon von Äthiopien getrennt, nach der Unabhängigkeit 1993. Zusammen mit den Namen Kongo und Jugoslawien grenzt das die Karte auf etwa 1997–2003 ein.",
    "The German Empire was proclaimed in 1871. Its appearance gives an important lower-bound check.":
      "Das Deutsche Kaiserreich wurde 1871 ausgerufen. Taucht es auf, ist das eine wichtige Untergrenze.",
    "German South West Africa was established in 1884, in present-day Namibia. Check whether the German colonial label has appeared yet.":
      "Deutsch-Südwestafrika entstand 1884 im heutigen Namibia. Prüf, ob die deutsche Kolonie schon eingezeichnet ist.",
    "Austria-Hungary was created in 1867 and dissolved in 1918. Its combined outline is another check on this period.":
      "Österreich-Ungarn entstand 1867 und zerfiel 1918. Sein gemeinsamer Umriss ist ein weiterer Anhaltspunkt für diese Zeit.",
    "New Holland → Australia: the British Admiralty adopted “Australia” in 1824. “New Holland” favors an earlier map, although old names persisted on later editions.":
      "Neuholland → Australien: Die britische Admiralität übernahm „Australia“ 1824. „Neuholland“ (New Holland) spricht für eine ältere Karte, auch wenn sich alte Namen auf späteren Ausgaben hielten.",
    "Russian America → US Alaska: Russia transferred Alaska to the United States in 1867. Check its label and boundary with British North America.":
      "Russisch-Amerika → US-Alaska: Russland übergab Alaska 1867 an die Vereinigten Staaten. Prüf die Beschriftung und die Grenze zu Britisch-Nordamerika.",
    "Mexico became independent from Spain in 1821. Spanish possession of mainland Mexico points earlier; an independent Mexico points later.":
      "Mexiko wurde 1821 von Spanien unabhängig. Ist das mexikanische Festland noch spanisch, spricht das für früher, ein unabhängiges Mexiko für später.",
    "Serbia and Montenegro are separate, a change dating from June 2006.":
      "Serbien und Montenegro sind getrennt – eine Änderung vom Juni 2006.",
    "Sudan is still a single country. South Sudan became independent on July 9, 2011, giving a useful upper bound. Together: roughly 2006 to mid-2011.":
      "Der Sudan ist noch ein einziges Land. Der Südsudan wurde am 9. Juli 2011 unabhängig – eine nützliche Obergrenze. Zusammen: etwa 2006 bis Mitte 2011.",
    "Swaziland had not yet become Eswatini; the change was announced in April 2018.":
      "Swasiland war noch nicht Eswatini; die Umbenennung wurde im April 2018 verkündet.",
    "Van Diemen’s Land was formally renamed Tasmania in 1856. The newer name, when adopted on a map, helps set a lower bound.":
      "Van-Diemens-Land wurde 1856 offiziell in Tasmanien umbenannt. Steht der neuere Name auf einer Karte, hilft das, eine Untergrenze zu setzen.",
    "The Kingdom of Italy was proclaimed in 1861. Separate Sardinian, Neapolitan and other Italian states favor a map before unification.":
      "Das Königreich Italien wurde 1861 ausgerufen. Ein eigenes Sardinien, Neapel und weitere italienische Einzelstaaten sprechen für eine Karte vor der Einigung.",
    "Russia controlled Alaska until 1867: look for Russian America rather than US Alaska.":
      "Russland beherrschte Alaska bis 1867: Achte auf Russisch-Amerika statt US-Alaska.",
    "Serbia and Montenegro appear as one country under that name. Yugoslavia took this name on February 4, 2003; Montenegro declared independence on June 3, 2006. This is a particularly tight 2003–06 clue.":
      "Serbien und Montenegro erscheint als ein Land unter diesem Namen. Jugoslawien nahm ihn am 4. Februar 2003 an; Montenegro erklärte am 3. Juni 2006 seine Unabhängigkeit. Ein besonders enger Hinweis auf 2003–06.",
    "Sudan is still one country. South Sudan became independent on July 9, 2011, so this is before that boundary change.":
      "Der Sudan ist noch ein Land. Der Südsudan wurde am 9. Juli 2011 unabhängig, die Karte ist also älter als diese Grenzänderung.",
    "Austria-Hungary dissolved in 1918. Separate Austria, Hungary and Czechoslovakia are clues to the post-First World War settlement.":
      "Österreich-Ungarn zerfiel 1918. Getrennte Staaten Österreich, Ungarn und Tschechoslowakei deuten auf die Neuordnung nach dem Ersten Weltkrieg.",
    "The Ottoman sultanate ended in 1922 and the Republic of Turkey was proclaimed in 1923. Check the country’s name and reduced borders.":
      "Das osmanische Sultanat endete 1922, und 1923 wurde die Republik Türkei ausgerufen. Prüf den Namen des Landes und seine kleineren Grenzen.",
    "The Soviet Union was established in December 1922. A Soviet label, rather than the old Russian Empire, is another useful dating check.":
      "Die Sowjetunion wurde im Dezember 1922 gegründet. Eine sowjetische Beschriftung statt des alten Russischen Reiches ist ein weiterer nützlicher Anhaltspunkt.",
    "Texas was an independent republic from 1836 to 1845, when it joined the United States. Its status here can distinguish a pre-1836, 1836–45 or later map.":
      "Texas war von 1836 bis 1845 eine unabhängige Republik; dann trat es den Vereinigten Staaten bei. Sein Status hier unterscheidet eine Karte von vor 1836, von 1836–45 oder von später.",
    "Gran Colombia broke up in 1830–31. Look for Venezuela and Ecuador separated from Colombia rather than a single large Colombia.":
      "Großkolumbien zerfiel 1830–31. Achte auf Venezuela und Ecuador getrennt von Kolumbien statt eines einzigen großen Kolumbiens.",
    "Van Diemen’s Land was renamed Tasmania in 1856. Check the small island immediately south of mainland Australia.":
      "Van-Diemens-Land wurde 1856 in Tasmanien umbenannt. Prüf die kleine Insel direkt südlich des australischen Festlands.",
    "Alaska transferred from Russia to the United States in 1867. US control favors 1867 or later.":
      "Alaska ging 1867 von Russland an die Vereinigten Staaten. US-Herrschaft spricht für 1867 oder später.",
    "The German Empire was proclaimed in 1871. A patchwork of German states rather than the new empire favors a date before 1871.":
      "Das Deutsche Kaiserreich wurde 1871 ausgerufen. Ein Flickenteppich deutscher Staaten statt des neuen Kaiserreichs spricht für eine Zeit vor 1871.",
    "Italy gained Rome in 1870. Check whether the Papal States still survive around Rome.":
      "Italien bekam Rom 1870. Prüf, ob der Kirchenstaat rund um Rom noch besteht.",
    "Gran Colombia existed from 1819 to 1831. A Colombia that also includes present-day Venezuela and Ecuador is a particularly useful clue to the 1820s.":
      "Großkolumbien bestand von 1819 bis 1831. Ein Kolumbien, das auch das heutige Venezuela und Ecuador umfasst, ist ein besonders nützlicher Hinweis auf die 1820er-Jahre.",
    "Mexico became independent in 1821. Compare its status with the still-unbroken Gran Colombia to narrow the window.":
      "Mexiko wurde 1821 unabhängig. Vergleiche seinen Status mit dem noch ungeteilten Großkolumbien, um den Zeitraum einzugrenzen.",
    "Van Diemen’s Land → Tasmania: the island’s name formally changed in 1856. The old label is an additional early nineteenth-century clue.":
      "Van-Diemens-Land → Tasmanien: Der Name der Insel änderte sich offiziell 1856. Die alte Beschriftung ist ein weiterer Hinweis auf das frühe 19. Jahrhundert.",
    "Burkina Faso has replaced Upper Volta: that name changed in 1984, so the map is later than that change.":
      "Burkina Faso hat Obervolta abgelöst: Der Name änderte sich 1984, die Karte ist also jünger.",
    "North and South Yemen are separate here. They united in 1990, providing an upper bound.":
      "Nord- und Südjemen sind hier getrennt. Sie vereinigten sich 1990 – das ist eine Obergrenze.",
    "East and West Germany are still separate. Reunification took place on October 3, 1990. Together these clues favor the second half of the 1980s.":
      "Ost- und Westdeutschland sind noch getrennt. Die Wiedervereinigung war am 3. Oktober 1990. Zusammen sprechen diese Hinweise für die zweite Hälfte der 1980er-Jahre.",
    "Congo Free State became Belgian Congo in 1908. The newer name favors a map from 1908 onward.":
      "Der Kongo-Freistaat wurde 1908 zu Belgisch-Kongo. Der neuere Name spricht für eine Karte ab 1908.",
    "Austria-Hungary broke up in 1918. A surviving combined empire points before the postwar redrawing of central Europe.":
      "Österreich-Ungarn zerfiel 1918. Gibt es das gemeinsame Reich noch, ist die Karte älter als die Neuordnung Mitteleuropas nach dem Krieg.",
    "Korea was annexed by Japan in 1910 and remained under Japanese rule until 1945. Compare the map’s treatment of the peninsula.":
      "Korea wurde 1910 von Japan annektiert und blieb bis 1945 unter japanischer Herrschaft. Sieh dir an, wie die Karte die Halbinsel darstellt.",
    "Italy unified as a kingdom in 1861, but Venetia joined in 1866 and Rome in 1870. The exact Italian outline can distinguish stages of unification.":
      "Italien wurde 1861 als Königreich geeint, doch Venetien kam erst 1866 dazu und Rom 1870. Am genauen Umriss Italiens erkennst du, welche Stufe der Einigung erreicht ist.",
    "Russian America became US Alaska in 1867. Russian control alongside a newly unified Italy would narrow the window to roughly 1861–67.":
      "Russisch-Amerika wurde 1867 zu US-Alaska. Russische Herrschaft zusammen mit einem frisch geeinten Italien grenzt den Zeitraum auf etwa 1861–67 ein.",
    "Serbia and Montenegro are now separate countries: Montenegro declared independence on June 3, 2006, setting a lower bound.":
      "Serbien und Montenegro sind jetzt getrennte Länder: Montenegro erklärte am 3. Juni 2006 seine Unabhängigkeit – das ist eine Untergrenze.",
    "Sudan is still united, before South Sudan’s independence on July 9, 2011. Together those borders suggest roughly 2006–11.":
      "Der Sudan ist noch vereint, vor der Unabhängigkeit des Südsudan am 9. Juli 2011. Zusammen deuten diese Grenzen auf etwa 2006–11.",
    "Swaziland still uses its old name; it became Eswatini in April 2018.":
      "Swasiland trägt noch seinen alten Namen; im April 2018 wurde es zu Eswatini.",
    "Eritrea is separate from Ethiopia: it became independent in 1993, giving a lower bound.":
      "Eritrea ist von Äthiopien getrennt: Es wurde 1993 unabhängig – das ist eine Untergrenze.",
    "The Democratic Republic of the Congo is still named Zaire. That name was replaced in May 1997, giving an upper bound. Together: about 1993–97.":
      "Die Demokratische Republik Kongo heißt noch Zaire. Dieser Name wurde im Mai 1997 ersetzt – eine Obergrenze. Zusammen: etwa 1993–97.",
    "Czechoslovakia has split into the Czech Republic and Slovakia, which became separate states on January 1, 1993.":
      "Die Tschechoslowakei hat sich in Tschechien und die Slowakei geteilt, die am 1. Januar 1993 eigene Staaten wurden.",
    "Upper Volta is still labeled here. It became Burkina Faso on August 4, 1984, putting the political geography before that change.":
      "Hier steht noch Obervolta. Am 4. August 1984 wurde daraus Burkina Faso, die politische Landkarte ist also älter.",
    "Zimbabwe is already labeled here. It became independent under that name in 1980, narrowing the combination to about 1980–84.":
      "Simbabwe ist hier schon eingezeichnet. Unter diesem Namen wurde es 1980 unabhängig, was die Kombination auf etwa 1980–84 eingrenzt.",
    "Zaire was the name of today’s Democratic Republic of the Congo from 1971 to 1997. It confirms that wider interval.":
      "Zaire war von 1971 bis 1997 der Name der heutigen Demokratischen Republik Kongo. Das bestätigt diesen weiteren Zeitraum.",
    "South Sudan is shown as a separate country. It became independent on July 9, 2011, setting a lower bound.":
      "Der Südsudan ist als eigenes Land eingezeichnet. Er wurde am 9. Juli 2011 unabhängig – das ist eine Untergrenze.",
    "Swaziland is still labeled with its old name. It became Eswatini on April 19, 2018, setting an upper bound. Together those clues suggest roughly 2011–18.":
      "Swasiland trägt noch seinen alten Namen. Am 19. April 2018 wurde es zu Eswatini – das ist eine Obergrenze. Zusammen deuten diese Hinweise auf etwa 2011–18.",
    "Macedonia has not yet become North Macedonia. The new name took effect in February 2019.":
      "Mazedonien ist noch nicht Nordmazedonien. Der neue Name gilt seit Februar 2019.",
    // ── Codex: what each former state was (data/stateLines.ts; CodexParts → stateLine) ──
    "Adriatic maritime republic": "Seerepublik an der Adria",
    "Afghan emirate": "Afghanisches Emirat",
    "Afghan kingdom": "Afghanisches Königreich",
    "Afghan principality": "Afghanisches Fürstentum",
    "Albanian military alliance": "Albanisches Militärbündnis",
    "Alpine confederation": "Eidgenossenschaft in den Alpen",
    "Alpine county": "Grafschaft in den Alpen",
    "Alpine duchy": "Herzogtum in den Alpen",
    "Anarchist territory in Ukraine": "Anarchistisches Gebiet in der Ukraine",
    "Andean Indigenous flag": "Indigene Flagge der Anden",
    "Anglo-French condominium in the Pacific": "Britisch-französisches Kondominium im Pazifik",
    "Arab kingdom": "Arabisches Königreich",
    "Arab socialist republic": "Arabische sozialistische Republik",
    "Arabian emirate": "Emirat auf der Arabischen Halbinsel",
    "Arabian kingdom": "Königreich auf der Arabischen Halbinsel",
    "Arabian sultanate": "Sultanat auf der Arabischen Halbinsel",
    "Autonomous Ottoman island principality": "Autonomes osmanisches Inselfürstentum",
    "Autonomous Ottoman province": "Autonome osmanische Provinz",
    "Autonomous island state": "Autonomer Inselstaat",
    "Autonomous state in Somalia": "Autonomer Bundesstaat in Somalia",
    "Axis puppet state": "Marionettenstaat der Achsenmächte",
    "Balinese kingdom": "Balinesisches Königreich",
    "Balkan kingdom": "Königreich auf dem Balkan",
    "Balkan principality": "Fürstentum auf dem Balkan",
    "Baltic duchy": "Herzogtum im Baltikum",
    "Baltic territory detached from Germany": "Von Deutschland abgetrenntes Gebiet an der Ostsee",
    "Banner of Monaco's princely family": "Banner der Fürstenfamilie von Monaco",
    "Bashkir autonomous state": "Autonomer baschkirischer Staat",
    "Berber caliphate": "Berberisches Kalifat",
    "Berber republic in northern Morocco": "Berberrepublik im Norden Marokkos",
    "Berber sultanate": "Berberisches Sultanat",
    "Boer republic": "Burenrepublik",
    "Breakaway Balkan state": "Abtrünniger Staat auf dem Balkan",
    "Breakaway Central American state": "Abtrünniger Staat in Mittelamerika",
    "Breakaway Serb state in Croatia": "Abtrünniger serbischer Staat in Kroatien",
    "Breakaway confederacy in the United States": "Abtrünnige Konföderation in den Vereinigten Staaten",
    "Breakaway free cities on the Riviera": "Abtrünnige freie Städte an der Riviera",
    "Breakaway island republic in the Maldives": "Abtrünnige Inselrepublik auf den Malediven",
    "Breakaway island state in the Comoros": "Abtrünniger Inselstaat auf den Komoren",
    "Breakaway republic in Brazil": "Abtrünnige Republik in Brasilien",
    "Breakaway republic in Mexico": "Abtrünnige Republik in Mexiko",
    "Breakaway republic in Moldova": "Abtrünnige Republik in Moldau",
    "Breakaway republic in Nigeria": "Abtrünnige Republik in Nigeria",
    "Breakaway republic in eastern Indonesia": "Abtrünnige Republik im Osten Indonesiens",
    "Breakaway republic in the North Caucasus": "Abtrünnige Republik im Nordkaukasus",
    "Breakaway republic in the South Caucasus": "Abtrünnige Republik im Südkaukasus",
    "Breakaway state in Argentina": "Abtrünniger Staat in Argentinien",
    "Breakaway state in the Congo": "Abtrünniger Staat im Kongo",
    "Breakaway state proclaimed in Angola": "In Angola ausgerufener abtrünniger Staat",
    "British Caribbean colony": "Britische Kolonie in der Karibik",
    "British Caribbean federation": "Britische Föderation in der Karibik",
    "British client kingdom on Corsica": "Britisches Vasallenkönigreich auf Korsika",
    "British company-ruled territory": "Von einer britischen Gesellschaft regiertes Gebiet",
    "British dominion in North America": "Britisches Dominion in Nordamerika",
    "British dominion in southern Africa": "Britisches Dominion im südlichen Afrika",
    "British federation in southern Africa": "Britische Föderation im südlichen Afrika",
    "British protectorate federation in Arabia": "Britische Protektoratsföderation in Arabien",
    "British protectorate in the Horn of Africa": "Britisches Protektorat am Horn von Afrika",
    "British protectorate in the Ionian Sea": "Britisches Protektorat im Ionischen Meer",
    "British-Egyptian condominium": "Britisch-ägyptisches Kondominium",
    "British-protected Arab emirate": "Arabisches Emirat unter britischem Schutz",
    "British-protected Gulf sheikhdom": "Scheichtum am Golf unter britischem Schutz",
    "British-protected Gulf sheikhdoms": "Scheichtümer am Golf unter britischem Schutz",
    "Burmese dynasty": "Birmanische Dynastie",
    "Byzantine successor empire": "Byzantinischer Nachfolgestaat",
    "Cambodian republic": "Kambodschanische Republik",
    "Caribbean republic": "Republik in der Karibik",
    "Caribbean state": "Staat in der Karibik",
    "Catholic order with sovereign status": "Katholischer Orden mit Souveränität",
    "Central African empire": "Reich in Zentralafrika",
    "Central African kingdom": "Königreich in Zentralafrika",
    "Central African republic": "Republik in Zentralafrika",
    "Central African state under Mobutu": "Zentralafrikanischer Staat unter Mobutu",
    "Central American federation": "Mittelamerikanische Föderation",
    "Central Asian emirate": "Zentralasiatisches Emirat",
    "Central Asian empire": "Zentralasiatisches Reich",
    "Central Asian khanate": "Zentralasiatisches Khanat",
    "Central European empire": "Mitteleuropäisches Reich",
    "Central European kingdom": "Mitteleuropäisches Königreich",
    "Central European republic": "Mitteleuropäische Republik",
    "Chinese republic on Borneo": "Chinesische Republik auf Borneo",
    "Colombian federal state": "Kolumbianischer Bundesstaat",
    "Communist Central African state": "Kommunistischer Staat in Zentralafrika",
    "Communist German state": "Kommunistischer deutscher Staat",
    "Communist Hungarian state": "Kommunistischer ungarischer Staat",
    "Communist Mongolian state": "Kommunistischer mongolischer Staat",
    "Communist Polish state": "Kommunistischer polnischer Staat",
    "Communist West African state": "Kommunistischer Staat in Westafrika",
    "Communist superpower": "Kommunistische Supermacht",
    "Cossack republic": "Kosakenrepublik",
    "Cossack state in Ukraine": "Kosakenstaat in der Ukraine",
    "Danish lands, ceded to Sweden": "Dänische Lande, an Schweden abgetreten",
    "Danubian principality": "Donaufürstentum",
    "Deccan sultanate": "Sultanat im Dekkan",
    "Duchy between France and Germany": "Herzogtum zwischen Frankreich und Deutschland",
    "Dutch city": "Niederländische Stadt",
    "Dutch colony in Brazil": "Niederländische Kolonie in Brasilien",
    "Dutch republic": "Niederländische Republik",
    "Dutch trading company": "Niederländische Handelskompanie",
    "Early Chinese republic": "Frühe chinesische Republik",
    "Early flag of the United States": "Frühe Flagge der Vereinigten Staaten",
    "East African coastal sultanate": "Küstensultanat in Ostafrika",
    "East African empire": "Reich in Ostafrika",
    "East African island sultanate": "Inselsultanat in Ostafrika",
    "East African republic, joined Tanzania": "Ostafrikanische Republik, Teil Tansanias geworden",
    "Eastern European union": "Osteuropäischer Staatenbund",
    "Eastern Roman empire": "Oströmisches Reich",
    "Egyptian and Syrian sultanate": "Sultanat über Ägypten und Syrien",
    "Emirate in the Horn of Africa": "Emirat am Horn von Afrika",
    "Empire in the Punjab": "Reich im Punjab",
    "Empire spanning three continents": "Reich auf drei Kontinenten",
    "English republic": "Englische Republik",
    "English-ruled lordship in Ireland": "Englisch beherrschte Herrschaft in Irland",
    "Eurasian empire": "Eurasisches Reich",
    "European kingdom": "Europäisches Königreich",
    "Federal state in Indonesia": "Gliedstaat in Indonesien",
    "Fijian confederacy": "Fidschianische Konföderation",
    "Fijian kingdom": "Fidschianisches Königreich",
    "First flag of Bolivia": "Erste Flagge Boliviens",
    "First flag of Tonga": "Erste Flagge Tongas",
    "Flag of an Indigenous people of Japan": "Flagge eines indigenen Volkes Japans",
    "Flag of the Spanish Empire": "Flagge des Spanischen Weltreichs",
    "Former flag of Chile": "Frühere Flagge Chiles",
    "Former flag of Ghana": "Frühere Flagge Ghanas",
    "Former flag of a U.S. state": "Frühere Flagge eines US-Bundesstaats",
    "Former name of Thailand's kingdom": "Früherer Name des Königreichs Thailand",
    "Free city under League of Nations protection": "Freie Stadt unter dem Schutz des Völkerbunds",
    "Free city under joint protection": "Freie Stadt unter gemeinsamem Schutz",
    "Free territory under UN protection": "Freies Territorium unter dem Schutz der UNO",
    "French island territory": "Französisches Inselgebiet",
    "French protectorate in Germany": "Französisches Protektorat in Deutschland",
    "Georgian principality": "Georgisches Fürstentum",
    "German client state in the Baltics": "Deutscher Satellitenstaat im Baltikum",
    "German duchy": "Deutsches Herzogtum",
    "German electorate": "Deutsches Kurfürstentum",
    "German empire": "Deutsches Kaiserreich",
    "German free city": "Deutsche freie Stadt",
    "German grand duchy": "Deutsches Großherzogtum",
    "German kingdom": "Deutsches Königreich",
    "German principality": "Deutsches Fürstentum",
    "German republic": "Deutsche Republik",
    "Greek kingdom": "Griechisches Königreich",
    "Habsburg county": "Habsburgische Grafschaft",
    "Habsburg crown land": "Habsburgisches Kronland",
    "Habsburg duchy": "Habsburgisches Herzogtum",
    "Hanseatic city-state": "Hanseatischer Stadtstaat",
    "Hanseatic city-state, today a German state": "Hanseatischer Stadtstaat, heute ein deutsches Bundesland",
    "Himalayan kingdom": "Himalaya-Königreich",
    "Himalayan kingdom, joined India": "Himalaya-Königreich, Teil Indiens geworden",
    "Himalayan state, de facto independent": "Himalaya-Staat, de facto unabhängig",
    "Horn of Africa sultanate": "Sultanat am Horn von Afrika",
    "Iberian principality": "Iberisches Fürstentum",
    "Iberian union of kingdoms": "Iberischer Königreichsverbund",
    "Imperial Japanese state": "Japanisches Kaiserreich",
    "Indian empire": "Indisches Reich",
    "Indian kingdom": "Indisches Königreich",
    "Indian sultanate": "Indisches Sultanat",
    "Indigenous breakaway state in Siberia": "Abtrünniger Staat eines indigenen Volkes in Sibirien",
    "Indigenous confederacy in North America": "Indigene Konföderation in Nordamerika",
    "Ionian island republic": "Ionische Inselrepublik",
    "Iranian monarchy": "Iranische Monarchie",
    "Irish Catholic rebel government": "Irische katholische Rebellenregierung",
    "Irish kingdom under the English crown": "Irisches Königreich unter der englischen Krone",
    "Islamic caliphate": "Islamisches Kalifat",
    "Islamic state in Sudan": "Islamischer Staat im Sudan",
    "Islamic state in the North Caucasus": "Islamischer Staat im Nordkaukasus",
    "Island kingdom, now part of Japan": "Inselkönigreich, heute Teil Japans",
    "Island republic in the Mediterranean": "Inselrepublik im Mittelmeer",
    "Italian city-state": "Italienischer Stadtstaat",
    "Italian duchy": "Italienisches Herzogtum",
    "Italian grand duchy": "Italienisches Großherzogtum",
    "Italian kingdom": "Italienisches Königreich",
    "Italian maritime republic": "Italienische Seerepublik",
    "Italian marquisate": "Italienische Markgrafschaft",
    "Italian state ruled by the pope": "Italienischer Staat unter der Herrschaft des Papstes",
    "Japanese military government": "Japanische Militärregierung",
    "Japanese puppet state in Inner Mongolia": "Japanischer Marionettenstaat in der Inneren Mongolei",
    "Japanese puppet state in Manchuria": "Japanischer Marionettenstaat in der Mandschurei",
    "Japanese puppet state in Southeast Asia": "Japanischer Marionettenstaat in Südostasien",
    "Japanese-backed Indian government in exile": "Von Japan gestützte indische Exilregierung",
    "Javanese empire": "Javanisches Reich",
    "Javanese sultanate": "Javanisches Sultanat",
    "Khmer Rouge state": "Staat der Roten Khmer",
    "Kingdom in Britain": "Königreich in Großbritannien",
    "Kingdom in highland Madagascar": "Königreich im Hochland Madagaskars",
    "Kingdom on Borneo ruled by British rajahs": "Königreich auf Borneo unter britischen Radschas",
    "Korean government in exile": "Koreanische Exilregierung",
    "Korean kingdom": "Koreanisches Königreich",
    "Lao kingdom": "Laotisches Königreich",
    "Last Korean monarchy": "Letzte koreanische Monarchie",
    "Last Muslim state in Iberia": "Letzter muslimischer Staat auf der Iberischen Halbinsel",
    "Last imperial dynasty of China": "Letzte Kaiserdynastie Chinas",
    "League of German states": "Bund deutscher Staaten",
    "Libyan state under Gaddafi": "Libyscher Staat unter Gaddafi",
    "Malay sultanate": "Malaiisches Sultanat",
    "Malay sultanate, now a state of Malaysia": "Malaiisches Sultanat, heute ein Bundesstaat Malaysias",
    "Medieval Breton duchy": "Mittelalterliches bretonisches Herzogtum",
    "Medieval Celtic kingdom": "Mittelalterliches keltisches Königreich",
    "Medieval French county": "Mittelalterliche französische Grafschaft",
    "Medieval French duchy": "Mittelalterliches französisches Herzogtum",
    "Medieval Georgian kingdom": "Mittelalterliches georgisches Königreich",
    "Medieval Iberian kingdom": "Mittelalterliches iberisches Königreich",
    "Medieval Korean kingdom": "Mittelalterliches koreanisches Königreich",
    "Medieval Scandinavian kingdom": "Mittelalterliches skandinavisches Königreich",
    "Medieval Serbian state": "Mittelalterlicher serbischer Staat",
    "Medieval Welsh kingdom": "Mittelalterliches walisisches Königreich",
    "Medieval ecclesiastical state": "Mittelalterlicher geistlicher Staat",
    "Medieval island kingdom": "Mittelalterliches Inselkönigreich",
    "Mexican federal republic": "Mexikanische Bundesrepublik",
    "Mongol dynasty in China": "Mongolische Dynastie in China",
    "Mongol khanate": "Mongolisches Khanat",
    "Mongolian theocratic monarchy": "Mongolische theokratische Monarchie",
    "Muslim rebel movement in Central Asia": "Muslimische Aufstandsbewegung in Zentralasien",
    "Napoleon's island principality": "Napoleons Inselfürstentum",
    "Napoleonic client republic": "Napoleonische Tochterrepublik",
    "Napoleonic client republic in Italy": "Napoleonische Tochterrepublik in Italien",
    "Napoleonic client state in Germany": "Napoleonischer Satellitenstaat in Deutschland",
    "Napoleonic client state in Italy": "Napoleonischer Satellitenstaat in Italien",
    "Napoleonic client state in Poland": "Napoleonischer Satellitenstaat in Polen",
    "Native American nation": "Indianische Nation",
    "Native American state in Florida": "Indianischer Staat in Florida",
    "Nazi dictatorship": "NS-Diktatur",
    "Neutral territory in Europe": "Neutrales Gebiet in Europa",
    "North African dynasty": "Nordafrikanische Dynastie",
    "North African kingdom": "Nordafrikanisches Königreich",
    "North African republic": "Nordafrikanische Republik",
    "North African sultanate": "Nordafrikanisches Sultanat",
    "North American republic": "Nordamerikanische Republik",
    "North American republic, joined the United States": "Nordamerikanische Republik, Teil der Vereinigten Staaten geworden",
    "Ottoman province": "Osmanische Provinz",
    "Ottoman vassal principality": "Osmanisches Vasallenfürstentum",
    "Ottoman vassal state": "Osmanischer Vasallenstaat",
    "Pacific island kingdom": "Inselkönigreich im Pazifik",
    "Papal enclave in France": "Päpstliche Enklave in Frankreich",
    "Partisan republic in Ukraine": "Partisanenrepublik in der Ukraine",
    "Persian empire": "Persisches Reich",
    "Peru under San Martín": "Peru unter San Martín",
    "Philippine revolutionary society": "Philippinischer Revolutionsbund",
    "Philippine sultanate": "Philippinisches Sultanat",
    "Polish client state": "Polnischer Satellitenstaat",
    "Polynesian island kingdom": "Polynesisches Inselkönigreich",
    "Portuguese kingdom": "Portugiesisches Königreich",
    "Princely state in India": "Fürstenstaat in Indien",
    "Princely state in Pakistan": "Fürstenstaat in Pakistan",
    "Proposed Greek republic on the Black Sea": "Geplante griechische Republik am Schwarzen Meer",
    "Proposed U.S. state": "Geplanter US-Bundesstaat",
    "Province of Portugal and then Brazil": "Provinz Portugals, dann Brasiliens",
    "Rebel Irish republic": "Irische Rebellenrepublik",
    "Rebel kingdom in China": "Rebellenkönigreich in China",
    "Rebel movement in British North America": "Rebellenbewegung in Britisch-Nordamerika",
    "Rebel republic in British North America": "Rebellenrepublik in Britisch-Nordamerika",
    "Revolutionary society in British America": "Revolutionärer Bund in Britisch-Amerika",
    "Self-declared republic in the Horn of Africa": "Selbsterklärte Republik am Horn von Afrika",
    "Self-governing South African homeland": "Selbstverwaltetes Homeland in Südafrika",
    "Self-governing microstate": "Selbstverwalteter Kleinststaat",
    "Self-governing state in French West Africa": "Selbstverwalteter Staat in Französisch-Westafrika",
    "Seljuk Turkish sultanate": "Seldschukisches Sultanat",
    "Separatist movement in southern Thailand": "Separatistische Bewegung im Süden Thailands",
    "Short-lived Adriatic city-state": "Kurzlebiger Stadtstaat an der Adria",
    "Short-lived Afghan rebel emirate": "Kurzlebiges afghanisches Rebellenemirat",
    "Short-lived Balkan principality": "Kurzlebiges Fürstentum auf dem Balkan",
    "Short-lived Caribbean empire": "Kurzlebiges Kaiserreich in der Karibik",
    "Short-lived Caribbean republic": "Kurzlebige Republik in der Karibik",
    "Short-lived Central American union": "Kurzlebige mittelamerikanische Union",
    "Short-lived Chinese empire": "Kurzlebiges chinesisches Kaiserreich",
    "Short-lived European republic": "Kurzlebige europäische Republik",
    "Short-lived Finnish kingdom": "Kurzlebiges finnisches Königreich",
    "Short-lived Ingrian Finnish state": "Kurzlebiger Staat der Ingermanlandfinnen",
    "Short-lived Japanese breakaway republic": "Kurzlebige abtrünnige Republik in Japan",
    "Short-lived Karelian state": "Kurzlebiger karelischer Staat",
    "Short-lived Kazakh government": "Kurzlebige kasachische Regierung",
    "Short-lived Kurdish state": "Kurzlebiger kurdischer Staat",
    "Short-lived Mexican empire": "Kurzlebiges mexikanisches Kaiserreich",
    "Short-lived Middle Eastern republic": "Kurzlebige Republik im Nahen Osten",
    "Short-lived North African emirate": "Kurzlebiges nordafrikanisches Emirat",
    "Short-lived North American republic": "Kurzlebige nordamerikanische Republik",
    "Short-lived Philippine republic": "Kurzlebige philippinische Republik",
    "Short-lived South American republic": "Kurzlebige südamerikanische Republik",
    "Short-lived Soviet government": "Kurzlebige Sowjetregierung",
    "Short-lived Soviet republic": "Kurzlebige Sowjetrepublik",
    "Short-lived West African federation": "Kurzlebige westafrikanische Föderation",
    "Short-lived anti-Bolshevik government": "Kurzlebige antibolschewistische Regierung",
    "Short-lived anti-Bolshevik state in Siberia": "Kurzlebiger antibolschewistischer Staat in Sibirien",
    "Short-lived breakaway republic in Papua New Guinea": "Kurzlebige abtrünnige Republik in Papua-Neuguinea",
    "Short-lived breakaway state in Mali": "Kurzlebiger abtrünniger Staat in Mali",
    "Short-lived breakaway state in Nigeria": "Kurzlebiger abtrünniger Staat in Nigeria",
    "Short-lived communist state": "Kurzlebiger kommunistischer Staat",
    "Short-lived confederation in the Low Countries": "Kurzlebige Konföderation in den Niederlanden",
    "Short-lived filibuster republic in Mexico": "Kurzlebige Freibeuterrepublik in Mexiko",
    "Short-lived island kingdom": "Kurzlebiges Inselkönigreich",
    "Short-lived island republic off Sardinia": "Kurzlebige Inselrepublik vor Sardinien",
    "Short-lived island republic, joined Tanzania": "Kurzlebige Inselrepublik, Teil Tansanias geworden",
    "Short-lived island state in the South Atlantic": "Kurzlebiger Inselstaat im Südatlantik",
    "Short-lived kingdom in Indochina": "Kurzlebiges Königreich in Indochina",
    "Short-lived republic on Taiwan": "Kurzlebige Republik auf Taiwan",
    "Short-lived self-governing commune in the Pacific": "Kurzlebige selbstverwaltete Gemeinde im Pazifik",
    "Short-lived state in the Caucasus": "Kurzlebiger Staat im Kaukasus",
    "Short-lived union of Arab kingdoms": "Kurzlebige Union arabischer Königreiche",
    "Short-lived unrecognized state in southern Africa": "Kurzlebiger nicht anerkannter Staat im südlichen Afrika",
    "Socialist Balkan federation": "Sozialistische Föderation auf dem Balkan",
    "Somali resistance state": "Somalischer Widerstandsstaat",
    "South Africa under apartheid": "Südafrika unter der Apartheid",
    "South African homeland, nominally independent": "Homeland in Südafrika, formal unabhängig",
    "South American confederation": "Südamerikanische Konföderation",
    "South American empire": "Südamerikanisches Kaiserreich",
    "South American independent state": "Unabhängiger Staat in Südamerika",
    "South American republic": "Südamerikanische Republik",
    "Southeast Asian empire": "Südostasiatisches Reich",
    "Southeast Asian republic": "Südostasiatische Republik",
    "Southern Italian kingdom": "Süditalienisches Königreich",
    "Soviet buffer state in the Russian Far East": "Sowjetischer Pufferstaat im Fernen Osten Russlands",
    "Soviet republic": "Sowjetrepublik",
    "Soviet satellite state in Central Asia": "Sowjetischer Satellitenstaat in Zentralasien",
    "Spanish republic": "Spanische Republik",
    "Spice Islands sultanate": "Sultanat auf den Gewürzinseln",
    "Sri Lankan kingdom": "Sri-lankisches Königreich",
    "Sultanate in Sumatra": "Sultanat auf Sumatra",
    "Sultanate on Borneo": "Sultanat auf Borneo",
    "Sultanate on Sulawesi": "Sultanat auf Sulawesi",
    "Swiss city-republic": "Schweizer Stadtrepublik",
    "Tatar khanate": "Tatarisches Khanat",
    "Tiny island kingdom off Sardinia": "Winziges Inselkönigreich vor Sardinien",
    "Traditional kingdom in Côte d'Ivoire": "Traditionelles Königreich in der Elfenbeinküste",
    "Traditional kingdom in Uganda": "Traditionelles Königreich in Uganda",
    "Turkoman tribal confederation": "Turkmenische Stammeskonföderation",
    "UN trust territory in the Pacific": "UN-Treuhandgebiet im Pazifik",
    "Ukrainian settlement in the Russian Far East": "Ukrainisches Siedlungsgebiet im Fernen Osten Russlands",
    "Union of Arab states": "Union arabischer Staaten",
    "Union of Egypt and Syria": "Union von Ägypten und Syrien",
    "Union of Spain and Portugal": "Union von Spanien und Portugal",
    "Union of the Scandinavian kingdoms": "Union der skandinavischen Königreiche",
    "Unrecognized kingdom in South America": "Nicht anerkanntes Königreich in Südamerika",
    "Unrecognized micronation in the South Atlantic": "Nicht anerkannte Mikronation im Südatlantik",
    "Unrecognized republic in South America": "Nicht anerkannte Republik in Südamerika",
    "Unrecognized state in southern Africa": "Nicht anerkannter Staat im südlichen Afrika",
    "Uruguayan independence fighters": "Uruguayische Unabhängigkeitskämpfer",
    "Uyghur republic in Central Asia": "Uigurische Republik in Zentralasien",
    "Venetian crusader duchy in the Aegean": "Venezianisches Kreuzfahrerherzogtum in der Ägäis",
    "Village republic in Lithuania": "Dorfrepublik in Litauen",
    "West African empire": "Westafrikanisches Reich",
    "West African kingdom": "Westafrikanisches Königreich",
    "West African republic": "Westafrikanische Republik",
    "West African republic, joined Liberia": "Westafrikanische Republik, Teil Liberias geworden",

    // ── Codex: Flag Proposals, each proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail) ──
    "Proposed as a new flag for New Zealand before the 2015–2016 referendums":
      "Als neue Flagge Neuseelands vorgeschlagen, vor den Referenden von 2015–2016",
    "On the longlist of 40 for New Zealand's 2015 flag referendum":
      "Auf der Vorauswahl von 40 Entwürfen für Neuseelands Flaggenreferendum 2015",
    "Added to New Zealand's first flag referendum in 2015 after a petition":
      "2015 nach einer Petition in Neuseelands erstes Flaggenreferendum aufgenommen",
    "A joke entry in New Zealand's 2015 flag search that became an internet favorite":
      "Ein Scherzentwurf bei Neuseelands Flaggensuche 2015, der im Internet Kult wurde",
    "One of the five designs in New Zealand's first flag referendum, in 2015":
      "Einer der fünf Entwürfe in Neuseelands erstem Flaggenreferendum 2015",
    "Won New Zealand's first flag referendum in 2015, then lost to the current flag in 2016, 43% to 57%":
      "Gewann 2015 Neuseelands erstes Flaggenreferendum, unterlag 2016 aber der heutigen Flagge mit 43 % zu 57 %",
    "Proposed for Canada before the Maple Leaf flag was adopted in 1965":
      "Für Kanada vorgeschlagen, bevor 1965 die Ahornblattflagge eingeführt wurde",
    "Won the newspaper La Presse's 1926 contest for a Canadian flag":
      "Gewann 1926 den Wettbewerb der Zeitung La Presse für eine kanadische Flagge",
    "Won a 1963 flag contest run by the magazines Weekend and Canadian Art":
      "Gewann 1963 einen Flaggenwettbewerb der Zeitschriften Weekend und Canadian Art",
    "Proposed during Canada's Great Flag Debate of 1964":
      "Vorgeschlagen in Kanadas großer Flaggendebatte von 1964",
    "Prime Minister Lester B. Pearson's first choice in the Great Flag Debate of 1964":
      "Erste Wahl von Premierminister Lester B. Pearson in der großen Flaggendebatte von 1964",
    "A finalist of the parliamentary flag committee in 1964":
      "1964 in der Endauswahl des Flaggenausschusses des Parlaments",
    "Today's flag with blue bars added for French Canada":
      "Die heutige Flagge mit blauen Streifen für das französischsprachige Kanada",
    "From the Melbourne Herald's flag contest of 1900, before Federation":
      "Aus dem Flaggenwettbewerb des Melbourne Herald von 1900, vor der Föderation",
    "An entry in the 1901 Federal Flag Design Competition":
      "Ein Beitrag zum Bundesflaggen-Wettbewerb von 1901",
    "Proposed in Australia's debate over a flag without the Union Jack":
      "Vorgeschlagen in Australiens Debatte über eine Flagge ohne Union Jack",
    "A finalist in The Daily Telegraph's flag contest of 1982":
      "In der Endauswahl des Flaggenwettbewerbs des Daily Telegraph von 1982",
    "From The Advertiser's flag contest of 1992":
      "Aus dem Flaggenwettbewerb des Advertiser von 1992",
    "From A Current Affair's flag contest of 1993":
      "Aus dem Flaggenwettbewerb der Sendung A Current Affair von 1993",
    "One of 23 designs shortlisted for a new Fijian flag in 2015; the change was dropped in 2016":
      "Einer von 23 Entwürfen in der Endauswahl für eine neue Flagge Fidschis 2015; 2016 wurde der Wechsel abgesagt",
    "Proposed in the dispute of 1925–1928 over South Africa's first national flag":
      "Vorgeschlagen im Streit von 1925–1928 um Südafrikas erste Nationalflagge",
    "A 1965 design with a springbok and a protea":
      "Ein Entwurf von 1965 mit einem Springbock und einer Protea",
    "On the 1993 shortlist of the Commission on National Symbols":
      "Auf der Endauswahl der Kommission für nationale Symbole von 1993",
    "Rejected in February 1994, weeks before today's flag was chosen":
      "Im Februar 1994 abgelehnt, wenige Wochen bevor die heutige Flagge gewählt wurde",
    "Put forward by the African National Congress in 1994":
      "1994 vom Afrikanischen Nationalkongress vorgelegt",
    "Unveiled for the new Iraq in 2004, then dropped after wide criticism":
      "2004 für den neuen Irak vorgestellt und nach breiter Kritik fallen gelassen",
    "Proposed in 2008, when Iraq was replacing its flag":
      "2008 vorgeschlagen, als der Irak seine Flagge ersetzte",
    "One of the designs weighed in 1949, when South Korea fixed the form of its flag":
      "Einer der Entwürfe, die 1949 erwogen wurden, als Südkorea die Form seiner Flagge festlegte",
    "Sent to The Irish Times by an unnamed reader":
      "Von einem ungenannten Leser an die Irish Times geschickt",
    "Sent to Éamon de Valera, adding a cross for Ireland's Christian faith":
      "An Éamon de Valera geschickt, mit einem Kreuz für Irlands christlichen Glauben",
    "Printed in The Drogheda Independent":
      "Abgedruckt im Drogheda Independent",
    "Designed for a communist Ireland":
      "Entworfen für ein kommunistisches Irland",
    "One of the designs drawn up in 1604 for a flag joining England and Scotland":
      "Einer der Entwürfe von 1604 für eine gemeinsame Flagge Englands und Schottlands",
    "Proposed in 1801 to bring Ireland into the Union Flag":
      "1801 vorgeschlagen, um Irland in den Union Jack aufzunehmen",
    "A tricolour for a British republic":
      "Eine Trikolore für eine britische Republik",
    "Proposed in 2007 to add the Welsh dragon to the Union Flag":
      "2007 vorgeschlagen, um den walisischen Drachen in den Union Jack aufzunehmen",
    "Drawn up for a United Kingdom without Scotland, before the 2014 referendum":
      "Entworfen für ein Vereinigtes Königreich ohne Schottland, vor dem Referendum von 2014",
    "Proposed during the Weimar Republic's dispute over the national flag":
      "Vorgeschlagen im Flaggenstreit der Weimarer Republik",
    "Josef Wirmer's design, put forward for West Germany in 1948":
      "Der Entwurf Josef Wirmers, 1948 für Westdeutschland vorgeschlagen",
    "Proposed in 1948 for the new West German state":
      "1948 für den neuen westdeutschen Staat vorgeschlagen",
    "Theodor Herzl's flag, described in his book The Jewish State (1896)":
      "Theodor Herzls Flagge, beschrieben in seinem Buch „Der Judenstaat“ (1896)",
    "Entered in the 1948 contest for Israel's flag":
      "Beitrag zum Wettbewerb um Israels Flagge von 1948",
    "Proposed in 1814–1815, as Norway sought a flag of its own":
      "1814–1815 vorgeschlagen, als Norwegen eine eigene Flagge suchte",
    "Proposed to the Storting in 1821, when Norway chose its flag":
      "1821 dem Storting vorgelegt, als Norwegen seine Flagge wählte",
    "A Norwegian flag without the Christian cross, proposed in 2014":
      "Eine norwegische Flagge ohne das christliche Kreuz, 2014 vorgeschlagen",
    "Proposed before Iceland adopted its flag in 1915":
      "Vorgeschlagen, bevor Island 1915 seine Flagge einführte",
    "Independent Jamaica's first design, dropped in 1962 for looking too like Tanganyika's flag":
      "Der erste Entwurf für das unabhängige Jamaika, 1962 verworfen, weil er Tanganjikas Flagge zu sehr ähnelte",
    "Proposed for Jamaica's independence in 1962":
      "1962 für Jamaikas Unabhängigkeit vorgeschlagen",
    "One of the designs offered for Bosnia and Herzegovina in 1997":
      "Einer der Entwürfe, die 1997 für Bosnien und Herzegowina vorgelegt wurden",
    "Put forward by High Representative Carlos Westendorp in 1997":
      "1997 vom Hohen Repräsentanten Carlos Westendorp vorgelegt",
    "Entered in the 2008 contest for Kosovo's flag":
      "Beitrag zum Wettbewerb um Kosovos Flagge von 2008",
    "A proposed change to the Philippine flag, never made":
      "Eine vorgeschlagene Änderung der philippinischen Flagge, nie umgesetzt",
    "Sent in by the public in 1991, after independence":
      "1991 nach der Unabhängigkeit aus der Bevölkerung eingesandt",
    "Lost the 1995 referendum to a design based on the Soviet-era flag":
      "Unterlag im Referendum von 1995 einem Entwurf nach der Flagge aus Sowjetzeiten",
    "The British colonial government's design for independent Cyprus, turned down in 1959":
      "Der Entwurf der britischen Kolonialregierung für das unabhängige Zypern, 1959 abgelehnt",
    "For the United Cyprus Republic of the 2004 Annan Plan, which voters rejected":
      "Für die Vereinigte Republik Zypern des Annan-Plans von 2004, den die Wähler ablehnten",
    "Today's design with the gold and aquamarine swapped; the Bahamas kept its own":
      "Der heutige Entwurf mit vertauschtem Gold und Aquamarin; die Bahamas blieben bei ihrem",
    "Lord Mountbatten's 1947 suggestion, with the Union Jack in the corner; India turned it down":
      "Lord Mountbattens Vorschlag von 1947 mit dem Union Jack in der Ecke; Indien lehnte ab",
    "Mao Zedong's first choice in 1949, dropped after criticism of its yellow stripe":
      "Mao Zedongs erste Wahl 1949, nach Kritik an ihrem gelben Streifen verworfen",
    "Zeng Liansong's design, the basis of China's flag":
      "Zeng Liansongs Entwurf, die Grundlage der chinesischen Flagge",
    "International orange to stand out on the ice, with the emblem at the hoist so a wind-frayed flag keeps it":
      "Internationales Orange, das auf dem Eis auffällt, mit dem Emblem am Mast, damit es eine vom Wind zerfranste Flagge behält",
    "A white map of the continent on blue, inspired by the Antarctic Treaty emblem":
      "Eine weiße Karte des Kontinents auf Blau, angelehnt an das Emblem des Antarktisvertrags",
    "Navy and white, with a white peak whose shadow forms a compass arrow pointing south":
      "Marineblau und Weiß, mit einem weißen Gipfel, dessen Schatten eine nach Süden zeigende Kompassnadel bildet",
    "Bartram's 2024 redesign: the continent in multicolored dots, for the microplastics in Antarctica":
      "Bartrams Neufassung von 2024: der Kontinent aus bunten Punkten, für das Mikroplastik in der Antarktis",
    // ── Codex: Greek Life, each organization's line, its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail) ──
    "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South":
      "Gegründet 1856 an der University of Alabama; die einzige landesweite Verbindung, die im Süden vor dem Bürgerkrieg entstand",
    "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon":
      "Gegründet 1855 an der Miami University von Mitgliedern, die sich von Delta Kappa Epsilon abgespalten hatten",
    "Founded at the University of Virginia in 1868; known as PIKE":
      "Gegründet 1868 an der University of Virginia; bekannt als PIKE",
    "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp":
      "Gegründet 1901 am Richmond College, der heutigen University of Richmond; bekannt als SigEp",
    "Founded at the University of Virginia in 1869; one of the largest fraternities":
      "Gegründet 1869 an der University of Virginia; eine der größten Verbindungen",
    "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad":
      "Gegründet 1865 am Virginia Military Institute; Teil der Lexington Triad",
    "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad":
      "Gegründet 1869 am Virginia Military Institute; Teil der Lexington Triad",
    "Founded at Boston University in 1909; the third-largest fraternity by members initiated":
      "Gegründet 1909 an der Boston University; nach Zahl der aufgenommenen Mitglieder die drittgrößte Verbindung",
    "Founded at Miami University in 1848; part of the Miami Triad":
      "Gegründet 1848 an der Miami University; Teil der Miami Triad",
    "Founded at Miami University in 1839; the oldest of the Miami Triad":
      "Gegründet 1839 an der Miami University; die älteste der Miami Triad",
    "Founded at Bethany College, then in Virginia, in 1858":
      "Gegründet 1858 am Bethany College, damals in Virginia",
    "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI":
      "Gegründet 1848 am Jefferson College in Pennsylvania; bekannt als FIJI",
    "Founded at Norwich University, then in Norwich, Vermont, in 1856":
      "Gegründet 1856 an der Norwich University, damals in Norwich, Vermont",
    "Founded at the College of Charleston in 1904":
      "Gegründet 1904 am College of Charleston",
    "Founded at Washington College, now Washington and Lee University, in 1865":
      "Gegründet 1865 am Washington College, der heutigen Washington and Lee University",
    "Founded at the City College of New York in 1899, open to men of every faith":
      "Gegründet 1899 am City College of New York, offen für Männer jeden Glaubens",
    "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo":
      "Gegründet 1852 am Jefferson College in Pennsylvania; die eine Hälfte des Jefferson Duo",
    "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States":
      "Gegründet 1845 in Yale; die zehntälteste gesellige Verbindung der USA",
    "Founded at Illinois Wesleyan University in 1899; known as Teke":
      "Gegründet 1899 an der Illinois Wesleyan University; bekannt als Teke",
    "Founded at the City College of New York in 1898; the first Jewish fraternity":
      "Gegründet 1898 am City College of New York; die erste jüdische Verbindung",
    "Founded at New York University in 1913, on Jewish principles":
      "Gegründet 1913 an der New York University, auf jüdischen Grundsätzen",
    "Founded at Cornell University in 1890 as a fraternity for law students":
      "Gegründet 1890 an der Cornell University als Verbindung für Jurastudenten",
    "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity":
      "Gegründet 1834 am Williams College; die sechstälteste Männerverbindung mit griechischen Buchstaben",
    "Founded at the University of Pennsylvania in 1850; its members are called Skulls":
      "Gegründet 1850 an der University of Pennsylvania; ihre Mitglieder heißen Skulls",
    "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873":
      "Gegründet 1873 am Massachusetts Agricultural College, der heutigen UMass Amherst",
    "Founded at Vincennes University, Indiana, in 1897":
      "Gegründet 1897 an der Vincennes University in Indiana",
    "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War":
      "Gegründet 1864 am Rensselaer Polytechnic Institute; die einzige Verbindung, die während des Bürgerkriegs entstand",
    "Founded at the University of Michigan in 1904 by undergraduate Freemasons":
      "Gegründet 1904 an der University of Michigan von Studenten, die Freimaurer waren",
    "Founded at Ohio State University in 1904; a fraternity for agriculture":
      "Gegründet 1904 an der Ohio State University; eine Verbindung für die Landwirtschaft",
    "Founded at Union College, New York, in 1841":
      "Gegründet 1841 am Union College im Bundesstaat New York",
    "Founded at Yale in 1844; its flags have been to the North Pole and the Moon":
      "Gegründet 1844 in Yale; ihre Flaggen waren schon am Nordpol und auf dem Mond",
    "Founded at Union College, New York, in 1833":
      "Gegründet 1833 am Union College im Bundesstaat New York",
    "Founded at the University of Central Missouri in 1920 by friends who had served in World War I":
      "Gegründet 1920 an der University of Central Missouri von Freunden, die im Ersten Weltkrieg gedient hatten",
    "Founded at the University of Illinois in 1907, for students of engineering and the sciences":
      "Gegründet 1907 an der University of Illinois, für Studenten der Ingenieur- und Naturwissenschaften",
    "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference":
      "Gegründet 1847 an der New York University; Gründungsmitglied der North American Interfraternity Conference",
    "Founded at the University of Missouri in 1905":
      "Gegründet 1905 an der University of Missouri",
    "Founded at Hamilton College, New York, in 1832 as a literary society":
      "Gegründet 1832 am Hamilton College im Bundesstaat New York, als literarische Gesellschaft",
    "Founded at the City College of New York in 1909; known as Sammy":
      "Gegründet 1909 am City College of New York; bekannt als Sammy",
    "Founded at Cornell University in 1906; the first intercollegiate Black fraternity":
      "Gegründet 1906 an der Cornell University; die erste hochschulübergreifende Verbindung Schwarzer Studenten",
    "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine":
      "Gegründet 1911 an der Indiana University; eine historisch Schwarze Verbindung der Divine Nine",
    "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council":
      "Gegründet 1911 an der Howard University; Gründungsmitglied des National Pan-Hellenic Council",
    "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine":
      "Gegründet 1914 an der Howard University; eine historisch Schwarze Verbindung der Divine Nine",
    "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine":
      "Gegründet 1963 am Morgan State College in Baltimore; die jüngste der Divine Nine",
    "Founded at UCLA in 1981; the largest Asian American interest fraternity":
      "Gegründet 1981 an der UCLA; die größte Verbindung mit asiatisch-amerikanischem Schwerpunkt",
    "Founded at Kean College, New Jersey, in 1975; a Latino fraternity":
      "Gegründet 1975 am Kean College in New Jersey; eine Latino-Verbindung",
    "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots":
      "Gegründet 1986 an der University of Iowa; eine multikulturelle Verbindung mit Latino-Wurzeln",
    "Founded at Cornell University in 1982; known as La Unidad Latina":
      "Gegründet 1982 an der Cornell University; bekannt als La Unidad Latina",
    "Drawn by Globalio from the organization’s flag":
      "Von Globalio nach der Flagge der Verbindung gezeichnet",
    "Founded at Texas Tech University in 1987; a multicultural fraternity":
      "Gegründet 1987 an der Texas Tech University; eine multikulturelle Verbindung",
    "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members":
      "Gegründet 1919 am Oklahoma A&M College, heute Oklahoma State University; die Ehrenverbindung für Mitglieder von College-Blasorchestern",
    "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts":
      "Gegründet 1999 an der University of Dayton; eine Verbindung für Eagle Scouts",
    "Founded at DePauw University, Indiana, in 1885":
      "Gegründet 1885 an der DePauw University in Indiana",
    "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women":
      "Gegründet 1851 am Wesleyan College in Georgia; die älteste Geheimgesellschaft für Frauen",
    "Founded at Barnard College in 1909 by seven Jewish students":
      "Gegründet 1909 am Barnard College von sieben jüdischen Studentinnen",
    "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad":
      "Gegründet 1904 an der Syracuse University; die jüngste der Syracuse Triad",
    "Founded at Barnard College, New York, in 1897":
      "Gegründet 1897 am Barnard College in New York",
    "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast":
      "Gegründet 1872 an der Syracuse University; die erste Frauenverbindung im Nordosten der USA",
    "Founded at what is now Longwood University, Virginia, in 1901":
      "Gegründet 1901 an der heutigen Longwood University in Virginia",
    "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899":
      "Gegründet 1899 am Michigan State Normal College, der heutigen Eastern Michigan University",
    "Founded at Lombard College, Illinois, in 1893":
      "Gegründet 1893 am Lombard College in Illinois",
    "Founded at the University of Arkansas in 1895; the largest women's fraternity":
      "Gegründet 1895 an der University of Arkansas; die größte Frauenverbindung",
    "Founded at Boston University in 1888; known as Tri Delta":
      "Gegründet 1888 an der Boston University; bekannt als Tri Delta",
    "Founded at the Lewis School in Oxford, Mississippi, in 1873":
      "Gegründet 1873 an der Lewis School in Oxford, Mississippi",
    "Founded at New York University Law School in 1917":
      "Gegründet 1917 an der juristischen Fakultät der New York University",
    "Founded at Miami University in 1902":
      "Gegründet 1902 an der Miami University",
    "Founded at Syracuse University in 1874; the first to call itself a sorority":
      "Gegründet 1874 an der Syracuse University; die erste, die sich Sorority nannte",
    "Founded at DePauw University in 1870; the first Greek-letter fraternity for women":
      "Gegründet 1870 an der DePauw University; die erste Frauenverbindung mit griechischen Buchstaben",
    "Founded at what is now Longwood University, Virginia, in 1897":
      "Gegründet 1897 an der heutigen Longwood University in Virginia",
    "Founded at Monmouth College, Illinois, in 1870":
      "Gegründet 1870 am Monmouth College in Illinois",
    "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society":
      "Gegründet 1852 am Wesleyan College in Georgia, als Philomathean Society",
    "Founded at Hunter College in 1913; the first nonsectarian sorority":
      "Gegründet 1913 am Hunter College; die erste konfessionsfreie Sorority",
    "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis":
      "Gegründet 1867 am Monmouth College in Illinois, als I.C. Sorosis",
    "Founded at Cornell University in 1917 by Jewish women":
      "Gegründet 1917 an der Cornell University von jüdischen Frauen",
    "Founded at Colby College, Maine, in 1874":
      "Gegründet 1874 am Colby College in Maine",
    "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma":
      "Gegründet 1898 an der heutigen Longwood University in Virginia; bekannt als Tri Sigma",
    "Founded at the University of Michigan in 1912":
      "Gegründet 1912 an der University of Michigan",
    "Founded at what is now Longwood University, Virginia, in 1898":
      "Gegründet 1898 an der heutigen Longwood University in Virginia",
    "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine":
      "Gegründet 1908 an der Howard University; eine historisch Schwarze Sorority der Divine Nine",
    "Founded at Howard University in 1913 by 22 women":
      "Gegründet 1913 an der Howard University von 22 Frauen",
    "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine":
      "Gegründet 1920 an der Howard University; eine historisch Schwarze Sorority der Divine Nine",
    "Founded in Indianapolis in 1922 by seven teachers":
      "Gegründet 1922 in Indianapolis von sieben Lehrerinnen",
    "Founded at Kean College, New Jersey, in 1975; the first Latina sorority":
      "Gegründet 1975 am Kean College in New Jersey; die erste Latina-Sorority",
    "Founded at the University of Iowa in 1990; a multicultural sorority":
      "Gegründet 1990 an der University of Iowa; eine multikulturelle Sorority",
    "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority":
      "Gegründet 1990 an der University of California, Berkeley; eine Sorority mit asiatisch-amerikanischem Schwerpunkt",
    "Founded at Texas Tech University in 1987; a Latina service sorority":
      "Gegründet 1987 an der Texas Tech University; eine gemeinnützige Latina-Sorority",
    "Purple, with a red diagonal band edged in gold and a gold star on the band":
      "Violett, mit einem roten, golden gesäumten Schrägbalken und einem goldenen Stern darauf",
    "Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars":
      "Violett, mit goldenem Kreuz und Halbmond, darauf ein grünes Schild mit ΛΧΑ in Gold, in einem Dreieck aus drei goldenen Sternen",
    "Three vertical stripes: blue with three white stars, white with ΦΔΘ in blue, and blue with three white stars":
      "Drei senkrechte Streifen: Blau mit drei weißen Sternen, Weiß mit ΦΔΘ in Blau und Blau mit drei weißen Sternen",
    "Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon":
      "Drei waagerechte Streifen in Blau, Weiß und Blau, mit drei Sternen im Dreieck um den Beta-Drachen",
    "A purple field with a gold center, and the letters ΔΤΔ in white, edged in purple, in the upper corner":
      "Violettes Feld mit goldener Mitte und den Buchstaben ΔΤΔ in Weiß, violett umrandet, in der oberen Ecke",
    "Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center":
      "Drei gleich breite waagerechte Streifen in Schwarz, Weiß und Gold, mit einer zusammengerollten goldenen Schlange in der Mitte",
    "A cherry-red field with a gray diagonal band bearing five cherry-red outlined triangles":
      "Kirschrotes Feld mit grauem Schrägbalken, darauf fünf kirschrote Dreiecksumrisse",
    "Light blue stripes at each side and a white center stripe with the letters ZBT in gold":
      "Hellblaue Streifen an beiden Seiten und ein weißer Mittelstreifen mit den Buchstaben ZBT in Gold",
    "Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold":
      "Schwarz, mit den Buchstaben ΦΚΣ in der Mitte und einem Totenkopf mit gekreuzten Knochen in der oberen Ecke, beides in Gold",
    "Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left":
      "Drei waagerechte Streifen in Rot, Silber und Rot, mit ΦΣΚ auf dem Silber und den Tumbling T's in einem Dreieck oben links",
    "Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it":
      "Drei senkrechte Streifen in Gold, Schwarz und Gold, mit dem Wappen in der Mitte und dem Namen in Gold darüber",
    "Three stripes of blue, gold and crimson, with a rampant lion on the gold":
      "Drei Streifen in Blau, Gold und Karmesinrot, mit einem steigenden Löwen auf dem Gold",
    "A gray field with a yellow T, and the coat of arms on the T":
      "Graues Feld mit einem gelben T und dem Wappen auf dem T",
    "Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill":
      "Drei waagerechte Streifen: Dunkelblau mit zehn goldenen Sternen, Hellblau mit ΑΞΔ in Gold und Dunkelblau mit einer goldenen Schreibfeder",
    "A white pennant with the letters ΚΔ in olive green":
      "Ein weißer Wimpel mit den Buchstaben ΚΔ in Olivgrün",
    "In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha":
      "In Türkisblau und Stahlgrau, mit dem Wappen, umgeben von den Worten Zeta Tau Alpha",
    "royal purple and old gold":
      "Königsviolett und Altgold",
    "garnet and old gold":
      "Granatrot und Altgold",
    "scarlet, white and emerald green":
      "Scharlachrot, Weiß und Smaragdgrün",
    "nile green and carnation white":
      "Nilgrün und Nelkenweiß",
    "gold and blue":
      "Gold und Blau",
    "azure blue and silver":
      "Azurblau und Silber",
    "dark green and gold":
      "Dunkelgrün und Gold",
    "purple and gold":
      "Violett und Gold",
    "garnet and gold":
      "Granatrot und Gold",
    "azure blue and white":
      "Azurblau und Weiß",
    "green, white and gold":
      "Grün, Weiß und Gold",
    "purple and white":
      "Violett und Weiß",
    "old gold and black":
      "Altgold und Schwarz",
    "crimson and cream":
      "Karmesinrot und Creme",
    "royal blue and white":
      "Königsblau und Weiß",
    "charcoal brown and gilded gold":
      "Kohlebraun und vergoldetes Gold",
    "brown and white":
      "Braun und Weiß",
    "royal purple and white":
      "Königsviolett und Weiß",
    "brown, gold, white and red":
      "Braun, Gold, Weiß und Rot",
    "scarlet, silver and black":
      "Scharlachrot, Silber und Schwarz",
    "scarlet red and olive green":
      "Scharlachrot und Olivgrün",
    "azure and white":
      "Azurblau und Weiß",
    "green and white":
      "Grün und Weiß",
    "red, buff and green":
      "Rot, Lederbraun und Grün",
    "cardinal":
      "Kardinalsrot",
    "bordeaux and silver":
      "Bordeauxrot und Silber",
    "crimson, pearl white, palm green and gold":
      "Karmesinrot, Perlweiß, Palmgrün und Gold",
    "emerald green and gold":
      "Smaragdgrün und Gold",
    "cardinal and straw":
      "Kardinalsrot und Strohgelb",
    "silver, gold and cerulean blue":
      "Silber, Gold und Himmelblau",
    "bronze, pink and blue":
      "Bronze, Rosa und Blau",
    "royal purple and pure gold":
      "Königsviolett und reines Gold",
    "rose and green":
      "Rosé und Grün",
    "pink and brown":
      "Rosa und Braun",
    "black and gold":
      "Schwarz und Gold",
    "dark blue and light blue":
      "Dunkelblau und Hellblau",
    "rose and white":
      "Rosé und Weiß",
    "king blue and gold":
      "Königsblau und Gold",
    "wine and silver blue":
      "Weinrot und Silberblau",
    "café au lait and old blue":
      "Milchkaffeebraun und Altblau",
    "maroon and lavender":
      "Kastanienbraun und Lavendel",
    "blue, gold and silver":
      "Blau, Gold und Silber",
    "salmon pink and apple green":
      "Lachsrosa und Apfelgrün",
    "royal blue and gold":
      "Königsblau und Gold",
    "burgundy and gray":
      "Burgunderrot und Grau",
    "shocking pink and majestic purple":
      "Pink und Majestätsviolett",
    "pink and maroon":
      "Rosa und Kastanienbraun",
    "Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white":
      "Drei senkrechte Streifen in Karmesinrot, Weiß und Altgold, mit einem achtspitzigen Kreuz auf dem Weiß",
    "military red and white":
      "Militärrot und Weiß",
    "red and buff":
      "Rot und Lederbraun",
  },
}

export default part
