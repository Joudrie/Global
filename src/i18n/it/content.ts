// Italian for data text shown in play: the Codex's country overviews (also
// on the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Italian is updated, never a stale fact.
// Left as published, on purpose: Flag News sources' names (our words in them are
// translated), and each Atlas map's catalogue record (title, maker, publisher,
// credit). Merged in ../it-data.ts, the chunk loaded right after the first render.
// Written as an Italian encyclopedia or news site for teens would put it;
// countries with their article and preposition from ../countryCase.ts → IT;
// centuries in Roman numerals or words ("XV secolo", "il Quattrocento");
// numbers as Italian writes them ("3.400 anni", "43%"). Rules and names:
// ../README.md and ../glossary-it.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
    // ── Codex: country overviews (data/codex.ts CODEX_SUMMARIES), by region ──
    // AL
    "Albania is a small Balkan nation on the Adriatic and Ionian coasts of southeastern Europe, bordered by Montenegro, Kosovo, North Macedonia, and Greece. Once one of the most isolated countries in the world under communist rule until 1991, it has since opened significantly to the wider world. The country is known for its ancient Illyrian heritage, its distinctive double-headed eagle national symbol, and its well-preserved Ottoman-era cities such as UNESCO-listed Gjirokastër.":
      "L’Albania è un piccolo paese balcanico affacciato sull’Adriatico e sullo Ionio, nell’Europa sud-orientale, e confina con il Montenegro, il Kosovo, la Macedonia del Nord e la Grecia. Sotto il regime comunista, fino al 1991, era uno dei paesi più isolati al mondo; da allora si è aperta molto al resto del mondo. È nota per l’antica eredità illirica, per l’inconfondibile aquila bicipite, suo simbolo nazionale, e per le città di epoca ottomana ben conservate, come Argirocastro (Gjirokastër), patrimonio dell’UNESCO.",
    // AD
    "Andorra is a tiny microstate nestled in the Pyrenean mountains between France and Spain, one of Europe's smallest countries. It has been jointly governed as a co-principality by the French head of state and the Bishop of Urgell since 1278, an arrangement unique in the modern world. Despite its small size, Andorra is a popular destination known for duty-free shopping, skiing, and spectacular mountain scenery.":
      "Andorra è un minuscolo microstato incastonato tra i Pirenei, fra la Francia e la Spagna, ed è uno dei paesi più piccoli d’Europa. Dal 1278 è governata come coprincipato dal capo dello Stato francese e dal vescovo di Urgell insieme, un assetto che oggi non ha eguali al mondo. Nonostante le dimensioni ridotte, Andorra è una meta molto amata, nota per lo shopping esentasse, lo sci e gli spettacolari paesaggi di montagna.",
    // AT
    "Austria is a landlocked country in Central Europe known for its alpine scenery, imperial architecture, and extraordinary musical heritage. For centuries it was the center of the Habsburg Empire, one of Europe's most powerful dynasties, which shaped the culture of the entire continent. Vienna, the capital, was home to Mozart, Beethoven, Schubert, Brahms, and Mahler, and remains one of the world's preeminent cultural cities.":
      "L’Austria è un paese senza sbocco sul mare dell’Europa centrale, noto per i paesaggi alpini, l’architettura imperiale e uno straordinario patrimonio musicale. Per secoli è stata il cuore dell’Impero asburgico: gli Asburgo furono una delle dinastie più potenti d’Europa e plasmarono la cultura dell’intero continente. A Vienna, la capitale, vissero Mozart, Beethoven, Schubert, Brahms e Mahler, e la città resta ancora oggi una delle grandi capitali della cultura mondiale.",
    // BY
    "Belarus is a landlocked country in Eastern Europe bordered by Russia, Ukraine, Poland, Lithuania, and Latvia, maintaining close political and economic ties with Russia. Minsk, the capital, was almost entirely destroyed during World War II and was meticulously rebuilt in an imposing Soviet architectural style with wide boulevards and grand public squares. The country has a rich tradition of folk art, weaving, and woodcraft.":
      "La Bielorussia è un paese senza sbocco sul mare dell’Europa orientale; confina con la Russia, l’Ucraina, la Polonia, la Lituania e la Lettonia e mantiene stretti legami politici ed economici con la Russia. La capitale, Minsk, fu quasi completamente distrutta durante la seconda guerra mondiale e venne ricostruita con cura in un imponente stile sovietico, con ampi viali e grandi piazze. Il paese ha una ricca tradizione di arte popolare, tessitura e lavorazione del legno.",
    // BE
    "Belgium is a small but densely populated country in Western Europe that serves as the de facto capital of the European Union, hosting the EU's major institutions in Brussels. The country is divided into three linguistic communities — Dutch-speaking Flanders, French-speaking Wallonia, and a small German-speaking area — giving it a complex federal structure. Belgium is celebrated globally for its chocolate, beer, waffles, and its rich tradition of comic art.":
      "Il Belgio è un paese piccolo ma densamente popolato dell’Europa occidentale ed è di fatto la capitale dell’Unione europea: a Bruxelles hanno sede le principali istituzioni dell’UE. Il paese è diviso in tre comunità linguistiche (le Fiandre di lingua olandese, la Vallonia di lingua francese e una piccola area di lingua tedesca), e per questo ha una complessa struttura federale. Il Belgio è famoso in tutto il mondo per il cioccolato, la birra, i waffle e la sua ricca tradizione di fumetti.",
    // BA
    "Bosnia and Herzegovina is a country in the western Balkans with a complex administrative structure established by the 1995 Dayton Agreement following the Bosnian War. The country is home to a mix of Bosniak, Serb, and Croat communities sharing a mountainous, almost landlocked landscape threaded with rivers. Sarajevo, the capital, famously hosted the 1984 Winter Olympics and is known for its blend of Ottoman, Austro-Hungarian, and socialist architectural heritage.":
      "La Bosnia ed Erzegovina è un paese dei Balcani occidentali con una complessa struttura amministrativa, stabilita nel 1995 dagli accordi di Dayton dopo la guerra in Bosnia. Vi convivono comunità bosgnacche, serbe e croate, in un territorio montuoso, attraversato da fiumi e quasi senza sbocco sul mare. La capitale, Sarajevo, ospitò le Olimpiadi invernali del 1984 ed è nota per il suo patrimonio architettonico, che mescola stile ottomano, austro-ungarico e socialista.",
    // BG
    "Bulgaria is a country in southeastern Europe on the Black Sea coast with one of the longest recorded national histories in Europe, having been founded as a state in 681 AD. The Cyrillic alphabet, now used by hundreds of millions of people, was developed in the First Bulgarian Empire in the 9th century by disciples of Saints Cyril and Methodius. Bulgaria is known for its rose oil production, ancient Thracian treasures, Black Sea resorts, and UNESCO-listed Rila Monastery.":
      "La Bulgaria si trova nell’Europa sud-orientale, sulla costa del Mar Nero, e ha una delle storie nazionali documentate più lunghe d’Europa: lo Stato fu fondato nel 681 d.C. L’alfabeto cirillico, oggi usato da centinaia di milioni di persone, nacque nel IX secolo nel Primo Impero bulgaro, ideato dai discepoli dei santi Cirillo e Metodio. La Bulgaria è nota per la produzione di olio di rosa, gli antichi tesori traci, le località balneari sul Mar Nero e il monastero di Rila, patrimonio dell’UNESCO.",
    // HR
    "Croatia stretches along the eastern Adriatic Sea and is known for its dramatic coastline, more than a thousand islands, and well-preserved medieval cities. Dubrovnik, encircled by massive limestone walls, is one of Europe's most iconic historic cities and has been a UNESCO World Heritage Site since 1979. Croatia joined the European Union in 2013 and is famous worldwide for the crystalline waterfalls of Plitvice Lakes National Park.":
      "La Croazia si estende lungo la costa orientale dell’Adriatico ed è nota per la sua costa spettacolare, per le oltre mille isole e per le città medievali ben conservate. Dubrovnik, cinta da possenti mura di pietra calcarea, è una delle città storiche più celebri d’Europa ed è patrimonio dell’UNESCO dal 1979. La Croazia è entrata nell’Unione europea nel 2013 ed è famosa in tutto il mondo per le cascate cristalline del Parco nazionale dei laghi di Plitvice.",
    // CY
    "Cyprus is an island nation in the Eastern Mediterranean — the third-largest island in the sea — known as the mythological birthplace of the goddess Aphrodite. The island has been divided since 1974, with the northern portion under Turkish administration and the internationally recognized Republic of Cyprus governing the south. It is famous for its warm climate, ancient ruins, Venetian walls, and the unique copper-colored map depicted on its national flag.":
      "Cipro è uno Stato insulare del Mediterraneo orientale (la terza isola più grande di quel mare) e secondo il mito è il luogo di nascita della dea Afrodite. Dal 1974 l’isola è divisa: il nord è sotto amministrazione turca, mentre il sud è governato dalla Repubblica di Cipro, riconosciuta a livello internazionale. È famosa per il clima caldo, le rovine antiche, le mura veneziane e la sagoma dell’isola color rame, unica nel suo genere, raffigurata sulla bandiera nazionale.",
    // CZ
    "The Czech Republic, also called Czechia, is a landlocked Central European country celebrated for its medieval architecture, rich brewing tradition, and wealth of historic towns. Prague, the capital, served as an imperial seat of the Holy Roman Empire and remains one of the best-preserved Gothic and Baroque cities in Europe. Czechoslovakia peacefully dissolved into the Czech Republic and Slovakia in 1993, an event known as the Velvet Divorce.":
      "La Repubblica Ceca, chiamata anche Cechia, è un paese senza sbocco sul mare dell’Europa centrale, celebre per l’architettura medievale, la ricca tradizione birraria e le tante città storiche. La capitale, Praga, fu sede imperiale del Sacro Romano Impero ed è ancora oggi una delle città gotiche e barocche meglio conservate d’Europa. Nel 1993 la Cecoslovacchia si divise pacificamente in Repubblica Ceca e Slovacchia, un evento noto come «divorzio di velluto».",
    // DK
    "Denmark is a Nordic nation comprising the Jutland Peninsula and numerous islands, consistently ranking among the world's happiest and most prosperous countries. The Danish flag, the Dannebrog, is the oldest national flag still in use by an independent nation, dating to at least 1370. Denmark is a constitutional monarchy with a long maritime trading tradition, and its territories include Greenland, the world's largest island.":
      "La Danimarca è un paese nordico formato dalla penisola dello Jutland e da numerose isole, e figura sempre tra i paesi più felici e prosperi al mondo. La bandiera danese, il Dannebrog, è la più antica bandiera nazionale ancora in uso da parte di uno Stato indipendente: risale almeno al 1370. La Danimarca è una monarchia costituzionale con una lunga tradizione di commerci marittimi, e del regno fa parte anche la Groenlandia, l’isola più grande del mondo.",
    // EE
    "Estonia is one of the three Baltic states on the eastern shore of the Baltic Sea, having re-declared independence from the Soviet Union in 1991 as one of its first republics to do so. It rapidly transformed into one of the world's most digitally advanced societies, pioneering e-government, digital voting, and the concept of e-residency. Tallinn, the capital, has one of the best-preserved medieval old towns in all of Northern Europe.":
      "L’Estonia è uno dei tre Stati baltici, sulla sponda orientale del Mar Baltico; nel 1991 proclamò di nuovo l’indipendenza dall’Unione Sovietica, tra le prime repubbliche a farlo. In poco tempo è diventata una delle società più digitalizzate al mondo, pioniera dell’amministrazione digitale, del voto online e della residenza elettronica (e-residency). La capitale, Tallinn, ha uno dei centri storici medievali meglio conservati di tutto il Nord Europa.",
    // FI
    "Finland is a Nordic country bordering Sweden, Norway, and Russia, known for its vast forests, tens of thousands of lakes, and the spectacular aurora borealis. It was part of Sweden for more than five centuries before becoming a Russian Grand Duchy in 1809 and declaring independence in 1917. Finland consistently ranks at the very top of global happiness, education, and quality-of-life indices.":
      "La Finlandia è un paese nordico che confina con la Svezia, la Norvegia e la Russia, noto per le sue immense foreste, le decine di migliaia di laghi e le spettacolari aurore boreali. Fece parte della Svezia per più di cinque secoli, poi nel 1809 divenne un granducato russo e nel 1917 proclamò l’indipendenza. Nelle classifiche mondiali su felicità, istruzione e qualità della vita la Finlandia è sempre ai primissimi posti.",
    // FR
    "France is one of the world's most visited countries, attracting around 100 million foreign tourists annually, and a founding member of the European Union and a permanent member of the UN Security Council. It has been a major cultural, philosophical, and political force in Western civilization for centuries. Paris, the capital, is globally associated with art, fashion, gastronomy, the Eiffel Tower, and some of the world's greatest museums.":
      "La Francia è uno dei paesi più visitati al mondo, con circa 100 milioni di turisti stranieri all’anno; è tra i fondatori dell’Unione europea e membro permanente del Consiglio di sicurezza dell’ONU. Da secoli è una grande forza culturale, filosofica e politica della civiltà occidentale. La capitale, Parigi, è associata in tutto il mondo all’arte, alla moda, alla gastronomia, alla Torre Eiffel e ad alcuni dei più grandi musei del pianeta.",
    // DE
    "Germany is the most populous country in the European Union and the largest economy in Europe, known worldwide for its engineering, automotive industry, and precision manufacturing. Reunified in 1990 after four decades of division, Germany became a leading force in European politics and global trade. Berlin, the capital, is one of Europe's most culturally vibrant cities with a history that spans Prussian grandeur, division, and remarkable reunification.":
      "La Germania è il paese più popoloso dell’Unione europea e la prima economia d’Europa, nota in tutto il mondo per l’ingegneria, l’industria automobilistica e la manifattura di precisione. Riunificata nel 1990 dopo quattro decenni di divisione, è diventata una forza trainante della politica europea e del commercio mondiale. La capitale, Berlino, è una delle città più vivaci d’Europa dal punto di vista culturale, con una storia che va dai fasti prussiani alla divisione, fino a una straordinaria riunificazione.",
    // GR
    "Greece is widely regarded as the cradle of Western civilization, birthplace of democracy, Western philosophy, the Olympic Games, and significant foundations of modern literature and science. The country consists of a mountainous mainland peninsula and about 6,000 islands and islets, of which about 230 are inhabited. Athens, one of the world's oldest cities, has a recorded history of more than 3,400 years and is home to the ancient Acropolis.":
      "La Grecia è considerata la culla della civiltà occidentale: qui sono nati la democrazia, la filosofia occidentale e i Giochi olimpici, e qui affondano le radici di gran parte della letteratura e della scienza moderne. Il paese è formato da una penisola montuosa e da circa 6.000 isole e isolotti, di cui circa 230 abitati. Atene, una delle città più antiche del mondo, ha una storia documentata di oltre 3.400 anni ed è la città dell’antica Acropoli.",
    // HU
    "Hungary is a landlocked Central European country with a language unrelated to its Slavic and Germanic neighbors, belonging to the Finno-Ugric language family. Budapest, formed by the union of Buda and Pest in 1873, is often called the 'Paris of the East' for its grand boulevards, thermal baths, and ornate parliament building on the Danube. Hungary was a major power within the Austro-Hungarian Empire and joined the European Union in 2004.":
      "L’Ungheria è un paese senza sbocco sul mare dell’Europa centrale, con una lingua che non ha legami con quelle dei vicini slavi e germanici: appartiene alla famiglia ugro-finnica. Budapest, nata nel 1873 dall’unione di Buda e Pest, è spesso chiamata la «Parigi dell’Est» per i suoi grandi viali, le terme e il sontuoso palazzo del Parlamento sul Danubio. L’Ungheria fu una grande potenza all’interno dell’Impero austro-ungarico ed è entrata nell’Unione europea nel 2004.",
    // IS
    "Iceland is a Nordic island nation in the North Atlantic, the most sparsely populated country in Europe and one of the most geologically active places on Earth, home to active volcanoes, geysers, hot springs, and vast lava fields. Despite its position near the Arctic Circle, the Gulf Stream keeps its coastal areas relatively mild. Iceland's parliament, the Althing, founded in 930 AD, is often called the world's oldest parliament.":
      "L’Islanda è uno Stato insulare nordico nell’Atlantico settentrionale, il paese meno densamente popolato d’Europa e uno dei luoghi geologicamente più attivi della Terra, con vulcani attivi, geyser, sorgenti termali e vasti campi di lava. Pur trovandosi vicino al Circolo polare artico, la Corrente del Golfo mantiene le zone costiere relativamente miti. Il parlamento islandese, l’Althing, fondato nel 930 d.C., è spesso definito il più antico parlamento del mondo.",
    // IE
    "Ireland is an island nation in northwestern Europe known for its lush green landscapes, rich literary heritage from writers like Oscar Wilde and James Joyce, and vibrant Celtic culture. The island is divided between the Republic of Ireland and Northern Ireland, which is part of the United Kingdom. Ireland joined the European Economic Community in 1973 and has since become one of Europe's most prosperous economies, home to the European headquarters of many global technology companies.":
      "L’Irlanda è uno Stato insulare dell’Europa nord-occidentale, noto per i suoi verdissimi paesaggi, per la ricca tradizione letteraria di scrittori come Oscar Wilde e James Joyce e per la vivace cultura celtica. L’isola è divisa tra la Repubblica d’Irlanda e l’Irlanda del Nord, che fa parte del Regno Unito. L’Irlanda è entrata nella Comunità economica europea nel 1973 e da allora è diventata una delle economie più prospere d’Europa: qui hanno la sede europea molte grandi aziende tecnologiche internazionali.",
    // IT
    "Italy is a southern European country occupying the boot-shaped peninsula that reaches into the Mediterranean, together with the islands of Sicily and Sardinia. The heart of the ancient Roman Empire and the birthplace of the Renaissance, Italy has shaped Western art, architecture, music, and cuisine more than almost any other nation. It holds more UNESCO World Heritage Sites than any country on Earth, and Rome, the capital, completely surrounds the independent Vatican City. Italy unified into a single kingdom only in 1861.":
      "L’Italia è un paese dell’Europa meridionale che occupa la penisola a forma di stivale protesa nel Mediterraneo, insieme alle isole di Sicilia e Sardegna. Cuore dell’antico Impero romano e culla del Rinascimento, ha plasmato l’arte, l’architettura, la musica e la cucina occidentali come quasi nessun altro paese. Ha più siti patrimonio dell’UNESCO di qualunque altro paese al mondo, e la capitale, Roma, circonda completamente lo Stato indipendente della Città del Vaticano. L’Italia si è unita in un solo regno soltanto nel 1861.",
    // XK
    "Kosovo is one of the world's newest countries, having declared independence from Serbia in 2008 following a period of international administration after the 1998-99 conflict. It is recognized by over 100 UN member states and is a predominantly Albanian-populated territory with significant Serbian Orthodox cultural heritage, including medieval monasteries that are UNESCO World Heritage Sites. Pristina is its rapidly developing capital and largest city.":
      "Il Kosovo è uno dei paesi più giovani del mondo: ha proclamato l’indipendenza dalla Serbia nel 2008, dopo un periodo di amministrazione internazionale seguito al conflitto del 1998-99. È riconosciuto da oltre 100 Stati membri dell’ONU; la popolazione è in gran parte albanese, ma il paese custodisce anche un importante patrimonio culturale serbo-ortodosso, tra cui monasteri medievali patrimonio dell’UNESCO. Pristina è la capitale, in rapida crescita, e la città più grande.",
    // LV
    "Latvia is one of the three Baltic states, situated between Estonia and Lithuania on the eastern shore of the Baltic Sea. It regained independence from the Soviet Union in 1991 and joined both NATO and the European Union in 2004. Riga, the capital, is the largest city in the Baltic states and is renowned for its outstanding collection of Art Nouveau architecture — the highest concentration of such buildings in the world.":
      "La Lettonia è uno dei tre Stati baltici e si trova tra l’Estonia e la Lituania, sulla sponda orientale del Mar Baltico. Ha riconquistato l’indipendenza dall’Unione Sovietica nel 1991 ed è entrata sia nella NATO sia nell’Unione europea nel 2004. La capitale, Riga, è la città più grande dei paesi baltici ed è famosa per la sua straordinaria raccolta di edifici liberty (Art Nouveau): la più alta concentrazione al mondo.",
    // LI
    "Liechtenstein is a tiny doubly landlocked microstate in Central Europe nestled between Switzerland and Austria, and is one of only two countries in the world entirely surrounded by landlocked countries. Despite covering just 160 square kilometers, it has one of the world's highest per-capita incomes and is a significant international financial center. Liechtenstein is a constitutional monarchy ruled by the Prince of Liechtenstein and has no airport.":
      "Il Liechtenstein è un minuscolo microstato dell’Europa centrale, incastonato tra la Svizzera e l’Austria, doppiamente senza sbocco sul mare: è uno dei soli due paesi al mondo circondati interamente da paesi senza sbocco sul mare. Pur estendendosi su appena 160 chilometri quadrati, ha uno dei redditi pro capite più alti del mondo ed è un importante centro finanziario internazionale. Il Liechtenstein è una monarchia costituzionale retta dal principe del Liechtenstein e non ha un aeroporto.",
    // LT
    "Lithuania is the southernmost and largest of the three Baltic states and was historically the center of the Grand Duchy of Lithuania, one of the largest states in medieval Europe. It was the first Soviet republic to declare independence in 1990 and joined both NATO and the EU in 2004. Vilnius, the capital, is known for its remarkably well-preserved Baroque old town, a UNESCO World Heritage Site.":
      "La Lituania è il più meridionale e il più grande dei tre Stati baltici e fu il cuore del Granducato di Lituania, uno degli Stati più estesi dell’Europa medievale. Nel 1990 fu la prima repubblica sovietica a proclamare l’indipendenza, e nel 2004 è entrata sia nella NATO sia nell’UE. La capitale, Vilnius, è nota per il suo centro storico barocco straordinariamente ben conservato, patrimonio dell’UNESCO.",
    // LU
    "Luxembourg is a small landlocked grand duchy in Western Europe, bordered by Belgium, France, and Germany, and is one of the wealthiest countries in the world per capita. It hosts key European Union institutions and is a major center for European banking and finance. Despite its tiny size, Luxembourg has three official languages — Luxembourgish, French, and German — reflecting its position at the crossroads of European cultures.":
      "Il Lussemburgo è un piccolo granducato senza sbocco sul mare dell’Europa occidentale, confina con il Belgio, la Francia e la Germania ed è uno dei paesi più ricchi al mondo per reddito pro capite. Ospita importanti istituzioni dell’Unione europea ed è una grande piazza bancaria e finanziaria europea. Pur essendo così piccolo, ha tre lingue ufficiali (lussemburghese, francese e tedesco), segno della sua posizione al crocevia delle culture europee.",
    // MT
    "Malta is a small Mediterranean archipelago south of Sicily and one of the world's smallest and most densely populated countries. Its strategic location has made it a crossroads of civilizations for millennia, ruled by the Phoenicians, Romans, Arabs, Normans, Knights of St John, French, and British. The island has an extraordinary concentration of prehistoric temples, Baroque architecture, and ancient fortifications, and joined the EU in 2004.":
      "Malta è un piccolo arcipelago del Mediterraneo a sud della Sicilia e uno dei paesi più piccoli e densamente popolati del mondo. La sua posizione strategica l’ha resa per millenni un crocevia di civiltà, governata da fenici, romani, arabi, normanni, Cavalieri di San Giovanni, francesi e britannici. L’isola ha una concentrazione straordinaria di templi preistorici, architettura barocca e antiche fortificazioni, ed è entrata nell’UE nel 2004.",
    // MD
    "Moldova is a small landlocked country in Eastern Europe bordered by Romania and Ukraine, one of Europe's least visited yet historically fascinating nations. Gaining independence from the Soviet Union in 1991, it navigates the challenge of the breakaway region of Transnistria, which has functioned as a de facto separate state since 1990. Moldova has a long winemaking tradition stretching back thousands of years and is known for producing excellent wines.":
      "La Moldavia è un piccolo paese senza sbocco sul mare dell’Europa orientale; confina con la Romania e l’Ucraina ed è uno dei paesi meno visitati d’Europa, ma dalla storia affascinante. Indipendente dall’Unione Sovietica dal 1991, deve fare i conti con la regione separatista della Transnistria, che dal 1990 funziona di fatto come uno Stato a sé. La Moldavia ha una tradizione vinicola che risale a migliaia di anni fa ed è nota per i suoi ottimi vini.",
    // MC
    "Monaco is a tiny city-state on the French Riviera, the world's second-smallest country by area after Vatican City, and the most densely populated sovereign state in the world. Synonymous with luxury, it is home to the famous Monte Carlo Casino, the Formula One Monaco Grand Prix, and a high concentration of the world's wealthiest individuals. The Grimaldi family has ruled Monaco since 1297, making it one of the world's oldest ruling dynasties.":
      "Monaco è una minuscola città-Stato della Costa Azzurra, il secondo paese più piccolo del mondo per superficie dopo la Città del Vaticano e lo Stato sovrano più densamente popolato al mondo. Sinonimo di lusso, ospita il celebre Casinò di Monte Carlo, il Gran Premio di Monaco di Formula 1 e un gran numero delle persone più ricche del mondo. I Grimaldi regnano su Monaco dal 1297: è una delle dinastie regnanti più antiche del mondo.",
    // ME
    "Montenegro is a small Balkan nation on the Adriatic Sea that declared independence from the State Union of Serbia and Montenegro in 2006. Its name means 'Black Mountain' in Venetian, after the dark forests of Mount Lovćen. The country is known for its dramatic mountain landscape, medieval walled towns, and the stunning Bay of Kotor, sometimes described as Europe's southernmost fjord.":
      "Il Montenegro è un piccolo paese balcanico sull’Adriatico che nel 2006 ha proclamato l’indipendenza dall’Unione statale di Serbia e Montenegro. Il nome, in veneziano, significa «montagna nera», per le foreste scure del monte Lovćen. Il paese è noto per i suoi spettacolari paesaggi montani, i borghi medievali cinti da mura e le meravigliose Bocche di Cattaro, a volte descritte come il fiordo più meridionale d’Europa.",
    // NL
    "The Netherlands is a densely populated country in Western Europe famous for its flat landscape, extensive canal systems, windmills, tulip fields, and masters of Dutch Golden Age painting such as Rembrandt and Vermeer. A historically significant maritime and trading nation, the Netherlands built a major colonial empire during its 17th-century Golden Age. Amsterdam is the constitutional capital while The Hague is the seat of government and home to the International Court of Justice.":
      "I Paesi Bassi sono un paese densamente popolato dell’Europa occidentale, famoso per il paesaggio pianeggiante, la fitta rete di canali, i mulini a vento, i campi di tulipani e i maestri della pittura del Secolo d’oro olandese come Rembrandt e Vermeer. Grande potenza marittima e commerciale, nel suo Secolo d’oro, il Seicento, costruì un vasto impero coloniale. Amsterdam è la capitale secondo la Costituzione, mentre L’Aia è la sede del governo e della Corte internazionale di giustizia.",
    // MK
    "North Macedonia is a small landlocked country in the southern Balkans that was part of Yugoslavia until 1991. A prolonged dispute with Greece over the use of the name 'Macedonia' was resolved in 2019 when it officially became the Republic of North Macedonia. Skopje, the capital, was largely destroyed by a devastating earthquake in 1963 and was rebuilt over subsequent decades, and is home to one of the largest and oldest bazaars in the Balkans.":
      "La Macedonia del Nord è un piccolo paese senza sbocco sul mare dei Balcani meridionali che fino al 1991 faceva parte della Jugoslavia. Una lunga disputa con la Grecia sull’uso del nome «Macedonia» si è risolta nel 2019, quando il paese è diventato ufficialmente Repubblica della Macedonia del Nord. La capitale, Skopje, fu in gran parte distrutta da un terribile terremoto nel 1963 e ricostruita nei decenni successivi; ospita uno dei bazar più grandi e antichi dei Balcani.",
    // NO
    "Norway is a Nordic country occupying the western part of the Scandinavian Peninsula, famous for its dramatic fjords, the aurora borealis, the midnight sun, and a remarkably high standard of living. The country manages one of the world's largest sovereign wealth funds, generated from its offshore oil and gas revenues. Norway has a strong tradition of international peacekeeping and humanitarian aid and consistently ranks among the best countries in the world for human development.":
      "La Norvegia è un paese nordico che occupa la parte occidentale della penisola scandinava, famoso per i suoi spettacolari fiordi, l’aurora boreale, il sole di mezzanotte e un tenore di vita altissimo. Gestisce uno dei più grandi fondi sovrani del mondo, alimentato dai proventi del petrolio e del gas estratti in mare. La Norvegia ha una forte tradizione di missioni di pace e aiuti umanitari internazionali ed è sempre tra i primi paesi al mondo per sviluppo umano.",
    // PL
    "Poland is one of the largest countries in Central Europe, with a turbulent history shaped by centuries of partition and occupation by neighboring empires. Warsaw, the capital, was almost entirely destroyed during World War II and was painstakingly rebuilt by its citizens, with the historic center now a UNESCO World Heritage Site. Poland joined NATO in 1999 and the European Union in 2004 and has become one of Europe's fastest-growing economies.":
      "La Polonia è uno dei paesi più grandi dell’Europa centrale, con una storia travagliata, segnata da secoli di spartizioni e occupazioni da parte degli imperi vicini. La capitale, Varsavia, fu quasi completamente distrutta durante la seconda guerra mondiale e ricostruita con pazienza dai suoi abitanti; oggi il centro storico è patrimonio dell’UNESCO. La Polonia è entrata nella NATO nel 1999 e nell’Unione europea nel 2004, ed è diventata una delle economie a più rapida crescita d’Europa.",
    // PT
    "Portugal occupies the southwestern tip of continental Europe and was once the center of one of history's most far-reaching maritime empires. Portuguese navigators in the 15th and 16th centuries opened sea routes to Africa, Asia, and the Americas, fundamentally reshaping global trade. Today Portugal is known for its fado music, azulejo tilework, pastel de nata custard tarts, port wine, and is one of the oldest nation-states in Europe.":
      "Il Portogallo occupa l’estremità sud-occidentale dell’Europa continentale e fu il centro di uno degli imperi marittimi più vasti della storia. Nel XV e XVI secolo i navigatori portoghesi aprirono le rotte marittime verso l’Africa, l’Asia e le Americhe, cambiando per sempre il commercio mondiale. Oggi il Portogallo è noto per il fado, le piastrelle decorate (azulejos), i pastéis de nata (tortine alla crema), il vino Porto, ed è uno degli Stati nazionali più antichi d’Europa.",
    // RO
    "Romania is a country at the intersection of Central, Eastern, and Southeastern Europe, home to the legendary Transylvania region, the Carpathian Mountains, and the biodiverse Danube Delta. The country emerged dramatically from communist rule in December 1989, when Nicolae Ceaușescu's government was overthrown in the only violent revolution of the Eastern Bloc's 1989 wave. Romania joined the EU in 2007 and is known for its medieval citadels, painted monasteries of Bucovina, and unique folk traditions.":
      "La Romania si trova all’incrocio tra Europa centrale, orientale e sud-orientale, ed è la terra della leggendaria Transilvania, dei Carpazi e del delta del Danubio, ricchissimo di biodiversità. Il paese uscì in modo drammatico dal regime comunista nel dicembre 1989, quando il governo di Nicolae Ceaușescu fu rovesciato: fu l’unica rivoluzione violenta dell’ondata del 1989 nel blocco orientale. La Romania è entrata nell’UE nel 2007 ed è nota per le cittadelle medievali, i monasteri dipinti della Bucovina e tradizioni popolari uniche.",
    // RU
    "Russia is the world's largest country by land area, spanning eleven time zones and stretching from Eastern Europe across northern Asia to the Pacific Ocean. Moscow, the capital, is one of Europe's largest cities and a major global political, economic, and cultural center. Russia has an extraordinarily rich literary and artistic heritage, with writers like Tolstoy and Dostoevsky, composers like Tchaikovsky and Stravinsky, and a deep tradition of classical ballet.":
      "La Russia è il paese più grande del mondo per superficie: si estende su undici fusi orari, dall’Europa orientale attraverso l’Asia settentrionale fino all’oceano Pacifico. La capitale, Mosca, è una delle città più grandi d’Europa e un importante centro politico, economico e culturale a livello mondiale. La Russia ha un patrimonio letterario e artistico straordinariamente ricco, con scrittori come Tolstoj e Dostoevskij, compositori come Čajkovskij e Stravinskij e una profonda tradizione di balletto classico.",
    // SM
    "San Marino is a landlocked microstate entirely surrounded by Italy, and according to tradition was founded in 301 AD, making it the world's oldest republic still in existence. Its territory consists of the slopes of Mount Titano, topped by three medieval fortified towers that have overlooked the surrounding Italian plain for centuries. Despite being completely surrounded by Italian territory, San Marino maintains its own government, passport, and distinct national identity.":
      "San Marino è un microstato senza sbocco sul mare circondato interamente dall’Italia; secondo la tradizione fu fondato nel 301 d.C., il che ne fa la più antica repubblica del mondo ancora esistente. Il suo territorio occupa le pendici del monte Titano, sormontato da tre torri medievali fortificate che da secoli dominano la pianura italiana circostante. Pur essendo circondato da ogni lato dal territorio italiano, San Marino ha un proprio governo, un proprio passaporto e una spiccata identità nazionale.",
    // RS
    "Serbia is a landlocked Balkan country that was historically the dominant republic within the former Yugoslavia. Belgrade, the capital, sits at the confluence of the Sava and Danube rivers and has been an important regional hub for thousands of years — it has been destroyed and rebuilt more than 40 times in its history. Serbia is known for its vibrant music scene, including the Exit Festival, and a rich Eastern Orthodox Christian heritage with important medieval monasteries.":
      "La Serbia è un paese balcanico senza sbocco sul mare che storicamente era la repubblica dominante dell’ex Jugoslavia. La capitale, Belgrado, sorge alla confluenza della Sava e del Danubio ed è un importante crocevia della regione da migliaia di anni: nel corso della sua storia è stata distrutta e ricostruita più di 40 volte. La Serbia è nota per la sua vivace scena musicale, con festival come l’EXIT, e per un ricco patrimonio cristiano ortodosso, con importanti monasteri medievali.",
    // SK
    "Slovakia is a landlocked Central European country sharing borders with Austria, Czech Republic, Hungary, Poland, and Ukraine. It was joined with the Czech Republic in Czechoslovakia until the two nations amicably separated in 1993 in the Velvet Divorce. Bratislava, the capital, is the only national capital that borders two other countries, Austria and Hungary, and lies less than 60 kilometers from Vienna.":
      "La Slovacchia è un paese senza sbocco sul mare dell’Europa centrale che confina con l’Austria, la Repubblica Ceca, l’Ungheria, la Polonia e l’Ucraina. Fu unita alla Repubblica Ceca nella Cecoslovacchia finché, nel 1993, i due paesi si separarono amichevolmente con il «divorzio di velluto». La capitale, Bratislava, è l’unica capitale nazionale che confina con due altri paesi, l’Austria e l’Ungheria, e dista meno di 60 chilometri da Vienna.",
    // SI
    "Slovenia is one of the smallest and most prosperous countries in Central Europe, known for its alpine terrain, pristine lakes, medieval old towns, and remarkable biodiversity packed into a small area. It was the first former Yugoslav republic to join the European Union in 2004. Lake Bled, with its island church and clifftop castle reflected in turquoise glacial waters, is one of Europe's most photographed and widely recognized landscapes.":
      "La Slovenia è uno dei paesi più piccoli e prosperi dell’Europa centrale, noto per le montagne alpine, i laghi incontaminati, i centri storici medievali e una straordinaria biodiversità concentrata in poco spazio. Nel 2004 è stata la prima ex repubblica jugoslava a entrare nell’Unione europea. Il lago di Bled, con la chiesetta sull’isola e il castello a picco sulla roccia che si specchiano nelle acque glaciali color turchese, è uno dei paesaggi più fotografati e riconoscibili d’Europa.",
    // ES
    "Spain is the second-largest country in the European Union by area, situated on the Iberian Peninsula with additional territory in the Canary Islands, Balearic Islands, and two cities on the North African coast. It has a rich cultural heritage blending Roman, Moorish, and Christian traditions, visible in its architecture, art, cuisine, and festivals. Spain has more UNESCO World Heritage Sites than almost any other country and is one of the world's most visited nations.":
      "La Spagna è il secondo paese più grande dell’Unione europea per superficie: occupa gran parte della penisola iberica e comprende anche le isole Canarie, le Baleari e due città sulla costa nordafricana. Ha un ricco patrimonio culturale che fonde tradizioni romane, moresche e cristiane, visibili nell’architettura, nell’arte, nella cucina e nelle feste. La Spagna ha più siti patrimonio dell’UNESCO di quasi ogni altro paese ed è una delle mete più visitate al mondo.",
    // SE
    "Sweden is the largest country in Northern Europe and is known for its progressive social model, high standard of living, and a long tradition of neutrality, which it set aside to join NATO in 2024. It is home to the Nobel Prizes, awarded each year in Stockholm (the Peace Prize in Oslo), and has produced globally influential exports including IKEA, Spotify, Volvo, ABBA, and a remarkable tradition of children's literature. Sweden joined the European Union in 1995 and has one of the world's highest rates of gender equality.":
      "La Svezia è il paese più grande del Nord Europa ed è nota per il suo modello sociale progressista, l’alto tenore di vita e una lunga tradizione di neutralità, che ha abbandonato per entrare nella NATO nel 2024. È la patria dei premi Nobel, consegnati ogni anno a Stoccolma (il Nobel per la pace a Oslo), e ha dato al mondo prodotti di grande successo come IKEA, Spotify, Volvo e gli ABBA, oltre a una straordinaria tradizione di letteratura per ragazzi. La Svezia è entrata nell’Unione europea nel 1995 ed è tra i paesi al mondo con la maggiore parità di genere.",
    // CH
    "Switzerland is a landlocked country in Central Europe famous for its stunning alpine scenery, precision watchmaking, chocolate, cheese, and centuries of political neutrality. The Swiss Confederation, traditionally dated to 1291, is one of the world's oldest federations and has maintained armed neutrality in European conflicts since 1815. Switzerland is home to the International Red Cross (founded there in 1863), numerous United Nations agencies, and has four official national languages: German, French, Italian, and Romansh.":
      "La Svizzera è un paese senza sbocco sul mare dell’Europa centrale, famoso per i suoi splendidi paesaggi alpini, l’orologeria di precisione, il cioccolato, il formaggio e secoli di neutralità politica. La Confederazione svizzera, che per tradizione risale al 1291, è una delle federazioni più antiche del mondo e dal 1815 mantiene una neutralità armata nei conflitti europei. In Svizzera hanno sede la Croce Rossa internazionale (fondata qui nel 1863) e numerose agenzie delle Nazioni Unite, e le lingue nazionali ufficiali sono quattro: tedesco, francese, italiano e romancio.",
    // UA
    "Ukraine is the largest country situated entirely within Europe, a vast nation with a rich agricultural tradition — it was once called the 'breadbasket of Europe' — and significant mineral and industrial resources. Kyiv, one of Eastern Europe's oldest and most historic cities, was the capital of the medieval Kyivan Rus state, a major cultural and political center of early medieval Europe. Ukraine declared independence from the Soviet Union in 1991 and has resisted a full-scale Russian invasion since 2022.":
      "L’Ucraina è il paese più grande che si trovi interamente in Europa: una vasta nazione con una ricca tradizione agricola (un tempo era chiamata il «granaio d’Europa») e importanti risorse minerarie e industriali. Kiev, una delle città più antiche e ricche di storia dell’Europa orientale, fu la capitale della Rus’ di Kiev, lo Stato medievale che fu un grande centro culturale e politico dell’Europa altomedievale. L’Ucraina ha proclamato l’indipendenza dall’Unione Sovietica nel 1991 e dal 2022 resiste a un’invasione russa su vasta scala.",
    // GB
    "The United Kingdom consists of four constituent nations — England, Scotland, Wales, and Northern Ireland — and was historically the center of the world's largest empire, covering approximately a quarter of Earth's land surface at its peak. London, the capital, is one of the world's leading financial, cultural, and political cities, home to institutions from the British Museum to the Houses of Parliament. The UK is a founding member of NATO and a permanent member of the UN Security Council.":
      "Il Regno Unito è formato da quattro nazioni costitutive (Inghilterra, Scozia, Galles e Irlanda del Nord) e fu il centro del più grande impero della storia, che al suo apice copriva circa un quarto delle terre emerse. La capitale, Londra, è una delle principali città del mondo in campo finanziario, culturale e politico, sede di istituzioni che vanno dal British Museum al Palazzo di Westminster. Il Regno Unito è tra i fondatori della NATO ed è membro permanente del Consiglio di sicurezza dell’ONU.",
    // VA
    "Vatican City is the world's smallest internationally recognized country, an independent city-state entirely within Rome covering just 44 hectares. It serves as the headquarters of the Roman Catholic Church and the residence of the Pope, giving this tiny territory immense religious significance for over 1.3 billion Catholics worldwide. Vatican City is home to St Peter's Basilica, the Sistine Chapel with Michelangelo's famous ceiling fresco, and some of the world's most important art and historical collections.":
      "La Città del Vaticano è il paese più piccolo del mondo tra quelli riconosciuti a livello internazionale: una città-Stato indipendente, interamente all’interno di Roma, che si estende su appena 44 ettari. È la sede della Chiesa cattolica e la residenza del papa, e per questo un territorio così minuscolo ha un’importanza religiosa immensa per oltre 1,3 miliardi di cattolici nel mondo. In Vaticano si trovano la basilica di San Pietro, la Cappella Sistina con il celebre affresco della volta di Michelangelo e alcune delle collezioni d’arte e di storia più importanti del mondo.",
    // DZ
    "Algeria is the largest country in Africa and in the Arab world by area, located in North Africa with a Mediterranean coastline in the north and the Sahara Desert covering more than four-fifths of its territory. The country gained independence from France in 1962 after a long and costly eight-year independence war. Algeria has significant oil and natural gas reserves, and its capital Algiers — known as 'Alger la Blanche' (Algiers the White) — is one of North Africa's most striking cities.":
      "L’Algeria è il paese più grande dell’Africa e del mondo arabo per superficie: si trova in Nordafrica, con una costa mediterranea a nord, mentre il deserto del Sahara copre più dei quattro quinti del suo territorio. Il paese ottenne l’indipendenza dalla Francia nel 1962, dopo una lunga e sanguinosa guerra d’indipendenza durata otto anni. L’Algeria possiede importanti riserve di petrolio e gas naturale, e la capitale Algeri, detta «Alger la Blanche» (Algeri la Bianca), è una delle città più suggestive del Nordafrica.",
    // AO
    "Angola is a large country on the southwestern coast of Africa, rich in oil, diamonds, and other natural resources. It was under Portuguese rule for about four centuries before gaining independence in 1975, which was immediately followed by a devastating civil war that lasted until 2002. Luanda, the capital, grew rapidly into one of Africa's most expensive cities due to the oil boom, though the country's wealth remains very unevenly distributed.":
      "L’Angola è un grande paese sulla costa sud-occidentale dell’Africa, ricco di petrolio, diamanti e altre risorse naturali. Fu sotto il dominio portoghese per circa quattro secoli prima di ottenere l’indipendenza nel 1975, a cui seguì subito una devastante guerra civile durata fino al 2002. La capitale, Luanda, grazie al boom del petrolio è diventata in fretta una delle città più care dell’Africa, anche se la ricchezza del paese resta distribuita in modo molto diseguale.",
    // BJ
    "Benin is a small West African nation historically home to the powerful Kingdom of Dahomey, known for its sophisticated military, its all-female royal regiment called the Agojie, and its significant role in the Atlantic slave trade. The country is considered the birthplace of Vodun (Voodoo) religion, which spread to Haiti and other parts of the Americas through the slave trade. Benin was renamed from the Republic of Dahomey in 1975.":
      "Il Benin è un piccolo paese dell’Africa occidentale che in passato ospitava il potente Regno del Dahomey, noto per il suo esercito ben organizzato, per il reggimento reale composto solo da donne, le Agojie, e per il suo ruolo di rilievo nella tratta atlantica degli schiavi. Il paese è considerato la culla del vodun (vudù), una religione che con la tratta degli schiavi si diffuse ad Haiti e in altre parti delle Americhe. Fino al 1975 si chiamava Repubblica del Dahomey.",
    // BW
    "Botswana is a landlocked country in Southern Africa that has undergone one of history's most remarkable development transformations, going from one of Africa's poorest nations at independence in 1966 to a middle-income country driven by diamond mining and stable governance. It is home to the Okavango Delta, one of the world's largest inland deltas, which floods seasonally to create an extraordinary wildlife-rich oasis in the Kalahari Desert. Botswana has maintained democratic governance since independence.":
      "Il Botswana è un paese senza sbocco sul mare dell’Africa australe che ha vissuto una delle trasformazioni più straordinarie della storia: da uno dei paesi più poveri dell’Africa al momento dell’indipendenza, nel 1966, è diventato un paese a reddito medio grazie all’estrazione di diamanti e a un governo stabile. Qui si trova il delta dell’Okavango, uno dei più grandi delta interni del mondo, che si allaga ogni anno creando nel deserto del Kalahari un’oasi straordinariamente ricca di fauna. Dall’indipendenza il Botswana è sempre rimasto una democrazia.",
    // BF
    "Burkina Faso is a landlocked West African country with a rich tradition of art, music, and film despite being one of the world's least economically developed nations. It was formerly known as Upper Volta before being renamed in 1984 to mean 'Land of Incorruptible People' in two local languages. The country hosts FESPACO, one of Africa's most prestigious film and television festivals, held every two years in the capital Ouagadougou.":
      "Il Burkina Faso è un paese senza sbocco sul mare dell’Africa occidentale con una ricca tradizione artistica, musicale e cinematografica, pur essendo uno dei paesi economicamente meno sviluppati del mondo. Un tempo si chiamava Alto Volta; nel 1984 prese il nome attuale, che in due lingue locali significa «terra degli uomini integri». Il paese ospita il FESPACO, uno dei festival di cinema e televisione più prestigiosi dell’Africa, che si tiene ogni due anni nella capitale, Ouagadougou.",
    // BI
    "Burundi is one of Africa's smallest and most densely populated countries, a landlocked nation in the Great Rift Valley of Central Africa. It shares significant ethnic, linguistic, and cultural ties with Rwanda to the north. Despite having fertile agricultural land and a beautiful landscape of hills and lakes overlooking Lake Tanganyika, Burundi is consistently ranked among the world's least developed nations.":
      "Il Burundi è uno dei paesi più piccoli e densamente popolati dell’Africa: un paese senza sbocco sul mare nella Rift Valley, in Africa centrale. Ha forti legami etnici, linguistici e culturali con il Ruanda, a nord. Nonostante le terre fertili e un bel paesaggio di colline e laghi affacciato sul lago Tanganica, il Burundi figura sempre tra i paesi meno sviluppati del mondo.",
    // CM
    "Cameroon is located at the junction of West and Central Africa and is often called 'Africa in miniature' for its extraordinary geographical and cultural diversity, encompassing Atlantic beaches, volcanic mountains, savanna grasslands, tropical rainforests, and the Saharan fringes. The country has over 250 ethnic groups and was formerly divided between British and French colonial administration. Yaoundé is the political capital while Douala is the main port city and economic hub.":
      "Il Camerun si trova all’incrocio tra Africa occidentale e Africa centrale ed è spesso chiamato «l’Africa in miniatura» per la sua straordinaria varietà geografica e culturale: spiagge atlantiche, montagne vulcaniche, savane, foreste pluviali tropicali e le propaggini del Sahara. Il paese conta oltre 250 gruppi etnici e un tempo era diviso tra amministrazione coloniale britannica e francese. Yaoundé è la capitale politica, mentre Douala è il porto principale e il cuore economico.",
    // CV
    "Cape Verde is an archipelago of ten volcanic islands in the central Atlantic Ocean, located about 570 kilometers off the coast of West Africa. The islands had no indigenous population and were uninhabited until Portuguese colonization in the 15th century. Cape Verde is known internationally for its distinctive morna music, associated with the legendary singer Cesária Évora, and has developed a stable democratic government and relatively strong economy for a small island nation.":
      "Capo Verde è un arcipelago di dieci isole vulcaniche nell’oceano Atlantico centrale, a circa 570 chilometri dalla costa dell’Africa occidentale. Le isole non avevano una popolazione indigena e rimasero disabitate fino alla colonizzazione portoghese, nel XV secolo. Capo Verde è noto nel mondo per la morna, una musica inconfondibile legata alla leggendaria cantante Cesária Évora, e ha costruito una democrazia stabile e un’economia relativamente solida per un piccolo Stato insulare.",
    // CF
    "The Central African Republic is a landlocked country in Central Africa, one of the world's least developed and most sparsely populated nations despite having significant timber, diamond, gold, and uranium resources. Bangui, the capital, sits on the Ubangi River which forms the border with the Democratic Republic of the Congo. The country has experienced persistent political instability and armed conflict since independence from France in 1960.":
      "La Repubblica Centrafricana è un paese senza sbocco sul mare dell’Africa centrale, uno dei meno sviluppati e meno densamente popolati del mondo, pur avendo importanti risorse di legname, diamanti, oro e uranio. La capitale, Bangui, sorge sul fiume Ubangi, che segna il confine con la RD Congo. Dall’indipendenza dalla Francia, nel 1960, il paese vive una continua instabilità politica e conflitti armati.",
    // TD
    "Chad is the fifth-largest country in Africa, a vast landlocked nation spanning from the Sahara Desert in the north — where the Tibesti Mountains contain dramatic desert landscapes — to tropical savannas and wetlands in the south. Lake Chad, which gives the country its name, was once one of Africa's largest lakes but has shrunk dramatically since the 1960s due to drought and agricultural water use. Chad is among the world's most remote and least developed countries.":
      "Il Ciad è il quinto paese più grande dell’Africa, un vasto paese senza sbocco sul mare che va dal deserto del Sahara a nord, dove i monti del Tibesti offrono spettacolari paesaggi desertici, fino alle savane tropicali e alle zone umide del sud. Il lago Ciad, che dà il nome al paese, un tempo era uno dei laghi più grandi dell’Africa, ma dagli anni Sessanta si è ridotto drasticamente a causa della siccità e dell’uso dell’acqua per l’agricoltura. Il Ciad è tra i paesi più isolati e meno sviluppati del mondo.",
    // KM
    "Comoros is a small archipelago nation in the Indian Ocean between northern Madagascar and the coast of Mozambique, consisting of three main volcanic islands. It is one of the world's smallest and least developed nations and has experienced remarkable political instability since gaining independence from France in 1975. The Comoros islands are a major global producer of ylang-ylang, an essential oil widely used in the fragrance and cosmetics industry.":
      "Le Comore sono un piccolo arcipelago dell’oceano Indiano tra il nord del Madagascar e la costa del Mozambico, formato da tre isole vulcaniche principali. Sono uno dei paesi più piccoli e meno sviluppati del mondo e, dall’indipendenza dalla Francia nel 1975, hanno vissuto un’instabilità politica fuori dal comune. Le isole Comore sono tra i maggiori produttori mondiali di ylang-ylang, un olio essenziale molto usato in profumeria e nella cosmetica.",
    // CG
    "The Republic of the Congo, sometimes called Congo-Brazzaville, is a Central African country along the Congo River, distinct from the much larger Democratic Republic of the Congo across the water. It gained independence from France in 1960 and has significant offshore oil reserves. Its capital Brazzaville sits directly across the Congo River from Kinshasa, making them the world's closest pair of capital cities apart from Rome and Vatican City, visible to each other across the water.":
      "La Repubblica del Congo, a volte chiamata Congo-Brazzaville, è un paese dell’Africa centrale lungo il fiume Congo, da non confondere con la ben più grande RD Congo sull’altra sponda. Ha ottenuto l’indipendenza dalla Francia nel 1960 e possiede importanti giacimenti di petrolio in mare. La capitale, Brazzaville, si trova proprio di fronte a Kinshasa, sull’altra riva del fiume Congo: a parte Roma e la Città del Vaticano, sono le due capitali più vicine del mondo, e l’una si vede dall’altra attraverso il fiume.",
    // CD
    "The Democratic Republic of the Congo is the second-largest country in Africa and home to the Congo Rainforest, the world's second-largest tropical rainforest, sometimes called the 'lungs of Africa.' The country has extraordinary mineral wealth, including the majority of the world's cobalt reserves along with significant coltan, diamonds, and gold, though this has been a persistent source of conflict. Kinshasa is one of the most populous cities in Africa.":
      "La RD Congo è il secondo paese più grande dell’Africa e ospita la foresta pluviale del Congo, la seconda foresta tropicale più estesa del mondo, a volte chiamata il «polmone dell’Africa». Il paese ha una straordinaria ricchezza mineraria, tra cui la maggior parte delle riserve mondiali di cobalto e grandi quantità di coltan, diamanti e oro, che però sono da sempre una fonte di conflitti. Kinshasa è una delle città più popolose dell’Africa.",
    // CI
    "Côte d'Ivoire (Ivory Coast) is the world's largest producer of cocoa beans, supplying around 40 per cent of the global supply, and is a major economic hub in West Africa. It has two capitals: Yamoussoukro, the official political capital home to the enormous Basilica of Our Lady of Peace, and Abidjan, the economic and commercial center. The country has a diverse cultural heritage and significant mineral resources.":
      "La Costa d’Avorio è il primo produttore mondiale di fave di cacao, con circa il 40% dell’offerta globale, ed è un importante polo economico dell’Africa occidentale. Ha due capitali: Yamoussoukro, la capitale politica ufficiale, dove sorge l’immensa basilica di Nostra Signora della Pace, e Abidjan, il centro economico e commerciale. Il paese ha un patrimonio culturale molto vario e importanti risorse minerarie.",
    // DJ
    "Djibouti is a tiny nation at the Horn of Africa where the Red Sea meets the Gulf of Aden, occupying one of the world's most strategically important maritime chokepoints. This location has made it home to multiple foreign military bases — American, French, Chinese, Japanese, and Italian — a unique concentration for such a small country. Despite limited natural resources, Djibouti generates significant revenue from port services and serves as the main trade gateway for landlocked Ethiopia.":
      "Gibuti è un piccolissimo paese del Corno d’Africa, dove il Mar Rosso incontra il golfo di Aden, affacciato su uno dei passaggi marittimi più strategici del mondo. Per questa posizione ospita diverse basi militari straniere (statunitensi, francesi, cinesi, giapponesi e italiane), una concentrazione unica per un paese così piccolo. Pur avendo poche risorse naturali, Gibuti ricava entrate importanti dai servizi portuali ed è la principale porta commerciale dell’Etiopia, che non ha sbocco sul mare.",
    // EG
    "Egypt is a transcontinental country spanning northeastern Africa and the Sinai Peninsula of Asia, home to one of the world's oldest and most influential civilizations, which flourished for over 3,000 years along the Nile River. The country is home to iconic ancient monuments including the Pyramids of Giza, whose Great Pyramid is the only surviving wonder of the ancient world, and the Sphinx. Egypt controls the Suez Canal, one of the world's most strategically vital shipping routes, connecting the Mediterranean and Red Seas.":
      "L’Egitto è un paese transcontinentale che comprende l’Africa nord-orientale e la penisola asiatica del Sinai, e fu la culla di una delle civiltà più antiche e influenti del mondo, fiorita per oltre 3.000 anni lungo il Nilo. Qui si trovano monumenti antichi celebri in tutto il mondo, come le piramidi di Giza, la cui Grande Piramide è l’unica delle sette meraviglie del mondo antico giunta fino a noi, e la Sfinge. L’Egitto controlla il canale di Suez, una delle rotte marittime più strategiche del mondo, che collega il Mediterraneo e il Mar Rosso.",
    // GQ
    "Equatorial Guinea is the only African country with Spanish as an official language, a legacy of its history as a Spanish territory. It consists of a mainland region called Río Muni and several islands including Bioko, home to Malabo, the capital until the government moved it to mainland Ciudad de la Paz in 2026. The discovery of significant offshore oil deposits in the 1990s dramatically increased national income, though wealth distribution remains highly unequal among the population.":
      "La Guinea Equatoriale è l’unico paese africano che ha lo spagnolo come lingua ufficiale, eredità del suo passato di territorio spagnolo. È formata da una regione continentale, il Río Muni, e da diverse isole, tra cui Bioko, dove si trova Malabo, la capitale fino al 2026, quando il governo l’ha trasferita a Ciudad de la Paz, sul continente. La scoperta di grandi giacimenti di petrolio in mare negli anni Novanta ha fatto crescere enormemente il reddito nazionale, ma la ricchezza resta distribuita in modo molto diseguale tra la popolazione.",
    // ER
    "Eritrea is a small nation on the Horn of Africa with a long Red Sea coastline, bordering Sudan, Ethiopia, and Djibouti. It gained independence from Ethiopia in 1993 following a 30-year independence war. The country has nine officially recognized ethnic groups and maintains a mandatory national service program. Its port city of Massawa and capital Asmara feature distinctive Italian colonial architecture, and Asmara's modernist buildings are a UNESCO World Heritage Site.":
      "L’Eritrea è un piccolo paese del Corno d’Africa con una lunga costa sul Mar Rosso; confina con il Sudan, l’Etiopia e Gibuti. Ha ottenuto l’indipendenza dall’Etiopia nel 1993, dopo una guerra d’indipendenza durata 30 anni. Il paese riconosce ufficialmente nove gruppi etnici e mantiene un servizio nazionale obbligatorio. La città portuale di Massaua e la capitale Asmara hanno un’inconfondibile architettura coloniale italiana, e gli edifici modernisti di Asmara sono patrimonio dell’UNESCO.",
    // SZ
    "Eswatini (formerly Swaziland, renamed in 2018) is a small landlocked kingdom in Southern Africa almost entirely surrounded by South Africa. It is one of the world's last remaining absolute monarchies, ruled by King Mswati III. The country is known for its colorful cultural traditions, including the annual Umhlanga (Reed Dance) ceremony and the Incwala first fruits festival.":
      "L’Eswatini (fino al 2018 Swaziland) è un piccolo regno senza sbocco sul mare dell’Africa australe, quasi interamente circondato dal Sudafrica. È una delle ultime monarchie assolute rimaste al mondo, governata dal re Mswati III. Il paese è noto per le sue tradizioni culturali piene di colore, tra cui la cerimonia annuale dell’Umhlanga (la danza delle canne) e l’Incwala, la festa delle primizie.",
    // ET
    "Ethiopia is one of the world's oldest nations and kept its independence through the European scramble for Africa, defeating Italy at the Battle of Adwa in 1896, though Italy occupied it from 1936 to 1941. It is the second most populous country in Africa and the most populous landlocked country in the world. Ethiopia is widely considered the birthplace of coffee and is home to some of humanity's earliest known fossil remains, including the famous 'Lucy' skeleton discovered in 1974.":
      "L’Etiopia è una delle nazioni più antiche del mondo e mantenne l’indipendenza durante la spartizione europea dell’Africa, sconfiggendo l’Italia nella battaglia di Adua nel 1896, anche se l’Italia la occupò dal 1936 al 1941. È il secondo paese più popoloso dell’Africa e il paese senza sbocco sul mare più popoloso del mondo. L’Etiopia è considerata la patria del caffè e custodisce alcuni dei più antichi fossili umani conosciuti, tra cui il celebre scheletro di «Lucy», scoperto nel 1974.",
    // GA
    "Gabon is a Central African country on the Atlantic coast known for its exceptional tropical rainforest, which covers more than 85% of its territory and is home to forest elephants, gorillas, chimpanzees, and the world's largest population of mandrills. The country has significant offshore oil reserves and manganese deposits, making it one of the more prosperous nations in sub-Saharan Africa. Gabon has committed to protecting large portions of its territory in national parks.":
      "Il Gabon è un paese dell’Africa centrale sulla costa atlantica, noto per la sua straordinaria foresta pluviale tropicale, che copre oltre l’85% del territorio e ospita elefanti di foresta, gorilla, scimpanzé e la più grande popolazione di mandrilli del mondo. Il paese ha importanti riserve di petrolio in mare e giacimenti di manganese, che ne fanno uno dei paesi più prosperi dell’Africa subsahariana. Il Gabon si è impegnato a proteggere ampie parti del suo territorio con parchi nazionali.",
    // GM
    "Gambia is the smallest country on mainland Africa, a narrow strip of land less than 50 kilometers wide that follows the Gambia River inland for more than 300 kilometers, almost entirely surrounded by Senegal. The Gambia River region was a significant area for the Atlantic slave trade. Today the country is known for its abundant birdlife, attracting birdwatchers from across Europe, and the Kunta Kinteh Island, a UNESCO World Heritage Site connected to the history of slavery.":
      "Il Gambia è il paese più piccolo dell’Africa continentale: una stretta striscia di terra larga meno di 50 chilometri che segue il fiume Gambia nell’entroterra per oltre 300 chilometri, quasi interamente circondata dal Senegal. La regione del fiume Gambia ebbe un ruolo importante nella tratta atlantica degli schiavi. Oggi il paese è noto per la ricchezza di uccelli, che attira birdwatcher da tutta Europa, e per l’isola di Kunta Kinteh, patrimonio dell’UNESCO legato alla storia della schiavitù.",
    // GH
    "Ghana was the first sub-Saharan African country to gain independence from colonial rule, achieving it in 1957 under Kwame Nkrumah, inspiring independence movements across the continent. Known during the colonial era as the Gold Coast, the country chose the name Ghana after the ancient Ghana Empire. Ghana has developed into one of West Africa's most stable democracies and is a significant producer of gold, cocoa, and increasingly, oil.":
      "Il Ghana fu il primo paese dell’Africa subsahariana a liberarsi dal dominio coloniale: ottenne l’indipendenza nel 1957 con Kwame Nkrumah, ispirando i movimenti indipendentisti di tutto il continente. In epoca coloniale era noto come Costa d’Oro; il nome Ghana fu scelto in ricordo dell’antico Impero del Ghana. Il Ghana è diventato una delle democrazie più stabili dell’Africa occidentale ed è un importante produttore di oro, cacao e, sempre di più, petrolio.",
    // GN
    "Guinea is a West African nation on the Atlantic coast, sometimes called Guinea-Conakry to distinguish it from Guinea-Bissau and Equatorial Guinea. It is one of the world's largest producers of bauxite, the ore from which aluminum is refined, and has significant iron ore, gold, and diamond deposits. Despite this mineral wealth, Guinea is one of the world's least developed countries, with most of its population depending on agriculture.":
      "La Guinea è un paese dell’Africa occidentale sulla costa atlantica, a volte chiamato Guinea-Conakry per distinguerlo dalla Guinea-Bissau e dalla Guinea Equatoriale. È uno dei maggiori produttori mondiali di bauxite, il minerale da cui si ricava l’alluminio, e possiede importanti giacimenti di ferro, oro e diamanti. Nonostante questa ricchezza mineraria, la Guinea è uno dei paesi meno sviluppati del mondo, e gran parte della popolazione vive di agricoltura.",
    // GW
    "Guinea-Bissau is a small West African nation bordering Senegal and Guinea and is one of the world's least developed countries. The country includes the Bijagós Archipelago, a UNESCO biosphere reserve of extraordinary ecological richness, home to saltwater hippopotamuses and rare marine turtles. Guinea-Bissau declared independence from Portugal in 1973, which Portugal recognized in 1974, and has experienced significant political instability since.":
      "La Guinea-Bissau è un piccolo paese dell’Africa occidentale che confina con il Senegal e la Guinea ed è uno dei paesi meno sviluppati del mondo. Comprende l’arcipelago delle Bijagós, riserva della biosfera dell’UNESCO di straordinaria ricchezza ecologica, dove vivono ippopotami d’acqua salata e rare tartarughe marine. La Guinea-Bissau proclamò l’indipendenza dal Portogallo nel 1973, riconosciuta dal Portogallo nel 1974, e da allora ha vissuto una forte instabilità politica.",
    // KE
    "Kenya is a country in East Africa straddling the equator, renowned worldwide for the Maasai Mara ecosystem and the spectacular annual Great Migration of wildebeest and zebra. Nairobi, the capital, is one of East Africa's largest cities and a major hub for international organizations and multinational companies. Kenya has long dominated international long-distance running, producing world record-holders and Olympic champions across distances from the 800 meters to the marathon.":
      "Il Kenya è un paese dell’Africa orientale attraversato dall’equatore, famoso in tutto il mondo per l’ecosistema del Masai Mara e per la spettacolare Grande Migrazione annuale di gnu e zebre. La capitale, Nairobi, è una delle città più grandi dell’Africa orientale e un importante centro di organizzazioni internazionali e multinazionali. Il Kenya domina da tempo le gare di corsa di fondo e mezzofondo, con primatisti mondiali e campioni olimpici su tutte le distanze, dagli 800 metri alla maratona.",
    // LS
    "Lesotho is a completely landlocked country entirely surrounded by South Africa, one of only three countries in the world with this geography. Known as the 'Kingdom in the Sky,' it is the only country in the world whose entire territory lies above 1,000 meters in elevation, giving it cool temperatures and spectacular mountain scenery. The Basotho people are known for their distinctive woven blankets and conical grass hats called mokorotlo.":
      "Il Lesotho è un paese senza sbocco sul mare interamente circondato dal Sudafrica: al mondo solo tre paesi hanno questa caratteristica. Noto come il «Regno nel cielo», è l’unico paese al mondo il cui territorio si trova tutto sopra i 1.000 metri di altitudine, il che gli regala temperature fresche e spettacolari paesaggi di montagna. I basotho sono noti per le loro caratteristiche coperte tessute e per i cappelli conici di paglia chiamati mokorotlo.",
    // LR
    "Liberia is Africa's oldest republic, founded in 1847 by free Black Americans and formerly enslaved people who returned from the United States with the support of the American Colonization Society. This unusual history means Liberia's capital Monrovia is named after US President James Monroe, and the country's flag closely resembles the American flag. Liberia experienced devastating civil wars from 1989 to 2003 but has since made significant progress in rebuilding its institutions.":
      "La Liberia è la più antica repubblica dell’Africa, fondata nel 1847 da afroamericani liberi ed ex schiavi tornati dagli Stati Uniti con il sostegno dell’American Colonization Society. Per questa storia insolita la capitale, Monrovia, porta il nome del presidente statunitense James Monroe, e la bandiera del paese somiglia molto a quella americana. La Liberia ha vissuto devastanti guerre civili dal 1989 al 2003, ma da allora ha fatto grandi progressi nel ricostruire le sue istituzioni.",
    // LY
    "Libya is the fourth-largest country in Africa, situated in North Africa on the Mediterranean coast between Egypt and Tunisia. It has the continent's largest proven oil reserves, discovered in 1959, which transformed the country's economy. Libya was an Italian colonial territory from 1911 and gained independence in 1951. The ancient Roman cities of Leptis Magna and Sabratha on its Mediterranean coast are UNESCO World Heritage Sites of extraordinary grandeur.":
      "La Libia è il quarto paese più grande dell’Africa e si trova in Nordafrica, sulla costa mediterranea, tra l’Egitto e la Tunisia. Ha le più grandi riserve accertate di petrolio del continente, scoperte nel 1959, che hanno trasformato l’economia del paese. La Libia fu una colonia italiana dal 1911 e ottenne l’indipendenza nel 1951. Le antiche città romane di Leptis Magna e Sabratha, sulla costa mediterranea, sono siti patrimonio dell’UNESCO di straordinaria grandiosità.",
    // MG
    "Madagascar is the world's fourth-largest island, located in the Indian Ocean off the southeastern coast of Africa. It is one of the world's most important biodiversity hotspots, with over 90% of its wildlife found nowhere else on Earth — including all of its lemur species, most of the world's chameleon species, and iconic baobab trees. Madagascar separated from the Indian subcontinent approximately 88 million years ago and was first settled by seafarers from Borneo around 2,000 years ago.":
      "Il Madagascar è la quarta isola più grande del mondo e si trova nell’oceano Indiano, al largo della costa sud-orientale dell’Africa. È uno dei punti caldi di biodiversità più importanti del pianeta: oltre il 90% della sua fauna non esiste in nessun altro luogo della Terra, comprese tutte le sue specie di lemuri, la maggior parte delle specie di camaleonti del mondo e i celebri baobab. Il Madagascar si separò dal subcontinente indiano circa 88 milioni di anni fa e fu popolato per la prima volta da navigatori arrivati dal Borneo circa 2.000 anni fa.",
    // MW
    "Malawi is a small landlocked country in southeastern Africa known as the 'Warm Heart of Africa' for the warmth and friendliness of its people. Lake Malawi, one of Africa's Great Rift Valley lakes, covers about a fifth of the country's area and contains more species of fish than any other lake on Earth. Despite this ecological richness, Malawi is one of the world's least developed nations with most of the population living in rural areas.":
      "Il Malawi è un piccolo paese senza sbocco sul mare dell’Africa sud-orientale, noto come il «cuore caldo dell’Africa» per il calore e la cordialità della sua gente. Il lago Malawi, uno dei grandi laghi della Rift Valley, copre circa un quinto della superficie del paese e ospita più specie di pesci di qualunque altro lago della Terra. Nonostante questa ricchezza naturale, il Malawi è uno dei paesi meno sviluppati del mondo, e gran parte della popolazione vive nelle zone rurali.",
    // ML
    "Mali is a large landlocked country in West Africa, much of which is covered by the Sahara Desert. It was home to three successive powerful empires — the Ghana, Mali, and Songhai Empires — which were major centers of trans-Saharan trade and Islamic scholarship from the 8th to the 16th centuries. Timbuktu, once one of the world's great centers of Islamic learning, is a UNESCO World Heritage Site in northern Mali.":
      "Il Mali è un grande paese senza sbocco sul mare dell’Africa occidentale, in gran parte coperto dal deserto del Sahara. Qui si succedettero tre potenti imperi (l’Impero del Ghana, quello del Mali e quello Songhai), grandi centri del commercio transahariano e della cultura islamica dall’VIII al XVI secolo. Timbuctù, un tempo uno dei grandi centri del sapere islamico nel mondo, è un sito patrimonio dell’UNESCO nel nord del Mali.",
    // MR
    "Mauritania is a large country in northwestern Africa, serving as a cultural and geographical bridge between the Arab Maghreb of North Africa and sub-Saharan West Africa. The Sahara Desert covers most of its territory, with most of the population concentrated in the south. Mauritania was the last country in the world to officially abolish slavery, doing so in 1981, though enforcement continues to be a challenge.":
      "La Mauritania è un grande paese dell’Africa nord-occidentale, un ponte culturale e geografico tra il Maghreb arabo del Nordafrica e l’Africa occidentale subsahariana. Il deserto del Sahara copre la maggior parte del territorio, e la popolazione si concentra soprattutto al sud. La Mauritania è stata l’ultimo paese al mondo ad abolire ufficialmente la schiavitù, nel 1981, ma far rispettare il divieto resta una sfida.",
    // MU
    "Mauritius is a small island nation in the Indian Ocean, lying about 2,000 kilometers off the southeastern coast of Africa, with no indigenous human population before Portuguese sailors arrived in 1507. Mauritius was the only known habitat of the dodo, the large flightless bird that became extinct in the late 17th century after human arrival. Today it is known for its diverse culture, pristine beaches, and has developed into one of Africa's higher-income economies through tourism and financial services.":
      "Mauritius è un piccolo Stato insulare dell’oceano Indiano, a circa 2.000 chilometri dalla costa sud-orientale dell’Africa, che non aveva una popolazione indigena prima dell’arrivo dei navigatori portoghesi nel 1507. Mauritius era l’unico habitat conosciuto del dodo, il grosso uccello incapace di volare che si estinse alla fine del XVII secolo, dopo l’arrivo dell’uomo. Oggi è nota per la sua cultura variegata e le spiagge incontaminate, e grazie al turismo e ai servizi finanziari è diventata una delle economie africane a reddito più alto.",
    // MA
    "Morocco is a country in northwestern Africa at the crossroads of the Arab, Berber, and Mediterranean worlds, separated from Spain by only 14 kilometers at the Strait of Gibraltar. It is home to four UNESCO-listed imperial cities — Fes, Marrakech, Meknès, and Rabat — each with a historic old city of extraordinary character. Morocco's Atlas Mountains, Sahara Desert, Atlantic and Mediterranean coasts make it one of Africa's most geographically and culturally diverse countries.":
      "Il Marocco è un paese dell’Africa nord-occidentale al crocevia tra mondo arabo, berbero e mediterraneo, separato dalla Spagna da appena 14 chilometri nello stretto di Gibilterra. Ospita quattro città imperiali patrimonio dell’UNESCO (Fès, Marrakech, Meknès e Rabat), ognuna con una medina storica dal fascino straordinario. Le montagne dell’Atlante, il deserto del Sahara e le coste atlantica e mediterranea fanno del Marocco uno dei paesi più vari dell’Africa, per geografia e per cultura.",
    // MZ
    "Mozambique is a country in southeastern Africa with a long Indian Ocean coastline of 2,470 kilometers. It gained independence from Portugal in 1975 after a decade-long independence war, followed by a civil war lasting until 1992. Mozambique has significant natural gas reserves off its northern coast, attracting major international energy investment, and is known for its vibrant music, cuisine, and the historic island of Mozambique, a UNESCO World Heritage Site.":
      "Il Mozambico è un paese dell’Africa sud-orientale con una lunga costa sull’oceano Indiano, di 2.470 chilometri. Ha ottenuto l’indipendenza dal Portogallo nel 1975 dopo una guerra d’indipendenza durata dieci anni, seguita da una guerra civile che è andata avanti fino al 1992. Il Mozambico ha grandi riserve di gas naturale al largo della costa settentrionale, che attirano importanti investimenti energetici internazionali, ed è noto per la sua musica vivace, la cucina e la storica Isola di Mozambico, patrimonio dell’UNESCO.",
    // NA
    "Namibia is a southern African country known for the Namib Desert — one of the world's oldest deserts, having been arid for at least 55 million years — from which the country takes its name. It is one of Africa's most sparsely populated countries despite being larger than France. Namibia has spectacular wildlife experiences including the desert-adapted elephants and lions of Damaraland and the vast seal colonies of Cape Cross.":
      "La Namibia è un paese dell’Africa australe noto per il deserto del Namib, uno dei deserti più antichi del mondo, arido da almeno 55 milioni di anni, da cui il paese prende il nome. È uno dei paesi meno densamente popolati dell’Africa, pur essendo più grande della Francia. La Namibia offre spettacolari incontri con la fauna selvatica, tra cui gli elefanti e i leoni del deserto del Damaraland e le immense colonie di otarie di Cape Cross.",
    // NE
    "Niger is the largest country in West Africa by area, though the vast majority of its territory is covered by the Sahara Desert, with most of the population concentrated in a narrow fertile zone along its southern border. Named after the Niger River that passes through its southwestern corner, the country has significant uranium deposits making it one of the world's top uranium producers. Niger consistently ranks near the very bottom of global human development indices.":
      "Il Niger è il paese più grande dell’Africa occidentale per superficie, anche se gran parte del suo territorio è coperta dal deserto del Sahara e la popolazione si concentra in una stretta fascia fertile lungo il confine meridionale. Prende il nome dal fiume Niger, che ne attraversa l’angolo sud-occidentale, e grazie a importanti giacimenti di uranio è uno dei principali produttori mondiali di questo minerale. Il Niger figura sempre agli ultimissimi posti negli indici mondiali di sviluppo umano.",
    // NG
    "Nigeria is Africa's most populous country, home to over 200 million people and more than 500 distinct languages and ethnic groups, making it one of the world's most diverse nations. It is one of Africa's largest economies and a significant oil exporter, with a vibrant creative culture including Nollywood (the world's second-largest film industry by volume) and Afrobeats music that has gained enormous global influence. Nigeria's celebrated writers include Chinua Achebe and Nobel Prize laureate Wole Soyinka.":
      "La Nigeria è il paese più popoloso dell’Africa, con oltre 200 milioni di abitanti e più di 500 lingue e gruppi etnici diversi: è uno dei paesi più vari del mondo. È una delle maggiori economie africane e un importante esportatore di petrolio, con una vivace cultura creativa che comprende Nollywood (la seconda industria cinematografica del mondo per numero di film) e la musica afrobeats, diventata enormemente influente nel mondo. Tra i suoi scrittori più celebri ci sono Chinua Achebe e il premio Nobel Wole Soyinka.",
    // RW
    "Rwanda is a small, densely populated landlocked country in Central Africa that has undergone an extraordinary transformation following the 1994 genocide, in which an estimated 500,000 to 800,000 people, most of them Tutsi, were killed in about 100 days — one of history's swiftest mass atrocities. In the decades since, Rwanda has achieved remarkable political stability, rapid economic growth, and progressive environmental policies. Kigali, the capital, is consistently rated one of Africa's cleanest, safest, and most organized cities.":
      "Il Ruanda è un piccolo paese densamente popolato e senza sbocco sul mare dell’Africa centrale, che ha vissuto una trasformazione straordinaria dopo il genocidio del 1994, in cui in circa 100 giorni furono uccise tra 500.000 e 800.000 persone secondo le stime, in gran parte tutsi: uno dei massacri più rapidi della storia. Nei decenni successivi il Ruanda ha raggiunto una notevole stabilità politica, una rapida crescita economica e politiche ambientali all’avanguardia. La capitale, Kigali, è sempre considerata una delle città più pulite, sicure e ordinate dell’Africa.",
    // ST
    "São Tomé and Príncipe is a small island nation in the Gulf of Guinea and was uninhabited until Portuguese settlement in the 15th century made it one of Africa's first colonial outposts. The islands became a major sugar-producing center using enslaved labor and were a crucial node in the Atlantic slave trade. Today São Tomé and Príncipe is known for its rich biodiversity, its peaceful transition to multiparty democracy in 1990, and the production of high-quality fine-flavor cacao.":
      "São Tomé e Príncipe è un piccolo Stato insulare nel golfo di Guinea, rimasto disabitato finché l’arrivo dei portoghesi, nel XV secolo, non ne fece uno dei primi avamposti coloniali in Africa. Le isole divennero un grande centro di produzione dello zucchero basato sul lavoro degli schiavi e furono un nodo cruciale della tratta atlantica. Oggi São Tomé e Príncipe è noto per la sua ricca biodiversità, per il passaggio pacifico alla democrazia multipartitica nel 1990 e per la produzione di cacao fine di alta qualità.",
    // SN
    "Senegal is located on the westernmost tip of the African mainland and is one of West Africa's most stable and long-standing democracies. Known as the 'Gateway to Africa,' its capital Dakar was historically the administrative capital of French West Africa. Senegal's culture is celebrated for its traditional wrestling, its rich griot oral historian tradition, and internationally renowned artists like Youssou N'Dour.":
      "Il Senegal si trova sulla punta più occidentale dell’Africa continentale ed è una delle democrazie più stabili e longeve dell’Africa occidentale. Noto come la «porta dell’Africa», ha per capitale Dakar, che in passato era la capitale amministrativa dell’Africa occidentale francese. La cultura senegalese è celebre per la lotta tradizionale, per la ricca tradizione dei griot, i cantastorie custodi della memoria orale, e per artisti di fama internazionale come Youssou N’Dour.",
    // SC
    "Seychelles is an archipelago of 115 islands in the Indian Ocean off East Africa, and is Africa's smallest sovereign country by both area and population. Long uninhabited, it was settled under French rule and later held by Britain before independence in 1976. Today it has the highest GDP per capita in Africa, driven by upmarket tourism and tuna fishing, and is celebrated for its biodiversity — including the giant Aldabra tortoise and the coco de mer palm, which produces the largest seed in the plant kingdom.":
      "Le Seychelles sono un arcipelago di 115 isole nell’oceano Indiano, al largo dell’Africa orientale, e sono il più piccolo Stato sovrano dell’Africa sia per superficie sia per popolazione. A lungo disabitate, furono popolate sotto il dominio francese e poi passarono alla Gran Bretagna, fino all’indipendenza nel 1976. Oggi hanno il PIL pro capite più alto dell’Africa, grazie al turismo di lusso e alla pesca del tonno, e sono celebri per la loro biodiversità: tra le altre, la tartaruga gigante di Aldabra e la palma coco de mer, che produce il seme più grande del regno vegetale.",
    // SL
    "Sierra Leone is a West African country with a history deeply intertwined with the transatlantic slave trade. Freetown, the capital, grew from a 1787 settlement for freed slaves from Britain and was founded in 1792 by Black settlers from Nova Scotia, and its name reflects that founding purpose. The country has extraordinary natural resources including diamonds, titanium, and bauxite, and was severely affected by a civil war from 1991 to 2002.":
      "La Sierra Leone è un paese dell’Africa occidentale con una storia profondamente legata alla tratta atlantica degli schiavi. La capitale, Freetown, nacque da un insediamento fondato nel 1787 per schiavi liberati provenienti dalla Gran Bretagna e fu fondata nel 1792 da coloni neri arrivati dalla Nuova Scozia: il suo nome («città libera») ricorda proprio questo scopo. Il paese ha straordinarie risorse naturali, tra cui diamanti, titanio e bauxite, e fu duramente colpito da una guerra civile dal 1991 al 2002.",
    // SO
    "Somalia occupies the Horn of Africa and has the longest coastline in mainland Africa, stretching more than 3,300 kilometers. Despite having a common language, culture, and religion shared across its population — unusual in a region of great ethnic diversity — Somalia was without a functioning central government from 1991 until 2012 and has experienced prolonged clan-based conflict. Somali culture has a rich tradition of poetry, and the country is sometimes called a 'nation of poets.'":
      "La Somalia occupa il Corno d’Africa e ha la costa più lunga dell’Africa continentale, con oltre 3.300 chilometri. Nonostante la sua popolazione condivida una stessa lingua, una stessa cultura e una stessa religione, cosa rara in una regione di grande varietà etnica, la Somalia è rimasta senza un governo centrale funzionante dal 1991 al 2012 e ha vissuto lunghi conflitti tra clan. La cultura somala ha una ricca tradizione poetica, e il paese è a volte chiamato una «nazione di poeti».",
    // ZA
    "South Africa is the southernmost country in Africa and one of the continent's most economically developed and culturally diverse nations. The country peacefully ended its apartheid system of racial segregation in 1994, holding its first fully democratic elections that year and electing Nelson Mandela as president. South Africa has extraordinary natural diversity spanning the Cape Floristic Region, Kruger National Park, and the Drakensberg Mountains, and is the only country to have built its own nuclear weapons and then voluntarily given them up.":
      "Il Sudafrica è il paese più meridionale dell’Africa e uno dei più sviluppati economicamente e culturalmente vari del continente. Nel 1994 il paese pose fine pacificamente all’apartheid, il sistema di segregazione razziale, con le prime elezioni pienamente democratiche, che portarono Nelson Mandela alla presidenza. Il Sudafrica ha una straordinaria varietà naturale, dalla regione floristica del Capo al Parco nazionale Kruger fino ai monti dei Draghi (Drakensberg), ed è l’unico paese ad aver costruito armi nucleari proprie per poi rinunciarvi volontariamente.",
    // SS
    "South Sudan is the world's newest internationally recognized country, gaining independence from Sudan in July 2011 following a 2005 peace agreement and a referendum in which 98.83% voted for independence. Despite significant oil reserves, it is one of the world's least developed nations and was quickly embroiled in a devastating civil war starting in 2013. Juba, the capital, sits on the Nile River and is a rapidly growing frontier city.":
      "Il Sud Sudan è il paese più giovane del mondo tra quelli riconosciuti a livello internazionale: ha ottenuto l’indipendenza dal Sudan nel luglio 2011, dopo un accordo di pace del 2005 e un referendum in cui il 98,83% degli elettori votò per l’indipendenza. Nonostante importanti riserve di petrolio, è uno dei paesi meno sviluppati del mondo e già nel 2013 è precipitato in una devastante guerra civile. La capitale, Juba, sorge sul Nilo ed è una città di frontiera in rapida crescita.",
    // SD
    "Sudan is the third-largest country in Africa and was the continent's largest until South Sudan seceded in 2011. Located in northeastern Africa, Sudan is home to more ancient pyramids than Egypt — the Nubian kingdoms at Meroe, Nuri, and El-Kurru have hundreds of smaller, steeper pyramids scattered across the desert. Sudan gained independence from British-Egyptian rule in 1956 and the Nile flows through the country from south to north.":
      "Il Sudan è il terzo paese più grande dell’Africa ed era il più grande del continente fino alla secessione del Sud Sudan, nel 2011. Situato nell’Africa nord-orientale, il Sudan ha più piramidi antiche dell’Egitto: i regni nubiani di Meroe, Nuri ed El-Kurru hanno lasciato centinaia di piramidi più piccole e più ripide sparse nel deserto. Il Sudan ottenne l’indipendenza dal dominio anglo-egiziano nel 1956, e il Nilo attraversa il paese da sud a nord.",
    // TZ
    "Tanzania is one of East Africa's largest countries and home to some of the continent's most iconic landscapes and wildlife. Mount Kilimanjaro, Africa's highest peak, the Serengeti's annual wildebeest migration, and the Ngorongoro Crater are all within its borders. The semi-autonomous archipelago of Zanzibar, once a powerful independent sultanate and center of the Indian Ocean spice trade, merged with mainland Tanganyika to form Tanzania in 1964.":
      "La Tanzania è uno dei paesi più grandi dell’Africa orientale e ospita alcuni dei paesaggi e degli animali più celebri del continente. Il Kilimangiaro, la vetta più alta dell’Africa, la migrazione annuale degli gnu nel Serengeti e il cratere di Ngorongoro si trovano tutti entro i suoi confini. L’arcipelago semiautonomo di Zanzibar, un tempo potente sultanato indipendente e centro del commercio delle spezie nell’oceano Indiano, si unì al Tanganica continentale nel 1964 per formare la Tanzania.",
    // TG
    "Togo is one of Africa's narrowest nations, stretching from the Gulf of Guinea in the south to Burkina Faso in the north. It was a German protectorate before being divided between France and Britain after World War I, with the French portion becoming independent Togo in 1960. Lomé, the capital, sits on the Atlantic coast and is known as one of West Africa's more pleasant and accessible cities.":
      "Il Togo è uno dei paesi più stretti dell’Africa e si estende dal golfo di Guinea, a sud, fino al Burkina Faso, a nord. Fu un protettorato tedesco prima di essere diviso tra Francia e Gran Bretagna dopo la prima guerra mondiale; la parte francese divenne il Togo indipendente nel 1960. La capitale, Lomé, si affaccia sull’Atlantico ed è considerata una delle città più piacevoli e accessibili dell’Africa occidentale.",
    // TN
    "Tunisia is the northernmost country in Africa, with only about 145 kilometers of sea separating it from the Italian island of Sicily. The ancient Carthaginian civilization, a rival of Rome, was centered near modern-day Tunis. Tunisia was the birthplace of the Arab Spring in late 2010, when protests sparked a wave of revolutionary movements that spread across the Arab world.":
      "La Tunisia è il paese più settentrionale dell’Africa: appena 145 chilometri circa di mare la separano dalla Sicilia. L’antica civiltà cartaginese, rivale di Roma, aveva il suo centro vicino all’odierna Tunisi. Alla fine del 2010 la Tunisia fu la culla della Primavera araba, quando le proteste innescarono un’ondata di movimenti rivoluzionari che si diffuse in tutto il mondo arabo.",
    // UG
    "Uganda is a landlocked East African country known as the 'Pearl of Africa' for its extraordinary natural beauty and biodiversity. The country is home to approximately half of the world's remaining mountain gorillas, and the source of the Nile River is at the northern end of Lake Victoria within Uganda. Kampala, the capital, is a rapidly growing city built across multiple hills and is one of East Africa's most dynamic urban centers.":
      "L’Uganda è un paese senza sbocco sul mare dell’Africa orientale, noto come la «perla dell’Africa» per la sua straordinaria bellezza naturale e la sua biodiversità. Qui vive circa la metà dei gorilla di montagna rimasti al mondo, e la sorgente del Nilo si trova all’estremità settentrionale del lago Vittoria, in territorio ugandese. La capitale, Kampala, è una città in rapida crescita costruita su più colline ed è uno dei centri urbani più dinamici dell’Africa orientale.",
    // ZM
    "Zambia is a landlocked country in southern Africa, formerly known as Northern Rhodesia, which gained independence from Britain in 1964. It is named after the Zambezi River, one of Africa's great rivers and the site of Victoria Falls on the Zambia-Zimbabwe border — one of the world's most spectacular waterfalls. Zambia is a significant copper producer, and the Copperbelt region in the north was historically one of the world's richest copper deposits.":
      "Lo Zambia è un paese senza sbocco sul mare dell’Africa australe, un tempo noto come Rhodesia del Nord, che ottenne l’indipendenza dalla Gran Bretagna nel 1964. Prende il nome dallo Zambesi, uno dei grandi fiumi africani, dove si trovano le cascate Vittoria, al confine tra Zambia e Zimbabwe: tra le cascate più spettacolari del mondo. Lo Zambia è un importante produttore di rame, e la regione della Copperbelt, a nord, era un tempo uno dei giacimenti di rame più ricchi del mondo.",
    // ZW
    "Zimbabwe is a landlocked country in southern Africa home to the ruins of Great Zimbabwe, a medieval stone city that at its peak housed up to 18,000 people and gave the country its name. Victoria Falls, shared with Zambia and one of the Seven Natural Wonders of the World, lies on its northwestern border. Once the 'breadbasket of Africa' for its agricultural productivity, Zimbabwe experienced severe economic difficulties in the 2000s and has been in a period of recovery since.":
      "Lo Zimbabwe è un paese senza sbocco sul mare dell’Africa australe dove si trovano le rovine del Grande Zimbabwe, una città medievale di pietra che al suo apice ospitava fino a 18.000 persone e che ha dato il nome al paese. Le cascate Vittoria, condivise con lo Zambia e annoverate tra le sette meraviglie naturali del mondo, si trovano sul confine nord-occidentale. Un tempo «granaio dell’Africa» per la sua produttività agricola, negli anni Duemila lo Zimbabwe ha attraversato gravi difficoltà economiche, da cui da allora si sta riprendendo.",
    // AF
    "Afghanistan is a landlocked country at the crossroads of Central and South Asia, bordered by Pakistan, Iran, Turkmenistan, Uzbekistan, Tajikistan, and China. It has been at the center of geopolitical competition for centuries, often described as the 'Graveyard of Empires' for the many foreign powers who have attempted to subdue it. Afghanistan has extraordinary untapped mineral deposits, including lithium deposits that the Pentagon once compared to Bolivia's, along with significant iron, copper, gold, and rare earth minerals.":
      "L’Afghanistan è un paese senza sbocco sul mare al crocevia tra Asia centrale e Asia meridionale; confina con il Pakistan, l’Iran, il Turkmenistan, l’Uzbekistan, il Tagikistan e la Cina. Da secoli è al centro delle rivalità geopolitiche ed è spesso chiamato il «cimitero degli imperi» per le tante potenze straniere che hanno tentato di sottometterlo. L’Afghanistan possiede straordinari giacimenti minerari ancora inesplorati, tra cui giacimenti di litio che il Pentagono arrivò a paragonare a quelle della Bolivia, oltre a importanti giacimenti di ferro, rame, oro e terre rare.",
    // AM
    "Armenia is a small landlocked country in the South Caucasus with one of the world's oldest continuous civilizations, and was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD. The country is home to some of the world's earliest Christian churches and monasteries, including Etchmiadzin Cathedral, and has a 6,000-year winemaking tradition evidenced by archaeological finds. Armenia has a deep cultural identity shaped significantly by the Armenian Genocide of 1915.":
      "L’Armenia è un piccolo paese senza sbocco sul mare del Caucaso meridionale, con una delle civiltà ininterrotte più antiche del mondo, e fu il primo paese al mondo ad adottare il cristianesimo come religione di Stato, secondo la tradizione nel 301 d.C. Qui sorgono alcune delle prime chiese e dei primi monasteri cristiani del mondo, come la cattedrale di Ečmiadzin, e i reperti archeologici testimoniano una tradizione vinicola di 6.000 anni. L’Armenia ha una profonda identità culturale, segnata in modo decisivo dal genocidio armeno del 1915.",
    // AZ
    "Azerbaijan is a South Caucasian country bordering the Caspian Sea, Georgia, Russia, Iran, and Armenia, and is one of the oldest oil-producing regions in the world, with records of oil collection dating to the 10th century. Baku, the capital, is known for its striking contrast of medieval walls and winding old city lanes alongside futuristic modern architecture including the flame-shaped Flame Towers. The country is also home to Yanar Dag ('Burning Mountain'), a natural gas fire that burns constantly on a hillside near Baku.":
      "L’Azerbaigian è un paese del Caucaso meridionale che confina con il Mar Caspio, la Georgia, la Russia, l’Iran e l’Armenia, ed è una delle regioni petrolifere più antiche del mondo: la raccolta del petrolio è documentata già nel X secolo. La capitale, Baku, è nota per il contrasto tra le mura medievali e i vicoli tortuosi della città vecchia da un lato e l’architettura futuristica dall’altro, come le Flame Towers a forma di fiamma. Nel paese si trova anche lo Yanar Dag («montagna che brucia»), un fuoco di gas naturale che arde senza sosta su una collina vicino a Baku.",
    // BD
    "Bangladesh is a South Asian country almost entirely surrounded by India, with a small border with Myanmar, and is one of the world's most densely populated countries, with more than 170 million people in an area only slightly larger than Greece. It achieved independence from Pakistan in 1971 following a liberation war. Bangladesh is the world's second-largest garment exporter and has made remarkable progress in poverty reduction, women's education, and reducing child mortality.":
      "Il Bangladesh è un paese dell’Asia meridionale quasi interamente circondato dall’India, con un breve confine con il Myanmar, ed è uno dei paesi più densamente popolati del mondo: oltre 170 milioni di persone su una superficie di poco più grande di quella della Grecia. Ottenne l’indipendenza dal Pakistan nel 1971, dopo una guerra di liberazione. Il Bangladesh è il secondo esportatore mondiale di abbigliamento e ha fatto progressi notevoli nella riduzione della povertà, nell’istruzione femminile e nel calo della mortalità infantile.",
    // BT
    "Bhutan is a small Himalayan Buddhist kingdom between India and China, known for its unique philosophy of measuring national progress through 'Gross National Happiness' rather than purely economic indicators. It was one of the last countries in the world to introduce television and the internet, both in 1999. Bhutan is entirely carbon negative, absorbing far more carbon dioxide than it produces due to its vast protected forests, and conservation is central to national policy.":
      "Il Bhutan è un piccolo regno buddhista dell’Himalaya, tra l’India e la Cina, noto per la sua filosofia unica: misura il progresso del paese con la «felicità interna lorda» anziché solo con indicatori economici. Fu uno degli ultimi paesi al mondo a introdurre la televisione e internet, entrambi nel 1999. Il Bhutan ha un bilancio di carbonio negativo: grazie alle sue vaste foreste protette assorbe molta più anidride carbonica di quanta ne produca, e la tutela dell’ambiente è al centro della politica nazionale.",
    // BN
    "Brunei is a small, wealthy sultanate on the island of Borneo in Southeast Asia, entirely surrounded by Malaysia except for its South China Sea coastline. It has one of the highest per-capita incomes in the world due to its substantial oil and natural gas reserves, and is governed by Sultan Hassanal Bolkiah, one of the world's longest-reigning monarchs. Brunei maintains Islamic law alongside civil law and is one of the few remaining absolute monarchies.":
      "Il Brunei è un piccolo e ricco sultanato sull’isola del Borneo, nel Sud-est asiatico, circondato interamente dalla Malaysia tranne che sulla costa affacciata sul Mar Cinese Meridionale. Grazie alle sue ingenti riserve di petrolio e gas naturale ha uno dei redditi pro capite più alti del mondo ed è governato dal sultano Hassanal Bolkiah, uno dei monarchi con il regno più lungo al mondo. Il Brunei applica la legge islamica accanto al diritto civile ed è una delle poche monarchie assolute rimaste.",
    // KH
    "Cambodia is a Southeast Asian country home to Angkor Wat, the world's largest religious monument, a 12th-century Hindu temple complex later converted to Buddhism. The country suffered the devastating Khmer Rouge genocide from 1975 to 1979, during which an estimated 1.7 to 2.5 million people — roughly a quarter of the population — died from execution, starvation, disease, and forced labor. Cambodia has since rebuilt significantly and attracts millions of tourists to the magnificent temples of Angkor.":
      "La Cambogia è un paese del Sud-est asiatico dove si trova Angkor Wat, il più grande monumento religioso del mondo: un complesso di templi induisti del XII secolo, poi convertito al buddhismo. Dal 1975 al 1979 il paese subì il devastante genocidio dei Khmer rossi, durante il quale morirono secondo le stime tra 1,7 e 2,5 milioni di persone, circa un quarto della popolazione, per esecuzioni, fame, malattie e lavori forzati. Da allora la Cambogia si è in gran parte ricostruita e attira milioni di turisti ai magnifici templi di Angkor.",
    // CN
    "China is one of the world's two most populous countries and has the world's second-largest economy, home to one of history's longest continuous civilizations, with written records going back more than 3,000 years. The Great Wall, the Terracotta Army, the Forbidden City, and the Li River karst landscape are among its most iconic landmarks. China's 'Four Great Inventions' — paper, printing, gunpowder, and the compass — transformed human civilization worldwide, and the country has been a center of philosophical, scientific, and artistic achievement throughout recorded history.":
      "La Cina è uno dei due paesi più popolosi del mondo e la seconda economia mondiale, culla di una delle civiltà ininterrotte più lunghe della storia, con testimonianze scritte che risalgono a più di 3.000 anni fa. La Grande Muraglia, l’Esercito di terracotta, la Città Proibita e i paesaggi carsici del fiume Li sono tra i suoi simboli più celebri. Le «quattro grandi invenzioni» cinesi (la carta, la stampa, la polvere da sparo e la bussola) hanno trasformato la civiltà umana in tutto il mondo, e il paese è stato un centro di conquiste filosofiche, scientifiche e artistiche in tutta la storia documentata.",
    // GE
    "Georgia is a country at the crossroads of Eastern Europe and Western Asia in the South Caucasus, bordered by Russia, Turkey, Armenia, and Azerbaijan. It is one of the world's oldest winemaking regions, with an 8,000-year tradition of fermenting wine in clay vessels called qvevri buried underground. Georgia adopted Christianity as its state religion in the 4th century AD and has one of the world's oldest and most distinctive alphabets, the Georgian script, dating to at least the 5th century.":
      "La Georgia è un paese del Caucaso meridionale, al crocevia tra Europa orientale e Asia occidentale, e confina con la Russia, la Turchia, l’Armenia e l’Azerbaigian. È una delle regioni vinicole più antiche del mondo, con una tradizione di 8.000 anni di fermentazione del vino in anfore di terracotta interrate, i qvevri. La Georgia adottò il cristianesimo come religione di Stato nel IV secolo d.C. e ha uno degli alfabeti più antichi e originali del mondo, la scrittura georgiana, che risale almeno al V secolo.",
    // IN
    "India is the world's most populous country, home to one of history's oldest civilizations and extraordinary diversity in language, religion, culture, and geography — it has 22 officially recognized languages and hundreds more spoken across the subcontinent. It is the birthplace of four major world religions: Hinduism, Buddhism, Jainism, and Sikhism. India has the world's largest film industry by number of productions and has made fundamental contributions to mathematics, astronomy, medicine, and philosophy throughout history.":
      "L’India è il paese più popoloso del mondo, culla di una delle civiltà più antiche della storia e di una straordinaria varietà di lingue, religioni, culture e paesaggi: riconosce ufficialmente 22 lingue, e centinaia di altre si parlano in tutto il subcontinente. È la patria di quattro grandi religioni mondiali: induismo, buddhismo, giainismo e sikhismo. L’India ha l’industria cinematografica più grande del mondo per numero di film prodotti e nel corso della storia ha dato contributi fondamentali alla matematica, all’astronomia, alla medicina e alla filosofia.",
    // ID
    "Indonesia is the world's largest archipelago nation, consisting of more than 17,000 islands and home to the world's fourth-largest population. It spans a vast area straddling the equator in Southeast Asia and has extraordinary biodiversity including orangutans, Komodo dragons, Sumatran tigers, and pygmy elephants. Indonesia has the world's largest Muslim population, though it is not an Islamic state and officially recognizes six religions, and is home to a remarkable diversity of more than 700 languages.":
      "L’Indonesia è il più grande Stato arcipelago del mondo, con oltre 17.000 isole, ed è il quarto paese più popoloso del pianeta. Si estende su un’area immensa a cavallo dell’equatore, nel Sud-est asiatico, e ha una biodiversità straordinaria, con oranghi, draghi di Komodo, tigri di Sumatra ed elefanti pigmei. L’Indonesia ha la popolazione musulmana più numerosa del mondo, ma non è uno Stato islamico e riconosce ufficialmente sei religioni; vi si parlano inoltre più di 700 lingue.",
    // JP
    "Japan is an island nation in the Pacific Ocean comprising four main islands plus more than 14,000 smaller ones, home to a society that uniquely blends ancient traditions with cutting-edge modernity. The Japanese imperial dynasty traditionally traces its line back to 660 BC and is the world's oldest continuous hereditary monarchy. Japan is famous for its cherry blossom festivals, tea ceremony, manga and anime, sushi, precision engineering, and has made profound contributions to global culture, design, and technology.":
      "Il Giappone è uno Stato insulare dell’oceano Pacifico formato da quattro isole principali e da oltre 14.000 isole più piccole, con una società che fonde in modo unico tradizioni antichissime e modernità all’avanguardia. Secondo la tradizione, la dinastia imperiale giapponese risale al 660 a.C. ed è la più antica monarchia ereditaria ininterrotta del mondo. Il Giappone è famoso per la fioritura dei ciliegi, la cerimonia del tè, i manga e gli anime, il sushi, l’ingegneria di precisione, e ha dato un contributo profondo alla cultura, al design e alla tecnologia mondiali.",
    // KZ
    "Kazakhstan is the world's largest landlocked country, a vast Central Asian nation spanning parts of both Europe and Asia, about the size of Western Europe. It was the last Soviet republic to declare independence in 1991 and has significant oil, natural gas, and mineral deposits that have driven rapid economic development. Astana, the capital since 1997, features striking futuristic architecture rising from the Kazakh steppe.":
      "Il Kazakistan è il paese senza sbocco sul mare più grande del mondo: un’immensa nazione dell’Asia centrale, in parte in Europa e in parte in Asia, grande all’incirca come l’Europa occidentale. Nel 1991 fu l’ultima repubblica sovietica a proclamare l’indipendenza e possiede importanti giacimenti di petrolio, gas naturale e minerali che ne hanno favorito il rapido sviluppo economico. Astana, capitale dal 1997, sfoggia un’architettura futuristica che si innalza dalla steppa kazaka.",
    // KG
    "Kyrgyzstan is a small, mountainous Central Asian country where more than 90% of the territory lies above 1,500 meters in elevation. It is known for its spectacular alpine scenery, nomadic heritage, and one of the world's longest epic poems — the Manas — which runs to approximately 500,000 lines and is still recited by professional storytellers. Kyrgyzstan created the World Nomad Games, first held there in 2014, a celebration of traditional nomadic sports and culture from across Central Asia.":
      "Il Kirghizistan è un piccolo paese montuoso dell’Asia centrale, dove oltre il 90% del territorio si trova sopra i 1.500 metri di altitudine. È noto per i suoi spettacolari paesaggi alpini, la tradizione nomade e uno dei poemi epici più lunghi del mondo, il Manas, che conta circa 500.000 versi e viene ancora recitato da cantastorie professionisti. Il Kirghizistan ha creato i Giochi mondiali dei nomadi, disputati per la prima volta qui nel 2014: una festa degli sport e della cultura nomade tradizionali di tutta l’Asia centrale.",
    // LA
    "Laos is the only landlocked country in Southeast Asia and one of the world's few remaining single-party communist states. During the Vietnam War era, Laos was the most heavily bombed country per capita in history, with over 2 million tonnes of ordnance dropped between 1964 and 1973. Despite this history, modern Laos is known for its Buddhist temple culture, the Mekong River, and the charming UNESCO-listed ancient capital Luang Prabang.":
      "Il Laos è l’unico paese senza sbocco sul mare del Sud-est asiatico e uno dei pochi Stati comunisti a partito unico rimasti al mondo. All’epoca della guerra del Vietnam fu il paese più bombardato della storia in rapporto alla popolazione, con oltre 2 milioni di tonnellate di ordigni sganciati tra il 1964 e il 1973. Nonostante questo passato, il Laos di oggi è noto per la cultura dei templi buddhisti, il fiume Mekong e l’affascinante antica capitale Luang Prabang, patrimonio dell’UNESCO.",
    // MY
    "Malaysia is a Southeast Asian country consisting of two distinct regions separated by the South China Sea — Peninsular Malaysia (bordering Thailand) and Malaysian Borneo. It is a multicultural melting pot of Malay, Chinese, Indian, and indigenous cultures, reflected in its extraordinarily diverse food, festivals, and languages. The Petronas Twin Towers in Kuala Lumpur were the world's tallest buildings from 1998 to 2004 and remain iconic symbols of Malaysia's rapid development.":
      "La Malaysia è un paese del Sud-est asiatico formato da due regioni distinte separate dal Mar Cinese Meridionale: la Malaysia peninsulare (che confina con la Thailandia) e il Borneo malese. È un crogiolo di culture malese, cinese, indiana e indigene, che si rispecchia nella straordinaria varietà di cucina, feste e lingue. Le Torri gemelle Petronas di Kuala Lumpur sono state gli edifici più alti del mondo dal 1998 al 2004 e restano un simbolo del rapido sviluppo del paese.",
    // MV
    "The Maldives is an archipelago nation in the Indian Ocean south of India, consisting of 26 coral atolls and more than 1,000 individual coral islands. It is the world's lowest-lying country, with an average ground elevation of just 1.5 meters above sea level, making it acutely vulnerable to rising sea levels caused by climate change. The Maldives has developed a successful tourism economy centered on its legendary overwater bungalows, crystal-clear lagoons, and exceptional marine biodiversity.":
      "Le Maldive sono un arcipelago dell’oceano Indiano a sud dell’India, formato da 26 atolli corallini e da oltre 1.000 isole coralline. Sono il paese più basso del mondo, con un’altitudine media di appena 1,5 metri sul livello del mare, e sono quindi estremamente vulnerabili all’innalzamento del mare causato dal cambiamento climatico. Le Maldive hanno sviluppato un’economia turistica di successo, basata sui leggendari bungalow sull’acqua, sulle lagune cristalline e su una ricchezza di vita marina eccezionale.",
    // MN
    "Mongolia is a vast landlocked country in East Asia between Russia and China, and is the world's most sparsely populated sovereign state, with only about 3.5 million people spread across an area nearly three times the size of France. It was the center of the Mongol Empire under Genghis Khan in the 13th century, the largest contiguous land empire in history. A significant portion of Mongolia's population still maintains a semi-nomadic lifestyle, living seasonally in traditional portable dwellings called gers.":
      "La Mongolia è un vasto paese senza sbocco sul mare dell’Asia orientale, tra la Russia e la Cina, ed è lo Stato sovrano meno densamente popolato del mondo: appena 3,5 milioni di persone circa su una superficie quasi tre volte quella della Francia. Nel XIII secolo fu il centro dell’Impero mongolo di Gengis Khan, il più grande impero territoriale contiguo della storia. Una parte consistente della popolazione mongola conduce ancora una vita seminomade e abita, a seconda della stagione, nelle tradizionali tende smontabili chiamate ger.",
    // MM
    "Myanmar (also known as Burma) is a Southeast Asian country with remarkable ethnic and cultural diversity, home to more than 135 distinct ethnic groups. Its ancient city of Bagan has more than 2,000 surviving Buddhist temples and pagodas spread across a plain of about 100 square kilometers, one of Asia's most extraordinary archaeological landscapes. Myanmar has a deeply complex modern political history and is navigating significant internal challenges.":
      "Il Myanmar (noto anche come Birmania) è un paese del Sud-est asiatico di straordinaria varietà etnica e culturale, con oltre 135 gruppi etnici diversi. L’antica città di Bagan conserva più di 2.000 templi e pagode buddhisti sparsi su una pianura di circa 100 chilometri quadrati, uno dei paesaggi archeologici più straordinari dell’Asia. Il Myanmar ha una storia politica recente molto complessa e sta affrontando gravi difficoltà interne.",
    // NP
    "Nepal is a small Himalayan country between India and China, home to eight of the world's ten highest mountain peaks, including Mount Everest at 8,849 meters. It is the birthplace of Siddhartha Gautama, the historical Buddha, born in Lumbini, traditionally around 563 BCE. Despite being one of Asia's poorest nations, Nepal attracts hundreds of thousands of trekkers and mountaineers every year drawn by its extraordinary Himalayan landscapes and spiritual heritage.":
      "Il Nepal è un piccolo paese dell’Himalaya tra l’India e la Cina, dove si trovano otto delle dieci vette più alte del mondo, tra cui l’Everest, alto 8.849 metri. È la patria di Siddhartha Gautama, il Buddha storico, nato a Lumbini, secondo la tradizione intorno al 563 a.C. Pur essendo uno dei paesi più poveri dell’Asia, il Nepal attira ogni anno centinaia di migliaia di escursionisti e alpinisti, richiamati dagli straordinari paesaggi himalayani e dal suo patrimonio spirituale.",
    // KP
    "North Korea (the Democratic People's Republic of Korea) occupies the northern half of the Korean Peninsula and operates as one of the world's most isolated and secretive states, governed by a single family dynasty — the Kim family — since its founding. The country declared itself a nuclear weapons state in 2005 and maintains one of the world's largest standing armies. Despite its isolation, North Korea has ancient Buddhist temples, the Paektu Mountain crater lake, and a highly developed domestic cultural tradition.":
      "La Corea del Nord (Repubblica Popolare Democratica di Corea) occupa la metà settentrionale della penisola coreana ed è uno degli Stati più isolati e chiusi del mondo, governato fin dalla fondazione da un’unica dinastia familiare, quella dei Kim. Nel 2005 il paese si è dichiarato potenza nucleare e mantiene uno degli eserciti permanenti più grandi del mondo. Nonostante l’isolamento, la Corea del Nord ha antichi templi buddhisti, il lago vulcanico del monte Paektu e una tradizione culturale interna molto sviluppata.",
    // PK
    "Pakistan is a South Asian country created from British India in 1947 as a homeland for South Asian Muslims during Partition. It is the world's second-most populous Muslim-majority country and has a complex ethnic tapestry including Punjabis, Pashtuns, Sindhis, and Baloch peoples. Pakistan is home to K2 (the world's second-highest mountain), the ancient Indus Valley city of Mohenjo-daro, and some of the most spectacular mountain scenery on Earth in the Karakoram and Hindu Kush ranges.":
      "Il Pakistan è un paese dell’Asia meridionale nato nel 1947 dall’India britannica, al momento della Partizione, come patria per i musulmani dell’Asia meridionale. È il secondo paese a maggioranza musulmana più popoloso del mondo e ha un complesso mosaico etnico che comprende punjabi, pashtun, sindhi e beluci. In Pakistan si trovano il K2 (la seconda montagna più alta del mondo), l’antica città della valle dell’Indo Mohenjo-daro e alcuni dei paesaggi montani più spettacolari della Terra, nelle catene del Karakorum e dell’Hindu Kush.",
    // PH
    "The Philippines is a Southeast Asian archipelago of more than 7,600 islands, named after King Philip II of Spain, reflecting more than 300 years of Spanish colonial rule that ended in 1898. It is one of the world's largest English-speaking countries and has a culture uniquely blending indigenous, Malay, Spanish, and American influences. The Philippines has extraordinary marine biodiversity, with Palawan and the Tubbataha Reef sitting within the Coral Triangle, the global center of marine biodiversity.":
      "Le Filippine sono un arcipelago del Sud-est asiatico di oltre 7.600 isole, che devono il nome al re Filippo II di Spagna, eredità di oltre 300 anni di dominio coloniale spagnolo terminato nel 1898. Sono uno dei paesi anglofoni più grandi del mondo e hanno una cultura che fonde in modo unico influenze indigene, malesi, spagnole e americane. Le Filippine hanno una biodiversità marina straordinaria: Palawan e la barriera corallina di Tubbataha si trovano nel Triangolo dei coralli, il centro mondiale della biodiversità marina.",
    // SG
    "Singapore is a city-state and island nation at the southern tip of the Malay Peninsula, one of the world's most prosperous countries and a major global hub for finance, trade, aviation, and logistics. Despite having no natural resources, Singapore has built a remarkable economy through strategic port management, manufacturing, and financial services. It is the world's most densely populated country after Monaco, with more than 6 million people in about 740 square kilometers.":
      "Singapore è una città-Stato insulare sulla punta meridionale della penisola malese, uno dei paesi più prosperi del mondo e un grande snodo mondiale per la finanza, il commercio, il trasporto aereo e la logistica. Pur non avendo risorse naturali, Singapore ha costruito un’economia straordinaria grazie a una gestione strategica del porto, all’industria e ai servizi finanziari. Dopo Monaco è il paese più densamente popolato del mondo, con oltre 6 milioni di abitanti su circa 740 chilometri quadrati.",
    // LK
    "Sri Lanka is a teardrop-shaped island nation in the Indian Ocean off the southern tip of India, known as the 'Pearl of the Indian Ocean.' It has one of the oldest documented histories in Asia, with a chronicle of rulers, the Mahavamsa, that traditionally begins in the 6th century BCE. Sri Lanka is one of the world's leading tea exporters, famous for Ceylon tea, and has a rich Buddhist heritage with ancient cities such as Anuradhapura and Polonnaruwa, both UNESCO World Heritage Sites.":
      "Lo Sri Lanka è uno Stato insulare a forma di goccia nell’oceano Indiano, al largo della punta meridionale dell’India, noto come la «perla dell’oceano Indiano». Ha una delle storie documentate più antiche dell’Asia, con una cronaca dei sovrani, il Mahavamsa, che secondo la tradizione comincia nel VI secolo a.C. Lo Sri Lanka è uno dei principali esportatori di tè del mondo, famoso per il tè di Ceylon, e ha un ricco patrimonio buddhista, con antiche città come Anuradhapura e Polonnaruwa, entrambe patrimonio dell’UNESCO.",
    // KR
    "South Korea occupies the southern portion of the Korean Peninsula and has achieved one of the most dramatic economic transformations in history, going from one of the world's poorest nations after the 1950-53 Korean War to a high-income, technologically advanced society in a single generation. It is home to globally recognized companies including Samsung, LG, Hyundai, and Kia. South Korean pop culture — K-pop, K-drama, and films such as the Oscar-winning Parasite — has achieved extraordinary global reach.":
      "La Corea del Sud occupa la parte meridionale della penisola coreana e ha vissuto una delle trasformazioni economiche più spettacolari della storia: in una sola generazione è passata da uno dei paesi più poveri del mondo, dopo la guerra di Corea del 1950-53, a una società ricca e tecnologicamente avanzata. È la patria di aziende note in tutto il mondo come Samsung, LG, Hyundai e Kia. La cultura pop sudcoreana (il K-pop, i K-drama e film come Parasite, premiato con l’Oscar) ha raggiunto una diffusione mondiale straordinaria.",
    // TJ
    "Tajikistan is the smallest country in Central Asia by area, yet more than 90% of it is covered by mountains, including the Pamir range — often called the 'Roof of the World.' It is the poorest of the former Soviet Central Asian republics. Tajikistan is the only Persian-speaking former Soviet republic and has heritage closely tied to ancient Persian civilization; the Sogdian people, ancestors of modern Tajiks, played a major role on the Silk Road.":
      "Il Tagikistan è il paese più piccolo dell’Asia centrale per superficie, ma oltre il 90% del suo territorio è coperto da montagne, tra cui la catena del Pamir, spesso chiamata il «tetto del mondo». È la più povera delle ex repubbliche sovietiche dell’Asia centrale. Il Tagikistan è l’unica ex repubblica sovietica di lingua persiana e ha un patrimonio strettamente legato all’antica civiltà persiana; i sogdiani, antenati dei tagiki di oggi, ebbero un ruolo di primo piano lungo la Via della seta.",
    // TH
    "Thailand is a Southeast Asian country known as the 'Land of Smiles' and is the only country in mainland Southeast Asia never to have been colonized by a European power. Bangkok, the capital, is one of the world's most visited cities, known for its ornate temples, vibrant street food culture, and famous floating markets. Thailand is a constitutional monarchy where the king holds deep cultural reverence, and has a strong Theravada Buddhist tradition.":
      "La Thailandia è un paese del Sud-est asiatico noto come la «terra dei sorrisi» ed è l’unico paese del Sud-est asiatico continentale che non sia mai stato colonizzato da una potenza europea. La capitale, Bangkok, è una delle città più visitate del mondo, nota per i suoi templi sontuosi, la vivace cultura del cibo di strada e i famosi mercati galleggianti. La Thailandia è una monarchia costituzionale in cui il re è circondato da una profonda venerazione, e ha una forte tradizione buddhista theravada.",
    // TW
    "Taiwan, officially the Republic of China, is an island state off the southeast coast of mainland China. The ROC government relocated to Taiwan in 1949 after losing the Chinese Civil War, and the island has since grown into a prosperous, high-tech democracy. Its political status is disputed — the People's Republic of China claims it as a province — but it functions as a self-governing state with its own military, currency and elections. Taiwan is the world's leading producer of advanced semiconductors and is known for its night markets, dramatic mountain scenery and vibrant civil society.":
      "Taiwan, ufficialmente Repubblica di Cina, è uno Stato insulare al largo della costa sud-orientale della Cina continentale. Il governo della Repubblica di Cina si trasferì a Taiwan nel 1949, dopo aver perso la guerra civile cinese, e da allora l’isola è diventata una democrazia prospera e tecnologicamente avanzata. Il suo status politico è conteso (la Repubblica Popolare Cinese la rivendica come una sua provincia), ma di fatto funziona come uno Stato che si governa da sé, con forze armate, moneta ed elezioni proprie. Taiwan è il primo produttore mondiale di semiconduttori avanzati ed è nota per i mercati notturni, gli spettacolari paesaggi montani e una società civile vivace.",
    // TL
    "Timor-Leste (East Timor) is one of the world's newest countries, gaining independence in 2002 after 24 years of Indonesian occupation following Portugal's withdrawal from its former colony. Located on the eastern half of the island of Timor in Southeast Asia, it is one of only two predominantly Roman Catholic nations in Asia. Timor-Leste has significant offshore oil and gas reserves and is home to remarkable coral reef systems in the Coral Triangle.":
      "Timor Est è uno dei paesi più giovani del mondo: ha ottenuto l’indipendenza nel 2002, dopo 24 anni di occupazione indonesiana seguiti al ritiro del Portogallo dalla sua ex colonia. Situato nella metà orientale dell’isola di Timor, nel Sud-est asiatico, è uno dei soli due paesi asiatici a maggioranza cattolica. Timor Est ha importanti riserve di petrolio e gas in mare e straordinarie barriere coralline nel Triangolo dei coralli.",
    // TM
    "Turkmenistan is a Central Asian country bordered by Kazakhstan, Uzbekistan, Afghanistan, Iran, and the Caspian Sea, and is one of the world's most isolated and authoritarian states. It holds the world's fourth-largest natural gas reserves and uses this wealth to provide heavily subsidized utilities and fuel to citizens. The country is home to the Darvaza gas crater — a natural gas field reportedly set alight in 1971 that still burns today, nicknamed the 'Door to Hell.'":
      "Il Turkmenistan è un paese dell’Asia centrale che confina con il Kazakistan, l’Uzbekistan, l’Afghanistan, l’Iran e il Mar Caspio, ed è uno degli Stati più isolati e autoritari del mondo. Possiede le quarte riserve di gas naturale del mondo e usa questa ricchezza per offrire ai cittadini servizi e carburante a prezzi fortemente sovvenzionati. Nel paese si trova il cratere di gas di Darvaza, un giacimento di gas naturale a cui, secondo i racconti, fu dato fuoco nel 1971 e che brucia ancora oggi, soprannominato la «porta dell’inferno».",
    // UZ
    "Uzbekistan is a double-landlocked Central Asian country that was the heartland of the ancient Silk Road, the trade network connecting China to the Mediterranean world. Cities like Samarkand and Bukhara were among the medieval world's greatest centers of Islamic scholarship, architecture, and commerce, with breathtaking tilework that rivals anything on Earth. Uzbekistan is also the birthplace of medieval mathematician al-Khwarizmi, from whose name the word 'algorithm' is ultimately derived.":
      "L’Uzbekistan è un paese dell’Asia centrale doppiamente senza sbocco sul mare che fu il cuore dell’antica Via della seta, la rete di commerci che collegava la Cina al mondo mediterraneo. Città come Samarcanda e Bukhara erano tra i più grandi centri medievali di studi islamici, architettura e commercio, con splendide decorazioni in maiolica che non hanno rivali al mondo. In Uzbekistan nacque anche il matematico medievale al-Khwarizmi, dal cui nome deriva in ultima analisi la parola «algoritmo».",
    // VN
    "Vietnam is a Southeast Asian country stretching 1,650 kilometers along the eastern Indochinese Peninsula with an extraordinarily long and varied coastline. Despite centuries of Chinese rule, French colonization, and a devastating war with American involvement that ended in 1975, Vietnam has maintained a strong and distinct cultural identity. Since the Doi Moi economic reforms of 1986, Vietnam has become one of Asia's fastest-growing economies, transforming from an agricultural society to a major manufacturing and export hub.":
      "Il Vietnam è un paese del Sud-est asiatico che si estende per 1.650 chilometri lungo la parte orientale della penisola indocinese, con una costa straordinariamente lunga e varia. Nonostante secoli di dominio cinese, la colonizzazione francese e una guerra devastante con il coinvolgimento degli Stati Uniti, terminata nel 1975, il Vietnam ha mantenuto un’identità culturale forte e originale. Dalle riforme economiche del Đổi Mới, nel 1986, è diventato una delle economie a più rapida crescita dell’Asia, passando da società agricola a grande polo manifatturiero e di esportazione.",
    // BH
    "Bahrain is a small island nation in the Persian Gulf and in 1932 made the first oil discovery in the Gulf outside Iran. It was the site of the ancient Dilmun civilization, one of the ancient world's great trading centers, and has been a regional hub for commerce and pearl diving for thousands of years. Bahrain is often considered one of the most socially liberal Gulf monarchies and has a cosmopolitan, diverse population.":
      "Il Bahrein è un piccolo Stato insulare nel golfo Persico, dove nel 1932 fu scoperto il primo petrolio del Golfo al di fuori dell’Iran. Qui fiorì l’antica civiltà di Dilmun, uno dei grandi centri commerciali del mondo antico, e da migliaia di anni è un polo regionale del commercio e della pesca delle perle. Il Bahrein è spesso considerato una delle monarchie del Golfo più aperte sul piano sociale e ha una popolazione cosmopolita e varia.",
    // IR
    "Iran, historically known as Persia, is home to one of the world's oldest continuous civilizations with a history spanning more than 5,000 years, including some of antiquity's greatest empires such as the Achaemenid Empire under Cyrus the Great. It is the world's largest Shia Muslim-majority country and has about 30 UNESCO World Heritage Sites including Persepolis, the ceremonial capital of the ancient Persian Empire. Iran holds the world's second-largest natural gas reserves and some of its largest oil reserves.":
      "L’Iran, storicamente noto come Persia, è la culla di una delle civiltà ininterrotte più antiche del mondo, con una storia di oltre 5.000 anni che comprende alcuni dei più grandi imperi dell’antichità, come l’Impero achemenide di Ciro il Grande. È il paese a maggioranza musulmana sciita più grande del mondo e conta una trentina di siti patrimonio dell’UNESCO, tra cui Persepoli, la capitale cerimoniale dell’antico Impero persiano. L’Iran possiede le seconde riserve di gas naturale del mondo e alcune delle maggiori riserve di petrolio.",
    // IQ
    "Iraq is located in the Fertile Crescent of western Asia, in the region of ancient Mesopotamia — the 'land between the rivers' of the Tigris and Euphrates — widely regarded as a cradle of civilization, where some of the earliest known writing, law codes and cities emerged. The ancient city of Babylon was one of the ancient world's most magnificent metropolises. Iraq holds the world's fifth-largest proven oil reserves and has extraordinary archaeological heritage including the ancient Sumerian city of Ur.":
      "L’Iraq si trova nella Mezzaluna fertile, in Asia occidentale, nella regione dell’antica Mesopotamia, la «terra tra i fiumi» Tigri ed Eufrate, considerata una culla della civiltà: qui nacquero alcune delle prime forme di scrittura, dei primi codici di leggi e delle prime città conosciute. L’antica Babilonia fu una delle metropoli più splendide del mondo antico. L’Iraq possiede le quinte riserve accertate di petrolio del mondo e uno straordinario patrimonio archeologico, tra cui l’antica città sumera di Ur.",
    // IL
    "Israel is a small Middle Eastern country on the eastern shore of the Mediterranean Sea, established in 1948 as the world's only Jewish-majority state and the historical homeland of the Jewish people. Jerusalem, its proclaimed capital, is one of the world's oldest continuously inhabited cities and is sacred to Judaism, Christianity, and Islam. Israel has developed one of the world's most innovative technology sectors, often called 'Silicon Wadi,' with more startup companies per capita than almost any other nation.":
      "Israele è un piccolo paese del Medio Oriente sulla sponda orientale del Mediterraneo, fondato nel 1948 come unico Stato a maggioranza ebraica del mondo e patria storica del popolo ebraico. Gerusalemme, che Israele ha proclamato sua capitale, è una delle città abitate ininterrottamente più antiche del mondo ed è sacra per l’ebraismo, il cristianesimo e l’islam. Israele ha sviluppato uno dei settori tecnologici più innovativi del mondo, spesso chiamato «Silicon Wadi», con più startup per abitante di quasi ogni altro paese.",
    // JO
    "Jordan is a small Arab kingdom in the heart of the Middle East, home to Petra — the ancient Nabataean city carved into rose-red sandstone cliffs — one of the world's most spectacular archaeological sites and one of the New Seven Wonders of the World. The Dead Sea on Jordan's western border is the lowest land on Earth, about 440 meters below sea level and still falling, and its hypersaline waters allow bathers to float effortlessly. Jordan has been a relatively stable center in a volatile region and hosts millions of refugees.":
      "La Giordania è un piccolo regno arabo nel cuore del Medio Oriente, dove si trova Petra, l’antica città nabatea scolpita in pareti di arenaria rosa: uno dei siti archeologici più spettacolari del mondo e una delle sette nuove meraviglie del mondo. Il Mar Morto, sul confine occidentale, è il punto più basso delle terre emerse, circa 440 metri sotto il livello del mare e sempre più giù, e le sue acque ipersaline permettono di galleggiare senza alcuno sforzo. La Giordania è un centro relativamente stabile in una regione instabile e accoglie milioni di rifugiati.",
    // KW
    "Kuwait is a small emirate in the northwestern Persian Gulf with some of the world's largest proven oil reserves. It was occupied by Iraq in 1990 and liberated by a US-led coalition in the 1991 Gulf War, an event that shaped modern Middle Eastern geopolitics. Kuwait has used its oil wealth to develop generous social services for its citizens, including free healthcare, education, and no personal income tax.":
      "Il Kuwait è un piccolo emirato nel nord-ovest del golfo Persico con alcune delle maggiori riserve accertate di petrolio del mondo. Nel 1990 fu occupato dall’Iraq e nel 1991 fu liberato da una coalizione guidata dagli Stati Uniti nella guerra del Golfo, un evento che ha segnato la geopolitica moderna del Medio Oriente. Il Kuwait ha usato la ricchezza del petrolio per offrire ai cittadini servizi sociali generosi, tra cui sanità e istruzione gratuite e nessuna imposta sul reddito delle persone.",
    // LB
    "Lebanon is a small country on the eastern Mediterranean coast with an extraordinarily diverse cultural heritage shaped by Phoenician, Greek, Roman, Arab, Crusader, Ottoman, and French influences. Once called the 'Switzerland of the Middle East' for its banking sector and cosmopolitan lifestyle, Beirut was a major regional cultural and commercial center. Lebanon is home to the ancient cedars of Lebanon, celebrated in the Bible and depicted prominently on the national flag and coat of arms.":
      "Il Libano è un piccolo paese sulla costa orientale del Mediterraneo con un patrimonio culturale straordinariamente vario, plasmato da influenze fenicie, greche, romane, arabe, crociate, ottomane e francesi. Un tempo chiamata la «Svizzera del Medio Oriente» per il suo settore bancario e lo stile di vita cosmopolita, Beirut era un grande centro culturale e commerciale della regione. In Libano crescono gli antichi cedri del Libano, celebrati nella Bibbia e raffigurati in primo piano sulla bandiera e sullo stemma nazionali.",
    // OM
    "Oman is located on the southeastern corner of the Arabian Peninsula with coastlines on the Arabian Sea and Gulf of Oman, and is one of the oldest independent states in the Arab world with a seafaring and trading tradition stretching back 5,000 years. The Sultan of Oman has historically pursued a carefully balanced foreign policy, maintaining good relations across regional political divides. Oman is known for its beautiful wadis, ancient forts, and frankincense production from the southern Dhofar region.":
      "L’Oman si trova nell’angolo sud-orientale della penisola arabica, con coste sul Mare Arabico e sul golfo dell’Oman, ed è uno degli Stati indipendenti più antichi del mondo arabo, con una tradizione marinara e commerciale che risale a 5.000 anni fa. Il sultano dell’Oman ha storicamente seguito una politica estera attentamente equilibrata, mantenendo buoni rapporti con tutte le parti della regione. L’Oman è noto per i suoi splendidi uadi, le antiche fortezze e la produzione di incenso nella regione meridionale del Dhofar.",
    // PS
    "Palestine refers to the Palestinian territories of the West Bank and the Gaza Strip, home to a population of around 5 million Palestinians. The region has deep historical and religious significance to Judaism, Christianity, and Islam — Jerusalem contains some of the most sacred sites for all three faiths. The Palestinian Authority, established following the 1993 Oslo Accords, exercises limited self-governance in parts of the West Bank.":
      "Con Palestina si indicano i territori palestinesi della Cisgiordania e della Striscia di Gaza, dove vivono circa 5 milioni di palestinesi. La regione ha un profondo significato storico e religioso per l’ebraismo, il cristianesimo e l’islam: a Gerusalemme si trovano alcuni dei luoghi più sacri di tutte e tre le fedi. L’Autorità nazionale palestinese, nata dopo gli accordi di Oslo del 1993, esercita un autogoverno limitato in parte della Cisgiordania.",
    // QA
    "Qatar is a small peninsula in the Persian Gulf with one of the world's highest per-capita incomes, driven by its enormous natural gas reserves — the world's third-largest. It is home to Al Jazeera, one of the world's most widely watched international news networks, launched in 1996. Qatar hosted the 2022 FIFA World Cup, becoming the first Arab and Muslim-majority country to host the tournament, a milestone of major cultural significance.":
      "Il Qatar è una piccola penisola nel golfo Persico con uno dei redditi pro capite più alti del mondo, grazie alle sue enormi riserve di gas naturale, le terze del mondo. È la sede di Al Jazeera, una delle reti di notizie internazionali più seguite del mondo, nata nel 1996. Nel 2022 il Qatar ha ospitato i Mondiali di calcio FIFA, primo paese arabo e a maggioranza musulmana a farlo: una tappa di grande significato culturale.",
    // SA
    "Saudi Arabia is the largest country in the Middle East and the birthplace of Islam, home to its two holiest cities — Mecca and Medina — which together receive millions of Muslim pilgrims every year for the Hajj and Umrah. The country holds the world's second-largest proven oil reserves and is the world's largest oil exporter, making it a central player in global energy markets. Saudi Arabia is governed as an absolute monarchy by the Al Saud royal family and is undergoing significant social and economic reform.":
      "L’Arabia Saudita è il paese più grande del Medio Oriente e la culla dell’islam: qui si trovano le sue due città più sante, La Mecca e Medina, che ogni anno accolgono milioni di pellegrini musulmani per l’hajj e la umra. Il paese possiede le seconde riserve accertate di petrolio del mondo ed è il primo esportatore mondiale di petrolio, il che ne fa un attore centrale dei mercati energetici globali. L’Arabia Saudita è una monarchia assoluta retta dalla famiglia reale Al Saud e sta attraversando importanti riforme sociali ed economiche.",
    // SY
    "Syria is one of the oldest inhabited regions in the world, home to some of humanity's earliest permanent settlements, and Damascus is often cited as the world's oldest continuously inhabited city. The country has extraordinary historical heritage, including the ancient cities of Aleppo, Palmyra, and Bosra, all UNESCO World Heritage Sites. Syria experienced a devastating civil war from 2011 until the fall of Bashar al-Assad in December 2024, which caused immense destruction to its people and to irreplaceable archaeological sites.":
      "La Siria è una delle regioni abitate più antiche del mondo, con alcuni dei primi insediamenti stabili dell’umanità, e Damasco è spesso indicata come la città abitata ininterrottamente più antica del mondo. Il paese ha uno straordinario patrimonio storico, tra cui le antiche città di Aleppo, Palmira e Bosra, tutte patrimonio dell’UNESCO. Dal 2011 fino alla caduta di Bashar al-Assad, nel dicembre 2024, la Siria è stata devastata da una guerra civile che ha causato enormi distruzioni alla popolazione e a siti archeologici insostituibili.",
    // TR
    "Turkey is a transcontinental country bridging Europe and Asia, with most of its territory on the Anatolian Peninsula. Istanbul, its largest city, was historically known as Constantinople and served as the imperial capital of both the Byzantine and Ottoman Empires for over a millennium. Turkey is home to extraordinary natural and archaeological wonders including Cappadocia's surreal rock formations, the ancient Greek city of Ephesus, and the Hagia Sophia.":
      "La Turchia è un paese transcontinentale che fa da ponte tra Europa e Asia, con la maggior parte del territorio nella penisola anatolica. Istanbul, la città più grande, era storicamente nota come Costantinopoli e fu per oltre mille anni la capitale imperiale prima dell’Impero bizantino e poi di quello ottomano. In Turchia si trovano straordinarie meraviglie naturali e archeologiche, come le surreali formazioni rocciose della Cappadocia, l’antica città greca di Efeso e la basilica di Santa Sofia.",
    // AE
    "The United Arab Emirates is a federation of seven emirates on the southeastern Arabian Peninsula that has transformed from a collection of small fishing and pearl-diving communities into one of the world's wealthiest nations in barely five decades, driven by oil revenues and economic diversification. Dubai is home to the Burj Khalifa, the world's tallest building, and has become a global hub for aviation, finance, tourism, and international business. Abu Dhabi, the capital emirate, holds the majority of the federation's oil wealth.":
      "Gli Emirati Arabi Uniti sono una federazione di sette emirati nel sud-est della penisola arabica che in appena cinquant’anni è passata da un insieme di piccoli villaggi di pescatori e di pescatori di perle a uno dei paesi più ricchi del mondo, grazie ai proventi del petrolio e alla diversificazione dell’economia. A Dubai si trova il Burj Khalifa, l’edificio più alto del mondo, e la città è diventata un polo mondiale del trasporto aereo, della finanza, del turismo e degli affari internazionali. Abu Dhabi, l’emirato della capitale, detiene la maggior parte della ricchezza petrolifera della federazione.",
    // YE
    "Yemen is located at the southern tip of the Arabian Peninsula where the Red Sea meets the Gulf of Aden, and is home to some of the Arabian Peninsula's oldest human settlements. The ancient city of Sana'a, the capital, features distinctive tower houses decorated with geometric plasterwork and is a UNESCO World Heritage Site. Yemen is one of the Arab world's poorest nations and the island of Socotra — part of Yemen — is sometimes called the 'Galápagos of the Indian Ocean' for its extraordinary endemic biodiversity.":
      "Lo Yemen si trova sulla punta meridionale della penisola arabica, dove il Mar Rosso incontra il golfo di Aden, e ospita alcuni dei più antichi insediamenti umani della penisola arabica. L’antica città di Sana’a, la capitale, è famosa per le sue case-torre decorate con motivi geometrici in stucco ed è patrimonio dell’UNESCO. Lo Yemen è uno dei paesi più poveri del mondo arabo, e l’isola di Socotra, che ne fa parte, è a volte chiamata le «Galápagos dell’oceano Indiano» per la sua straordinaria biodiversità endemica.",
    // AG
    "Antigua and Barbuda is a twin-island Caribbean nation said to have 365 beaches — one for each day of the year — and for hosting Antigua Sailing Week, one of the world's most celebrated regattas. The island of Antigua was a major British Royal Navy base in the 18th century, with English Harbour preserving the historic dockyard where Admiral Horatio Nelson was stationed. The country gained independence from Britain in 1981.":
      "Antigua e Barbuda è un paese caraibico formato da due isole, che si dice abbiano 365 spiagge, una per ogni giorno dell’anno, e che ospita l’Antigua Sailing Week, una delle regate più celebri del mondo. Nel XVIII secolo l’isola di Antigua fu un’importante base della Royal Navy britannica: a English Harbour si conserva lo storico cantiere navale dove prestò servizio l’ammiraglio Horatio Nelson. Il paese ha ottenuto l’indipendenza dalla Gran Bretagna nel 1981.",
    // AR
    "Argentina is the second-largest country in South America, stretching from the subtropical north down to sub-Antarctic Patagonia and Tierra del Fuego. Buenos Aires, the capital, is a cosmopolitan city strongly influenced by European immigration and known for its tango music and dance, vibrant cultural scene, and world-class restaurants. Argentina has won the FIFA World Cup three times and produced celebrated writers including Jorge Luis Borges.":
      "L’Argentina è il secondo paese più grande del Sud America e si estende dal nord subtropicale fino alla Patagonia subantartica e alla Terra del Fuoco. La capitale, Buenos Aires, è una città cosmopolita fortemente segnata dall’immigrazione europea e nota per la musica e la danza del tango, la vivace vita culturale e ristoranti di livello mondiale. L’Argentina ha vinto tre volte i Mondiali di calcio e ha dato i natali a scrittori celebri come Jorge Luis Borges.",
    // BS
    "The Bahamas is an archipelago of about 700 islands and 2,400 cays in the Atlantic Ocean north of Cuba, and is the site of Christopher Columbus's first landfall in the Americas on October 12, 1492. Today the Bahamas is one of the Caribbean's most prosperous nations, with tourism and offshore financial services as its main economic pillars. Its turquoise waters, coral reefs, and marine life make it a world-class scuba diving and sailing destination.":
      "Le Bahamas sono un arcipelago di circa 700 isole e 2.400 isolotti (cay) nell’oceano Atlantico a nord di Cuba, e qui Cristoforo Colombo toccò per la prima volta le Americhe, il 12 ottobre 1492. Oggi le Bahamas sono uno dei paesi più prosperi dei Caraibi, con il turismo e i servizi finanziari offshore come pilastri dell’economia. Le acque turchesi, le barriere coralline e la ricchezza della vita marina ne fanno una meta di prim’ordine per le immersioni e la vela.",
    // BB
    "Barbados is the easternmost island in the Caribbean and is widely credited as the birthplace of rum — production from molasses began on Barbadian sugar plantations in the 17th century. The island was continuously under British rule from 1625 until independence in 1966, making it one of the most stable British colonial territories. In 2021, Barbados transitioned from a constitutional monarchy to a republic, with Rihanna — its most famous daughter — named a National Hero.":
      "Barbados è l’isola più orientale dei Caraibi ed è considerata da molti la patria del rum: la sua produzione a partire dalla melassa cominciò nel XVII secolo nelle piantagioni di canna da zucchero dell’isola. Fu ininterrottamente sotto il dominio britannico dal 1625 fino all’indipendenza, nel 1966, il che ne fa uno dei territori coloniali britannici più stabili. Nel 2021 Barbados è passata da monarchia costituzionale a repubblica, e Rihanna, la sua figlia più famosa, è stata proclamata eroina nazionale.",
    // BZ
    "Belize is the only Central American country with English as its official language and has extraordinary natural and cultural heritage. The Mesoamerican Barrier Reef, the second-longest coral reef in the world, runs along its entire Caribbean coastline. Belize also contains a remarkable concentration of ancient Maya sites scattered throughout its jungles, including the great city of Caracol, and gained independence from Britain (as British Honduras) in 1981.":
      "Il Belize è l’unico paese dell’America centrale che ha l’inglese come lingua ufficiale e ha uno straordinario patrimonio naturale e culturale. La barriera corallina mesoamericana, la seconda barriera corallina più lunga del mondo, corre lungo tutta la sua costa caraibica. Il Belize custodisce anche una notevole concentrazione di antichi siti maya sparsi nella giungla, tra cui la grande città di Caracol, e ha ottenuto l’indipendenza dalla Gran Bretagna (con il nome di Honduras britannico) nel 1981.",
    // BO
    "Bolivia is a landlocked South American country with one of the world's highest and most isolated seats of government — La Paz, the administrative capital, sits at over 3,600 meters above sea level. The country has the world's largest salt flat, Salar de Uyuni (10,582 sq km), which becomes the world's largest natural mirror when flooded with a thin film of water. Bolivia also holds the world's largest known lithium resources, a metal critical for electric vehicle batteries.":
      "La Bolivia è un paese senza sbocco sul mare del Sud America con una delle sedi di governo più alte e isolate del mondo: La Paz, la capitale amministrativa, si trova a oltre 3.600 metri sul livello del mare. Il paese ha la più grande distesa salata del mondo, il Salar de Uyuni (10.582 km²), che quando è coperto da un velo d’acqua diventa il più grande specchio naturale del mondo. La Bolivia possiede anche le maggiori risorse di litio conosciute al mondo, un metallo fondamentale per le batterie delle auto elettriche.",
    // BR
    "Brazil is the largest country in South America and the fifth-largest in the world, home to the Amazon Rainforest — the world's largest tropical rainforest — which contains roughly 10% of all species on Earth. Brazil has one of the world's most diverse populations, shaped by Indigenous, African, Portuguese, and subsequent immigrant heritage from around the world. It is renowned for its Carnival festival, passionate football culture, and the music genres of samba and bossa nova.":
      "Il Brasile è il paese più grande del Sud America e il quinto del mondo, e ospita la foresta amazzonica, la più grande foresta pluviale tropicale del mondo, che contiene circa il 10% di tutte le specie della Terra. Il Brasile ha una delle popolazioni più varie del mondo, plasmata dall’eredità indigena, africana e portoghese e poi da immigrati arrivati da tutto il mondo. È famoso per il Carnevale, la passione per il calcio e generi musicali come la samba e la bossa nova.",
    // CA
    "Canada is the second-largest country in the world by total area, spanning six time zones from the Atlantic to the Pacific to the Arctic Ocean. It is a bilingual nation with English and French as official languages, reflecting its complex colonial history and the distinct heritage of its Francophone population, particularly in Quebec. Canada is known for its vast and diverse natural landscapes, multicultural cities, and a universal healthcare system.":
      "Il Canada è il secondo paese più grande del mondo per superficie totale e si estende su sei fusi orari, dall’Atlantico al Pacifico fino al Mar Glaciale Artico. È un paese bilingue, con l’inglese e il francese come lingue ufficiali, a testimonianza della sua complessa storia coloniale e dell’identità distinta della popolazione francofona, soprattutto in Québec. Il Canada è noto per i suoi paesaggi naturali vasti e vari, le città multiculturali e un sistema sanitario universale.",
    // CL
    "Chile is a long, narrow country stretching approximately 4,300 kilometers along South America's western coast, from the world's driest non-polar desert in the north to Patagonian glaciers and Cape Horn in the south. The Atacama Desert in northern Chile is so dry that in some areas no rainfall has ever been recorded. Easter Island (Rapa Nui), famous for its mysterious moai statues carved by the Rapa Nui people, is a Chilean Pacific territory.":
      "Il Cile è un paese lungo e stretto che si estende per circa 4.300 chilometri lungo la costa occidentale del Sud America, dal deserto non polare più arido del mondo, a nord, fino ai ghiacciai della Patagonia e a Capo Horn, a sud. Il deserto di Atacama, nel nord del Cile, è così secco che in alcune zone non è mai stata registrata una sola pioggia. L’isola di Pasqua (Rapa Nui), famosa per i misteriosi moai scolpiti dal popolo rapa nui, è un territorio cileno nel Pacifico.",
    // CO
    "Colombia is the only South American country with coastlines on both the Caribbean Sea and the Pacific Ocean, situated in the continent's northwestern corner. It is the world's top producer of emeralds and also produces significant coal, oil, and the world-famous Colombian coffee. Colombia has more bird species (over 1,900) than any other country on Earth, making it a premier destination for birdwatchers.":
      "La Colombia è l’unico paese del Sud America con coste sia sul Mar dei Caraibi sia sull’oceano Pacifico e si trova nell’angolo nord-occidentale del continente. È il primo produttore mondiale di smeraldi e produce anche grandi quantità di carbone, petrolio e il celebre caffè colombiano. La Colombia ha più specie di uccelli (oltre 1.900) di qualunque altro paese della Terra, ed è quindi una meta d’eccellenza per il birdwatching.",
    // CR
    "Costa Rica is a Central American country celebrated for its pioneering environmental policies and extraordinary biodiversity, protecting more than 25% of its territory in national parks, wildlife refuges, and biological reserves. It abolished its military in 1948 and has since channeled resources into education and healthcare. Costa Rica generates the vast majority of its electricity from renewable sources, primarily hydropower, wind, and geothermal energy from its chain of active volcanoes.":
      "La Costa Rica è un paese dell’America centrale celebre per le sue politiche ambientali pionieristiche e una biodiversità straordinaria: protegge oltre il 25% del suo territorio con parchi nazionali, rifugi faunistici e riserve biologiche. Nel 1948 ha abolito l’esercito e da allora ha destinato le risorse all’istruzione e alla sanità. La Costa Rica produce la grandissima parte della sua elettricità da fonti rinnovabili, soprattutto idroelettrica, eolica e geotermica, grazie alla sua catena di vulcani attivi.",
    // CU
    "Cuba is the largest island in the Caribbean Sea, known internationally for its preserved classic American cars from the 1950s, hand-rolled cigars, rum, and vibrant music and dance traditions including salsa, son cubano, and mambo. The country has been governed by a communist government since the Cuban Revolution of 1959. Despite economic challenges, Cuba has an unusually high number of doctors per capita and has developed a significant pharmaceutical and medical biotechnology sector.":
      "Cuba è l’isola più grande del Mar dei Caraibi, nota nel mondo per le auto americane d’epoca degli anni Cinquanta ancora in circolazione, i sigari arrotolati a mano, il rum e le vivaci tradizioni musicali e di ballo, come la salsa, il son cubano e il mambo. Dalla rivoluzione cubana del 1959 il paese è governato da un regime comunista. Nonostante le difficoltà economiche, Cuba ha un numero di medici per abitante insolitamente alto e ha sviluppato un importante settore farmaceutico e biotecnologico.",
    // DM
    "Dominica is known as the 'Nature Isle of the Caribbean' for its lush, volcanic landscape, hot springs, and some of the last well-preserved primary rainforest in the Eastern Caribbean. Not to be confused with the Dominican Republic, Dominica is home to the Kalinago people — descendants of the island's pre-Columbian inhabitants — who maintain their own territory on the island's eastern coast. The island has a growing eco-tourism industry.":
      "Dominica è nota come l’«isola della natura dei Caraibi» per il suo rigoglioso paesaggio vulcanico, le sorgenti termali e alcune delle ultime foreste pluviali primarie ben conservate dei Caraibi orientali. Da non confondere con la Repubblica Dominicana, Dominica è la terra del popolo kalinago, discendente degli abitanti precolombiani dell’isola, che ha un proprio territorio sulla costa orientale. L’ecoturismo sull’isola è in crescita.",
    // DO
    "The Dominican Republic shares the island of Hispaniola with Haiti and its capital, Santo Domingo, founded by Bartholomew Columbus in 1496, is the oldest continuously inhabited European settlement in the Americas. It is the most visited country in the Caribbean, with large resort areas along its northern and eastern coasts. Santo Domingo is home to the Cathedral of Santa María la Menor (1512), the oldest cathedral in the Americas.":
      "La Repubblica Dominicana condivide l’isola di Hispaniola con Haiti, e la sua capitale, Santo Domingo, fondata da Bartolomeo Colombo nel 1496, è il più antico insediamento europeo abitato ininterrottamente nelle Americhe. È il paese più visitato dei Caraibi, con grandi zone turistiche lungo le coste settentrionale e orientale. A Santo Domingo si trova la cattedrale di Santa María la Menor (1512), la più antica cattedrale delle Americhe.",
    // EC
    "Ecuador is a small country on South America's northwestern coast named after the equator that runs through its territory. It is considered one of the world's most biodiverse countries by land area, and the Galápagos Islands — an Ecuadorian archipelago 1,000 kilometers offshore — are where Charles Darwin developed key insights that led to his theory of natural selection. Ecuador was the first country to enshrine the legal rights of nature in its national constitution, in 2008.":
      "L’Ecuador è un piccolo paese sulla costa nord-occidentale del Sud America che prende il nome dall’equatore, che ne attraversa il territorio. È considerato uno dei paesi con la maggiore biodiversità al mondo in rapporto alla superficie, e le isole Galápagos, un arcipelago ecuadoriano a 1.000 chilometri dalla costa, sono il luogo in cui Charles Darwin ebbe le intuizioni chiave che lo portarono alla teoria della selezione naturale. Nel 2008 l’Ecuador è stato il primo paese a riconoscere nella propria Costituzione i diritti della natura.",
    // SV
    "El Salvador is the smallest and most densely populated country in Central America and the only one without a Caribbean coastline. It is known for its surf culture along the Pacific coast, the ancient Maya village of Joya de Cerén (preserved by volcanic ash and called the 'Pompeii of the Americas'), and its chain of active volcanoes. El Salvador became the first country in the world to adopt Bitcoin as legal tender in 2021, though it dropped that status in 2025.":
      "El Salvador è il paese più piccolo e più densamente popolato dell’America centrale e l’unico senza una costa sui Caraibi. È noto per la cultura del surf lungo la costa del Pacifico, per l’antico villaggio maya di Joya de Cerén (conservato sotto la cenere vulcanica e chiamato la «Pompei delle Americhe») e per la sua catena di vulcani attivi. Nel 2021 El Salvador è stato il primo paese al mondo ad adottare il Bitcoin come moneta a corso legale, status a cui ha poi rinunciato nel 2025.",
    // GD
    "Grenada, the 'Spice Isle,' is famous for its nutmeg and mace, along with cinnamon, cloves, and ginger. This small Caribbean island gained independence from Britain in 1974. St George's, the capital, with its horseshoe-shaped harbor ringed by colorful colonial buildings and overlooked by a French fort, is widely considered one of the most beautiful harbor towns in the Caribbean.":
      "Grenada, l’«isola delle spezie», è famosa per la noce moscata e il macis, oltre che per la cannella, i chiodi di garofano e lo zenzero. Questa piccola isola caraibica ha ottenuto l’indipendenza dalla Gran Bretagna nel 1974. La capitale, Saint George’s, con il suo porto a ferro di cavallo circondato da colorati edifici coloniali e dominato da un forte francese, è considerata una delle più belle città portuali dei Caraibi.",
    // GT
    "Guatemala is the most populous country in Central America and was the heartland of the ancient Maya civilization, which built cities with sophisticated astronomical observatories and developed one of the few fully developed writing systems in the pre-Columbian Americas. The Maya Long Count calendar, whose great cycle ended in December 2012, attracted global attention that year. The colonial capital Antigua Guatemala is a UNESCO World Heritage Site.":
      "Il Guatemala è il paese più popoloso dell’America centrale e fu il cuore dell’antica civiltà maya, che costruì città con sofisticati osservatori astronomici e sviluppò uno dei pochi sistemi di scrittura completi delle Americhe precolombiane. Il calendario maya del Lungo Computo, il cui grande ciclo si chiuse nel dicembre 2012, quell’anno attirò l’attenzione di tutto il mondo. L’antica capitale coloniale, Antigua Guatemala, è patrimonio dell’UNESCO.",
    // GY
    "Guyana is the only English-speaking country in South America, sharing borders with Venezuela, Brazil, and Suriname, and was formerly British Guiana before independence in 1966. More than 80% of its territory is covered by tropical rainforest, among the most intact in South America. The discovery of major offshore oil reserves in 2015 has made Guyana one of the world's fastest-growing economies.":
      "La Guyana è l’unico paese di lingua inglese del Sud America; confina con il Venezuela, il Brasile e il Suriname e, prima dell’indipendenza nel 1966, si chiamava Guyana britannica. Oltre l’80% del suo territorio è coperto da foresta pluviale tropicale, tra le più intatte del Sud America. La scoperta di grandi riserve di petrolio in mare, nel 2015, ha fatto della Guyana una delle economie a più rapida crescita del mondo.",
    // HT
    "Haiti occupies the western third of Hispaniola in the Caribbean and in 1804 became the first Black republic in the world and the first nation established through a successful slave revolt — the Haitian Revolution inspired abolitionists worldwide. Haiti has a rich culture deeply connected to West African traditions, with Haitian Creole spoken nationwide and Vodou practiced alongside Roman Catholicism. Despite significant challenges, it has a vibrant artistic tradition including internationally recognized painting and sculpture.":
      "Haiti occupa il terzo occidentale dell’isola di Hispaniola, nei Caraibi, e nel 1804 divenne la prima repubblica nera del mondo e il primo Stato nato da una rivolta di schiavi riuscita: la rivoluzione haitiana ispirò gli abolizionisti di tutto il mondo. Haiti ha una ricca cultura profondamente legata alle tradizioni dell’Africa occidentale: il creolo haitiano è parlato in tutto il paese e il vudù è praticato accanto al cattolicesimo. Nonostante le grandi difficoltà, ha una vivace tradizione artistica, con una pittura e una scultura apprezzate a livello internazionale.",
    // HN
    "Honduras is a Central American country with coastlines on the Caribbean Sea and the Pacific, home to Copán — one of the most important archaeological sites of the ancient Maya, known for its elaborately carved stelae and hieroglyphic stairway. The Bay Islands off the Caribbean coast are renowned for scuba diving due to their position on the Mesoamerican Barrier Reef. Honduras is one of Central America's most biodiverse countries.":
      "L’Honduras è un paese dell’America centrale con coste sul Mar dei Caraibi e sul Pacifico, dove si trova Copán, uno dei siti archeologici più importanti dell’antica civiltà maya, noto per le sue stele riccamente scolpite e la scalinata dei geroglifici. Le isole della Baia, al largo della costa caraibica, sono famose per le immersioni grazie alla loro posizione sulla barriera corallina mesoamericana. L’Honduras è uno dei paesi con la maggiore biodiversità dell’America centrale.",
    // JM
    "Jamaica is a small Caribbean island that has had a cultural influence on the world far exceeding its size. It is the birthplace of reggae music, popularized globally by Bob Marley, and of Rastafarianism. Jamaica has produced some of history's greatest sprinters, including Usain Bolt who set world records at the 2009 World Championships, and gained independence from Britain in 1962. The island is known for its Blue Mountains, vibrant markets, and jerk cuisine.":
      "La Giamaica è una piccola isola caraibica che ha avuto sul mondo un’influenza culturale ben superiore alle sue dimensioni. È la patria della musica reggae, resa celebre in tutto il mondo da Bob Marley, e del movimento rastafari. La Giamaica ha dato alcuni dei più grandi velocisti della storia, tra cui Usain Bolt, che stabilì i record del mondo ai Mondiali di atletica del 2009, e ha ottenuto l’indipendenza dalla Gran Bretagna nel 1962. L’isola è nota per le Blue Mountains, i mercati vivaci e la cucina jerk.",
    // MX
    "Mexico is one of the world's largest countries by area, located in southern North America, and Mexico City — built on the ancient Aztec capital Tenochtitlan — is one of the Western Hemisphere's largest and most historic cities. Mexico was the center of major pre-Columbian civilizations including the Aztec Empire and the Maya, and today is the world's largest silver producer. Its culinary tradition has been recognized by UNESCO as Intangible Cultural Heritage of Humanity.":
      "Il Messico è uno dei paesi più grandi del mondo per superficie e si trova nella parte meridionale dell’America del Nord; Città del Messico, costruita sull’antica capitale azteca Tenochtitlán, è una delle città più grandi e ricche di storia dell’emisfero occidentale. Il Messico fu il centro di grandi civiltà precolombiane, come l’Impero azteco e i maya, e oggi è il primo produttore mondiale di argento. La sua tradizione culinaria è stata riconosciuta dall’UNESCO come patrimonio culturale immateriale dell’umanità.",
    // NI
    "Nicaragua is the largest country in Central America by area, known as the 'Land of Lakes and Volcanoes' for its dramatic landscape. Lake Nicaragua is famous for its bull sharks, which swim up the San Juan River from the Caribbean Sea, leaping its rapids like salmon. Nicaragua gained independence from Spain in 1821 and was the site of significant revolutionary conflict in the late 1970s and 1980s.":
      "Il Nicaragua è il paese più grande dell’America centrale per superficie, noto come la «terra dei laghi e dei vulcani» per i suoi paesaggi spettacolari. Il lago Nicaragua è famoso per gli squali leuca, che risalgono il fiume San Juan dal Mar dei Caraibi superandone le rapide a balzi, come i salmoni. Il Nicaragua ottenne l’indipendenza dalla Spagna nel 1821 e alla fine degli anni Settanta e negli anni Ottanta fu teatro di importanti conflitti rivoluzionari.",
    // PA
    "Panama is located at the narrow isthmus connecting North and South America and is home to the Panama Canal, one of the world's most important engineering achievements, connecting the Pacific and Atlantic Oceans and handling around 5% of global trade. The canal was completed in 1914 and transferred to Panamanian sovereignty in 1999. Panama has extraordinary biodiversity, with more bird species than the continental United States and Canada combined.":
      "Il Panama si trova sullo stretto istmo che unisce l’America del Nord e l’America del Sud, ed è attraversato dal canale di Panama, una delle opere d’ingegneria più importanti del mondo, che collega l’oceano Pacifico e l’Atlantico e gestisce circa il 5% del commercio mondiale. Il canale fu completato nel 1914 e passò sotto la sovranità panamense nel 1999. Il Panama ha una biodiversità straordinaria, con più specie di uccelli degli Stati Uniti continentali e del Canada messi insieme.",
    // PY
    "Paraguay is a landlocked South American country bordered by Argentina, Brazil, and Bolivia, and is one of only two landlocked countries on the continent. Despite its landlocked status, it is a major electricity exporter from the Itaipú Dam, one of the world's largest hydroelectric power plants. Paraguay is notable for being the only country in the Americas where most of the population speaks an indigenous language, Guaraní, which is official alongside Spanish.":
      "Il Paraguay è un paese senza sbocco sul mare del Sud America che confina con l’Argentina, il Brasile e la Bolivia, ed è uno dei soli due paesi del continente senza sbocco sul mare. Nonostante questo, è un grande esportatore di elettricità grazie alla diga di Itaipú, una delle centrali idroelettriche più grandi del mondo. Il Paraguay si distingue per essere l’unico paese delle Americhe in cui la maggior parte della popolazione parla una lingua indigena, il guaraní, lingua ufficiale insieme allo spagnolo.",
    // PE
    "Peru is located in western South America and was the center of the Inca Empire, the largest empire in pre-Columbian America, which at its peak stretched from present-day Colombia to Chile. Machu Picchu, the 15th-century Inca citadel perched at 2,430 meters in the Andes, is one of the world's most visited and photographed archaeological sites. Peru has extraordinary ecological diversity spanning the Andes mountains, the Amazon jungle (covering over 60% of the country), and a coastal desert.":
      "Il Perù si trova nella parte occidentale del Sud America e fu il centro dell’Impero inca, il più grande impero dell’America precolombiana, che al suo apice si estendeva dall’attuale Colombia fino al Cile. Machu Picchu, la cittadella inca del XV secolo arroccata a 2.430 metri sulle Ande, è uno dei siti archeologici più visitati e fotografati del mondo. Il Perù ha una varietà ecologica straordinaria, tra la cordigliera delle Ande, la foresta amazzonica (che copre oltre il 60% del paese) e un deserto costiero.",
    // KN
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere by both area and population, a twin-island Caribbean nation in the Lesser Antilles. Saint Kitts was Britain's first Caribbean colony, established in 1623, and served as the base for subsequent colonization of other islands. The country gained independence in 1983 and Brimstone Hill Fortress — a UNESCO World Heritage Site — stands as an impressive reminder of the colonial era.":
      "Saint Kitts e Nevis è lo Stato sovrano più piccolo dell’emisfero occidentale sia per superficie sia per popolazione: un paese caraibico di due isole nelle Piccole Antille. Saint Kitts fu la prima colonia britannica nei Caraibi, fondata nel 1623, e servì da base per la successiva colonizzazione di altre isole. Il paese ha ottenuto l’indipendenza nel 1983, e la fortezza di Brimstone Hill, patrimonio dell’UNESCO, è un imponente ricordo dell’epoca coloniale.",
    // LC
    "Saint Lucia is a Caribbean island nation sometimes called 'Helen of the West Indies' because it was fought over so intensely that it changed hands between Britain and France fourteen times. The Pitons — two dramatic volcanic spires rising from the sea on the island's southwestern coast — are a UNESCO World Heritage Site. Saint Lucia is known for its rum production, jazz festival, and one of the highest densities of Nobel Prize winners per capita of any country in the world.":
      "Saint Lucia è uno Stato insulare dei Caraibi a volte chiamato l’«Elena delle Indie occidentali», perché fu contesa così aspramente da passare quattordici volte dalla Gran Bretagna alla Francia e viceversa. I Pitons, due spettacolari guglie vulcaniche che si alzano dal mare sulla costa sud-occidentale dell’isola, sono patrimonio dell’UNESCO. Saint Lucia è nota per la produzione di rum, il festival jazz e una delle più alte concentrazioni di premi Nobel per abitante di qualunque paese al mondo.",
    // VC
    "Saint Vincent and the Grenadines is a Caribbean island nation consisting of the main island of Saint Vincent and 32 smaller Grenadine islands and cays. The Grenadines — including Bequia and the Tobago Cays — are among the Caribbean's most sought-after sailing destinations. Saint Vincent is home to La Soufrière, an active volcano that erupted dramatically in 2021, and is one of the Caribbean's leading producers of arrowroot.":
      "Saint Vincent e Grenadine è uno Stato insulare dei Caraibi formato dall’isola principale di Saint Vincent e da 32 isole e isolotti più piccoli delle Grenadine. Le Grenadine, tra cui Bequia e le Tobago Cays, sono tra le mete più ambite dei Caraibi per la vela. A Saint Vincent si trova La Soufrière, un vulcano attivo che ha avuto una violenta eruzione nel 2021, e l’isola è uno dei principali produttori caraibici di arrowroot (maranta).",
    // SR
    "Suriname is the smallest sovereign country in South America by area and the only South American country where Dutch is the official language, a legacy of its colonial history as Dutch Guiana. More than 90% of its territory is covered by tropical rainforest, one of the most intact such ecosystems in the world. Paramaribo, the capital, has a historic inner city of Dutch colonial wooden architecture that is a UNESCO World Heritage Site.":
      "Il Suriname è il paese sovrano più piccolo del Sud America per superficie e l’unico del continente in cui la lingua ufficiale è l’olandese, eredità del suo passato coloniale come Guyana olandese. Oltre il 90% del suo territorio è coperto da foresta pluviale tropicale, uno degli ecosistemi di questo tipo più intatti del mondo. La capitale, Paramaribo, ha un centro storico di architettura coloniale olandese in legno che è patrimonio dell’UNESCO.",
    // TT
    "Trinidad and Tobago is a twin-island Caribbean nation just off the northeastern coast of Venezuela and is the birthplace of two distinctive cultural contributions. Trinidad is the origin of the steelpan, the national instrument developed in the 1930s and 1940s from oil drums. It is also the birthplace of Caribbean Carnival as it developed, with Trinidad's annual Carnival renowned worldwide for its elaborate masquerade bands and calypso and soca music.":
      "Trinidad e Tobago è un paese caraibico di due isole a breve distanza dalla costa nord-orientale del Venezuela ed è la patria di due contributi culturali inconfondibili. Trinidad è la culla dello steelpan, lo strumento nazionale nato negli anni Trenta e Quaranta del Novecento dai fusti di petrolio. È anche la culla del Carnevale caraibico come lo conosciamo, e il Carnevale annuale di Trinidad è famoso in tutto il mondo per le sue elaborate sfilate in maschera e per la musica calypso e soca.",
    // US
    "The United States of America is the world's third- or fourth-largest country by area, depending on how it is measured, and the third-most-populous, a federal republic of 50 states that declared independence from Britain in 1776. It has been the world's largest economy for over a century and has dominated global political, military, and cultural influence in the modern era. The United States has made profound contributions to global science, technology, literature, music, and film, and hosts the world's most prestigious universities and research institutions.":
      "Gli Stati Uniti d’America sono il terzo o il quarto paese più grande del mondo per superficie, a seconda di come la si misura, e il terzo più popoloso: una repubblica federale di 50 stati che proclamò l’indipendenza dalla Gran Bretagna nel 1776. Da oltre un secolo sono la prima economia mondiale e nell’età moderna hanno dominato la scena mondiale per influenza politica, militare e culturale. Gli Stati Uniti hanno dato contributi profondi alla scienza, alla tecnologia, alla letteratura, alla musica e al cinema di tutto il mondo, e ospitano le università e gli istituti di ricerca più prestigiosi del pianeta.",
    // UY
    "Uruguay is the second-smallest country in South America and is regularly ranked among Latin America's most democratic, transparent, and socially progressive nations. It legalized same-sex marriage in 2013, three years after Argentina, and was the first country in the world to fully legalize recreational cannabis (2013). Uruguay has a strong tradition of public education dating to the 19th century and a high level of human development relative to its regional neighbors.":
      "L’Uruguay è il secondo paese più piccolo del Sud America ed è regolarmente indicato tra i paesi più democratici, trasparenti e socialmente progressisti dell’America Latina. Ha legalizzato il matrimonio tra persone dello stesso sesso nel 2013, tre anni dopo l’Argentina, ed è stato il primo paese al mondo a legalizzare completamente la cannabis a uso ricreativo (2013). L’Uruguay ha una solida tradizione di istruzione pubblica che risale all’Ottocento e un livello di sviluppo umano alto rispetto ai paesi vicini.",
    // VE
    "Venezuela is located on the northern coast of South America and has the world's largest proven oil reserves, though managing this wealth has been a central challenge throughout its modern history. The country is home to Angel Falls (Salto Ángel), the world's highest uninterrupted waterfall at 979 meters, located in the Canaima National Park in the tepui highlands. Venezuela has an extraordinary ecological range encompassing the Andes, the Orinoco River delta, Caribbean beaches, and the unique table-top tepui mountains.":
      "Il Venezuela si trova sulla costa settentrionale del Sud America e possiede le maggiori riserve accertate di petrolio del mondo, anche se gestire questa ricchezza è stata una sfida centrale in tutta la sua storia moderna. Nel paese si trova il Salto Angel, la cascata a salto unico più alta del mondo, con 979 metri, nel Parco nazionale Canaima, tra gli altopiani dei tepui. Il Venezuela ha una varietà ecologica straordinaria, che comprende le Ande, il delta dell’Orinoco, le spiagge caraibiche e le singolari montagne piatte a forma di tavolo, i tepui.",
    // AU
    "Australia is the world's sixth-largest country by area and the only nation that covers a whole continental mainland, a vast land with ecological diversity from tropical rainforests to scorching deserts to temperate forests. It is home to unique wildlife such as kangaroos, koalas and wombats, and to the platypus and echidnas, the world's only egg-laying mammals. The Great Barrier Reef, stretching 2,300 kilometers along the Queensland coast, is the world's largest coral reef system.":
      "L’Australia è il sesto paese più grande del mondo per superficie e l’unico che occupa un intero continente: una terra immensa con ambienti molto diversi, dalle foreste pluviali tropicali ai deserti roventi fino alle foreste temperate. Ospita animali unici come canguri, koala e vombati, e anche l’ornitorinco e le echidne, gli unici mammiferi al mondo che depongono le uova. La Grande barriera corallina, lunga 2.300 chilometri lungo la costa del Queensland, è il più grande sistema di barriere coralline del mondo.",
    // FJ
    "Fiji is a South Pacific archipelago of more than 330 islands, of which about 110 are permanently inhabited, located northeast of New Zealand. The country is known for its crystal-clear lagoons, vibrant coral reefs, and a culture of warm hospitality centered around the greeting 'bula' (life, health, and happiness). Fiji has a diverse population of indigenous Fijians and Indo-Fijians descended from laborers brought by British colonial authorities, and has been independent since 1970.":
      "Le Figi sono un arcipelago del Pacifico meridionale di oltre 330 isole, di cui circa 110 abitate stabilmente, a nord-est della Nuova Zelanda. Il paese è noto per le sue lagune cristalline, le barriere coralline piene di colori e una cultura dell’ospitalità calorosa che ruota intorno al saluto «bula» (vita, salute e felicità). Le Figi hanno una popolazione varia, formata da figiani indigeni e indo-figiani, discendenti dei lavoratori portati dalle autorità coloniali britanniche, e sono indipendenti dal 1970.",
    // KI
    "Kiribati (pronounced 'Kiribas') is a Pacific island nation spanning three island groups across the central Pacific and is the world's only country to straddle all four hemispheres — north, south, east, and west. Its 32 atolls and one raised coral island are spread across an ocean area larger than India. Kiribati faces an existential threat from rising sea levels, with most of its land just one to two meters above sea level.":
      "Kiribati (che si pronuncia «Kiribas») è uno Stato insulare formato da tre gruppi di isole sparsi nel Pacifico centrale ed è l’unico paese al mondo che si trova in tutti e quattro gli emisferi: nord, sud, est e ovest. I suoi 32 atolli e la sua unica isola corallina sopraelevata sono sparsi su una superficie di oceano più grande dell’India. Kiribati rischia di scomparire a causa dell’innalzamento del mare: la maggior parte delle sue terre si trova appena uno o due metri sopra il livello del mare.",
    // MH
    "The Marshall Islands is an archipelago of 1,156 islands and islets in the central Pacific and was the site of multiple US nuclear weapons tests from 1946 to 1958, including the Castle Bravo test in 1954 — the largest US nuclear test ever conducted, more than 1,000 times the power of the Hiroshima bomb. The nation gained independence from US administration in 1986. Like Kiribati, the Marshall Islands faces a severe existential threat from rising sea levels.":
      "Le Isole Marshall sono un arcipelago di 1.156 isole e isolotti nel Pacifico centrale; dal 1946 al 1958 vi si svolsero numerosi test nucleari statunitensi, tra cui il test Castle Bravo del 1954, il più potente mai condotto dagli Stati Uniti, oltre 1.000 volte più potente della bomba di Hiroshima. Il paese è diventato indipendente dall’amministrazione statunitense nel 1986. Come Kiribati, anche le Isole Marshall rischiano seriamente di scomparire a causa dell’innalzamento del mare.",
    // FM
    "The Federated States of Micronesia is an island group of 607 islands in the western Pacific, organized into four states: Yap, Chuuk, Pohnpei, and Kosrae. The islands were administered by the United States under a UN Trusteeship until independence in 1986. Micronesia is celebrated for its extraordinary marine biodiversity, particularly the Japanese WWII wrecks in Chuuk Lagoon, which attract scuba divers from around the world.":
      "Gli Stati Federati di Micronesia sono un gruppo di 607 isole nel Pacifico occidentale, divise in quattro stati: Yap, Chuuk, Pohnpei e Kosrae. Le isole furono amministrate dagli Stati Uniti in amministrazione fiduciaria dell’ONU fino all’indipendenza, nel 1986. La Micronesia è celebre per la sua straordinaria biodiversità marina e soprattutto per i relitti giapponesi della seconda guerra mondiale nella laguna di Chuuk, che attirano sub da tutto il mondo.",
    // NR
    "Nauru is the world's smallest island nation, a single oval-shaped island of just 21 square kilometers in the central Pacific, roughly halfway between Hawaii and Australia. In the 1970s, Nauru briefly had one of the world's highest per-capita incomes from phosphate mining, before deposits were exhausted and the island's interior left as a barren, strip-mined landscape. Today Nauru faces significant economic and environmental challenges and has one of the world's highest rates of obesity.":
      "Nauru è lo Stato insulare più piccolo del mondo: un’unica isola ovale di appena 21 chilometri quadrati nel Pacifico centrale, a metà strada circa tra le Hawaii e l’Australia. Negli anni Settanta, grazie all’estrazione dei fosfati, Nauru ebbe per breve tempo uno dei redditi pro capite più alti del mondo, finché i giacimenti si esaurirono e l’interno dell’isola rimase un paesaggio arido, sventrato dalle miniere a cielo aperto. Oggi Nauru deve affrontare gravi problemi economici e ambientali e ha uno dei tassi di obesità più alti del mondo.",
    // NZ
    "New Zealand is an island country in the southwestern Pacific known for its dramatic and diverse landscapes of fjords, mountains, volcanoes, beaches, and geothermal areas — landscapes that served as the filming location for the Lord of the Rings trilogy. In 1893 New Zealand became the first self-governing country in the world where all women could vote in parliamentary elections. The indigenous Māori culture, with its haka, whakairo (carving), and te reo Māori language, has a deep and growing influence on national identity.":
      "La Nuova Zelanda è un paese insulare del Pacifico sud-occidentale noto per i suoi paesaggi spettacolari e vari, fatti di fiordi, montagne, vulcani, spiagge e zone geotermiche, gli stessi in cui è stata girata la trilogia del Signore degli Anelli. Nel 1893 la Nuova Zelanda fu il primo paese autonomo al mondo in cui tutte le donne poterono votare alle elezioni del parlamento. La cultura indigena maori, con la haka, il whakairo (l’intaglio) e la lingua te reo māori, ha un’influenza profonda e crescente sull’identità nazionale.",
    // PW
    "Palau is an archipelago of about 340 islands in the western Pacific, home to some of the world's most pristine marine ecosystems. Jellyfish Lake, where millions of golden jellyfish, with no predators to fend off, evolved stings too mild for people to notice, is one of Palau's most famous attractions. Palau gained independence from US administration in 1994 and has established some of the Pacific's strictest marine protection zones.":
      "Palau è un arcipelago di circa 340 isole nel Pacifico occidentale, con alcuni degli ecosistemi marini più incontaminati del mondo. Il lago delle meduse, dove milioni di meduse dorate, senza predatori da cui difendersi, hanno sviluppato punture così lievi che le persone non le avvertono, è una delle attrazioni più famose di Palau. Palau è diventato indipendente dall’amministrazione statunitense nel 1994 e ha istituito alcune delle aree marine protette più rigorose del Pacifico.",
    // PG
    "Papua New Guinea occupies the eastern half of the island of New Guinea and is one of the world's most linguistically diverse countries, with over 800 languages spoken by a population of about 10 million — more languages than any other country on Earth. The country has extraordinary biodiversity with large areas of intact tropical rainforest and species found nowhere else. Papua New Guinea achieved independence from Australian administration in 1975.":
      "La Papua Nuova Guinea occupa la metà orientale dell’isola della Nuova Guinea ed è uno dei paesi con la maggiore varietà linguistica del mondo: circa 10 milioni di abitanti parlano oltre 800 lingue, più di qualunque altro paese della Terra. Il paese ha una biodiversità straordinaria, con vaste aree di foresta pluviale tropicale intatta e specie che non esistono altrove. La Papua Nuova Guinea è diventata indipendente dall’amministrazione australiana nel 1975.",
    // WS
    "Samoa is a Polynesian island nation in the South Pacific consisting of two main islands and several smaller ones. It was the first Pacific Island country to gain independence, in 1962. Samoan culture is deeply centered on fa'a Samoa (the Samoan way), which emphasizes community, family, and respect for elders. In 2011, Samoa shifted its position relative to the International Date Line to better align its trading week with Australia and New Zealand.":
      "Samoa è uno Stato insulare polinesiano del Pacifico meridionale formato da due isole principali e da diverse isole più piccole. Nel 1962 è stata il primo paese delle isole del Pacifico a ottenere l’indipendenza. La cultura samoana ruota intorno al fa’a Samoa («il modo samoano»), che mette al centro la comunità, la famiglia e il rispetto per gli anziani. Nel 2011 Samoa ha spostato la propria posizione rispetto alla linea del cambiamento di data, per allineare meglio la sua settimana di scambi commerciali con l’Australia e la Nuova Zelanda.",
    // SB
    "The Solomon Islands is an archipelago of nearly 1,000 islands in the southwestern Pacific and was the site of some of the Pacific War's most strategically significant battles during World War II, particularly the Guadalcanal campaign of 1942-43. The islands have extraordinary marine biodiversity with some of the healthiest coral reefs in the Pacific. The Solomon Islands gained independence from Britain in 1978.":
      "Le Isole Salomone sono un arcipelago di quasi 1.000 isole nel Pacifico sud-occidentale e durante la seconda guerra mondiale furono teatro di alcune delle battaglie più importanti della guerra del Pacifico, in particolare la campagna di Guadalcanal del 1942-43. Le isole hanno una biodiversità marina straordinaria, con alcune delle barriere coralline più sane del Pacifico. Le Isole Salomone hanno ottenuto l’indipendenza dalla Gran Bretagna nel 1978.",
    // TO
    "Tonga is an archipelago kingdom of 171 islands in the South Pacific and the only indigenous monarchy left in the Pacific islands. It is the only Pacific nation never to have been fully colonized by a European power, maintaining sovereignty throughout the 19th century under the Tupou dynasty. Tongan culture has a passionate sporting tradition, particularly in rugby union, with the national team competing regularly in Rugby World Cups despite a population of only about 100,000.":
      "Tonga è un regno formato da un arcipelago di 171 isole nel Pacifico meridionale ed è l’ultima monarchia indigena rimasta tra le isole del Pacifico. È l’unico paese del Pacifico che non sia mai stato colonizzato del tutto da una potenza europea: nel XIX secolo mantenne la propria sovranità sotto la dinastia Tupou. A Tonga lo sport è una passione, soprattutto il rugby a 15: la nazionale partecipa regolarmente alla Coppa del mondo di rugby, nonostante il paese conti solo circa 100.000 abitanti.",
    // TV
    "Tuvalu is one of the world's smallest, most remote, and most threatened nations — a Polynesian island group in the central Pacific with a highest point of just 4.6 meters above sea level. The country faces an existential threat from rising sea levels caused by climate change, with much of its land at risk of flooding and saltwater intrusion. Tuvalu licenses its highly sought-after '.tv' internet domain extension for significant revenue, providing crucial income for this tiny nation.":
      "Tuvalu è uno dei paesi più piccoli, remoti e minacciati del mondo: un gruppo di isole polinesiane nel Pacifico centrale il cui punto più alto si trova appena 4,6 metri sopra il livello del mare. L’innalzamento del mare causato dal cambiamento climatico ne minaccia l’esistenza stessa, e gran parte del territorio rischia inondazioni e infiltrazioni di acqua salata. Tuvalu concede in licenza il suo ambitissimo dominio internet «.tv», che gli frutta entrate importanti, vitali per questo minuscolo paese.",
    // VU
    "Vanuatu is an archipelago of about 80 islands in the southwestern Pacific that gained independence from joint British-French colonial administration in 1980. It is notable for its extraordinary linguistic diversity — over 100 distinct local languages are spoken by a population of only about 300,000, giving it the world's highest concentration of languages per capita. Vanuatu is home to some of the world's most accessible active volcanoes, including Mount Yasur on Tanna island, where visitors can walk to the crater rim.":
      "Vanuatu è un arcipelago di circa 80 isole nel Pacifico sud-occidentale che nel 1980 si è reso indipendente dall’amministrazione coloniale congiunta britannica e francese. Si distingue per una straordinaria varietà linguistica: appena 300.000 abitanti circa parlano oltre 100 lingue locali diverse, la più alta concentrazione di lingue per abitante al mondo. A Vanuatu si trovano alcuni dei vulcani attivi più accessibili del mondo, come il monte Yasur sull’isola di Tanna, dove i visitatori possono arrivare a piedi fino al bordo del cratere.",

    // ── World Cup 2026: the teams without a Codex overview (data/worldCup2026.ts WC_BLURB) ──
    // gb-eng
    "England is the largest nation of the United Kingdom and the birthplace of modern football, codifying the game's first laws in 1863. The Three Lions' sole World Cup triumph came on home soil in 1966, and they remain one of the sport's most-watched sides.":
      "L’Inghilterra è la nazione più grande del Regno Unito e la patria del calcio moderno: le prime regole del gioco furono scritte qui nel 1863. L’unico titolo mondiale dei Three Lions arrivò in casa, nel 1966, e la nazionale inglese resta una delle più seguite al mondo.",
    // gb-sct
    "Scotland, the northern nation of the United Kingdom, is famed for its highlands, lochs and tartan heritage. Its football team is one of the oldest in the world, having contested the very first international match in 1872 — and reaches the 2026 finals after a long absence.":
      "La Scozia, la nazione più settentrionale del Regno Unito, è famosa per le Highlands, i loch e la tradizione del tartan. La sua nazionale di calcio è una delle più antiche del mondo (disputò la primissima partita internazionale, nel 1872) e torna alla fase finale dei Mondiali nel 2026 dopo una lunga assenza.",
    // CW
    "Curaçao is a Dutch Caribbean island off the coast of Venezuela, known for the pastel waterfront of UNESCO-listed Willemstad, its coral reefs and the namesake blue liqueur. The 2026 World Cup is its first ever — among the smallest nations by population to qualify.":
      "Curaçao è un’isola caraibica olandese al largo della costa del Venezuela, nota per il lungomare color pastello di Willemstad, patrimonio dell’UNESCO, per le barriere coralline e per il liquore blu che porta il suo nome. I Mondiali del 2026 sono i primi della sua storia: è tra i paesi più piccoli per popolazione ad essersi mai qualificati.",

    // ── Flag News sources: the outlets' names stay as published; only our
    //    own words in a label are translated (its language, "the bill"). ──
    "AP (via WJLA)": "AP (tramite WJLA)",
    "Alwihda Info (French)": "Alwihda Info (in francese)",
    "Banque des Territoires (French)": "Banque des Territoires (in francese)",
    "Constitutional Declaration, Article 6": "Dichiarazione costituzionale, articolo 6",
    "El Heraldo (Spanish)": "El Heraldo (in spagnolo)",
    "El Heraldo: the September 2026 bill (Spanish)": "El Heraldo: il disegno di legge di settembre 2026 (in spagnolo)",
    "Estrategia y Negocios (Spanish)": "Estrategia y Negocios (in spagnolo)",
    "French Senate: the bill (French)": "Senato francese: il disegno di legge (in francese)",
    "La Prensa (Spanish)": "La Prensa (in spagnolo)",
    "Le360 Afrique (French)": "Le360 Afrique (in francese)",

    // ── Flag News (data/flagNews.ts): headline, story, captions and alt texts ──
    // Italian headline style: short, present tense. Alt texts include the ones
    // flagNews.ts builds ("Flag of <place>, <label>") when a story names none.
    // north-korea-2026
    "North Korea makes its flag shorter":
      "La Corea del Nord accorcia la sua bandiera",
    "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.":
      "La bandiera della Corea del Nord ora ha proporzioni 1:1,65 invece di 1:2: è il primo cambiamento della sua forma dal 1948. Le nuove proporzioni sono fissate dall’articolo 166 della Costituzione nordcoreana riveduta, emersa il 13 novembre, quando il sito statale Naenara ne ha pubblicato il testo. La stella rossa, il disco bianco e le bande restano, anche se NK News ha notato che le strisce bianche sono un po’ più larghe.",
    "Before (1:2)":
      "Prima (1:2)",
    "Now (1:1.65)":
      "Ora (1:1,65)",
    "North Korea's flag before 2026, twice as wide as it is tall":
      "La bandiera della Corea del Nord prima del 2026, larga il doppio dell’altezza",
    "North Korea's flag from 2026, 1.65 times as wide as it is tall":
      "La bandiera della Corea del Nord dal 2026, larga 1,65 volte l’altezza",
    // new-caledonia-2026
    "No flag of its own for New Caledonia yet":
      "Niente bandiera propria, per ora, per la Nuova Caledonia",
    "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.":
      "Il 2 aprile 2026 l’Assemblea nazionale francese ha respinto il disegno di legge per uno «Stato della Nuova Caledonia», con 190 voti contro 107. Il progetto, nato dall’accordo di Bougival del luglio 2025, avrebbe permesso al Congresso della Nuova Caledonia di scegliere i propri segni d’identità, come una bandiera. La Nuova Caledonia resta un territorio francese, non un paese: il tricolore francese è la sua unica bandiera ufficiale, e la maggior parte dei comuni espone accanto anche la bandiera kanak (FLNKS).",
    "Official flag":
      "Bandiera ufficiale",
    "Flown beside it":
      "Esposta accanto",
    "The French tricolor, New Caledonia's official flag":
      "Il tricolore francese, bandiera ufficiale della Nuova Caledonia",
    "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia":
      "La bandiera kanak (FLNKS), esposta accanto a quella francese in Nuova Caledonia",
    // honduras-2026
    "Honduras goes back to navy blue":
      "L’Honduras torna al blu scuro",
    "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.":
      "Il nuovo Congresso dell’Honduras ha riportato la bandiera blu scuro nella sua prima seduta, il 25 gennaio 2026, chiudendo quattro anni di turchese. Il Partito Nazionale, al governo, aveva promesso il cambiamento. Non è ancora legge: il decreto del 1949 che descrive la bandiera parla ancora di turchese, e un disegno di legge per rendere ufficiale il blu più scuro è stato presentato nel settembre 2026.",
    "Turquoise, 2022–2026":
      "Turchese, 2022–2026",
    "Navy, from 2026":
      "Blu scuro, dal 2026",
    "Flag of Honduras, turquoise, 2022–2026":
      "Bandiera dell’Honduras, turchese, 2022–2026",
    "Flag of Honduras, navy, from 2026":
      "Bandiera dell’Honduras, blu scuro, dal 2026",
    // syria-2025
    "Syria's three-star flag becomes official":
      "La bandiera siriana a tre stelle diventa ufficiale",
    "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.":
      "La dichiarazione costituzionale siriana del 13 marzo 2025 ha fatto della bandiera verde, bianca e nera con tre stelle rosse la bandiera nazionale. I siriani la esponevano già dalla caduta del governo di Bashar al-Assad, l’8 dicembre 2024, al posto della bandiera rossa, bianca e nera con due stelle verdi. È la bandiera che la Siria usava prima del 1963, ripresa dalla rivolta del 2011.",
    "Flag of Syria, before":
      "Bandiera della Siria, prima",
    "Flag of Syria, after":
      "Bandiera della Siria, dopo",
    // illinois-2025
    "Illinois votes to keep its flag":
      "L’Illinois vota per tenersi la sua bandiera",
    "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.":
      "L’Illinois ha sottoposto a un voto pubblico 13 progetti per la bandiera dello stato, e ha vinto la bandiera attuale, con circa il 43% di quasi 385.000 voti: lo ha annunciato il segretario di Stato il 6 marzo 2025. Il voto era solo consultivo per la commissione statale sulla bandiera: l’ultima parola su un’eventuale nuova bandiera spetta all’Assemblea generale.",
    "Kept":
      "Confermata",
    "Flag of Illinois, the state seal on white":
      "Bandiera dell’Illinois, il sigillo dello stato su fondo bianco",
    // sahel-states-2025
    "The Alliance of Sahel States gets a flag":
      "L’Alleanza degli Stati del Sahel ha una bandiera",
    "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.":
      "Il 22 febbraio 2025, a Bamako, il Mali, il Burkina Faso e il Niger hanno presentato una bandiera per la loro Alleanza degli Stati del Sahel. È verde, colore della speranza e delle risorse naturali della regione, con il logo dell’alleanza al centro. Ogni paese mantiene la propria bandiera nazionale.",
    // maine-2024
    "Maine voters keep their state flag":
      "Gli elettori del Maine tengono la loro bandiera",
    "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.":
      "Il 5 novembre 2024 gli elettori del Maine hanno respinto una nuova bandiera dello stato, con circa il 56% contro il 44%. La proposta era un pino verde con una stella blu su campo color camoscio, ispirata alla bandiera che il Maine usò dal 1901 al 1909. Resta la bandiera blu con lo stemma dello stato.",
    "Turned down":
      "Respinta",
    "The proposed Maine flag: a pine tree and a blue star on a buff field":
      "La bandiera proposta per il Maine: un pino e una stella blu su campo color camoscio",
    "Flag of Maine, the state coat of arms on blue":
      "Bandiera del Maine, lo stemma dello stato su fondo blu",
    // minnesota-2024
    "Minnesota raises its new flag":
      "Il Minnesota issa la sua nuova bandiera",
    "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.":
      "La nuova bandiera del Minnesota è diventata ufficiale l’11 maggio 2024, giorno in cui lo stato festeggia la sua ammissione nell’Unione. Una sagoma blu scuro dello stato porta una Stella polare bianca a otto punte, accanto a un campo azzurro per i laghi e i fiumi dello stato. Il disegno era stato scelto da una commissione statale nel dicembre 2023, e la nuova bandiera ha preso il posto di quella con il sigillo dello stato su campo blu.",
    "Flag of Minnesota, United States, before":
      "Bandiera del Minnesota, Stati Uniti, prima",
    "Flag of Minnesota, United States, after":
      "Bandiera del Minnesota, Stati Uniti, dopo",
    // utah-2024
    "Utah's beehive flag becomes official":
      "Diventa ufficiale la bandiera dello Utah con l’alveare",
    "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.":
      "La nuova bandiera dello Utah è diventata ufficiale il 9 marzo 2024, giornata della bandiera dello stato, un anno dopo che il governatore Spencer Cox l’aveva firmata come legge. Un alveare in un esagono bordato d’oro poggia su bande blu, bianca e rossa, per il cielo, le montagne innevate e i canyon di roccia rossa. La vecchia bandiera con il sigillo dello stato resta come bandiera storica dello stato.",
    "Flag of Utah, United States, before":
      "Bandiera dello Utah, Stati Uniti, prima",
    "Flag of Utah, United States, after":
      "Bandiera dello Utah, Stati Uniti, dopo",
    // kyrgyzstan-2023
    "Kyrgyzstan straightens its sun's rays":
      "Il Kirghizistan raddrizza i raggi del suo sole",
    "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.":
      "Il presidente Sadyr Japarov ha firmato la nuova legge sulla bandiera del Kirghizistan il 22 dicembre 2023, due giorni dopo l’approvazione in parlamento. I raggi ondulati del sole giallo sono diventati dritti. Secondo i parlamentari, i vecchi raggi facevano sembrare il sole un girasole, una parola che in kirghiso ha un secondo significato poco lusinghiero.",
    "Flag of Kyrgyzstan, before":
      "Bandiera del Kirghizistan, prima",
    "Flag of Kyrgyzstan, after":
      "Bandiera del Kirghizistan, dopo",
    // honduras-2022
    "Honduras switches to turquoise":
      "L’Honduras passa al turchese",
    "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.":
      "Quando Xiomara Castro è diventata presidente, il 27 gennaio 2022, l’Honduras ha cominciato a esporre la bandiera in turchese invece che in blu scuro. Il turchese è il colore che un decreto del 1949 indica per le bande e le stelle, e l’università nazionale, l’UNAH, aveva raccomandato di tornarci.",
    "Flag of Honduras, before":
      "Bandiera dell’Honduras, prima",
    "Flag of Honduras, after":
      "Bandiera dell’Honduras, dopo",
    // afghanistan-2021
    "The Taliban's white flag returns to Afghanistan":
      "Torna in Afghanistan la bandiera bianca dei talebani",
    "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.":
      "Dopo la presa di Kabul da parte dei talebani, il 15 agosto 2021, la loro bandiera bianca con la shahada, la professione di fede musulmana, scritta in nero, ha sostituito sugli edifici governativi il tricolore nero, rosso e verde. L’11 settembre 2021 l’hanno issata sul palazzo presidenziale. Il tricolore è ancora usato alle Nazioni Unite e alle Olimpiadi.",
    "Before (still used at the UN)":
      "Prima (ancora usata all’ONU)",
    "Taliban flag":
      "Bandiera dei talebani",
    "Flag of Afghanistan, before (still used at the UN)":
      "Bandiera dell’Afghanistan, prima (ancora usata all’ONU)",
    "Flag of Afghanistan, the Taliban flag":
      "Bandiera dell’Afghanistan, la bandiera dei talebani",
    // mississippi-2021
    "Mississippi adopts the magnolia flag":
      "Il Mississippi adotta la bandiera con la magnolia",
    "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.":
      "La nuova bandiera del Mississippi è diventata legge l’11 gennaio 2021, dopo che gli elettori ne avevano approvato il disegno nel novembre 2020. Una magnolia bianca è racchiusa in un cerchio di stelle, con una stella dorata per i popoli nativi americani dello stato e il motto «In God We Trust». Ha sostituito la bandiera del 1894, l’ultima bandiera di uno stato USA con l’emblema di battaglia confederato, che il parlamento statale aveva ritirato nel giugno 2020.",
    "The new flag":
      "La nuova bandiera",
    "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands":
      "Bandiera del Mississippi: una magnolia bianca in un cerchio di stelle su una banda blu tra due bande rosse",

    // ── Atlas: hints and clues (data/atlasWhen.ts STRINGS) ──
    "Look at North America and the names used for Australia.":
      "Guarda l’America del Nord e i nomi usati per l’Australia.",
    "Australia is labeled New Holland. The British Admiralty adopted “Australia” in 1824, so this name favors a map before then, although older names could persist.":
      "L’Australia è indicata come Nuova Olanda (New Holland). L’Ammiragliato britannico adottò il nome «Australia» nel 1824, quindi questo nome fa pensare a una carta precedente, anche se i nomi più antichi potevano sopravvivere.",
    "The United States is already named, following its Declaration of Independence in 1776. Combined with New Holland, that suggests the late eighteenth or early nineteenth century.":
      "Gli Stati Uniti hanno già un nome, dopo la Dichiarazione d’indipendenza del 1776. Insieme alla Nuova Olanda, questo fa pensare alla fine del Settecento o all’inizio dell’Ottocento.",
    "Spanish territories still dominate the Americas: Mexico’s independence in 1821 would substantially change that political picture.":
      "I territori spagnoli dominano ancora le Americhe: l’indipendenza del Messico, nel 1821, cambierebbe di molto questo quadro politico.",
    "Try the newly independent countries of the Americas.":
      "Guarda i paesi delle Americhe appena diventati indipendenti.",
    "Colombia covers present-day Venezuela and Ecuador as well as Colombia. This is Gran Colombia, which existed from 1819 to 1831.":
      "Qui la Colombia comprende anche gli attuali Venezuela ed Ecuador. È la Grande Colombia, che esistette dal 1819 al 1831.",
    "Mexico is already separate from Spain, following independence in 1821. Combine that with Gran Colombia to get a window of roughly 1821–31.":
      "Il Messico è già separato dalla Spagna, dopo l’indipendenza del 1821. Insieme alla Grande Colombia, si ottiene un intervallo di circa 1821–31.",
    "Alaska is still Russian America, before the 1867 transfer to the United States.":
      "L’Alaska è ancora l’America russa, prima del passaggio agli Stati Uniti nel 1867.",
    "Look for the Soviet Union, and compare colonial territories with independent states.":
      "Cerca l’Unione Sovietica e confronta i territori coloniali con gli Stati indipendenti.",
    "Manchukuo is printed over northeast China. This Japanese-controlled state existed from 1932 to 1945, immediately narrowing the political geography to those years.":
      "Sopra la Cina nord-orientale è scritto Manciukuò. Questo Stato controllato dal Giappone esistette dal 1932 al 1945, il che restringe subito il quadro politico a quegli anni.",
    "The Soviet Union is already shown: it was established in 1922 and dissolved in 1991. Manchukuo provides the much tighter constraint.":
      "L’Unione Sovietica è già presente: fu fondata nel 1922 e si dissolse nel 1991. Il Manciukuò restringe l’intervallo molto di più.",
    "Korea is shown under Japanese control, which lasted from 1910 until 1945. This agrees with the 1932–45 window.":
      "La Corea è sotto il controllo giapponese, che durò dal 1910 al 1945. Questo concorda con l’intervallo 1932–45.",
    "Check country names and territorial borders in the Americas, Europe and Australia.":
      "Controlla i nomi dei paesi e i confini nelle Americhe, in Europa e in Australia.",
    "The US–Mexico boundary changed after the 1848 treaty ending the Mexican–American War, then again with the Gadsden Purchase agreed in 1853. Compare the southwestern US border.":
      "Il confine tra Stati Uniti e Messico cambiò dopo il trattato del 1848 che pose fine alla guerra messicano-statunitense, e poi di nuovo con l’acquisto Gadsden, concordato nel 1853. Confronta il confine sud-occidentale degli Stati Uniti.",
    "Van Diemen’s Land → Tasmania in 1856: the older island name favors the early 1850s or before.":
      "Terra di Van Diemen → Tasmania nel 1856: il nome più antico dell’isola fa pensare ai primi anni Cinquanta dell’Ottocento o a prima.",
    "Alaska remained Russian until its transfer to the United States in 1867. “Russian America” gives another upper-bound check.":
      "L’Alaska rimase russa fino al passaggio agli Stati Uniti nel 1867. «America russa» è un’altra verifica del limite superiore.",
    "Congo Free State existed from 1885 until Belgian annexation in 1908. That exact name is much more useful than “colonial Africa” as a general impression.":
      "Lo Stato Libero del Congo esistette dal 1885 fino all’annessione da parte del Belgio nel 1908. Quel nome preciso è molto più utile di un’impressione generica di «Africa coloniale».",
    "German South West Africa was established in 1884; German rule ended during the First World War in 1915. Compare the label over present-day Namibia.":
      "L’Africa Tedesca del Sud-Ovest fu fondata nel 1884; il dominio tedesco finì durante la prima guerra mondiale, nel 1915. Confronta il nome scritto sull’attuale Namibia.",
    "Austria-Hungary existed from 1867 to 1918. Its combined territory provides another upper-bound check.":
      "L’Austria-Ungheria esistette dal 1867 al 1918. Il suo territorio unito è un’altra verifica del limite superiore.",
    "Compare the names and borders in central Europe and Africa.":
      "Confronta i nomi e i confini dell’Europa centrale e dell’Africa.",
    "Zaire has become the Democratic Republic of the Congo: the name changed in May 1997, putting this after that change.":
      "Lo Zaire è diventato la Repubblica Democratica del Congo: il nome cambiò nel maggio 1997, quindi la carta è successiva a quel cambiamento.",
    "Yugoslavia still labels the Serbia–Montenegro federation. It was renamed Serbia and Montenegro on February 4, 2003, providing an upper bound.":
      "La federazione di Serbia e Montenegro porta ancora il nome di Jugoslavia. Il 4 febbraio 2003 fu ribattezzata Serbia e Montenegro, e questo fissa un limite superiore.",
    "Eritrea is already separate from Ethiopia, following independence in 1993. Combining the Congo and Yugoslavia labels narrows the map to roughly 1997–2003.":
      "L’Eritrea è già separata dall’Etiopia, dopo l’indipendenza del 1993. Insieme ai nomi del Congo e della Jugoslavia, la carta si colloca all’incirca tra il 1997 e il 2003.",
    "The German Empire was proclaimed in 1871. Its appearance gives an important lower-bound check.":
      "L’Impero tedesco fu proclamato nel 1871. La sua presenza è un’importante verifica del limite inferiore.",
    "German South West Africa was established in 1884, in present-day Namibia. Check whether the German colonial label has appeared yet.":
      "L’Africa Tedesca del Sud-Ovest fu fondata nel 1884, nell’attuale Namibia. Controlla se il nome della colonia tedesca è già comparso.",
    "Austria-Hungary was created in 1867 and dissolved in 1918. Its combined outline is another check on this period.":
      "L’Austria-Ungheria nacque nel 1867 e si dissolse nel 1918. Il suo profilo unito è un’altra verifica per questo periodo.",
    "New Holland → Australia: the British Admiralty adopted “Australia” in 1824. “New Holland” favors an earlier map, although old names persisted on later editions.":
      "Nuova Olanda → Australia: l’Ammiragliato britannico adottò il nome «Australia» nel 1824. «Nuova Olanda» fa pensare a una carta precedente, anche se i vecchi nomi sopravvissero in edizioni successive.",
    "Russian America → US Alaska: Russia transferred Alaska to the United States in 1867. Check its label and boundary with British North America.":
      "America russa → Alaska statunitense: la Russia cedette l’Alaska agli Stati Uniti nel 1867. Controlla come è indicata e il suo confine con l’America del Nord britannica.",
    "Mexico became independent from Spain in 1821. Spanish possession of mainland Mexico points earlier; an independent Mexico points later.":
      "Il Messico divenne indipendente dalla Spagna nel 1821. Un Messico continentale spagnolo fa pensare a una data precedente; un Messico indipendente, a una successiva.",
    "Serbia and Montenegro are separate, a change dating from June 2006.":
      "La Serbia e il Montenegro sono separati, un cambiamento che risale al giugno 2006.",
    "Sudan is still a single country. South Sudan became independent on July 9, 2011, giving a useful upper bound. Together: roughly 2006 to mid-2011.":
      "Il Sudan è ancora un unico paese. Il Sud Sudan divenne indipendente il 9 luglio 2011, e questo fissa un utile limite superiore. Nel complesso: circa dal 2006 a metà 2011.",
    "Swaziland had not yet become Eswatini; the change was announced in April 2018.":
      "Lo Swaziland non era ancora diventato Eswatini: il cambiamento fu annunciato nell’aprile 2018.",
    "Van Diemen’s Land was formally renamed Tasmania in 1856. The newer name, when adopted on a map, helps set a lower bound.":
      "La Terra di Van Diemen prese ufficialmente il nome di Tasmania nel 1856. Il nome più recente, quando compare su una carta, aiuta a fissare un limite inferiore.",
    "The Kingdom of Italy was proclaimed in 1861. Separate Sardinian, Neapolitan and other Italian states favor a map before unification.":
      "Il Regno d’Italia fu proclamato nel 1861. Un Regno di Sardegna, un Regno di Napoli e altri Stati italiani ancora separati fanno pensare a una carta precedente all’Unità.",
    "Russia controlled Alaska until 1867: look for Russian America rather than US Alaska.":
      "La Russia controllò l’Alaska fino al 1867: cerca l’America russa anziché l’Alaska statunitense.",
    "Serbia and Montenegro appear as one country under that name. Yugoslavia took this name on February 4, 2003; Montenegro declared independence on June 3, 2006. This is a particularly tight 2003–06 clue.":
      "Serbia e Montenegro compaiono come un unico paese con questo nome. La Jugoslavia assunse questo nome il 4 febbraio 2003; il Montenegro proclamò l’indipendenza il 3 giugno 2006. È un indizio particolarmente preciso: 2003–06.",
    "Sudan is still one country. South Sudan became independent on July 9, 2011, so this is before that boundary change.":
      "Il Sudan è ancora un unico paese. Il Sud Sudan divenne indipendente il 9 luglio 2011, quindi la carta è precedente a quel cambiamento di confini.",
    "Austria-Hungary dissolved in 1918. Separate Austria, Hungary and Czechoslovakia are clues to the post-First World War settlement.":
      "L’Austria-Ungheria si dissolse nel 1918. Austria, Ungheria e Cecoslovacchia separate rimandano all’assetto seguito alla prima guerra mondiale.",
    "The Ottoman sultanate ended in 1922 and the Republic of Turkey was proclaimed in 1923. Check the country’s name and reduced borders.":
      "Il sultanato ottomano finì nel 1922 e la Repubblica di Turchia fu proclamata nel 1923. Controlla il nome del paese e i suoi confini ridotti.",
    "The Soviet Union was established in December 1922. A Soviet label, rather than the old Russian Empire, is another useful dating check.":
      "L’Unione Sovietica nacque nel dicembre 1922. Un nome sovietico, al posto del vecchio Impero russo, è un’altra utile verifica per la datazione.",
    "Texas was an independent republic from 1836 to 1845, when it joined the United States. Its status here can distinguish a pre-1836, 1836–45 or later map.":
      "Il Texas fu una repubblica indipendente dal 1836 al 1845, quando entrò negli Stati Uniti. Il suo status sulla carta permette di distinguere una carta precedente al 1836, del periodo 1836–45 o successiva.",
    "Gran Colombia broke up in 1830–31. Look for Venezuela and Ecuador separated from Colombia rather than a single large Colombia.":
      "La Grande Colombia si divise nel 1830–31. Cerca un Venezuela e un Ecuador separati dalla Colombia anziché un’unica grande Colombia.",
    "Van Diemen’s Land was renamed Tasmania in 1856. Check the small island immediately south of mainland Australia.":
      "La Terra di Van Diemen fu ribattezzata Tasmania nel 1856. Controlla la piccola isola subito a sud dell’Australia continentale.",
    "Alaska transferred from Russia to the United States in 1867. US control favors 1867 or later.":
      "L’Alaska passò dalla Russia agli Stati Uniti nel 1867. Il controllo statunitense fa pensare al 1867 o a dopo.",
    "The German Empire was proclaimed in 1871. A patchwork of German states rather than the new empire favors a date before 1871.":
      "L’Impero tedesco fu proclamato nel 1871. Un mosaico di Stati tedeschi al posto del nuovo impero fa pensare a una data precedente al 1871.",
    "Italy gained Rome in 1870. Check whether the Papal States still survive around Rome.":
      "L’Italia conquistò Roma nel 1870. Controlla se intorno a Roma esiste ancora lo Stato Pontificio.",
    "Gran Colombia existed from 1819 to 1831. A Colombia that also includes present-day Venezuela and Ecuador is a particularly useful clue to the 1820s.":
      "La Grande Colombia esistette dal 1819 al 1831. Una Colombia che comprende anche gli attuali Venezuela ed Ecuador è un indizio particolarmente utile per gli anni Venti dell’Ottocento.",
    "Mexico became independent in 1821. Compare its status with the still-unbroken Gran Colombia to narrow the window.":
      "Il Messico divenne indipendente nel 1821. Confronta il suo status con quello della Grande Colombia, ancora unita, per restringere l’intervallo.",
    "Van Diemen’s Land → Tasmania: the island’s name formally changed in 1856. The old label is an additional early nineteenth-century clue.":
      "Terra di Van Diemen → Tasmania: il nome dell’isola cambiò ufficialmente nel 1856. Il vecchio nome è un ulteriore indizio a favore dell’inizio dell’Ottocento.",
    "Burkina Faso has replaced Upper Volta: that name changed in 1984, so the map is later than that change.":
      "Il Burkina Faso ha preso il posto dell’Alto Volta: il nome cambiò nel 1984, quindi la carta è successiva a quel cambiamento.",
    "North and South Yemen are separate here. They united in 1990, providing an upper bound.":
      "Qui lo Yemen del Nord e lo Yemen del Sud sono separati. Si unirono nel 1990, e questo fissa un limite superiore.",
    "East and West Germany are still separate. Reunification took place on October 3, 1990. Together these clues favor the second half of the 1980s.":
      "La Germania Est e la Germania Ovest sono ancora separate. La riunificazione avvenne il 3 ottobre 1990. Nel complesso questi indizi fanno pensare alla seconda metà degli anni Ottanta.",
    "Congo Free State became Belgian Congo in 1908. The newer name favors a map from 1908 onward.":
      "Lo Stato Libero del Congo divenne il Congo Belga nel 1908. Il nome più recente fa pensare a una carta dal 1908 in poi.",
    "Austria-Hungary broke up in 1918. A surviving combined empire points before the postwar redrawing of central Europe.":
      "L’Austria-Ungheria si dissolse nel 1918. Un impero ancora unito rimanda a prima che il dopoguerra ridisegnasse l’Europa centrale.",
    "Korea was annexed by Japan in 1910 and remained under Japanese rule until 1945. Compare the map’s treatment of the peninsula.":
      "La Corea fu annessa dal Giappone nel 1910 e rimase sotto il dominio giapponese fino al 1945. Guarda come la carta rappresenta la penisola.",
    "Italy unified as a kingdom in 1861, but Venetia joined in 1866 and Rome in 1870. The exact Italian outline can distinguish stages of unification.":
      "L’Italia si unì in un regno nel 1861, ma il Veneto si aggiunse nel 1866 e Roma nel 1870. Il profilo preciso dell’Italia permette di distinguere le tappe dell’unificazione.",
    "Russian America became US Alaska in 1867. Russian control alongside a newly unified Italy would narrow the window to roughly 1861–67.":
      "L’America russa divenne l’Alaska statunitense nel 1867. Un controllo russo accanto a un’Italia appena unificata restringerebbe l’intervallo a circa 1861–67.",
    "Serbia and Montenegro are now separate countries: Montenegro declared independence on June 3, 2006, setting a lower bound.":
      "La Serbia e il Montenegro sono ormai paesi separati: il Montenegro proclamò l’indipendenza il 3 giugno 2006, e questo fissa un limite inferiore.",
    "Sudan is still united, before South Sudan’s independence on July 9, 2011. Together those borders suggest roughly 2006–11.":
      "Il Sudan è ancora unito, prima dell’indipendenza del Sud Sudan il 9 luglio 2011. Nel complesso questi confini fanno pensare a un periodo tra il 2006 e il 2011 circa.",
    "Swaziland still uses its old name; it became Eswatini in April 2018.":
      "Lo Swaziland ha ancora il suo vecchio nome; divenne Eswatini nell’aprile 2018.",
    "Eritrea is separate from Ethiopia: it became independent in 1993, giving a lower bound.":
      "L’Eritrea è separata dall’Etiopia: divenne indipendente nel 1993, e questo fissa un limite inferiore.",
    "The Democratic Republic of the Congo is still named Zaire. That name was replaced in May 1997, giving an upper bound. Together: about 1993–97.":
      "La Repubblica Democratica del Congo si chiama ancora Zaire. Quel nome fu sostituito nel maggio 1997, e questo fissa un limite superiore. Nel complesso: circa 1993–97.",
    "Czechoslovakia has split into the Czech Republic and Slovakia, which became separate states on January 1, 1993.":
      "La Cecoslovacchia si è divisa nella Repubblica Ceca e nella Slovacchia, diventate Stati separati il 1º gennaio 1993.",
    "Upper Volta is still labeled here. It became Burkina Faso on August 4, 1984, putting the political geography before that change.":
      "Qui c’è ancora l’Alto Volta. Divenne Burkina Faso il 4 agosto 1984, quindi il quadro politico è precedente a quel cambiamento.",
    "Zimbabwe is already labeled here. It became independent under that name in 1980, narrowing the combination to about 1980–84.":
      "Qui compare già lo Zimbabwe. Divenne indipendente con questo nome nel 1980, il che restringe la combinazione a circa 1980–84.",
    "Zaire was the name of today’s Democratic Republic of the Congo from 1971 to 1997. It confirms that wider interval.":
      "Zaire fu il nome dell’attuale Repubblica Democratica del Congo dal 1971 al 1997. Questo conferma l’intervallo più ampio.",
    "South Sudan is shown as a separate country. It became independent on July 9, 2011, setting a lower bound.":
      "Il Sud Sudan compare come paese a sé. Divenne indipendente il 9 luglio 2011, e questo fissa un limite inferiore.",
    "Swaziland is still labeled with its old name. It became Eswatini on April 19, 2018, setting an upper bound. Together those clues suggest roughly 2011–18.":
      "Lo Swaziland ha ancora il suo vecchio nome. Divenne Eswatini il 19 aprile 2018, e questo fissa un limite superiore. Nel complesso questi indizi fanno pensare a un periodo tra il 2011 e il 2018 circa.",
    "Macedonia has not yet become North Macedonia. The new name took effect in February 2019.":
      "La Macedonia non è ancora diventata Macedonia del Nord. Il nuovo nome è in vigore dal febbraio 2019.",
    // ── Codex: what each former state was (data/stateLines.ts; CodexParts → stateLine) ──
    "Adriatic maritime republic": "Repubblica marinara dell’Adriatico",
    "Afghan emirate": "Emirato afghano",
    "Afghan kingdom": "Regno afghano",
    "Afghan principality": "Principato afghano",
    "Albanian military alliance": "Alleanza militare albanese",
    "Alpine confederation": "Confederazione alpina",
    "Alpine county": "Contea alpina",
    "Alpine duchy": "Ducato alpino",
    "Anarchist territory in Ukraine": "Territorio anarchico in Ucraina",
    "Andean Indigenous flag": "Bandiera indigena andina",
    "Anglo-French condominium in the Pacific": "Condominio anglo-francese nel Pacifico",
    "Arab kingdom": "Regno arabo",
    "Arab socialist republic": "Repubblica socialista araba",
    "Arabian emirate": "Emirato d’Arabia",
    "Arabian kingdom": "Regno d’Arabia",
    "Arabian sultanate": "Sultanato d’Arabia",
    "Autonomous Ottoman island principality": "Principato insulare ottomano autonomo",
    "Autonomous Ottoman province": "Provincia ottomana autonoma",
    "Autonomous island state": "Stato insulare autonomo",
    "Autonomous state in Somalia": "Stato autonomo della Somalia",
    "Axis puppet state": "Stato fantoccio dell’Asse",
    "Balinese kingdom": "Regno balinese",
    "Balkan kingdom": "Regno balcanico",
    "Balkan principality": "Principato balcanico",
    "Baltic duchy": "Ducato baltico",
    "Baltic territory detached from Germany": "Territorio baltico staccato dalla Germania",
    "Banner of Monaco's princely family": "Stendardo della famiglia principesca di Monaco",
    "Bashkir autonomous state": "Stato autonomo baschiro",
    "Berber caliphate": "Califfato berbero",
    "Berber republic in northern Morocco": "Repubblica berbera nel nord del Marocco",
    "Berber sultanate": "Sultanato berbero",
    "Boer republic": "Repubblica boera",
    "Breakaway Balkan state": "Stato secessionista balcanico",
    "Breakaway Central American state": "Stato secessionista centroamericano",
    "Breakaway Serb state in Croatia": "Stato serbo secessionista in Croazia",
    "Breakaway confederacy in the United States": "Confederazione secessionista negli Stati Uniti",
    "Breakaway free cities on the Riviera": "Città libere secessioniste in Riviera",
    "Breakaway island republic in the Maldives": "Repubblica insulare secessionista nelle Maldive",
    "Breakaway island state in the Comoros": "Stato insulare secessionista nelle Comore",
    "Breakaway republic in Brazil": "Repubblica secessionista in Brasile",
    "Breakaway republic in Mexico": "Repubblica secessionista in Messico",
    "Breakaway republic in Moldova": "Repubblica secessionista in Moldavia",
    "Breakaway republic in Nigeria": "Repubblica secessionista in Nigeria",
    "Breakaway republic in eastern Indonesia": "Repubblica secessionista nell’Indonesia orientale",
    "Breakaway republic in the North Caucasus": "Repubblica secessionista nel Caucaso settentrionale",
    "Breakaway republic in the South Caucasus": "Repubblica secessionista nel Caucaso meridionale",
    "Breakaway state in Argentina": "Stato secessionista in Argentina",
    "Breakaway state in the Congo": "Stato secessionista nel Congo",
    "Breakaway state proclaimed in Angola": "Stato secessionista proclamato in Angola",
    "British Caribbean colony": "Colonia britannica dei Caraibi",
    "British Caribbean federation": "Federazione britannica dei Caraibi",
    "British client kingdom on Corsica": "Regno cliente britannico in Corsica",
    "British company-ruled territory": "Territorio governato da una compagnia britannica",
    "British dominion in North America": "Dominion britannico in Nord America",
    "British dominion in southern Africa": "Dominion britannico nell’Africa meridionale",
    "British federation in southern Africa": "Federazione britannica nell’Africa meridionale",
    "British protectorate federation in Arabia": "Federazione sotto protettorato britannico in Arabia",
    "British protectorate in the Horn of Africa": "Protettorato britannico nel Corno d’Africa",
    "British protectorate in the Ionian Sea": "Protettorato britannico nel mar Ionio",
    "British-Egyptian condominium": "Condominio anglo-egiziano",
    "British-protected Arab emirate": "Emirato arabo sotto protezione britannica",
    "British-protected Gulf sheikhdom": "Sceiccato del Golfo sotto protezione britannica",
    "British-protected Gulf sheikhdoms": "Sceiccati del Golfo sotto protezione britannica",
    "Burmese dynasty": "Dinastia birmana",
    "Byzantine successor empire": "Impero successore di Bisanzio",
    "Cambodian republic": "Repubblica cambogiana",
    "Caribbean republic": "Repubblica caraibica",
    "Caribbean state": "Stato caraibico",
    "Catholic order with sovereign status": "Ordine cattolico sovrano",
    "Central African empire": "Impero dell’Africa centrale",
    "Central African kingdom": "Regno dell’Africa centrale",
    "Central African republic": "Repubblica dell’Africa centrale",
    "Central African state under Mobutu": "Stato dell’Africa centrale sotto Mobutu",
    "Central American federation": "Federazione centroamericana",
    "Central Asian emirate": "Emirato dell’Asia centrale",
    "Central Asian empire": "Impero dell’Asia centrale",
    "Central Asian khanate": "Khanato dell’Asia centrale",
    "Central European empire": "Impero dell’Europa centrale",
    "Central European kingdom": "Regno dell’Europa centrale",
    "Central European republic": "Repubblica dell’Europa centrale",
    "Chinese republic on Borneo": "Repubblica cinese nel Borneo",
    "Colombian federal state": "Stato federale colombiano",
    "Communist Central African state": "Stato comunista dell’Africa centrale",
    "Communist German state": "Stato tedesco comunista",
    "Communist Hungarian state": "Stato ungherese comunista",
    "Communist Mongolian state": "Stato mongolo comunista",
    "Communist Polish state": "Stato polacco comunista",
    "Communist West African state": "Stato comunista dell’Africa occidentale",
    "Communist superpower": "Superpotenza comunista",
    "Cossack republic": "Repubblica cosacca",
    "Cossack state in Ukraine": "Stato cosacco in Ucraina",
    "Danish lands, ceded to Sweden": "Terre danesi, cedute alla Svezia",
    "Danubian principality": "Principato danubiano",
    "Deccan sultanate": "Sultanato del Deccan",
    "Duchy between France and Germany": "Ducato tra Francia e Germania",
    "Dutch city": "Città olandese",
    "Dutch colony in Brazil": "Colonia olandese in Brasile",
    "Dutch republic": "Repubblica olandese",
    "Dutch trading company": "Compagnia commerciale olandese",
    "Early Chinese republic": "Prima repubblica cinese",
    "Early flag of the United States": "Prima bandiera degli Stati Uniti",
    "East African coastal sultanate": "Sultanato costiero dell’Africa orientale",
    "East African empire": "Impero dell’Africa orientale",
    "East African island sultanate": "Sultanato insulare dell’Africa orientale",
    "East African republic, joined Tanzania": "Repubblica dell’Africa orientale, confluita in Tanzania",
    "Eastern European union": "Unione dell’Europa orientale",
    "Eastern Roman empire": "Impero romano d’Oriente",
    "Egyptian and Syrian sultanate": "Sultanato d’Egitto e Siria",
    "Emirate in the Horn of Africa": "Emirato del Corno d’Africa",
    "Empire in the Punjab": "Impero nel Punjab",
    "Empire spanning three continents": "Impero su tre continenti",
    "English republic": "Repubblica inglese",
    "English-ruled lordship in Ireland": "Signoria inglese in Irlanda",
    "Eurasian empire": "Impero euroasiatico",
    "European kingdom": "Regno europeo",
    "Federal state in Indonesia": "Stato federato dell’Indonesia",
    "Fijian confederacy": "Confederazione figiana",
    "Fijian kingdom": "Regno figiano",
    "First flag of Bolivia": "Prima bandiera della Bolivia",
    "First flag of Tonga": "Prima bandiera di Tonga",
    "Flag of an Indigenous people of Japan": "Bandiera di un popolo indigeno del Giappone",
    "Flag of the Spanish Empire": "Bandiera dell’Impero spagnolo",
    "Former flag of Chile": "Vecchia bandiera del Cile",
    "Former flag of Ghana": "Vecchia bandiera del Ghana",
    "Former flag of a U.S. state": "Vecchia bandiera di uno stato USA",
    "Former name of Thailand's kingdom": "Vecchio nome del regno di Thailandia",
    "Free city under League of Nations protection": "Città libera sotto la protezione della Società delle Nazioni",
    "Free city under joint protection": "Città libera sotto protezione congiunta",
    "Free territory under UN protection": "Territorio libero sotto la protezione dell’ONU",
    "French island territory": "Territorio insulare francese",
    "French protectorate in Germany": "Protettorato francese in Germania",
    "Georgian principality": "Principato georgiano",
    "German client state in the Baltics": "Stato satellite tedesco nel Baltico",
    "German duchy": "Ducato tedesco",
    "German electorate": "Elettorato tedesco",
    "German empire": "Impero tedesco",
    "German free city": "Città libera tedesca",
    "German grand duchy": "Granducato tedesco",
    "German kingdom": "Regno tedesco",
    "German principality": "Principato tedesco",
    "German republic": "Repubblica tedesca",
    "Greek kingdom": "Regno greco",
    "Habsburg county": "Contea asburgica",
    "Habsburg crown land": "Terra della Corona asburgica",
    "Habsburg duchy": "Ducato asburgico",
    "Hanseatic city-state": "Città-stato anseatica",
    "Hanseatic city-state, today a German state": "Città-stato anseatica, oggi un Land tedesco",
    "Himalayan kingdom": "Regno himalayano",
    "Himalayan kingdom, joined India": "Regno himalayano, annesso all’India",
    "Himalayan state, de facto independent": "Stato himalayano, indipendente di fatto",
    "Horn of Africa sultanate": "Sultanato del Corno d’Africa",
    "Iberian principality": "Principato iberico",
    "Iberian union of kingdoms": "Unione iberica di regni",
    "Imperial Japanese state": "Stato imperiale giapponese",
    "Indian empire": "Impero indiano",
    "Indian kingdom": "Regno indiano",
    "Indian sultanate": "Sultanato indiano",
    "Indigenous breakaway state in Siberia": "Stato indigeno secessionista in Siberia",
    "Indigenous confederacy in North America": "Confederazione indigena del Nord America",
    "Ionian island republic": "Repubblica insulare ionica",
    "Iranian monarchy": "Monarchia iraniana",
    "Irish Catholic rebel government": "Governo ribelle cattolico irlandese",
    "Irish kingdom under the English crown": "Regno irlandese sotto la corona inglese",
    "Islamic caliphate": "Califfato islamico",
    "Islamic state in Sudan": "Stato islamico in Sudan",
    "Islamic state in the North Caucasus": "Stato islamico nel Caucaso settentrionale",
    "Island kingdom, now part of Japan": "Regno insulare, oggi parte del Giappone",
    "Island republic in the Mediterranean": "Repubblica insulare nel Mediterraneo",
    "Italian city-state": "Città-stato italiana",
    "Italian duchy": "Ducato italiano",
    "Italian grand duchy": "Granducato italiano",
    "Italian kingdom": "Regno italiano",
    "Italian maritime republic": "Repubblica marinara italiana",
    "Italian marquisate": "Marchesato italiano",
    "Italian state ruled by the pope": "Stato italiano governato dal papa",
    "Japanese military government": "Governo militare giapponese",
    "Japanese puppet state in Inner Mongolia": "Stato fantoccio giapponese in Mongolia Interna",
    "Japanese puppet state in Manchuria": "Stato fantoccio giapponese in Manciuria",
    "Japanese puppet state in Southeast Asia": "Stato fantoccio giapponese nel Sud-est asiatico",
    "Japanese-backed Indian government in exile": "Governo indiano in esilio sostenuto dal Giappone",
    "Javanese empire": "Impero giavanese",
    "Javanese sultanate": "Sultanato giavanese",
    "Khmer Rouge state": "Stato dei Khmer rossi",
    "Kingdom in Britain": "Regno della Gran Bretagna",
    "Kingdom in highland Madagascar": "Regno degli altopiani del Madagascar",
    "Kingdom on Borneo ruled by British rajahs": "Regno nel Borneo governato da ragià britannici",
    "Korean government in exile": "Governo coreano in esilio",
    "Korean kingdom": "Regno coreano",
    "Lao kingdom": "Regno laotiano",
    "Last Korean monarchy": "Ultima monarchia coreana",
    "Last Muslim state in Iberia": "Ultimo Stato musulmano della penisola iberica",
    "Last imperial dynasty of China": "Ultima dinastia imperiale cinese",
    "League of German states": "Lega di Stati tedeschi",
    "Libyan state under Gaddafi": "Stato libico sotto Gheddafi",
    "Malay sultanate": "Sultanato malese",
    "Malay sultanate, now a state of Malaysia": "Sultanato malese, oggi uno stato della Malaysia",
    "Medieval Breton duchy": "Ducato bretone medievale",
    "Medieval Celtic kingdom": "Regno celtico medievale",
    "Medieval French county": "Contea francese medievale",
    "Medieval French duchy": "Ducato francese medievale",
    "Medieval Georgian kingdom": "Regno georgiano medievale",
    "Medieval Iberian kingdom": "Regno iberico medievale",
    "Medieval Korean kingdom": "Regno coreano medievale",
    "Medieval Scandinavian kingdom": "Regno scandinavo medievale",
    "Medieval Serbian state": "Stato serbo medievale",
    "Medieval Welsh kingdom": "Regno gallese medievale",
    "Medieval ecclesiastical state": "Stato ecclesiastico medievale",
    "Medieval island kingdom": "Regno insulare medievale",
    "Mexican federal republic": "Repubblica federale messicana",
    "Mongol dynasty in China": "Dinastia mongola in Cina",
    "Mongol khanate": "Khanato mongolo",
    "Mongolian theocratic monarchy": "Monarchia teocratica mongola",
    "Muslim rebel movement in Central Asia": "Movimento ribelle musulmano in Asia centrale",
    "Napoleon's island principality": "Principato insulare di Napoleone",
    "Napoleonic client republic": "Repubblica sorella napoleonica",
    "Napoleonic client republic in Italy": "Repubblica sorella napoleonica in Italia",
    "Napoleonic client state in Germany": "Stato satellite napoleonico in Germania",
    "Napoleonic client state in Italy": "Stato satellite napoleonico in Italia",
    "Napoleonic client state in Poland": "Stato satellite napoleonico in Polonia",
    "Native American nation": "Nazione nativa americana",
    "Native American state in Florida": "Stato nativo americano in Florida",
    "Nazi dictatorship": "Dittatura nazista",
    "Neutral territory in Europe": "Territorio neutrale in Europa",
    "North African dynasty": "Dinastia nordafricana",
    "North African kingdom": "Regno nordafricano",
    "North African republic": "Repubblica nordafricana",
    "North African sultanate": "Sultanato nordafricano",
    "North American republic": "Repubblica nordamericana",
    "North American republic, joined the United States": "Repubblica nordamericana, entrata negli Stati Uniti",
    "Ottoman province": "Provincia ottomana",
    "Ottoman vassal principality": "Principato vassallo ottomano",
    "Ottoman vassal state": "Stato vassallo ottomano",
    "Pacific island kingdom": "Regno insulare del Pacifico",
    "Papal enclave in France": "Enclave pontificia in Francia",
    "Partisan republic in Ukraine": "Repubblica partigiana in Ucraina",
    "Persian empire": "Impero persiano",
    "Peru under San Martín": "Il Perù sotto San Martín",
    "Philippine revolutionary society": "Società rivoluzionaria filippina",
    "Philippine sultanate": "Sultanato filippino",
    "Polish client state": "Stato satellite polacco",
    "Polynesian island kingdom": "Regno insulare polinesiano",
    "Portuguese kingdom": "Regno portoghese",
    "Princely state in India": "Stato principesco dell’India",
    "Princely state in Pakistan": "Stato principesco del Pakistan",
    "Proposed Greek republic on the Black Sea": "Progetto di repubblica greca sul mar Nero",
    "Proposed U.S. state": "Progetto di stato degli USA",
    "Province of Portugal and then Brazil": "Provincia del Portogallo e poi del Brasile",
    "Rebel Irish republic": "Repubblica ribelle irlandese",
    "Rebel kingdom in China": "Regno ribelle in Cina",
    "Rebel movement in British North America": "Movimento ribelle nel Nord America britannico",
    "Rebel republic in British North America": "Repubblica ribelle nel Nord America britannico",
    "Revolutionary society in British America": "Società rivoluzionaria nell’America britannica",
    "Self-declared republic in the Horn of Africa": "Repubblica autoproclamata nel Corno d’Africa",
    "Self-governing South African homeland": "Bantustan autonomo del Sudafrica",
    "Self-governing microstate": "Microstato autonomo",
    "Self-governing state in French West Africa": "Stato autonomo dell’Africa Occidentale Francese",
    "Seljuk Turkish sultanate": "Sultanato selgiuchide",
    "Separatist movement in southern Thailand": "Movimento separatista nel sud della Thailandia",
    "Short-lived Adriatic city-state": "Effimera città-stato dell’Adriatico",
    "Short-lived Afghan rebel emirate": "Effimero emirato ribelle afghano",
    "Short-lived Balkan principality": "Effimero principato balcanico",
    "Short-lived Caribbean empire": "Effimero impero caraibico",
    "Short-lived Caribbean republic": "Effimera repubblica caraibica",
    "Short-lived Central American union": "Effimera unione centroamericana",
    "Short-lived Chinese empire": "Effimero impero cinese",
    "Short-lived European republic": "Effimera repubblica europea",
    "Short-lived Finnish kingdom": "Effimero regno finlandese",
    "Short-lived Ingrian Finnish state": "Effimero Stato dei finlandesi di Ingria",
    "Short-lived Japanese breakaway republic": "Effimera repubblica secessionista giapponese",
    "Short-lived Karelian state": "Effimero Stato careliano",
    "Short-lived Kazakh government": "Effimero governo kazako",
    "Short-lived Kurdish state": "Effimero Stato curdo",
    "Short-lived Mexican empire": "Effimero impero messicano",
    "Short-lived Middle Eastern republic": "Effimera repubblica mediorientale",
    "Short-lived North African emirate": "Effimero emirato nordafricano",
    "Short-lived North American republic": "Effimera repubblica nordamericana",
    "Short-lived Philippine republic": "Effimera repubblica filippina",
    "Short-lived South American republic": "Effimera repubblica sudamericana",
    "Short-lived Soviet government": "Effimero governo sovietico",
    "Short-lived Soviet republic": "Effimera repubblica sovietica",
    "Short-lived West African federation": "Effimera federazione dell’Africa occidentale",
    "Short-lived anti-Bolshevik government": "Effimero governo antibolscevico",
    "Short-lived anti-Bolshevik state in Siberia": "Effimero Stato antibolscevico in Siberia",
    "Short-lived breakaway republic in Papua New Guinea": "Effimera repubblica secessionista in Papua Nuova Guinea",
    "Short-lived breakaway state in Mali": "Effimero Stato secessionista in Mali",
    "Short-lived breakaway state in Nigeria": "Effimero Stato secessionista in Nigeria",
    "Short-lived communist state": "Effimero Stato comunista",
    "Short-lived confederation in the Low Countries": "Effimera confederazione nei Paesi Bassi",
    "Short-lived filibuster republic in Mexico": "Effimera repubblica filibustiera in Messico",
    "Short-lived island kingdom": "Effimero regno insulare",
    "Short-lived island republic off Sardinia": "Effimera repubblica insulare al largo della Sardegna",
    "Short-lived island republic, joined Tanzania": "Effimera repubblica insulare, confluita in Tanzania",
    "Short-lived island state in the South Atlantic": "Effimero Stato insulare dell’Atlantico meridionale",
    "Short-lived kingdom in Indochina": "Effimero regno in Indocina",
    "Short-lived republic on Taiwan": "Effimera repubblica a Taiwan",
    "Short-lived self-governing commune in the Pacific": "Effimero comune autonomo nel Pacifico",
    "Short-lived state in the Caucasus": "Effimero Stato del Caucaso",
    "Short-lived union of Arab kingdoms": "Effimera unione di regni arabi",
    "Short-lived unrecognized state in southern Africa": "Effimero Stato non riconosciuto nell’Africa meridionale",
    "Socialist Balkan federation": "Federazione socialista balcanica",
    "Somali resistance state": "Stato della resistenza somala",
    "South Africa under apartheid": "Il Sudafrica dell’apartheid",
    "South African homeland, nominally independent": "Bantustan sudafricano, formalmente indipendente",
    "South American confederation": "Confederazione sudamericana",
    "South American empire": "Impero sudamericano",
    "South American independent state": "Stato indipendente sudamericano",
    "South American republic": "Repubblica sudamericana",
    "Southeast Asian empire": "Impero del Sud-est asiatico",
    "Southeast Asian republic": "Repubblica del Sud-est asiatico",
    "Southern Italian kingdom": "Regno dell’Italia meridionale",
    "Soviet buffer state in the Russian Far East": "Stato cuscinetto sovietico nell’Estremo Oriente russo",
    "Soviet republic": "Repubblica sovietica",
    "Soviet satellite state in Central Asia": "Stato satellite sovietico in Asia centrale",
    "Spanish republic": "Repubblica spagnola",
    "Spice Islands sultanate": "Sultanato delle isole delle Spezie",
    "Sri Lankan kingdom": "Regno dello Sri Lanka",
    "Sultanate in Sumatra": "Sultanato di Sumatra",
    "Sultanate on Borneo": "Sultanato del Borneo",
    "Sultanate on Sulawesi": "Sultanato di Sulawesi",
    "Swiss city-republic": "Città-repubblica svizzera",
    "Tatar khanate": "Khanato tataro",
    "Tiny island kingdom off Sardinia": "Minuscolo regno insulare al largo della Sardegna",
    "Traditional kingdom in Côte d'Ivoire": "Regno tradizionale della Costa d’Avorio",
    "Traditional kingdom in Uganda": "Regno tradizionale dell’Uganda",
    "Turkoman tribal confederation": "Confederazione tribale turcomanna",
    "UN trust territory in the Pacific": "Territorio in amministrazione fiduciaria dell’ONU nel Pacifico",
    "Ukrainian settlement in the Russian Far East": "Insediamento ucraino nell’Estremo Oriente russo",
    "Union of Arab states": "Unione di Stati arabi",
    "Union of Egypt and Syria": "Unione di Egitto e Siria",
    "Union of Spain and Portugal": "Unione di Spagna e Portogallo",
    "Union of the Scandinavian kingdoms": "Unione dei regni scandinavi",
    "Unrecognized kingdom in South America": "Regno non riconosciuto in Sud America",
    "Unrecognized micronation in the South Atlantic": "Micronazione non riconosciuta nell’Atlantico meridionale",
    "Unrecognized republic in South America": "Repubblica non riconosciuta in Sud America",
    "Unrecognized state in southern Africa": "Stato non riconosciuto nell’Africa meridionale",
    "Uruguayan independence fighters": "Combattenti per l’indipendenza uruguaiana",
    "Uyghur republic in Central Asia": "Repubblica uigura in Asia centrale",
    "Venetian crusader duchy in the Aegean": "Ducato crociato veneziano nell’Egeo",
    "Village republic in Lithuania": "Repubblica di villaggio in Lituania",
    "West African empire": "Impero dell’Africa occidentale",
    "West African kingdom": "Regno dell’Africa occidentale",
    "West African republic": "Repubblica dell’Africa occidentale",
    "West African republic, joined Liberia": "Repubblica dell’Africa occidentale, confluita in Liberia",

    // ── Codex: Flag Proposals, each proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail) ──
    "Proposed as a new flag for New Zealand before the 2015–2016 referendums":
      "Proposta come nuova bandiera della Nuova Zelanda prima dei referendum del 2015–2016",
    "On the longlist of 40 for New Zealand's 2015 flag referendum":
      "Tra le 40 proposte preselezionate per il referendum sulla bandiera neozelandese del 2015",
    "Added to New Zealand's first flag referendum in 2015 after a petition":
      "Aggiunta al primo referendum sulla bandiera neozelandese nel 2015 dopo una petizione",
    "A joke entry in New Zealand's 2015 flag search that became an internet favorite":
      "Una proposta scherzosa nella ricerca della nuova bandiera neozelandese del 2015, diventata un cult su internet",
    "One of the five designs in New Zealand's first flag referendum, in 2015":
      "Una delle cinque proposte del primo referendum sulla bandiera neozelandese, nel 2015",
    "Won New Zealand's first flag referendum in 2015, then lost to the current flag in 2016, 43% to 57%":
      "Ha vinto il primo referendum sulla bandiera neozelandese nel 2015, poi ha perso contro la bandiera attuale nel 2016, 43% a 57%",
    "Proposed for Canada before the Maple Leaf flag was adopted in 1965":
      "Proposta per il Canada prima che nel 1965 fosse adottata la bandiera con la foglia d’acero",
    "Won the newspaper La Presse's 1926 contest for a Canadian flag":
      "Ha vinto il concorso del giornale La Presse del 1926 per una bandiera canadese",
    "Won a 1963 flag contest run by the magazines Weekend and Canadian Art":
      "Ha vinto un concorso di bandiere del 1963 delle riviste Weekend e Canadian Art",
    "Proposed during Canada's Great Flag Debate of 1964":
      "Proposta durante il grande dibattito canadese sulla bandiera del 1964",
    "Prime Minister Lester B. Pearson's first choice in the Great Flag Debate of 1964":
      "La prima scelta del primo ministro Lester B. Pearson nel grande dibattito sulla bandiera del 1964",
    "A finalist of the parliamentary flag committee in 1964":
      "Finalista del comitato parlamentare per la bandiera nel 1964",
    "Today's flag with blue bars added for French Canada":
      "La bandiera attuale con strisce blu aggiunte per il Canada francofono",
    "From the Melbourne Herald's flag contest of 1900, before Federation":
      "Dal concorso di bandiere del Melbourne Herald del 1900, prima della Federazione",
    "An entry in the 1901 Federal Flag Design Competition":
      "Una proposta del concorso federale per la bandiera del 1901",
    "Proposed in Australia's debate over a flag without the Union Jack":
      "Proposta nel dibattito australiano su una bandiera senza la Union Jack",
    "A finalist in The Daily Telegraph's flag contest of 1982":
      "Finalista del concorso di bandiere del Daily Telegraph del 1982",
    "From The Advertiser's flag contest of 1992":
      "Dal concorso di bandiere di The Advertiser del 1992",
    "From A Current Affair's flag contest of 1993":
      "Dal concorso di bandiere del programma A Current Affair del 1993",
    "One of 23 designs shortlisted for a new Fijian flag in 2015; the change was dropped in 2016":
      "Una delle 23 proposte selezionate per una nuova bandiera delle Figi nel 2015; il cambio è stato abbandonato nel 2016",
    "Proposed in the dispute of 1925–1928 over South Africa's first national flag":
      "Proposta nella disputa del 1925–1928 sulla prima bandiera nazionale del Sudafrica",
    "A 1965 design with a springbok and a protea":
      "Una proposta del 1965 con uno springbok e una protea",
    "On the 1993 shortlist of the Commission on National Symbols":
      "Nella rosa finale del 1993 della Commissione per i simboli nazionali",
    "Rejected in February 1994, weeks before today's flag was chosen":
      "Respinta nel febbraio 1994, poche settimane prima della scelta della bandiera attuale",
    "Put forward by the African National Congress in 1994":
      "Presentata dal Congresso Nazionale Africano nel 1994",
    "Unveiled for the new Iraq in 2004, then dropped after wide criticism":
      "Presentata per il nuovo Iraq nel 2004, poi abbandonata dopo molte critiche",
    "Proposed in 2008, when Iraq was replacing its flag":
      "Proposta nel 2008, quando l’Iraq stava sostituendo la sua bandiera",
    "One of the designs weighed in 1949, when South Korea fixed the form of its flag":
      "Una delle proposte valutate nel 1949, quando la Corea del Sud fissò la forma della sua bandiera",
    "Sent to The Irish Times by an unnamed reader":
      "Inviata all’Irish Times da un lettore anonimo",
    "Sent to Éamon de Valera, adding a cross for Ireland's Christian faith":
      "Inviata a Éamon de Valera, con una croce per la fede cristiana dell’Irlanda",
    "Printed in The Drogheda Independent":
      "Pubblicata sul Drogheda Independent",
    "Designed for a communist Ireland":
      "Pensata per un’Irlanda comunista",
    "One of the designs drawn up in 1604 for a flag joining England and Scotland":
      "Una delle proposte del 1604 per una bandiera che unisse Inghilterra e Scozia",
    "Proposed in 1801 to bring Ireland into the Union Flag":
      "Proposta nel 1801 per includere l’Irlanda nella Union Jack",
    "A tricolour for a British republic":
      "Un tricolore per una repubblica britannica",
    "Proposed in 2007 to add the Welsh dragon to the Union Flag":
      "Proposta nel 2007 per aggiungere il drago gallese alla Union Jack",
    "Drawn up for a United Kingdom without Scotland, before the 2014 referendum":
      "Pensata per un Regno Unito senza la Scozia, prima del referendum del 2014",
    "Proposed during the Weimar Republic's dispute over the national flag":
      "Proposta durante la disputa sulla bandiera nazionale della Repubblica di Weimar",
    "Josef Wirmer's design, put forward for West Germany in 1948":
      "La proposta di Josef Wirmer, presentata per la Germania Ovest nel 1948",
    "Proposed in 1948 for the new West German state":
      "Proposta nel 1948 per il nuovo Stato della Germania Ovest",
    "Theodor Herzl's flag, described in his book The Jewish State (1896)":
      "La bandiera di Theodor Herzl, descritta nel suo libro Lo Stato ebraico (1896)",
    "Entered in the 1948 contest for Israel's flag":
      "Presentata al concorso del 1948 per la bandiera di Israele",
    "Proposed in 1814–1815, as Norway sought a flag of its own":
      "Proposta nel 1814–1815, quando la Norvegia cercava una bandiera propria",
    "Proposed to the Storting in 1821, when Norway chose its flag":
      "Presentata allo Storting nel 1821, quando la Norvegia scelse la sua bandiera",
    "A Norwegian flag without the Christian cross, proposed in 2014":
      "Una bandiera norvegese senza la croce cristiana, proposta nel 2014",
    "Proposed before Iceland adopted its flag in 1915":
      "Proposta prima che l’Islanda adottasse la sua bandiera nel 1915",
    "Independent Jamaica's first design, dropped in 1962 for looking too like Tanganyika's flag":
      "La prima proposta per la Giamaica indipendente, scartata nel 1962 perché troppo simile alla bandiera del Tanganica",
    "Proposed for Jamaica's independence in 1962":
      "Proposta per l’indipendenza della Giamaica nel 1962",
    "One of the designs offered for Bosnia and Herzegovina in 1997":
      "Una delle proposte presentate per la Bosnia ed Erzegovina nel 1997",
    "Put forward by High Representative Carlos Westendorp in 1997":
      "Presentata dall’alto rappresentante Carlos Westendorp nel 1997",
    "Entered in the 2008 contest for Kosovo's flag":
      "Presentata al concorso del 2008 per la bandiera del Kosovo",
    "A proposed change to the Philippine flag, never made":
      "Una modifica proposta alla bandiera filippina, mai attuata",
    "Sent in by the public in 1991, after independence":
      "Inviata dal pubblico nel 1991, dopo l’indipendenza",
    "Lost the 1995 referendum to a design based on the Soviet-era flag":
      "Ha perso il referendum del 1995 contro una proposta basata sulla bandiera dell’era sovietica",
    "The British colonial government's design for independent Cyprus, turned down in 1959":
      "La proposta del governo coloniale britannico per Cipro indipendente, respinta nel 1959",
    "For the United Cyprus Republic of the 2004 Annan Plan, which voters rejected":
      "Per la Repubblica Unita di Cipro del Piano Annan del 2004, respinto dagli elettori",
    "Today's design with the gold and aquamarine swapped; the Bahamas kept its own":
      "Il disegno attuale con oro e acquamarina scambiati; le Bahamas hanno tenuto il loro",
    "Lord Mountbatten's 1947 suggestion, with the Union Jack in the corner; India turned it down":
      "Il suggerimento di lord Mountbatten del 1947, con la Union Jack nell’angolo; l’India lo rifiutò",
    "Mao Zedong's first choice in 1949, dropped after criticism of its yellow stripe":
      "La prima scelta di Mao Zedong nel 1949, scartata dopo le critiche alla sua striscia gialla",
    "Zeng Liansong's design, the basis of China's flag":
      "La proposta di Zeng Liansong, base della bandiera cinese",
    "International orange to stand out on the ice, with the emblem at the hoist so a wind-frayed flag keeps it":
      "Arancione internazionale per risaltare sul ghiaccio, con l’emblema vicino all’asta perché una bandiera sfilacciata dal vento lo conservi",
    "A white map of the continent on blue, inspired by the Antarctic Treaty emblem":
      "Una mappa bianca del continente su sfondo blu, ispirata all’emblema del Trattato Antartico",
    "Navy and white, with a white peak whose shadow forms a compass arrow pointing south":
      "Blu navy e bianco, con un picco bianco la cui ombra forma una freccia di bussola rivolta a sud",
    "Bartram's 2024 redesign: the continent in multicolored dots, for the microplastics in Antarctica":
      "La rielaborazione di Bartram del 2024: il continente a puntini colorati, per le microplastiche in Antartide",
    // ── Codex: Greek Life, each organization's line, its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail) ──
    "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South":
      "Fondata nel 1856 presso la University of Alabama; l’unica confraternita nazionale nata nel Sud prima della guerra di secessione",
    "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon":
      "Fondata nel 1855 presso la Miami University da membri usciti da Delta Kappa Epsilon",
    "Founded at the University of Virginia in 1868; known as PIKE":
      "Fondata nel 1868 presso la University of Virginia; nota come PIKE",
    "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp":
      "Fondata nel 1901 presso il Richmond College, oggi University of Richmond; nota come SigEp",
    "Founded at the University of Virginia in 1869; one of the largest fraternities":
      "Fondata nel 1869 presso la University of Virginia; una delle confraternite più grandi",
    "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad":
      "Fondata nel 1865 presso il Virginia Military Institute; fa parte della Lexington Triad",
    "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad":
      "Fondata nel 1869 presso il Virginia Military Institute; fa parte della Lexington Triad",
    "Founded at Boston University in 1909; the third-largest fraternity by members initiated":
      "Fondata nel 1909 presso la Boston University; la terza confraternita per numero di membri iniziati",
    "Founded at Miami University in 1848; part of the Miami Triad":
      "Fondata nel 1848 presso la Miami University; fa parte della Miami Triad",
    "Founded at Miami University in 1839; the oldest of the Miami Triad":
      "Fondata nel 1839 presso la Miami University; la più antica della Miami Triad",
    "Founded at Bethany College, then in Virginia, in 1858":
      "Fondata nel 1858 presso il Bethany College, allora in Virginia",
    "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI":
      "Fondata nel 1848 presso il Jefferson College, in Pennsylvania; nota come FIJI",
    "Founded at Norwich University, then in Norwich, Vermont, in 1856":
      "Fondata nel 1856 presso la Norwich University, allora a Norwich, nel Vermont",
    "Founded at the College of Charleston in 1904":
      "Fondata nel 1904 presso il College of Charleston",
    "Founded at Washington College, now Washington and Lee University, in 1865":
      "Fondata nel 1865 presso il Washington College, oggi Washington and Lee University",
    "Founded at the City College of New York in 1899, open to men of every faith":
      "Fondata nel 1899 presso il City College of New York, aperta a uomini di ogni fede",
    "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo":
      "Fondata nel 1852 presso il Jefferson College, in Pennsylvania; metà del Jefferson Duo",
    "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States":
      "Fondata nel 1845 a Yale; la decima confraternita sociale più antica degli Stati Uniti",
    "Founded at Illinois Wesleyan University in 1899; known as Teke":
      "Fondata nel 1899 presso la Illinois Wesleyan University; nota come Teke",
    "Founded at the City College of New York in 1898; the first Jewish fraternity":
      "Fondata nel 1898 presso il City College of New York; la prima confraternita ebraica",
    "Founded at New York University in 1913, on Jewish principles":
      "Fondata nel 1913 presso la New York University, su principi ebraici",
    "Founded at Cornell University in 1890 as a fraternity for law students":
      "Fondata nel 1890 presso la Cornell University come confraternita di studenti di legge",
    "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity":
      "Fondata nel 1834 presso il Williams College; la sesta confraternita maschile a lettere greche più antica",
    "Founded at the University of Pennsylvania in 1850; its members are called Skulls":
      "Fondata nel 1850 presso la University of Pennsylvania; i suoi membri sono chiamati Skulls",
    "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873":
      "Fondata nel 1873 presso il Massachusetts Agricultural College, oggi UMass Amherst",
    "Founded at Vincennes University, Indiana, in 1897":
      "Fondata nel 1897 presso la Vincennes University, nell’Indiana",
    "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War":
      "Fondata nel 1864 presso il Rensselaer Polytechnic Institute; l’unica confraternita nata durante la guerra di secessione",
    "Founded at the University of Michigan in 1904 by undergraduate Freemasons":
      "Fondata nel 1904 presso la University of Michigan da studenti massoni",
    "Founded at Ohio State University in 1904; a fraternity for agriculture":
      "Fondata nel 1904 presso la Ohio State University; una confraternita legata all’agricoltura",
    "Founded at Union College, New York, in 1841":
      "Fondata nel 1841 presso lo Union College, nello stato di New York",
    "Founded at Yale in 1844; its flags have been to the North Pole and the Moon":
      "Fondata nel 1844 a Yale; le sue bandiere sono state al Polo Nord e sulla Luna",
    "Founded at Union College, New York, in 1833":
      "Fondata nel 1833 presso lo Union College, nello stato di New York",
    "Founded at the University of Central Missouri in 1920 by friends who had served in World War I":
      "Fondata nel 1920 presso la University of Central Missouri da amici che avevano combattuto nella prima guerra mondiale",
    "Founded at the University of Illinois in 1907, for students of engineering and the sciences":
      "Fondata nel 1907 presso la University of Illinois, per studenti di ingegneria e scienze",
    "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference":
      "Fondata nel 1847 presso la New York University; tra i fondatori della North American Interfraternity Conference",
    "Founded at the University of Missouri in 1905":
      "Fondata nel 1905 presso la University of Missouri",
    "Founded at Hamilton College, New York, in 1832 as a literary society":
      "Fondata nel 1832 presso lo Hamilton College, nello stato di New York, come società letteraria",
    "Founded at the City College of New York in 1909; known as Sammy":
      "Fondata nel 1909 presso il City College of New York; nota come Sammy",
    "Founded at Cornell University in 1906; the first intercollegiate Black fraternity":
      "Fondata nel 1906 presso la Cornell University; la prima confraternita nera intercollegiale",
    "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine":
      "Fondata nel 1911 presso la Indiana University; una confraternita storicamente nera delle Divine Nine",
    "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council":
      "Fondata nel 1911 presso la Howard University; tra i fondatori del National Pan-Hellenic Council",
    "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine":
      "Fondata nel 1914 presso la Howard University; una confraternita storicamente nera delle Divine Nine",
    "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine":
      "Fondata nel 1963 presso il Morgan State College, a Baltimora; la più giovane delle Divine Nine",
    "Founded at UCLA in 1981; the largest Asian American interest fraternity":
      "Fondata nel 1981 presso la UCLA; la più grande confraternita di interesse asiatico-americano",
    "Founded at Kean College, New Jersey, in 1975; a Latino fraternity":
      "Fondata nel 1975 presso il Kean College, nel New Jersey; una confraternita latina",
    "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots":
      "Fondata nel 1986 presso la University of Iowa; una confraternita multiculturale di radici latine",
    "Founded at Cornell University in 1982; known as La Unidad Latina":
      "Fondata nel 1982 presso la Cornell University; nota come La Unidad Latina",
    "Drawn by Globalio from the organization’s flag":
      "Disegnata da Globalio dalla bandiera dell’organizzazione",
    "Founded at Texas Tech University in 1987; a multicultural fraternity":
      "Fondata nel 1987 presso la Texas Tech University; una confraternita multiculturale",
    "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members":
      "Fondata nel 1919 all’Oklahoma A&M College, oggi Oklahoma State University; la confraternita onoraria dei membri delle bande universitarie",
    "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts":
      "Fondata nel 1999 all’Università di Dayton; una confraternita per gli Eagle Scout",
    "Founded at DePauw University, Indiana, in 1885":
      "Fondata nel 1885 presso la DePauw University, nell’Indiana",
    "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women":
      "Fondata nel 1851 presso il Wesleyan College, in Georgia; la più antica società segreta femminile",
    "Founded at Barnard College in 1909 by seven Jewish students":
      "Fondata nel 1909 presso il Barnard College da sette studentesse ebree",
    "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad":
      "Fondata nel 1904 presso la Syracuse University; la più giovane della Syracuse Triad",
    "Founded at Barnard College, New York, in 1897":
      "Fondata nel 1897 presso il Barnard College, a New York",
    "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast":
      "Fondata nel 1872 presso la Syracuse University; la prima confraternita femminile del Nord-Est",
    "Founded at what is now Longwood University, Virginia, in 1901":
      "Fondata nel 1901 presso l’attuale Longwood University, in Virginia",
    "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899":
      "Fondata nel 1899 presso il Michigan State Normal College, oggi Eastern Michigan University",
    "Founded at Lombard College, Illinois, in 1893":
      "Fondata nel 1893 presso il Lombard College, nell’Illinois",
    "Founded at the University of Arkansas in 1895; the largest women's fraternity":
      "Fondata nel 1895 presso la University of Arkansas; la più grande confraternita femminile",
    "Founded at Boston University in 1888; known as Tri Delta":
      "Fondata nel 1888 presso la Boston University; nota come Tri Delta",
    "Founded at the Lewis School in Oxford, Mississippi, in 1873":
      "Fondata nel 1873 presso la Lewis School di Oxford, nel Mississippi",
    "Founded at New York University Law School in 1917":
      "Fondata nel 1917 presso la facoltà di legge della New York University",
    "Founded at Miami University in 1902":
      "Fondata nel 1902 presso la Miami University",
    "Founded at Syracuse University in 1874; the first to call itself a sorority":
      "Fondata nel 1874 presso la Syracuse University; la prima a chiamarsi sorority",
    "Founded at DePauw University in 1870; the first Greek-letter fraternity for women":
      "Fondata nel 1870 presso la DePauw University; la prima confraternita a lettere greche per donne",
    "Founded at what is now Longwood University, Virginia, in 1897":
      "Fondata nel 1897 presso l’attuale Longwood University, in Virginia",
    "Founded at Monmouth College, Illinois, in 1870":
      "Fondata nel 1870 presso il Monmouth College, nell’Illinois",
    "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society":
      "Fondata nel 1852 presso il Wesleyan College, in Georgia, come Philomathean Society",
    "Founded at Hunter College in 1913; the first nonsectarian sorority":
      "Fondata nel 1913 presso lo Hunter College; la prima confraternita femminile aconfessionale",
    "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis":
      "Fondata nel 1867 presso il Monmouth College, nell’Illinois, come I.C. Sorosis",
    "Founded at Cornell University in 1917 by Jewish women":
      "Fondata nel 1917 presso la Cornell University da donne ebree",
    "Founded at Colby College, Maine, in 1874":
      "Fondata nel 1874 presso il Colby College, nel Maine",
    "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma":
      "Fondata nel 1898 presso l’attuale Longwood University, in Virginia; nota come Tri Sigma",
    "Founded at the University of Michigan in 1912":
      "Fondata nel 1912 presso la University of Michigan",
    "Founded at what is now Longwood University, Virginia, in 1898":
      "Fondata nel 1898 presso l’attuale Longwood University, in Virginia",
    "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine":
      "Fondata nel 1908 presso la Howard University; una confraternita femminile storicamente nera delle Divine Nine",
    "Founded at Howard University in 1913 by 22 women":
      "Fondata nel 1913 presso la Howard University da 22 donne",
    "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine":
      "Fondata nel 1920 presso la Howard University; una confraternita femminile storicamente nera delle Divine Nine",
    "Founded in Indianapolis in 1922 by seven teachers":
      "Fondata nel 1922 a Indianapolis da sette insegnanti",
    "Founded at Kean College, New Jersey, in 1975; the first Latina sorority":
      "Fondata nel 1975 presso il Kean College, nel New Jersey; la prima confraternita femminile latina",
    "Founded at the University of Iowa in 1990; a multicultural sorority":
      "Fondata nel 1990 presso la University of Iowa; una confraternita femminile multiculturale",
    "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority":
      "Fondata nel 1990 presso la University of California, Berkeley; una confraternita femminile di interesse asiatico-americano",
    "Founded at Texas Tech University in 1987; a Latina service sorority":
      "Fondata nel 1987 presso la Texas Tech University; una confraternita femminile latina di volontariato",
    "Purple, with a red diagonal band edged in gold and a gold star on the band":
      "Viola, con una banda diagonale rossa bordata d’oro e una stella d’oro sulla banda",
    "Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars":
      "Viola, con una croce e una mezzaluna d’oro che portano uno scudo verde con ΛΧΑ in oro, dentro un triangolo di tre stelle d’oro",
    "Three vertical stripes: blue with three white stars, white with ΦΔΘ in blue, and blue with three white stars":
      "Tre strisce verticali: blu con tre stelle bianche, bianca con ΦΔΘ in blu e blu con tre stelle bianche",
    "Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon":
      "Tre strisce orizzontali blu, bianca e blu, con tre stelle a triangolo intorno al drago di Beta",
    "A purple field with a gold center, and the letters ΔΤΔ in white, edged in purple, in the upper corner":
      "Un campo viola con il centro d’oro e le lettere ΔΤΔ in bianco, bordate di viola, nell’angolo superiore",
    "Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center":
      "Tre strisce orizzontali uguali, nera, bianca e oro, con un serpente d’oro arrotolato al centro",
    "A cherry-red field with a gray diagonal band bearing five cherry-red outlined triangles":
      "Un campo rosso ciliegia con una banda diagonale grigia che porta cinque triangoli vuoti rosso ciliegia",
    "Light blue stripes at each side and a white center stripe with the letters ZBT in gold":
      "Strisce azzurre ai lati e una striscia centrale bianca con le lettere ZBT in oro",
    "Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold":
      "Nera, con le lettere ΦΚΣ al centro e un teschio con le tibie incrociate nell’angolo superiore, entrambi in oro",
    "Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left":
      "Tre strisce orizzontali rossa, argento e rossa, con ΦΣΚ sull’argento e le Tumbling T’s in un triangolo in alto a sinistra",
    "Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it":
      "Tre strisce verticali oro, nera e oro, con lo stemma al centro e il nome in oro sopra",
    "Three stripes of blue, gold and crimson, with a rampant lion on the gold":
      "Tre strisce blu, oro e cremisi, con un leone rampante sull’oro",
    "A gray field with a yellow T, and the coat of arms on the T":
      "Un campo grigio con una T gialla e lo stemma sulla T",
    "Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill":
      "Tre strisce orizzontali: blu scuro con dieci stelle d’oro, azzurra con ΑΞΔ in oro e blu scuro con una penna d’oro",
    "A white pennant with the letters ΚΔ in olive green":
      "Un gagliardetto bianco con le lettere ΚΔ verde oliva",
    "In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha":
      "In blu turchese e grigio acciaio, con lo stemma circondato dalle parole Zeta Tau Alpha",
    "royal purple and old gold":
      "porpora reale e oro antico",
    "garnet and old gold":
      "granata e oro antico",
    "scarlet, white and emerald green":
      "scarlatto, bianco e verde smeraldo",
    "nile green and carnation white":
      "verde Nilo e bianco garofano",
    "gold and blue":
      "oro e blu",
    "azure blue and silver":
      "azzurro e argento",
    "dark green and gold":
      "verde scuro e oro",
    "purple and gold":
      "viola e oro",
    "garnet and gold":
      "granata e oro",
    "azure blue and white":
      "azzurro e bianco",
    "green, white and gold":
      "verde, bianco e oro",
    "purple and white":
      "viola e bianco",
    "old gold and black":
      "oro antico e nero",
    "crimson and cream":
      "cremisi e crema",
    "royal blue and white":
      "blu reale e bianco",
    "charcoal brown and gilded gold":
      "marrone carbone e oro dorato",
    "brown and white":
      "marrone e bianco",
    "royal purple and white":
      "porpora reale e bianco",
    "brown, gold, white and red":
      "marrone, oro, bianco e rosso",
    "scarlet, silver and black":
      "scarlatto, argento e nero",
    "scarlet red and olive green":
      "rosso scarlatto e verde oliva",
    "azure and white":
      "azzurro e bianco",
    "green and white":
      "verde e bianco",
    "red, buff and green":
      "rosso, camoscio e verde",
    "cardinal":
      "rosso cardinale",
    "bordeaux and silver":
      "bordeaux e argento",
    "crimson, pearl white, palm green and gold":
      "cremisi, bianco perla, verde palma e oro",
    "emerald green and gold":
      "verde smeraldo e oro",
    "cardinal and straw":
      "rosso cardinale e paglia",
    "silver, gold and cerulean blue":
      "argento, oro e blu ceruleo",
    "bronze, pink and blue":
      "bronzo, rosa e blu",
    "royal purple and pure gold":
      "porpora reale e oro puro",
    "rose and green":
      "rosa e verde",
    "pink and brown":
      "rosa e marrone",
    "black and gold":
      "nero e oro",
    "dark blue and light blue":
      "blu scuro e azzurro",
    "rose and white":
      "rosa e bianco",
    "king blue and gold":
      "blu re e oro",
    "wine and silver blue":
      "vinaccia e blu argento",
    "café au lait and old blue":
      "caffellatte e blu antico",
    "maroon and lavender":
      "marrone rossiccio e lavanda",
    "blue, gold and silver":
      "blu, oro e argento",
    "salmon pink and apple green":
      "rosa salmone e verde mela",
    "royal blue and gold":
      "blu reale e oro",
    "burgundy and gray":
      "bordeaux e grigio",
    "shocking pink and majestic purple":
      "rosa shocking e porpora maestoso",
    "pink and maroon":
      "rosa e marrone rossiccio",
    "Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white":
      "Tre strisce verticali cremisi, bianca e oro antico, con una croce a otto punte sul bianco",
    "military red and white":
      "rosso militare e bianco",
    "red and buff":
      "rosso e camoscio",
  },
}

export default part
