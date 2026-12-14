// Polish for data text shown in play: the Codex's country overviews (also on
// the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Polish is updated, never a stale fact.
// Left as published, on purpose: Flag News sources' names (our words in them are
// translated), and each Atlas map's catalogue record (title, maker, publisher,
// credit). Merged in ../pl-data.ts, the chunk loaded right after the first render.
//
// Written as a Polish encyclopedia or news site for teens would put it; every
// country written into the text in the case its sentence needs, with "w" or "na"
// as ../countryCase.ts → PL has it ("flaga Czadu", "na Kubie", "w Stanach
// Zjednoczonych"); centuries in Roman numerals ("w XIX wieku"); numbers as
// Polish writes them ("3400 lat", "43%", "6000 wysp", "385 000"). No key here
// has a placeholder. Rules and names: ../README.md and ../glossary-pl.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
    // ── Codex: country overviews (data/codex.ts CODEX_SUMMARIES), by region ──
    // AL
    "Albania is a small Balkan nation on the Adriatic and Ionian coasts of southeastern Europe, bordered by Montenegro, Kosovo, North Macedonia, and Greece. Once one of the most isolated countries in the world under communist rule until 1991, it has since opened significantly to the wider world. The country is known for its ancient Illyrian heritage, its distinctive double-headed eagle national symbol, and its well-preserved Ottoman-era cities such as UNESCO-listed Gjirokastër.":
      "Albania to niewielkie państwo bałkańskie nad Morzem Adriatyckim i Jońskim w południowo-wschodniej Europie, graniczące z Czarnogórą, Kosowem, Macedonią Północną i Grecją. Za rządów komunistów, aż do 1991 roku, był to jeden z najbardziej odizolowanych krajów świata; od tamtej pory bardzo otworzył się na świat. Kraj słynie ze starożytnego dziedzictwa iliryjskiego, charakterystycznego dwugłowego orła – symbolu narodowego – oraz świetnie zachowanych miast z czasów osmańskich, takich jak Gjirokastër, wpisane na listę UNESCO.",
    // AD
    "Andorra is a tiny microstate nestled in the Pyrenean mountains between France and Spain, one of Europe's smallest countries. It has been jointly governed as a co-principality by the French head of state and the Bishop of Urgell since 1278, an arrangement unique in the modern world. Despite its small size, Andorra is a popular destination known for duty-free shopping, skiing, and spectacular mountain scenery.":
      "Andora to maleńkie państewko w Pirenejach, między Francją a Hiszpanią, jeden z najmniejszych krajów Europy. Od 1278 roku jest współksięstwem, którym wspólnie rządzą głowa państwa francuskiego i biskup Urgell – to układ, jakiego nie ma nigdzie indziej we współczesnym świecie. Mimo niewielkich rozmiarów Andora przyciąga wielu turystów: słynie z bezcłowych zakupów, narciarstwa i zachwycających górskich krajobrazów.",
    // AT
    "Austria is a landlocked country in Central Europe known for its alpine scenery, imperial architecture, and extraordinary musical heritage. For centuries it was the center of the Habsburg Empire, one of Europe's most powerful dynasties, which shaped the culture of the entire continent. Vienna, the capital, was home to Mozart, Beethoven, Schubert, Brahms, and Mahler, and remains one of the world's preeminent cultural cities.":
      "Austria to śródlądowy kraj w Europie Środkowej, znany z alpejskich krajobrazów, cesarskiej architektury i niezwykłego dziedzictwa muzycznego. Przez stulecia była ośrodkiem monarchii Habsburgów, jednej z najpotężniejszych dynastii Europy, która ukształtowała kulturę całego kontynentu. W stolicy, Wiedniu, żyli Mozart, Beethoven, Schubert, Brahms i Mahler, a miasto do dziś należy do najważniejszych ośrodków kultury na świecie.",
    // BY
    "Belarus is a landlocked country in Eastern Europe bordered by Russia, Ukraine, Poland, Lithuania, and Latvia, maintaining close political and economic ties with Russia. Minsk, the capital, was almost entirely destroyed during World War II and was meticulously rebuilt in an imposing Soviet architectural style with wide boulevards and grand public squares. The country has a rich tradition of folk art, weaving, and woodcraft.":
      "Białoruś to śródlądowy kraj w Europie Wschodniej, graniczący z Rosją, Ukrainą, Polską, Litwą i Łotwą, utrzymujący bliskie więzi polityczne i gospodarcze z Rosją. Stolica, Mińsk, została niemal doszczętnie zniszczona podczas II wojny światowej i starannie odbudowana w monumentalnym stylu radzieckim, z szerokimi alejami i okazałymi placami. Kraj ma bogatą tradycję sztuki ludowej, tkactwa i rzemiosła w drewnie.",
    // BE
    "Belgium is a small but densely populated country in Western Europe that serves as the de facto capital of the European Union, hosting the EU's major institutions in Brussels. The country is divided into three linguistic communities — Dutch-speaking Flanders, French-speaking Wallonia, and a small German-speaking area — giving it a complex federal structure. Belgium is celebrated globally for its chocolate, beer, waffles, and its rich tradition of comic art.":
      "Belgia to niewielki, ale gęsto zaludniony kraj w Europie Zachodniej, który pełni rolę nieformalnej stolicy Unii Europejskiej: w Brukseli mają siedziby najważniejsze instytucje UE. Kraj dzieli się na trzy wspólnoty językowe – niderlandzkojęzyczną Flandrię, francuskojęzyczną Walonię i niewielki obszar niemieckojęzyczny – co daje mu złożony ustrój federalny. Belgia słynie na całym świecie z czekolady, piwa, gofrów i bogatej tradycji komiksu.",
    // BA
    "Bosnia and Herzegovina is a country in the western Balkans with a complex administrative structure established by the 1995 Dayton Agreement following the Bosnian War. The country is home to a mix of Bosniak, Serb, and Croat communities sharing a mountainous, almost landlocked landscape threaded with rivers. Sarajevo, the capital, famously hosted the 1984 Winter Olympics and is known for its blend of Ottoman, Austro-Hungarian, and socialist architectural heritage.":
      "Bośnia i Hercegowina to kraj na zachodnich Bałkanach o złożonym ustroju administracyjnym, który ustanowiło porozumienie z Dayton z 1995 roku, kończące wojnę w Bośni. Mieszkają tu Boszniacy, Serbowie i Chorwaci, a ich wspólna ziemia jest górzysta, poprzecinana rzekami i niemal odcięta od morza. Stolica, Sarajewo, gościła w 1984 roku zimowe igrzyska olimpijskie i słynie z połączenia architektury osmańskiej, austro-węgierskiej i socjalistycznej.",
    // BG
    "Bulgaria is a country in southeastern Europe on the Black Sea coast with one of the longest recorded national histories in Europe, having been founded as a state in 681 AD. The Cyrillic alphabet, now used by hundreds of millions of people, was developed in the First Bulgarian Empire in the 9th century by disciples of Saints Cyril and Methodius. Bulgaria is known for its rose oil production, ancient Thracian treasures, Black Sea resorts, and UNESCO-listed Rila Monastery.":
      "Bułgaria to kraj w południowo-wschodniej Europie nad Morzem Czarnym, z jedną z najdłużej udokumentowanych historii państwowych w Europie: państwo powstało w 681 roku n.e. Cyrylica, której używają dziś setki milionów ludzi, powstała w IX wieku w Pierwszym Państwie Bułgarskim, stworzona przez uczniów świętych Cyryla i Metodego. Bułgaria słynie z olejku różanego, starożytnych skarbów trackich, kurortów nad Morzem Czarnym i Monasteru Rilskiego wpisanego na listę UNESCO.",
    // HR
    "Croatia stretches along the eastern Adriatic Sea and is known for its dramatic coastline, more than a thousand islands, and well-preserved medieval cities. Dubrovnik, encircled by massive limestone walls, is one of Europe's most iconic historic cities and has been a UNESCO World Heritage Site since 1979. Croatia joined the European Union in 2013 and is famous worldwide for the crystalline waterfalls of Plitvice Lakes National Park.":
      "Chorwacja ciągnie się wzdłuż wschodniego wybrzeża Adriatyku i słynie z malowniczego wybrzeża, ponad tysiąca wysp oraz dobrze zachowanych średniowiecznych miast. Dubrownik, otoczony potężnymi wapiennymi murami, to jedno z najbardziej rozpoznawalnych zabytkowych miast Europy, od 1979 roku wpisane na listę światowego dziedzictwa UNESCO. Chorwacja wstąpiła do Unii Europejskiej w 2013 roku, a na całym świecie znana jest z krystalicznie czystych wodospadów Parku Narodowego Jezior Plitwickich.",
    // CY
    "Cyprus is an island nation in the Eastern Mediterranean — the third-largest island in the sea — known as the mythological birthplace of the goddess Aphrodite. The island has been divided since 1974, with the northern portion under Turkish administration and the internationally recognized Republic of Cyprus governing the south. It is famous for its warm climate, ancient ruins, Venetian walls, and the unique copper-colored map depicted on its national flag.":
      "Cypr to wyspiarskie państwo we wschodniej części Morza Śródziemnego – trzecia co do wielkości wyspa tego morza – według mitów miejsce narodzin bogini Afrodyty. Od 1974 roku wyspa jest podzielona: północ jest pod administracją turecką, a południem rządzi uznawana przez społeczność międzynarodową Republika Cypryjska. Cypr słynie z ciepłego klimatu, starożytnych ruin, weneckich murów i niezwykłej, miedzianej mapy wyspy na fladze państwowej.",
    // CZ
    "The Czech Republic, also called Czechia, is a landlocked Central European country celebrated for its medieval architecture, rich brewing tradition, and wealth of historic towns. Prague, the capital, served as an imperial seat of the Holy Roman Empire and remains one of the best-preserved Gothic and Baroque cities in Europe. Czechoslovakia peacefully dissolved into the Czech Republic and Slovakia in 1993, an event known as the Velvet Divorce.":
      "Czechy, oficjalnie Republika Czeska, to śródlądowy kraj w Europie Środkowej, słynący ze średniowiecznej architektury, bogatych tradycji piwowarskich i wielu zabytkowych miasteczek. Stolica, Praga, była siedzibą cesarzy Świętego Cesarstwa Rzymskiego i do dziś należy do najlepiej zachowanych gotyckich i barokowych miast Europy. W 1993 roku Czechosłowacja pokojowo podzieliła się na Czechy i Słowację – wydarzenie to nazywa się aksamitnym rozwodem.",
    // DK
    "Denmark is a Nordic nation comprising the Jutland Peninsula and numerous islands, consistently ranking among the world's happiest and most prosperous countries. The Danish flag, the Dannebrog, is the oldest national flag still in use by an independent nation, dating to at least 1370. Denmark is a constitutional monarchy with a long maritime trading tradition, and its territories include Greenland, the world's largest island.":
      "Dania to kraj nordycki obejmujący Półwysep Jutlandzki i liczne wyspy, regularnie zaliczany do najszczęśliwszych i najzamożniejszych państw świata. Flaga Danii, Dannebrog, to najstarsza flaga narodowa wciąż używana przez niepodległe państwo: istnieje co najmniej od 1370 roku. Dania jest monarchią konstytucyjną z długą tradycją handlu morskiego, a do jej terytoriów należy Grenlandia, największa wyspa świata.",
    // EE
    "Estonia is one of the three Baltic states on the eastern shore of the Baltic Sea, having re-declared independence from the Soviet Union in 1991 as one of its first republics to do so. It rapidly transformed into one of the world's most digitally advanced societies, pioneering e-government, digital voting, and the concept of e-residency. Tallinn, the capital, has one of the best-preserved medieval old towns in all of Northern Europe.":
      "Estonia to jedno z trzech państw bałtyckich na wschodnim wybrzeżu Morza Bałtyckiego; w 1991 roku jako jedna z pierwszych republik radzieckich ponownie ogłosiła niepodległość od ZSRR. Szybko stała się jednym z najbardziej cyfrowych społeczeństw świata, pionierem e-administracji, głosowania przez internet i e-rezydencji. Stolica, Tallinn, ma jedno z najlepiej zachowanych średniowiecznych starych miast w całej Europie Północnej.",
    // FI
    "Finland is a Nordic country bordering Sweden, Norway, and Russia, known for its vast forests, tens of thousands of lakes, and the spectacular aurora borealis. It was part of Sweden for more than five centuries before becoming a Russian Grand Duchy in 1809 and declaring independence in 1917. Finland consistently ranks at the very top of global happiness, education, and quality-of-life indices.":
      "Finlandia to kraj nordycki graniczący ze Szwecją, Norwegią i Rosją, znany z rozległych lasów, dziesiątek tysięcy jezior i zachwycającej zorzy polarnej. Przez ponad pięć stuleci należała do Szwecji, w 1809 roku stała się Wielkim Księstwem w granicach Rosji, a w 1917 roku ogłosiła niepodległość. W światowych rankingach szczęścia, edukacji i jakości życia Finlandia stale zajmuje czołowe miejsca.",
    // FR
    "France is one of the world's most visited countries, attracting around 100 million foreign tourists annually, and a founding member of the European Union and a permanent member of the UN Security Council. It has been a major cultural, philosophical, and political force in Western civilization for centuries. Paris, the capital, is globally associated with art, fashion, gastronomy, the Eiffel Tower, and some of the world's greatest museums.":
      "Francja to jeden z najczęściej odwiedzanych krajów świata – co roku przyjeżdża tu około 100 milionów zagranicznych turystów – członek założyciel Unii Europejskiej i stały członek Rady Bezpieczeństwa ONZ. Od stuleci jest jedną z głównych sił kulturalnych, filozoficznych i politycznych cywilizacji zachodniej. Stolica, Paryż, kojarzy się na całym świecie ze sztuką, modą, kuchnią, wieżą Eiffla i jednymi z najwspanialszych muzeów świata.",
    // DE
    "Germany is the most populous country in the European Union and the largest economy in Europe, known worldwide for its engineering, automotive industry, and precision manufacturing. Reunified in 1990 after four decades of division, Germany became a leading force in European politics and global trade. Berlin, the capital, is one of Europe's most culturally vibrant cities with a history that spans Prussian grandeur, division, and remarkable reunification.":
      "Niemcy to najludniejszy kraj Unii Europejskiej i największa gospodarka Europy, znana na całym świecie z inżynierii, przemysłu motoryzacyjnego i precyzyjnej produkcji. Zjednoczone ponownie w 1990 roku po czterech dekadach podziału, Niemcy stały się jedną z wiodących sił w polityce europejskiej i handlu światowym. Stolica, Berlin, to jedno z najbardziej tętniących kulturą miast Europy, o historii obejmującej pruski przepych, podział i niezwykłe zjednoczenie.",
    // GR
    "Greece is widely regarded as the cradle of Western civilization, birthplace of democracy, Western philosophy, the Olympic Games, and significant foundations of modern literature and science. The country consists of a mountainous mainland peninsula and about 6,000 islands and islets, of which about 230 are inhabited. Athens, one of the world's oldest cities, has a recorded history of more than 3,400 years and is home to the ancient Acropolis.":
      "Grecja uchodzi za kolebkę cywilizacji zachodniej: tu narodziły się demokracja, filozofia zachodnia i igrzyska olimpijskie, a także ważne podstawy współczesnej literatury i nauki. Kraj składa się z górzystego półwyspu na lądzie stałym oraz około 6000 wysp i wysepek, z których zamieszkanych jest około 230. Ateny, jedno z najstarszych miast świata, mają ponad 3400 lat udokumentowanej historii, a wznosi się nad nimi starożytny Akropol.",
    // HU
    "Hungary is a landlocked Central European country with a language unrelated to its Slavic and Germanic neighbors, belonging to the Finno-Ugric language family. Budapest, formed by the union of Buda and Pest in 1873, is often called the 'Paris of the East' for its grand boulevards, thermal baths, and ornate parliament building on the Danube. Hungary was a major power within the Austro-Hungarian Empire and joined the European Union in 2004.":
      "Węgry to śródlądowy kraj w Europie Środkowej, którego język nie jest spokrewniony z językami słowiańskich i germańskich sąsiadów: należy do rodziny ugrofińskiej. Budapeszt, powstały w 1873 roku z połączenia Budy i Pesztu, często nazywany jest „Paryżem Wschodu” ze względu na wielkie bulwary, kąpieliska termalne i okazały gmach parlamentu nad Dunajem. Węgry były jedną z głównych sił Austro-Węgier, a w 2004 roku wstąpiły do Unii Europejskiej.",
    // IS
    "Iceland is a Nordic island nation in the North Atlantic, the most sparsely populated country in Europe and one of the most geologically active places on Earth, home to active volcanoes, geysers, hot springs, and vast lava fields. Despite its position near the Arctic Circle, the Gulf Stream keeps its coastal areas relatively mild. Iceland's parliament, the Althing, founded in 930 AD, is often called the world's oldest parliament.":
      "Islandia to nordyckie państwo wyspiarskie na Północnym Atlantyku, najrzadziej zaludniony kraj Europy i jedno z najbardziej aktywnych geologicznie miejsc na Ziemi, pełne czynnych wulkanów, gejzerów, gorących źródeł i rozległych pól lawy. Choć leży blisko koła podbiegunowego, Golfsztrom sprawia, że na wybrzeżach jest stosunkowo łagodnie. Islandzki parlament, Althing, założony w 930 roku n.e., często nazywany jest najstarszym parlamentem świata.",
    // IE
    "Ireland is an island nation in northwestern Europe known for its lush green landscapes, rich literary heritage from writers like Oscar Wilde and James Joyce, and vibrant Celtic culture. The island is divided between the Republic of Ireland and Northern Ireland, which is part of the United Kingdom. Ireland joined the European Economic Community in 1973 and has since become one of Europe's most prosperous economies, home to the European headquarters of many global technology companies.":
      "Irlandia to państwo wyspiarskie w północno-zachodniej Europie, znane z soczyście zielonych krajobrazów, bogatego dziedzictwa literackiego takich pisarzy jak Oscar Wilde i James Joyce oraz żywej kultury celtyckiej. Wyspa jest podzielona między Republikę Irlandii a Irlandię Północną, która należy do Wielkiej Brytanii. Irlandia przystąpiła do Europejskiej Wspólnoty Gospodarczej w 1973 roku i od tego czasu stała się jedną z najzamożniejszych gospodarek Europy, w której europejskie siedziby ma wiele światowych firm technologicznych.",
    // IT
    "Italy is a southern European country occupying the boot-shaped peninsula that reaches into the Mediterranean, together with the islands of Sicily and Sardinia. The heart of the ancient Roman Empire and the birthplace of the Renaissance, Italy has shaped Western art, architecture, music, and cuisine more than almost any other nation. It holds more UNESCO World Heritage Sites than any country on Earth, and Rome, the capital, completely surrounds the independent Vatican City. Italy unified into a single kingdom only in 1861.":
      "Włochy to kraj w Europie Południowej, zajmujący półwysep w kształcie buta wysunięty w Morze Śródziemne, wraz z wyspami Sycylią i Sardynią. Jako serce starożytnego Cesarstwa Rzymskiego i kolebka renesansu Włochy ukształtowały zachodnią sztukę, architekturę, muzykę i kuchnię jak mało który kraj. Mają więcej obiektów z listy światowego dziedzictwa UNESCO niż jakikolwiek inny kraj na Ziemi, a stolica, Rzym, całkowicie otacza niepodległe Państwo Watykańskie. W jedno królestwo Włochy zjednoczyły się dopiero w 1861 roku.",
    // XK
    "Kosovo is one of the world's newest countries, having declared independence from Serbia in 2008 following a period of international administration after the 1998-99 conflict. It is recognized by over 100 UN member states and is a predominantly Albanian-populated territory with significant Serbian Orthodox cultural heritage, including medieval monasteries that are UNESCO World Heritage Sites. Pristina is its rapidly developing capital and largest city.":
      "Kosowo to jedno z najmłodszych państw świata: ogłosiło niepodległość od Serbii w 2008 roku, po okresie administracji międzynarodowej, która nastała po konflikcie z lat 1998–1999. Uznaje je ponad 100 państw członkowskich ONZ. Zamieszkują je głównie Albańczycy, ale ma też bogate dziedzictwo serbskiej kultury prawosławnej, w tym średniowieczne monastery wpisane na listę światowego dziedzictwa UNESCO. Prisztina to szybko rozwijająca się stolica i największe miasto kraju.",
    // LV
    "Latvia is one of the three Baltic states, situated between Estonia and Lithuania on the eastern shore of the Baltic Sea. It regained independence from the Soviet Union in 1991 and joined both NATO and the European Union in 2004. Riga, the capital, is the largest city in the Baltic states and is renowned for its outstanding collection of Art Nouveau architecture — the highest concentration of such buildings in the world.":
      "Łotwa to jedno z trzech państw bałtyckich, położone między Estonią a Litwą na wschodnim wybrzeżu Morza Bałtyckiego. W 1991 roku odzyskała niepodległość od ZSRR, a w 2004 roku wstąpiła zarówno do NATO, jak i do Unii Europejskiej. Stolica, Ryga, to największe miasto państw bałtyckich, słynące z wyjątkowego zespołu secesyjnej architektury – to największe skupisko takich budynków na świecie.",
    // LI
    "Liechtenstein is a tiny doubly landlocked microstate in Central Europe nestled between Switzerland and Austria, and is one of only two countries in the world entirely surrounded by landlocked countries. Despite covering just 160 square kilometers, it has one of the world's highest per-capita incomes and is a significant international financial center. Liechtenstein is a constitutional monarchy ruled by the Prince of Liechtenstein and has no airport.":
      "Liechtenstein to maleńkie państewko w Europie Środkowej, wciśnięte między Szwajcarię a Austrię, podwójnie śródlądowe: to jeden z zaledwie dwóch krajów świata otoczonych wyłącznie przez kraje bez dostępu do morza. Choć zajmuje tylko 160 km², ma jeden z najwyższych dochodów na mieszkańca na świecie i jest ważnym międzynarodowym ośrodkiem finansowym. Liechtenstein to monarchia konstytucyjna, na której czele stoi książę Liechtensteinu; kraj nie ma lotniska.",
    // LT
    "Lithuania is the southernmost and largest of the three Baltic states and was historically the center of the Grand Duchy of Lithuania, one of the largest states in medieval Europe. It was the first Soviet republic to declare independence in 1990 and joined both NATO and the EU in 2004. Vilnius, the capital, is known for its remarkably well-preserved Baroque old town, a UNESCO World Heritage Site.":
      "Litwa to najbardziej wysunięte na południe i największe z trzech państw bałtyckich, a w przeszłości ośrodek Wielkiego Księstwa Litewskiego, jednego z największych państw średniowiecznej Europy. W 1990 roku jako pierwsza republika radziecka ogłosiła niepodległość, a w 2004 roku wstąpiła zarówno do NATO, jak i do UE. Stolica, Wilno, słynie z wyjątkowo dobrze zachowanego barokowego Starego Miasta, wpisanego na listę światowego dziedzictwa UNESCO.",
    // LU
    "Luxembourg is a small landlocked grand duchy in Western Europe, bordered by Belgium, France, and Germany, and is one of the wealthiest countries in the world per capita. It hosts key European Union institutions and is a major center for European banking and finance. Despite its tiny size, Luxembourg has three official languages — Luxembourgish, French, and German — reflecting its position at the crossroads of European cultures.":
      "Luksemburg to niewielkie śródlądowe wielkie księstwo w Europie Zachodniej, graniczące z Belgią, Francją i Niemcami, jeden z najbogatszych krajów świata w przeliczeniu na mieszkańca. Mają tu siedziby ważne instytucje Unii Europejskiej, a kraj jest dużym europejskim ośrodkiem bankowości i finansów. Mimo maleńkich rozmiarów Luksemburg ma trzy języki urzędowe – luksemburski, francuski i niemiecki – co odzwierciedla jego położenie na skrzyżowaniu kultur Europy.",
    // MT
    "Malta is a small Mediterranean archipelago south of Sicily and one of the world's smallest and most densely populated countries. Its strategic location has made it a crossroads of civilizations for millennia, ruled by the Phoenicians, Romans, Arabs, Normans, Knights of St John, French, and British. The island has an extraordinary concentration of prehistoric temples, Baroque architecture, and ancient fortifications, and joined the EU in 2004.":
      "Malta to niewielki archipelag na Morzu Śródziemnym na południe od Sycylii i jeden z najmniejszych oraz najgęściej zaludnionych krajów świata. Dzięki strategicznemu położeniu od tysiącleci była skrzyżowaniem cywilizacji: rządzili nią Fenicjanie, Rzymianie, Arabowie, Normanowie, joannici, Francuzi i Brytyjczycy. Na wyspie znajduje się niezwykłe skupisko prehistorycznych świątyń, barokowej architektury i dawnych fortyfikacji; w 2004 roku Malta wstąpiła do UE.",
    // MD
    "Moldova is a small landlocked country in Eastern Europe bordered by Romania and Ukraine, one of Europe's least visited yet historically fascinating nations. Gaining independence from the Soviet Union in 1991, it navigates the challenge of the breakaway region of Transnistria, which has functioned as a de facto separate state since 1990. Moldova has a long winemaking tradition stretching back thousands of years and is known for producing excellent wines.":
      "Mołdawia to niewielki śródlądowy kraj w Europie Wschodniej, graniczący z Rumunią i Ukrainą, jeden z najrzadziej odwiedzanych, a zarazem najciekawszych historycznie krajów Europy. Niepodległość od ZSRR uzyskała w 1991 roku i od tamtej pory mierzy się z problemem separatystycznego Naddniestrza, które od 1990 roku działa jak odrębne państwo de facto. Mołdawia ma tysiącletnie tradycje winiarskie i słynie z doskonałych win.",
    // MC
    "Monaco is a tiny city-state on the French Riviera, the world's second-smallest country by area after Vatican City, and the most densely populated sovereign state in the world. Synonymous with luxury, it is home to the famous Monte Carlo Casino, the Formula One Monaco Grand Prix, and a high concentration of the world's wealthiest individuals. The Grimaldi family has ruled Monaco since 1297, making it one of the world's oldest ruling dynasties.":
      "Monako to maleńkie miasto-państwo na Lazurowym Wybrzeżu, drugi po Watykanie najmniejszy kraj świata pod względem powierzchni i najgęściej zaludnione suwerenne państwo świata. Monako, synonim luksusu, słynie z kasyna w Monte Carlo i wyścigu Formuły 1 o Grand Prix Monako, a mieszka tu wyjątkowo wielu najbogatszych ludzi świata. Ród Grimaldich rządzi Monako od 1297 roku i jest jedną z najstarszych panujących dynastii na świecie.",
    // ME
    "Montenegro is a small Balkan nation on the Adriatic Sea that declared independence from the State Union of Serbia and Montenegro in 2006. Its name means 'Black Mountain' in Venetian, after the dark forests of Mount Lovćen. The country is known for its dramatic mountain landscape, medieval walled towns, and the stunning Bay of Kotor, sometimes described as Europe's southernmost fjord.":
      "Czarnogóra to niewielkie państwo bałkańskie nad Adriatykiem, które w 2006 roku ogłosiło niepodległość, opuszczając państwo związkowe Serbii i Czarnogóry. Jej nazwa po wenecku oznacza „Czarną Górę” – od ciemnych lasów porastających górę Lovćen. Kraj słynie z dramatycznych górskich krajobrazów, średniowiecznych miasteczek otoczonych murami i zachwycającej Zatoki Kotorskiej, nazywanej czasem najdalej na południe wysuniętym fiordem Europy.",
    // NL
    "The Netherlands is a densely populated country in Western Europe famous for its flat landscape, extensive canal systems, windmills, tulip fields, and masters of Dutch Golden Age painting such as Rembrandt and Vermeer. A historically significant maritime and trading nation, the Netherlands built a major colonial empire during its 17th-century Golden Age. Amsterdam is the constitutional capital while The Hague is the seat of government and home to the International Court of Justice.":
      "Holandia to gęsto zaludniony kraj w Europie Zachodniej, słynący z płaskiego krajobrazu, rozległych sieci kanałów, wiatraków, pól tulipanów i mistrzów malarstwa złotego wieku, takich jak Rembrandt i Vermeer. Jako dawna potęga morska i handlowa Holandia zbudowała w swoim złotym wieku, w XVII stuleciu, wielkie imperium kolonialne. Amsterdam jest stolicą według konstytucji, a Haga – siedzibą rządu i Międzynarodowego Trybunału Sprawiedliwości.",
    // MK
    "North Macedonia is a small landlocked country in the southern Balkans that was part of Yugoslavia until 1991. A prolonged dispute with Greece over the use of the name 'Macedonia' was resolved in 2019 when it officially became the Republic of North Macedonia. Skopje, the capital, was largely destroyed by a devastating earthquake in 1963 and was rebuilt over subsequent decades, and is home to one of the largest and oldest bazaars in the Balkans.":
      "Macedonia Północna to niewielki śródlądowy kraj na południu Bałkanów, który do 1991 roku należał do Jugosławii. Długi spór z Grecją o nazwę „Macedonia” zakończył się w 2019 roku, gdy państwo oficjalnie przyjęło nazwę Republika Macedonii Północnej. Stolica, Skopje, została w dużej części zniszczona przez katastrofalne trzęsienie ziemi w 1963 roku i odbudowywana przez kolejne dziesięciolecia; znajduje się tu jeden z największych i najstarszych bazarów na Bałkanach.",
    // NO
    "Norway is a Nordic country occupying the western part of the Scandinavian Peninsula, famous for its dramatic fjords, the aurora borealis, the midnight sun, and a remarkably high standard of living. The country manages one of the world's largest sovereign wealth funds, generated from its offshore oil and gas revenues. Norway has a strong tradition of international peacekeeping and humanitarian aid and consistently ranks among the best countries in the world for human development.":
      "Norwegia to kraj nordycki zajmujący zachodnią część Półwyspu Skandynawskiego, słynący z malowniczych fiordów, zorzy polarnej, dnia polarnego i wyjątkowo wysokiego poziomu życia. Kraj zarządza jednym z największych na świecie państwowych funduszy majątkowych, zasilanym dochodami z wydobycia ropy i gazu spod dna morza. Norwegia ma silną tradycję udziału w misjach pokojowych i pomocy humanitarnej, a w rankingach rozwoju społecznego stale należy do najlepszych krajów świata.",
    // PL
    "Poland is one of the largest countries in Central Europe, with a turbulent history shaped by centuries of partition and occupation by neighboring empires. Warsaw, the capital, was almost entirely destroyed during World War II and was painstakingly rebuilt by its citizens, with the historic center now a UNESCO World Heritage Site. Poland joined NATO in 1999 and the European Union in 2004 and has become one of Europe's fastest-growing economies.":
      "Polska to jeden z największych krajów Europy Środkowej, o burzliwej historii, którą przez stulecia kształtowały rozbiory i okupacje ze strony sąsiednich mocarstw. Stolica, Warszawa, została niemal całkowicie zniszczona podczas II wojny światowej i mozolnie odbudowana przez mieszkańców; jej Stare Miasto jest dziś wpisane na listę światowego dziedzictwa UNESCO. Polska wstąpiła do NATO w 1999 roku, a do Unii Europejskiej w 2004 roku i stała się jedną z najszybciej rozwijających się gospodarek Europy.",
    // PT
    "Portugal occupies the southwestern tip of continental Europe and was once the center of one of history's most far-reaching maritime empires. Portuguese navigators in the 15th and 16th centuries opened sea routes to Africa, Asia, and the Americas, fundamentally reshaping global trade. Today Portugal is known for its fado music, azulejo tilework, pastel de nata custard tarts, port wine, and is one of the oldest nation-states in Europe.":
      "Portugalia zajmuje południowo-zachodni kraniec kontynentalnej Europy i była niegdyś ośrodkiem jednego z najrozleglejszych imperiów morskich w historii. Portugalscy żeglarze w XV i XVI wieku otworzyli szlaki morskie do Afryki, Azji i Ameryki, całkowicie zmieniając światowy handel. Dziś Portugalia słynie z muzyki fado, płytek azulejos, babeczek pastel de nata i wina porto, a także jest jednym z najstarszych państw narodowych w Europie.",
    // RO
    "Romania is a country at the intersection of Central, Eastern, and Southeastern Europe, home to the legendary Transylvania region, the Carpathian Mountains, and the biodiverse Danube Delta. The country emerged dramatically from communist rule in December 1989, when Nicolae Ceaușescu's government was overthrown in the only violent revolution of the Eastern Bloc's 1989 wave. Romania joined the EU in 2007 and is known for its medieval citadels, painted monasteries of Bucovina, and unique folk traditions.":
      "Rumunia leży na styku Europy Środkowej, Wschodniej i Południowo-Wschodniej; to kraj legendarnej Transylwanii, Karpat i tętniącej życiem delty Dunaju. Kraj wyrwał się spod rządów komunistów w dramatycznych okolicznościach w grudniu 1989 roku, gdy reżim Nicolae Ceaușescu obalono w jedynej krwawej rewolucji z fali przemian w bloku wschodnim w 1989 roku. Rumunia wstąpiła do UE w 2007 roku i słynie ze średniowiecznych twierdz, malowanych monasterów Bukowiny i niepowtarzalnych tradycji ludowych.",
    // RU
    "Russia is the world's largest country by land area, spanning eleven time zones and stretching from Eastern Europe across northern Asia to the Pacific Ocean. Moscow, the capital, is one of Europe's largest cities and a major global political, economic, and cultural center. Russia has an extraordinarily rich literary and artistic heritage, with writers like Tolstoy and Dostoevsky, composers like Tchaikovsky and Stravinsky, and a deep tradition of classical ballet.":
      "Rosja to największy kraj świata pod względem powierzchni: rozciąga się na jedenaście stref czasowych, od Europy Wschodniej przez północną Azję aż po Ocean Spokojny. Stolica, Moskwa, to jedno z największych miast Europy i ważny światowy ośrodek polityczny, gospodarczy i kulturalny. Rosja ma niezwykle bogate dziedzictwo literackie i artystyczne: pisarzy takich jak Tołstoj i Dostojewski, kompozytorów takich jak Czajkowski i Strawiński oraz głęboką tradycję baletu klasycznego.",
    // SM
    "San Marino is a landlocked microstate entirely surrounded by Italy, and according to tradition was founded in 301 AD, making it the world's oldest republic still in existence. Its territory consists of the slopes of Mount Titano, topped by three medieval fortified towers that have overlooked the surrounding Italian plain for centuries. Despite being completely surrounded by Italian territory, San Marino maintains its own government, passport, and distinct national identity.":
      "San Marino to śródlądowe państewko w całości otoczone przez Włochy; według tradycji założono je w 301 roku n.e., co czyni je najstarszą wciąż istniejącą republiką świata. Jego terytorium tworzą stoki góry Titano, zwieńczonej trzema średniowiecznymi warownymi wieżami, które od stuleci górują nad włoską równiną. Choć San Marino jest zewsząd otoczone terytorium Włoch, ma własny rząd, paszporty i odrębną tożsamość narodową.",
    // RS
    "Serbia is a landlocked Balkan country that was historically the dominant republic within the former Yugoslavia. Belgrade, the capital, sits at the confluence of the Sava and Danube rivers and has been an important regional hub for thousands of years — it has been destroyed and rebuilt more than 40 times in its history. Serbia is known for its vibrant music scene, including the Exit Festival, and a rich Eastern Orthodox Christian heritage with important medieval monasteries.":
      "Serbia to śródlądowy kraj bałkański, który w przeszłości był dominującą republiką dawnej Jugosławii. Stolica, Belgrad, leży u zbiegu Sawy i Dunaju i od tysięcy lat jest ważnym ośrodkiem regionu – w swojej historii była niszczona i odbudowywana ponad 40 razy. Serbia słynie z żywej sceny muzycznej, z festiwalem Exit na czele, oraz z bogatego dziedzictwa prawosławia z ważnymi średniowiecznymi monasterami.",
    // SK
    "Slovakia is a landlocked Central European country sharing borders with Austria, Czech Republic, Hungary, Poland, and Ukraine. It was joined with the Czech Republic in Czechoslovakia until the two nations amicably separated in 1993 in the Velvet Divorce. Bratislava, the capital, is the only national capital that borders two other countries, Austria and Hungary, and lies less than 60 kilometers from Vienna.":
      "Słowacja to śródlądowy kraj w Europie Środkowej, graniczący z Austrią, Czechami, Węgrami, Polską i Ukrainą. Razem z Czechami tworzyła Czechosłowację, aż w 1993 roku oba narody polubownie się rozdzieliły w ramach aksamitnego rozwodu. Stolica, Bratysława, to jedyna stolica państwa granicząca z dwoma innymi krajami, Austrią i Węgrami, i leży niespełna 60 km od Wiednia.",
    // SI
    "Slovenia is one of the smallest and most prosperous countries in Central Europe, known for its alpine terrain, pristine lakes, medieval old towns, and remarkable biodiversity packed into a small area. It was the first former Yugoslav republic to join the European Union in 2004. Lake Bled, with its island church and clifftop castle reflected in turquoise glacial waters, is one of Europe's most photographed and widely recognized landscapes.":
      "Słowenia to jeden z najmniejszych i najzamożniejszych krajów Europy Środkowej, znany z alpejskiego krajobrazu, krystalicznie czystych jezior, średniowiecznych starych miast i niezwykłej różnorodności przyrody na niewielkim obszarze. W 2004 roku jako pierwsza z dawnych republik jugosłowiańskich wstąpiła do Unii Europejskiej. Jezioro Bled z kościołem na wyspie i zamkiem na skale, odbijającymi się w turkusowej wodzie polodowcowej, to jeden z najczęściej fotografowanych i najbardziej rozpoznawalnych krajobrazów Europy.",
    // ES
    "Spain is the second-largest country in the European Union by area, situated on the Iberian Peninsula with additional territory in the Canary Islands, Balearic Islands, and two cities on the North African coast. It has a rich cultural heritage blending Roman, Moorish, and Christian traditions, visible in its architecture, art, cuisine, and festivals. Spain has more UNESCO World Heritage Sites than almost any other country and is one of the world's most visited nations.":
      "Hiszpania to drugi pod względem powierzchni kraj Unii Europejskiej, położony na Półwyspie Iberyjskim; należą do niej też Wyspy Kanaryjskie, Baleary i dwa miasta na wybrzeżu Afryki Północnej. Ma bogate dziedzictwo kulturowe, łączące tradycje rzymskie, mauretańskie i chrześcijańskie, widoczne w architekturze, sztuce, kuchni i świętach. Hiszpania ma więcej obiektów z listy światowego dziedzictwa UNESCO niż niemal jakikolwiek inny kraj i należy do najczęściej odwiedzanych państw świata.",
    // SE
    "Sweden is the largest country in Northern Europe and is known for its progressive social model, high standard of living, and a long tradition of neutrality, which it set aside to join NATO in 2024. It is home to the Nobel Prizes, awarded each year in Stockholm (the Peace Prize in Oslo), and has produced globally influential exports including IKEA, Spotify, Volvo, ABBA, and a remarkable tradition of children's literature. Sweden joined the European Union in 1995 and has one of the world's highest rates of gender equality.":
      "Szwecja to największy kraj Europy Północnej, znany z postępowego modelu społecznego, wysokiego poziomu życia i długiej tradycji neutralności, z której zrezygnowała, by w 2024 roku wstąpić do NATO. To ojczyzna Nagród Nobla, wręczanych co roku w Sztokholmie (Pokojowej Nagrody Nobla – w Oslo), a światową popularność zdobyły takie szwedzkie marki i zjawiska jak IKEA, Spotify, Volvo, ABBA i znakomita literatura dziecięca. Szwecja wstąpiła do Unii Europejskiej w 1995 roku i należy do krajów o najwyższym poziomie równouprawnienia płci na świecie.",
    // CH
    "Switzerland is a landlocked country in Central Europe famous for its stunning alpine scenery, precision watchmaking, chocolate, cheese, and centuries of political neutrality. The Swiss Confederation, traditionally dated to 1291, is one of the world's oldest federations and has maintained armed neutrality in European conflicts since 1815. Switzerland is home to the International Red Cross (founded there in 1863), numerous United Nations agencies, and has four official national languages: German, French, Italian, and Romansh.":
      "Szwajcaria to śródlądowy kraj w Europie Środkowej, słynący z zachwycających alpejskich krajobrazów, precyzyjnych zegarków, czekolady, sera i wielowiekowej neutralności politycznej. Konfederacja Szwajcarska, której początki tradycyjnie datuje się na 1291 rok, to jedna z najstarszych federacji świata; od 1815 roku zachowuje zbrojną neutralność w konfliktach europejskich. W Szwajcarii mają siedziby Międzynarodowy Czerwony Krzyż (założony tu w 1863 roku) i liczne agendy ONZ, a kraj ma cztery języki narodowe: niemiecki, francuski, włoski i retoromański.",
    // UA
    "Ukraine is the largest country situated entirely within Europe, a vast nation with a rich agricultural tradition — it was once called the 'breadbasket of Europe' — and significant mineral and industrial resources. Kyiv, one of Eastern Europe's oldest and most historic cities, was the capital of the medieval Kyivan Rus state, a major cultural and political center of early medieval Europe. Ukraine declared independence from the Soviet Union in 1991 and has resisted a full-scale Russian invasion since 2022.":
      "Ukraina to największy kraj leżący w całości w Europie, rozległe państwo o bogatych tradycjach rolniczych – nazywano ją niegdyś „spichlerzem Europy” – i dużych zasobach surowców oraz przemysłu. Kijów, jedno z najstarszych i najbardziej historycznych miast Europy Wschodniej, był stolicą średniowiecznej Rusi Kijowskiej, ważnego ośrodka kultury i polityki we wczesnośredniowiecznej Europie. Ukraina ogłosiła niepodległość od ZSRR w 1991 roku, a od 2022 roku broni się przed pełnoskalową inwazją Rosji.",
    // GB
    "The United Kingdom consists of four constituent nations — England, Scotland, Wales, and Northern Ireland — and was historically the center of the world's largest empire, covering approximately a quarter of Earth's land surface at its peak. London, the capital, is one of the world's leading financial, cultural, and political cities, home to institutions from the British Museum to the Houses of Parliament. The UK is a founding member of NATO and a permanent member of the UN Security Council.":
      "Wielka Brytania składa się z czterech krajów – Anglii, Szkocji, Walii i Irlandii Północnej – i była niegdyś ośrodkiem największego imperium w dziejach, które u szczytu potęgi obejmowało mniej więcej jedną czwartą lądów Ziemi. Stolica, Londyn, to jedno z czołowych światowych centrów finansów, kultury i polityki, z takimi instytucjami jak British Museum i gmach parlamentu. Wielka Brytania jest członkiem założycielem NATO i stałym członkiem Rady Bezpieczeństwa ONZ.",
    // VA
    "Vatican City is the world's smallest internationally recognized country, an independent city-state entirely within Rome covering just 44 hectares. It serves as the headquarters of the Roman Catholic Church and the residence of the Pope, giving this tiny territory immense religious significance for over 1.3 billion Catholics worldwide. Vatican City is home to St Peter's Basilica, the Sistine Chapel with Michelangelo's famous ceiling fresco, and some of the world's most important art and historical collections.":
      "Watykan to najmniejsze uznawane na arenie międzynarodowej państwo świata, niepodległe miasto-państwo w całości położone w Rzymie, o powierzchni zaledwie 44 hektarów. Jest siedzibą Kościoła rzymskokatolickiego i rezydencją papieża, dlatego to maleńkie terytorium ma ogromne znaczenie religijne dla ponad 1,3 mld katolików na świecie. W Watykanie znajdują się Bazylika Świętego Piotra, Kaplica Sykstyńska ze słynnym freskiem Michała Anioła na sklepieniu oraz jedne z najważniejszych zbiorów sztuki i pamiątek historycznych na świecie.",
    // DZ
    "Algeria is the largest country in Africa and in the Arab world by area, located in North Africa with a Mediterranean coastline in the north and the Sahara Desert covering more than four-fifths of its territory. The country gained independence from France in 1962 after a long and costly eight-year independence war. Algeria has significant oil and natural gas reserves, and its capital Algiers — known as 'Alger la Blanche' (Algiers the White) — is one of North Africa's most striking cities.":
      "Algieria to największy pod względem powierzchni kraj Afryki i świata arabskiego, położony w Afryce Północnej; na północy ma wybrzeże Morza Śródziemnego, a ponad cztery piąte jej terytorium zajmuje Sahara. Kraj uzyskał niepodległość od Francji w 1962 roku po długiej i kosztownej, ośmioletniej wojnie o niepodległość. Algieria ma duże złoża ropy i gazu ziemnego, a jej stolica, Algier – zwana „Alger la Blanche” (Algier Biały) – to jedno z najbardziej uderzających miast Afryki Północnej.",
    // AO
    "Angola is a large country on the southwestern coast of Africa, rich in oil, diamonds, and other natural resources. It was under Portuguese rule for about four centuries before gaining independence in 1975, which was immediately followed by a devastating civil war that lasted until 2002. Luanda, the capital, grew rapidly into one of Africa's most expensive cities due to the oil boom, though the country's wealth remains very unevenly distributed.":
      "Angola to duży kraj na południowo-zachodnim wybrzeżu Afryki, bogaty w ropę, diamenty i inne surowce. Przez około cztery stulecia była pod panowaniem portugalskim, aż w 1975 roku uzyskała niepodległość, po której natychmiast wybuchła wyniszczająca wojna domowa trwająca do 2002 roku. Stolica, Luanda, dzięki boomowi naftowemu szybko stała się jednym z najdroższych miast Afryki, choć bogactwo kraju wciąż jest bardzo nierówno rozdzielone.",
    // BJ
    "Benin is a small West African nation historically home to the powerful Kingdom of Dahomey, known for its sophisticated military, its all-female royal regiment called the Agojie, and its significant role in the Atlantic slave trade. The country is considered the birthplace of Vodun (Voodoo) religion, which spread to Haiti and other parts of the Americas through the slave trade. Benin was renamed from the Republic of Dahomey in 1975.":
      "Benin to niewielkie państwo w Afryce Zachodniej, na którego ziemiach leżało niegdyś potężne Królestwo Dahomeju, słynące z doskonale zorganizowanej armii, złożonego wyłącznie z kobiet królewskiego oddziału Agojie oraz ze swojej dużej roli w atlantyckim handlu niewolnikami. Kraj uważa się za kolebkę religii wodun (wudu), która wraz z handlem niewolnikami dotarła na Haiti i do innych części Ameryki. Do 1975 roku państwo nosiło nazwę Republika Dahomeju.",
    // BW
    "Botswana is a landlocked country in Southern Africa that has undergone one of history's most remarkable development transformations, going from one of Africa's poorest nations at independence in 1966 to a middle-income country driven by diamond mining and stable governance. It is home to the Okavango Delta, one of the world's largest inland deltas, which floods seasonally to create an extraordinary wildlife-rich oasis in the Kalahari Desert. Botswana has maintained democratic governance since independence.":
      "Botswana to śródlądowy kraj w Afryce Południowej, który przeszedł jedną z najbardziej niezwykłych przemian rozwojowych w historii: z jednego z najbiedniejszych krajów Afryki w chwili uzyskania niepodległości w 1966 roku stał się krajem o średnich dochodach dzięki wydobyciu diamentów i stabilnym rządom. Znajduje się tu delta Okawango, jedna z największych delt śródlądowych świata, która co roku zalewana tworzy na pustyni Kalahari niezwykłą oazę pełną dzikich zwierząt. Od uzyskania niepodległości Botswana jest rządzona demokratycznie.",
    // BF
    "Burkina Faso is a landlocked West African country with a rich tradition of art, music, and film despite being one of the world's least economically developed nations. It was formerly known as Upper Volta before being renamed in 1984 to mean 'Land of Incorruptible People' in two local languages. The country hosts FESPACO, one of Africa's most prestigious film and television festivals, held every two years in the capital Ouagadougou.":
      "Burkina Faso to śródlądowy kraj w Afryce Zachodniej o bogatych tradycjach sztuki, muzyki i filmu, choć należy do najsłabiej rozwiniętych gospodarczo państw świata. Dawniej nazywał się Górna Wolta; w 1984 roku zmienił nazwę na taką, która w dwóch miejscowych językach oznacza „Kraj ludzi nieprzekupnych”. Co dwa lata w stolicy, Wagadugu, odbywa się tu FESPACO, jeden z najbardziej prestiżowych festiwali filmowych i telewizyjnych Afryki.",
    // BI
    "Burundi is one of Africa's smallest and most densely populated countries, a landlocked nation in the Great Rift Valley of Central Africa. It shares significant ethnic, linguistic, and cultural ties with Rwanda to the north. Despite having fertile agricultural land and a beautiful landscape of hills and lakes overlooking Lake Tanganyika, Burundi is consistently ranked among the world's least developed nations.":
      "Burundi to jeden z najmniejszych i najgęściej zaludnionych krajów Afryki, śródlądowe państwo w Wielkich Rowach Afrykańskich w Afryce Środkowej. Łączą je silne więzi etniczne, językowe i kulturowe z leżącą na północy Rwandą. Choć ma żyzne ziemie uprawne i piękny krajobraz wzgórz i jezior nad jeziorem Tanganika, Burundi stale należy do najsłabiej rozwiniętych krajów świata.",
    // CM
    "Cameroon is located at the junction of West and Central Africa and is often called 'Africa in miniature' for its extraordinary geographical and cultural diversity, encompassing Atlantic beaches, volcanic mountains, savanna grasslands, tropical rainforests, and the Saharan fringes. The country has over 250 ethnic groups and was formerly divided between British and French colonial administration. Yaoundé is the political capital while Douala is the main port city and economic hub.":
      "Kamerun leży na styku Afryki Zachodniej i Środkowej i często nazywany jest „Afryką w miniaturze” ze względu na niezwykłą różnorodność geograficzną i kulturową: ma atlantyckie plaże, wulkaniczne góry, sawanny, wilgotne lasy równikowe i skraj Sahary. W kraju żyje ponad 250 grup etnicznych; dawniej był podzielony między administrację kolonialną Wielkiej Brytanii i Francji. Jaunde jest stolicą polityczną, a Duala – głównym portem i centrum gospodarczym.",
    // CV
    "Cape Verde is an archipelago of ten volcanic islands in the central Atlantic Ocean, located about 570 kilometers off the coast of West Africa. The islands had no indigenous population and were uninhabited until Portuguese colonization in the 15th century. Cape Verde is known internationally for its distinctive morna music, associated with the legendary singer Cesária Évora, and has developed a stable democratic government and relatively strong economy for a small island nation.":
      "Republika Zielonego Przylądka to archipelag dziesięciu wulkanicznych wysp na środkowym Atlantyku, około 570 km od wybrzeży Afryki Zachodniej. Wyspy nie miały rdzennej ludności i były niezamieszkane aż do kolonizacji portugalskiej w XV wieku. Kraj jest znany na świecie z charakterystycznej muzyki morna, kojarzonej z legendarną pieśniarką Cesárią Évorą, i jak na małe państwo wyspiarskie ma stabilny demokratyczny rząd i stosunkowo silną gospodarkę.",
    // CF
    "The Central African Republic is a landlocked country in Central Africa, one of the world's least developed and most sparsely populated nations despite having significant timber, diamond, gold, and uranium resources. Bangui, the capital, sits on the Ubangi River which forms the border with the Democratic Republic of the Congo. The country has experienced persistent political instability and armed conflict since independence from France in 1960.":
      "Republika Środkowoafrykańska to śródlądowy kraj w Afryce Środkowej, jeden z najsłabiej rozwiniętych i najrzadziej zaludnionych na świecie, choć ma duże zasoby drewna, diamentów, złota i uranu. Stolica, Bangi, leży nad rzeką Ubangi, która wyznacza granicę z Demokratyczną Republiką Konga. Od uzyskania niepodległości od Francji w 1960 roku kraj nieustannie zmaga się z niestabilnością polityczną i konfliktami zbrojnymi.",
    // TD
    "Chad is the fifth-largest country in Africa, a vast landlocked nation spanning from the Sahara Desert in the north — where the Tibesti Mountains contain dramatic desert landscapes — to tropical savannas and wetlands in the south. Lake Chad, which gives the country its name, was once one of Africa's largest lakes but has shrunk dramatically since the 1960s due to drought and agricultural water use. Chad is among the world's most remote and least developed countries.":
      "Czad to piąty co do wielkości kraj Afryki, rozległe państwo śródlądowe, które ciągnie się od Sahary na północy – gdzie w górach Tibesti rozciągają się dramatyczne pustynne krajobrazy – po tropikalne sawanny i mokradła na południu. Jezioro Czad, od którego kraj wziął nazwę, było niegdyś jednym z największych jezior Afryki, ale od lat 60. XX wieku dramatycznie się skurczyło z powodu susz i poboru wody na potrzeby rolnictwa. Czad należy do najbardziej odległych i najsłabiej rozwiniętych krajów świata.",
    // KM
    "Comoros is a small archipelago nation in the Indian Ocean between northern Madagascar and the coast of Mozambique, consisting of three main volcanic islands. It is one of the world's smallest and least developed nations and has experienced remarkable political instability since gaining independence from France in 1975. The Comoros islands are a major global producer of ylang-ylang, an essential oil widely used in the fragrance and cosmetics industry.":
      "Komory to niewielkie państwo na archipelagu na Oceanie Indyjskim, między północnym Madagaskarem a wybrzeżem Mozambiku, złożone z trzech głównych wysp wulkanicznych. To jeden z najmniejszych i najsłabiej rozwiniętych krajów świata, który od uzyskania niepodległości od Francji w 1975 roku przeżył wyjątkowo wiele przewrotów politycznych. Komory są jednym z głównych światowych producentów ylang-ylang, olejku eterycznego szeroko stosowanego w przemyśle perfumeryjnym i kosmetycznym.",
    // CG
    "The Republic of the Congo, sometimes called Congo-Brazzaville, is a Central African country along the Congo River, distinct from the much larger Democratic Republic of the Congo across the water. It gained independence from France in 1960 and has significant offshore oil reserves. Its capital Brazzaville sits directly across the Congo River from Kinshasa, making them the world's closest pair of capital cities apart from Rome and Vatican City, visible to each other across the water.":
      "Republika Konga, nazywana czasem Kongo-Brazzaville, to kraj w Afryce Środkowej nad rzeką Kongo, odrębny od znacznie większej Demokratycznej Republiki Konga po drugiej stronie rzeki. Niepodległość od Francji uzyskała w 1960 roku i ma duże podmorskie złoża ropy. Jej stolica, Brazzaville, leży dokładnie naprzeciw Kinszasy, po drugiej stronie rzeki Kongo – poza Rzymem i Watykanem to najbliżej siebie położona para stolic na świecie, widocznych nawzajem przez wodę.",
    // CD
    "The Democratic Republic of the Congo is the second-largest country in Africa and home to the Congo Rainforest, the world's second-largest tropical rainforest, sometimes called the 'lungs of Africa.' The country has extraordinary mineral wealth, including the majority of the world's cobalt reserves along with significant coltan, diamonds, and gold, though this has been a persistent source of conflict. Kinshasa is one of the most populous cities in Africa.":
      "Demokratyczna Republika Konga to drugi co do wielkości kraj Afryki; rośnie tu las deszczowy Konga, drugi co do wielkości tropikalny las deszczowy świata, nazywany czasem „płucami Afryki”. Kraj ma niezwykłe bogactwa mineralne, w tym większość światowych złóż kobaltu, a także duże złoża koltanu, diamentów i złota, które jednak od dawna są źródłem konfliktów. Kinszasa to jedno z najludniejszych miast Afryki.",
    // CI
    "Côte d'Ivoire (Ivory Coast) is the world's largest producer of cocoa beans, supplying around 40 per cent of the global supply, and is a major economic hub in West Africa. It has two capitals: Yamoussoukro, the official political capital home to the enormous Basilica of Our Lady of Peace, and Abidjan, the economic and commercial center. The country has a diverse cultural heritage and significant mineral resources.":
      "Wybrzeże Kości Słoniowej to największy na świecie producent ziaren kakaowca, dostarczający około 40% światowej produkcji, i ważny ośrodek gospodarczy Afryki Zachodniej. Kraj ma dwie stolice: Jamusukro, oficjalną stolicę polityczną z ogromną Bazyliką Matki Bożej Królowej Pokoju, oraz Abidżan, centrum gospodarcze i handlowe. Kraj ma różnorodne dziedzictwo kulturowe i duże zasoby surowców mineralnych.",
    // DJ
    "Djibouti is a tiny nation at the Horn of Africa where the Red Sea meets the Gulf of Aden, occupying one of the world's most strategically important maritime chokepoints. This location has made it home to multiple foreign military bases — American, French, Chinese, Japanese, and Italian — a unique concentration for such a small country. Despite limited natural resources, Djibouti generates significant revenue from port services and serves as the main trade gateway for landlocked Ethiopia.":
      "Dżibuti to maleńkie państwo w Rogu Afryki, tam gdzie Morze Czerwone spotyka się z Zatoką Adeńską, położone przy jednym z najważniejszych strategicznie wąskich przejść morskich świata. Dzięki temu znajdują się tu liczne zagraniczne bazy wojskowe – amerykańska, francuska, chińska, japońska i włoska – co jest wyjątkowe jak na tak mały kraj. Choć Dżibuti ma niewiele surowców, czerpie duże dochody z usług portowych i jest główną bramą handlową dla śródlądowej Etiopii.",
    // EG
    "Egypt is a transcontinental country spanning northeastern Africa and the Sinai Peninsula of Asia, home to one of the world's oldest and most influential civilizations, which flourished for over 3,000 years along the Nile River. The country is home to iconic ancient monuments including the Pyramids of Giza, whose Great Pyramid is the only surviving wonder of the ancient world, and the Sphinx. Egypt controls the Suez Canal, one of the world's most strategically vital shipping routes, connecting the Mediterranean and Red Seas.":
      "Egipt to kraj międzykontynentalny, obejmujący północno-wschodnią Afrykę i należący do Azji Półwysep Synaj; to kolebka jednej z najstarszych i najbardziej wpływowych cywilizacji świata, która przez ponad 3000 lat rozwijała się nad Nilem. Znajdują się tu słynne starożytne zabytki, w tym piramidy w Gizie – Wielka Piramida to jedyny zachowany cud świata starożytnego – oraz Sfinks. Egipt kontroluje Kanał Sueski, jeden z najważniejszych strategicznie szlaków żeglugowych świata, łączący Morze Śródziemne z Morzem Czerwonym.",
    // GQ
    "Equatorial Guinea is the only African country with Spanish as an official language, a legacy of its history as a Spanish territory. It consists of a mainland region called Río Muni and several islands including Bioko, home to Malabo, the capital until the government moved it to mainland Ciudad de la Paz in 2026. The discovery of significant offshore oil deposits in the 1990s dramatically increased national income, though wealth distribution remains highly unequal among the population.":
      "Gwinea Równikowa to jedyny kraj Afryki, w którym hiszpański jest językiem urzędowym – to spuścizna czasów, gdy była terytorium Hiszpanii. Składa się z części kontynentalnej, zwanej Río Muni, oraz kilku wysp, w tym Bioko z Malabo, które było stolicą do 2026 roku, gdy rząd przeniósł ją do Ciudad de la Paz na lądzie stałym. Odkrycie dużych podmorskich złóż ropy w latach 90. gwałtownie podniosło dochód kraju, choć bogactwo wciąż jest bardzo nierówno rozdzielone wśród mieszkańców.",
    // ER
    "Eritrea is a small nation on the Horn of Africa with a long Red Sea coastline, bordering Sudan, Ethiopia, and Djibouti. It gained independence from Ethiopia in 1993 following a 30-year independence war. The country has nine officially recognized ethnic groups and maintains a mandatory national service program. Its port city of Massawa and capital Asmara feature distinctive Italian colonial architecture, and Asmara's modernist buildings are a UNESCO World Heritage Site.":
      "Erytrea to niewielkie państwo w Rogu Afryki z długim wybrzeżem Morza Czerwonego, graniczące z Sudanem, Etiopią i Dżibuti. Niepodległość od Etiopii uzyskała w 1993 roku po trzydziestoletniej wojnie o niepodległość. W kraju oficjalnie uznaje się dziewięć grup etnicznych i obowiązuje przymusowa służba narodowa. W portowej Massawie i w stolicy, Asmarze, zachowała się charakterystyczna włoska architektura kolonialna, a modernistyczne budynki Asmary są wpisane na listę światowego dziedzictwa UNESCO.",
    // SZ
    "Eswatini (formerly Swaziland, renamed in 2018) is a small landlocked kingdom in Southern Africa almost entirely surrounded by South Africa. It is one of the world's last remaining absolute monarchies, ruled by King Mswati III. The country is known for its colorful cultural traditions, including the annual Umhlanga (Reed Dance) ceremony and the Incwala first fruits festival.":
      "Eswatini (dawniej Suazi, nazwę zmieniono w 2018 roku) to niewielkie śródlądowe królestwo w Afryce Południowej, niemal w całości otoczone przez Republikę Południowej Afryki. To jedna z ostatnich monarchii absolutnych na świecie, rządzona przez króla Mswatiego III. Kraj słynie z barwnych tradycji, w tym z dorocznej ceremonii Umhlanga (Tańca Trzcin) i święta pierwszych plonów Incwala.",
    // ET
    "Ethiopia is one of the world's oldest nations and kept its independence through the European scramble for Africa, defeating Italy at the Battle of Adwa in 1896, though Italy occupied it from 1936 to 1941. It is the second most populous country in Africa and the most populous landlocked country in the world. Ethiopia is widely considered the birthplace of coffee and is home to some of humanity's earliest known fossil remains, including the famous 'Lucy' skeleton discovered in 1974.":
      "Etiopia to jedno z najstarszych państw świata, które obroniło niepodległość podczas europejskiego wyścigu o Afrykę, pokonując Włochów w bitwie pod Aduą w 1896 roku, choć w latach 1936–1941 Włosi ją okupowali. To drugi pod względem liczby ludności kraj Afryki i najludniejsze państwo śródlądowe świata. Etiopia uchodzi za ojczyznę kawy; odnaleziono tu też jedne z najstarszych znanych szczątków przodków człowieka, w tym słynny szkielet „Lucy” odkryty w 1974 roku.",
    // GA
    "Gabon is a Central African country on the Atlantic coast known for its exceptional tropical rainforest, which covers more than 85% of its territory and is home to forest elephants, gorillas, chimpanzees, and the world's largest population of mandrills. The country has significant offshore oil reserves and manganese deposits, making it one of the more prosperous nations in sub-Saharan Africa. Gabon has committed to protecting large portions of its territory in national parks.":
      "Gabon to kraj w Afryce Środkowej nad Atlantykiem, znany z wyjątkowych lasów równikowych, które pokrywają ponad 85% jego terytorium i są domem słoni leśnych, goryli, szympansów oraz największej na świecie populacji mandryli. Dzięki dużym podmorskim złożom ropy i złożom manganu kraj należy do zamożniejszych państw Afryki Subsaharyjskiej. Gabon zobowiązał się chronić dużą część swojego terytorium w parkach narodowych.",
    // GM
    "Gambia is the smallest country on mainland Africa, a narrow strip of land less than 50 kilometers wide that follows the Gambia River inland for more than 300 kilometers, almost entirely surrounded by Senegal. The Gambia River region was a significant area for the Atlantic slave trade. Today the country is known for its abundant birdlife, attracting birdwatchers from across Europe, and the Kunta Kinteh Island, a UNESCO World Heritage Site connected to the history of slavery.":
      "Gambia to najmniejszy kraj kontynentalnej Afryki: wąski pas lądu o szerokości niespełna 50 km, który ciągnie się wzdłuż rzeki Gambia ponad 300 km w głąb lądu i jest niemal w całości otoczony przez Senegal. Region rzeki Gambia odgrywał ważną rolę w atlantyckim handlu niewolnikami. Dziś kraj słynie z bogactwa ptaków, które przyciąga ornitologów z całej Europy, oraz z wyspy Kunta Kinteh, wpisanej na listę światowego dziedzictwa UNESCO i związanej z historią niewolnictwa.",
    // GH
    "Ghana was the first sub-Saharan African country to gain independence from colonial rule, achieving it in 1957 under Kwame Nkrumah, inspiring independence movements across the continent. Known during the colonial era as the Gold Coast, the country chose the name Ghana after the ancient Ghana Empire. Ghana has developed into one of West Africa's most stable democracies and is a significant producer of gold, cocoa, and increasingly, oil.":
      "Ghana jako pierwszy kraj Afryki Subsaharyjskiej uwolniła się spod władzy kolonialnej: w 1957 roku pod przywództwem Kwame Nkrumaha uzyskała niepodległość, co zainspirowało ruchy niepodległościowe na całym kontynencie. W czasach kolonialnych nazywana Złotym Wybrzeżem, przyjęła nazwę Ghana na cześć starożytnego Imperium Ghany. Ghana stała się jedną z najstabilniejszych demokracji Afryki Zachodniej i ważnym producentem złota, kakao, a coraz bardziej także ropy.",
    // GN
    "Guinea is a West African nation on the Atlantic coast, sometimes called Guinea-Conakry to distinguish it from Guinea-Bissau and Equatorial Guinea. It is one of the world's largest producers of bauxite, the ore from which aluminum is refined, and has significant iron ore, gold, and diamond deposits. Despite this mineral wealth, Guinea is one of the world's least developed countries, with most of its population depending on agriculture.":
      "Gwinea to kraj w Afryce Zachodniej nad Atlantykiem, nazywany czasem Gwineą-Konakry, by odróżnić ją od Gwinei Bissau i Gwinei Równikowej. To jeden z największych na świecie producentów boksytu, rudy, z której otrzymuje się aluminium; ma też duże złoża rudy żelaza, złota i diamentów. Mimo tych bogactw Gwinea należy do najsłabiej rozwiniętych krajów świata, a większość mieszkańców utrzymuje się z rolnictwa.",
    // GW
    "Guinea-Bissau is a small West African nation bordering Senegal and Guinea and is one of the world's least developed countries. The country includes the Bijagós Archipelago, a UNESCO biosphere reserve of extraordinary ecological richness, home to saltwater hippopotamuses and rare marine turtles. Guinea-Bissau declared independence from Portugal in 1973, which Portugal recognized in 1974, and has experienced significant political instability since.":
      "Gwinea Bissau to niewielkie państwo w Afryce Zachodniej, graniczące z Senegalem i Gwineą, jeden z najsłabiej rozwiniętych krajów świata. Należy do niego archipelag Bijagós, rezerwat biosfery UNESCO o niezwykłym bogactwie przyrody, gdzie żyją hipopotamy pływające w słonej wodzie i rzadkie żółwie morskie. Gwinea Bissau ogłosiła niepodległość od Portugalii w 1973 roku, Portugalia uznała ją w 1974 roku, a od tego czasu kraj przeżył wiele kryzysów politycznych.",
    // KE
    "Kenya is a country in East Africa straddling the equator, renowned worldwide for the Maasai Mara ecosystem and the spectacular annual Great Migration of wildebeest and zebra. Nairobi, the capital, is one of East Africa's largest cities and a major hub for international organizations and multinational companies. Kenya has long dominated international long-distance running, producing world record-holders and Olympic champions across distances from the 800 meters to the marathon.":
      "Kenia to kraj w Afryce Wschodniej leżący na równiku, słynny na całym świecie z ekosystemu Masai Mara i widowiskowej dorocznej Wielkiej Migracji gnu i zebr. Stolica, Nairobi, to jedno z największych miast Afryki Wschodniej i ważny ośrodek organizacji międzynarodowych i międzynarodowych firm. Kenia od dawna dominuje w biegach długodystansowych: wychowała rekordzistów świata i mistrzów olimpijskich na dystansach od 800 metrów po maraton.",
    // LS
    "Lesotho is a completely landlocked country entirely surrounded by South Africa, one of only three countries in the world with this geography. Known as the 'Kingdom in the Sky,' it is the only country in the world whose entire territory lies above 1,000 meters in elevation, giving it cool temperatures and spectacular mountain scenery. The Basotho people are known for their distinctive woven blankets and conical grass hats called mokorotlo.":
      "Lesotho to kraj bez dostępu do morza, w całości otoczony przez Republikę Południowej Afryki – jeden z zaledwie trzech takich krajów na świecie. Nazywane „Królestwem w chmurach”, jest jedynym krajem świata, którego całe terytorium leży powyżej 1000 m n.p.m., dlatego panuje tu chłodny klimat, a krajobrazy górskie zachwycają. Lud Basotho słynie z charakterystycznych tkanych koców i stożkowatych kapeluszy z trawy zwanych mokorotlo.",
    // LR
    "Liberia is Africa's oldest republic, founded in 1847 by free Black Americans and formerly enslaved people who returned from the United States with the support of the American Colonization Society. This unusual history means Liberia's capital Monrovia is named after US President James Monroe, and the country's flag closely resembles the American flag. Liberia experienced devastating civil wars from 1989 to 2003 but has since made significant progress in rebuilding its institutions.":
      "Liberia to najstarsza republika Afryki, założona w 1847 roku przez wolnych czarnoskórych Amerykanów i byłych niewolników, którzy przybyli ze Stanów Zjednoczonych przy wsparciu Amerykańskiego Towarzystwa Kolonizacyjnego. Z powodu tej niezwykłej historii stolica Liberii, Monrowia, nosi imię prezydenta USA Jamesa Monroe, a flaga kraju bardzo przypomina amerykańską. W latach 1989–2003 Liberię wyniszczyły wojny domowe, ale od tego czasu kraj poczynił duże postępy w odbudowie swoich instytucji.",
    // LY
    "Libya is the fourth-largest country in Africa, situated in North Africa on the Mediterranean coast between Egypt and Tunisia. It has the continent's largest proven oil reserves, discovered in 1959, which transformed the country's economy. Libya was an Italian colonial territory from 1911 and gained independence in 1951. The ancient Roman cities of Leptis Magna and Sabratha on its Mediterranean coast are UNESCO World Heritage Sites of extraordinary grandeur.":
      "Libia to czwarty co do wielkości kraj Afryki, położony w Afryce Północnej nad Morzem Śródziemnym, między Egiptem a Tunezją. Ma największe potwierdzone złoża ropy na kontynencie, odkryte w 1959 roku, które odmieniły gospodarkę kraju. Od 1911 roku Libia była kolonią włoską, a niepodległość uzyskała w 1951 roku. Starożytne rzymskie miasta Leptis Magna i Sabrata na wybrzeżu Morza Śródziemnego to obiekty światowego dziedzictwa UNESCO o niezwykłym rozmachu.",
    // MG
    "Madagascar is the world's fourth-largest island, located in the Indian Ocean off the southeastern coast of Africa. It is one of the world's most important biodiversity hotspots, with over 90% of its wildlife found nowhere else on Earth — including all of its lemur species, most of the world's chameleon species, and iconic baobab trees. Madagascar separated from the Indian subcontinent approximately 88 million years ago and was first settled by seafarers from Borneo around 2,000 years ago.":
      "Madagaskar to czwarta co do wielkości wyspa świata, położona na Oceanie Indyjskim u południowo-wschodnich wybrzeży Afryki. To jedno z najważniejszych na świecie ognisk różnorodności biologicznej: ponad 90% tutejszych zwierząt i roślin nie występuje nigdzie indziej na Ziemi – w tym wszystkie gatunki lemurów, większość gatunków kameleonów świata i słynne baobaby. Madagaskar oddzielił się od subkontynentu indyjskiego około 88 milionów lat temu, a pierwszymi osadnikami byli żeglarze z Borneo, którzy dotarli tu około 2000 lat temu.",
    // MW
    "Malawi is a small landlocked country in southeastern Africa known as the 'Warm Heart of Africa' for the warmth and friendliness of its people. Lake Malawi, one of Africa's Great Rift Valley lakes, covers about a fifth of the country's area and contains more species of fish than any other lake on Earth. Despite this ecological richness, Malawi is one of the world's least developed nations with most of the population living in rural areas.":
      "Malawi to niewielki śródlądowy kraj w południowo-wschodniej Afryce, nazywany „Ciepłym Sercem Afryki” ze względu na serdeczność i życzliwość mieszkańców. Jezioro Malawi, jedno z jezior Wielkich Rowów Afrykańskich, zajmuje około jednej piątej powierzchni kraju i żyje w nim więcej gatunków ryb niż w jakimkolwiek innym jeziorze na Ziemi. Mimo tego bogactwa przyrody Malawi należy do najsłabiej rozwiniętych krajów świata, a większość ludności mieszka na wsi.",
    // ML
    "Mali is a large landlocked country in West Africa, much of which is covered by the Sahara Desert. It was home to three successive powerful empires — the Ghana, Mali, and Songhai Empires — which were major centers of trans-Saharan trade and Islamic scholarship from the 8th to the 16th centuries. Timbuktu, once one of the world's great centers of Islamic learning, is a UNESCO World Heritage Site in northern Mali.":
      "Mali to duży śródlądowy kraj w Afryce Zachodniej, w dużej części pokryty przez Saharę. Istniały tu kolejno trzy potężne imperia – Ghany, Mali i Songhaj – które od VIII do XVI wieku były ważnymi ośrodkami handlu transsaharyjskiego i nauki islamskiej. Timbuktu, niegdyś jeden z wielkich ośrodków islamskiej nauki na świecie, leży na północy Mali i jest wpisane na listę światowego dziedzictwa UNESCO.",
    // MR
    "Mauritania is a large country in northwestern Africa, serving as a cultural and geographical bridge between the Arab Maghreb of North Africa and sub-Saharan West Africa. The Sahara Desert covers most of its territory, with most of the population concentrated in the south. Mauritania was the last country in the world to officially abolish slavery, doing so in 1981, though enforcement continues to be a challenge.":
      "Mauretania to duży kraj w północno-zachodniej Afryce, kulturowy i geograficzny pomost między arabskim Maghrebem w Afryce Północnej a subsaharyjską Afryką Zachodnią. Większość terytorium zajmuje Sahara, a większość ludności mieszka na południu. Mauretania jako ostatni kraj na świecie oficjalnie zniosła niewolnictwo – w 1981 roku – choć egzekwowanie tego zakazu wciąż jest wyzwaniem.",
    // MU
    "Mauritius is a small island nation in the Indian Ocean, lying about 2,000 kilometers off the southeastern coast of Africa, with no indigenous human population before Portuguese sailors arrived in 1507. Mauritius was the only known habitat of the dodo, the large flightless bird that became extinct in the late 17th century after human arrival. Today it is known for its diverse culture, pristine beaches, and has developed into one of Africa's higher-income economies through tourism and financial services.":
      "Mauritius to niewielkie państwo wyspiarskie na Oceanie Indyjskim, około 2000 km od południowo-wschodnich wybrzeży Afryki; przed przybyciem portugalskich żeglarzy w 1507 roku wyspa nie miała rdzennej ludności. Mauritius był jedynym znanym miejscem występowania dodo, dużego nielotnego ptaka, który wymarł pod koniec XVII wieku po przybyciu ludzi. Dziś wyspa słynie z różnorodnej kultury i dziewiczych plaż, a dzięki turystyce i usługom finansowym stała się jedną z zamożniejszych gospodarek Afryki.",
    // MA
    "Morocco is a country in northwestern Africa at the crossroads of the Arab, Berber, and Mediterranean worlds, separated from Spain by only 14 kilometers at the Strait of Gibraltar. It is home to four UNESCO-listed imperial cities — Fes, Marrakech, Meknès, and Rabat — each with a historic old city of extraordinary character. Morocco's Atlas Mountains, Sahara Desert, Atlantic and Mediterranean coasts make it one of Africa's most geographically and culturally diverse countries.":
      "Maroko to kraj w północno-zachodniej Afryce na skrzyżowaniu świata arabskiego, berberyjskiego i śródziemnomorskiego, oddzielony od Hiszpanii Cieśniną Gibraltarską o szerokości zaledwie 14 km. Są tu cztery miasta królewskie wpisane na listę UNESCO – Fez, Marrakesz, Meknes i Rabat – a każde z nich ma zabytkową medynę o niezwykłym charakterze. Góry Atlas, Sahara oraz wybrzeża Atlantyku i Morza Śródziemnego sprawiają, że Maroko należy do najbardziej zróżnicowanych geograficznie i kulturowo krajów Afryki.",
    // MZ
    "Mozambique is a country in southeastern Africa with a long Indian Ocean coastline of 2,470 kilometers. It gained independence from Portugal in 1975 after a decade-long independence war, followed by a civil war lasting until 1992. Mozambique has significant natural gas reserves off its northern coast, attracting major international energy investment, and is known for its vibrant music, cuisine, and the historic island of Mozambique, a UNESCO World Heritage Site.":
      "Mozambik to kraj w południowo-wschodniej Afryce z długim, liczącym 2470 km wybrzeżem Oceanu Indyjskiego. Niepodległość od Portugalii uzyskał w 1975 roku po dziesięcioletniej wojnie o niepodległość, po której nastąpiła wojna domowa trwająca do 1992 roku. U północnych wybrzeży Mozambiku znajdują się duże złoża gazu ziemnego, które przyciągają wielkie międzynarodowe inwestycje energetyczne; kraj słynie też z żywiołowej muzyki, kuchni i historycznej Wyspy Mozambik, wpisanej na listę światowego dziedzictwa UNESCO.",
    // NA
    "Namibia is a southern African country known for the Namib Desert — one of the world's oldest deserts, having been arid for at least 55 million years — from which the country takes its name. It is one of Africa's most sparsely populated countries despite being larger than France. Namibia has spectacular wildlife experiences including the desert-adapted elephants and lions of Damaraland and the vast seal colonies of Cape Cross.":
      "Namibia to kraj w Afryce Południowej, znany z pustyni Namib – jednej z najstarszych pustyń świata, suchej od co najmniej 55 milionów lat – od której wzięła nazwę. Choć jest większa od Francji, należy do najrzadziej zaludnionych krajów Afryki. Namibia oferuje niezwykłe spotkania z przyrodą, w tym ze słoniami i lwami przystosowanymi do życia na pustyni w Damaralandzie oraz z ogromnymi koloniami fok na przylądku Cape Cross.",
    // NE
    "Niger is the largest country in West Africa by area, though the vast majority of its territory is covered by the Sahara Desert, with most of the population concentrated in a narrow fertile zone along its southern border. Named after the Niger River that passes through its southwestern corner, the country has significant uranium deposits making it one of the world's top uranium producers. Niger consistently ranks near the very bottom of global human development indices.":
      "Niger to największy pod względem powierzchni kraj Afryki Zachodniej, choć zdecydowaną większość jego terytorium zajmuje Sahara, a większość ludności mieszka w wąskim, żyznym pasie wzdłuż południowej granicy. Kraj, nazwany od rzeki Niger, która przepływa przez jego południowo-zachodni kraniec, ma duże złoża uranu i należy do czołowych producentów tego pierwiastka na świecie. W światowych rankingach rozwoju społecznego Niger stale zajmuje miejsca na samym dole.",
    // NG
    "Nigeria is Africa's most populous country, home to over 200 million people and more than 500 distinct languages and ethnic groups, making it one of the world's most diverse nations. It is one of Africa's largest economies and a significant oil exporter, with a vibrant creative culture including Nollywood (the world's second-largest film industry by volume) and Afrobeats music that has gained enormous global influence. Nigeria's celebrated writers include Chinua Achebe and Nobel Prize laureate Wole Soyinka.":
      "Nigeria to najludniejszy kraj Afryki: mieszka tu ponad 200 milionów ludzi z ponad 500 odrębnych grup językowych i etnicznych, co czyni ją jednym z najbardziej zróżnicowanych krajów świata. To jedna z największych gospodarek Afryki i duży eksporter ropy, z prężną kulturą twórczą – Nollywood (drugim na świecie przemysłem filmowym pod względem liczby filmów) i muzyką afrobeats o ogromnym światowym zasięgu. Do najsłynniejszych nigeryjskich pisarzy należą Chinua Achebe i laureat Nagrody Nobla Wole Soyinka.",
    // RW
    "Rwanda is a small, densely populated landlocked country in Central Africa that has undergone an extraordinary transformation following the 1994 genocide, in which an estimated 500,000 to 800,000 people, most of them Tutsi, were killed in about 100 days — one of history's swiftest mass atrocities. In the decades since, Rwanda has achieved remarkable political stability, rapid economic growth, and progressive environmental policies. Kigali, the capital, is consistently rated one of Africa's cleanest, safest, and most organized cities.":
      "Rwanda to niewielki, gęsto zaludniony kraj śródlądowy w Afryce Środkowej, który przeszedł niezwykłą przemianę po ludobójstwie z 1994 roku: w ciągu około 100 dni zabito wówczas, według szacunków, od 500 do 800 tysięcy ludzi, w większości Tutsi – była to jedna z najszybszych masowych zbrodni w historii. W kolejnych dziesięcioleciach Rwanda osiągnęła wyjątkową stabilność polityczną, szybki wzrost gospodarczy i postępową politykę ekologiczną. Stolica, Kigali, stale uchodzi za jedno z najczystszych, najbezpieczniejszych i najlepiej zorganizowanych miast Afryki.",
    // ST
    "São Tomé and Príncipe is a small island nation in the Gulf of Guinea and was uninhabited until Portuguese settlement in the 15th century made it one of Africa's first colonial outposts. The islands became a major sugar-producing center using enslaved labor and were a crucial node in the Atlantic slave trade. Today São Tomé and Príncipe is known for its rich biodiversity, its peaceful transition to multiparty democracy in 1990, and the production of high-quality fine-flavor cacao.":
      "Wyspy Świętego Tomasza i Książęca to niewielkie państwo wyspiarskie w Zatoce Gwinejskiej; wyspy były niezamieszkane, dopóki w XV wieku nie osiedlili się na nich Portugalczycy, tworząc jedną z pierwszych placówek kolonialnych w Afryce. Wyspy stały się ważnym ośrodkiem produkcji cukru opartej na pracy niewolników i kluczowym punktem atlantyckiego handlu niewolnikami. Dziś kraj słynie z bogatej przyrody, pokojowego przejścia do demokracji wielopartyjnej w 1990 roku i uprawy wysokiej jakości kakao o szlachetnym aromacie.",
    // SN
    "Senegal is located on the westernmost tip of the African mainland and is one of West Africa's most stable and long-standing democracies. Known as the 'Gateway to Africa,' its capital Dakar was historically the administrative capital of French West Africa. Senegal's culture is celebrated for its traditional wrestling, its rich griot oral historian tradition, and internationally renowned artists like Youssou N'Dour.":
      "Senegal leży na najdalej na zachód wysuniętym krańcu kontynentalnej Afryki i jest jedną z najstabilniejszych i najstarszych demokracji Afryki Zachodniej. Kraj nazywany jest „Bramą Afryki”, a jego stolica, Dakar, była niegdyś stolicą administracyjną Francuskiej Afryki Zachodniej. Kultura Senegalu słynie z tradycyjnych zapasów, bogatej tradycji griotów – ustnych kronikarzy – i cenionych na świecie artystów, takich jak Youssou N’Dour.",
    // SC
    "Seychelles is an archipelago of 115 islands in the Indian Ocean off East Africa, and is Africa's smallest sovereign country by both area and population. Long uninhabited, it was settled under French rule and later held by Britain before independence in 1976. Today it has the highest GDP per capita in Africa, driven by upmarket tourism and tuna fishing, and is celebrated for its biodiversity — including the giant Aldabra tortoise and the coco de mer palm, which produces the largest seed in the plant kingdom.":
      "Seszele to archipelag 115 wysp na Oceanie Indyjskim u wybrzeży Afryki Wschodniej, najmniejsze suwerenne państwo Afryki zarówno pod względem powierzchni, jak i liczby ludności. Długo niezamieszkane, zostały zasiedlone pod panowaniem francuskim, a potem należały do Wielkiej Brytanii, aż do uzyskania niepodległości w 1976 roku. Dziś mają najwyższy PKB na mieszkańca w Afryce dzięki luksusowej turystyce i połowom tuńczyka i słyną z bogatej przyrody – w tym z żółwi olbrzymich z Aldabry i palmy coco de mer, która wydaje największe nasiona w świecie roślin.",
    // SL
    "Sierra Leone is a West African country with a history deeply intertwined with the transatlantic slave trade. Freetown, the capital, grew from a 1787 settlement for freed slaves from Britain and was founded in 1792 by Black settlers from Nova Scotia, and its name reflects that founding purpose. The country has extraordinary natural resources including diamonds, titanium, and bauxite, and was severely affected by a civil war from 1991 to 2002.":
      "Sierra Leone to kraj w Afryce Zachodniej, którego historia jest ściśle związana z transatlantyckim handlem niewolnikami. Stolica, Freetown, wyrosła z osady założonej w 1787 roku dla wyzwolonych niewolników z Wielkiej Brytanii, a jako miasto została założona w 1792 roku przez czarnoskórych osadników z Nowej Szkocji; jej nazwa („wolne miasto”) przypomina o tym celu. Kraj ma niezwykłe bogactwa naturalne, w tym diamenty, tytan i boksyt, a w latach 1991–2002 ciężko doświadczyła go wojna domowa.",
    // SO
    "Somalia occupies the Horn of Africa and has the longest coastline in mainland Africa, stretching more than 3,300 kilometers. Despite having a common language, culture, and religion shared across its population — unusual in a region of great ethnic diversity — Somalia was without a functioning central government from 1991 until 2012 and has experienced prolonged clan-based conflict. Somali culture has a rich tradition of poetry, and the country is sometimes called a 'nation of poets.'":
      "Somalia zajmuje Róg Afryki i ma najdłuższe wybrzeże w kontynentalnej Afryce, liczące ponad 3300 km. Choć jej mieszkańców łączą wspólny język, kultura i religia – co rzadkie w regionie o tak dużej różnorodności etnicznej – od 1991 do 2012 roku Somalia nie miała sprawnie działającego rządu centralnego i przeżyła długotrwałe konflikty między klanami. Kultura somalijska ma bogatą tradycję poezji, a kraj nazywa się czasem „narodem poetów”.",
    // ZA
    "South Africa is the southernmost country in Africa and one of the continent's most economically developed and culturally diverse nations. The country peacefully ended its apartheid system of racial segregation in 1994, holding its first fully democratic elections that year and electing Nelson Mandela as president. South Africa has extraordinary natural diversity spanning the Cape Floristic Region, Kruger National Park, and the Drakensberg Mountains, and is the only country to have built its own nuclear weapons and then voluntarily given them up.":
      "Republika Południowej Afryki to najdalej na południe wysunięty kraj Afryki i jeden z najlepiej rozwiniętych gospodarczo i najbardziej zróżnicowanych kulturowo krajów kontynentu. W 1994 roku kraj pokojowo zakończył apartheid, system segregacji rasowej: odbyły się wtedy pierwsze w pełni demokratyczne wybory, w których prezydentem został Nelson Mandela. RPA ma niezwykle różnorodną przyrodę, od Kapsztadzkiego Królestwa Roślinnego przez Park Narodowy Krugera po Góry Smocze, i jest jedynym krajem, który zbudował własną broń jądrową, a potem dobrowolnie się jej wyrzekł.",
    // SS
    "South Sudan is the world's newest internationally recognized country, gaining independence from Sudan in July 2011 following a 2005 peace agreement and a referendum in which 98.83% voted for independence. Despite significant oil reserves, it is one of the world's least developed nations and was quickly embroiled in a devastating civil war starting in 2013. Juba, the capital, sits on the Nile River and is a rapidly growing frontier city.":
      "Sudan Południowy to najmłodsze uznawane na arenie międzynarodowej państwo świata: niepodległość od Sudanu uzyskał w lipcu 2011 roku, po porozumieniu pokojowym z 2005 roku i referendum, w którym 98,83% głosujących opowiedziało się za niepodległością. Mimo dużych złóż ropy należy do najsłabiej rozwiniętych krajów świata, a już w 2013 roku pogrążył się w wyniszczającej wojnie domowej. Stolica, Dżuba, leży nad Nilem i jest szybko rozwijającym się miastem pogranicza.",
    // SD
    "Sudan is the third-largest country in Africa and was the continent's largest until South Sudan seceded in 2011. Located in northeastern Africa, Sudan is home to more ancient pyramids than Egypt — the Nubian kingdoms at Meroe, Nuri, and El-Kurru have hundreds of smaller, steeper pyramids scattered across the desert. Sudan gained independence from British-Egyptian rule in 1956 and the Nile flows through the country from south to north.":
      "Sudan to trzeci co do wielkości kraj Afryki; był największym na kontynencie, dopóki w 2011 roku nie odłączył się od niego Sudan Południowy. W tym kraju w północno-wschodniej Afryce jest więcej starożytnych piramid niż w Egipcie – po nubijskich królestwach w Meroe, Nuri i El-Kurru zostały na pustyni setki mniejszych, bardziej stromych piramid. Sudan uzyskał niepodległość spod rządów brytyjsko-egipskich w 1956 roku, a przez kraj z południa na północ płynie Nil.",
    // TZ
    "Tanzania is one of East Africa's largest countries and home to some of the continent's most iconic landscapes and wildlife. Mount Kilimanjaro, Africa's highest peak, the Serengeti's annual wildebeest migration, and the Ngorongoro Crater are all within its borders. The semi-autonomous archipelago of Zanzibar, once a powerful independent sultanate and center of the Indian Ocean spice trade, merged with mainland Tanganyika to form Tanzania in 1964.":
      "Tanzania to jeden z największych krajów Afryki Wschodniej, gdzie znajdują się jedne z najsłynniejszych krajobrazów i zwierząt kontynentu. W jej granicach leżą Kilimandżaro, najwyższy szczyt Afryki, Serengeti z doroczną migracją gnu oraz krater Ngorongoro. Półautonomiczny archipelag Zanzibar, niegdyś potężny niepodległy sułtanat i ośrodek handlu przyprawami na Oceanie Indyjskim, połączył się w 1964 roku z kontynentalną Tanganiką, tworząc Tanzanię.",
    // TG
    "Togo is one of Africa's narrowest nations, stretching from the Gulf of Guinea in the south to Burkina Faso in the north. It was a German protectorate before being divided between France and Britain after World War I, with the French portion becoming independent Togo in 1960. Lomé, the capital, sits on the Atlantic coast and is known as one of West Africa's more pleasant and accessible cities.":
      "Togo to jeden z najwęższych krajów Afryki, rozciągający się od Zatoki Gwinejskiej na południu po Burkinę Faso na północy. Było protektoratem niemieckim, a po I wojnie światowej zostało podzielone między Francję i Wielką Brytanię; część francuska stała się w 1960 roku niepodległym Togo. Stolica, Lomé, leży nad Atlantykiem i uchodzi za jedno z przyjemniejszych i bardziej przystępnych miast Afryki Zachodniej.",
    // TN
    "Tunisia is the northernmost country in Africa, with only about 145 kilometers of sea separating it from the Italian island of Sicily. The ancient Carthaginian civilization, a rival of Rome, was centered near modern-day Tunis. Tunisia was the birthplace of the Arab Spring in late 2010, when protests sparked a wave of revolutionary movements that spread across the Arab world.":
      "Tunezja to najdalej na północ wysunięty kraj Afryki: od włoskiej Sycylii dzieli ją zaledwie około 145 km morza. W pobliżu dzisiejszego Tunisu leżało centrum starożytnej Kartaginy, rywalki Rzymu. Pod koniec 2010 roku w Tunezji narodziła się arabska wiosna: protesty zapoczątkowały falę ruchów rewolucyjnych, która rozlała się na cały świat arabski.",
    // UG
    "Uganda is a landlocked East African country known as the 'Pearl of Africa' for its extraordinary natural beauty and biodiversity. The country is home to approximately half of the world's remaining mountain gorillas, and the source of the Nile River is at the northern end of Lake Victoria within Uganda. Kampala, the capital, is a rapidly growing city built across multiple hills and is one of East Africa's most dynamic urban centers.":
      "Uganda to śródlądowy kraj w Afryce Wschodniej, nazywany „Perłą Afryki” ze względu na niezwykłe piękno przyrody i jej różnorodność. Żyje tu mniej więcej połowa wszystkich zachowanych na świecie goryli górskich, a na ugandyjskim, północnym krańcu Jeziora Wiktorii znajduje się źródło Nilu. Stolica, Kampala, to szybko rosnące miasto rozłożone na wielu wzgórzach i jeden z najbardziej dynamicznych ośrodków miejskich Afryki Wschodniej.",
    // ZM
    "Zambia is a landlocked country in southern Africa, formerly known as Northern Rhodesia, which gained independence from Britain in 1964. It is named after the Zambezi River, one of Africa's great rivers and the site of Victoria Falls on the Zambia-Zimbabwe border — one of the world's most spectacular waterfalls. Zambia is a significant copper producer, and the Copperbelt region in the north was historically one of the world's richest copper deposits.":
      "Zambia to śródlądowy kraj w Afryce Południowej, dawniej znany jako Rodezja Północna, który uzyskał niepodległość od Wielkiej Brytanii w 1964 roku. Nazwa pochodzi od Zambezi, jednej z wielkich rzek Afryki, na której na granicy Zambii i Zimbabwe znajdują się Wodospady Wiktorii – jedne z najbardziej spektakularnych wodospadów świata. Zambia jest dużym producentem miedzi, a Pas Miedziowy na północy był niegdyś jednym z najbogatszych złóż miedzi na świecie.",
    // ZW
    "Zimbabwe is a landlocked country in southern Africa home to the ruins of Great Zimbabwe, a medieval stone city that at its peak housed up to 18,000 people and gave the country its name. Victoria Falls, shared with Zambia and one of the Seven Natural Wonders of the World, lies on its northwestern border. Once the 'breadbasket of Africa' for its agricultural productivity, Zimbabwe experienced severe economic difficulties in the 2000s and has been in a period of recovery since.":
      "Zimbabwe to śródlądowy kraj w Afryce Południowej, w którym leżą ruiny Wielkiego Zimbabwe – średniowiecznego kamiennego miasta, które w czasach rozkwitu zamieszkiwało do 18 000 osób i od którego kraj wziął nazwę. Na jego północno-zachodniej granicy, wspólnie z Zambią, znajdują się Wodospady Wiktorii, jeden z siedmiu naturalnych cudów świata. Niegdyś „spichlerz Afryki” dzięki wydajnemu rolnictwu, w pierwszej dekadzie XXI wieku Zimbabwe przeżyło poważny kryzys gospodarczy, a od tamtej pory stopniowo się odbudowuje.",
    // AF
    "Afghanistan is a landlocked country at the crossroads of Central and South Asia, bordered by Pakistan, Iran, Turkmenistan, Uzbekistan, Tajikistan, and China. It has been at the center of geopolitical competition for centuries, often described as the 'Graveyard of Empires' for the many foreign powers who have attempted to subdue it. Afghanistan has extraordinary untapped mineral deposits, including lithium deposits that the Pentagon once compared to Bolivia's, along with significant iron, copper, gold, and rare earth minerals.":
      "Afganistan to śródlądowy kraj na skrzyżowaniu Azji Środkowej i Południowej, graniczący z Pakistanem, Iranem, Turkmenistanem, Uzbekistanem, Tadżykistanem i Chinami. Od stuleci jest areną rywalizacji geopolitycznej i bywa nazywany „cmentarzyskiem imperiów” z powodu wielu obcych mocarstw, które próbowały go podporządkować. Afganistan ma ogromne niewykorzystane złoża surowców, w tym złoża litu, które Pentagon porównał kiedyś do boliwijskich, a także duże złoża żelaza, miedzi, złota i metali ziem rzadkich.",
    // AM
    "Armenia is a small landlocked country in the South Caucasus with one of the world's oldest continuous civilizations, and was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD. The country is home to some of the world's earliest Christian churches and monasteries, including Etchmiadzin Cathedral, and has a 6,000-year winemaking tradition evidenced by archaeological finds. Armenia has a deep cultural identity shaped significantly by the Armenian Genocide of 1915.":
      "Armenia to niewielki śródlądowy kraj na Kaukazie Południowym, z jedną z najstarszych nieprzerwanie istniejących cywilizacji świata; jako pierwszy kraj na świecie przyjęła chrześcijaństwo jako religię państwową, według tradycji w 301 roku n.e. Znajdują się tu jedne z najstarszych kościołów i klasztorów chrześcijańskich na świecie, w tym katedra w Eczmiadzynie, a znaleziska archeologiczne dowodzą 6000-letniej tradycji winiarskiej. Na głęboką tożsamość kulturową Ormian silnie wpłynęło ludobójstwo Ormian z 1915 roku.",
    // AZ
    "Azerbaijan is a South Caucasian country bordering the Caspian Sea, Georgia, Russia, Iran, and Armenia, and is one of the oldest oil-producing regions in the world, with records of oil collection dating to the 10th century. Baku, the capital, is known for its striking contrast of medieval walls and winding old city lanes alongside futuristic modern architecture including the flame-shaped Flame Towers. The country is also home to Yanar Dag ('Burning Mountain'), a natural gas fire that burns constantly on a hillside near Baku.":
      "Azerbejdżan to kraj na Kaukazie Południowym, graniczący z Morzem Kaspijskim, Gruzją, Rosją, Iranem i Armenią, jeden z najstarszych regionów wydobycia ropy na świecie: zapiski o jej zbieraniu sięgają X wieku. Stolica, Baku, słynie z uderzającego kontrastu średniowiecznych murów i krętych uliczek starego miasta z futurystyczną architekturą, w tym z wieżami w kształcie płomieni – Flame Towers. W kraju znajduje się też Janar Dag („Płonąca Góra”), naturalny ogień z gazu ziemnego, który nieprzerwanie płonie na zboczu wzgórza pod Baku.",
    // BD
    "Bangladesh is a South Asian country almost entirely surrounded by India, with a small border with Myanmar, and is one of the world's most densely populated countries, with more than 170 million people in an area only slightly larger than Greece. It achieved independence from Pakistan in 1971 following a liberation war. Bangladesh is the world's second-largest garment exporter and has made remarkable progress in poverty reduction, women's education, and reducing child mortality.":
      "Bangladesz to kraj w Azji Południowej, niemal w całości otoczony przez Indie, z krótką granicą z Mjanmą; to jeden z najgęściej zaludnionych krajów świata – ponad 170 milionów ludzi żyje na obszarze tylko nieco większym od Grecji. Niepodległość od Pakistanu uzyskał w 1971 roku po wojnie wyzwoleńczej. Bangladesz jest drugim na świecie eksporterem odzieży i poczynił ogromne postępy w ograniczaniu ubóstwa, edukacji kobiet i zmniejszaniu śmiertelności dzieci.",
    // BT
    "Bhutan is a small Himalayan Buddhist kingdom between India and China, known for its unique philosophy of measuring national progress through 'Gross National Happiness' rather than purely economic indicators. It was one of the last countries in the world to introduce television and the internet, both in 1999. Bhutan is entirely carbon negative, absorbing far more carbon dioxide than it produces due to its vast protected forests, and conservation is central to national policy.":
      "Bhutan to niewielkie buddyjskie królestwo w Himalajach, między Indiami a Chinami, znane z wyjątkowej filozofii mierzenia postępu kraju „Szczęściem Narodowym Brutto”, a nie wyłącznie wskaźnikami gospodarczymi. Był jednym z ostatnich krajów świata, w których pojawiły się telewizja i internet – oba w 1999 roku. Bhutan ma ujemny bilans emisji dwutlenku węgla: dzięki rozległym chronionym lasom pochłania go znacznie więcej, niż wytwarza, a ochrona przyrody jest podstawą polityki państwa.",
    // BN
    "Brunei is a small, wealthy sultanate on the island of Borneo in Southeast Asia, entirely surrounded by Malaysia except for its South China Sea coastline. It has one of the highest per-capita incomes in the world due to its substantial oil and natural gas reserves, and is governed by Sultan Hassanal Bolkiah, one of the world's longest-reigning monarchs. Brunei maintains Islamic law alongside civil law and is one of the few remaining absolute monarchies.":
      "Brunei to niewielki, zamożny sułtanat na Borneo w Azji Południowo-Wschodniej, w całości otoczony przez Malezję, z wyjątkiem wybrzeża Morza Południowochińskiego. Dzięki dużym złożom ropy i gazu ziemnego ma jeden z najwyższych dochodów na mieszkańca na świecie, a rządzi nim sułtan Hassanal Bolkiah, jeden z najdłużej panujących monarchów świata. W Brunei obok prawa cywilnego obowiązuje prawo islamskie; to jedna z nielicznych zachowanych monarchii absolutnych.",
    // KH
    "Cambodia is a Southeast Asian country home to Angkor Wat, the world's largest religious monument, a 12th-century Hindu temple complex later converted to Buddhism. The country suffered the devastating Khmer Rouge genocide from 1975 to 1979, during which an estimated 1.7 to 2.5 million people — roughly a quarter of the population — died from execution, starvation, disease, and forced labor. Cambodia has since rebuilt significantly and attracts millions of tourists to the magnificent temples of Angkor.":
      "Kambodża to kraj w Azji Południowo-Wschodniej, w którym znajduje się Angkor Wat, największa budowla sakralna świata – zespół świątyń hinduistycznych z XII wieku, później przekształcony w świątynię buddyjską. W latach 1975–1979 kraj przeżył straszliwe ludobójstwo Czerwonych Khmerów, w którym według szacunków od 1,7 do 2,5 miliona ludzi – mniej więcej jedna czwarta ludności – zginęło w egzekucjach, z głodu, chorób i wyczerpania pracą przymusową. Od tamtej pory Kambodża w dużej mierze się odbudowała i przyciąga miliony turystów do wspaniałych świątyń Angkoru.",
    // CN
    "China is one of the world's two most populous countries and has the world's second-largest economy, home to one of history's longest continuous civilizations, with written records going back more than 3,000 years. The Great Wall, the Terracotta Army, the Forbidden City, and the Li River karst landscape are among its most iconic landmarks. China's 'Four Great Inventions' — paper, printing, gunpowder, and the compass — transformed human civilization worldwide, and the country has been a center of philosophical, scientific, and artistic achievement throughout recorded history.":
      "Chiny to jeden z dwóch najludniejszych krajów świata i druga co do wielkości gospodarka świata, kolebka jednej z najdłużej nieprzerwanie istniejących cywilizacji w dziejach, której pisane świadectwa sięgają ponad 3000 lat wstecz. Do najsłynniejszych zabytków należą Wielki Mur, Armia Terakotowa, Zakazane Miasto i krasowy krajobraz nad rzeką Li. „Cztery wielkie wynalazki” Chin – papier, druk, proch i kompas – odmieniły cywilizację ludzką na całym świecie, a kraj przez całą udokumentowaną historię był ośrodkiem osiągnięć filozoficznych, naukowych i artystycznych.",
    // GE
    "Georgia is a country at the crossroads of Eastern Europe and Western Asia in the South Caucasus, bordered by Russia, Turkey, Armenia, and Azerbaijan. It is one of the world's oldest winemaking regions, with an 8,000-year tradition of fermenting wine in clay vessels called qvevri buried underground. Georgia adopted Christianity as its state religion in the 4th century AD and has one of the world's oldest and most distinctive alphabets, the Georgian script, dating to at least the 5th century.":
      "Gruzja to kraj na Kaukazie Południowym, na styku Europy Wschodniej i Azji Zachodniej, graniczący z Rosją, Turcją, Armenią i Azerbejdżanem. To jeden z najstarszych regionów winiarskich świata, z 8000-letnią tradycją fermentowania wina w zakopanych w ziemi glinianych naczyniach zwanych kwewri. Gruzja przyjęła chrześcijaństwo jako religię państwową w IV wieku n.e. i ma jeden z najstarszych i najbardziej charakterystycznych alfabetów świata, pismo gruzińskie, sięgające co najmniej V wieku.",
    // IN
    "India is the world's most populous country, home to one of history's oldest civilizations and extraordinary diversity in language, religion, culture, and geography — it has 22 officially recognized languages and hundreds more spoken across the subcontinent. It is the birthplace of four major world religions: Hinduism, Buddhism, Jainism, and Sikhism. India has the world's largest film industry by number of productions and has made fundamental contributions to mathematics, astronomy, medicine, and philosophy throughout history.":
      "Indie to najludniejszy kraj świata, kolebka jednej z najstarszych cywilizacji w dziejach, o niezwykłej różnorodności językowej, religijnej, kulturowej i geograficznej – mają 22 oficjalnie uznane języki, a na subkontynencie mówi się setkami innych. To ojczyzna czterech wielkich religii świata: hinduizmu, buddyzmu, dżinizmu i sikhizmu. Indie mają największy na świecie przemysł filmowy pod względem liczby produkcji i w ciągu dziejów wniosły fundamentalny wkład w matematykę, astronomię, medycynę i filozofię.",
    // ID
    "Indonesia is the world's largest archipelago nation, consisting of more than 17,000 islands and home to the world's fourth-largest population. It spans a vast area straddling the equator in Southeast Asia and has extraordinary biodiversity including orangutans, Komodo dragons, Sumatran tigers, and pygmy elephants. Indonesia has the world's largest Muslim population, though it is not an Islamic state and officially recognizes six religions, and is home to a remarkable diversity of more than 700 languages.":
      "Indonezja to największe państwo archipelagowe świata, złożone z ponad 17 000 wysp, czwarte na świecie pod względem liczby ludności. Zajmuje ogromny obszar po obu stronach równika w Azji Południowo-Wschodniej i ma niezwykłe bogactwo przyrody, w tym orangutany, warany z Komodo, tygrysy sumatrzańskie i słonie karłowate. W Indonezji żyje najwięcej muzułmanów na świecie, choć nie jest ona państwem islamskim i oficjalnie uznaje sześć religii; mówi się tu też ponad 700 językami.",
    // JP
    "Japan is an island nation in the Pacific Ocean comprising four main islands plus more than 14,000 smaller ones, home to a society that uniquely blends ancient traditions with cutting-edge modernity. The Japanese imperial dynasty traditionally traces its line back to 660 BC and is the world's oldest continuous hereditary monarchy. Japan is famous for its cherry blossom festivals, tea ceremony, manga and anime, sushi, precision engineering, and has made profound contributions to global culture, design, and technology.":
      "Japonia to państwo wyspiarskie na Oceanie Spokojnym, złożone z czterech głównych wysp i ponad 14 000 mniejszych, a jej społeczeństwo w wyjątkowy sposób łączy dawne tradycje z najnowocześniejszą technologią. Japońska dynastia cesarska według tradycji wywodzi swój ród z 660 roku p.n.e. i jest najstarszą nieprzerwanie dziedziczną monarchią świata. Japonia słynie ze świąt kwitnącej wiśni, ceremonii parzenia herbaty, mangi i anime, sushi i precyzyjnej inżynierii, a jej wkład w światową kulturę, design i technologię jest ogromny.",
    // KZ
    "Kazakhstan is the world's largest landlocked country, a vast Central Asian nation spanning parts of both Europe and Asia, about the size of Western Europe. It was the last Soviet republic to declare independence in 1991 and has significant oil, natural gas, and mineral deposits that have driven rapid economic development. Astana, the capital since 1997, features striking futuristic architecture rising from the Kazakh steppe.":
      "Kazachstan to największy kraj śródlądowy świata, rozległe państwo w Azji Środkowej, leżące częściowo w Europie, a częściowo w Azji, wielkości mniej więcej Europy Zachodniej. W 1991 roku jako ostatnia republika radziecka ogłosił niepodległość; ma duże złoża ropy, gazu ziemnego i innych surowców, które napędzały szybki rozwój gospodarczy. Astana, stolica od 1997 roku, słynie z uderzającej futurystycznej architektury wyrastającej ze stepu kazachskiego.",
    // KG
    "Kyrgyzstan is a small, mountainous Central Asian country where more than 90% of the territory lies above 1,500 meters in elevation. It is known for its spectacular alpine scenery, nomadic heritage, and one of the world's longest epic poems — the Manas — which runs to approximately 500,000 lines and is still recited by professional storytellers. Kyrgyzstan created the World Nomad Games, first held there in 2014, a celebration of traditional nomadic sports and culture from across Central Asia.":
      "Kirgistan to niewielki, górzysty kraj w Azji Środkowej, którego ponad 90% terytorium leży powyżej 1500 m n.p.m. Słynie z zachwycających górskich krajobrazów, dziedzictwa koczowniczego i jednego z najdłuższych eposów świata – „Manasa” – liczącego około 500 000 wersów i wciąż recytowanego przez zawodowych bajarzy. Kirgistan stworzył Światowe Igrzyska Koczowników, których pierwsza edycja odbyła się tam w 2014 roku – święto tradycyjnych sportów i kultury ludów koczowniczych z całej Azji Środkowej.",
    // LA
    "Laos is the only landlocked country in Southeast Asia and one of the world's few remaining single-party communist states. During the Vietnam War era, Laos was the most heavily bombed country per capita in history, with over 2 million tonnes of ordnance dropped between 1964 and 1973. Despite this history, modern Laos is known for its Buddhist temple culture, the Mekong River, and the charming UNESCO-listed ancient capital Luang Prabang.":
      "Laos to jedyny śródlądowy kraj Azji Południowo-Wschodniej i jedno z nielicznych pozostałych na świecie komunistycznych państw jednopartyjnych. W czasach wojny wietnamskiej Laos był w przeliczeniu na mieszkańca najciężej zbombardowanym krajem w historii: w latach 1964–1973 zrzucono na niego ponad 2 miliony ton bomb i amunicji. Mimo tej historii współczesny Laos słynie z kultury buddyjskich świątyń, rzeki Mekong i urokliwej dawnej stolicy, Luang Prabang, wpisanej na listę UNESCO.",
    // MY
    "Malaysia is a Southeast Asian country consisting of two distinct regions separated by the South China Sea — Peninsular Malaysia (bordering Thailand) and Malaysian Borneo. It is a multicultural melting pot of Malay, Chinese, Indian, and indigenous cultures, reflected in its extraordinarily diverse food, festivals, and languages. The Petronas Twin Towers in Kuala Lumpur were the world's tallest buildings from 1998 to 2004 and remain iconic symbols of Malaysia's rapid development.":
      "Malezja to kraj w Azji Południowo-Wschodniej złożony z dwóch odrębnych części rozdzielonych Morzem Południowochińskim – Malezji Półwyspowej (graniczącej z Tajlandią) i malezyjskiej części Borneo. To wielokulturowy tygiel kultur malajskiej, chińskiej, indyjskiej i rdzennych, co widać w niezwykle różnorodnej kuchni, świętach i językach. Petronas Twin Towers w Kuala Lumpur były w latach 1998–2004 najwyższymi budynkami świata i do dziś są symbolem szybkiego rozwoju Malezji.",
    // MV
    "The Maldives is an archipelago nation in the Indian Ocean south of India, consisting of 26 coral atolls and more than 1,000 individual coral islands. It is the world's lowest-lying country, with an average ground elevation of just 1.5 meters above sea level, making it acutely vulnerable to rising sea levels caused by climate change. The Maldives has developed a successful tourism economy centered on its legendary overwater bungalows, crystal-clear lagoons, and exceptional marine biodiversity.":
      "Malediwy to państwo wyspiarskie na Oceanie Indyjskim na południe od Indii, złożone z 26 atoli koralowych i ponad 1000 pojedynczych wysp koralowych. To najniżej położony kraj świata: średnia wysokość terenu wynosi zaledwie 1,5 m n.p.m., przez co Malediwom szczególnie zagraża podnoszenie się poziomu morza wywołane zmianą klimatu. Kraj zbudował dobrze prosperującą gospodarkę turystyczną opartą na słynnych bungalowach nad wodą, krystalicznie czystych lagunach i wyjątkowym bogactwie życia morskiego.",
    // MN
    "Mongolia is a vast landlocked country in East Asia between Russia and China, and is the world's most sparsely populated sovereign state, with only about 3.5 million people spread across an area nearly three times the size of France. It was the center of the Mongol Empire under Genghis Khan in the 13th century, the largest contiguous land empire in history. A significant portion of Mongolia's population still maintains a semi-nomadic lifestyle, living seasonally in traditional portable dwellings called gers.":
      "Mongolia to rozległy śródlądowy kraj w Azji Wschodniej, między Rosją a Chinami, i najrzadziej zaludnione suwerenne państwo świata: tylko około 3,5 miliona ludzi żyje na obszarze prawie trzy razy większym od Francji. W XIII wieku była ośrodkiem imperium mongolskiego Czyngis-chana, największego w historii imperium lądowego o ciągłym terytorium. Duża część mieszkańców Mongolii wciąż prowadzi półkoczowniczy tryb życia, mieszkając sezonowo w tradycyjnych przenośnych domach zwanych gerami (jurtami).",
    // MM
    "Myanmar (also known as Burma) is a Southeast Asian country with remarkable ethnic and cultural diversity, home to more than 135 distinct ethnic groups. Its ancient city of Bagan has more than 2,000 surviving Buddhist temples and pagodas spread across a plain of about 100 square kilometers, one of Asia's most extraordinary archaeological landscapes. Myanmar has a deeply complex modern political history and is navigating significant internal challenges.":
      "Mjanma (znana też jako Birma) to kraj w Azji Południowo-Wschodniej o niezwykłej różnorodności etnicznej i kulturowej, w którym żyje ponad 135 odrębnych grup etnicznych. W starożytnym mieście Bagan zachowało się ponad 2000 buddyjskich świątyń i pagód rozsianych po równinie o powierzchni około 100 km² – to jeden z najbardziej niezwykłych krajobrazów archeologicznych Azji. Mjanma ma bardzo złożoną współczesną historię polityczną i mierzy się z poważnymi problemami wewnętrznymi.",
    // NP
    "Nepal is a small Himalayan country between India and China, home to eight of the world's ten highest mountain peaks, including Mount Everest at 8,849 meters. It is the birthplace of Siddhartha Gautama, the historical Buddha, born in Lumbini, traditionally around 563 BCE. Despite being one of Asia's poorest nations, Nepal attracts hundreds of thousands of trekkers and mountaineers every year drawn by its extraordinary Himalayan landscapes and spiritual heritage.":
      "Nepal to niewielki kraj w Himalajach, między Indiami a Chinami, w którym wznosi się osiem z dziesięciu najwyższych szczytów świata, w tym Mount Everest (8849 m). To ojczyzna Siddharthy Gautamy, historycznego Buddy, urodzonego w Lumbini, według tradycji około 563 roku p.n.e. Choć Nepal należy do najbiedniejszych krajów Azji, co roku odwiedzają go setki tysięcy trekkerów i himalaistów, których przyciągają niezwykłe himalajskie krajobrazy i duchowe dziedzictwo.",
    // KP
    "North Korea (the Democratic People's Republic of Korea) occupies the northern half of the Korean Peninsula and operates as one of the world's most isolated and secretive states, governed by a single family dynasty — the Kim family — since its founding. The country declared itself a nuclear weapons state in 2005 and maintains one of the world's largest standing armies. Despite its isolation, North Korea has ancient Buddhist temples, the Paektu Mountain crater lake, and a highly developed domestic cultural tradition.":
      "Korea Północna (Koreańska Republika Ludowo-Demokratyczna) zajmuje północną połowę Półwyspu Koreańskiego i jest jednym z najbardziej odizolowanych i tajemniczych państw świata, rządzonym od powstania przez jedną rodzinną dynastię – ród Kimów. W 2005 roku kraj ogłosił, że posiada broń jądrową, i utrzymuje jedną z największych stałych armii świata. Mimo izolacji Korea Północna ma starożytne świątynie buddyjskie, jezioro kraterowe na górze Pektu i bardzo rozwiniętą własną tradycję kulturalną.",
    // PK
    "Pakistan is a South Asian country created from British India in 1947 as a homeland for South Asian Muslims during Partition. It is the world's second-most populous Muslim-majority country and has a complex ethnic tapestry including Punjabis, Pashtuns, Sindhis, and Baloch peoples. Pakistan is home to K2 (the world's second-highest mountain), the ancient Indus Valley city of Mohenjo-daro, and some of the most spectacular mountain scenery on Earth in the Karakoram and Hindu Kush ranges.":
      "Pakistan to kraj w Azji Południowej, utworzony w 1947 roku z Indii Brytyjskich podczas podziału jako ojczyzna muzułmanów z Azji Południowej. To drugi pod względem liczby ludności kraj z muzułmańską większością na świecie, o złożonej mozaice etnicznej, w której są Pendżabczycy, Pasztuni, Sindhowie i Beludżowie. W Pakistanie wznosi się K2 (druga najwyższa góra świata), leży starożytne miasto Mohendżo-Daro z doliny Indusu, a w pasmach Karakorum i Hindukuszu – jedne z najbardziej spektakularnych krajobrazów górskich na Ziemi.",
    // PH
    "The Philippines is a Southeast Asian archipelago of more than 7,600 islands, named after King Philip II of Spain, reflecting more than 300 years of Spanish colonial rule that ended in 1898. It is one of the world's largest English-speaking countries and has a culture uniquely blending indigenous, Malay, Spanish, and American influences. The Philippines has extraordinary marine biodiversity, with Palawan and the Tubbataha Reef sitting within the Coral Triangle, the global center of marine biodiversity.":
      "Filipiny to archipelag ponad 7600 wysp w Azji Południowo-Wschodniej, nazwany na cześć króla Hiszpanii Filipa II, co przypomina o ponad 300 latach hiszpańskich rządów kolonialnych, zakończonych w 1898 roku. To jeden z największych anglojęzycznych krajów świata, o kulturze w wyjątkowy sposób łączącej wpływy rdzenne, malajskie, hiszpańskie i amerykańskie. Filipiny mają niezwykłe bogactwo życia morskiego: Palawan i rafa Tubbataha leżą w Trójkącie Koralowym, światowym centrum różnorodności morskiej.",
    // SG
    "Singapore is a city-state and island nation at the southern tip of the Malay Peninsula, one of the world's most prosperous countries and a major global hub for finance, trade, aviation, and logistics. Despite having no natural resources, Singapore has built a remarkable economy through strategic port management, manufacturing, and financial services. It is the world's most densely populated country after Monaco, with more than 6 million people in about 740 square kilometers.":
      "Singapur to miasto-państwo i państwo wyspiarskie na południowym krańcu Półwyspu Malajskiego, jeden z najzamożniejszych krajów świata i ważne światowe centrum finansów, handlu, lotnictwa i logistyki. Choć nie ma żadnych surowców naturalnych, zbudował niezwykłą gospodarkę dzięki przemyślanemu zarządzaniu portem, przemysłowi i usługom finansowym. Po Monako to najgęściej zaludniony kraj świata: ponad 6 milionów ludzi mieszka na około 740 km².",
    // LK
    "Sri Lanka is a teardrop-shaped island nation in the Indian Ocean off the southern tip of India, known as the 'Pearl of the Indian Ocean.' It has one of the oldest documented histories in Asia, with a chronicle of rulers, the Mahavamsa, that traditionally begins in the 6th century BCE. Sri Lanka is one of the world's leading tea exporters, famous for Ceylon tea, and has a rich Buddhist heritage with ancient cities such as Anuradhapura and Polonnaruwa, both UNESCO World Heritage Sites.":
      "Sri Lanka to państwo wyspiarskie w kształcie łzy na Oceanie Indyjskim, u południowego krańca Indii, nazywane „Perłą Oceanu Indyjskiego”. Ma jedną z najstarszych udokumentowanych historii w Azji: kronika władców, Mahawansa, według tradycji zaczyna się w VI wieku p.n.e. Sri Lanka to jeden z czołowych eksporterów herbaty na świecie, słynący z herbaty cejlońskiej, i kraj o bogatym dziedzictwie buddyjskim, z takimi starożytnymi miastami jak Anuradhapura i Polonnaruwa, wpisanymi na listę światowego dziedzictwa UNESCO.",
    // KR
    "South Korea occupies the southern portion of the Korean Peninsula and has achieved one of the most dramatic economic transformations in history, going from one of the world's poorest nations after the 1950-53 Korean War to a high-income, technologically advanced society in a single generation. It is home to globally recognized companies including Samsung, LG, Hyundai, and Kia. South Korean pop culture — K-pop, K-drama, and films such as the Oscar-winning Parasite — has achieved extraordinary global reach.":
      "Korea Południowa zajmuje południową część Półwyspu Koreańskiego i przeszła jedną z najbardziej spektakularnych przemian gospodarczych w historii: w ciągu jednego pokolenia z jednego z najbiedniejszych krajów świata po wojnie koreańskiej z lat 1950–1953 stała się zamożnym, zaawansowanym technologicznie społeczeństwem. Mają tu siedziby znane na całym świecie firmy, takie jak Samsung, LG, Hyundai i Kia. Południowokoreańska popkultura – K-pop, seriale K-drama i filmy takie jak nagrodzony Oscarem „Parasite” – zdobyła niezwykły światowy zasięg.",
    // TJ
    "Tajikistan is the smallest country in Central Asia by area, yet more than 90% of it is covered by mountains, including the Pamir range — often called the 'Roof of the World.' It is the poorest of the former Soviet Central Asian republics. Tajikistan is the only Persian-speaking former Soviet republic and has heritage closely tied to ancient Persian civilization; the Sogdian people, ancestors of modern Tajiks, played a major role on the Silk Road.":
      "Tadżykistan to najmniejszy pod względem powierzchni kraj Azji Środkowej, a mimo to ponad 90% jego terytorium pokrywają góry, w tym Pamir, często nazywany „Dachem Świata”. To najbiedniejsza z dawnych radzieckich republik Azji Środkowej. Tadżykistan jest jedyną dawną republiką radziecką, w której mówi się językiem perskim, a jego dziedzictwo jest ściśle związane ze starożytną cywilizacją perską; Sogdyjczycy, przodkowie dzisiejszych Tadżyków, odgrywali ważną rolę na Jedwabnym Szlaku.",
    // TH
    "Thailand is a Southeast Asian country known as the 'Land of Smiles' and is the only country in mainland Southeast Asia never to have been colonized by a European power. Bangkok, the capital, is one of the world's most visited cities, known for its ornate temples, vibrant street food culture, and famous floating markets. Thailand is a constitutional monarchy where the king holds deep cultural reverence, and has a strong Theravada Buddhist tradition.":
      "Tajlandia to kraj w Azji Południowo-Wschodniej nazywany „Krainą Uśmiechu” i jedyny kraj kontynentalnej Azji Południowo-Wschodniej, którego nigdy nie skolonizowało żadne mocarstwo europejskie. Stolica, Bangkok, to jedno z najczęściej odwiedzanych miast świata, słynące z bogato zdobionych świątyń, ulicznego jedzenia i słynnych pływających targów. Tajlandia jest monarchią konstytucyjną, w której król otoczony jest głęboką czcią, a buddyzm therawada ma silne tradycje.",
    // TW
    "Taiwan, officially the Republic of China, is an island state off the southeast coast of mainland China. The ROC government relocated to Taiwan in 1949 after losing the Chinese Civil War, and the island has since grown into a prosperous, high-tech democracy. Its political status is disputed — the People's Republic of China claims it as a province — but it functions as a self-governing state with its own military, currency and elections. Taiwan is the world's leading producer of advanced semiconductors and is known for its night markets, dramatic mountain scenery and vibrant civil society.":
      "Tajwan, oficjalnie Republika Chińska, to państwo wyspiarskie u południowo-wschodnich wybrzeży Chin kontynentalnych. Rząd Republiki Chińskiej przeniósł się na Tajwan w 1949 roku po przegranej wojnie domowej w Chinach, a wyspa wyrosła od tego czasu na zamożną, nowoczesną technologicznie demokrację. Jej status polityczny jest sporny – Chińska Republika Ludowa uważa ją za swoją prowincję – ale działa jak samorządne państwo z własną armią, walutą i wyborami. Tajwan jest czołowym światowym producentem zaawansowanych półprzewodników i słynie z nocnych targów, dramatycznych górskich krajobrazów i aktywnego społeczeństwa obywatelskiego.",
    // TL
    "Timor-Leste (East Timor) is one of the world's newest countries, gaining independence in 2002 after 24 years of Indonesian occupation following Portugal's withdrawal from its former colony. Located on the eastern half of the island of Timor in Southeast Asia, it is one of only two predominantly Roman Catholic nations in Asia. Timor-Leste has significant offshore oil and gas reserves and is home to remarkable coral reef systems in the Coral Triangle.":
      "Timor Wschodni to jedno z najmłodszych państw świata: niepodległość uzyskał w 2002 roku, po 24 latach okupacji indonezyjskiej, która nastała po wycofaniu się Portugalii z dawnej kolonii. Leży na wschodniej połowie wyspy Timor w Azji Południowo-Wschodniej i jest jednym z zaledwie dwóch krajów Azji o przeważająco katolickiej ludności. Timor Wschodni ma duże podmorskie złoża ropy i gazu, a u jego wybrzeży, w Trójkącie Koralowym, rozciągają się niezwykłe rafy koralowe.",
    // TM
    "Turkmenistan is a Central Asian country bordered by Kazakhstan, Uzbekistan, Afghanistan, Iran, and the Caspian Sea, and is one of the world's most isolated and authoritarian states. It holds the world's fourth-largest natural gas reserves and uses this wealth to provide heavily subsidized utilities and fuel to citizens. The country is home to the Darvaza gas crater — a natural gas field reportedly set alight in 1971 that still burns today, nicknamed the 'Door to Hell.'":
      "Turkmenistan to kraj w Azji Środkowej, graniczący z Kazachstanem, Uzbekistanem, Afganistanem, Iranem i Morzem Kaspijskim, jedno z najbardziej odizolowanych i autorytarnych państw świata. Ma czwarte co do wielkości złoża gazu ziemnego na świecie i dzięki temu bogactwu zapewnia obywatelom mocno dotowane media i paliwo. Znajduje się tu krater gazowy Darwaza – złoże gazu ziemnego podobno podpalone w 1971 roku, które płonie do dziś i nazywane jest „Wrotami Piekieł”.",
    // UZ
    "Uzbekistan is a double-landlocked Central Asian country that was the heartland of the ancient Silk Road, the trade network connecting China to the Mediterranean world. Cities like Samarkand and Bukhara were among the medieval world's greatest centers of Islamic scholarship, architecture, and commerce, with breathtaking tilework that rivals anything on Earth. Uzbekistan is also the birthplace of medieval mathematician al-Khwarizmi, from whose name the word 'algorithm' is ultimately derived.":
      "Uzbekistan to podwójnie śródlądowy kraj Azji Środkowej, niegdyś serce starożytnego Jedwabnego Szlaku, sieci handlowej łączącej Chiny ze światem śródziemnomorskim. Miasta takie jak Samarkanda i Buchara należały do największych ośrodków islamskiej nauki, architektury i handlu w średniowiecznym świecie, a ich zapierające dech zdobienia z płytek ceramicznych nie mają sobie równych na Ziemi. W Uzbekistanie urodził się też średniowieczny matematyk al-Chuwarizmi, od którego imienia pochodzi ostatecznie słowo „algorytm”.",
    // VN
    "Vietnam is a Southeast Asian country stretching 1,650 kilometers along the eastern Indochinese Peninsula with an extraordinarily long and varied coastline. Despite centuries of Chinese rule, French colonization, and a devastating war with American involvement that ended in 1975, Vietnam has maintained a strong and distinct cultural identity. Since the Doi Moi economic reforms of 1986, Vietnam has become one of Asia's fastest-growing economies, transforming from an agricultural society to a major manufacturing and export hub.":
      "Wietnam to kraj w Azji Południowo-Wschodniej, rozciągający się na długości 1650 km wzdłuż wschodniej części Półwyspu Indochińskiego, z niezwykle długim i różnorodnym wybrzeżem. Mimo stuleci chińskiego panowania, francuskiej kolonizacji i wyniszczającej wojny z udziałem Amerykanów, zakończonej w 1975 roku, Wietnam zachował silną i odrębną tożsamość kulturową. Od reform gospodarczych Đổi Mới z 1986 roku stał się jedną z najszybciej rozwijających się gospodarek Azji, przekształcając się ze społeczeństwa rolniczego w ważny ośrodek produkcji i eksportu.",
    // BH
    "Bahrain is a small island nation in the Persian Gulf and in 1932 made the first oil discovery in the Gulf outside Iran. It was the site of the ancient Dilmun civilization, one of the ancient world's great trading centers, and has been a regional hub for commerce and pearl diving for thousands of years. Bahrain is often considered one of the most socially liberal Gulf monarchies and has a cosmopolitan, diverse population.":
      "Bahrajn to niewielkie państwo wyspiarskie w Zatoce Perskiej; w 1932 roku odkryto tu ropę – po raz pierwszy w Zatoce poza Iranem. Istniała tu starożytna cywilizacja Dilmun, jeden z wielkich ośrodków handlowych starożytnego świata, a od tysięcy lat wyspa jest regionalnym centrum handlu i połowu pereł. Bahrajn często uważa się za jedną z najbardziej liberalnych obyczajowo monarchii Zatoki, o kosmopolitycznej i zróżnicowanej ludności.",
    // IR
    "Iran, historically known as Persia, is home to one of the world's oldest continuous civilizations with a history spanning more than 5,000 years, including some of antiquity's greatest empires such as the Achaemenid Empire under Cyrus the Great. It is the world's largest Shia Muslim-majority country and has about 30 UNESCO World Heritage Sites including Persepolis, the ceremonial capital of the ancient Persian Empire. Iran holds the world's second-largest natural gas reserves and some of its largest oil reserves.":
      "Iran, dawniej znany jako Persja, to kolebka jednej z najstarszych nieprzerwanie istniejących cywilizacji świata, o historii liczącej ponad 5000 lat, w tym niektórych z największych imperiów starożytności, takich jak imperium Achemenidów pod rządami Cyrusa Wielkiego. To największy kraj świata z szyicką większością muzułmańską; ma około 30 obiektów z listy światowego dziedzictwa UNESCO, w tym Persepolis, ceremonialną stolicę starożytnego imperium perskiego. Iran ma drugie co do wielkości złoża gazu ziemnego na świecie i jedne z największych złóż ropy.",
    // IQ
    "Iraq is located in the Fertile Crescent of western Asia, in the region of ancient Mesopotamia — the 'land between the rivers' of the Tigris and Euphrates — widely regarded as a cradle of civilization, where some of the earliest known writing, law codes and cities emerged. The ancient city of Babylon was one of the ancient world's most magnificent metropolises. Iraq holds the world's fifth-largest proven oil reserves and has extraordinary archaeological heritage including the ancient Sumerian city of Ur.":
      "Irak leży w Żyznym Półksiężycu w zachodniej Azji, na terenie starożytnej Mezopotamii – „krainy między rzekami” Tygrysem i Eufratem – powszechnie uważanej za kolebkę cywilizacji, gdzie powstały jedne z najwcześniejszych znanych systemów pisma, kodeksów praw i miast. Starożytny Babilon był jedną z najwspanialszych metropolii starożytnego świata. Irak ma piąte co do wielkości potwierdzone złoża ropy na świecie i niezwykłe dziedzictwo archeologiczne, w tym starożytne sumeryjskie miasto Ur.",
    // IL
    "Israel is a small Middle Eastern country on the eastern shore of the Mediterranean Sea, established in 1948 as the world's only Jewish-majority state and the historical homeland of the Jewish people. Jerusalem, its proclaimed capital, is one of the world's oldest continuously inhabited cities and is sacred to Judaism, Christianity, and Islam. Israel has developed one of the world's most innovative technology sectors, often called 'Silicon Wadi,' with more startup companies per capita than almost any other nation.":
      "Izrael to niewielki kraj na Bliskim Wschodzie, na wschodnim wybrzeżu Morza Śródziemnego, utworzony w 1948 roku jako jedyne na świecie państwo z żydowską większością i historyczna ojczyzna narodu żydowskiego. Jerozolima, ogłoszona przez Izrael stolicą, to jedno z najstarszych nieprzerwanie zamieszkanych miast świata, święte dla judaizmu, chrześcijaństwa i islamu. Izrael rozwinął jeden z najbardziej innowacyjnych sektorów technologicznych świata, nazywany często „Silicon Wadi”, z większą liczbą startupów na mieszkańca niż niemal jakikolwiek inny kraj.",
    // JO
    "Jordan is a small Arab kingdom in the heart of the Middle East, home to Petra — the ancient Nabataean city carved into rose-red sandstone cliffs — one of the world's most spectacular archaeological sites and one of the New Seven Wonders of the World. The Dead Sea on Jordan's western border is the lowest land on Earth, about 440 meters below sea level and still falling, and its hypersaline waters allow bathers to float effortlessly. Jordan has been a relatively stable center in a volatile region and hosts millions of refugees.":
      "Jordania to niewielkie arabskie królestwo w sercu Bliskiego Wschodu, w którym leży Petra – starożytne miasto Nabatejczyków wykute w różowoczerwonych piaskowcowych skałach – jedno z najbardziej spektakularnych stanowisk archeologicznych świata i jeden z nowych siedmiu cudów świata. Morze Martwe na zachodniej granicy Jordanii to najniżej położony ląd na Ziemi, około 440 m p.p.m., a jego poziom wciąż opada; w jego bardzo słonej wodzie można bez wysiłku unosić się na powierzchni. Jordania jest stosunkowo stabilnym punktem w niespokojnym regionie i przyjęła miliony uchodźców.",
    // KW
    "Kuwait is a small emirate in the northwestern Persian Gulf with some of the world's largest proven oil reserves. It was occupied by Iraq in 1990 and liberated by a US-led coalition in the 1991 Gulf War, an event that shaped modern Middle Eastern geopolitics. Kuwait has used its oil wealth to develop generous social services for its citizens, including free healthcare, education, and no personal income tax.":
      "Kuwejt to niewielki emirat w północno-zachodniej części Zatoki Perskiej, z jednymi z największych potwierdzonych złóż ropy na świecie. W 1990 roku zajął go Irak, a w 1991 roku wyzwoliła go koalicja pod wodzą USA w wojnie w Zatoce Perskiej – wydarzenie, które ukształtowało współczesną geopolitykę Bliskiego Wschodu. Dzięki bogactwu z ropy Kuwejt zapewnia obywatelom hojne świadczenia, w tym bezpłatną opiekę zdrowotną i edukację, a podatku dochodowego od osób fizycznych nie ma.",
    // LB
    "Lebanon is a small country on the eastern Mediterranean coast with an extraordinarily diverse cultural heritage shaped by Phoenician, Greek, Roman, Arab, Crusader, Ottoman, and French influences. Once called the 'Switzerland of the Middle East' for its banking sector and cosmopolitan lifestyle, Beirut was a major regional cultural and commercial center. Lebanon is home to the ancient cedars of Lebanon, celebrated in the Bible and depicted prominently on the national flag and coat of arms.":
      "Liban to niewielki kraj na wschodnim wybrzeżu Morza Śródziemnego o niezwykle różnorodnym dziedzictwie kulturowym, ukształtowanym przez Fenicjan, Greków, Rzymian, Arabów, krzyżowców, Turków osmańskich i Francuzów. Kraj nazywano niegdyś „Szwajcarią Bliskiego Wschodu” ze względu na sektor bankowy i kosmopolityczny styl życia, a Bejrut był ważnym ośrodkiem kultury i handlu w regionie. W Libanie rosną starożytne cedry libańskie, opiewane w Biblii i umieszczone w centralnym miejscu na fladze i w herbie kraju.",
    // OM
    "Oman is located on the southeastern corner of the Arabian Peninsula with coastlines on the Arabian Sea and Gulf of Oman, and is one of the oldest independent states in the Arab world with a seafaring and trading tradition stretching back 5,000 years. The Sultan of Oman has historically pursued a carefully balanced foreign policy, maintaining good relations across regional political divides. Oman is known for its beautiful wadis, ancient forts, and frankincense production from the southern Dhofar region.":
      "Oman leży w południowo-wschodnim narożniku Półwyspu Arabskiego, nad Morzem Arabskim i Zatoką Omańską, i jest jednym z najstarszych niepodległych państw świata arabskiego, z tradycją żeglugi i handlu sięgającą 5000 lat wstecz. Sułtan Omanu od dawna prowadzi starannie wyważoną politykę zagraniczną, utrzymując dobre stosunki ponad podziałami politycznymi regionu. Oman słynie z pięknych wadi, dawnych fortów i kadzidła z południowego regionu Zufar.",
    // PS
    "Palestine refers to the Palestinian territories of the West Bank and the Gaza Strip, home to a population of around 5 million Palestinians. The region has deep historical and religious significance to Judaism, Christianity, and Islam — Jerusalem contains some of the most sacred sites for all three faiths. The Palestinian Authority, established following the 1993 Oslo Accords, exercises limited self-governance in parts of the West Bank.":
      "Palestyna to terytoria palestyńskie: Zachodni Brzeg i Strefa Gazy, zamieszkane przez około 5 milionów Palestyńczyków. Region ma ogromne znaczenie historyczne i religijne dla judaizmu, chrześcijaństwa i islamu – w Jerozolimie znajdują się jedne z najświętszych miejsc wszystkich trzech religii. Autonomia Palestyńska, utworzona po porozumieniach z Oslo z 1993 roku, sprawuje ograniczoną władzę w części Zachodniego Brzegu.",
    // QA
    "Qatar is a small peninsula in the Persian Gulf with one of the world's highest per-capita incomes, driven by its enormous natural gas reserves — the world's third-largest. It is home to Al Jazeera, one of the world's most widely watched international news networks, launched in 1996. Qatar hosted the 2022 FIFA World Cup, becoming the first Arab and Muslim-majority country to host the tournament, a milestone of major cultural significance.":
      "Katar to niewielki półwysep w Zatoce Perskiej z jednym z najwyższych dochodów na mieszkańca na świecie, który zawdzięcza ogromnym złożom gazu ziemnego – trzecim co do wielkości na świecie. Ma tu siedzibę Al-Dżazira, jedna z najchętniej oglądanych międzynarodowych stacji informacyjnych świata, uruchomiona w 1996 roku. W 2022 roku Katar był gospodarzem mundialu FIFA jako pierwszy kraj arabski i z muzułmańską większością – to wydarzenie o dużym znaczeniu kulturowym.",
    // SA
    "Saudi Arabia is the largest country in the Middle East and the birthplace of Islam, home to its two holiest cities — Mecca and Medina — which together receive millions of Muslim pilgrims every year for the Hajj and Umrah. The country holds the world's second-largest proven oil reserves and is the world's largest oil exporter, making it a central player in global energy markets. Saudi Arabia is governed as an absolute monarchy by the Al Saud royal family and is undergoing significant social and economic reform.":
      "Arabia Saudyjska to największy kraj Bliskiego Wschodu i kolebka islamu; leżą tu jego dwa najświętsze miasta – Mekka i Medyna – do których co roku przybywają miliony muzułmańskich pielgrzymów na hadżdż i umrę. Kraj ma drugie co do wielkości potwierdzone złoża ropy na świecie i jest jej największym eksporterem, co czyni go kluczowym graczem na światowych rynkach energii. Arabią Saudyjską rządzi jako monarchią absolutną ród Saudów, a kraj przechodzi głębokie reformy społeczne i gospodarcze.",
    // SY
    "Syria is one of the oldest inhabited regions in the world, home to some of humanity's earliest permanent settlements, and Damascus is often cited as the world's oldest continuously inhabited city. The country has extraordinary historical heritage, including the ancient cities of Aleppo, Palmyra, and Bosra, all UNESCO World Heritage Sites. Syria experienced a devastating civil war from 2011 until the fall of Bashar al-Assad in December 2024, which caused immense destruction to its people and to irreplaceable archaeological sites.":
      "Syria to jeden z najstarszych zamieszkanych regionów świata, gdzie powstały jedne z najwcześniejszych stałych osad ludzkich, a Damaszek często wymienia się jako najstarsze nieprzerwanie zamieszkane miasto świata. Kraj ma niezwykłe dziedzictwo historyczne, w tym starożytne miasta Aleppo, Palmyrę i Bosrę, wpisane na listę światowego dziedzictwa UNESCO. Od 2011 roku do upadku Baszara al-Asada w grudniu 2024 roku Syrię wyniszczała wojna domowa, która przyniosła ogromne cierpienia jej mieszkańcom i zniszczenia bezcennych stanowisk archeologicznych.",
    // TR
    "Turkey is a transcontinental country bridging Europe and Asia, with most of its territory on the Anatolian Peninsula. Istanbul, its largest city, was historically known as Constantinople and served as the imperial capital of both the Byzantine and Ottoman Empires for over a millennium. Turkey is home to extraordinary natural and archaeological wonders including Cappadocia's surreal rock formations, the ancient Greek city of Ephesus, and the Hagia Sophia.":
      "Turcja to kraj międzykontynentalny łączący Europę i Azję, którego większość terytorium leży na Półwyspie Anatolijskim. Stambuł, największe miasto kraju, znany dawniej jako Konstantynopol, przez ponad tysiąc lat był stolicą cesarstwa – najpierw bizantyjskiego, a potem osmańskiego. W Turcji znajdują się niezwykłe cuda przyrody i zabytki, w tym surrealistyczne formacje skalne Kapadocji, starożytne greckie miasto Efez i Hagia Sophia.",
    // AE
    "The United Arab Emirates is a federation of seven emirates on the southeastern Arabian Peninsula that has transformed from a collection of small fishing and pearl-diving communities into one of the world's wealthiest nations in barely five decades, driven by oil revenues and economic diversification. Dubai is home to the Burj Khalifa, the world's tallest building, and has become a global hub for aviation, finance, tourism, and international business. Abu Dhabi, the capital emirate, holds the majority of the federation's oil wealth.":
      "Zjednoczone Emiraty Arabskie to federacja siedmiu emiratów w południowo-wschodniej części Półwyspu Arabskiego, która w ciągu zaledwie pięciu dekad przekształciła się z kilku małych osad rybaków i poławiaczy pereł w jeden z najbogatszych krajów świata dzięki dochodom z ropy i dywersyfikacji gospodarki. W Dubaju stoi Burdż Chalifa, najwyższy budynek świata, a miasto stało się światowym centrum lotnictwa, finansów, turystyki i międzynarodowego biznesu. Abu Zabi, emirat stołeczny, posiada większość bogactw naftowych federacji.",
    // YE
    "Yemen is located at the southern tip of the Arabian Peninsula where the Red Sea meets the Gulf of Aden, and is home to some of the Arabian Peninsula's oldest human settlements. The ancient city of Sana'a, the capital, features distinctive tower houses decorated with geometric plasterwork and is a UNESCO World Heritage Site. Yemen is one of the Arab world's poorest nations and the island of Socotra — part of Yemen — is sometimes called the 'Galápagos of the Indian Ocean' for its extraordinary endemic biodiversity.":
      "Jemen leży na południowym krańcu Półwyspu Arabskiego, tam gdzie Morze Czerwone spotyka się z Zatoką Adeńską; znajdują się tu jedne z najstarszych osad ludzkich na Półwyspie Arabskim. Starożytne miasto Sana, stolica kraju, słynie z charakterystycznych domów-wież zdobionych geometrycznymi wzorami z tynku i jest wpisane na listę światowego dziedzictwa UNESCO. Jemen to jeden z najbiedniejszych krajów świata arabskiego, a należąca do niego wyspa Sokotra bywa nazywana „Galapagos Oceanu Indyjskiego” ze względu na niezwykłe bogactwo gatunków endemicznych.",
    // AG
    "Antigua and Barbuda is a twin-island Caribbean nation said to have 365 beaches — one for each day of the year — and for hosting Antigua Sailing Week, one of the world's most celebrated regattas. The island of Antigua was a major British Royal Navy base in the 18th century, with English Harbour preserving the historic dockyard where Admiral Horatio Nelson was stationed. The country gained independence from Britain in 1981.":
      "Antigua i Barbuda to karaibskie państwo na dwóch wyspach, które ma podobno 365 plaż – po jednej na każdy dzień roku – i słynie z Antigua Sailing Week, jednych z najbardziej cenionych regat świata. W XVIII wieku na Antigui znajdowała się ważna baza brytyjskiej Royal Navy; w English Harbour zachowała się historyczna stocznia, w której stacjonował admirał Horatio Nelson. Kraj uzyskał niepodległość od Wielkiej Brytanii w 1981 roku.",
    // AR
    "Argentina is the second-largest country in South America, stretching from the subtropical north down to sub-Antarctic Patagonia and Tierra del Fuego. Buenos Aires, the capital, is a cosmopolitan city strongly influenced by European immigration and known for its tango music and dance, vibrant cultural scene, and world-class restaurants. Argentina has won the FIFA World Cup three times and produced celebrated writers including Jorge Luis Borges.":
      "Argentyna to drugi co do wielkości kraj Ameryki Południowej, ciągnący się od subtropikalnej północy po subantarktyczną Patagonię i Ziemię Ognistą. Stolica, Buenos Aires, to kosmopolityczne miasto silnie ukształtowane przez imigrację z Europy, znane z tanga – muzyki i tańca – bogatego życia kulturalnego i znakomitych restauracji. Argentyna trzykrotnie wygrała mundial, a z kraju pochodzą cenieni pisarze, w tym Jorge Luis Borges.",
    // BS
    "The Bahamas is an archipelago of about 700 islands and 2,400 cays in the Atlantic Ocean north of Cuba, and is the site of Christopher Columbus's first landfall in the Americas on October 12, 1492. Today the Bahamas is one of the Caribbean's most prosperous nations, with tourism and offshore financial services as its main economic pillars. Its turquoise waters, coral reefs, and marine life make it a world-class scuba diving and sailing destination.":
      "Bahamy to archipelag około 700 wysp i 2400 wysepek koralowych (cays) na Oceanie Atlantyckim na północ od Kuby; to tu 12 października 1492 roku Krzysztof Kolumb po raz pierwszy postawił stopę w Ameryce. Dziś Bahamy należą do najzamożniejszych krajów Karaibów, a filarami ich gospodarki są turystyka i usługi finansowe offshore. Turkusowe wody, rafy koralowe i bogate życie morskie czynią z nich światowej klasy cel dla nurków i żeglarzy.",
    // BB
    "Barbados is the easternmost island in the Caribbean and is widely credited as the birthplace of rum — production from molasses began on Barbadian sugar plantations in the 17th century. The island was continuously under British rule from 1625 until independence in 1966, making it one of the most stable British colonial territories. In 2021, Barbados transitioned from a constitutional monarchy to a republic, with Rihanna — its most famous daughter — named a National Hero.":
      "Barbados to najdalej na wschód wysunięta wyspa Karaibów, powszechnie uważana za kolebkę rumu – w XVII wieku na tutejszych plantacjach trzciny cukrowej zaczęto go wytwarzać z melasy. Od 1625 roku aż do uzyskania niepodległości w 1966 roku wyspa nieprzerwanie pozostawała pod panowaniem brytyjskim, co czyni ją jednym z najstabilniejszych brytyjskich terytoriów kolonialnych. W 2021 roku Barbados przeszedł z monarchii konstytucyjnej w republikę, a Rihanna – najsłynniejsza córka wyspy – otrzymała tytuł Bohaterki Narodowej.",
    // BZ
    "Belize is the only Central American country with English as its official language and has extraordinary natural and cultural heritage. The Mesoamerican Barrier Reef, the second-longest coral reef in the world, runs along its entire Caribbean coastline. Belize also contains a remarkable concentration of ancient Maya sites scattered throughout its jungles, including the great city of Caracol, and gained independence from Britain (as British Honduras) in 1981.":
      "Belize to jedyny kraj Ameryki Środkowej z angielskim jako językiem urzędowym, o niezwykłym dziedzictwie przyrodniczym i kulturowym. Wzdłuż całego karaibskiego wybrzeża ciągnie się Mezoamerykańska Rafa Barierowa, druga co do długości rafa koralowa świata. W dżunglach Belize rozsiane jest wyjątkowo wiele starożytnych stanowisk Majów, w tym wielkie miasto Caracol; kraj uzyskał niepodległość od Wielkiej Brytanii (jako Honduras Brytyjski) w 1981 roku.",
    // BO
    "Bolivia is a landlocked South American country with one of the world's highest and most isolated seats of government — La Paz, the administrative capital, sits at over 3,600 meters above sea level. The country has the world's largest salt flat, Salar de Uyuni (10,582 sq km), which becomes the world's largest natural mirror when flooded with a thin film of water. Bolivia also holds the world's largest known lithium resources, a metal critical for electric vehicle batteries.":
      "Boliwia to śródlądowy kraj Ameryki Południowej z jedną z najwyżej położonych i najbardziej odizolowanych siedzib rządu na świecie – La Paz, stolica administracyjna, leży ponad 3600 m n.p.m. Znajduje się tu największe solnisko świata, Salar de Uyuni (10 582 km²), które pokryte cienką warstwą wody staje się największym naturalnym lustrem na świecie. Boliwia ma też największe znane zasoby litu na świecie – metalu kluczowego dla akumulatorów samochodów elektrycznych.",
    // BR
    "Brazil is the largest country in South America and the fifth-largest in the world, home to the Amazon Rainforest — the world's largest tropical rainforest — which contains roughly 10% of all species on Earth. Brazil has one of the world's most diverse populations, shaped by Indigenous, African, Portuguese, and subsequent immigrant heritage from around the world. It is renowned for its Carnival festival, passionate football culture, and the music genres of samba and bossa nova.":
      "Brazylia to największy kraj Ameryki Południowej i piąty co do wielkości na świecie, w którym rośnie Amazonia – największy tropikalny las deszczowy świata, dom dla mniej więcej 10% wszystkich gatunków na Ziemi. Ludność Brazylii jest jedną z najbardziej zróżnicowanych na świecie, ukształtowaną przez rdzenne ludy, Afrykanów, Portugalczyków i późniejszych imigrantów z całego świata. Kraj słynie z karnawału, namiętnej miłości do piłki nożnej oraz muzyki samby i bossa novy.",
    // CA
    "Canada is the second-largest country in the world by total area, spanning six time zones from the Atlantic to the Pacific to the Arctic Ocean. It is a bilingual nation with English and French as official languages, reflecting its complex colonial history and the distinct heritage of its Francophone population, particularly in Quebec. Canada is known for its vast and diverse natural landscapes, multicultural cities, and a universal healthcare system.":
      "Kanada to drugi co do powierzchni kraj świata, rozciągający się na sześć stref czasowych, od Oceanu Atlantyckiego przez Spokojny po Ocean Arktyczny. To kraj dwujęzyczny, z angielskim i francuskim jako językami urzędowymi, co odzwierciedla złożoną historię kolonialną i odrębne dziedzictwo ludności francuskojęzycznej, zwłaszcza w Quebecu. Kanada słynie z rozległych i różnorodnych krajobrazów, wielokulturowych miast i powszechnej opieki zdrowotnej.",
    // CL
    "Chile is a long, narrow country stretching approximately 4,300 kilometers along South America's western coast, from the world's driest non-polar desert in the north to Patagonian glaciers and Cape Horn in the south. The Atacama Desert in northern Chile is so dry that in some areas no rainfall has ever been recorded. Easter Island (Rapa Nui), famous for its mysterious moai statues carved by the Rapa Nui people, is a Chilean Pacific territory.":
      "Chile to długi, wąski kraj ciągnący się przez około 4300 km wzdłuż zachodniego wybrzeża Ameryki Południowej, od najsuchszej niepolarnej pustyni świata na północy po lodowce Patagonii i przylądek Horn na południu. Pustynia Atakama na północy Chile jest tak sucha, że w niektórych miejscach nigdy nie zanotowano opadów deszczu. Wyspa Wielkanocna (Rapa Nui), słynna z tajemniczych posągów moai wyrzeźbionych przez lud Rapanui, to chilijskie terytorium na Pacyfiku.",
    // CO
    "Colombia is the only South American country with coastlines on both the Caribbean Sea and the Pacific Ocean, situated in the continent's northwestern corner. It is the world's top producer of emeralds and also produces significant coal, oil, and the world-famous Colombian coffee. Colombia has more bird species (over 1,900) than any other country on Earth, making it a premier destination for birdwatchers.":
      "Kolumbia to jedyny kraj Ameryki Południowej z wybrzeżami zarówno Morza Karaibskiego, jak i Oceanu Spokojnego, położony w północno-zachodnim narożniku kontynentu. Jest największym na świecie producentem szmaragdów, wydobywa też dużo węgla i ropy, a uprawia słynną na całym świecie kolumbijską kawę. Kolumbia ma więcej gatunków ptaków (ponad 1900) niż jakikolwiek inny kraj na Ziemi, co czyni ją wymarzonym celem dla miłośników ptaków.",
    // CR
    "Costa Rica is a Central American country celebrated for its pioneering environmental policies and extraordinary biodiversity, protecting more than 25% of its territory in national parks, wildlife refuges, and biological reserves. It abolished its military in 1948 and has since channeled resources into education and healthcare. Costa Rica generates the vast majority of its electricity from renewable sources, primarily hydropower, wind, and geothermal energy from its chain of active volcanoes.":
      "Kostaryka to kraj w Ameryce Środkowej, słynący z pionierskiej polityki ekologicznej i niezwykłego bogactwa przyrody: ponad 25% jej terytorium chronią parki narodowe, ostoje dzikich zwierząt i rezerwaty biologiczne. W 1948 roku zlikwidowała armię i od tamtej pory przeznacza środki na edukację i opiekę zdrowotną. Zdecydowaną większość energii elektrycznej Kostaryka wytwarza ze źródeł odnawialnych, głównie z elektrowni wodnych, wiatru i energii geotermalnej z łańcucha czynnych wulkanów.",
    // CU
    "Cuba is the largest island in the Caribbean Sea, known internationally for its preserved classic American cars from the 1950s, hand-rolled cigars, rum, and vibrant music and dance traditions including salsa, son cubano, and mambo. The country has been governed by a communist government since the Cuban Revolution of 1959. Despite economic challenges, Cuba has an unusually high number of doctors per capita and has developed a significant pharmaceutical and medical biotechnology sector.":
      "Kuba to największa wyspa na Morzu Karaibskim, znana na świecie z zachowanych klasycznych amerykańskich samochodów z lat 50., ręcznie zwijanych cygar, rumu i żywiołowych tradycji muzycznych i tanecznych, w tym salsy, son cubano i mambo. Od rewolucji kubańskiej w 1959 roku krajem rządzą komuniści. Mimo problemów gospodarczych Kuba ma wyjątkowo wielu lekarzy na mieszkańca i rozwinęła liczący się przemysł farmaceutyczny i biotechnologię medyczną.",
    // DM
    "Dominica is known as the 'Nature Isle of the Caribbean' for its lush, volcanic landscape, hot springs, and some of the last well-preserved primary rainforest in the Eastern Caribbean. Not to be confused with the Dominican Republic, Dominica is home to the Kalinago people — descendants of the island's pre-Columbian inhabitants — who maintain their own territory on the island's eastern coast. The island has a growing eco-tourism industry.":
      "Dominika nazywana jest „Wyspą Natury Karaibów” ze względu na bujny wulkaniczny krajobraz, gorące źródła i jedne z ostatnich dobrze zachowanych lasów pierwotnych na wschodnich Karaibach. Nie należy jej mylić z Dominikaną: na Dominice żyje lud Kalinago – potomkowie mieszkańców wyspy sprzed czasów Kolumba – który ma własne terytorium na wschodnim wybrzeżu. Na wyspie rozwija się ekoturystyka.",
    // DO
    "The Dominican Republic shares the island of Hispaniola with Haiti and its capital, Santo Domingo, founded by Bartholomew Columbus in 1496, is the oldest continuously inhabited European settlement in the Americas. It is the most visited country in the Caribbean, with large resort areas along its northern and eastern coasts. Santo Domingo is home to the Cathedral of Santa María la Menor (1512), the oldest cathedral in the Americas.":
      "Dominikana dzieli wyspę Hispaniolę z Haiti, a jej stolica, Santo Domingo, założona w 1496 roku przez Bartłomieja Kolumba, to najstarsza nieprzerwanie zamieszkana osada europejska w Ameryce. To najczęściej odwiedzany kraj Karaibów, z dużymi kurortami wzdłuż północnego i wschodniego wybrzeża. W Santo Domingo stoi katedra Santa María la Menor (1512), najstarsza katedra w Ameryce.",
    // EC
    "Ecuador is a small country on South America's northwestern coast named after the equator that runs through its territory. It is considered one of the world's most biodiverse countries by land area, and the Galápagos Islands — an Ecuadorian archipelago 1,000 kilometers offshore — are where Charles Darwin developed key insights that led to his theory of natural selection. Ecuador was the first country to enshrine the legal rights of nature in its national constitution, in 2008.":
      "Ekwador to niewielki kraj na północno-zachodnim wybrzeżu Ameryki Południowej, nazwany od równika, który przecina jego terytorium. W przeliczeniu na powierzchnię lądu uchodzi za jeden z krajów o największej różnorodności biologicznej na świecie, a na Galapagos – ekwadorskim archipelagu leżącym 1000 km od wybrzeża – Karol Darwin poczynił kluczowe obserwacje, które doprowadziły go do teorii doboru naturalnego. W 2008 roku Ekwador jako pierwszy kraj zapisał w konstytucji prawa przyrody.",
    // SV
    "El Salvador is the smallest and most densely populated country in Central America and the only one without a Caribbean coastline. It is known for its surf culture along the Pacific coast, the ancient Maya village of Joya de Cerén (preserved by volcanic ash and called the 'Pompeii of the Americas'), and its chain of active volcanoes. El Salvador became the first country in the world to adopt Bitcoin as legal tender in 2021, though it dropped that status in 2025.":
      "Salwador to najmniejszy i najgęściej zaludniony kraj Ameryki Środkowej i jedyny bez wybrzeża Morza Karaibskiego. Słynie z surfingu na wybrzeżu Pacyfiku, starożytnej wioski Majów Joya de Cerén (zachowanej pod popiołem wulkanicznym i nazywanej „Pompejami Ameryki”) oraz łańcucha czynnych wulkanów. W 2021 roku Salwador jako pierwszy kraj świata uznał bitcoina za prawny środek płatniczy, choć w 2025 roku z tego zrezygnował.",
    // GD
    "Grenada, the 'Spice Isle,' is famous for its nutmeg and mace, along with cinnamon, cloves, and ginger. This small Caribbean island gained independence from Britain in 1974. St George's, the capital, with its horseshoe-shaped harbor ringed by colorful colonial buildings and overlooked by a French fort, is widely considered one of the most beautiful harbor towns in the Caribbean.":
      "Grenada, „Wyspa Przypraw”, słynie z gałki muszkatołowej i kwiatu muszkatołowego, a także z cynamonu, goździków i imbiru. Ta niewielka karaibska wyspa uzyskała niepodległość od Wielkiej Brytanii w 1974 roku. Stolica, St. George’s, z portem w kształcie podkowy otoczonym kolorowymi kolonialnymi budynkami, nad którym góruje francuski fort, uchodzi za jedno z najpiękniejszych portowych miasteczek Karaibów.",
    // GT
    "Guatemala is the most populous country in Central America and was the heartland of the ancient Maya civilization, which built cities with sophisticated astronomical observatories and developed one of the few fully developed writing systems in the pre-Columbian Americas. The Maya Long Count calendar, whose great cycle ended in December 2012, attracted global attention that year. The colonial capital Antigua Guatemala is a UNESCO World Heritage Site.":
      "Gwatemala to najludniejszy kraj Ameryki Środkowej i dawne serce cywilizacji Majów, którzy budowali miasta z zaawansowanymi obserwatoriami astronomicznymi i stworzyli jeden z nielicznych w pełni rozwiniętych systemów pisma w prekolumbijskiej Ameryce. Kalendarz długiej rachuby Majów, którego wielki cykl zakończył się w grudniu 2012 roku, przyciągnął wtedy uwagę całego świata. Dawna kolonialna stolica, Antigua Guatemala, jest wpisana na listę światowego dziedzictwa UNESCO.",
    // GY
    "Guyana is the only English-speaking country in South America, sharing borders with Venezuela, Brazil, and Suriname, and was formerly British Guiana before independence in 1966. More than 80% of its territory is covered by tropical rainforest, among the most intact in South America. The discovery of major offshore oil reserves in 2015 has made Guyana one of the world's fastest-growing economies.":
      "Gujana to jedyny anglojęzyczny kraj Ameryki Południowej, graniczący z Wenezuelą, Brazylią i Surinamem; do uzyskania niepodległości w 1966 roku nosiła nazwę Gujana Brytyjska. Ponad 80% jej terytorium pokrywa tropikalny las deszczowy, jeden z najmniej naruszonych w Ameryce Południowej. Dzięki odkryciu dużych podmorskich złóż ropy w 2015 roku Gujana stała się jedną z najszybciej rozwijających się gospodarek świata.",
    // HT
    "Haiti occupies the western third of Hispaniola in the Caribbean and in 1804 became the first Black republic in the world and the first nation established through a successful slave revolt — the Haitian Revolution inspired abolitionists worldwide. Haiti has a rich culture deeply connected to West African traditions, with Haitian Creole spoken nationwide and Vodou practiced alongside Roman Catholicism. Despite significant challenges, it has a vibrant artistic tradition including internationally recognized painting and sculpture.":
      "Haiti zajmuje zachodnią jedną trzecią Hispanioli na Karaibach; w 1804 roku stało się pierwszą czarną republiką na świecie i pierwszym państwem powstałym w wyniku zwycięskiego buntu niewolników – rewolucja haitańska zainspirowała abolicjonistów na całym świecie. Haiti ma bogatą kulturę głęboko związaną z tradycjami Afryki Zachodniej: w całym kraju mówi się po kreolsku, a wudu praktykuje się obok katolicyzmu. Mimo poważnych problemów kraj ma żywą tradycję artystyczną, w tym cenione na świecie malarstwo i rzeźbę.",
    // HN
    "Honduras is a Central American country with coastlines on the Caribbean Sea and the Pacific, home to Copán — one of the most important archaeological sites of the ancient Maya, known for its elaborately carved stelae and hieroglyphic stairway. The Bay Islands off the Caribbean coast are renowned for scuba diving due to their position on the Mesoamerican Barrier Reef. Honduras is one of Central America's most biodiverse countries.":
      "Honduras to kraj w Ameryce Środkowej z wybrzeżami Morza Karaibskiego i Pacyfiku, w którym leży Copán – jedno z najważniejszych stanowisk archeologicznych starożytnych Majów, słynące z misternie rzeźbionych stel i schodów hieroglificznych. Wyspy Bahía u wybrzeża karaibskiego są cenione przez nurków, bo leżą na Mezoamerykańskiej Rafie Barierowej. Honduras to jeden z krajów Ameryki Środkowej o największej różnorodności przyrody.",
    // JM
    "Jamaica is a small Caribbean island that has had a cultural influence on the world far exceeding its size. It is the birthplace of reggae music, popularized globally by Bob Marley, and of Rastafarianism. Jamaica has produced some of history's greatest sprinters, including Usain Bolt who set world records at the 2009 World Championships, and gained independence from Britain in 1962. The island is known for its Blue Mountains, vibrant markets, and jerk cuisine.":
      "Jamajka to niewielka karaibska wyspa, której wpływ kulturowy na świat daleko przewyższa jej rozmiary. To ojczyzna reggae, rozsławionego na świecie przez Boba Marleya, i rastafarianizmu. Z Jamajki pochodzą jedni z najwybitniejszych sprinterów w historii, w tym Usain Bolt, który ustanowił rekordy świata na mistrzostwach świata w 2009 roku; kraj uzyskał niepodległość od Wielkiej Brytanii w 1962 roku. Wyspa słynie z Gór Błękitnych, gwarnych targów i kuchni jerk.",
    // MX
    "Mexico is one of the world's largest countries by area, located in southern North America, and Mexico City — built on the ancient Aztec capital Tenochtitlan — is one of the Western Hemisphere's largest and most historic cities. Mexico was the center of major pre-Columbian civilizations including the Aztec Empire and the Maya, and today is the world's largest silver producer. Its culinary tradition has been recognized by UNESCO as Intangible Cultural Heritage of Humanity.":
      "Meksyk to jeden z największych pod względem powierzchni krajów świata, położony w południowej części Ameryki Północnej, a miasto Meksyk – zbudowane na miejscu azteckiej stolicy Tenochtitlán – to jedno z największych i najbardziej historycznych miast półkuli zachodniej. Meksyk był ośrodkiem wielkich cywilizacji prekolumbijskich, w tym imperium Azteków i Majów, a dziś jest największym producentem srebra na świecie. Jego kuchnię UNESCO wpisało na listę niematerialnego dziedzictwa kulturowego ludzkości.",
    // NI
    "Nicaragua is the largest country in Central America by area, known as the 'Land of Lakes and Volcanoes' for its dramatic landscape. Lake Nicaragua is famous for its bull sharks, which swim up the San Juan River from the Caribbean Sea, leaping its rapids like salmon. Nicaragua gained independence from Spain in 1821 and was the site of significant revolutionary conflict in the late 1970s and 1980s.":
      "Nikaragua to największy pod względem powierzchni kraj Ameryki Środkowej, nazywany „Krainą Jezior i Wulkanów” ze względu na dramatyczny krajobraz. Jezioro Nikaragua słynie z rekinów byczych, które płyną z Morza Karaibskiego w górę rzeki San Juan, przeskakując jej progi jak łososie. Nikaragua uzyskała niepodległość od Hiszpanii w 1821 roku, a pod koniec lat 70. i w latach 80. XX wieku była areną ważnych konfliktów rewolucyjnych.",
    // PA
    "Panama is located at the narrow isthmus connecting North and South America and is home to the Panama Canal, one of the world's most important engineering achievements, connecting the Pacific and Atlantic Oceans and handling around 5% of global trade. The canal was completed in 1914 and transferred to Panamanian sovereignty in 1999. Panama has extraordinary biodiversity, with more bird species than the continental United States and Canada combined.":
      "Panama leży na wąskim przesmyku łączącym Amerykę Północną i Południową; znajduje się tu Kanał Panamski, jedno z najważniejszych osiągnięć inżynierii na świecie, który łączy Ocean Spokojny z Atlantyckim i obsługuje około 5% światowego handlu. Kanał ukończono w 1914 roku, a w 1999 roku przeszedł pod zwierzchnictwo Panamy. Panama ma niezwykłe bogactwo przyrody: żyje tu więcej gatunków ptaków niż w kontynentalnej części Stanów Zjednoczonych i Kanadzie razem wziętych.",
    // PY
    "Paraguay is a landlocked South American country bordered by Argentina, Brazil, and Bolivia, and is one of only two landlocked countries on the continent. Despite its landlocked status, it is a major electricity exporter from the Itaipú Dam, one of the world's largest hydroelectric power plants. Paraguay is notable for being the only country in the Americas where most of the population speaks an indigenous language, Guaraní, which is official alongside Spanish.":
      "Paragwaj to śródlądowy kraj Ameryki Południowej, graniczący z Argentyną, Brazylią i Boliwią, jeden z zaledwie dwóch krajów kontynentu bez dostępu do morza. Mimo to jest dużym eksporterem energii elektrycznej z zapory Itaipú, jednej z największych elektrowni wodnych świata. Paragwaj wyróżnia się tym, że jako jedyny kraj Ameryki ma większość ludności mówiącą językiem rdzennym – guarani, który jest językiem urzędowym obok hiszpańskiego.",
    // PE
    "Peru is located in western South America and was the center of the Inca Empire, the largest empire in pre-Columbian America, which at its peak stretched from present-day Colombia to Chile. Machu Picchu, the 15th-century Inca citadel perched at 2,430 meters in the Andes, is one of the world's most visited and photographed archaeological sites. Peru has extraordinary ecological diversity spanning the Andes mountains, the Amazon jungle (covering over 60% of the country), and a coastal desert.":
      "Peru leży w zachodniej części Ameryki Południowej i było ośrodkiem imperium Inków, największego imperium prekolumbijskiej Ameryki, które u szczytu potęgi rozciągało się od dzisiejszej Kolumbii po Chile. Machu Picchu, XV-wieczna cytadela Inków położona na wysokości 2430 m w Andach, to jedno z najczęściej odwiedzanych i fotografowanych stanowisk archeologicznych świata. Peru ma niezwykle zróżnicowaną przyrodę: Andy, dżunglę amazońską (zajmującą ponad 60% kraju) i pustynię na wybrzeżu.",
    // KN
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere by both area and population, a twin-island Caribbean nation in the Lesser Antilles. Saint Kitts was Britain's first Caribbean colony, established in 1623, and served as the base for subsequent colonization of other islands. The country gained independence in 1983 and Brimstone Hill Fortress — a UNESCO World Heritage Site — stands as an impressive reminder of the colonial era.":
      "Saint Kitts i Nevis to najmniejsze suwerenne państwo półkuli zachodniej, zarówno pod względem powierzchni, jak i liczby ludności – karaibski kraj na dwóch wyspach w archipelagu Małych Antyli. Saint Kitts było pierwszą brytyjską kolonią na Karaibach, założoną w 1623 roku, i stanowiło bazę do kolonizacji kolejnych wysp. Kraj uzyskał niepodległość w 1983 roku, a twierdza Brimstone Hill – wpisana na listę światowego dziedzictwa UNESCO – to imponująca pamiątka epoki kolonialnej.",
    // LC
    "Saint Lucia is a Caribbean island nation sometimes called 'Helen of the West Indies' because it was fought over so intensely that it changed hands between Britain and France fourteen times. The Pitons — two dramatic volcanic spires rising from the sea on the island's southwestern coast — are a UNESCO World Heritage Site. Saint Lucia is known for its rum production, jazz festival, and one of the highest densities of Nobel Prize winners per capita of any country in the world.":
      "Saint Lucia to karaibskie państwo wyspiarskie nazywane czasem „Heleną Indii Zachodnich”, bo toczono o nie tak zacięte walki, że czternaście razy przechodziło z rąk brytyjskich do francuskich i z powrotem. Pitony – dwa strzeliste wulkaniczne szczyty wyrastające z morza na południowo-zachodnim wybrzeżu wyspy – są wpisane na listę światowego dziedzictwa UNESCO. Saint Lucia słynie z produkcji rumu, festiwalu jazzowego i jednej z największych na świecie liczb laureatów Nagrody Nobla w przeliczeniu na mieszkańca.",
    // VC
    "Saint Vincent and the Grenadines is a Caribbean island nation consisting of the main island of Saint Vincent and 32 smaller Grenadine islands and cays. The Grenadines — including Bequia and the Tobago Cays — are among the Caribbean's most sought-after sailing destinations. Saint Vincent is home to La Soufrière, an active volcano that erupted dramatically in 2021, and is one of the Caribbean's leading producers of arrowroot.":
      "Saint Vincent i Grenadyny to karaibskie państwo wyspiarskie złożone z głównej wyspy Saint Vincent i 32 mniejszych wysp i wysepek Grenadyn. Grenadyny – w tym Bequia i Tobago Cays – należą do najbardziej pożądanych celów żeglarskich na Karaibach. Na Saint Vincent wznosi się La Soufrière, czynny wulkan, który gwałtownie wybuchł w 2021 roku; wyspa jest też jednym z czołowych producentów maranty (arrowroot) na Karaibach.",
    // SR
    "Suriname is the smallest sovereign country in South America by area and the only South American country where Dutch is the official language, a legacy of its colonial history as Dutch Guiana. More than 90% of its territory is covered by tropical rainforest, one of the most intact such ecosystems in the world. Paramaribo, the capital, has a historic inner city of Dutch colonial wooden architecture that is a UNESCO World Heritage Site.":
      "Surinam to najmniejsze pod względem powierzchni suwerenne państwo Ameryki Południowej i jedyny kraj kontynentu, w którym językiem urzędowym jest niderlandzki – to spuścizna czasów kolonialnych, gdy nosił nazwę Gujana Holenderska. Ponad 90% jego terytorium pokrywa tropikalny las deszczowy, jeden z najmniej naruszonych takich ekosystemów na świecie. Historyczne centrum stolicy, Paramaribo, z holenderską kolonialną architekturą drewnianą, jest wpisane na listę światowego dziedzictwa UNESCO.",
    // TT
    "Trinidad and Tobago is a twin-island Caribbean nation just off the northeastern coast of Venezuela and is the birthplace of two distinctive cultural contributions. Trinidad is the origin of the steelpan, the national instrument developed in the 1930s and 1940s from oil drums. It is also the birthplace of Caribbean Carnival as it developed, with Trinidad's annual Carnival renowned worldwide for its elaborate masquerade bands and calypso and soca music.":
      "Trynidad i Tobago to karaibskie państwo na dwóch wyspach tuż u północno-wschodnich wybrzeży Wenezueli, z którego pochodzą dwa niezwykłe wkłady w kulturę. Na Trynidadzie powstał steelpan, instrument narodowy, zbudowany w latach 30. i 40. XX wieku z beczek po ropie. To także kolebka karnawału karaibskiego w jego dzisiejszej postaci: doroczny karnawał na Trynidadzie słynie na całym świecie z wymyślnych grup przebierańców oraz muzyki calypso i soca.",
    // US
    "The United States of America is the world's third- or fourth-largest country by area, depending on how it is measured, and the third-most-populous, a federal republic of 50 states that declared independence from Britain in 1776. It has been the world's largest economy for over a century and has dominated global political, military, and cultural influence in the modern era. The United States has made profound contributions to global science, technology, literature, music, and film, and hosts the world's most prestigious universities and research institutions.":
      "Stany Zjednoczone Ameryki to trzeci lub czwarty co do powierzchni kraj świata, zależnie od sposobu liczenia, i trzeci pod względem liczby ludności – republika federalna złożona z 50 stanów, która w 1776 roku ogłosiła niepodległość od Wielkiej Brytanii. Od ponad stu lat mają największą gospodarkę świata, a w czasach współczesnych dominują pod względem wpływów politycznych, militarnych i kulturowych. Stany Zjednoczone wniosły ogromny wkład w światową naukę, technologię, literaturę, muzykę i film, a działają tu najbardziej prestiżowe uniwersytety i instytucje badawcze świata.",
    // UY
    "Uruguay is the second-smallest country in South America and is regularly ranked among Latin America's most democratic, transparent, and socially progressive nations. It legalized same-sex marriage in 2013, three years after Argentina, and was the first country in the world to fully legalize recreational cannabis (2013). Uruguay has a strong tradition of public education dating to the 19th century and a high level of human development relative to its regional neighbors.":
      "Urugwaj to drugi najmniejszy kraj Ameryki Południowej, regularnie zaliczany do najbardziej demokratycznych, przejrzystych i postępowych społecznie krajów Ameryki Łacińskiej. W 2013 roku zalegalizował małżeństwa osób tej samej płci, trzy lata po Argentynie, i jako pierwszy kraj świata w pełni zalegalizował rekreacyjną marihuanę (2013). Urugwaj ma silną tradycję edukacji publicznej sięgającą XIX wieku i wysoki poziom rozwoju społecznego w porównaniu z sąsiadami w regionie.",
    // VE
    "Venezuela is located on the northern coast of South America and has the world's largest proven oil reserves, though managing this wealth has been a central challenge throughout its modern history. The country is home to Angel Falls (Salto Ángel), the world's highest uninterrupted waterfall at 979 meters, located in the Canaima National Park in the tepui highlands. Venezuela has an extraordinary ecological range encompassing the Andes, the Orinoco River delta, Caribbean beaches, and the unique table-top tepui mountains.":
      "Wenezuela leży na północnym wybrzeżu Ameryki Południowej i ma największe potwierdzone złoża ropy na świecie, choć zarządzanie tym bogactwem było głównym wyzwaniem przez całą jej najnowszą historię. Znajduje się tu Salto Ángel (Wodospad Anioła), najwyższy wodospad świata o nieprzerwanym spadku, mierzący 979 m, położony w Parku Narodowym Canaima na wyżynie tepui. Wenezuela ma niezwykle zróżnicowaną przyrodę: Andy, deltę Orinoko, karaibskie plaże i wyjątkowe góry stołowe tepui.",
    // AU
    "Australia is the world's sixth-largest country by area and the only nation that covers a whole continental mainland, a vast land with ecological diversity from tropical rainforests to scorching deserts to temperate forests. It is home to unique wildlife such as kangaroos, koalas and wombats, and to the platypus and echidnas, the world's only egg-laying mammals. The Great Barrier Reef, stretching 2,300 kilometers along the Queensland coast, is the world's largest coral reef system.":
      "Australia to szósty co do powierzchni kraj świata i jedyne państwo zajmujące cały kontynent, rozległa kraina o ogromnej różnorodności przyrody, od tropikalnych lasów deszczowych przez rozpalone pustynie po lasy strefy umiarkowanej. Żyją tu wyjątkowe zwierzęta, takie jak kangury, koale i wombaty, a także dziobaki i kolczatki – jedyne na świecie ssaki składające jaja. Wielka Rafa Koralowa, ciągnąca się przez 2300 km wzdłuż wybrzeża Queenslandu, to największy system raf koralowych na świecie.",
    // FJ
    "Fiji is a South Pacific archipelago of more than 330 islands, of which about 110 are permanently inhabited, located northeast of New Zealand. The country is known for its crystal-clear lagoons, vibrant coral reefs, and a culture of warm hospitality centered around the greeting 'bula' (life, health, and happiness). Fiji has a diverse population of indigenous Fijians and Indo-Fijians descended from laborers brought by British colonial authorities, and has been independent since 1970.":
      "Fidżi to archipelag ponad 330 wysp na południowym Pacyfiku, z których około 110 jest stale zamieszkanych, położony na północny wschód od Nowej Zelandii. Kraj słynie z krystalicznie czystych lagun, tętniących życiem raf koralowych i serdecznej gościnności, której symbolem jest powitanie „bula” (życie, zdrowie i szczęście). Ludność Fidżi tworzą rdzenni Fidżyjczycy i Indofidżyjczycy, potomkowie robotników sprowadzonych przez brytyjskie władze kolonialne; kraj jest niepodległy od 1970 roku.",
    // KI
    "Kiribati (pronounced 'Kiribas') is a Pacific island nation spanning three island groups across the central Pacific and is the world's only country to straddle all four hemispheres — north, south, east, and west. Its 32 atolls and one raised coral island are spread across an ocean area larger than India. Kiribati faces an existential threat from rising sea levels, with most of its land just one to two meters above sea level.":
      "Kiribati (wymawiane „Kiribas”) to państwo wyspiarskie na Pacyfiku, obejmujące trzy grupy wysp na środkowym Pacyfiku, i jedyny kraj świata leżący na wszystkich czterech półkulach – północnej, południowej, wschodniej i zachodniej. Jego 32 atole i jedna wyniesiona wyspa koralowa rozrzucone są na obszarze oceanu większym od Indii. Kiribati grozi zagłada z powodu podnoszenia się poziomu morza: większość lądu leży zaledwie metr lub dwa nad poziomem morza.",
    // MH
    "The Marshall Islands is an archipelago of 1,156 islands and islets in the central Pacific and was the site of multiple US nuclear weapons tests from 1946 to 1958, including the Castle Bravo test in 1954 — the largest US nuclear test ever conducted, more than 1,000 times the power of the Hiroshima bomb. The nation gained independence from US administration in 1986. Like Kiribati, the Marshall Islands faces a severe existential threat from rising sea levels.":
      "Wyspy Marshalla to archipelag 1156 wysp i wysepek na środkowym Pacyfiku, gdzie w latach 1946–1958 USA przeprowadziły wiele prób z bronią jądrową, w tym w 1954 roku test Castle Bravo – najsilniejszy wybuch jądrowy w historii USA, ponad 1000 razy silniejszy od bomby zrzuconej na Hiroszimę. Kraj uzyskał niepodległość spod administracji USA w 1986 roku. Podobnie jak Kiribati, Wyspom Marshalla grozi zagłada z powodu podnoszenia się poziomu morza.",
    // FM
    "The Federated States of Micronesia is an island group of 607 islands in the western Pacific, organized into four states: Yap, Chuuk, Pohnpei, and Kosrae. The islands were administered by the United States under a UN Trusteeship until independence in 1986. Micronesia is celebrated for its extraordinary marine biodiversity, particularly the Japanese WWII wrecks in Chuuk Lagoon, which attract scuba divers from around the world.":
      "Sfederowane Stany Mikronezji to grupa 607 wysp na zachodnim Pacyfiku, podzielona na cztery stany: Yap, Chuuk, Pohnpei i Kosrae. Wyspami zarządzały Stany Zjednoczone w ramach powiernictwa ONZ aż do uzyskania niepodległości w 1986 roku. Mikronezja słynie z niezwykłego bogactwa życia morskiego, a zwłaszcza z japońskich wraków z czasów II wojny światowej w lagunie Chuuk, które przyciągają nurków z całego świata.",
    // NR
    "Nauru is the world's smallest island nation, a single oval-shaped island of just 21 square kilometers in the central Pacific, roughly halfway between Hawaii and Australia. In the 1970s, Nauru briefly had one of the world's highest per-capita incomes from phosphate mining, before deposits were exhausted and the island's interior left as a barren, strip-mined landscape. Today Nauru faces significant economic and environmental challenges and has one of the world's highest rates of obesity.":
      "Nauru to najmniejsze państwo wyspiarskie świata: jedna owalna wyspa o powierzchni zaledwie 21 km² na środkowym Pacyfiku, mniej więcej w połowie drogi między Hawajami a Australią. W latach 70. Nauru przez krótki czas miało jeden z najwyższych dochodów na mieszkańca na świecie dzięki wydobyciu fosforytów, aż złoża się wyczerpały, a wnętrze wyspy zostało jałowym, rozkopanym krajobrazem kopalni odkrywkowych. Dziś Nauru zmaga się z poważnymi problemami gospodarczymi i ekologicznymi i ma jeden z najwyższych wskaźników otyłości na świecie.",
    // NZ
    "New Zealand is an island country in the southwestern Pacific known for its dramatic and diverse landscapes of fjords, mountains, volcanoes, beaches, and geothermal areas — landscapes that served as the filming location for the Lord of the Rings trilogy. In 1893 New Zealand became the first self-governing country in the world where all women could vote in parliamentary elections. The indigenous Māori culture, with its haka, whakairo (carving), and te reo Māori language, has a deep and growing influence on national identity.":
      "Nowa Zelandia to państwo wyspiarskie na południowo-zachodnim Pacyfiku, słynące z dramatycznych i różnorodnych krajobrazów – fiordów, gór, wulkanów, plaż i obszarów geotermalnych – w których kręcono trylogię „Władca Pierścieni”. W 1893 roku Nowa Zelandia jako pierwszy samorządny kraj na świecie przyznała wszystkim kobietom prawo głosu w wyborach parlamentarnych. Rdzenna kultura Maorysów, z haką, whakairo (rzeźbą) i językiem te reo Māori, ma głęboki i rosnący wpływ na tożsamość narodową.",
    // PW
    "Palau is an archipelago of about 340 islands in the western Pacific, home to some of the world's most pristine marine ecosystems. Jellyfish Lake, where millions of golden jellyfish, with no predators to fend off, evolved stings too mild for people to notice, is one of Palau's most famous attractions. Palau gained independence from US administration in 1994 and has established some of the Pacific's strictest marine protection zones.":
      "Palau to archipelag około 340 wysp na zachodnim Pacyfiku, z jednymi z najbardziej dziewiczych ekosystemów morskich na świecie. Jezioro Meduz, w którym miliony złotych meduz, niemających drapieżników, przed którymi musiałyby się bronić, wykształciły parzydełka tak słabe, że ludzie ich nie czują, to jedna z największych atrakcji Palau. Kraj uzyskał niepodległość spod administracji USA w 1994 roku i utworzył jedne z najściślej chronionych stref morskich na Pacyfiku.",
    // PG
    "Papua New Guinea occupies the eastern half of the island of New Guinea and is one of the world's most linguistically diverse countries, with over 800 languages spoken by a population of about 10 million — more languages than any other country on Earth. The country has extraordinary biodiversity with large areas of intact tropical rainforest and species found nowhere else. Papua New Guinea achieved independence from Australian administration in 1975.":
      "Papua-Nowa Gwinea zajmuje wschodnią połowę wyspy Nowa Gwinea i jest jednym z najbardziej zróżnicowanych językowo krajów świata: około 10 milionów mieszkańców mówi tu ponad 800 językami – więcej niż w jakimkolwiek innym kraju na Ziemi. Kraj ma niezwykłe bogactwo przyrody, z rozległymi obszarami nienaruszonych lasów deszczowych i gatunkami niewystępującymi nigdzie indziej. Papua-Nowa Gwinea uzyskała niepodległość spod administracji australijskiej w 1975 roku.",
    // WS
    "Samoa is a Polynesian island nation in the South Pacific consisting of two main islands and several smaller ones. It was the first Pacific Island country to gain independence, in 1962. Samoan culture is deeply centered on fa'a Samoa (the Samoan way), which emphasizes community, family, and respect for elders. In 2011, Samoa shifted its position relative to the International Date Line to better align its trading week with Australia and New Zealand.":
      "Samoa to polinezyjskie państwo wyspiarskie na południowym Pacyfiku, złożone z dwóch głównych wysp i kilku mniejszych. Jako pierwszy kraj wysp Pacyfiku uzyskało niepodległość, w 1962 roku. Kultura Samoa skupia się wokół fa’a Samoa („samoańskiej drogi”), która podkreśla znaczenie wspólnoty, rodziny i szacunku dla starszych. W 2011 roku Samoa zmieniło swoje położenie względem międzynarodowej linii zmiany daty, by lepiej dopasować swój tydzień handlowy do Australii i Nowej Zelandii.",
    // SB
    "The Solomon Islands is an archipelago of nearly 1,000 islands in the southwestern Pacific and was the site of some of the Pacific War's most strategically significant battles during World War II, particularly the Guadalcanal campaign of 1942-43. The islands have extraordinary marine biodiversity with some of the healthiest coral reefs in the Pacific. The Solomon Islands gained independence from Britain in 1978.":
      "Wyspy Salomona to archipelag niemal 1000 wysp na południowo-zachodnim Pacyfiku, gdzie podczas II wojny światowej toczyły się jedne z najważniejszych strategicznie bitew wojny na Pacyfiku, zwłaszcza kampania o Guadalcanal z lat 1942–1943. Wyspy mają niezwykłe bogactwo życia morskiego i jedne z najzdrowszych raf koralowych na Pacyfiku. Wyspy Salomona uzyskały niepodległość od Wielkiej Brytanii w 1978 roku.",
    // TO
    "Tonga is an archipelago kingdom of 171 islands in the South Pacific and the only indigenous monarchy left in the Pacific islands. It is the only Pacific nation never to have been fully colonized by a European power, maintaining sovereignty throughout the 19th century under the Tupou dynasty. Tongan culture has a passionate sporting tradition, particularly in rugby union, with the national team competing regularly in Rugby World Cups despite a population of only about 100,000.":
      "Tonga to królestwo na archipelagu 171 wysp na południowym Pacyfiku i ostatnia rdzenna monarchia na wyspach Pacyfiku. To jedyny kraj Pacyfiku, którego nigdy w pełni nie skolonizowało żadne mocarstwo europejskie: przez cały XIX wiek zachował suwerenność pod rządami dynastii Tupou. Tongijczycy pasjonują się sportem, zwłaszcza rugby union, a reprezentacja regularnie gra w Pucharze Świata w rugby, choć kraj liczy zaledwie około 100 000 mieszkańców.",
    // TV
    "Tuvalu is one of the world's smallest, most remote, and most threatened nations — a Polynesian island group in the central Pacific with a highest point of just 4.6 meters above sea level. The country faces an existential threat from rising sea levels caused by climate change, with much of its land at risk of flooding and saltwater intrusion. Tuvalu licenses its highly sought-after '.tv' internet domain extension for significant revenue, providing crucial income for this tiny nation.":
      "Tuvalu to jeden z najmniejszych, najbardziej odległych i najbardziej zagrożonych krajów świata – polinezyjska grupa wysp na środkowym Pacyfiku, której najwyższy punkt wznosi się zaledwie 4,6 m nad poziomem morza. Podnoszący się wskutek zmiany klimatu poziom morza zagraża samemu istnieniu kraju: dużej części lądu grożą zalania i wdzieranie się słonej wody. Tuvalu udziela licencji na swoją bardzo pożądaną domenę internetową „.tv”, co przynosi znaczne dochody, kluczowe dla tego maleńkiego państwa.",
    // VU
    "Vanuatu is an archipelago of about 80 islands in the southwestern Pacific that gained independence from joint British-French colonial administration in 1980. It is notable for its extraordinary linguistic diversity — over 100 distinct local languages are spoken by a population of only about 300,000, giving it the world's highest concentration of languages per capita. Vanuatu is home to some of the world's most accessible active volcanoes, including Mount Yasur on Tanna island, where visitors can walk to the crater rim.":
      "Vanuatu to archipelag około 80 wysp na południowo-zachodnim Pacyfiku, który w 1980 roku uzyskał niepodległość spod wspólnej brytyjsko-francuskiej administracji kolonialnej. Wyróżnia się niezwykłą różnorodnością językową: zaledwie około 300 000 mieszkańców mówi ponad 100 odrębnymi językami lokalnymi, co daje najwyższą na świecie liczbę języków na mieszkańca. Na Vanuatu znajdują się jedne z najłatwiej dostępnych czynnych wulkanów świata, w tym Yasur na wyspie Tanna, gdzie można dojść aż do krawędzi krateru.",

    // ── World Cup 2026: the teams without a Codex overview (data/worldCup2026.ts WC_BLURB) ──
    // gb-eng
    "England is the largest nation of the United Kingdom and the birthplace of modern football, codifying the game's first laws in 1863. The Three Lions' sole World Cup triumph came on home soil in 1966, and they remain one of the sport's most-watched sides.":
      "Anglia to największy z krajów tworzących Wielką Brytanię i ojczyzna nowoczesnej piłki nożnej: w 1863 roku spisano tu pierwsze przepisy gry. Jedyny triumf w mundialu „Trzy Lwy” odniosły w 1966 roku na własnym terenie i do dziś należą do najchętniej oglądanych drużyn świata.",
    // gb-sct
    "Scotland, the northern nation of the United Kingdom, is famed for its highlands, lochs and tartan heritage. Its football team is one of the oldest in the world, having contested the very first international match in 1872 — and reaches the 2026 finals after a long absence.":
      "Szkocja, północny kraj Wielkiej Brytanii, słynie z gór Highlands, jezior zwanych lochami i tradycji tartanu. Jej reprezentacja piłkarska należy do najstarszych na świecie – w 1872 roku rozegrała pierwszy w historii mecz międzypaństwowy – a po długiej przerwie awansowała do turnieju finałowego mundialu 2026.",
    // CW
    "Curaçao is a Dutch Caribbean island off the coast of Venezuela, known for the pastel waterfront of UNESCO-listed Willemstad, its coral reefs and the namesake blue liqueur. The 2026 World Cup is its first ever — among the smallest nations by population to qualify.":
      "Curaçao to holenderska wyspa na Karaibach u wybrzeży Wenezueli, znana z pastelowego nabrzeża Willemstad, wpisanego na listę UNESCO, raf koralowych i niebieskiego likieru o tej samej nazwie. Mundial 2026 to jej pierwszy w historii – Curaçao należy do najmniejszych pod względem liczby ludności krajów, które wywalczyły awans.",

    // ── Flag News sources: the outlets' names stay as published; only our
    //    own words in a label are translated (its language, "the bill"). ──
    "AP (via WJLA)":
      "AP (za WJLA)",
    "Alwihda Info (French)":
      "Alwihda Info (po francusku)",
    "Banque des Territoires (French)":
      "Banque des Territoires (po francusku)",
    "Constitutional Declaration, Article 6":
      "Deklaracja konstytucyjna, art. 6",
    "El Heraldo (Spanish)":
      "El Heraldo (po hiszpańsku)",
    "El Heraldo: the September 2026 bill (Spanish)":
      "El Heraldo: projekt ustawy z września 2026 (po hiszpańsku)",
    "Estrategia y Negocios (Spanish)":
      "Estrategia y Negocios (po hiszpańsku)",
    "French Senate: the bill (French)":
      "Senat Francji: projekt ustawy (po francusku)",
    "La Prensa (Spanish)":
      "La Prensa (po hiszpańsku)",
    "Le360 Afrique (French)":
      "Le360 Afrique (po francusku)",

    // ── Flag News (data/flagNews.ts): headline, story, captions and alt texts ──
    // Polish headline style: short, present tense, as Polish news sites write
    // them. Alt texts include the ones flagNews.ts builds ("Flag of <place>,
    // <label>") when a story names none.
    // north-korea-2026
    "North Korea makes its flag shorter":
      "Korea Północna skraca swoją flagę",
    "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.":
      "Flaga Korei Północnej ma teraz proporcje 1:1,65 zamiast 1:2 – to pierwsza zmiana jej kształtu od 1948 roku. Nowe proporcje zapisano w art. 166 znowelizowanej konstytucji Korei Północnej, która wyszła na jaw 13 listopada, gdy państwowy portal Naenara opublikował jej tekst. Czerwona gwiazda, białe koło i pasy pozostają, choć NK News zauważył, że białe pasy są nieco szersze.",
    "Before (1:2)":
      "Wcześniej (1:2)",
    "Now (1:1.65)":
      "Teraz (1:1,65)",
    "North Korea's flag before 2026, twice as wide as it is tall":
      "Flaga Korei Północnej sprzed 2026 roku, dwa razy szersza niż wyższa",
    "North Korea's flag from 2026, 1.65 times as wide as it is tall":
      "Flaga Korei Północnej od 2026 roku, 1,65 raza szersza niż wyższa",
    // new-caledonia-2026
    "No flag of its own for New Caledonia yet":
      "Nowa Kaledonia wciąż bez własnej flagi",
    "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.":
      "Zgromadzenie Narodowe Francji odrzuciło 2 kwietnia 2026 roku, stosunkiem głosów 190 do 107, projekt ustawy o „Państwie Nowej Kaledonii”. Plan, wynikający z porozumienia z Bougival z lipca 2025 roku, pozwoliłby Kongresowi Nowej Kaledonii wybrać własne znaki tożsamości, takie jak flaga. Nowa Kaledonia pozostaje terytorium francuskim, a nie państwem: jedyną oficjalną flagą jest francuski trikolor, a w większości miejscowości obok niego powiewa też flaga Kanaków (FLNKS).",
    "Official flag":
      "Oficjalna flaga",
    "Flown beside it":
      "Wywieszana obok",
    "The French tricolor, New Caledonia's official flag":
      "Francuski trikolor, oficjalna flaga Nowej Kaledonii",
    "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia":
      "Flaga Kanaków (FLNKS), wywieszana w Nowej Kaledonii obok flagi Francji",
    // honduras-2026
    "Honduras goes back to navy blue":
      "Honduras wraca do granatu",
    "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.":
      "Nowy Kongres Hondurasu na pierwszym posiedzeniu 25 stycznia 2026 roku przywrócił granatową flagę, kończąc cztery lata turkusu. Rządząca Partia Narodowa zapowiadała tę zmianę. Nie ma jej jeszcze w prawie: dekret z 1949 roku, który opisuje flagę, wciąż mówi o turkusie, a projekt ustawy, która uczyniłaby ciemniejszy błękit oficjalnym, złożono we wrześniu 2026 roku.",
    "Turquoise, 2022–2026":
      "Turkus, 2022–2026",
    "Navy, from 2026":
      "Granat, od 2026",
    "Flag of Honduras, turquoise, 2022–2026":
      "Flaga Hondurasu, turkusowa, 2022–2026",
    "Flag of Honduras, navy, from 2026":
      "Flaga Hondurasu, granatowa, od 2026",
    // syria-2025
    "Syria's three-star flag becomes official":
      "Flaga Syrii z trzema gwiazdami oficjalnie zatwierdzona",
    "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.":
      "Deklaracja konstytucyjna Syrii z 13 marca 2025 roku uczyniła flagą państwową zielono-biało-czarną flagę z trzema czerwonymi gwiazdami. Syryjczycy wywieszali ją od upadku rządu Baszara al-Asada 8 grudnia 2024 roku zamiast czerwono-biało-czarnej flagi z dwiema zielonymi gwiazdami. To flaga, której Syria używała przed 1963 rokiem i po którą sięgnęło powstanie z 2011 roku.",
    "Flag of Syria, before":
      "Flaga Syrii, wcześniej",
    "Flag of Syria, after":
      "Flaga Syrii, teraz",
    // illinois-2025
    "Illinois votes to keep its flag":
      "Illinois głosuje za dotychczasową flagą",
    "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.":
      "Illinois zorganizowało publiczne głosowanie nad 13 projektami flagi stanowej, a obecna flaga wygrała, zdobywając około 43% z niemal 385 000 głosów – ogłosił sekretarz stanu 6 marca 2025 roku. Głosowanie było tylko wskazówką dla stanowej Komisji ds. Flagi: ostatnie słowo w sprawie każdej nowej flagi ma Zgromadzenie Ogólne stanu.",
    "Kept":
      "Zostaje",
    "Flag of Illinois, the state seal on white":
      "Flaga Illinois: pieczęć stanowa na białym tle",
    // sahel-states-2025
    "The Alliance of Sahel States gets a flag":
      "Sojusz Państw Sahelu ma flagę",
    "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.":
      "Mali, Burkina Faso i Niger zaprezentowały flagę swojego Sojuszu Państw Sahelu 22 lutego 2025 roku w Bamako. Jest zielona – to kolor nadziei i bogactw naturalnych regionu – z logo sojuszu pośrodku. Każdy z krajów zachowuje własną flagę państwową.",
    // maine-2024
    "Maine voters keep their state flag":
      "Wyborcy w Maine zostają przy swojej fladze",
    "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.":
      "Wyborcy w stanie Maine odrzucili 5 listopada 2024 roku nową flagę stanową, stosunkiem głosów około 56% do 44%. Projekt przedstawiał zieloną sosnę i niebieską gwiazdę na płowym tle i nawiązywał do flagi, której Maine używało w latach 1901–1909. Zostaje niebieska flaga z herbem stanu.",
    "Turned down":
      "Odrzucona",
    "The proposed Maine flag: a pine tree and a blue star on a buff field":
      "Proponowana flaga Maine: sosna i niebieska gwiazda na płowym tle",
    "Flag of Maine, the state coat of arms on blue":
      "Flaga Maine: herb stanu na niebieskim tle",
    // minnesota-2024
    "Minnesota raises its new flag":
      "Minnesota wciąga nową flagę na maszt",
    "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.":
      "Nowa flaga Minnesoty stała się oficjalna 11 maja 2024 roku, w rocznicę przyjęcia stanu do Unii. Na granatowym zarysie stanu widnieje biała, ośmioramienna Gwiazda Północna, a obok jest jasnoniebieskie pole symbolizujące jeziora i rzeki stanu. Stanowa komisja wybrała projekt w grudniu 2023 roku; zastąpił on pieczęć stanową na niebieskim polu.",
    "Flag of Minnesota, United States, before":
      "Flaga Minnesoty, Stany Zjednoczone, przed zmianą",
    "Flag of Minnesota, United States, after":
      "Flaga Minnesoty, Stany Zjednoczone, po zmianie",
    // utah-2024
    "Utah's beehive flag becomes official":
      "Flaga Utah z ulem oficjalnie zatwierdzona",
    "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.":
      "Nowa flaga Utah stała się oficjalna 9 marca 2024 roku, w Dniu Flagi Stanu Utah, rok po tym, jak gubernator Spencer Cox podpisał ustawę. Ul w sześciokącie ze złotym obramowaniem umieszczono na pasach w kolorach niebieskim, białym i czerwonym, symbolizujących niebo, ośnieżone góry i kaniony z czerwonych skał. Dawna flaga z pieczęcią stanową pozostaje historyczną flagą stanu.",
    "Flag of Utah, United States, before":
      "Flaga Utah, Stany Zjednoczone, przed zmianą",
    "Flag of Utah, United States, after":
      "Flaga Utah, Stany Zjednoczone, po zmianie",
    // kyrgyzstan-2023
    "Kyrgyzstan straightens its sun's rays":
      "Kirgistan prostuje promienie słońca",
    "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.":
      "Prezydent Sadyr Dżaparow podpisał 22 grudnia 2023 roku nową ustawę o fladze Kirgistanu, dwa dni po jej uchwaleniu przez parlament. Faliste promienie żółtego słońca stały się proste. Według posłów dawne promienie sprawiały, że słońce przypominało słonecznik, a to słowo ma po kirgisku drugie, niepochlebne znaczenie.",
    "Flag of Kyrgyzstan, before":
      "Flaga Kirgistanu, przed zmianą",
    "Flag of Kyrgyzstan, after":
      "Flaga Kirgistanu, po zmianie",
    // honduras-2022
    "Honduras switches to turquoise":
      "Honduras przechodzi na turkus",
    "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.":
      "Gdy 27 stycznia 2022 roku prezydentką została Xiomara Castro, Honduras zaczął wywieszać flagę w kolorze turkusowym zamiast granatowego. Turkus to kolor, który dekret z 1949 roku wskazuje dla pasów i gwiazd, a powrót do niego zalecał krajowy uniwersytet UNAH.",
    "Flag of Honduras, before":
      "Flaga Hondurasu, przed zmianą",
    "Flag of Honduras, after":
      "Flaga Hondurasu, po zmianie",
    // afghanistan-2021
    "The Taliban's white flag returns to Afghanistan":
      "Biała flaga talibów wraca do Afganistanu",
    "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.":
      "Po zdobyciu Kabulu przez talibów 15 sierpnia 2021 roku ich biała flaga z szahadą, muzułmańskim wyznaniem wiary, wypisaną na czarno zastąpiła na budynkach rządowych czarno-czerwono-zieloną trójkolorową flagę. 11 września 2021 roku zawiesili ją nad pałacem prezydenckim. Trójkolorowej flagi wciąż używa się w ONZ i na igrzyskach olimpijskich.",
    "Before (still used at the UN)":
      "Wcześniej (wciąż używana w ONZ)",
    "Taliban flag":
      "Flaga talibów",
    "Flag of Afghanistan, before (still used at the UN)":
      "Flaga Afganistanu, wcześniej (wciąż używana w ONZ)",
    "Flag of Afghanistan, the Taliban flag":
      "Flaga Afganistanu: flaga talibów",
    // mississippi-2021
    "Mississippi adopts the magnolia flag":
      "Missisipi przyjmuje flagę z magnolią",
    "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.":
      "Nowa flaga Missisipi weszła do prawa 11 stycznia 2021 roku, po tym jak w listopadzie 2020 roku wyborcy zatwierdzili projekt. Biała magnolia znajduje się w pierścieniu gwiazd, ze złotą gwiazdą na cześć rdzennych ludów stanu i napisem „In God We Trust”. Zastąpiła flagę z 1894 roku, ostatnią flagę stanową USA z bojowym godłem Konfederacji, którą ustawodawcy wycofali w czerwcu 2020 roku.",
    "The new flag":
      "Nowa flaga",
    "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands":
      "Flaga Missisipi: biała magnolia w pierścieniu gwiazd na niebieskim pasie między czerwonymi pasami",

    // ── Atlas: hints and clues (data/atlasWhen.ts STRINGS) ──
    "Look at North America and the names used for Australia.":
      "Przyjrzyj się Ameryce Północnej i temu, jak nazwano Australię.",
    "Australia is labeled New Holland. The British Admiralty adopted “Australia” in 1824, so this name favors a map before then, although older names could persist.":
      "Australia jest podpisana jako Nowa Holandia (New Holland). Brytyjska Admiralicja przyjęła nazwę „Australia” w 1824 roku, więc ta nazwa przemawia za mapą sprzed tego roku, choć starsze nazwy mogły się utrzymywać.",
    "The United States is already named, following its Declaration of Independence in 1776. Combined with New Holland, that suggests the late eighteenth or early nineteenth century.":
      "Stany Zjednoczone mają już swoją nazwę – po ogłoszeniu Deklaracji niepodległości w 1776 roku. W połączeniu z Nową Holandią wskazuje to na koniec XVIII lub początek XIX wieku.",
    "Spanish territories still dominate the Americas: Mexico’s independence in 1821 would substantially change that political picture.":
      "W Ameryce wciąż dominują posiadłości hiszpańskie: uzyskanie niepodległości przez Meksyk w 1821 roku wyraźnie zmieniłoby ten obraz polityczny.",
    "Try the newly independent countries of the Americas.":
      "Sprawdź świeżo niepodległe państwa Ameryki.",
    "Colombia covers present-day Venezuela and Ecuador as well as Colombia. This is Gran Colombia, which existed from 1819 to 1831.":
      "Kolumbia obejmuje oprócz Kolumbii także dzisiejszą Wenezuelę i Ekwador. To Wielka Kolumbia, która istniała w latach 1819–1831.",
    "Mexico is already separate from Spain, following independence in 1821. Combine that with Gran Colombia to get a window of roughly 1821–31.":
      "Meksyk jest już oddzielony od Hiszpanii – niepodległość uzyskał w 1821 roku. W połączeniu z Wielką Kolumbią daje to mniej więcej lata 1821–1831.",
    "Alaska is still Russian America, before the 1867 transfer to the United States.":
      "Alaska to wciąż Ameryka Rosyjska, sprzed przekazania jej Stanom Zjednoczonym w 1867 roku.",
    "Look for the Soviet Union, and compare colonial territories with independent states.":
      "Poszukaj Związku Radzieckiego i porównaj terytoria kolonialne z niepodległymi państwami.",
    "Manchukuo is printed over northeast China. This Japanese-controlled state existed from 1932 to 1945, immediately narrowing the political geography to those years.":
      "Nad północno-wschodnimi Chinami widnieje napis Mandżukuo. To kontrolowane przez Japonię państwo istniało w latach 1932–1945, co od razu zawęża geografię polityczną do tych lat.",
    "The Soviet Union is already shown: it was established in 1922 and dissolved in 1991. Manchukuo provides the much tighter constraint.":
      "Związek Radziecki jest już na mapie: powstał w 1922 roku, a rozpadł się w 1991 roku. Mandżukuo zawęża czas znacznie dokładniej.",
    "Korea is shown under Japanese control, which lasted from 1910 until 1945. This agrees with the 1932–45 window.":
      "Korea jest pod panowaniem japońskim, które trwało od 1910 do 1945 roku. To zgadza się z latami 1932–1945.",
    "Check country names and territorial borders in the Americas, Europe and Australia.":
      "Sprawdź nazwy państw i granice terytoriów w Ameryce, Europie i Australii.",
    "The US–Mexico boundary changed after the 1848 treaty ending the Mexican–American War, then again with the Gadsden Purchase agreed in 1853. Compare the southwestern US border.":
      "Granica między USA a Meksykiem zmieniła się po traktacie z 1848 roku, który zakończył wojnę amerykańsko-meksykańską, a potem jeszcze raz po zakupie Gadsdena uzgodnionym w 1853 roku. Porównaj południowo-zachodnią granicę USA.",
    "Van Diemen’s Land → Tasmania in 1856: the older island name favors the early 1850s or before.":
      "Ziemia Van Diemena → Tasmania w 1856 roku: starsza nazwa wyspy przemawia za początkiem lat 50. XIX wieku lub wcześniejszym okresem.",
    "Alaska remained Russian until its transfer to the United States in 1867. “Russian America” gives another upper-bound check.":
      "Alaska pozostawała rosyjska aż do przekazania jej Stanom Zjednoczonym w 1867 roku. „Ameryka Rosyjska” to kolejna wskazówka dla górnej granicy.",
    "Congo Free State existed from 1885 until Belgian annexation in 1908. That exact name is much more useful than “colonial Africa” as a general impression.":
      "Wolne Państwo Kongo istniało od 1885 roku do aneksji przez Belgię w 1908 roku. Ta konkretna nazwa mówi znacznie więcej niż ogólne wrażenie „kolonialnej Afryki”.",
    "German South West Africa was established in 1884; German rule ended during the First World War in 1915. Compare the label over present-day Namibia.":
      "Niemiecka Afryka Południowo-Zachodnia powstała w 1884 roku; rządy niemieckie skończyły się w czasie I wojny światowej, w 1915 roku. Porównaj napis na terenie dzisiejszej Namibii.",
    "Austria-Hungary existed from 1867 to 1918. Its combined territory provides another upper-bound check.":
      "Austro-Węgry istniały w latach 1867–1918. Ich wspólne terytorium to kolejna wskazówka dla górnej granicy.",
    "Compare the names and borders in central Europe and Africa.":
      "Porównaj nazwy i granice w Europie Środkowej i Afryce.",
    "Zaire has become the Democratic Republic of the Congo: the name changed in May 1997, putting this after that change.":
      "Zair stał się Demokratyczną Republiką Konga: nazwę zmieniono w maju 1997 roku, więc mapa powstała po tej zmianie.",
    "Yugoslavia still labels the Serbia–Montenegro federation. It was renamed Serbia and Montenegro on February 4, 2003, providing an upper bound.":
      "Federacja Serbii i Czarnogóry wciąż jest podpisana jako Jugosławia. 4 lutego 2003 roku zmieniła nazwę na Serbia i Czarnogóra – to górna granica.",
    "Eritrea is already separate from Ethiopia, following independence in 1993. Combining the Congo and Yugoslavia labels narrows the map to roughly 1997–2003.":
      "Erytrea jest już oddzielona od Etiopii – niepodległość uzyskała w 1993 roku. Napisy przy Kongu i Jugosławii razem zawężają mapę mniej więcej do lat 1997–2003.",
    "The German Empire was proclaimed in 1871. Its appearance gives an important lower-bound check.":
      "Cesarstwo Niemieckie proklamowano w 1871 roku. Jego obecność na mapie to ważna wskazówka dla dolnej granicy.",
    "German South West Africa was established in 1884, in present-day Namibia. Check whether the German colonial label has appeared yet.":
      "Niemiecka Afryka Południowo-Zachodnia powstała w 1884 roku na terenie dzisiejszej Namibii. Sprawdź, czy pojawił się już niemiecki napis kolonialny.",
    "Austria-Hungary was created in 1867 and dissolved in 1918. Its combined outline is another check on this period.":
      "Austro-Węgry powstały w 1867 roku i rozpadły się w 1918 roku. Ich wspólny zarys to kolejna wskazówka dla tego okresu.",
    "New Holland → Australia: the British Admiralty adopted “Australia” in 1824. “New Holland” favors an earlier map, although old names persisted on later editions.":
      "Nowa Holandia → Australia: Brytyjska Admiralicja przyjęła nazwę „Australia” w 1824 roku. „Nowa Holandia” przemawia za wcześniejszą mapą, choć stare nazwy utrzymywały się w późniejszych wydaniach.",
    "Russian America → US Alaska: Russia transferred Alaska to the United States in 1867. Check its label and boundary with British North America.":
      "Ameryka Rosyjska → amerykańska Alaska: Rosja przekazała Alaskę Stanom Zjednoczonym w 1867 roku. Sprawdź jej podpis i granicę z Brytyjską Ameryką Północną.",
    "Mexico became independent from Spain in 1821. Spanish possession of mainland Mexico points earlier; an independent Mexico points later.":
      "Meksyk uzyskał niepodległość od Hiszpanii w 1821 roku. Hiszpańskie panowanie w kontynentalnym Meksyku wskazuje na wcześniejszy okres, niepodległy Meksyk – na późniejszy.",
    "Serbia and Montenegro are separate, a change dating from June 2006.":
      "Serbia i Czarnogóra są osobno – ta zmiana nastąpiła w czerwcu 2006 roku.",
    "Sudan is still a single country. South Sudan became independent on July 9, 2011, giving a useful upper bound. Together: roughly 2006 to mid-2011.":
      "Sudan to wciąż jeden kraj. Sudan Południowy uzyskał niepodległość 9 lipca 2011 roku, co daje przydatną górną granicę. Razem: mniej więcej od 2006 do połowy 2011 roku.",
    "Swaziland had not yet become Eswatini; the change was announced in April 2018.":
      "Suazi nie stało się jeszcze Eswatini; zmianę ogłoszono w kwietniu 2018 roku.",
    "Van Diemen’s Land was formally renamed Tasmania in 1856. The newer name, when adopted on a map, helps set a lower bound.":
      "Ziemia Van Diemena oficjalnie zmieniła nazwę na Tasmania w 1856 roku. Nowsza nazwa, jeśli już trafiła na mapę, pomaga wyznaczyć dolną granicę.",
    "The Kingdom of Italy was proclaimed in 1861. Separate Sardinian, Neapolitan and other Italian states favor a map before unification.":
      "Królestwo Włoch proklamowano w 1861 roku. Osobne Królestwo Sardynii, Królestwo Neapolu i inne państwa włoskie przemawiają za mapą sprzed zjednoczenia.",
    "Russia controlled Alaska until 1867: look for Russian America rather than US Alaska.":
      "Rosja kontrolowała Alaskę do 1867 roku: szukaj Ameryki Rosyjskiej, a nie amerykańskiej Alaski.",
    "Serbia and Montenegro appear as one country under that name. Yugoslavia took this name on February 4, 2003; Montenegro declared independence on June 3, 2006. This is a particularly tight 2003–06 clue.":
      "Serbia i Czarnogóra występują jako jeden kraj pod tą nazwą. Jugosławia przyjęła ją 4 lutego 2003 roku, a Czarnogóra ogłosiła niepodległość 3 czerwca 2006 roku. To wyjątkowo precyzyjna wskazówka: lata 2003–2006.",
    "Sudan is still one country. South Sudan became independent on July 9, 2011, so this is before that boundary change.":
      "Sudan to wciąż jeden kraj. Sudan Południowy uzyskał niepodległość 9 lipca 2011 roku, więc mapa jest sprzed tej zmiany granic.",
    "Austria-Hungary dissolved in 1918. Separate Austria, Hungary and Czechoslovakia are clues to the post-First World War settlement.":
      "Austro-Węgry rozpadły się w 1918 roku. Osobne Austria, Węgry i Czechosłowacja wskazują na ład ustanowiony po I wojnie światowej.",
    "The Ottoman sultanate ended in 1922 and the Republic of Turkey was proclaimed in 1923. Check the country’s name and reduced borders.":
      "Sułtanat osmański zniesiono w 1922 roku, a Republikę Turecką proklamowano w 1923 roku. Sprawdź nazwę kraju i jego okrojone granice.",
    "The Soviet Union was established in December 1922. A Soviet label, rather than the old Russian Empire, is another useful dating check.":
      "Związek Radziecki powstał w grudniu 1922 roku. Radziecki napis zamiast dawnego Imperium Rosyjskiego to kolejna przydatna wskazówka do datowania.",
    "Texas was an independent republic from 1836 to 1845, when it joined the United States. Its status here can distinguish a pre-1836, 1836–45 or later map.":
      "Teksas był niepodległą republiką od 1836 do 1845 roku, kiedy przystąpił do Stanów Zjednoczonych. Jego status na mapie pozwala odróżnić mapę sprzed 1836 roku, z lat 1836–1845 lub późniejszą.",
    "Gran Colombia broke up in 1830–31. Look for Venezuela and Ecuador separated from Colombia rather than a single large Colombia.":
      "Wielka Kolumbia rozpadła się w latach 1830–1831. Szukaj Wenezueli i Ekwadoru oddzielonych od Kolumbii zamiast jednej dużej Kolumbii.",
    "Van Diemen’s Land was renamed Tasmania in 1856. Check the small island immediately south of mainland Australia.":
      "Ziemia Van Diemena zmieniła nazwę na Tasmania w 1856 roku. Sprawdź małą wyspę tuż na południe od kontynentalnej Australii.",
    "Alaska transferred from Russia to the United States in 1867. US control favors 1867 or later.":
      "Alaska przeszła od Rosji do Stanów Zjednoczonych w 1867 roku. Panowanie USA przemawia za rokiem 1867 lub późniejszym.",
    "The German Empire was proclaimed in 1871. A patchwork of German states rather than the new empire favors a date before 1871.":
      "Cesarstwo Niemieckie proklamowano w 1871 roku. Mozaika państw niemieckich zamiast nowego cesarstwa przemawia za datą sprzed 1871 roku.",
    "Italy gained Rome in 1870. Check whether the Papal States still survive around Rome.":
      "Włochy zdobyły Rzym w 1870 roku. Sprawdź, czy wokół Rzymu wciąż istnieje Państwo Kościelne.",
    "Gran Colombia existed from 1819 to 1831. A Colombia that also includes present-day Venezuela and Ecuador is a particularly useful clue to the 1820s.":
      "Wielka Kolumbia istniała w latach 1819–1831. Kolumbia obejmująca też dzisiejszą Wenezuelę i Ekwador to szczególnie przydatna wskazówka na lata 20. XIX wieku.",
    "Mexico became independent in 1821. Compare its status with the still-unbroken Gran Colombia to narrow the window.":
      "Meksyk uzyskał niepodległość w 1821 roku. Porównaj jego status z wciąż niepodzieloną Wielką Kolumbią, by zawęzić przedział.",
    "Van Diemen’s Land → Tasmania: the island’s name formally changed in 1856. The old label is an additional early nineteenth-century clue.":
      "Ziemia Van Diemena → Tasmania: nazwa wyspy oficjalnie zmieniła się w 1856 roku. Stary napis to dodatkowa wskazówka na początek XIX wieku.",
    "Burkina Faso has replaced Upper Volta: that name changed in 1984, so the map is later than that change.":
      "Burkina Faso zastąpiło Górną Woltę: nazwę zmieniono w 1984 roku, więc mapa jest późniejsza.",
    "North and South Yemen are separate here. They united in 1990, providing an upper bound.":
      "Jemen Północny i Południowy są tu osobno. Zjednoczyły się w 1990 roku, co daje górną granicę.",
    "East and West Germany are still separate. Reunification took place on October 3, 1990. Together these clues favor the second half of the 1980s.":
      "NRD i RFN wciąż są osobno. Do zjednoczenia doszło 3 października 1990 roku. Razem te wskazówki przemawiają za drugą połową lat 80.",
    "Congo Free State became Belgian Congo in 1908. The newer name favors a map from 1908 onward.":
      "Wolne Państwo Kongo stało się Kongiem Belgijskim w 1908 roku. Nowsza nazwa przemawia za mapą z 1908 roku lub późniejszą.",
    "Austria-Hungary broke up in 1918. A surviving combined empire points before the postwar redrawing of central Europe.":
      "Austro-Węgry rozpadły się w 1918 roku. Wciąż istniejące wspólne cesarstwo wskazuje na czas przed powojennym przerysowaniem mapy Europy Środkowej.",
    "Korea was annexed by Japan in 1910 and remained under Japanese rule until 1945. Compare the map’s treatment of the peninsula.":
      "Korea została zaanektowana przez Japonię w 1910 roku i pozostawała pod jej panowaniem do 1945 roku. Porównaj, jak mapa przedstawia półwysep.",
    "Italy unified as a kingdom in 1861, but Venetia joined in 1866 and Rome in 1870. The exact Italian outline can distinguish stages of unification.":
      "Włochy zjednoczyły się jako królestwo w 1861 roku, ale Wenecja Euganejska dołączyła w 1866 roku, a Rzym w 1870 roku. Dokładny zarys Włoch pozwala rozróżnić etapy zjednoczenia.",
    "Russian America became US Alaska in 1867. Russian control alongside a newly unified Italy would narrow the window to roughly 1861–67.":
      "Ameryka Rosyjska stała się amerykańską Alaską w 1867 roku. Rosyjskie panowanie obok świeżo zjednoczonych Włoch zawęziłoby przedział mniej więcej do lat 1861–1867.",
    "Serbia and Montenegro are now separate countries: Montenegro declared independence on June 3, 2006, setting a lower bound.":
      "Serbia i Czarnogóra są już osobnymi państwami: Czarnogóra ogłosiła niepodległość 3 czerwca 2006 roku, co wyznacza dolną granicę.",
    "Sudan is still united, before South Sudan’s independence on July 9, 2011. Together those borders suggest roughly 2006–11.":
      "Sudan jest wciąż zjednoczony, sprzed uzyskania niepodległości przez Sudan Południowy 9 lipca 2011 roku. Razem te granice wskazują mniej więcej na lata 2006–2011.",
    "Swaziland still uses its old name; it became Eswatini in April 2018.":
      "Suazi wciąż nosi starą nazwę; w kwietniu 2018 roku zmieniło ją na Eswatini.",
    "Eritrea is separate from Ethiopia: it became independent in 1993, giving a lower bound.":
      "Erytrea jest oddzielona od Etiopii: uzyskała niepodległość w 1993 roku, co daje dolną granicę.",
    "The Democratic Republic of the Congo is still named Zaire. That name was replaced in May 1997, giving an upper bound. Together: about 1993–97.":
      "Demokratyczna Republika Konga wciąż nazywa się Zair. Tę nazwę zmieniono w maju 1997 roku, co daje górną granicę. Razem: mniej więcej lata 1993–1997.",
    "Czechoslovakia has split into the Czech Republic and Slovakia, which became separate states on January 1, 1993.":
      "Czechosłowacja podzieliła się na Czechy i Słowację, które 1 stycznia 1993 roku stały się osobnymi państwami.",
    "Upper Volta is still labeled here. It became Burkina Faso on August 4, 1984, putting the political geography before that change.":
      "Na mapie wciąż widnieje Górna Wolta. 4 sierpnia 1984 roku stała się Burkiną Faso, więc geografia polityczna mapy jest sprzed tej zmiany.",
    "Zimbabwe is already labeled here. It became independent under that name in 1980, narrowing the combination to about 1980–84.":
      "Na mapie jest już Zimbabwe. Pod tą nazwą uzyskało niepodległość w 1980 roku, co zawęża połączenie wskazówek mniej więcej do lat 1980–1984.",
    "Zaire was the name of today’s Democratic Republic of the Congo from 1971 to 1997. It confirms that wider interval.":
      "Zair to nazwa dzisiejszej Demokratycznej Republiki Konga z lat 1971–1997. Potwierdza ten szerszy przedział.",
    "South Sudan is shown as a separate country. It became independent on July 9, 2011, setting a lower bound.":
      "Sudan Południowy jest pokazany jako osobny kraj. Uzyskał niepodległość 9 lipca 2011 roku, co wyznacza dolną granicę.",
    "Swaziland is still labeled with its old name. It became Eswatini on April 19, 2018, setting an upper bound. Together those clues suggest roughly 2011–18.":
      "Suazi wciąż jest podpisane starą nazwą. 19 kwietnia 2018 roku stało się Eswatini – to górna granica. Razem te wskazówki wskazują mniej więcej na lata 2011–2018.",
    "Macedonia has not yet become North Macedonia. The new name took effect in February 2019.":
      "Macedonia nie stała się jeszcze Macedonią Północną. Nowa nazwa obowiązuje od lutego 2019 roku.",
    // ── Codex: what each former state was (data/stateLines.ts; CodexParts → stateLine) ──
    "Adriatic maritime republic": "Republika morska nad Adriatykiem",
    "Afghan emirate": "Emirat afgański",
    "Afghan kingdom": "Królestwo afgańskie",
    "Afghan principality": "Księstwo afgańskie",
    "Albanian military alliance": "Albański sojusz wojskowy",
    "Alpine confederation": "Konfederacja alpejska",
    "Alpine county": "Hrabstwo alpejskie",
    "Alpine duchy": "Księstwo alpejskie",
    "Anarchist territory in Ukraine": "Terytorium anarchistyczne na Ukrainie",
    "Andean Indigenous flag": "Andyjska flaga rdzenna",
    "Anglo-French condominium in the Pacific": "Kondominium brytyjsko-francuskie na Pacyfiku",
    "Arab kingdom": "Królestwo arabskie",
    "Arab socialist republic": "Arabska republika socjalistyczna",
    "Arabian emirate": "Emirat na Półwyspie Arabskim",
    "Arabian kingdom": "Królestwo na Półwyspie Arabskim",
    "Arabian sultanate": "Sułtanat na Półwyspie Arabskim",
    "Autonomous Ottoman island principality": "Autonomiczne osmańskie księstwo wyspiarskie",
    "Autonomous Ottoman province": "Autonomiczna prowincja osmańska",
    "Autonomous island state": "Autonomiczne państwo wyspiarskie",
    "Autonomous state in Somalia": "Autonomiczny stan w Somalii",
    "Axis puppet state": "Państwo marionetkowe państw Osi",
    "Balinese kingdom": "Królestwo balijskie",
    "Balkan kingdom": "Królestwo bałkańskie",
    "Balkan principality": "Księstwo bałkańskie",
    "Baltic duchy": "Księstwo bałtyckie",
    "Baltic territory detached from Germany": "Terytorium nadbałtyckie odłączone od Niemiec",
    "Banner of Monaco's princely family": "Chorągiew rodziny książęcej Monako",
    "Bashkir autonomous state": "Baszkirskie państwo autonomiczne",
    "Berber caliphate": "Kalifat berberyjski",
    "Berber republic in northern Morocco": "Republika berberyjska w północnym Maroku",
    "Berber sultanate": "Sułtanat berberyjski",
    "Boer republic": "Republika burska",
    "Breakaway Balkan state": "Separatystyczne państwo bałkańskie",
    "Breakaway Central American state": "Separatystyczne państwo w Ameryce Środkowej",
    "Breakaway Serb state in Croatia": "Separatystyczne państwo Serbów w Chorwacji",
    "Breakaway confederacy in the United States": "Separatystyczna konfederacja w Stanach Zjednoczonych",
    "Breakaway free cities on the Riviera": "Separatystyczne wolne miasta na Riwierze",
    "Breakaway island republic in the Maldives": "Separatystyczna republika wyspiarska na Malediwach",
    "Breakaway island state in the Comoros": "Separatystyczne państwo wyspiarskie na Komorach",
    "Breakaway republic in Brazil": "Separatystyczna republika w Brazylii",
    "Breakaway republic in Mexico": "Separatystyczna republika w Meksyku",
    "Breakaway republic in Moldova": "Separatystyczna republika w Mołdawii",
    "Breakaway republic in Nigeria": "Separatystyczna republika w Nigerii",
    "Breakaway republic in eastern Indonesia": "Separatystyczna republika we wschodniej Indonezji",
    "Breakaway republic in the North Caucasus": "Separatystyczna republika na Kaukazie Północnym",
    "Breakaway republic in the South Caucasus": "Separatystyczna republika na Kaukazie Południowym",
    "Breakaway state in Argentina": "Separatystyczne państwo w Argentynie",
    "Breakaway state in the Congo": "Separatystyczne państwo w Kongu",
    "Breakaway state proclaimed in Angola": "Separatystyczne państwo proklamowane w Angoli",
    "British Caribbean colony": "Brytyjska kolonia na Karaibach",
    "British Caribbean federation": "Brytyjska federacja na Karaibach",
    "British client kingdom on Corsica": "Brytyjskie królestwo zależne na Korsyce",
    "British company-ruled territory": "Terytorium rządzone przez brytyjską kompanię",
    "British dominion in North America": "Brytyjskie dominium w Ameryce Północnej",
    "British dominion in southern Africa": "Brytyjskie dominium w Afryce Południowej",
    "British federation in southern Africa": "Brytyjska federacja w Afryce Południowej",
    "British protectorate federation in Arabia": "Federacja pod protektoratem brytyjskim w Arabii",
    "British protectorate in the Horn of Africa": "Protektorat brytyjski w Rogu Afryki",
    "British protectorate in the Ionian Sea": "Protektorat brytyjski na Morzu Jońskim",
    "British-Egyptian condominium": "Kondominium brytyjsko-egipskie",
    "British-protected Arab emirate": "Emirat arabski pod ochroną brytyjską",
    "British-protected Gulf sheikhdom": "Szejkanat nad Zatoką pod ochroną brytyjską",
    "British-protected Gulf sheikhdoms": "Szejkanaty nad Zatoką pod ochroną brytyjską",
    "Burmese dynasty": "Dynastia birmańska",
    "Byzantine successor empire": "Cesarstwo, następca Bizancjum",
    "Cambodian republic": "Republika kambodżańska",
    "Caribbean republic": "Republika karaibska",
    "Caribbean state": "Państwo karaibskie",
    "Catholic order with sovereign status": "Zakon katolicki o statusie suwerennym",
    "Central African empire": "Imperium w Afryce Środkowej",
    "Central African kingdom": "Królestwo w Afryce Środkowej",
    "Central African republic": "Republika w Afryce Środkowej",
    "Central African state under Mobutu": "Państwo w Afryce Środkowej pod rządami Mobutu",
    "Central American federation": "Federacja środkowoamerykańska",
    "Central Asian emirate": "Emirat środkowoazjatycki",
    "Central Asian empire": "Imperium środkowoazjatyckie",
    "Central Asian khanate": "Chanat środkowoazjatycki",
    "Central European empire": "Cesarstwo środkowoeuropejskie",
    "Central European kingdom": "Królestwo środkowoeuropejskie",
    "Central European republic": "Republika środkowoeuropejska",
    "Chinese republic on Borneo": "Chińska republika na Borneo",
    "Colombian federal state": "Kolumbijski stan federalny",
    "Communist Central African state": "Komunistyczne państwo w Afryce Środkowej",
    "Communist German state": "Komunistyczne państwo niemieckie",
    "Communist Hungarian state": "Komunistyczne państwo węgierskie",
    "Communist Mongolian state": "Komunistyczne państwo mongolskie",
    "Communist Polish state": "Komunistyczne państwo polskie",
    "Communist West African state": "Komunistyczne państwo w Afryce Zachodniej",
    "Communist superpower": "Komunistyczne mocarstwo",
    "Cossack republic": "Republika kozacka",
    "Cossack state in Ukraine": "Państwo kozackie na Ukrainie",
    "Danish lands, ceded to Sweden": "Ziemie duńskie, oddane Szwecji",
    "Danubian principality": "Księstwo naddunajskie",
    "Deccan sultanate": "Sułtanat na Dekanie",
    "Duchy between France and Germany": "Księstwo między Francją a Niemcami",
    "Dutch city": "Miasto holenderskie",
    "Dutch colony in Brazil": "Kolonia holenderska w Brazylii",
    "Dutch republic": "Republika niderlandzka",
    "Dutch trading company": "Holenderska kompania handlowa",
    "Early Chinese republic": "Wczesna republika chińska",
    "Early flag of the United States": "Wczesna flaga Stanów Zjednoczonych",
    "East African coastal sultanate": "Nadmorski sułtanat w Afryce Wschodniej",
    "East African empire": "Cesarstwo w Afryce Wschodniej",
    "East African island sultanate": "Wyspiarski sułtanat w Afryce Wschodniej",
    "East African republic, joined Tanzania": "Republika w Afryce Wschodniej, włączona do Tanzanii",
    "Eastern European union": "Unia wschodnioeuropejska",
    "Eastern Roman empire": "Cesarstwo wschodniorzymskie",
    "Egyptian and Syrian sultanate": "Sułtanat Egiptu i Syrii",
    "Emirate in the Horn of Africa": "Emirat w Rogu Afryki",
    "Empire in the Punjab": "Imperium w Pendżabie",
    "Empire spanning three continents": "Imperium na trzech kontynentach",
    "English republic": "Republika angielska",
    "English-ruled lordship in Ireland": "Angielskie władztwo w Irlandii",
    "Eurasian empire": "Imperium euroazjatyckie",
    "European kingdom": "Królestwo europejskie",
    "Federal state in Indonesia": "Stan federalny w Indonezji",
    "Fijian confederacy": "Konfederacja fidżyjska",
    "Fijian kingdom": "Królestwo fidżyjskie",
    "First flag of Bolivia": "Pierwsza flaga Boliwii",
    "First flag of Tonga": "Pierwsza flaga Tonga",
    "Flag of an Indigenous people of Japan": "Flaga rdzennego ludu Japonii",
    "Flag of the Spanish Empire": "Flaga imperium hiszpańskiego",
    "Former flag of Chile": "Dawna flaga Chile",
    "Former flag of Ghana": "Dawna flaga Ghany",
    "Former flag of a U.S. state": "Dawna flaga stanu USA",
    "Former name of Thailand's kingdom": "Dawna nazwa królestwa Tajlandii",
    "Free city under League of Nations protection": "Wolne miasto pod ochroną Ligi Narodów",
    "Free city under joint protection": "Wolne miasto pod wspólną ochroną",
    "Free territory under UN protection": "Wolne terytorium pod ochroną ONZ",
    "French island territory": "Francuskie terytorium wyspiarskie",
    "French protectorate in Germany": "Francuski protektorat w Niemczech",
    "Georgian principality": "Księstwo gruzińskie",
    "German client state in the Baltics": "Niemieckie państwo zależne nad Bałtykiem",
    "German duchy": "Księstwo niemieckie",
    "German electorate": "Elektorat niemiecki",
    "German empire": "Cesarstwo niemieckie",
    "German free city": "Niemieckie wolne miasto",
    "German grand duchy": "Niemieckie wielkie księstwo",
    "German kingdom": "Królestwo niemieckie",
    "German principality": "Księstwo niemieckie",
    "German republic": "Republika niemiecka",
    "Greek kingdom": "Królestwo greckie",
    "Habsburg county": "Hrabstwo Habsburgów",
    "Habsburg crown land": "Kraj koronny Habsburgów",
    "Habsburg duchy": "Księstwo Habsburgów",
    "Hanseatic city-state": "Hanzeatyckie miasto-państwo",
    "Hanseatic city-state, today a German state": "Hanzeatyckie miasto-państwo, dziś kraj związkowy Niemiec",
    "Himalayan kingdom": "Królestwo himalajskie",
    "Himalayan kingdom, joined India": "Królestwo himalajskie, włączone do Indii",
    "Himalayan state, de facto independent": "Państwo himalajskie, faktycznie niepodległe",
    "Horn of Africa sultanate": "Sułtanat w Rogu Afryki",
    "Iberian principality": "Księstwo iberyjskie",
    "Iberian union of kingdoms": "Iberyjska unia królestw",
    "Imperial Japanese state": "Japońskie państwo cesarskie",
    "Indian empire": "Imperium indyjskie",
    "Indian kingdom": "Królestwo indyjskie",
    "Indian sultanate": "Sułtanat indyjski",
    "Indigenous breakaway state in Siberia": "Separatystyczne państwo rdzennego ludu na Syberii",
    "Indigenous confederacy in North America": "Rdzenna konfederacja w Ameryce Północnej",
    "Ionian island republic": "Jońska republika wyspiarska",
    "Iranian monarchy": "Monarchia irańska",
    "Irish Catholic rebel government": "Irlandzki katolicki rząd powstańczy",
    "Irish kingdom under the English crown": "Królestwo Irlandii pod koroną angielską",
    "Islamic caliphate": "Kalifat islamski",
    "Islamic state in Sudan": "Państwo islamskie w Sudanie",
    "Islamic state in the North Caucasus": "Państwo islamskie na Kaukazie Północnym",
    "Island kingdom, now part of Japan": "Królestwo wyspiarskie, dziś część Japonii",
    "Island republic in the Mediterranean": "Republika wyspiarska na Morzu Śródziemnym",
    "Italian city-state": "Włoskie miasto-państwo",
    "Italian duchy": "Księstwo włoskie",
    "Italian grand duchy": "Włoskie wielkie księstwo",
    "Italian kingdom": "Królestwo włoskie",
    "Italian maritime republic": "Włoska republika morska",
    "Italian marquisate": "Włoska marchia",
    "Italian state ruled by the pope": "Państwo włoskie rządzone przez papieża",
    "Japanese military government": "Japoński rząd wojskowy",
    "Japanese puppet state in Inner Mongolia": "Japońskie państwo marionetkowe w Mongolii Wewnętrznej",
    "Japanese puppet state in Manchuria": "Japońskie państwo marionetkowe w Mandżurii",
    "Japanese puppet state in Southeast Asia": "Japońskie państwo marionetkowe w Azji Południowo-Wschodniej",
    "Japanese-backed Indian government in exile": "Indyjski rząd na uchodźstwie wspierany przez Japonię",
    "Javanese empire": "Imperium jawajskie",
    "Javanese sultanate": "Sułtanat jawajski",
    "Khmer Rouge state": "Państwo Czerwonych Khmerów",
    "Kingdom in Britain": "Królestwo na Wyspach Brytyjskich",
    "Kingdom in highland Madagascar": "Królestwo na wyżynach Madagaskaru",
    "Kingdom on Borneo ruled by British rajahs": "Królestwo na Borneo rządzone przez brytyjskich radżów",
    "Korean government in exile": "Koreański rząd na uchodźstwie",
    "Korean kingdom": "Królestwo koreańskie",
    "Lao kingdom": "Królestwo laotańskie",
    "Last Korean monarchy": "Ostatnia monarchia koreańska",
    "Last Muslim state in Iberia": "Ostatnie państwo muzułmańskie na Półwyspie Iberyjskim",
    "Last imperial dynasty of China": "Ostatnia dynastia cesarska Chin",
    "League of German states": "Związek państw niemieckich",
    "Libyan state under Gaddafi": "Państwo libijskie pod rządami Kaddafiego",
    "Malay sultanate": "Sułtanat malajski",
    "Malay sultanate, now a state of Malaysia": "Sułtanat malajski, dziś stan Malezji",
    "Medieval Breton duchy": "Średniowieczne księstwo bretońskie",
    "Medieval Celtic kingdom": "Średniowieczne królestwo celtyckie",
    "Medieval French county": "Średniowieczne hrabstwo francuskie",
    "Medieval French duchy": "Średniowieczne księstwo francuskie",
    "Medieval Georgian kingdom": "Średniowieczne królestwo gruzińskie",
    "Medieval Iberian kingdom": "Średniowieczne królestwo iberyjskie",
    "Medieval Korean kingdom": "Średniowieczne królestwo koreańskie",
    "Medieval Scandinavian kingdom": "Średniowieczne królestwo skandynawskie",
    "Medieval Serbian state": "Średniowieczne państwo serbskie",
    "Medieval Welsh kingdom": "Średniowieczne królestwo walijskie",
    "Medieval ecclesiastical state": "Średniowieczne państwo kościelne",
    "Medieval island kingdom": "Średniowieczne królestwo wyspiarskie",
    "Mexican federal republic": "Meksykańska republika federalna",
    "Mongol dynasty in China": "Mongolska dynastia w Chinach",
    "Mongol khanate": "Chanat mongolski",
    "Mongolian theocratic monarchy": "Mongolska monarchia teokratyczna",
    "Muslim rebel movement in Central Asia": "Muzułmański ruch powstańczy w Azji Środkowej",
    "Napoleon's island principality": "Wyspiarskie księstwo Napoleona",
    "Napoleonic client republic": "Napoleońska republika zależna",
    "Napoleonic client republic in Italy": "Napoleońska republika zależna we Włoszech",
    "Napoleonic client state in Germany": "Napoleońskie państwo zależne w Niemczech",
    "Napoleonic client state in Italy": "Napoleońskie państwo zależne we Włoszech",
    "Napoleonic client state in Poland": "Napoleońskie państwo zależne na ziemiach polskich",
    "Native American nation": "Naród rdzennych Amerykanów",
    "Native American state in Florida": "Państwo rdzennych Amerykanów na Florydzie",
    "Nazi dictatorship": "Dyktatura nazistowska",
    "Neutral territory in Europe": "Terytorium neutralne w Europie",
    "North African dynasty": "Dynastia północnoafrykańska",
    "North African kingdom": "Królestwo północnoafrykańskie",
    "North African republic": "Republika północnoafrykańska",
    "North African sultanate": "Sułtanat północnoafrykański",
    "North American republic": "Republika północnoamerykańska",
    "North American republic, joined the United States": "Republika północnoamerykańska, włączona do Stanów Zjednoczonych",
    "Ottoman province": "Prowincja osmańska",
    "Ottoman vassal principality": "Księstwo lenne Imperium Osmańskiego",
    "Ottoman vassal state": "Państwo lenne Imperium Osmańskiego",
    "Pacific island kingdom": "Królestwo wyspiarskie na Pacyfiku",
    "Papal enclave in France": "Papieska enklawa we Francji",
    "Partisan republic in Ukraine": "Republika partyzancka na Ukrainie",
    "Persian empire": "Imperium perskie",
    "Peru under San Martín": "Peru pod rządami San Martína",
    "Philippine revolutionary society": "Filipińskie stowarzyszenie rewolucyjne",
    "Philippine sultanate": "Sułtanat filipiński",
    "Polish client state": "Polskie państwo zależne",
    "Polynesian island kingdom": "Polinezyjskie królestwo wyspiarskie",
    "Portuguese kingdom": "Królestwo portugalskie",
    "Princely state in India": "Państwo książęce w Indiach",
    "Princely state in Pakistan": "Państwo książęce w Pakistanie",
    "Proposed Greek republic on the Black Sea": "Projektowana grecka republika nad Morzem Czarnym",
    "Proposed U.S. state": "Projektowany stan USA",
    "Province of Portugal and then Brazil": "Prowincja Portugalii, potem Brazylii",
    "Rebel Irish republic": "Irlandzka republika powstańcza",
    "Rebel kingdom in China": "Powstańcze królestwo w Chinach",
    "Rebel movement in British North America": "Ruch powstańczy w Ameryce Północnej Brytyjskiej",
    "Rebel republic in British North America": "Powstańcza republika w Ameryce Północnej Brytyjskiej",
    "Revolutionary society in British America": "Stowarzyszenie rewolucyjne w Ameryce Brytyjskiej",
    "Self-declared republic in the Horn of Africa": "Samozwańcza republika w Rogu Afryki",
    "Self-governing South African homeland": "Samorządny bantustan w RPA",
    "Self-governing microstate": "Samorządne mikropaństwo",
    "Self-governing state in French West Africa": "Samorządne państwo we Francuskiej Afryce Zachodniej",
    "Seljuk Turkish sultanate": "Sułtanat Seldżuków",
    "Separatist movement in southern Thailand": "Ruch separatystyczny w południowej Tajlandii",
    "Short-lived Adriatic city-state": "Krótkotrwałe miasto-państwo nad Adriatykiem",
    "Short-lived Afghan rebel emirate": "Krótkotrwały afgański emirat powstańczy",
    "Short-lived Balkan principality": "Krótkotrwałe księstwo bałkańskie",
    "Short-lived Caribbean empire": "Krótkotrwałe cesarstwo karaibskie",
    "Short-lived Caribbean republic": "Krótkotrwała republika karaibska",
    "Short-lived Central American union": "Krótkotrwała unia środkowoamerykańska",
    "Short-lived Chinese empire": "Krótkotrwałe cesarstwo chińskie",
    "Short-lived European republic": "Krótkotrwała republika europejska",
    "Short-lived Finnish kingdom": "Krótkotrwałe królestwo fińskie",
    "Short-lived Ingrian Finnish state": "Krótkotrwałe państwo Finów ingryjskich",
    "Short-lived Japanese breakaway republic": "Krótkotrwała separatystyczna republika w Japonii",
    "Short-lived Karelian state": "Krótkotrwałe państwo karelskie",
    "Short-lived Kazakh government": "Krótkotrwały rząd kazachski",
    "Short-lived Kurdish state": "Krótkotrwałe państwo kurdyjskie",
    "Short-lived Mexican empire": "Krótkotrwałe cesarstwo meksykańskie",
    "Short-lived Middle Eastern republic": "Krótkotrwała republika na Bliskim Wschodzie",
    "Short-lived North African emirate": "Krótkotrwały emirat północnoafrykański",
    "Short-lived North American republic": "Krótkotrwała republika północnoamerykańska",
    "Short-lived Philippine republic": "Krótkotrwała republika filipińska",
    "Short-lived South American republic": "Krótkotrwała republika południowoamerykańska",
    "Short-lived Soviet government": "Krótkotrwały rząd radziecki",
    "Short-lived Soviet republic": "Krótkotrwała republika radziecka",
    "Short-lived West African federation": "Krótkotrwała federacja zachodnioafrykańska",
    "Short-lived anti-Bolshevik government": "Krótkotrwały rząd antybolszewicki",
    "Short-lived anti-Bolshevik state in Siberia": "Krótkotrwałe państwo antybolszewickie na Syberii",
    "Short-lived breakaway republic in Papua New Guinea": "Krótkotrwała separatystyczna republika w Papui-Nowej Gwinei",
    "Short-lived breakaway state in Mali": "Krótkotrwałe separatystyczne państwo w Mali",
    "Short-lived breakaway state in Nigeria": "Krótkotrwałe separatystyczne państwo w Nigerii",
    "Short-lived communist state": "Krótkotrwałe państwo komunistyczne",
    "Short-lived confederation in the Low Countries": "Krótkotrwała konfederacja w Niderlandach",
    "Short-lived filibuster republic in Mexico": "Krótkotrwała republika awanturników w Meksyku",
    "Short-lived island kingdom": "Krótkotrwałe królestwo wyspiarskie",
    "Short-lived island republic off Sardinia": "Krótkotrwała republika wyspiarska u wybrzeży Sardynii",
    "Short-lived island republic, joined Tanzania": "Krótkotrwała republika wyspiarska, włączona do Tanzanii",
    "Short-lived island state in the South Atlantic": "Krótkotrwałe państwo wyspiarskie na południowym Atlantyku",
    "Short-lived kingdom in Indochina": "Krótkotrwałe królestwo w Indochinach",
    "Short-lived republic on Taiwan": "Krótkotrwała republika na Tajwanie",
    "Short-lived self-governing commune in the Pacific": "Krótkotrwała samorządna komuna na Pacyfiku",
    "Short-lived state in the Caucasus": "Krótkotrwałe państwo na Kaukazie",
    "Short-lived union of Arab kingdoms": "Krótkotrwała unia królestw arabskich",
    "Short-lived unrecognized state in southern Africa": "Krótkotrwałe nieuznawane państwo w Afryce Południowej",
    "Socialist Balkan federation": "Socjalistyczna federacja bałkańska",
    "Somali resistance state": "Somalijskie państwo oporu",
    "South Africa under apartheid": "RPA w czasach apartheidu",
    "South African homeland, nominally independent": "Bantustan w RPA, formalnie niepodległy",
    "South American confederation": "Konfederacja południowoamerykańska",
    "South American empire": "Cesarstwo południowoamerykańskie",
    "South American independent state": "Niepodległe państwo w Ameryce Południowej",
    "South American republic": "Republika południowoamerykańska",
    "Southeast Asian empire": "Imperium w Azji Południowo-Wschodniej",
    "Southeast Asian republic": "Republika w Azji Południowo-Wschodniej",
    "Southern Italian kingdom": "Królestwo w południowych Włoszech",
    "Soviet buffer state in the Russian Far East": "Radzieckie państwo buforowe na rosyjskim Dalekim Wschodzie",
    "Soviet republic": "Republika radziecka",
    "Soviet satellite state in Central Asia": "Radzieckie państwo satelickie w Azji Środkowej",
    "Spanish republic": "Republika hiszpańska",
    "Spice Islands sultanate": "Sułtanat na Wyspach Korzennych",
    "Sri Lankan kingdom": "Królestwo na Sri Lance",
    "Sultanate in Sumatra": "Sułtanat na Sumatrze",
    "Sultanate on Borneo": "Sułtanat na Borneo",
    "Sultanate on Sulawesi": "Sułtanat na Celebes",
    "Swiss city-republic": "Szwajcarska republika miejska",
    "Tatar khanate": "Chanat tatarski",
    "Tiny island kingdom off Sardinia": "Maleńkie królestwo wyspiarskie u wybrzeży Sardynii",
    "Traditional kingdom in Côte d'Ivoire": "Tradycyjne królestwo w Wybrzeżu Kości Słoniowej",
    "Traditional kingdom in Uganda": "Tradycyjne królestwo w Ugandzie",
    "Turkoman tribal confederation": "Turkmeńska konfederacja plemienna",
    "UN trust territory in the Pacific": "Terytorium powiernicze ONZ na Pacyfiku",
    "Ukrainian settlement in the Russian Far East": "Ukraińskie osadnictwo na rosyjskim Dalekim Wschodzie",
    "Union of Arab states": "Unia państw arabskich",
    "Union of Egypt and Syria": "Unia Egiptu i Syrii",
    "Union of Spain and Portugal": "Unia Hiszpanii i Portugalii",
    "Union of the Scandinavian kingdoms": "Unia królestw skandynawskich",
    "Unrecognized kingdom in South America": "Nieuznawane królestwo w Ameryce Południowej",
    "Unrecognized micronation in the South Atlantic": "Nieuznawana mikronacja na południowym Atlantyku",
    "Unrecognized republic in South America": "Nieuznawana republika w Ameryce Południowej",
    "Unrecognized state in southern Africa": "Nieuznawane państwo w Afryce Południowej",
    "Uruguayan independence fighters": "Bojownicy o niepodległość Urugwaju",
    "Uyghur republic in Central Asia": "Ujgurska republika w Azji Środkowej",
    "Venetian crusader duchy in the Aegean": "Weneckie księstwo krzyżowców na Morzu Egejskim",
    "Village republic in Lithuania": "Republika wiejska na Litwie",
    "West African empire": "Imperium w Afryce Zachodniej",
    "West African kingdom": "Królestwo w Afryce Zachodniej",
    "West African republic": "Republika w Afryce Zachodniej",
    "West African republic, joined Liberia": "Republika w Afryce Zachodniej, włączona do Liberii",

    // ── Codex: Flag Proposals, each proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail) ──
    "Proposed as a new flag for New Zealand before the 2015–2016 referendums":
      "Proponowana jako nowa flaga Nowej Zelandii przed referendami z lat 2015–2016",
    "On the longlist of 40 for New Zealand's 2015 flag referendum":
      "Na liście 40 projektów przed referendum w sprawie flagi Nowej Zelandii w 2015 roku",
    "Added to New Zealand's first flag referendum in 2015 after a petition":
      "Dodana do pierwszego referendum w sprawie flagi Nowej Zelandii w 2015 roku po petycji",
    "A joke entry in New Zealand's 2015 flag search that became an internet favorite":
      "Żartobliwy projekt z poszukiwań nowej flagi Nowej Zelandii w 2015 roku, który stał się hitem internetu",
    "One of the five designs in New Zealand's first flag referendum, in 2015":
      "Jeden z pięciu projektów w pierwszym referendum w sprawie flagi Nowej Zelandii w 2015 roku",
    "Won New Zealand's first flag referendum in 2015, then lost to the current flag in 2016, 43% to 57%":
      "Wygrała pierwsze referendum w sprawie flagi Nowej Zelandii w 2015 roku, a w 2016 roku przegrała z obecną flagą 43% do 57%",
    "Proposed for Canada before the Maple Leaf flag was adopted in 1965":
      "Proponowana dla Kanady przed przyjęciem flagi z liściem klonu w 1965 roku",
    "Won the newspaper La Presse's 1926 contest for a Canadian flag":
      "Wygrała konkurs gazety La Presse na flagę Kanady w 1926 roku",
    "Won a 1963 flag contest run by the magazines Weekend and Canadian Art":
      "Wygrała konkurs na flagę magazynów Weekend i Canadian Art w 1963 roku",
    "Proposed during Canada's Great Flag Debate of 1964":
      "Proponowana podczas wielkiej debaty o fladze Kanady w 1964 roku",
    "Prime Minister Lester B. Pearson's first choice in the Great Flag Debate of 1964":
      "Pierwszy wybór premiera Lestera B. Pearsona w wielkiej debacie o fladze w 1964 roku",
    "A finalist of the parliamentary flag committee in 1964":
      "Finalista parlamentarnej komisji do spraw flagi w 1964 roku",
    "Today's flag with blue bars added for French Canada":
      "Obecna flaga z dodanymi niebieskimi pasami dla francuskojęzycznej Kanady",
    "From the Melbourne Herald's flag contest of 1900, before Federation":
      "Z konkursu na flagę gazety Melbourne Herald z 1900 roku, przed utworzeniem federacji",
    "An entry in the 1901 Federal Flag Design Competition":
      "Zgłoszenie do federalnego konkursu na projekt flagi z 1901 roku",
    "Proposed in Australia's debate over a flag without the Union Jack":
      "Proponowana w australijskiej debacie o fladze bez Union Jacka",
    "A finalist in The Daily Telegraph's flag contest of 1982":
      "Finalista konkursu na flagę gazety The Daily Telegraph z 1982 roku",
    "From The Advertiser's flag contest of 1992":
      "Z konkursu na flagę gazety The Advertiser z 1992 roku",
    "From A Current Affair's flag contest of 1993":
      "Z konkursu na flagę programu A Current Affair z 1993 roku",
    "One of 23 designs shortlisted for a new Fijian flag in 2015; the change was dropped in 2016":
      "Jeden z 23 projektów wybranych w 2015 roku na nową flagę Fidżi; ze zmiany zrezygnowano w 2016 roku",
    "Proposed in the dispute of 1925–1928 over South Africa's first national flag":
      "Proponowana w sporze z lat 1925–1928 o pierwszą flagę narodową Republiki Południowej Afryki",
    "A 1965 design with a springbok and a protea":
      "Projekt z 1965 roku ze skocznikiem antylopim i proteą",
    "On the 1993 shortlist of the Commission on National Symbols":
      "Na krótkiej liście Komisji Symboli Narodowych z 1993 roku",
    "Rejected in February 1994, weeks before today's flag was chosen":
      "Odrzucona w lutym 1994 roku, kilka tygodni przed wyborem obecnej flagi",
    "Put forward by the African National Congress in 1994":
      "Zgłoszona przez Afrykański Kongres Narodowy w 1994 roku",
    "Unveiled for the new Iraq in 2004, then dropped after wide criticism":
      "Zaprezentowana dla nowego Iraku w 2004 roku, porzucona po szerokiej krytyce",
    "Proposed in 2008, when Iraq was replacing its flag":
      "Proponowana w 2008 roku, gdy Irak zmieniał flagę",
    "One of the designs weighed in 1949, when South Korea fixed the form of its flag":
      "Jeden z projektów rozważanych w 1949 roku, gdy Korea Południowa ustalała wygląd flagi",
    "Sent to The Irish Times by an unnamed reader":
      "Przesłana do The Irish Times przez anonimowego czytelnika",
    "Sent to Éamon de Valera, adding a cross for Ireland's Christian faith":
      "Przesłana Éamonowi de Valerze, z krzyżem na znak chrześcijańskiej wiary Irlandii",
    "Printed in The Drogheda Independent":
      "Opublikowana w gazecie The Drogheda Independent",
    "Designed for a communist Ireland":
      "Zaprojektowana dla komunistycznej Irlandii",
    "One of the designs drawn up in 1604 for a flag joining England and Scotland":
      "Jeden z projektów z 1604 roku na flagę łączącą Anglię i Szkocję",
    "Proposed in 1801 to bring Ireland into the Union Flag":
      "Proponowana w 1801 roku, by włączyć Irlandię do Union Jacka",
    "A tricolour for a British republic":
      "Trójkolorowa flaga dla brytyjskiej republiki",
    "Proposed in 2007 to add the Welsh dragon to the Union Flag":
      "Proponowana w 2007 roku, by dodać do Union Jacka smoka walijskiego",
    "Drawn up for a United Kingdom without Scotland, before the 2014 referendum":
      "Zaprojektowana dla Zjednoczonego Królestwa bez Szkocji, przed referendum w 2014 roku",
    "Proposed during the Weimar Republic's dispute over the national flag":
      "Proponowana w sporze o flagę narodową w Republice Weimarskiej",
    "Josef Wirmer's design, put forward for West Germany in 1948":
      "Projekt Josefa Wirmera, zgłoszony dla Niemiec Zachodnich w 1948 roku",
    "Proposed in 1948 for the new West German state":
      "Proponowana w 1948 roku dla nowego państwa zachodnioniemieckiego",
    "Theodor Herzl's flag, described in his book The Jewish State (1896)":
      "Flaga Theodora Herzla opisana w jego książce „Państwo żydowskie” (1896)",
    "Entered in the 1948 contest for Israel's flag":
      "Zgłoszona do konkursu na flagę Izraela w 1948 roku",
    "Proposed in 1814–1815, as Norway sought a flag of its own":
      "Proponowana w latach 1814–1815, gdy Norwegia szukała własnej flagi",
    "Proposed to the Storting in 1821, when Norway chose its flag":
      "Przedstawiona Stortingowi w 1821 roku, gdy Norwegia wybierała flagę",
    "A Norwegian flag without the Christian cross, proposed in 2014":
      "Norweska flaga bez chrześcijańskiego krzyża, zaproponowana w 2014 roku",
    "Proposed before Iceland adopted its flag in 1915":
      "Proponowana, zanim Islandia przyjęła flagę w 1915 roku",
    "Independent Jamaica's first design, dropped in 1962 for looking too like Tanganyika's flag":
      "Pierwszy projekt niepodległej Jamajki, odrzucony w 1962 roku, bo zbyt przypominał flagę Tanganiki",
    "Proposed for Jamaica's independence in 1962":
      "Proponowana na niepodległość Jamajki w 1962 roku",
    "One of the designs offered for Bosnia and Herzegovina in 1997":
      "Jeden z projektów przedstawionych dla Bośni i Hercegowiny w 1997 roku",
    "Put forward by High Representative Carlos Westendorp in 1997":
      "Przedstawiona przez wysokiego przedstawiciela Carlosa Westendorpa w 1997 roku",
    "Entered in the 2008 contest for Kosovo's flag":
      "Zgłoszona do konkursu na flagę Kosowa w 2008 roku",
    "A proposed change to the Philippine flag, never made":
      "Proponowana zmiana flagi Filipin, nigdy niewprowadzona",
    "Sent in by the public in 1991, after independence":
      "Nadesłana przez obywateli w 1991 roku, po odzyskaniu niepodległości",
    "Lost the 1995 referendum to a design based on the Soviet-era flag":
      "Przegrała referendum w 1995 roku z projektem opartym na fladze z czasów radzieckich",
    "The British colonial government's design for independent Cyprus, turned down in 1959":
      "Projekt brytyjskich władz kolonialnych dla niepodległego Cypru, odrzucony w 1959 roku",
    "For the United Cyprus Republic of the 2004 Annan Plan, which voters rejected":
      "Dla Zjednoczonej Republiki Cypryjskiej z planu Annana z 2004 roku, odrzuconego przez wyborców",
    "Today's design with the gold and aquamarine swapped; the Bahamas kept its own":
      "Obecny wzór z zamienionym złotem i akwamaryną; Bahamy zostały przy swoim",
    "Lord Mountbatten's 1947 suggestion, with the Union Jack in the corner; India turned it down":
      "Propozycja lorda Mountbattena z 1947 roku z Union Jackiem w rogu; Indie ją odrzuciły",
    "Mao Zedong's first choice in 1949, dropped after criticism of its yellow stripe":
      "Pierwszy wybór Mao Zedonga w 1949 roku, porzucony po krytyce żółtego pasa",
    "Zeng Liansong's design, the basis of China's flag":
      "Projekt Zeng Liansonga, podstawa flagi Chin",
    "International orange to stand out on the ice, with the emblem at the hoist so a wind-frayed flag keeps it":
      "Międzynarodowy pomarańczowy, by wyróżniać się na lodzie, z godłem przy drzewcu, by flaga postrzępiona przez wiatr je zachowała",
    "A white map of the continent on blue, inspired by the Antarctic Treaty emblem":
      "Biała mapa kontynentu na niebieskim tle, wzorowana na godle Układu Antarktycznego",
    "Navy and white, with a white peak whose shadow forms a compass arrow pointing south":
      "Granat i biel z białym szczytem, którego cień tworzy strzałkę kompasu wskazującą południe",
    "Bartram's 2024 redesign: the continent in multicolored dots, for the microplastics in Antarctica":
      "Nowa wersja Bartrama z 2024 roku: kontynent z kolorowych kropek, na znak mikroplastiku na Antarktydzie",
    // ── Codex: Greek Life, each organization's line, its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail) ──
    "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South":
      "Założone w 1856 roku na University of Alabama; jedyne ogólnokrajowe bractwo założone na Południu przed wojną secesyjną",
    "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon":
      "Założone w 1855 roku na Miami University przez członków, którzy odeszli z Delta Kappa Epsilon",
    "Founded at the University of Virginia in 1868; known as PIKE":
      "Założone w 1868 roku na University of Virginia; znane jako PIKE",
    "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp":
      "Założone w 1901 roku w Richmond College, dziś University of Richmond; znane jako SigEp",
    "Founded at the University of Virginia in 1869; one of the largest fraternities":
      "Założone w 1869 roku na University of Virginia; jedno z największych bractw",
    "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad":
      "Założone w 1865 roku w Virginia Military Institute; część Lexington Triad",
    "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad":
      "Założone w 1869 roku w Virginia Military Institute; część Lexington Triad",
    "Founded at Boston University in 1909; the third-largest fraternity by members initiated":
      "Założone w 1909 roku na Boston University; trzecie co do liczby przyjętych członków bractwo",
    "Founded at Miami University in 1848; part of the Miami Triad":
      "Założone w 1848 roku na Miami University; część Miami Triad",
    "Founded at Miami University in 1839; the oldest of the Miami Triad":
      "Założone w 1839 roku na Miami University; najstarsze z Miami Triad",
    "Founded at Bethany College, then in Virginia, in 1858":
      "Założone w 1858 roku w Bethany College, wtedy w Wirginii",
    "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI":
      "Założone w 1848 roku w Jefferson College w Pensylwanii; znane jako FIJI",
    "Founded at Norwich University, then in Norwich, Vermont, in 1856":
      "Założone w 1856 roku na Norwich University, wtedy w Norwich w Vermoncie",
    "Founded at the College of Charleston in 1904":
      "Założone w 1904 roku w College of Charleston",
    "Founded at Washington College, now Washington and Lee University, in 1865":
      "Założone w 1865 roku w Washington College, dziś Washington and Lee University",
    "Founded at the City College of New York in 1899, open to men of every faith":
      "Założone w 1899 roku w City College of New York, otwarte dla mężczyzn każdego wyznania",
    "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo":
      "Założone w 1852 roku w Jefferson College w Pensylwanii; połowa Jefferson Duo",
    "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States":
      "Założone w 1845 roku na Yale; dziesiąte najstarsze bractwo towarzyskie w Stanach Zjednoczonych",
    "Founded at Illinois Wesleyan University in 1899; known as Teke":
      "Założone w 1899 roku na Illinois Wesleyan University; znane jako Teke",
    "Founded at the City College of New York in 1898; the first Jewish fraternity":
      "Założone w 1898 roku w City College of New York; pierwsze bractwo żydowskie",
    "Founded at New York University in 1913, on Jewish principles":
      "Założone w 1913 roku na New York University, na zasadach żydowskich",
    "Founded at Cornell University in 1890 as a fraternity for law students":
      "Założone w 1890 roku na Cornell University jako bractwo studentów prawa",
    "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity":
      "Założone w 1834 roku w Williams College; szóste najstarsze męskie bractwo z greckimi literami",
    "Founded at the University of Pennsylvania in 1850; its members are called Skulls":
      "Założone w 1850 roku na University of Pennsylvania; jego członków nazywa się Skulls",
    "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873":
      "Założone w 1873 roku w Massachusetts Agricultural College, dziś UMass Amherst",
    "Founded at Vincennes University, Indiana, in 1897":
      "Założone w 1897 roku na Vincennes University w Indianie",
    "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War":
      "Założone w 1864 roku w Rensselaer Polytechnic Institute; jedyne bractwo założone w czasie wojny secesyjnej",
    "Founded at the University of Michigan in 1904 by undergraduate Freemasons":
      "Założone w 1904 roku na University of Michigan przez studentów masonów",
    "Founded at Ohio State University in 1904; a fraternity for agriculture":
      "Założone w 1904 roku na Ohio State University; bractwo związane z rolnictwem",
    "Founded at Union College, New York, in 1841":
      "Założone w 1841 roku w Union College w stanie Nowy Jork",
    "Founded at Yale in 1844; its flags have been to the North Pole and the Moon":
      "Założone w 1844 roku na Yale; jego flagi były na biegunie północnym i na Księżycu",
    "Founded at Union College, New York, in 1833":
      "Założone w 1833 roku w Union College w stanie Nowy Jork",
    "Founded at the University of Central Missouri in 1920 by friends who had served in World War I":
      "Założone w 1920 roku na University of Central Missouri przez przyjaciół, którzy służyli w I wojnie światowej",
    "Founded at the University of Illinois in 1907, for students of engineering and the sciences":
      "Założone w 1907 roku na University of Illinois, dla studentów inżynierii i nauk ścisłych",
    "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference":
      "Założone w 1847 roku na New York University; członek założyciel North American Interfraternity Conference",
    "Founded at the University of Missouri in 1905":
      "Założone w 1905 roku na University of Missouri",
    "Founded at Hamilton College, New York, in 1832 as a literary society":
      "Założone w 1832 roku w Hamilton College w stanie Nowy Jork jako towarzystwo literackie",
    "Founded at the City College of New York in 1909; known as Sammy":
      "Założone w 1909 roku w City College of New York; znane jako Sammy",
    "Founded at Cornell University in 1906; the first intercollegiate Black fraternity":
      "Założone w 1906 roku na Cornell University; pierwsze międzyuczelniane bractwo czarnoskórych studentów",
    "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine":
      "Założone w 1911 roku na Indiana University; historycznie czarnoskóre bractwo z Divine Nine",
    "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council":
      "Założone w 1911 roku na Howard University; członek założyciel National Pan-Hellenic Council",
    "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine":
      "Założone w 1914 roku na Howard University; historycznie czarnoskóre bractwo z Divine Nine",
    "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine":
      "Założone w 1963 roku w Morgan State College w Baltimore; najmłodsze z Divine Nine",
    "Founded at UCLA in 1981; the largest Asian American interest fraternity":
      "Założone w 1981 roku na UCLA; największe bractwo Amerykanów pochodzenia azjatyckiego",
    "Founded at Kean College, New Jersey, in 1975; a Latino fraternity":
      "Założone w 1975 roku w Kean College w New Jersey; bractwo latynoskie",
    "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots":
      "Założone w 1986 roku na University of Iowa; wielokulturowe bractwo o latynoskich korzeniach",
    "Founded at Cornell University in 1982; known as La Unidad Latina":
      "Założone w 1982 roku na Cornell University; znane jako La Unidad Latina",
    "Drawn by Globalio from the organization’s flag":
      "Narysowana przez Globalio na podstawie flagi organizacji",
    "Founded at Texas Tech University in 1987; a multicultural fraternity":
      "Założone w 1987 roku na Texas Tech University; bractwo wielokulturowe",
    "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members":
      "Założone w 1919 roku w Oklahoma A&M College, dziś Oklahoma State University; honorowe bractwo członków uczelnianych orkiestr",
    "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts":
      "Założone w 1999 roku na University of Dayton; bractwo dla skautów z tytułem Eagle Scout",
    "Founded at DePauw University, Indiana, in 1885":
      "Założone w 1885 roku na DePauw University w Indianie",
    "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women":
      "Założone w 1851 roku w Wesleyan College w Georgii; najstarsze tajne stowarzyszenie kobiet",
    "Founded at Barnard College in 1909 by seven Jewish students":
      "Założone w 1909 roku w Barnard College przez siedem żydowskich studentek",
    "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad":
      "Założone w 1904 roku na Syracuse University; najmłodsze z Syracuse Triad",
    "Founded at Barnard College, New York, in 1897":
      "Założone w 1897 roku w Barnard College w Nowym Jorku",
    "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast":
      "Założone w 1872 roku na Syracuse University; pierwsze stowarzyszenie kobiet na północnym wschodzie USA",
    "Founded at what is now Longwood University, Virginia, in 1901":
      "Założone w 1901 roku na dzisiejszym Longwood University w Wirginii",
    "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899":
      "Założone w 1899 roku w Michigan State Normal College, dziś Eastern Michigan University",
    "Founded at Lombard College, Illinois, in 1893":
      "Założone w 1893 roku w Lombard College w Illinois",
    "Founded at the University of Arkansas in 1895; the largest women's fraternity":
      "Założone w 1895 roku na University of Arkansas; największe stowarzyszenie kobiet",
    "Founded at Boston University in 1888; known as Tri Delta":
      "Założone w 1888 roku na Boston University; znane jako Tri Delta",
    "Founded at the Lewis School in Oxford, Mississippi, in 1873":
      "Założone w 1873 roku w Lewis School w Oksfordzie w stanie Missisipi",
    "Founded at New York University Law School in 1917":
      "Założone w 1917 roku na wydziale prawa New York University",
    "Founded at Miami University in 1902":
      "Założone w 1902 roku na Miami University",
    "Founded at Syracuse University in 1874; the first to call itself a sorority":
      "Założone w 1874 roku na Syracuse University; pierwsze, które nazwało się sorority",
    "Founded at DePauw University in 1870; the first Greek-letter fraternity for women":
      "Założone w 1870 roku na DePauw University; pierwsze stowarzyszenie kobiet z greckimi literami",
    "Founded at what is now Longwood University, Virginia, in 1897":
      "Założone w 1897 roku na dzisiejszym Longwood University w Wirginii",
    "Founded at Monmouth College, Illinois, in 1870":
      "Założone w 1870 roku w Monmouth College w Illinois",
    "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society":
      "Założone w 1852 roku w Wesleyan College w Georgii jako Philomathean Society",
    "Founded at Hunter College in 1913; the first nonsectarian sorority":
      "Założone w 1913 roku w Hunter College; pierwsze siostrzeństwo bez kryterium wyznania",
    "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis":
      "Założone w 1867 roku w Monmouth College w Illinois jako I.C. Sorosis",
    "Founded at Cornell University in 1917 by Jewish women":
      "Założone w 1917 roku na Cornell University przez żydowskie kobiety",
    "Founded at Colby College, Maine, in 1874":
      "Założone w 1874 roku w Colby College w Maine",
    "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma":
      "Założone w 1898 roku na dzisiejszym Longwood University w Wirginii; znane jako Tri Sigma",
    "Founded at the University of Michigan in 1912":
      "Założone w 1912 roku na University of Michigan",
    "Founded at what is now Longwood University, Virginia, in 1898":
      "Założone w 1898 roku na dzisiejszym Longwood University w Wirginii",
    "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine":
      "Założone w 1908 roku na Howard University; historycznie czarnoskóre siostrzeństwo z Divine Nine",
    "Founded at Howard University in 1913 by 22 women":
      "Założone w 1913 roku na Howard University przez 22 kobiety",
    "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine":
      "Założone w 1920 roku na Howard University; historycznie czarnoskóre siostrzeństwo z Divine Nine",
    "Founded in Indianapolis in 1922 by seven teachers":
      "Założone w 1922 roku w Indianapolis przez siedem nauczycielek",
    "Founded at Kean College, New Jersey, in 1975; the first Latina sorority":
      "Założone w 1975 roku w Kean College w New Jersey; pierwsze latynoskie siostrzeństwo",
    "Founded at the University of Iowa in 1990; a multicultural sorority":
      "Założone w 1990 roku na University of Iowa; siostrzeństwo wielokulturowe",
    "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority":
      "Założone w 1990 roku na University of California, Berkeley; siostrzeństwo Amerykanek pochodzenia azjatyckiego",
    "Founded at Texas Tech University in 1987; a Latina service sorority":
      "Założone w 1987 roku na Texas Tech University; latynoskie siostrzeństwo działające społecznie",
    "Purple, with a red diagonal band edged in gold and a gold star on the band":
      "Fioletowa, z czerwonym ukośnym pasem obramowanym złotem i złotą gwiazdą na pasie",
    "Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars":
      "Fioletowa, ze złotym krzyżem i półksiężycem, na których jest zielona tarcza ze złotymi literami ΛΧΑ, w trójkącie z trzech złotych gwiazd",
    "Three vertical stripes: blue with three white stars, white with ΦΔΘ in blue, and blue with three white stars":
      "Trzy pionowe pasy: niebieski z trzema białymi gwiazdami, biały z niebieskimi literami ΦΔΘ i niebieski z trzema białymi gwiazdami",
    "Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon":
      "Trzy poziome pasy: niebieski, biały i niebieski, z trzema gwiazdami w trójkącie wokół smoka Bety",
    "A purple field with a gold center, and the letters ΔΤΔ in white, edged in purple, in the upper corner":
      "Fioletowe pole ze złotym środkiem i białymi literami ΔΤΔ z fioletowym obramowaniem w górnym rogu",
    "Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center":
      "Trzy równe poziome pasy: czarny, biały i złoty, ze zwiniętym złotym wężem pośrodku",
    "A cherry-red field with a gray diagonal band bearing five cherry-red outlined triangles":
      "Wiśniowe pole z szarym ukośnym pasem, a na nim pięć wiśniowych konturów trójkątów",
    "Light blue stripes at each side and a white center stripe with the letters ZBT in gold":
      "Jasnoniebieskie pasy po bokach i biały pas pośrodku ze złotymi literami ZBT",
    "Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold":
      "Czarna, ze złotymi literami ΦΚΣ pośrodku i złotą czaszką ze skrzyżowanymi piszczelami w górnym rogu",
    "Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left":
      "Trzy poziome pasy: czerwony, srebrny i czerwony, z literami ΦΣΚ na srebrnym i Tumbling T’s w trójkącie w lewym górnym rogu",
    "Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it":
      "Trzy pionowe pasy: złoty, czarny i złoty, z herbem pośrodku i złotą nazwą nad nim",
    "Three stripes of blue, gold and crimson, with a rampant lion on the gold":
      "Trzy pasy: niebieski, złoty i karmazynowy, z lwem wspiętym na złotym",
    "A gray field with a yellow T, and the coat of arms on the T":
      "Szare pole z żółtą literą T i herbem na niej",
    "Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill":
      "Trzy poziome pasy: granatowy z dziesięcioma złotymi gwiazdami, jasnoniebieski ze złotymi literami ΑΞΔ i granatowy ze złotym piórem",
    "A white pennant with the letters ΚΔ in olive green":
      "Biały proporzec z oliwkowymi literami ΚΔ",
    "In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha":
      "W kolorach turkusowym i stalowoszarym, z herbem otoczonym słowami Zeta Tau Alpha",
    "royal purple and old gold":
      "królewski fiolet i stare złoto",
    "garnet and old gold":
      "granat i stare złoto",
    "scarlet, white and emerald green":
      "szkarłat, biel i szmaragdowa zieleń",
    "nile green and carnation white":
      "zieleń nilowa i biel goździka",
    "gold and blue":
      "złoto i błękit",
    "azure blue and silver":
      "lazurowy błękit i srebro",
    "dark green and gold":
      "ciemna zieleń i złoto",
    "purple and gold":
      "fiolet i złoto",
    "garnet and gold":
      "granat i złoto",
    "azure blue and white":
      "lazurowy błękit i biel",
    "green, white and gold":
      "zieleń, biel i złoto",
    "purple and white":
      "fiolet i biel",
    "old gold and black":
      "stare złoto i czerń",
    "crimson and cream":
      "karmazyn i krem",
    "royal blue and white":
      "królewski błękit i biel",
    "charcoal brown and gilded gold":
      "węglowy brąz i pozłacane złoto",
    "brown and white":
      "brąz i biel",
    "royal purple and white":
      "królewski fiolet i biel",
    "brown, gold, white and red":
      "brąz, złoto, biel i czerwień",
    "scarlet, silver and black":
      "szkarłat, srebro i czerń",
    "scarlet red and olive green":
      "szkarłatna czerwień i oliwkowa zieleń",
    "azure and white":
      "lazur i biel",
    "green and white":
      "zieleń i biel",
    "red, buff and green":
      "czerwień, płowy beż i zieleń",
    "cardinal":
      "kardynalska czerwień",
    "bordeaux and silver":
      "bordo i srebro",
    "crimson, pearl white, palm green and gold":
      "karmazyn, perłowa biel, palmowa zieleń i złoto",
    "emerald green and gold":
      "szmaragdowa zieleń i złoto",
    "cardinal and straw":
      "kardynalska czerwień i słomkowy",
    "silver, gold and cerulean blue":
      "srebro, złoto i błękit cerulean",
    "bronze, pink and blue":
      "brąz, róż i błękit",
    "royal purple and pure gold":
      "królewski fiolet i czyste złoto",
    "rose and green":
      "róż i zieleń",
    "pink and brown":
      "róż i brąz",
    "black and gold":
      "czerń i złoto",
    "dark blue and light blue":
      "granat i jasny błękit",
    "rose and white":
      "róż i biel",
    "king blue and gold":
      "królewski błękit i złoto",
    "wine and silver blue":
      "wino i srebrzysty błękit",
    "café au lait and old blue":
      "kawa z mlekiem i stary błękit",
    "maroon and lavender":
      "kasztanowy i lawendowy",
    "blue, gold and silver":
      "błękit, złoto i srebro",
    "salmon pink and apple green":
      "łososiowy róż i jabłkowa zieleń",
    "royal blue and gold":
      "królewski błękit i złoto",
    "burgundy and gray":
      "burgund i szarość",
    "shocking pink and majestic purple":
      "jaskrawy róż i majestatyczny fiolet",
    "pink and maroon":
      "róż i kasztanowy",
    "Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white":
      "Trzy pionowe pasy: karmazynowy, biały i starozłoty, z ośmioramiennym krzyżem na białym",
    "military red and white":
      "wojskowa czerwień i biel",
    "red and buff":
      "czerwień i płowy beż",
  },
}

export default part
