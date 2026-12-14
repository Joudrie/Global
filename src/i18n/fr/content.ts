// French for data text shown in play: the Codex's country overviews (also
// on the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the French is updated, never a stale fact.
// Left as published, on purpose: Flag News sources' names (our words in them are
// translated), and each Atlas map's catalogue record (title, maker, publisher,
// credit). Merged in ../fr-data.ts, the chunk loaded right after the first render.
//
// Exactly the keys of ../de/content.ts, in the same order. Written as a
// French-language encyclopedia or news site for teens would put it; countries
// with their article from ../countryCase.ts → FR ("le drapeau du Tchad", "au
// Honduras", "à Cuba", "les Tuvalu"); capitals as ../fr/places.ts names them
// (Kiev, Pékin, Saint-Domingue); centuries in Roman numerals ("XVe siècle");
// "1er janvier"; numbers with no-break spaces ("3 400 ans", "43 %", "6 000 îles").
// Atlas: "upper bound" → « date au plus tard », "lower bound" → « date au plus
// tôt »; a map's English label is named once in brackets where the player must
// spot it (New Holland).
// Rules and names: ../README.md and ../glossary-fr.md.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
    // ── Codex: country overviews (data/codex.ts CODEX_SUMMARIES), by region ──
    // AL
    "Albania is a small Balkan nation on the Adriatic and Ionian coasts of southeastern Europe, bordered by Montenegro, Kosovo, North Macedonia, and Greece. Once one of the most isolated countries in the world under communist rule until 1991, it has since opened significantly to the wider world. The country is known for its ancient Illyrian heritage, its distinctive double-headed eagle national symbol, and its well-preserved Ottoman-era cities such as UNESCO-listed Gjirokastër.":
      "L’Albanie est un petit pays des Balkans, sur les côtes de l’Adriatique et de la mer Ionienne, dans le sud-est de l’Europe ; elle a pour voisins le Monténégro, le Kosovo, la Macédoine du Nord et la Grèce. Sous le régime communiste, et jusqu’en 1991, elle a été l’un des pays les plus isolés du monde ; elle s’est depuis largement ouverte au reste du monde. Le pays est connu pour son héritage illyrien antique, l’aigle à deux têtes qui en est le symbole national et ses villes de l’époque ottomane bien conservées, comme Gjirokastër, inscrite au patrimoine mondial de l’UNESCO.",
    // AD
    "Andorra is a tiny microstate nestled in the Pyrenean mountains between France and Spain, one of Europe's smallest countries. It has been jointly governed as a co-principality by the French head of state and the Bishop of Urgell since 1278, an arrangement unique in the modern world. Despite its small size, Andorra is a popular destination known for duty-free shopping, skiing, and spectacular mountain scenery.":
      "L’Andorre est un micro-État niché dans les Pyrénées, entre la France et l’Espagne, et l’un des plus petits pays d’Europe. Depuis 1278, elle est gouvernée conjointement, sous la forme d’une coprincipauté, par le chef de l’État français et l’évêque d’Urgell, un arrangement unique dans le monde actuel. Malgré sa petite taille, l’Andorre est une destination prisée, connue pour ses achats détaxés, le ski et ses paysages de montagne spectaculaires.",
    // AT
    "Austria is a landlocked country in Central Europe known for its alpine scenery, imperial architecture, and extraordinary musical heritage. For centuries it was the center of the Habsburg Empire, one of Europe's most powerful dynasties, which shaped the culture of the entire continent. Vienna, the capital, was home to Mozart, Beethoven, Schubert, Brahms, and Mahler, and remains one of the world's preeminent cultural cities.":
      "L’Autriche est un pays enclavé d’Europe centrale, connu pour ses paysages alpins, son architecture impériale et son extraordinaire héritage musical. Pendant des siècles, elle a été le cœur de l’empire des Habsbourg, l’une des plus puissantes dynasties d’Europe, qui a façonné la culture de tout le continent. Vienne, la capitale, a vu vivre Mozart, Beethoven, Schubert, Brahms et Mahler, et reste l’une des toutes premières villes de culture du monde.",
    // BY
    "Belarus is a landlocked country in Eastern Europe bordered by Russia, Ukraine, Poland, Lithuania, and Latvia, maintaining close political and economic ties with Russia. Minsk, the capital, was almost entirely destroyed during World War II and was meticulously rebuilt in an imposing Soviet architectural style with wide boulevards and grand public squares. The country has a rich tradition of folk art, weaving, and woodcraft.":
      "La Biélorussie est un pays enclavé d’Europe de l’Est, voisin de la Russie, de l’Ukraine, de la Pologne, de la Lituanie et de la Lettonie, qui entretient des liens politiques et économiques étroits avec la Russie. Minsk, la capitale, presque entièrement détruite pendant la Seconde Guerre mondiale, a été minutieusement reconstruite dans un imposant style soviétique, avec de larges boulevards et de vastes places. Le pays a une riche tradition d’art populaire, de tissage et de travail du bois.",
    // BE
    "Belgium is a small but densely populated country in Western Europe that serves as the de facto capital of the European Union, hosting the EU's major institutions in Brussels. The country is divided into three linguistic communities — Dutch-speaking Flanders, French-speaking Wallonia, and a small German-speaking area — giving it a complex federal structure. Belgium is celebrated globally for its chocolate, beer, waffles, and its rich tradition of comic art.":
      "La Belgique est un petit pays d’Europe de l’Ouest, mais densément peuplé, qui fait office de capitale de l’Union européenne : les principales institutions de l’UE siègent à Bruxelles. Le pays compte trois communautés linguistiques – néerlandophone en Flandre, francophone en Wallonie et une petite communauté germanophone –, d’où une structure fédérale complexe. La Belgique est célèbre dans le monde entier pour son chocolat, ses bières, ses gaufres et sa riche tradition de bande dessinée.",
    // BA
    "Bosnia and Herzegovina is a country in the western Balkans with a complex administrative structure established by the 1995 Dayton Agreement following the Bosnian War. The country is home to a mix of Bosniak, Serb, and Croat communities sharing a mountainous, almost landlocked landscape threaded with rivers. Sarajevo, the capital, famously hosted the 1984 Winter Olympics and is known for its blend of Ottoman, Austro-Hungarian, and socialist architectural heritage.":
      "La Bosnie-Herzégovine est un pays de l’ouest des Balkans, à l’organisation administrative complexe, mise en place en 1995 par les accords de Dayton, après la guerre de Bosnie. Bosniaques, Serbes et Croates s’y partagent un territoire montagneux, presque sans accès à la mer et sillonné de rivières. Sarajevo, la capitale, a accueilli les Jeux olympiques d’hiver de 1984 ; elle est connue pour le mélange de ses architectures ottomane, austro-hongroise et socialiste.",
    // BG
    "Bulgaria is a country in southeastern Europe on the Black Sea coast with one of the longest recorded national histories in Europe, having been founded as a state in 681 AD. The Cyrillic alphabet, now used by hundreds of millions of people, was developed in the First Bulgarian Empire in the 9th century by disciples of Saints Cyril and Methodius. Bulgaria is known for its rose oil production, ancient Thracian treasures, Black Sea resorts, and UNESCO-listed Rila Monastery.":
      "La Bulgarie, au sud-est de l’Europe, sur la mer Noire, possède l’une des plus longues histoires nationales attestées du continent : l’État bulgare a été fondé en 681. L’alphabet cyrillique, utilisé aujourd’hui par des centaines de millions de personnes, a été créé au IXe siècle dans le Premier Empire bulgare par des disciples des saints Cyrille et Méthode. La Bulgarie est connue pour son huile de rose, ses trésors thraces antiques, ses stations balnéaires de la mer Noire et le monastère de Rila, inscrit au patrimoine mondial de l’UNESCO.",
    // HR
    "Croatia stretches along the eastern Adriatic Sea and is known for its dramatic coastline, more than a thousand islands, and well-preserved medieval cities. Dubrovnik, encircled by massive limestone walls, is one of Europe's most iconic historic cities and has been a UNESCO World Heritage Site since 1979. Croatia joined the European Union in 2013 and is famous worldwide for the crystalline waterfalls of Plitvice Lakes National Park.":
      "La Croatie s’étire le long de la côte est de l’Adriatique ; elle est connue pour son littoral spectaculaire, ses plus de mille îles et ses villes médiévales bien conservées. Dubrovnik, ceinte de massives murailles de calcaire, est l’une des villes historiques les plus emblématiques d’Europe et figure au patrimoine mondial de l’UNESCO depuis 1979. La Croatie a rejoint l’Union européenne en 2013 et est célèbre dans le monde entier pour les cascades cristallines du parc national des lacs de Plitvice.",
    // CY
    "Cyprus is an island nation in the Eastern Mediterranean — the third-largest island in the sea — known as the mythological birthplace of the goddess Aphrodite. The island has been divided since 1974, with the northern portion under Turkish administration and the internationally recognized Republic of Cyprus governing the south. It is famous for its warm climate, ancient ruins, Venetian walls, and the unique copper-colored map depicted on its national flag.":
      "Chypre, État insulaire de la Méditerranée orientale, occupe la troisième plus grande île de cette mer ; la mythologie en fait le lieu de naissance de la déesse Aphrodite. L’île est divisée depuis 1974 : le nord est sous administration turque, tandis que la République de Chypre, reconnue internationalement, gouverne le sud. Chypre est célèbre pour son climat chaud, ses ruines antiques, ses remparts vénitiens et la carte couleur cuivre, unique au monde, qui figure sur son drapeau national.",
    // CZ
    "The Czech Republic, also called Czechia, is a landlocked Central European country celebrated for its medieval architecture, rich brewing tradition, and wealth of historic towns. Prague, the capital, served as an imperial seat of the Holy Roman Empire and remains one of the best-preserved Gothic and Baroque cities in Europe. Czechoslovakia peacefully dissolved into the Czech Republic and Slovakia in 1993, an event known as the Velvet Divorce.":
      "La République tchèque, aussi appelée Tchéquie, est un pays enclavé d’Europe centrale, réputé pour son architecture médiévale, sa riche tradition brassicole et ses nombreuses villes historiques. Prague, la capitale, a été une résidence impériale du Saint-Empire romain germanique et reste l’une des villes gothiques et baroques les mieux conservées d’Europe. En 1993, la Tchécoslovaquie s’est séparée pacifiquement en deux pays, la Tchéquie et la Slovaquie : c’est le « divorce de velours ».",
    // DK
    "Denmark is a Nordic nation comprising the Jutland Peninsula and numerous islands, consistently ranking among the world's happiest and most prosperous countries. The Danish flag, the Dannebrog, is the oldest national flag still in use by an independent nation, dating to at least 1370. Denmark is a constitutional monarchy with a long maritime trading tradition, and its territories include Greenland, the world's largest island.":
      "Le Danemark est un pays nordique formé de la péninsule du Jutland et de nombreuses îles ; il figure régulièrement parmi les pays les plus heureux et les plus prospères du monde. Le drapeau danois, le Dannebrog, est le plus ancien drapeau national encore utilisé par un État indépendant : il remonte au moins à 1370. Le Danemark est une monarchie constitutionnelle à la longue tradition de commerce maritime, et le Groenland, la plus grande île du monde, fait partie du royaume.",
    // EE
    "Estonia is one of the three Baltic states on the eastern shore of the Baltic Sea, having re-declared independence from the Soviet Union in 1991 as one of its first republics to do so. It rapidly transformed into one of the world's most digitally advanced societies, pioneering e-government, digital voting, and the concept of e-residency. Tallinn, the capital, has one of the best-preserved medieval old towns in all of Northern Europe.":
      "L’Estonie est l’un des trois pays baltes, sur la rive est de la mer Baltique ; en 1991, elle a été l’une des premières républiques soviétiques à proclamer de nouveau son indépendance. Elle est rapidement devenue l’une des sociétés les plus numériques du monde, pionnière de l’administration en ligne, du vote électronique et de l’e-résidence. Tallinn, la capitale, possède l’une des vieilles villes médiévales les mieux conservées de toute l’Europe du Nord.",
    // FI
    "Finland is a Nordic country bordering Sweden, Norway, and Russia, known for its vast forests, tens of thousands of lakes, and the spectacular aurora borealis. It was part of Sweden for more than five centuries before becoming a Russian Grand Duchy in 1809 and declaring independence in 1917. Finland consistently ranks at the very top of global happiness, education, and quality-of-life indices.":
      "La Finlande est un pays nordique voisin de la Suède, de la Norvège et de la Russie, connu pour ses immenses forêts, ses dizaines de milliers de lacs et ses spectaculaires aurores boréales. Elle a fait partie de la Suède pendant plus de cinq siècles, avant de devenir un grand-duché russe en 1809, puis de proclamer son indépendance en 1917. La Finlande se classe régulièrement tout en haut des palmarès mondiaux du bonheur, de l’éducation et de la qualité de vie.",
    // FR
    "France is one of the world's most visited countries, attracting around 100 million foreign tourists annually, and a founding member of the European Union and a permanent member of the UN Security Council. It has been a major cultural, philosophical, and political force in Western civilization for centuries. Paris, the capital, is globally associated with art, fashion, gastronomy, the Eiffel Tower, and some of the world's greatest museums.":
      "La France est l’un des pays les plus visités du monde, avec environ 100 millions de touristes étrangers par an ; elle est membre fondateur de l’Union européenne et membre permanent du Conseil de sécurité de l’ONU. Depuis des siècles, elle est une grande force culturelle, philosophique et politique de la civilisation occidentale. Paris, la capitale, est associée dans le monde entier à l’art, à la mode, à la gastronomie, à la tour Eiffel et à certains des plus grands musées du monde.",
    // DE
    "Germany is the most populous country in the European Union and the largest economy in Europe, known worldwide for its engineering, automotive industry, and precision manufacturing. Reunified in 1990 after four decades of division, Germany became a leading force in European politics and global trade. Berlin, the capital, is one of Europe's most culturally vibrant cities with a history that spans Prussian grandeur, division, and remarkable reunification.":
      "L’Allemagne est le pays le plus peuplé de l’Union européenne et la première économie d’Europe, réputée dans le monde entier pour son ingénierie, son industrie automobile et sa fabrication de précision. Réunifiée en 1990 après quatre décennies de division, l’Allemagne est devenue une force majeure de la politique européenne et du commerce mondial. Berlin, la capitale, est l’une des villes les plus vivantes d’Europe sur le plan culturel, avec une histoire qui va de la grandeur prussienne à la division, puis à une remarquable réunification.",
    // GR
    "Greece is widely regarded as the cradle of Western civilization, birthplace of democracy, Western philosophy, the Olympic Games, and significant foundations of modern literature and science. The country consists of a mountainous mainland peninsula and about 6,000 islands and islets, of which about 230 are inhabited. Athens, one of the world's oldest cities, has a recorded history of more than 3,400 years and is home to the ancient Acropolis.":
      "La Grèce est largement considérée comme le berceau de la civilisation occidentale : c’est là que sont nés la démocratie, la philosophie occidentale, les Jeux olympiques et une bonne part des fondements de la littérature et de la science modernes. Le pays se compose d’une péninsule continentale montagneuse et d’environ 6 000 îles et îlots, dont environ 230 sont habités. Athènes, l’une des plus anciennes villes du monde, a plus de 3 400 ans d’histoire attestée et abrite l’Acropole antique.",
    // HU
    "Hungary is a landlocked Central European country with a language unrelated to its Slavic and Germanic neighbors, belonging to the Finno-Ugric language family. Budapest, formed by the union of Buda and Pest in 1873, is often called the 'Paris of the East' for its grand boulevards, thermal baths, and ornate parliament building on the Danube. Hungary was a major power within the Austro-Hungarian Empire and joined the European Union in 2004.":
      "La Hongrie est un pays enclavé d’Europe centrale dont la langue, qui appartient à la famille finno-ougrienne, n’a aucun lien de parenté avec celles de ses voisins slaves et germaniques. Budapest, née en 1873 de l’union de Buda et de Pest, est souvent surnommée le « Paris de l’Est » pour ses grands boulevards, ses bains thermaux et son somptueux Parlement au bord du Danube. La Hongrie a été une grande puissance au sein de l’Empire austro-hongrois et a rejoint l’Union européenne en 2004.",
    // IS
    "Iceland is a Nordic island nation in the North Atlantic, the most sparsely populated country in Europe and one of the most geologically active places on Earth, home to active volcanoes, geysers, hot springs, and vast lava fields. Despite its position near the Arctic Circle, the Gulf Stream keeps its coastal areas relatively mild. Iceland's parliament, the Althing, founded in 930 AD, is often called the world's oldest parliament.":
      "L’Islande est un État insulaire nordique de l’Atlantique Nord, le pays le moins densément peuplé d’Europe et l’un des endroits les plus actifs de la planète sur le plan géologique, avec des volcans actifs, des geysers, des sources chaudes et de vastes champs de lave. Malgré sa position proche du cercle polaire arctique, ses côtes gardent un climat relativement doux grâce au Gulf Stream. Le Parlement islandais, l’Althing, fondé en 930, est souvent présenté comme le plus ancien parlement du monde.",
    // IE
    "Ireland is an island nation in northwestern Europe known for its lush green landscapes, rich literary heritage from writers like Oscar Wilde and James Joyce, and vibrant Celtic culture. The island is divided between the Republic of Ireland and Northern Ireland, which is part of the United Kingdom. Ireland joined the European Economic Community in 1973 and has since become one of Europe's most prosperous economies, home to the European headquarters of many global technology companies.":
      "L’Irlande est un État insulaire du nord-ouest de l’Europe, connu pour ses paysages verdoyants, son riche patrimoine littéraire, avec des écrivains comme Oscar Wilde et James Joyce, et sa culture celtique bien vivante. L’île est partagée entre la République d’Irlande et l’Irlande du Nord, qui fait partie du Royaume-Uni. L’Irlande a rejoint la Communauté économique européenne en 1973 et compte depuis parmi les économies les plus prospères d’Europe ; de nombreuses entreprises technologiques mondiales y ont leur siège européen.",
    // IT
    "Italy is a southern European country occupying the boot-shaped peninsula that reaches into the Mediterranean, together with the islands of Sicily and Sardinia. The heart of the ancient Roman Empire and the birthplace of the Renaissance, Italy has shaped Western art, architecture, music, and cuisine more than almost any other nation. It holds more UNESCO World Heritage Sites than any country on Earth, and Rome, the capital, completely surrounds the independent Vatican City. Italy unified into a single kingdom only in 1861.":
      "L’Italie, en Europe du Sud, occupe la péninsule en forme de botte qui s’avance dans la Méditerranée, ainsi que les îles de Sicile et de Sardaigne. Cœur de l’Empire romain antique et berceau de la Renaissance, l’Italie a façonné l’art, l’architecture, la musique et la cuisine occidentales plus que presque tout autre pays. Elle compte plus de sites inscrits au patrimoine mondial de l’UNESCO que n’importe quel autre pays, et Rome, la capitale, entoure entièrement la Cité du Vatican, un État indépendant. L’Italie n’a été unifiée en un seul royaume qu’en 1861.",
    // XK
    "Kosovo is one of the world's newest countries, having declared independence from Serbia in 2008 following a period of international administration after the 1998-99 conflict. It is recognized by over 100 UN member states and is a predominantly Albanian-populated territory with significant Serbian Orthodox cultural heritage, including medieval monasteries that are UNESCO World Heritage Sites. Pristina is its rapidly developing capital and largest city.":
      "Le Kosovo est l’un des plus jeunes pays du monde : il a proclamé son indépendance vis-à-vis de la Serbie en 2008, après une période d’administration internationale qui a suivi le conflit de 1998-1999. Reconnu par plus de 100 États membres de l’ONU, ce territoire majoritairement peuplé d’Albanais possède aussi un important patrimoine culturel serbe orthodoxe, dont des monastères médiévaux inscrits au patrimoine mondial de l’UNESCO. Pristina, sa capitale et sa plus grande ville, est en plein essor.",
    // LV
    "Latvia is one of the three Baltic states, situated between Estonia and Lithuania on the eastern shore of the Baltic Sea. It regained independence from the Soviet Union in 1991 and joined both NATO and the European Union in 2004. Riga, the capital, is the largest city in the Baltic states and is renowned for its outstanding collection of Art Nouveau architecture — the highest concentration of such buildings in the world.":
      "La Lettonie, l’un des trois pays baltes, se trouve entre l’Estonie et la Lituanie, sur la rive est de la mer Baltique. Elle a retrouvé son indépendance vis-à-vis de l’Union soviétique en 1991 et a rejoint l’OTAN et l’Union européenne en 2004. Riga, la capitale, est la plus grande ville des pays baltes ; elle est réputée pour son exceptionnel ensemble d’architecture Art nouveau, la plus forte concentration de bâtiments de ce style au monde.",
    // LI
    "Liechtenstein is a tiny doubly landlocked microstate in Central Europe nestled between Switzerland and Austria, and is one of only two countries in the world entirely surrounded by landlocked countries. Despite covering just 160 square kilometers, it has one of the world's highest per-capita incomes and is a significant international financial center. Liechtenstein is a constitutional monarchy ruled by the Prince of Liechtenstein and has no airport.":
      "Le Liechtenstein est un micro-État doublement enclavé d’Europe centrale, niché entre la Suisse et l’Autriche : c’est l’un des deux seuls pays au monde entièrement entourés de pays sans accès à la mer. Avec seulement 160 km², il affiche l’un des revenus par habitant les plus élevés du monde et constitue une place financière internationale importante. Le Liechtenstein est une monarchie constitutionnelle dirigée par le prince de Liechtenstein, et il n’a pas d’aéroport.",
    // LT
    "Lithuania is the southernmost and largest of the three Baltic states and was historically the center of the Grand Duchy of Lithuania, one of the largest states in medieval Europe. It was the first Soviet republic to declare independence in 1990 and joined both NATO and the EU in 2004. Vilnius, the capital, is known for its remarkably well-preserved Baroque old town, a UNESCO World Heritage Site.":
      "La Lituanie est le plus méridional et le plus grand des trois pays baltes ; elle fut le centre du grand-duché de Lituanie, l’un des plus vastes États de l’Europe médiévale. En 1990, elle a été la première république soviétique à proclamer son indépendance, et elle a rejoint l’OTAN et l’UE en 2004. Vilnius, la capitale, est connue pour sa vieille ville baroque remarquablement bien conservée, inscrite au patrimoine mondial de l’UNESCO.",
    // LU
    "Luxembourg is a small landlocked grand duchy in Western Europe, bordered by Belgium, France, and Germany, and is one of the wealthiest countries in the world per capita. It hosts key European Union institutions and is a major center for European banking and finance. Despite its tiny size, Luxembourg has three official languages — Luxembourgish, French, and German — reflecting its position at the crossroads of European cultures.":
      "Le Luxembourg est un petit grand-duché enclavé d’Europe de l’Ouest, bordé par la Belgique, la France et l’Allemagne, et l’un des pays les plus riches du monde par habitant. Il accueille des institutions clés de l’Union européenne et constitue une grande place bancaire et financière européenne. Malgré sa petite taille, le Luxembourg a trois langues officielles – le luxembourgeois, le français et l’allemand –, signe de sa position au carrefour des cultures européennes.",
    // MT
    "Malta is a small Mediterranean archipelago south of Sicily and one of the world's smallest and most densely populated countries. Its strategic location has made it a crossroads of civilizations for millennia, ruled by the Phoenicians, Romans, Arabs, Normans, Knights of St John, French, and British. The island has an extraordinary concentration of prehistoric temples, Baroque architecture, and ancient fortifications, and joined the EU in 2004.":
      "Malte est un petit archipel méditerranéen situé au sud de la Sicile et l’un des pays les plus petits et les plus densément peuplés du monde. Sa position stratégique en fait depuis des millénaires un carrefour des civilisations : Phéniciens, Romains, Arabes, Normands, chevaliers de Saint-Jean, Français et Britanniques s’y sont succédé. L’archipel concentre de façon extraordinaire temples préhistoriques, architecture baroque et fortifications anciennes, et le pays a rejoint l’UE en 2004.",
    // MD
    "Moldova is a small landlocked country in Eastern Europe bordered by Romania and Ukraine, one of Europe's least visited yet historically fascinating nations. Gaining independence from the Soviet Union in 1991, it navigates the challenge of the breakaway region of Transnistria, which has functioned as a de facto separate state since 1990. Moldova has a long winemaking tradition stretching back thousands of years and is known for producing excellent wines.":
      "La Moldavie est un petit pays enclavé d’Europe de l’Est, bordé par la Roumanie et l’Ukraine, l’un des pays les moins visités d’Europe, mais à l’histoire passionnante. Indépendante de l’Union soviétique depuis 1991, elle doit composer avec la région sécessionniste de Transnistrie, qui fonctionne de fait comme un État séparé depuis 1990. La Moldavie a une tradition viticole vieille de plusieurs millénaires et est réputée pour ses excellents vins.",
    // MC
    "Monaco is a tiny city-state on the French Riviera, the world's second-smallest country by area after Vatican City, and the most densely populated sovereign state in the world. Synonymous with luxury, it is home to the famous Monte Carlo Casino, the Formula One Monaco Grand Prix, and a high concentration of the world's wealthiest individuals. The Grimaldi family has ruled Monaco since 1297, making it one of the world's oldest ruling dynasties.":
      "Monaco est une minuscule cité-État de la Côte d’Azur, le deuxième plus petit pays du monde par sa superficie après la Cité du Vatican, et l’État souverain le plus densément peuplé du monde. Synonyme de luxe, la principauté abrite le célèbre casino de Monte-Carlo, le Grand Prix de Monaco de Formule 1 et une forte concentration des plus grandes fortunes du monde. La famille Grimaldi règne sur Monaco depuis 1297, ce qui en fait l’une des plus anciennes dynasties régnantes du monde.",
    // ME
    "Montenegro is a small Balkan nation on the Adriatic Sea that declared independence from the State Union of Serbia and Montenegro in 2006. Its name means 'Black Mountain' in Venetian, after the dark forests of Mount Lovćen. The country is known for its dramatic mountain landscape, medieval walled towns, and the stunning Bay of Kotor, sometimes described as Europe's southernmost fjord.":
      "Le Monténégro est un petit pays des Balkans, au bord de la mer Adriatique, qui a proclamé son indépendance vis-à-vis de la communauté d’États de Serbie-et-Monténégro en 2006. Son nom signifie « montagne noire » en vénitien, en référence aux sombres forêts du mont Lovćen. Le pays est connu pour ses montagnes spectaculaires, ses villes médiévales fortifiées et la superbe baie de Kotor, parfois décrite comme le fjord le plus méridional d’Europe.",
    // NL
    "The Netherlands is a densely populated country in Western Europe famous for its flat landscape, extensive canal systems, windmills, tulip fields, and masters of Dutch Golden Age painting such as Rembrandt and Vermeer. A historically significant maritime and trading nation, the Netherlands built a major colonial empire during its 17th-century Golden Age. Amsterdam is the constitutional capital while The Hague is the seat of government and home to the International Court of Justice.":
      "Les Pays-Bas sont un pays densément peuplé d’Europe de l’Ouest, célèbre pour ses paysages plats, ses vastes réseaux de canaux, ses moulins à vent, ses champs de tulipes et les maîtres de la peinture du Siècle d’or néerlandais, comme Rembrandt et Vermeer. Grande nation maritime et commerçante, les Pays-Bas ont bâti un vaste empire colonial pendant leur Siècle d’or, au XVIIe siècle. Amsterdam est la capitale constitutionnelle, tandis que La Haye est le siège du gouvernement et de la Cour internationale de justice.",
    // MK
    "North Macedonia is a small landlocked country in the southern Balkans that was part of Yugoslavia until 1991. A prolonged dispute with Greece over the use of the name 'Macedonia' was resolved in 2019 when it officially became the Republic of North Macedonia. Skopje, the capital, was largely destroyed by a devastating earthquake in 1963 and was rebuilt over subsequent decades, and is home to one of the largest and oldest bazaars in the Balkans.":
      "La Macédoine du Nord est un petit pays enclavé du sud des Balkans qui a fait partie de la Yougoslavie jusqu’en 1991. Un long différend avec la Grèce sur l’usage du nom « Macédoine » a été réglé en 2019, quand le pays est officiellement devenu la République de Macédoine du Nord. Skopje, la capitale, en grande partie détruite par un terrible séisme en 1963, a été reconstruite au cours des décennies suivantes ; elle abrite l’un des plus grands et des plus anciens bazars des Balkans.",
    // NO
    "Norway is a Nordic country occupying the western part of the Scandinavian Peninsula, famous for its dramatic fjords, the aurora borealis, the midnight sun, and a remarkably high standard of living. The country manages one of the world's largest sovereign wealth funds, generated from its offshore oil and gas revenues. Norway has a strong tradition of international peacekeeping and humanitarian aid and consistently ranks among the best countries in the world for human development.":
      "La Norvège est un pays nordique qui occupe l’ouest de la péninsule scandinave ; elle est célèbre pour ses fjords spectaculaires, ses aurores boréales, son soleil de minuit et son niveau de vie remarquablement élevé. Le pays gère l’un des plus grands fonds souverains du monde, alimenté par les revenus du pétrole et du gaz extraits en mer. La Norvège a une solide tradition de maintien de la paix et d’aide humanitaire, et figure régulièrement parmi les meilleurs pays du monde en matière de développement humain.",
    // PL
    "Poland is one of the largest countries in Central Europe, with a turbulent history shaped by centuries of partition and occupation by neighboring empires. Warsaw, the capital, was almost entirely destroyed during World War II and was painstakingly rebuilt by its citizens, with the historic center now a UNESCO World Heritage Site. Poland joined NATO in 1999 and the European Union in 2004 and has become one of Europe's fastest-growing economies.":
      "La Pologne est l’un des plus grands pays d’Europe centrale, à l’histoire tourmentée, marquée par des siècles de partages et d’occupations par les empires voisins. Varsovie, la capitale, presque entièrement détruite pendant la Seconde Guerre mondiale, a été patiemment reconstruite par ses habitants ; son centre historique est aujourd’hui inscrit au patrimoine mondial de l’UNESCO. La Pologne a rejoint l’OTAN en 1999 et l’Union européenne en 2004, et compte parmi les économies à la croissance la plus rapide d’Europe.",
    // PT
    "Portugal occupies the southwestern tip of continental Europe and was once the center of one of history's most far-reaching maritime empires. Portuguese navigators in the 15th and 16th centuries opened sea routes to Africa, Asia, and the Americas, fundamentally reshaping global trade. Today Portugal is known for its fado music, azulejo tilework, pastel de nata custard tarts, port wine, and is one of the oldest nation-states in Europe.":
      "Le Portugal occupe la pointe sud-ouest de l’Europe continentale et fut le centre de l’un des empires maritimes les plus étendus de l’histoire. Aux XVe et XVIe siècles, les navigateurs portugais ont ouvert des routes maritimes vers l’Afrique, l’Asie et les Amériques, transformant en profondeur le commerce mondial. Aujourd’hui, le Portugal est connu pour le fado, les azulejos, les pastéis de nata, le vin de Porto, et il est l’un des plus anciens États-nations d’Europe.",
    // RO
    "Romania is a country at the intersection of Central, Eastern, and Southeastern Europe, home to the legendary Transylvania region, the Carpathian Mountains, and the biodiverse Danube Delta. The country emerged dramatically from communist rule in December 1989, when Nicolae Ceaușescu's government was overthrown in the only violent revolution of the Eastern Bloc's 1989 wave. Romania joined the EU in 2007 and is known for its medieval citadels, painted monasteries of Bucovina, and unique folk traditions.":
      "La Roumanie se trouve au croisement de l’Europe centrale, de l’Europe de l’Est et de l’Europe du Sud-Est ; elle abrite la légendaire Transylvanie, les Carpates et le delta du Danube, d’une grande biodiversité. Le pays est sorti brutalement du communisme en décembre 1989, quand le régime de Nicolae Ceaușescu a été renversé lors de la seule révolution violente de la vague de 1989 dans le bloc de l’Est. La Roumanie a rejoint l’UE en 2007 et est connue pour ses citadelles médiévales, les monastères peints de Bucovine et ses traditions populaires uniques.",
    // RU
    "Russia is the world's largest country by land area, spanning eleven time zones and stretching from Eastern Europe across northern Asia to the Pacific Ocean. Moscow, the capital, is one of Europe's largest cities and a major global political, economic, and cultural center. Russia has an extraordinarily rich literary and artistic heritage, with writers like Tolstoy and Dostoevsky, composers like Tchaikovsky and Stravinsky, and a deep tradition of classical ballet.":
      "La Russie est le plus grand pays du monde par sa superficie : elle s’étend sur onze fuseaux horaires, de l’Europe de l’Est jusqu’à l’océan Pacifique, en traversant le nord de l’Asie. Moscou, la capitale, est l’une des plus grandes villes d’Europe et un grand centre politique, économique et culturel mondial. La Russie possède un patrimoine littéraire et artistique d’une richesse extraordinaire, avec des écrivains comme Tolstoï et Dostoïevski, des compositeurs comme Tchaïkovski et Stravinsky, et une profonde tradition de ballet classique.",
    // SM
    "San Marino is a landlocked microstate entirely surrounded by Italy, and according to tradition was founded in 301 AD, making it the world's oldest republic still in existence. Its territory consists of the slopes of Mount Titano, topped by three medieval fortified towers that have overlooked the surrounding Italian plain for centuries. Despite being completely surrounded by Italian territory, San Marino maintains its own government, passport, and distinct national identity.":
      "Saint-Marin est un micro-État enclavé, entièrement entouré par l’Italie ; selon la tradition, il a été fondé en 301, ce qui en fait la plus ancienne république du monde encore existante. Son territoire couvre les pentes du mont Titano, couronné de trois tours médiévales fortifiées qui dominent depuis des siècles la plaine italienne alentour. Bien qu’entièrement entouré par le territoire italien, Saint-Marin a son propre gouvernement, son propre passeport et une identité nationale bien à lui.",
    // RS
    "Serbia is a landlocked Balkan country that was historically the dominant republic within the former Yugoslavia. Belgrade, the capital, sits at the confluence of the Sava and Danube rivers and has been an important regional hub for thousands of years — it has been destroyed and rebuilt more than 40 times in its history. Serbia is known for its vibrant music scene, including the Exit Festival, and a rich Eastern Orthodox Christian heritage with important medieval monasteries.":
      "La Serbie est un pays enclavé des Balkans qui fut historiquement la république dominante de l’ex-Yougoslavie. Belgrade, la capitale, se trouve au confluent de la Save et du Danube et est un carrefour régional important depuis des milliers d’années : elle a été détruite et reconstruite plus de 40 fois au cours de son histoire. La Serbie est connue pour sa scène musicale très vivante, avec notamment le festival Exit, et pour son riche héritage chrétien orthodoxe, dont d’importants monastères médiévaux.",
    // SK
    "Slovakia is a landlocked Central European country sharing borders with Austria, Czech Republic, Hungary, Poland, and Ukraine. It was joined with the Czech Republic in Czechoslovakia until the two nations amicably separated in 1993 in the Velvet Divorce. Bratislava, the capital, is the only national capital that borders two other countries, Austria and Hungary, and lies less than 60 kilometers from Vienna.":
      "La Slovaquie est un pays enclavé d’Europe centrale, frontalier de l’Autriche, de la Tchéquie, de la Hongrie, de la Pologne et de l’Ukraine. Elle a formé avec la Tchéquie la Tchécoslovaquie jusqu’à ce que les deux nations se séparent à l’amiable en 1993, lors du « divorce de velours ». Bratislava, la capitale, est la seule capitale nationale frontalière de deux autres pays, l’Autriche et la Hongrie, et se trouve à moins de 60 kilomètres de Vienne.",
    // SI
    "Slovenia is one of the smallest and most prosperous countries in Central Europe, known for its alpine terrain, pristine lakes, medieval old towns, and remarkable biodiversity packed into a small area. It was the first former Yugoslav republic to join the European Union in 2004. Lake Bled, with its island church and clifftop castle reflected in turquoise glacial waters, is one of Europe's most photographed and widely recognized landscapes.":
      "La Slovénie est l’un des pays les plus petits et les plus prospères d’Europe centrale, connu pour ses montagnes alpines, ses lacs préservés, ses vieilles villes médiévales et une biodiversité remarquable sur un petit territoire. En 2004, elle a été la première ancienne république yougoslave à rejoindre l’Union européenne. Le lac de Bled, avec son église sur une île et son château perché sur une falaise, qui se reflètent dans des eaux glaciaires turquoise, est l’un des paysages les plus photographiés et les plus célèbres d’Europe.",
    // ES
    "Spain is the second-largest country in the European Union by area, situated on the Iberian Peninsula with additional territory in the Canary Islands, Balearic Islands, and two cities on the North African coast. It has a rich cultural heritage blending Roman, Moorish, and Christian traditions, visible in its architecture, art, cuisine, and festivals. Spain has more UNESCO World Heritage Sites than almost any other country and is one of the world's most visited nations.":
      "L’Espagne est le deuxième pays de l’Union européenne par sa superficie ; située sur la péninsule Ibérique, elle compte aussi les îles Canaries, les îles Baléares et deux villes sur la côte nord-africaine. Son riche patrimoine culturel mêle traditions romaines, mauresques et chrétiennes, visibles dans son architecture, son art, sa cuisine et ses fêtes. L’Espagne compte plus de sites inscrits au patrimoine mondial de l’UNESCO que presque tout autre pays et figure parmi les pays les plus visités du monde.",
    // SE
    "Sweden is the largest country in Northern Europe and is known for its progressive social model, high standard of living, and a long tradition of neutrality, which it set aside to join NATO in 2024. It is home to the Nobel Prizes, awarded each year in Stockholm (the Peace Prize in Oslo), and has produced globally influential exports including IKEA, Spotify, Volvo, ABBA, and a remarkable tradition of children's literature. Sweden joined the European Union in 1995 and has one of the world's highest rates of gender equality.":
      "La Suède est le plus grand pays d’Europe du Nord ; elle est connue pour son modèle social progressiste, son niveau de vie élevé et sa longue tradition de neutralité, à laquelle elle a renoncé pour rejoindre l’OTAN en 2024. C’est le pays des prix Nobel, remis chaque année à Stockholm (le prix Nobel de la paix à Oslo), et elle a donné au monde des noms très influents comme IKEA, Spotify, Volvo et ABBA, ainsi qu’une remarquable tradition de littérature jeunesse. La Suède a rejoint l’Union européenne en 1995 et compte parmi les pays les plus avancés au monde en matière d’égalité femmes-hommes.",
    // CH
    "Switzerland is a landlocked country in Central Europe famous for its stunning alpine scenery, precision watchmaking, chocolate, cheese, and centuries of political neutrality. The Swiss Confederation, traditionally dated to 1291, is one of the world's oldest federations and has maintained armed neutrality in European conflicts since 1815. Switzerland is home to the International Red Cross (founded there in 1863), numerous United Nations agencies, and has four official national languages: German, French, Italian, and Romansh.":
      "La Suisse est un pays enclavé d’Europe centrale, célèbre pour ses superbes paysages alpins, son horlogerie de précision, son chocolat, ses fromages et des siècles de neutralité politique. La Confédération suisse, dont on fait traditionnellement remonter la naissance à 1291, est l’une des plus anciennes fédérations du monde et observe une neutralité armée dans les conflits européens depuis 1815. La Suisse accueille la Croix-Rouge internationale (fondée à Genève en 1863) et de nombreuses agences des Nations unies ; elle a quatre langues nationales officielles : l’allemand, le français, l’italien et le romanche.",
    // UA
    "Ukraine is the largest country situated entirely within Europe, a vast nation with a rich agricultural tradition — it was once called the 'breadbasket of Europe' — and significant mineral and industrial resources. Kyiv, one of Eastern Europe's oldest and most historic cities, was the capital of the medieval Kyivan Rus state, a major cultural and political center of early medieval Europe. Ukraine declared independence from the Soviet Union in 1991 and has resisted a full-scale Russian invasion since 2022.":
      "L’Ukraine est le plus grand pays situé entièrement en Europe, un vaste pays à la riche tradition agricole – on l’a surnommée le « grenier à blé de l’Europe » – et aux importantes ressources minières et industrielles. Kiev, l’une des villes les plus anciennes et les plus chargées d’histoire d’Europe de l’Est, était la capitale de la Rus de Kiev, un État qui fut un grand centre culturel et politique de l’Europe du haut Moyen Âge. L’Ukraine a proclamé son indépendance vis-à-vis de l’Union soviétique en 1991 et résiste depuis 2022 à une invasion russe à grande échelle.",
    // GB
    "The United Kingdom consists of four constituent nations — England, Scotland, Wales, and Northern Ireland — and was historically the center of the world's largest empire, covering approximately a quarter of Earth's land surface at its peak. London, the capital, is one of the world's leading financial, cultural, and political cities, home to institutions from the British Museum to the Houses of Parliament. The UK is a founding member of NATO and a permanent member of the UN Security Council.":
      "Le Royaume-Uni est formé de quatre nations constitutives – l’Angleterre, l’Écosse, le pays de Galles et l’Irlande du Nord – et fut le centre du plus vaste empire de l’histoire, qui couvrait à son apogée environ un quart des terres émergées. Londres, la capitale, est l’une des grandes villes financières, culturelles et politiques du monde, où se trouvent des institutions allant du British Museum au palais de Westminster, siège du Parlement. Le Royaume-Uni est membre fondateur de l’OTAN et membre permanent du Conseil de sécurité de l’ONU.",
    // VA
    "Vatican City is the world's smallest internationally recognized country, an independent city-state entirely within Rome covering just 44 hectares. It serves as the headquarters of the Roman Catholic Church and the residence of the Pope, giving this tiny territory immense religious significance for over 1.3 billion Catholics worldwide. Vatican City is home to St Peter's Basilica, the Sistine Chapel with Michelangelo's famous ceiling fresco, and some of the world's most important art and historical collections.":
      "La Cité du Vatican est le plus petit pays du monde reconnu internationalement : une cité-État indépendante, entièrement enclavée dans Rome, qui ne couvre que 44 hectares. C’est le siège de l’Église catholique romaine et la résidence du pape, ce qui donne à ce minuscule territoire une immense importance religieuse pour plus de 1,3 milliard de catholiques dans le monde. Le Vatican abrite la basilique Saint-Pierre, la chapelle Sixtine et son célèbre plafond peint à fresque par Michel-Ange, ainsi que certaines des plus importantes collections d’art et d’histoire du monde.",
    // DZ
    "Algeria is the largest country in Africa and in the Arab world by area, located in North Africa with a Mediterranean coastline in the north and the Sahara Desert covering more than four-fifths of its territory. The country gained independence from France in 1962 after a long and costly eight-year independence war. Algeria has significant oil and natural gas reserves, and its capital Algiers — known as 'Alger la Blanche' (Algiers the White) — is one of North Africa's most striking cities.":
      "L’Algérie est le plus grand pays d’Afrique et du monde arabe par sa superficie ; située en Afrique du Nord, elle a une façade méditerranéenne au nord, et le Sahara couvre plus des quatre cinquièmes de son territoire. Le pays a obtenu son indépendance de la France en 1962, au terme d’une longue et coûteuse guerre de huit ans. L’Algérie possède d’importantes réserves de pétrole et de gaz naturel, et sa capitale, Alger – surnommée « Alger la Blanche » –, est l’une des villes les plus saisissantes d’Afrique du Nord.",
    // AO
    "Angola is a large country on the southwestern coast of Africa, rich in oil, diamonds, and other natural resources. It was under Portuguese rule for about four centuries before gaining independence in 1975, which was immediately followed by a devastating civil war that lasted until 2002. Luanda, the capital, grew rapidly into one of Africa's most expensive cities due to the oil boom, though the country's wealth remains very unevenly distributed.":
      "L’Angola est un grand pays de la côte sud-ouest de l’Afrique, riche en pétrole, en diamants et en autres ressources naturelles. Il a été sous domination portugaise pendant environ quatre siècles avant d’obtenir son indépendance en 1975, aussitôt suivie d’une guerre civile dévastatrice qui a duré jusqu’en 2002. Luanda, la capitale, est rapidement devenue l’une des villes les plus chères d’Afrique grâce au boom pétrolier, même si la richesse du pays reste très inégalement répartie.",
    // BJ
    "Benin is a small West African nation historically home to the powerful Kingdom of Dahomey, known for its sophisticated military, its all-female royal regiment called the Agojie, and its significant role in the Atlantic slave trade. The country is considered the birthplace of Vodun (Voodoo) religion, which spread to Haiti and other parts of the Americas through the slave trade. Benin was renamed from the Republic of Dahomey in 1975.":
      "Le Bénin est un petit pays d’Afrique de l’Ouest qui fut le cœur du puissant royaume du Dahomey, connu pour son armée très organisée, son régiment royal entièrement féminin, les Agojie (les « Amazones du Dahomey »), et son rôle important dans la traite atlantique des esclaves. Le pays est considéré comme le berceau de la religion vaudou (vodun), qui s’est répandue en Haïti et dans d’autres régions des Amériques par la traite. La République du Dahomey a pris le nom de Bénin en 1975.",
    // BW
    "Botswana is a landlocked country in Southern Africa that has undergone one of history's most remarkable development transformations, going from one of Africa's poorest nations at independence in 1966 to a middle-income country driven by diamond mining and stable governance. It is home to the Okavango Delta, one of the world's largest inland deltas, which floods seasonally to create an extraordinary wildlife-rich oasis in the Kalahari Desert. Botswana has maintained democratic governance since independence.":
      "Le Botswana est un pays enclavé d’Afrique australe qui a connu l’une des transformations les plus remarquables de l’histoire : l’un des pays les plus pauvres d’Afrique à son indépendance en 1966, il est devenu un pays à revenu intermédiaire grâce à l’extraction de diamants et à la stabilité de ses institutions. Il abrite le delta de l’Okavango, l’un des plus grands deltas intérieurs du monde, dont les crues saisonnières créent une extraordinaire oasis pleine de vie sauvage dans le désert du Kalahari. Le Botswana est gouverné démocratiquement depuis son indépendance.",
    // BF
    "Burkina Faso is a landlocked West African country with a rich tradition of art, music, and film despite being one of the world's least economically developed nations. It was formerly known as Upper Volta before being renamed in 1984 to mean 'Land of Incorruptible People' in two local languages. The country hosts FESPACO, one of Africa's most prestigious film and television festivals, held every two years in the capital Ouagadougou.":
      "Le Burkina Faso est un pays enclavé d’Afrique de l’Ouest à la riche tradition artistique, musicale et cinématographique, bien qu’il soit l’un des pays les moins développés économiquement du monde. Il s’appelait autrefois la Haute-Volta, avant d’être rebaptisé en 1984 d’un nom qui signifie « pays des hommes intègres » dans deux langues locales. Le pays accueille le FESPACO, l’un des plus prestigieux festivals de cinéma et de télévision d’Afrique, organisé tous les deux ans dans la capitale, Ouagadougou.",
    // BI
    "Burundi is one of Africa's smallest and most densely populated countries, a landlocked nation in the Great Rift Valley of Central Africa. It shares significant ethnic, linguistic, and cultural ties with Rwanda to the north. Despite having fertile agricultural land and a beautiful landscape of hills and lakes overlooking Lake Tanganyika, Burundi is consistently ranked among the world's least developed nations.":
      "Le Burundi est l’un des pays les plus petits et les plus densément peuplés d’Afrique, un pays enclavé situé dans la vallée du Grand Rift, en Afrique centrale. Il partage d’importants liens ethniques, linguistiques et culturels avec le Rwanda, son voisin du nord. Malgré des terres agricoles fertiles et de beaux paysages de collines et de lacs qui dominent le lac Tanganyika, le Burundi figure régulièrement parmi les pays les moins développés du monde.",
    // CM
    "Cameroon is located at the junction of West and Central Africa and is often called 'Africa in miniature' for its extraordinary geographical and cultural diversity, encompassing Atlantic beaches, volcanic mountains, savanna grasslands, tropical rainforests, and the Saharan fringes. The country has over 250 ethnic groups and was formerly divided between British and French colonial administration. Yaoundé is the political capital while Douala is the main port city and economic hub.":
      "Le Cameroun se trouve à la jonction de l’Afrique de l’Ouest et de l’Afrique centrale ; on le surnomme souvent « l’Afrique en miniature » pour son extraordinaire diversité géographique et culturelle : plages atlantiques, montagnes volcaniques, savanes, forêts tropicales humides et confins du Sahara. Le pays compte plus de 250 groupes ethniques et a autrefois été partagé entre administrations coloniales britannique et française. Yaoundé est la capitale politique, tandis que Douala est le grand port et le poumon économique du pays.",
    // CV
    "Cape Verde is an archipelago of ten volcanic islands in the central Atlantic Ocean, located about 570 kilometers off the coast of West Africa. The islands had no indigenous population and were uninhabited until Portuguese colonization in the 15th century. Cape Verde is known internationally for its distinctive morna music, associated with the legendary singer Cesária Évora, and has developed a stable democratic government and relatively strong economy for a small island nation.":
      "Le Cap-Vert est un archipel de dix îles volcaniques au milieu de l’océan Atlantique, à environ 570 kilomètres des côtes de l’Afrique de l’Ouest. Les îles n’avaient pas de population autochtone et sont restées inhabitées jusqu’à la colonisation portugaise, au XVe siècle. Le Cap-Vert est connu dans le monde entier pour la morna, une musique très particulière associée à la légendaire chanteuse Cesária Évora, et s’est doté d’un gouvernement démocratique stable et d’une économie relativement solide pour un petit État insulaire.",
    // CF
    "The Central African Republic is a landlocked country in Central Africa, one of the world's least developed and most sparsely populated nations despite having significant timber, diamond, gold, and uranium resources. Bangui, the capital, sits on the Ubangi River which forms the border with the Democratic Republic of the Congo. The country has experienced persistent political instability and armed conflict since independence from France in 1960.":
      "La République centrafricaine, ou Centrafrique, est un pays enclavé d’Afrique centrale, l’un des moins développés et des moins densément peuplés du monde, malgré d’importantes ressources en bois, en diamants, en or et en uranium. Bangui, la capitale, est située sur l’Oubangui, la rivière qui marque la frontière avec la République démocratique du Congo. Depuis son indépendance vis-à-vis de la France en 1960, le pays connaît une instabilité politique et des conflits armés persistants.",
    // TD
    "Chad is the fifth-largest country in Africa, a vast landlocked nation spanning from the Sahara Desert in the north — where the Tibesti Mountains contain dramatic desert landscapes — to tropical savannas and wetlands in the south. Lake Chad, which gives the country its name, was once one of Africa's largest lakes but has shrunk dramatically since the 1960s due to drought and agricultural water use. Chad is among the world's most remote and least developed countries.":
      "Le Tchad est le cinquième plus grand pays d’Afrique, un vaste pays enclavé qui s’étend du Sahara, au nord – où le massif du Tibesti offre des paysages désertiques spectaculaires –, jusqu’aux savanes tropicales et aux zones humides du sud. Le lac Tchad, qui a donné son nom au pays, était autrefois l’un des plus grands lacs d’Afrique, mais il a considérablement rétréci depuis les années 1960, à cause de la sécheresse et des prélèvements d’eau pour l’agriculture. Le Tchad compte parmi les pays les plus isolés et les moins développés du monde.",
    // KM
    "Comoros is a small archipelago nation in the Indian Ocean between northern Madagascar and the coast of Mozambique, consisting of three main volcanic islands. It is one of the world's smallest and least developed nations and has experienced remarkable political instability since gaining independence from France in 1975. The Comoros islands are a major global producer of ylang-ylang, an essential oil widely used in the fragrance and cosmetics industry.":
      "Les Comores sont un petit archipel de l’océan Indien, entre le nord de Madagascar et la côte du Mozambique, formé de trois grandes îles volcaniques. C’est l’un des pays les plus petits et les moins développés du monde, qui a connu une instabilité politique remarquable depuis son indépendance vis-à-vis de la France en 1975. Les Comores sont l’un des grands producteurs mondiaux d’ylang-ylang, une huile essentielle très utilisée en parfumerie et en cosmétique.",
    // CG
    "The Republic of the Congo, sometimes called Congo-Brazzaville, is a Central African country along the Congo River, distinct from the much larger Democratic Republic of the Congo across the water. It gained independence from France in 1960 and has significant offshore oil reserves. Its capital Brazzaville sits directly across the Congo River from Kinshasa, making them the world's closest pair of capital cities apart from Rome and Vatican City, visible to each other across the water.":
      "La République du Congo, parfois appelée Congo-Brazzaville, est un pays d’Afrique centrale situé le long du fleuve Congo, à ne pas confondre avec la République démocratique du Congo, bien plus vaste, sur l’autre rive. Elle a obtenu son indépendance de la France en 1960 et possède d’importantes réserves de pétrole en mer. Sa capitale, Brazzaville, fait face à Kinshasa, de l’autre côté du fleuve Congo : en dehors de Rome et de la Cité du Vatican, ce sont les deux capitales les plus proches du monde, et elles se voient d’une rive à l’autre.",
    // CD
    "The Democratic Republic of the Congo is the second-largest country in Africa and home to the Congo Rainforest, the world's second-largest tropical rainforest, sometimes called the 'lungs of Africa.' The country has extraordinary mineral wealth, including the majority of the world's cobalt reserves along with significant coltan, diamonds, and gold, though this has been a persistent source of conflict. Kinshasa is one of the most populous cities in Africa.":
      "La République démocratique du Congo est le deuxième plus grand pays d’Afrique ; elle abrite la forêt du bassin du Congo, la deuxième plus grande forêt tropicale du monde, parfois surnommée le « poumon de l’Afrique ». Le pays possède des richesses minières extraordinaires, dont la majorité des réserves mondiales de cobalt, ainsi que beaucoup de coltan, de diamants et d’or, mais elles sont depuis longtemps une source de conflits. Kinshasa est l’une des villes les plus peuplées d’Afrique.",
    // CI
    "Côte d'Ivoire (Ivory Coast) is the world's largest producer of cocoa beans, supplying around 40 per cent of the global supply, and is a major economic hub in West Africa. It has two capitals: Yamoussoukro, the official political capital home to the enormous Basilica of Our Lady of Peace, and Abidjan, the economic and commercial center. The country has a diverse cultural heritage and significant mineral resources.":
      "La Côte d’Ivoire est le premier producteur mondial de fèves de cacao, avec environ 40 % de l’offre mondiale, et un grand pôle économique d’Afrique de l’Ouest. Elle a deux capitales : Yamoussoukro, la capitale politique officielle, où se dresse l’immense basilique Notre-Dame-de-la-Paix, et Abidjan, le centre économique et commercial. Le pays possède un patrimoine culturel varié et d’importantes ressources minières.",
    // DJ
    "Djibouti is a tiny nation at the Horn of Africa where the Red Sea meets the Gulf of Aden, occupying one of the world's most strategically important maritime chokepoints. This location has made it home to multiple foreign military bases — American, French, Chinese, Japanese, and Italian — a unique concentration for such a small country. Despite limited natural resources, Djibouti generates significant revenue from port services and serves as the main trade gateway for landlocked Ethiopia.":
      "Djibouti est un tout petit pays de la Corne de l’Afrique, là où la mer Rouge rejoint le golfe d’Aden, sur l’un des passages maritimes les plus stratégiques du monde. Cette position lui vaut d’accueillir plusieurs bases militaires étrangères – américaine, française, chinoise, japonaise et italienne –, une concentration unique pour un si petit pays. Malgré des ressources naturelles limitées, Djibouti tire d’importants revenus de ses services portuaires et sert de principale porte commerciale à l’Éthiopie, qui n’a pas d’accès à la mer.",
    // EG
    "Egypt is a transcontinental country spanning northeastern Africa and the Sinai Peninsula of Asia, home to one of the world's oldest and most influential civilizations, which flourished for over 3,000 years along the Nile River. The country is home to iconic ancient monuments including the Pyramids of Giza, whose Great Pyramid is the only surviving wonder of the ancient world, and the Sphinx. Egypt controls the Suez Canal, one of the world's most strategically vital shipping routes, connecting the Mediterranean and Red Seas.":
      "L’Égypte est un pays transcontinental qui s’étend sur le nord-est de l’Afrique et sur la péninsule du Sinaï, en Asie ; elle a vu naître l’une des civilisations les plus anciennes et les plus influentes du monde, qui a prospéré pendant plus de 3 000 ans le long du Nil. Le pays abrite des monuments antiques emblématiques, dont les pyramides de Gizeh – la pyramide de Khéops est la seule des Sept Merveilles du monde antique encore debout – et le Sphinx. L’Égypte contrôle le canal de Suez, l’une des routes maritimes les plus stratégiques du monde, qui relie la Méditerranée à la mer Rouge.",
    // GQ
    "Equatorial Guinea is the only African country with Spanish as an official language, a legacy of its history as a Spanish territory. It consists of a mainland region called Río Muni and several islands including Bioko, home to Malabo, the capital until the government moved it to mainland Ciudad de la Paz in 2026. The discovery of significant offshore oil deposits in the 1990s dramatically increased national income, though wealth distribution remains highly unequal among the population.":
      "La Guinée équatoriale est le seul pays d’Afrique dont l’espagnol est une langue officielle, héritage de son passé de territoire espagnol. Elle se compose d’une partie continentale, le Río Muni, et de plusieurs îles, dont Bioko, où se trouve Malabo, qui a été la capitale jusqu’à ce que le gouvernement la transfère en 2026 à Ciudad de la Paz, sur le continent. La découverte d’importants gisements de pétrole en mer dans les années 1990 a fait bondir le revenu national, mais la richesse reste très inégalement répartie au sein de la population.",
    // ER
    "Eritrea is a small nation on the Horn of Africa with a long Red Sea coastline, bordering Sudan, Ethiopia, and Djibouti. It gained independence from Ethiopia in 1993 following a 30-year independence war. The country has nine officially recognized ethnic groups and maintains a mandatory national service program. Its port city of Massawa and capital Asmara feature distinctive Italian colonial architecture, and Asmara's modernist buildings are a UNESCO World Heritage Site.":
      "L’Érythrée est un petit pays de la Corne de l’Afrique doté d’un long littoral sur la mer Rouge, voisin du Soudan, de l’Éthiopie et de Djibouti. Elle a obtenu son indépendance de l’Éthiopie en 1993, après une guerre d’indépendance de 30 ans. Le pays reconnaît officiellement neuf groupes ethniques et impose un service national obligatoire. Sa ville portuaire de Massaoua et sa capitale, Asmara, présentent une architecture coloniale italienne caractéristique, et les bâtiments modernistes d’Asmara sont inscrits au patrimoine mondial de l’UNESCO.",
    // SZ
    "Eswatini (formerly Swaziland, renamed in 2018) is a small landlocked kingdom in Southern Africa almost entirely surrounded by South Africa. It is one of the world's last remaining absolute monarchies, ruled by King Mswati III. The country is known for its colorful cultural traditions, including the annual Umhlanga (Reed Dance) ceremony and the Incwala first fruits festival.":
      "L’Eswatini (anciennement Swaziland, renommé en 2018) est un petit royaume enclavé d’Afrique australe, presque entièrement entouré par l’Afrique du Sud. C’est l’une des dernières monarchies absolues du monde, dirigée par le roi Mswati III. Le pays est connu pour ses traditions culturelles hautes en couleur, dont la cérémonie annuelle de l’Umhlanga (la danse des roseaux) et l’Incwala, la fête des premiers fruits.",
    // ET
    "Ethiopia is one of the world's oldest nations and kept its independence through the European scramble for Africa, defeating Italy at the Battle of Adwa in 1896, though Italy occupied it from 1936 to 1941. It is the second most populous country in Africa and the most populous landlocked country in the world. Ethiopia is widely considered the birthplace of coffee and is home to some of humanity's earliest known fossil remains, including the famous 'Lucy' skeleton discovered in 1974.":
      "L’Éthiopie est l’une des plus anciennes nations du monde ; elle a préservé son indépendance pendant le partage de l’Afrique par les Européens en battant l’Italie à la bataille d’Adoua, en 1896, même si l’Italie l’a occupée de 1936 à 1941. C’est le deuxième pays le plus peuplé d’Afrique et le pays enclavé le plus peuplé du monde. L’Éthiopie est largement considérée comme le berceau du café, et on y a trouvé certains des plus anciens restes fossiles connus de l’humanité, dont le célèbre squelette de « Lucy », découvert en 1974.",
    // GA
    "Gabon is a Central African country on the Atlantic coast known for its exceptional tropical rainforest, which covers more than 85% of its territory and is home to forest elephants, gorillas, chimpanzees, and the world's largest population of mandrills. The country has significant offshore oil reserves and manganese deposits, making it one of the more prosperous nations in sub-Saharan Africa. Gabon has committed to protecting large portions of its territory in national parks.":
      "Le Gabon est un pays d’Afrique centrale, sur la côte atlantique, connu pour son exceptionnelle forêt tropicale, qui couvre plus de 85 % de son territoire et abrite des éléphants de forêt, des gorilles, des chimpanzés et la plus grande population de mandrills du monde. D’importantes réserves de pétrole en mer et des gisements de manganèse en font l’un des pays les plus prospères d’Afrique subsaharienne. Le Gabon s’est engagé à protéger une grande partie de son territoire dans des parcs nationaux.",
    // GM
    "Gambia is the smallest country on mainland Africa, a narrow strip of land less than 50 kilometers wide that follows the Gambia River inland for more than 300 kilometers, almost entirely surrounded by Senegal. The Gambia River region was a significant area for the Atlantic slave trade. Today the country is known for its abundant birdlife, attracting birdwatchers from across Europe, and the Kunta Kinteh Island, a UNESCO World Heritage Site connected to the history of slavery.":
      "La Gambie est le plus petit pays d’Afrique continentale : une étroite bande de terre de moins de 50 kilomètres de large qui suit le fleuve Gambie sur plus de 300 kilomètres à l’intérieur des terres, presque entièrement entourée par le Sénégal. La région du fleuve Gambie a joué un rôle important dans la traite atlantique des esclaves. Aujourd’hui, le pays est connu pour ses oiseaux très nombreux, qui attirent des ornithologues amateurs de toute l’Europe, et pour l’île Kunta Kinteh, inscrite au patrimoine mondial de l’UNESCO et liée à l’histoire de l’esclavage.",
    // GH
    "Ghana was the first sub-Saharan African country to gain independence from colonial rule, achieving it in 1957 under Kwame Nkrumah, inspiring independence movements across the continent. Known during the colonial era as the Gold Coast, the country chose the name Ghana after the ancient Ghana Empire. Ghana has developed into one of West Africa's most stable democracies and is a significant producer of gold, cocoa, and increasingly, oil.":
      "Le Ghana a été le premier pays d’Afrique subsaharienne à se libérer de la domination coloniale, en 1957, sous la conduite de Kwame Nkrumah, inspirant des mouvements d’indépendance dans tout le continent. Appelé Côte-de-l’Or à l’époque coloniale, le pays a choisi le nom de Ghana en référence à l’ancien empire du Ghana. Le Ghana est devenu l’une des démocraties les plus stables d’Afrique de l’Ouest et un important producteur d’or, de cacao et, de plus en plus, de pétrole.",
    // GN
    "Guinea is a West African nation on the Atlantic coast, sometimes called Guinea-Conakry to distinguish it from Guinea-Bissau and Equatorial Guinea. It is one of the world's largest producers of bauxite, the ore from which aluminum is refined, and has significant iron ore, gold, and diamond deposits. Despite this mineral wealth, Guinea is one of the world's least developed countries, with most of its population depending on agriculture.":
      "La Guinée est un pays d’Afrique de l’Ouest, sur la côte atlantique, parfois appelé Guinée-Conakry pour le distinguer de la Guinée-Bissau et de la Guinée équatoriale. C’est l’un des premiers producteurs mondiaux de bauxite, le minerai dont on tire l’aluminium, et le pays possède d’importants gisements de fer, d’or et de diamants. Malgré ces richesses minières, la Guinée est l’un des pays les moins développés du monde, et la majeure partie de sa population vit de l’agriculture.",
    // GW
    "Guinea-Bissau is a small West African nation bordering Senegal and Guinea and is one of the world's least developed countries. The country includes the Bijagós Archipelago, a UNESCO biosphere reserve of extraordinary ecological richness, home to saltwater hippopotamuses and rare marine turtles. Guinea-Bissau declared independence from Portugal in 1973, which Portugal recognized in 1974, and has experienced significant political instability since.":
      "La Guinée-Bissau est un petit pays d’Afrique de l’Ouest, voisin du Sénégal et de la Guinée, et l’un des pays les moins développés du monde. Le pays comprend l’archipel des Bijagos, réserve de biosphère de l’UNESCO d’une richesse écologique extraordinaire, où vivent des hippopotames d’eau salée et des tortues marines rares. La Guinée-Bissau a proclamé son indépendance vis-à-vis du Portugal en 1973, une indépendance reconnue par le Portugal en 1974, et a connu depuis une forte instabilité politique.",
    // KE
    "Kenya is a country in East Africa straddling the equator, renowned worldwide for the Maasai Mara ecosystem and the spectacular annual Great Migration of wildebeest and zebra. Nairobi, the capital, is one of East Africa's largest cities and a major hub for international organizations and multinational companies. Kenya has long dominated international long-distance running, producing world record-holders and Olympic champions across distances from the 800 meters to the marathon.":
      "Le Kenya est un pays d’Afrique de l’Est à cheval sur l’équateur, célèbre dans le monde entier pour l’écosystème du Masai Mara et la spectaculaire grande migration annuelle des gnous et des zèbres. Nairobi, la capitale, est l’une des plus grandes villes d’Afrique de l’Est et un pôle majeur pour les organisations internationales et les multinationales. Le Kenya domine depuis longtemps la course de fond internationale, avec des recordmen du monde et des champions olympiques sur toutes les distances, du 800 mètres au marathon.",
    // LS
    "Lesotho is a completely landlocked country entirely surrounded by South Africa, one of only three countries in the world with this geography. Known as the 'Kingdom in the Sky,' it is the only country in the world whose entire territory lies above 1,000 meters in elevation, giving it cool temperatures and spectacular mountain scenery. The Basotho people are known for their distinctive woven blankets and conical grass hats called mokorotlo.":
      "Le Lesotho est un pays enclavé entièrement entouré par l’Afrique du Sud, l’un des trois seuls pays au monde dans cette situation. Surnommé le « royaume dans le ciel », c’est le seul pays du monde dont tout le territoire se trouve à plus de 1 000 mètres d’altitude, ce qui lui vaut des températures fraîches et des paysages de montagne spectaculaires. Les Basotho sont connus pour leurs couvertures tissées caractéristiques et leurs chapeaux coniques en paille, appelés mokorotlo.",
    // LR
    "Liberia is Africa's oldest republic, founded in 1847 by free Black Americans and formerly enslaved people who returned from the United States with the support of the American Colonization Society. This unusual history means Liberia's capital Monrovia is named after US President James Monroe, and the country's flag closely resembles the American flag. Liberia experienced devastating civil wars from 1989 to 2003 but has since made significant progress in rebuilding its institutions.":
      "Le Liberia est la plus ancienne république d’Afrique, fondée en 1847 par des Noirs américains libres et d’anciens esclaves revenus des États-Unis avec le soutien de l’American Colonization Society. Cette histoire singulière explique que sa capitale, Monrovia, porte le nom du président américain James Monroe, et que le drapeau du pays ressemble beaucoup à celui des États-Unis. Le Liberia a connu des guerres civiles dévastatrices de 1989 à 2003, mais a beaucoup progressé depuis dans la reconstruction de ses institutions.",
    // LY
    "Libya is the fourth-largest country in Africa, situated in North Africa on the Mediterranean coast between Egypt and Tunisia. It has the continent's largest proven oil reserves, discovered in 1959, which transformed the country's economy. Libya was an Italian colonial territory from 1911 and gained independence in 1951. The ancient Roman cities of Leptis Magna and Sabratha on its Mediterranean coast are UNESCO World Heritage Sites of extraordinary grandeur.":
      "La Libye est le quatrième plus grand pays d’Afrique ; elle se trouve en Afrique du Nord, sur la côte méditerranéenne, entre l’Égypte et la Tunisie. Elle possède les plus grandes réserves prouvées de pétrole du continent, découvertes en 1959, qui ont transformé son économie. La Libye a été une colonie italienne à partir de 1911 et a obtenu son indépendance en 1951. Sur sa côte méditerranéenne, les cités romaines antiques de Leptis Magna et de Sabratha, d’une grandeur extraordinaire, sont inscrites au patrimoine mondial de l’UNESCO.",
    // MG
    "Madagascar is the world's fourth-largest island, located in the Indian Ocean off the southeastern coast of Africa. It is one of the world's most important biodiversity hotspots, with over 90% of its wildlife found nowhere else on Earth — including all of its lemur species, most of the world's chameleon species, and iconic baobab trees. Madagascar separated from the Indian subcontinent approximately 88 million years ago and was first settled by seafarers from Borneo around 2,000 years ago.":
      "Madagascar est la quatrième plus grande île du monde, dans l’océan Indien, au large de la côte sud-est de l’Afrique. C’est l’un des hauts lieux de la biodiversité mondiale : plus de 90 % de ses espèces sauvages ne vivent nulle part ailleurs sur Terre, comme tous ses lémuriens, la plupart des espèces de caméléons du monde et ses célèbres baobabs. Madagascar s’est séparée du sous-continent indien il y a environ 88 millions d’années et a été peuplée pour la première fois par des navigateurs venus de Bornéo, il y a environ 2 000 ans.",
    // MW
    "Malawi is a small landlocked country in southeastern Africa known as the 'Warm Heart of Africa' for the warmth and friendliness of its people. Lake Malawi, one of Africa's Great Rift Valley lakes, covers about a fifth of the country's area and contains more species of fish than any other lake on Earth. Despite this ecological richness, Malawi is one of the world's least developed nations with most of the population living in rural areas.":
      "Le Malawi est un petit pays enclavé du sud-est de l’Afrique, surnommé le « cœur chaleureux de l’Afrique » pour la gentillesse et l’hospitalité de ses habitants. Le lac Malawi, l’un des lacs de la vallée du Grand Rift, couvre environ un cinquième de la superficie du pays et compte plus d’espèces de poissons que tout autre lac sur Terre. Malgré cette richesse écologique, le Malawi est l’un des pays les moins développés du monde, et la majeure partie de sa population vit à la campagne.",
    // ML
    "Mali is a large landlocked country in West Africa, much of which is covered by the Sahara Desert. It was home to three successive powerful empires — the Ghana, Mali, and Songhai Empires — which were major centers of trans-Saharan trade and Islamic scholarship from the 8th to the 16th centuries. Timbuktu, once one of the world's great centers of Islamic learning, is a UNESCO World Heritage Site in northern Mali.":
      "Le Mali est un grand pays enclavé d’Afrique de l’Ouest, couvert en grande partie par le Sahara. Trois puissants empires s’y sont succédé – l’empire du Ghana, l’empire du Mali et l’empire songhaï –, grands centres du commerce transsaharien et du savoir islamique du VIIIe au XVIe siècle. Tombouctou, autrefois l’un des grands foyers mondiaux de la culture islamique, est inscrite au patrimoine mondial de l’UNESCO, dans le nord du Mali.",
    // MR
    "Mauritania is a large country in northwestern Africa, serving as a cultural and geographical bridge between the Arab Maghreb of North Africa and sub-Saharan West Africa. The Sahara Desert covers most of its territory, with most of the population concentrated in the south. Mauritania was the last country in the world to officially abolish slavery, doing so in 1981, though enforcement continues to be a challenge.":
      "La Mauritanie est un grand pays du nord-ouest de l’Afrique, trait d’union culturel et géographique entre le Maghreb arabe, au nord du continent, et l’Afrique de l’Ouest subsaharienne. Le Sahara couvre la plus grande partie de son territoire, et la population se concentre surtout dans le sud. La Mauritanie a été le dernier pays du monde à abolir officiellement l’esclavage, en 1981, même si faire appliquer cette abolition reste un défi.",
    // MU
    "Mauritius is a small island nation in the Indian Ocean, lying about 2,000 kilometers off the southeastern coast of Africa, with no indigenous human population before Portuguese sailors arrived in 1507. Mauritius was the only known habitat of the dodo, the large flightless bird that became extinct in the late 17th century after human arrival. Today it is known for its diverse culture, pristine beaches, and has developed into one of Africa's higher-income economies through tourism and financial services.":
      "Maurice est un petit État insulaire de l’océan Indien, à environ 2 000 kilomètres au large de la côte sud-est de l’Afrique ; l’île n’avait aucune population autochtone avant l’arrivée de marins portugais en 1507. Maurice était le seul habitat connu du dodo, ce grand oiseau incapable de voler qui a disparu à la fin du XVIIe siècle, après l’arrivée des humains. Aujourd’hui, l’île est connue pour sa culture métissée et ses plages préservées, et elle est devenue l’une des économies aux revenus les plus élevés d’Afrique grâce au tourisme et aux services financiers.",
    // MA
    "Morocco is a country in northwestern Africa at the crossroads of the Arab, Berber, and Mediterranean worlds, separated from Spain by only 14 kilometers at the Strait of Gibraltar. It is home to four UNESCO-listed imperial cities — Fes, Marrakech, Meknès, and Rabat — each with a historic old city of extraordinary character. Morocco's Atlas Mountains, Sahara Desert, Atlantic and Mediterranean coasts make it one of Africa's most geographically and culturally diverse countries.":
      "Le Maroc est un pays du nord-ouest de l’Afrique, au carrefour des mondes arabe, berbère et méditerranéen, séparé de l’Espagne par seulement 14 kilomètres au détroit de Gibraltar. Il compte quatre villes impériales inscrites au patrimoine mondial de l’UNESCO – Fès, Marrakech, Meknès et Rabat –, chacune avec une vieille ville historique au caractère exceptionnel. Avec le massif de l’Atlas, le Sahara et ses côtes atlantique et méditerranéenne, le Maroc est l’un des pays les plus variés d’Afrique, par sa géographie comme par sa culture.",
    // MZ
    "Mozambique is a country in southeastern Africa with a long Indian Ocean coastline of 2,470 kilometers. It gained independence from Portugal in 1975 after a decade-long independence war, followed by a civil war lasting until 1992. Mozambique has significant natural gas reserves off its northern coast, attracting major international energy investment, and is known for its vibrant music, cuisine, and the historic island of Mozambique, a UNESCO World Heritage Site.":
      "Le Mozambique est un pays du sud-est de l’Afrique doté d’un long littoral de 2 470 kilomètres sur l’océan Indien. Il a obtenu son indépendance du Portugal en 1975, après une guerre d’indépendance d’une dizaine d’années, suivie d’une guerre civile qui a duré jusqu’en 1992. Le Mozambique possède d’importantes réserves de gaz naturel au large de sa côte nord, qui attirent de grands investissements énergétiques internationaux, et il est connu pour sa musique pleine de vie, sa cuisine et l’île de Mozambique, une île historique inscrite au patrimoine mondial de l’UNESCO.",
    // NA
    "Namibia is a southern African country known for the Namib Desert — one of the world's oldest deserts, having been arid for at least 55 million years — from which the country takes its name. It is one of Africa's most sparsely populated countries despite being larger than France. Namibia has spectacular wildlife experiences including the desert-adapted elephants and lions of Damaraland and the vast seal colonies of Cape Cross.":
      "La Namibie est un pays d’Afrique australe connu pour le désert du Namib – l’un des plus anciens déserts du monde, aride depuis au moins 55 millions d’années –, qui lui a donné son nom. C’est l’un des pays les moins densément peuplés d’Afrique, bien qu’il soit plus grand que la France. La Namibie offre des rencontres spectaculaires avec la faune, comme les éléphants et les lions du Damaraland, adaptés au désert, ou les immenses colonies d’otaries de Cape Cross.",
    // NE
    "Niger is the largest country in West Africa by area, though the vast majority of its territory is covered by the Sahara Desert, with most of the population concentrated in a narrow fertile zone along its southern border. Named after the Niger River that passes through its southwestern corner, the country has significant uranium deposits making it one of the world's top uranium producers. Niger consistently ranks near the very bottom of global human development indices.":
      "Le Niger est le plus grand pays d’Afrique de l’Ouest par sa superficie, mais le Sahara couvre l’immense majorité de son territoire, et la population se concentre surtout dans une étroite bande fertile le long de sa frontière sud. Nommé d’après le fleuve Niger, qui traverse son extrémité sud-ouest, le pays possède d’importants gisements d’uranium, qui en font l’un des premiers producteurs mondiaux de ce minerai. Le Niger se classe régulièrement tout en bas des indices mondiaux de développement humain.",
    // NG
    "Nigeria is Africa's most populous country, home to over 200 million people and more than 500 distinct languages and ethnic groups, making it one of the world's most diverse nations. It is one of Africa's largest economies and a significant oil exporter, with a vibrant creative culture including Nollywood (the world's second-largest film industry by volume) and Afrobeats music that has gained enormous global influence. Nigeria's celebrated writers include Chinua Achebe and Nobel Prize laureate Wole Soyinka.":
      "Le Nigeria est le pays le plus peuplé d’Afrique : il compte plus de 200 millions d’habitants et plus de 500 langues et groupes ethniques, ce qui en fait l’un des pays les plus divers du monde. C’est l’une des plus grandes économies d’Afrique et un important exportateur de pétrole, à la culture créative foisonnante, de Nollywood (la deuxième industrie cinématographique du monde par le nombre de films) à l’afrobeats, dont l’influence mondiale est devenue énorme. Parmi les grands écrivains nigérians figurent Chinua Achebe et Wole Soyinka, lauréat du prix Nobel.",
    // RW
    "Rwanda is a small, densely populated landlocked country in Central Africa that has undergone an extraordinary transformation following the 1994 genocide, in which an estimated 500,000 to 800,000 people, most of them Tutsi, were killed in about 100 days — one of history's swiftest mass atrocities. In the decades since, Rwanda has achieved remarkable political stability, rapid economic growth, and progressive environmental policies. Kigali, the capital, is consistently rated one of Africa's cleanest, safest, and most organized cities.":
      "Le Rwanda est un petit pays enclavé et densément peuplé d’Afrique centrale, qui a connu une transformation extraordinaire après le génocide de 1994 : entre 500 000 et 800 000 personnes, pour la plupart des Tutsi, ont été tuées en une centaine de jours, l’une des atrocités de masse les plus rapides de l’histoire. Dans les décennies qui ont suivi, le Rwanda a connu une stabilité politique remarquable, une croissance économique rapide et des politiques environnementales novatrices. Kigali, la capitale, est régulièrement citée parmi les villes les plus propres, les plus sûres et les mieux organisées d’Afrique.",
    // ST
    "São Tomé and Príncipe is a small island nation in the Gulf of Guinea and was uninhabited until Portuguese settlement in the 15th century made it one of Africa's first colonial outposts. The islands became a major sugar-producing center using enslaved labor and were a crucial node in the Atlantic slave trade. Today São Tomé and Príncipe is known for its rich biodiversity, its peaceful transition to multiparty democracy in 1990, and the production of high-quality fine-flavor cacao.":
      "Sao Tomé-et-Principe est un petit État insulaire du golfe de Guinée, resté inhabité jusqu’à l’arrivée des colons portugais au XVe siècle, qui en ont fait l’un des premiers avant-postes coloniaux d’Afrique. Les îles sont devenues un grand centre de production de sucre, fondé sur le travail des esclaves, et une étape essentielle de la traite atlantique. Aujourd’hui, Sao Tomé-et-Principe est connu pour sa riche biodiversité, sa transition pacifique vers la démocratie multipartite en 1990 et sa production de cacao fin de grande qualité.",
    // SN
    "Senegal is located on the westernmost tip of the African mainland and is one of West Africa's most stable and long-standing democracies. Known as the 'Gateway to Africa,' its capital Dakar was historically the administrative capital of French West Africa. Senegal's culture is celebrated for its traditional wrestling, its rich griot oral historian tradition, and internationally renowned artists like Youssou N'Dour.":
      "Le Sénégal se trouve à la pointe la plus occidentale de l’Afrique continentale et compte parmi les démocraties les plus stables et les plus anciennes d’Afrique de l’Ouest. Sa capitale, Dakar, surnommée la « porte de l’Afrique », a été la capitale administrative de l’Afrique-Occidentale française. La culture sénégalaise est célèbre pour sa lutte traditionnelle, sa riche tradition de griots, gardiens de l’histoire orale, et des artistes de renommée internationale comme Youssou N’Dour.",
    // SC
    "Seychelles is an archipelago of 115 islands in the Indian Ocean off East Africa, and is Africa's smallest sovereign country by both area and population. Long uninhabited, it was settled under French rule and later held by Britain before independence in 1976. Today it has the highest GDP per capita in Africa, driven by upmarket tourism and tuna fishing, and is celebrated for its biodiversity — including the giant Aldabra tortoise and the coco de mer palm, which produces the largest seed in the plant kingdom.":
      "Les Seychelles sont un archipel de 115 îles de l’océan Indien, au large de l’Afrique de l’Est, et le plus petit pays souverain d’Afrique, tant par la superficie que par la population. Longtemps inhabitées, elles ont été peuplées sous domination française, puis sont passées aux mains des Britanniques avant leur indépendance en 1976. Elles ont aujourd’hui le PIB par habitant le plus élevé d’Afrique, porté par le tourisme haut de gamme et la pêche au thon, et sont réputées pour leur biodiversité, dont la tortue géante d’Aldabra et le palmier coco de mer, qui produit la plus grosse graine du règne végétal.",
    // SL
    "Sierra Leone is a West African country with a history deeply intertwined with the transatlantic slave trade. Freetown, the capital, grew from a 1787 settlement for freed slaves from Britain and was founded in 1792 by Black settlers from Nova Scotia, and its name reflects that founding purpose. The country has extraordinary natural resources including diamonds, titanium, and bauxite, and was severely affected by a civil war from 1991 to 2002.":
      "La Sierra Leone est un pays d’Afrique de l’Ouest dont l’histoire est profondément liée à la traite transatlantique des esclaves. Freetown, la capitale, est née d’une colonie fondée en 1787 pour des esclaves libérés venus de Grande-Bretagne, et la ville a été fondée en 1792 par des colons noirs venus de Nouvelle-Écosse ; son nom (« ville libre ») rappelle cette vocation d’origine. Le pays possède d’extraordinaires ressources naturelles, dont des diamants, du titane et de la bauxite, et a été durement touché par une guerre civile de 1991 à 2002.",
    // SO
    "Somalia occupies the Horn of Africa and has the longest coastline in mainland Africa, stretching more than 3,300 kilometers. Despite having a common language, culture, and religion shared across its population — unusual in a region of great ethnic diversity — Somalia was without a functioning central government from 1991 until 2012 and has experienced prolonged clan-based conflict. Somali culture has a rich tradition of poetry, and the country is sometimes called a 'nation of poets.'":
      "La Somalie occupe la Corne de l’Afrique et possède le plus long littoral d’Afrique continentale, qui s’étend sur plus de 3 300 kilomètres. Bien que sa population partage une même langue, une même culture et une même religion – chose rare dans une région d’une grande diversité ethnique –, la Somalie n’a pas eu de gouvernement central en état de fonctionner de 1991 à 2012 et a connu de longs conflits entre clans. La culture somalienne a une riche tradition poétique, et le pays est parfois surnommé la « nation des poètes ».",
    // ZA
    "South Africa is the southernmost country in Africa and one of the continent's most economically developed and culturally diverse nations. The country peacefully ended its apartheid system of racial segregation in 1994, holding its first fully democratic elections that year and electing Nelson Mandela as president. South Africa has extraordinary natural diversity spanning the Cape Floristic Region, Kruger National Park, and the Drakensberg Mountains, and is the only country to have built its own nuclear weapons and then voluntarily given them up.":
      "L’Afrique du Sud est le pays le plus méridional d’Afrique et l’un des plus développés économiquement et des plus divers culturellement du continent. Le pays a mis fin pacifiquement à l’apartheid, son système de ségrégation raciale, en 1994, avec ses premières élections pleinement démocratiques, qui ont porté Nelson Mandela à la présidence. L’Afrique du Sud possède une nature d’une diversité extraordinaire, de la région floristique du Cap au parc national Kruger et aux montagnes du Drakensberg, et c’est le seul pays à avoir fabriqué ses propres armes nucléaires avant d’y renoncer volontairement.",
    // SS
    "South Sudan is the world's newest internationally recognized country, gaining independence from Sudan in July 2011 following a 2005 peace agreement and a referendum in which 98.83% voted for independence. Despite significant oil reserves, it is one of the world's least developed nations and was quickly embroiled in a devastating civil war starting in 2013. Juba, the capital, sits on the Nile River and is a rapidly growing frontier city.":
      "Le Soudan du Sud est le plus jeune pays reconnu internationalement : il a obtenu son indépendance vis-à-vis du Soudan en juillet 2011, après un accord de paix en 2005 et un référendum où 98,83 % des votants ont choisi l’indépendance. Malgré d’importantes réserves de pétrole, c’est l’un des pays les moins développés du monde, et il a rapidement sombré dans une guerre civile dévastatrice à partir de 2013. Juba, la capitale, au bord du Nil, est une ville champignon en pleine expansion.",
    // SD
    "Sudan is the third-largest country in Africa and was the continent's largest until South Sudan seceded in 2011. Located in northeastern Africa, Sudan is home to more ancient pyramids than Egypt — the Nubian kingdoms at Meroe, Nuri, and El-Kurru have hundreds of smaller, steeper pyramids scattered across the desert. Sudan gained independence from British-Egyptian rule in 1956 and the Nile flows through the country from south to north.":
      "Le Soudan est le troisième plus grand pays d’Afrique ; il était le plus grand du continent jusqu’à la sécession du Soudan du Sud en 2011. Situé dans le nord-est de l’Afrique, le Soudan compte plus de pyramides antiques que l’Égypte : les royaumes nubiens ont laissé à Méroé, à Nuri et à El-Kurru des centaines de pyramides plus petites et plus pentues, dispersées dans le désert. Le Soudan a obtenu son indépendance de la domination anglo-égyptienne en 1956, et le Nil le traverse du sud au nord.",
    // TZ
    "Tanzania is one of East Africa's largest countries and home to some of the continent's most iconic landscapes and wildlife. Mount Kilimanjaro, Africa's highest peak, the Serengeti's annual wildebeest migration, and the Ngorongoro Crater are all within its borders. The semi-autonomous archipelago of Zanzibar, once a powerful independent sultanate and center of the Indian Ocean spice trade, merged with mainland Tanganyika to form Tanzania in 1964.":
      "La Tanzanie est l’un des plus grands pays d’Afrique de l’Est et abrite certains des paysages et des animaux les plus emblématiques du continent. Le Kilimandjaro, plus haut sommet d’Afrique, la migration annuelle des gnous du Serengeti et le cratère du Ngorongoro se trouvent tous sur son territoire. L’archipel semi-autonome de Zanzibar, autrefois un puissant sultanat indépendant et un centre du commerce des épices dans l’océan Indien, s’est uni au Tanganyika continental en 1964 pour former la Tanzanie.",
    // TG
    "Togo is one of Africa's narrowest nations, stretching from the Gulf of Guinea in the south to Burkina Faso in the north. It was a German protectorate before being divided between France and Britain after World War I, with the French portion becoming independent Togo in 1960. Lomé, the capital, sits on the Atlantic coast and is known as one of West Africa's more pleasant and accessible cities.":
      "Le Togo est l’un des pays les plus étroits d’Afrique : il s’étend du golfe de Guinée, au sud, jusqu’au Burkina Faso, au nord. Protectorat allemand, il a été partagé entre la France et le Royaume-Uni après la Première Guerre mondiale ; la partie française est devenue le Togo indépendant en 1960. Lomé, la capitale, sur la côte atlantique, passe pour l’une des villes les plus agréables et les plus accessibles d’Afrique de l’Ouest.",
    // TN
    "Tunisia is the northernmost country in Africa, with only about 145 kilometers of sea separating it from the Italian island of Sicily. The ancient Carthaginian civilization, a rival of Rome, was centered near modern-day Tunis. Tunisia was the birthplace of the Arab Spring in late 2010, when protests sparked a wave of revolutionary movements that spread across the Arab world.":
      "La Tunisie est le pays le plus septentrional d’Afrique : environ 145 kilomètres de mer seulement la séparent de l’île italienne de Sicile. La civilisation carthaginoise antique, rivale de Rome, avait son centre près de l’actuelle Tunis. La Tunisie a été le berceau du Printemps arabe à la fin de 2010, quand des manifestations ont déclenché une vague de mouvements révolutionnaires dans tout le monde arabe.",
    // UG
    "Uganda is a landlocked East African country known as the 'Pearl of Africa' for its extraordinary natural beauty and biodiversity. The country is home to approximately half of the world's remaining mountain gorillas, and the source of the Nile River is at the northern end of Lake Victoria within Uganda. Kampala, the capital, is a rapidly growing city built across multiple hills and is one of East Africa's most dynamic urban centers.":
      "L’Ouganda est un pays enclavé d’Afrique de l’Est, surnommé la « perle de l’Afrique » pour sa beauté naturelle et sa biodiversité extraordinaires. Le pays abrite environ la moitié des gorilles de montagne encore vivants dans le monde, et la source du Nil se trouve en Ouganda, à l’extrémité nord du lac Victoria. Kampala, la capitale, est une ville en pleine croissance, bâtie sur plusieurs collines, et l’un des centres urbains les plus dynamiques d’Afrique de l’Est.",
    // ZM
    "Zambia is a landlocked country in southern Africa, formerly known as Northern Rhodesia, which gained independence from Britain in 1964. It is named after the Zambezi River, one of Africa's great rivers and the site of Victoria Falls on the Zambia-Zimbabwe border — one of the world's most spectacular waterfalls. Zambia is a significant copper producer, and the Copperbelt region in the north was historically one of the world's richest copper deposits.":
      "La Zambie est un pays enclavé d’Afrique australe, autrefois appelé Rhodésie du Nord, qui a obtenu son indépendance du Royaume-Uni en 1964. Elle doit son nom au Zambèze, l’un des grands fleuves d’Afrique, où se trouvent les chutes Victoria, à la frontière entre la Zambie et le Zimbabwe : ce sont parmi les chutes d’eau les plus spectaculaires du monde. La Zambie est un grand producteur de cuivre, et la Copperbelt, la « ceinture de cuivre » du nord du pays, a longtemps été l’un des gisements de cuivre les plus riches du monde.",
    // ZW
    "Zimbabwe is a landlocked country in southern Africa home to the ruins of Great Zimbabwe, a medieval stone city that at its peak housed up to 18,000 people and gave the country its name. Victoria Falls, shared with Zambia and one of the Seven Natural Wonders of the World, lies on its northwestern border. Once the 'breadbasket of Africa' for its agricultural productivity, Zimbabwe experienced severe economic difficulties in the 2000s and has been in a period of recovery since.":
      "Le Zimbabwe est un pays enclavé d’Afrique australe où se trouvent les ruines du Grand Zimbabwe, une cité médiévale en pierre qui a compté jusqu’à 18 000 habitants à son apogée et qui a donné son nom au pays. Les chutes Victoria, partagées avec la Zambie et classées parmi les sept merveilles naturelles du monde, se trouvent à sa frontière nord-ouest. Autrefois surnommé le « grenier à blé de l’Afrique » pour sa production agricole, le Zimbabwe a traversé de graves difficultés économiques dans les années 2000 et se redresse depuis.",
    // AF
    "Afghanistan is a landlocked country at the crossroads of Central and South Asia, bordered by Pakistan, Iran, Turkmenistan, Uzbekistan, Tajikistan, and China. It has been at the center of geopolitical competition for centuries, often described as the 'Graveyard of Empires' for the many foreign powers who have attempted to subdue it. Afghanistan has extraordinary untapped mineral deposits, including lithium deposits that the Pentagon once compared to Bolivia's, along with significant iron, copper, gold, and rare earth minerals.":
      "L’Afghanistan est un pays enclavé au carrefour de l’Asie centrale et de l’Asie du Sud, voisin du Pakistan, de l’Iran, du Turkménistan, de l’Ouzbékistan, du Tadjikistan et de la Chine. Depuis des siècles, il est au cœur de rivalités géopolitiques, et on l’a souvent surnommé le « cimetière des empires » en raison des nombreuses puissances étrangères qui ont tenté de le soumettre. L’Afghanistan possède d’extraordinaires gisements minéraux inexploités, dont des gisements de lithium que le Pentagone a un jour comparés à ceux de la Bolivie, ainsi que d’importantes ressources en fer, en cuivre, en or et en terres rares.",
    // AM
    "Armenia is a small landlocked country in the South Caucasus with one of the world's oldest continuous civilizations, and was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD. The country is home to some of the world's earliest Christian churches and monasteries, including Etchmiadzin Cathedral, and has a 6,000-year winemaking tradition evidenced by archaeological finds. Armenia has a deep cultural identity shaped significantly by the Armenian Genocide of 1915.":
      "L’Arménie est un petit pays enclavé du Caucase du Sud, berceau de l’une des plus anciennes civilisations continues du monde ; elle a été le premier pays au monde à faire du christianisme sa religion d’État, traditionnellement en 301. Le pays compte certaines des plus anciennes églises et des plus anciens monastères chrétiens du monde, dont la cathédrale d’Etchmiadzin, et les découvertes archéologiques y attestent une tradition viticole vieille de 6 000 ans. L’Arménie possède une identité culturelle profonde, marquée en grande partie par le génocide arménien de 1915.",
    // AZ
    "Azerbaijan is a South Caucasian country bordering the Caspian Sea, Georgia, Russia, Iran, and Armenia, and is one of the oldest oil-producing regions in the world, with records of oil collection dating to the 10th century. Baku, the capital, is known for its striking contrast of medieval walls and winding old city lanes alongside futuristic modern architecture including the flame-shaped Flame Towers. The country is also home to Yanar Dag ('Burning Mountain'), a natural gas fire that burns constantly on a hillside near Baku.":
      "L’Azerbaïdjan est un pays du Caucase du Sud, bordé par la mer Caspienne, la Géorgie, la Russie, l’Iran et l’Arménie ; c’est l’une des plus anciennes régions pétrolières du monde, où des documents attestent la collecte de pétrole dès le Xe siècle. Bakou, la capitale, est connue pour le contraste saisissant entre ses remparts médiévaux, les ruelles sinueuses de sa vieille ville et son architecture futuriste, dont les Flame Towers, en forme de flammes. Le pays abrite aussi le Yanar Dag (la « montagne qui brûle »), un feu de gaz naturel qui brûle en permanence sur une colline près de Bakou.",
    // BD
    "Bangladesh is a South Asian country almost entirely surrounded by India, with a small border with Myanmar, and is one of the world's most densely populated countries, with more than 170 million people in an area only slightly larger than Greece. It achieved independence from Pakistan in 1971 following a liberation war. Bangladesh is the world's second-largest garment exporter and has made remarkable progress in poverty reduction, women's education, and reducing child mortality.":
      "Le Bangladesh est un pays d’Asie du Sud presque entièrement entouré par l’Inde, avec une courte frontière avec la Birmanie ; c’est l’un des pays les plus densément peuplés du monde, avec plus de 170 millions d’habitants sur un territoire à peine plus grand que la Grèce. Il a obtenu son indépendance du Pakistan en 1971, au terme d’une guerre de libération. Le Bangladesh est le deuxième exportateur mondial de vêtements et a fait des progrès remarquables dans la réduction de la pauvreté, l’éducation des femmes et la baisse de la mortalité infantile.",
    // BT
    "Bhutan is a small Himalayan Buddhist kingdom between India and China, known for its unique philosophy of measuring national progress through 'Gross National Happiness' rather than purely economic indicators. It was one of the last countries in the world to introduce television and the internet, both in 1999. Bhutan is entirely carbon negative, absorbing far more carbon dioxide than it produces due to its vast protected forests, and conservation is central to national policy.":
      "Le Bhoutan est un petit royaume bouddhiste de l’Himalaya, entre l’Inde et la Chine, connu pour sa philosophie unique : il mesure le progrès du pays par le « bonheur national brut » plutôt que par de simples indicateurs économiques. C’est l’un des derniers pays du monde à avoir adopté la télévision et Internet, tous deux en 1999. Le Bhoutan a un bilan carbone négatif : grâce à ses vastes forêts protégées, il absorbe bien plus de dioxyde de carbone qu’il n’en produit, et la protection de la nature est au cœur de sa politique nationale.",
    // BN
    "Brunei is a small, wealthy sultanate on the island of Borneo in Southeast Asia, entirely surrounded by Malaysia except for its South China Sea coastline. It has one of the highest per-capita incomes in the world due to its substantial oil and natural gas reserves, and is governed by Sultan Hassanal Bolkiah, one of the world's longest-reigning monarchs. Brunei maintains Islamic law alongside civil law and is one of the few remaining absolute monarchies.":
      "Le Brunei est un petit sultanat riche de l’île de Bornéo, en Asie du Sud-Est, entièrement entouré par la Malaisie, à l’exception de sa côte sur la mer de Chine méridionale. Grâce à ses importantes réserves de pétrole et de gaz naturel, il a l’un des revenus par habitant les plus élevés du monde ; il est gouverné par le sultan Hassanal Bolkiah, l’un des monarques au plus long règne du monde. Le Brunei applique la loi islamique en parallèle du droit civil et compte parmi les dernières monarchies absolues.",
    // KH
    "Cambodia is a Southeast Asian country home to Angkor Wat, the world's largest religious monument, a 12th-century Hindu temple complex later converted to Buddhism. The country suffered the devastating Khmer Rouge genocide from 1975 to 1979, during which an estimated 1.7 to 2.5 million people — roughly a quarter of the population — died from execution, starvation, disease, and forced labor. Cambodia has since rebuilt significantly and attracts millions of tourists to the magnificent temples of Angkor.":
      "Le Cambodge est un pays d’Asie du Sud-Est où se trouve Angkor Vat, le plus grand monument religieux du monde, un ensemble de temples hindous du XIIe siècle devenu ensuite bouddhiste. Le pays a subi le génocide dévastateur des Khmers rouges, de 1975 à 1979 : on estime que 1,7 à 2,5 millions de personnes – environ un quart de la population – sont mortes, exécutées ou victimes de la famine, des maladies et du travail forcé. Le Cambodge s’est largement reconstruit depuis et attire des millions de touristes vers les temples magnifiques d’Angkor.",
    // CN
    "China is one of the world's two most populous countries and has the world's second-largest economy, home to one of history's longest continuous civilizations, with written records going back more than 3,000 years. The Great Wall, the Terracotta Army, the Forbidden City, and the Li River karst landscape are among its most iconic landmarks. China's 'Four Great Inventions' — paper, printing, gunpowder, and the compass — transformed human civilization worldwide, and the country has been a center of philosophical, scientific, and artistic achievement throughout recorded history.":
      "La Chine est l’un des deux pays les plus peuplés du monde et la deuxième économie mondiale ; elle est le berceau de l’une des plus longues civilisations continues de l’histoire, avec des écrits remontant à plus de 3 000 ans. La Grande Muraille, l’armée de terre cuite, la Cité interdite et les paysages karstiques de la rivière Li comptent parmi ses sites les plus emblématiques. Les « quatre grandes inventions » chinoises – le papier, l’imprimerie, la poudre à canon et la boussole – ont transformé la civilisation humaine dans le monde entier, et le pays a été un foyer de pensée, de science et d’art tout au long de l’histoire.",
    // GE
    "Georgia is a country at the crossroads of Eastern Europe and Western Asia in the South Caucasus, bordered by Russia, Turkey, Armenia, and Azerbaijan. It is one of the world's oldest winemaking regions, with an 8,000-year tradition of fermenting wine in clay vessels called qvevri buried underground. Georgia adopted Christianity as its state religion in the 4th century AD and has one of the world's oldest and most distinctive alphabets, the Georgian script, dating to at least the 5th century.":
      "La Géorgie est un pays du Caucase du Sud, au carrefour de l’Europe de l’Est et de l’Asie occidentale, voisin de la Russie, de la Turquie, de l’Arménie et de l’Azerbaïdjan. C’est l’une des plus anciennes régions viticoles du monde, avec une tradition vieille de 8 000 ans : le vin y fermente dans de grandes jarres en terre cuite enterrées, les qvevri. La Géorgie a adopté le christianisme comme religion d’État au IVe siècle et possède l’un des alphabets les plus anciens et les plus singuliers du monde, l’écriture géorgienne, qui remonte au moins au Ve siècle.",
    // IN
    "India is the world's most populous country, home to one of history's oldest civilizations and extraordinary diversity in language, religion, culture, and geography — it has 22 officially recognized languages and hundreds more spoken across the subcontinent. It is the birthplace of four major world religions: Hinduism, Buddhism, Jainism, and Sikhism. India has the world's largest film industry by number of productions and has made fundamental contributions to mathematics, astronomy, medicine, and philosophy throughout history.":
      "L’Inde est le pays le plus peuplé du monde, berceau de l’une des plus anciennes civilisations de l’histoire, d’une extraordinaire diversité de langues, de religions, de cultures et de paysages : elle compte 22 langues officiellement reconnues, et des centaines d’autres sont parlées dans le sous-continent. Quatre grandes religions du monde y sont nées : l’hindouisme, le bouddhisme, le jaïnisme et le sikhisme. L’Inde a la plus grande industrie cinématographique du monde par le nombre de films produits et a apporté des contributions fondamentales aux mathématiques, à l’astronomie, à la médecine et à la philosophie tout au long de son histoire.",
    // ID
    "Indonesia is the world's largest archipelago nation, consisting of more than 17,000 islands and home to the world's fourth-largest population. It spans a vast area straddling the equator in Southeast Asia and has extraordinary biodiversity including orangutans, Komodo dragons, Sumatran tigers, and pygmy elephants. Indonesia has the world's largest Muslim population, though it is not an Islamic state and officially recognizes six religions, and is home to a remarkable diversity of more than 700 languages.":
      "L’Indonésie est le plus grand pays archipel du monde, avec plus de 17 000 îles, et le quatrième pays le plus peuplé de la planète. Elle s’étend sur un immense territoire de part et d’autre de l’équateur, en Asie du Sud-Est, et possède une biodiversité extraordinaire, avec notamment des orangs-outans, des dragons de Komodo, des tigres de Sumatra et des éléphants pygmées. L’Indonésie compte la plus grande population musulmane du monde, mais ce n’est pas un État islamique : elle reconnaît officiellement six religions. Elle abrite aussi une remarquable diversité de plus de 700 langues.",
    // JP
    "Japan is an island nation in the Pacific Ocean comprising four main islands plus more than 14,000 smaller ones, home to a society that uniquely blends ancient traditions with cutting-edge modernity. The Japanese imperial dynasty traditionally traces its line back to 660 BC and is the world's oldest continuous hereditary monarchy. Japan is famous for its cherry blossom festivals, tea ceremony, manga and anime, sushi, precision engineering, and has made profound contributions to global culture, design, and technology.":
      "Le Japon est un État insulaire de l’océan Pacifique formé de quatre îles principales et de plus de 14 000 îles plus petites ; sa société mêle de façon unique traditions anciennes et modernité de pointe. Selon la tradition, la dynastie impériale japonaise remonte à 660 av. J.-C., ce qui en fait la plus ancienne monarchie héréditaire continue du monde. Le Japon est célèbre pour ses fêtes des cerisiers en fleurs, la cérémonie du thé, les mangas et les animes, les sushis, son ingénierie de précision, et il a profondément marqué la culture, le design et la technologie du monde entier.",
    // KZ
    "Kazakhstan is the world's largest landlocked country, a vast Central Asian nation spanning parts of both Europe and Asia, about the size of Western Europe. It was the last Soviet republic to declare independence in 1991 and has significant oil, natural gas, and mineral deposits that have driven rapid economic development. Astana, the capital since 1997, features striking futuristic architecture rising from the Kazakh steppe.":
      "Le Kazakhstan est le plus grand pays enclavé du monde, un immense pays d’Asie centrale qui s’étend en partie sur l’Europe et l’Asie, sur une superficie comparable à celle de l’Europe de l’Ouest. Il a été la dernière république soviétique à proclamer son indépendance, en 1991, et possède d’importants gisements de pétrole, de gaz naturel et de minerais, qui ont porté un développement économique rapide. Astana, la capitale depuis 1997, dresse son architecture futuriste au milieu de la steppe kazakhe.",
    // KG
    "Kyrgyzstan is a small, mountainous Central Asian country where more than 90% of the territory lies above 1,500 meters in elevation. It is known for its spectacular alpine scenery, nomadic heritage, and one of the world's longest epic poems — the Manas — which runs to approximately 500,000 lines and is still recited by professional storytellers. Kyrgyzstan created the World Nomad Games, first held there in 2014, a celebration of traditional nomadic sports and culture from across Central Asia.":
      "Le Kirghizstan est un petit pays montagneux d’Asie centrale dont plus de 90 % du territoire se situe au-dessus de 1 500 mètres d’altitude. Il est connu pour ses paysages alpins spectaculaires, son héritage nomade et l’un des plus longs poèmes épiques du monde, le Manas, qui compte environ 500 000 vers et que des conteurs professionnels récitent encore aujourd’hui. Le Kirghizstan a créé les Jeux mondiaux nomades, organisés pour la première fois sur son sol en 2014, une fête des sports et de la culture nomades traditionnels de toute l’Asie centrale.",
    // LA
    "Laos is the only landlocked country in Southeast Asia and one of the world's few remaining single-party communist states. During the Vietnam War era, Laos was the most heavily bombed country per capita in history, with over 2 million tonnes of ordnance dropped between 1964 and 1973. Despite this history, modern Laos is known for its Buddhist temple culture, the Mekong River, and the charming UNESCO-listed ancient capital Luang Prabang.":
      "Le Laos est le seul pays enclavé d’Asie du Sud-Est et l’un des derniers États communistes à parti unique du monde. À l’époque de la guerre du Vietnam, le Laos a été le pays le plus bombardé de l’histoire par habitant : plus de 2 millions de tonnes de munitions y ont été larguées entre 1964 et 1973. Malgré cette histoire, le Laos d’aujourd’hui est connu pour la culture de ses temples bouddhistes, le Mékong et le charme de Luang Prabang, son ancienne capitale inscrite au patrimoine mondial de l’UNESCO.",
    // MY
    "Malaysia is a Southeast Asian country consisting of two distinct regions separated by the South China Sea — Peninsular Malaysia (bordering Thailand) and Malaysian Borneo. It is a multicultural melting pot of Malay, Chinese, Indian, and indigenous cultures, reflected in its extraordinarily diverse food, festivals, and languages. The Petronas Twin Towers in Kuala Lumpur were the world's tallest buildings from 1998 to 2004 and remain iconic symbols of Malaysia's rapid development.":
      "La Malaisie est un pays d’Asie du Sud-Est formé de deux régions distinctes séparées par la mer de Chine méridionale : la Malaisie péninsulaire (voisine de la Thaïlande) et la Malaisie orientale, sur l’île de Bornéo. C’est un creuset multiculturel où se mêlent cultures malaise, chinoise, indienne et autochtones, ce qui se reflète dans une cuisine, des fêtes et des langues d’une extraordinaire diversité. Les tours jumelles Petronas, à Kuala Lumpur, ont été les plus hauts gratte-ciel du monde de 1998 à 2004 et restent des symboles emblématiques de l’essor rapide de la Malaisie.",
    // MV
    "The Maldives is an archipelago nation in the Indian Ocean south of India, consisting of 26 coral atolls and more than 1,000 individual coral islands. It is the world's lowest-lying country, with an average ground elevation of just 1.5 meters above sea level, making it acutely vulnerable to rising sea levels caused by climate change. The Maldives has developed a successful tourism economy centered on its legendary overwater bungalows, crystal-clear lagoons, and exceptional marine biodiversity.":
      "Les Maldives sont un archipel de l’océan Indien, au sud de l’Inde, formé de 26 atolls coralliens et de plus de 1 000 îles coralliennes. C’est le pays le plus bas du monde, avec une altitude moyenne de seulement 1,5 mètre au-dessus du niveau de la mer, ce qui le rend très vulnérable à la montée des eaux causée par le changement climatique. Les Maldives ont développé une économie touristique florissante, centrée sur leurs célèbres bungalows sur pilotis, leurs lagons cristallins et une biodiversité marine exceptionnelle.",
    // MN
    "Mongolia is a vast landlocked country in East Asia between Russia and China, and is the world's most sparsely populated sovereign state, with only about 3.5 million people spread across an area nearly three times the size of France. It was the center of the Mongol Empire under Genghis Khan in the 13th century, the largest contiguous land empire in history. A significant portion of Mongolia's population still maintains a semi-nomadic lifestyle, living seasonally in traditional portable dwellings called gers.":
      "La Mongolie est un immense pays enclavé d’Asie de l’Est, entre la Russie et la Chine ; c’est l’État souverain le moins densément peuplé du monde, avec seulement 3,5 millions d’habitants environ sur un territoire près de trois fois plus grand que la France. Elle était le cœur de l’Empire mongol de Gengis Khan au XIIIe siècle, le plus vaste empire d’un seul tenant de l’histoire. Une part importante de la population mongole mène encore une vie semi-nomade et vit au fil des saisons dans des habitations traditionnelles démontables, les ger (yourtes).",
    // MM
    "Myanmar (also known as Burma) is a Southeast Asian country with remarkable ethnic and cultural diversity, home to more than 135 distinct ethnic groups. Its ancient city of Bagan has more than 2,000 surviving Buddhist temples and pagodas spread across a plain of about 100 square kilometers, one of Asia's most extraordinary archaeological landscapes. Myanmar has a deeply complex modern political history and is navigating significant internal challenges.":
      "La Birmanie (ou Myanmar) est un pays d’Asie du Sud-Est d’une remarquable diversité ethnique et culturelle, qui compte plus de 135 groupes ethniques distincts. Son ancienne cité de Bagan conserve plus de 2 000 temples et pagodes bouddhistes, répartis sur une plaine d’environ 100 km², l’un des paysages archéologiques les plus extraordinaires d’Asie. L’histoire politique moderne de la Birmanie est très complexe, et le pays fait face à d’importantes difficultés internes.",
    // NP
    "Nepal is a small Himalayan country between India and China, home to eight of the world's ten highest mountain peaks, including Mount Everest at 8,849 meters. It is the birthplace of Siddhartha Gautama, the historical Buddha, born in Lumbini, traditionally around 563 BCE. Despite being one of Asia's poorest nations, Nepal attracts hundreds of thousands of trekkers and mountaineers every year drawn by its extraordinary Himalayan landscapes and spiritual heritage.":
      "Le Népal est un petit pays de l’Himalaya, entre l’Inde et la Chine, où se trouvent huit des dix plus hauts sommets du monde, dont l’Everest, qui culmine à 8 849 mètres. C’est là qu’est né Siddhartha Gautama, le Bouddha historique, à Lumbini, vers 563 av. J.-C. selon la tradition. Bien qu’il soit l’un des pays les plus pauvres d’Asie, le Népal attire chaque année des centaines de milliers de randonneurs et d’alpinistes, séduits par ses paysages himalayens extraordinaires et son patrimoine spirituel.",
    // KP
    "North Korea (the Democratic People's Republic of Korea) occupies the northern half of the Korean Peninsula and operates as one of the world's most isolated and secretive states, governed by a single family dynasty — the Kim family — since its founding. The country declared itself a nuclear weapons state in 2005 and maintains one of the world's largest standing armies. Despite its isolation, North Korea has ancient Buddhist temples, the Paektu Mountain crater lake, and a highly developed domestic cultural tradition.":
      "La Corée du Nord (République populaire démocratique de Corée) occupe la moitié nord de la péninsule coréenne ; c’est l’un des États les plus isolés et les plus secrets du monde, dirigé par une seule dynastie, la famille Kim, depuis sa fondation. Le pays s’est proclamé puissance nucléaire en 2005 et entretient l’une des plus grandes armées permanentes du monde. Malgré son isolement, la Corée du Nord possède des temples bouddhistes anciens, le lac de cratère du mont Paektu et une tradition culturelle nationale très développée.",
    // PK
    "Pakistan is a South Asian country created from British India in 1947 as a homeland for South Asian Muslims during Partition. It is the world's second-most populous Muslim-majority country and has a complex ethnic tapestry including Punjabis, Pashtuns, Sindhis, and Baloch peoples. Pakistan is home to K2 (the world's second-highest mountain), the ancient Indus Valley city of Mohenjo-daro, and some of the most spectacular mountain scenery on Earth in the Karakoram and Hindu Kush ranges.":
      "Le Pakistan est un pays d’Asie du Sud né de l’Inde britannique en 1947, lors de la partition, pour servir de patrie aux musulmans du sous-continent. C’est le deuxième pays à majorité musulmane le plus peuplé du monde, avec une mosaïque ethnique complexe : Pendjabis, Pachtounes, Sindhis et Baloutches. Le Pakistan abrite le K2 (la deuxième plus haute montagne du monde), l’ancienne cité de Mohenjo-daro, dans la vallée de l’Indus, et certains des paysages de montagne les plus spectaculaires de la planète, dans le Karakoram et l’Hindou Kouch.",
    // PH
    "The Philippines is a Southeast Asian archipelago of more than 7,600 islands, named after King Philip II of Spain, reflecting more than 300 years of Spanish colonial rule that ended in 1898. It is one of the world's largest English-speaking countries and has a culture uniquely blending indigenous, Malay, Spanish, and American influences. The Philippines has extraordinary marine biodiversity, with Palawan and the Tubbataha Reef sitting within the Coral Triangle, the global center of marine biodiversity.":
      "Les Philippines sont un archipel d’Asie du Sud-Est de plus de 7 600 îles, nommé d’après le roi Philippe II d’Espagne, souvenir de plus de 300 ans de domination coloniale espagnole, qui a pris fin en 1898. C’est l’un des plus grands pays anglophones du monde, et sa culture mêle de façon unique influences autochtones, malaises, espagnoles et américaines. Les Philippines possèdent une biodiversité marine extraordinaire : Palawan et le récif de Tubbataha se trouvent dans le Triangle de corail, le cœur mondial de la biodiversité marine.",
    // SG
    "Singapore is a city-state and island nation at the southern tip of the Malay Peninsula, one of the world's most prosperous countries and a major global hub for finance, trade, aviation, and logistics. Despite having no natural resources, Singapore has built a remarkable economy through strategic port management, manufacturing, and financial services. It is the world's most densely populated country after Monaco, with more than 6 million people in about 740 square kilometers.":
      "Singapour est une cité-État insulaire située à la pointe sud de la péninsule Malaise ; c’est l’un des pays les plus prospères du monde et une grande plaque tournante mondiale de la finance, du commerce, du transport aérien et de la logistique. Sans aucune ressource naturelle, Singapour a bâti une économie remarquable grâce à la gestion stratégique de son port, à l’industrie et aux services financiers. C’est le pays le plus densément peuplé du monde après Monaco, avec plus de 6 millions d’habitants sur environ 740 km².",
    // LK
    "Sri Lanka is a teardrop-shaped island nation in the Indian Ocean off the southern tip of India, known as the 'Pearl of the Indian Ocean.' It has one of the oldest documented histories in Asia, with a chronicle of rulers, the Mahavamsa, that traditionally begins in the 6th century BCE. Sri Lanka is one of the world's leading tea exporters, famous for Ceylon tea, and has a rich Buddhist heritage with ancient cities such as Anuradhapura and Polonnaruwa, both UNESCO World Heritage Sites.":
      "Le Sri Lanka est un État insulaire en forme de larme, dans l’océan Indien, au large de la pointe sud de l’Inde, surnommé la « perle de l’océan Indien ». Son histoire est l’une des plus anciennement documentées d’Asie, grâce à une chronique des souverains, le Mahavamsa, qui commence traditionnellement au VIe siècle av. J.-C. Le Sri Lanka est l’un des premiers exportateurs mondiaux de thé, célèbre pour son thé de Ceylan, et possède un riche patrimoine bouddhiste, avec des cités anciennes comme Anuradhapura et Polonnaruwa, toutes deux inscrites au patrimoine mondial de l’UNESCO.",
    // KR
    "South Korea occupies the southern portion of the Korean Peninsula and has achieved one of the most dramatic economic transformations in history, going from one of the world's poorest nations after the 1950-53 Korean War to a high-income, technologically advanced society in a single generation. It is home to globally recognized companies including Samsung, LG, Hyundai, and Kia. South Korean pop culture — K-pop, K-drama, and films such as the Oscar-winning Parasite — has achieved extraordinary global reach.":
      "La Corée du Sud occupe la partie sud de la péninsule coréenne et a connu l’une des transformations économiques les plus spectaculaires de l’histoire : parmi les pays les plus pauvres du monde au sortir de la guerre de Corée (1950-1953), elle est devenue en une seule génération une société riche et à la pointe de la technologie. Elle abrite des entreprises de renommée mondiale comme Samsung, LG, Hyundai et Kia. La culture populaire sud-coréenne – la K-pop, les K-dramas et des films comme Parasite, couronné aux Oscars – a connu un rayonnement mondial extraordinaire.",
    // TJ
    "Tajikistan is the smallest country in Central Asia by area, yet more than 90% of it is covered by mountains, including the Pamir range — often called the 'Roof of the World.' It is the poorest of the former Soviet Central Asian republics. Tajikistan is the only Persian-speaking former Soviet republic and has heritage closely tied to ancient Persian civilization; the Sogdian people, ancestors of modern Tajiks, played a major role on the Silk Road.":
      "Le Tadjikistan est le plus petit pays d’Asie centrale par sa superficie, mais plus de 90 % de son territoire est couvert de montagnes, dont le Pamir, souvent surnommé le « toit du monde ». C’est la plus pauvre des anciennes républiques soviétiques d’Asie centrale. Le Tadjikistan est la seule ancienne république soviétique de langue persane, et son héritage est étroitement lié à l’ancienne civilisation perse ; les Sogdiens, ancêtres des Tadjiks d’aujourd’hui, ont joué un rôle majeur sur la route de la soie.",
    // TH
    "Thailand is a Southeast Asian country known as the 'Land of Smiles' and is the only country in mainland Southeast Asia never to have been colonized by a European power. Bangkok, the capital, is one of the world's most visited cities, known for its ornate temples, vibrant street food culture, and famous floating markets. Thailand is a constitutional monarchy where the king holds deep cultural reverence, and has a strong Theravada Buddhist tradition.":
      "La Thaïlande, surnommée le « pays du sourire », est le seul pays d’Asie du Sud-Est continentale à n’avoir jamais été colonisé par une puissance européenne. Bangkok, la capitale, est l’une des villes les plus visitées du monde, connue pour ses temples richement décorés, sa cuisine de rue foisonnante et ses célèbres marchés flottants. La Thaïlande est une monarchie constitutionnelle où le roi fait l’objet d’une profonde vénération, et le bouddhisme theravada y est très ancré.",
    // TW
    "Taiwan, officially the Republic of China, is an island state off the southeast coast of mainland China. The ROC government relocated to Taiwan in 1949 after losing the Chinese Civil War, and the island has since grown into a prosperous, high-tech democracy. Its political status is disputed — the People's Republic of China claims it as a province — but it functions as a self-governing state with its own military, currency and elections. Taiwan is the world's leading producer of advanced semiconductors and is known for its night markets, dramatic mountain scenery and vibrant civil society.":
      "Taïwan, officiellement la République de Chine, est un État insulaire situé au large de la côte sud-est de la Chine continentale. Le gouvernement de la République de Chine s’est replié sur l’île en 1949, après avoir perdu la guerre civile chinoise, et l’île est depuis devenue une démocratie prospère, à la pointe de la technologie. Son statut politique est contesté – la République populaire de Chine la revendique comme une de ses provinces –, mais elle fonctionne comme un État autonome, avec sa propre armée, sa monnaie et ses élections. Premier producteur mondial de semi-conducteurs avancés, Taïwan est aussi connu pour ses marchés de nuit, ses paysages de montagne spectaculaires et sa société civile très dynamique.",
    // TL
    "Timor-Leste (East Timor) is one of the world's newest countries, gaining independence in 2002 after 24 years of Indonesian occupation following Portugal's withdrawal from its former colony. Located on the eastern half of the island of Timor in Southeast Asia, it is one of only two predominantly Roman Catholic nations in Asia. Timor-Leste has significant offshore oil and gas reserves and is home to remarkable coral reef systems in the Coral Triangle.":
      "Le Timor oriental (Timor-Leste) est l’un des plus jeunes pays du monde : il a obtenu son indépendance en 2002, après 24 ans d’occupation indonésienne, qui avait suivi le retrait du Portugal de son ancienne colonie. Situé sur la moitié est de l’île de Timor, en Asie du Sud-Est, c’est l’un des deux seuls pays d’Asie à majorité catholique. Le Timor oriental possède d’importantes réserves de pétrole et de gaz en mer et abrite de remarquables récifs coralliens, dans le Triangle de corail.",
    // TM
    "Turkmenistan is a Central Asian country bordered by Kazakhstan, Uzbekistan, Afghanistan, Iran, and the Caspian Sea, and is one of the world's most isolated and authoritarian states. It holds the world's fourth-largest natural gas reserves and uses this wealth to provide heavily subsidized utilities and fuel to citizens. The country is home to the Darvaza gas crater — a natural gas field reportedly set alight in 1971 that still burns today, nicknamed the 'Door to Hell.'":
      "Le Turkménistan est un pays d’Asie centrale bordé par le Kazakhstan, l’Ouzbékistan, l’Afghanistan, l’Iran et la mer Caspienne ; c’est l’un des États les plus isolés et les plus autoritaires du monde. Il possède les quatrièmes réserves mondiales de gaz naturel et utilise cette richesse pour fournir à ses citoyens de l’eau, du gaz, de l’électricité et du carburant à des prix très subventionnés. Le pays abrite le cratère de gaz de Darvaza – un gisement de gaz naturel qui aurait été enflammé en 1971 et qui brûle toujours –, surnommé la « porte de l’enfer ».",
    // UZ
    "Uzbekistan is a double-landlocked Central Asian country that was the heartland of the ancient Silk Road, the trade network connecting China to the Mediterranean world. Cities like Samarkand and Bukhara were among the medieval world's greatest centers of Islamic scholarship, architecture, and commerce, with breathtaking tilework that rivals anything on Earth. Uzbekistan is also the birthplace of medieval mathematician al-Khwarizmi, from whose name the word 'algorithm' is ultimately derived.":
      "L’Ouzbékistan est un pays doublement enclavé d’Asie centrale qui fut le cœur de l’antique route de la soie, le réseau commercial qui reliait la Chine au monde méditerranéen. Des villes comme Samarcande et Boukhara comptaient parmi les plus grands centres du monde médiéval pour le savoir islamique, l’architecture et le commerce, avec des décors de céramique à couper le souffle, qui n’ont rien à envier au reste du monde. L’Ouzbékistan est aussi la terre natale du mathématicien médiéval al-Khwârizmî, dont le nom est à l’origine du mot « algorithme ».",
    // VN
    "Vietnam is a Southeast Asian country stretching 1,650 kilometers along the eastern Indochinese Peninsula with an extraordinarily long and varied coastline. Despite centuries of Chinese rule, French colonization, and a devastating war with American involvement that ended in 1975, Vietnam has maintained a strong and distinct cultural identity. Since the Doi Moi economic reforms of 1986, Vietnam has become one of Asia's fastest-growing economies, transforming from an agricultural society to a major manufacturing and export hub.":
      "Le Vietnam est un pays d’Asie du Sud-Est qui s’étire sur 1 650 kilomètres le long de l’est de la péninsule indochinoise, avec un littoral extraordinairement long et varié. Malgré des siècles de domination chinoise, la colonisation française et une guerre dévastatrice, avec l’intervention américaine, qui a pris fin en 1975, le Vietnam a conservé une identité culturelle forte et singulière. Depuis les réformes économiques du Doi Moi, en 1986, le Vietnam est devenu l’une des économies à la croissance la plus rapide d’Asie, passant d’une société agricole à un grand centre industriel et exportateur.",
    // BH
    "Bahrain is a small island nation in the Persian Gulf and in 1932 made the first oil discovery in the Gulf outside Iran. It was the site of the ancient Dilmun civilization, one of the ancient world's great trading centers, and has been a regional hub for commerce and pearl diving for thousands of years. Bahrain is often considered one of the most socially liberal Gulf monarchies and has a cosmopolitan, diverse population.":
      "Bahreïn est un petit État insulaire du golfe Persique ; en 1932, on y a découvert le premier gisement de pétrole du Golfe en dehors de l’Iran. L’archipel a été le siège de l’ancienne civilisation de Dilmun, l’un des grands centres commerciaux du monde antique, et il est depuis des millénaires un carrefour régional du commerce et de la pêche aux perles. Bahreïn est souvent considéré comme l’une des monarchies du Golfe les plus libérales sur le plan social, et sa population est cosmopolite et variée.",
    // IR
    "Iran, historically known as Persia, is home to one of the world's oldest continuous civilizations with a history spanning more than 5,000 years, including some of antiquity's greatest empires such as the Achaemenid Empire under Cyrus the Great. It is the world's largest Shia Muslim-majority country and has about 30 UNESCO World Heritage Sites including Persepolis, the ceremonial capital of the ancient Persian Empire. Iran holds the world's second-largest natural gas reserves and some of its largest oil reserves.":
      "L’Iran, appelé historiquement la Perse, est le berceau de l’une des plus anciennes civilisations continues du monde, avec une histoire de plus de 5 000 ans, dont certains des plus grands empires de l’Antiquité, comme l’Empire achéménide de Cyrus le Grand. C’est le plus grand pays à majorité chiite du monde, et il compte une trentaine de sites inscrits au patrimoine mondial de l’UNESCO, dont Persépolis, la capitale cérémonielle de l’ancien Empire perse. L’Iran possède les deuxièmes réserves mondiales de gaz naturel et certaines des plus grandes réserves de pétrole.",
    // IQ
    "Iraq is located in the Fertile Crescent of western Asia, in the region of ancient Mesopotamia — the 'land between the rivers' of the Tigris and Euphrates — widely regarded as a cradle of civilization, where some of the earliest known writing, law codes and cities emerged. The ancient city of Babylon was one of the ancient world's most magnificent metropolises. Iraq holds the world's fifth-largest proven oil reserves and has extraordinary archaeological heritage including the ancient Sumerian city of Ur.":
      "L’Irak se trouve dans le Croissant fertile, en Asie occidentale, dans l’ancienne Mésopotamie – le « pays entre les fleuves », le Tigre et l’Euphrate –, largement considérée comme un berceau de la civilisation : c’est là que sont apparus certains des plus anciens écrits, codes de lois et villes connus. L’antique Babylone était l’une des métropoles les plus somptueuses du monde antique. L’Irak possède les cinquièmes réserves prouvées de pétrole du monde et un patrimoine archéologique extraordinaire, dont l’ancienne cité sumérienne d’Ur.",
    // IL
    "Israel is a small Middle Eastern country on the eastern shore of the Mediterranean Sea, established in 1948 as the world's only Jewish-majority state and the historical homeland of the Jewish people. Jerusalem, its proclaimed capital, is one of the world's oldest continuously inhabited cities and is sacred to Judaism, Christianity, and Islam. Israel has developed one of the world's most innovative technology sectors, often called 'Silicon Wadi,' with more startup companies per capita than almost any other nation.":
      "Israël est un petit pays du Moyen-Orient, sur la rive est de la Méditerranée, fondé en 1948 ; c’est le seul État au monde à majorité juive et la patrie historique du peuple juif. Jérusalem, sa capitale proclamée, est l’une des plus anciennes villes habitées sans interruption du monde et un lieu sacré pour le judaïsme, le christianisme et l’islam. Israël a développé l’un des secteurs technologiques les plus innovants du monde, souvent surnommé la « Silicon Wadi », avec plus de start-up par habitant que presque tout autre pays.",
    // JO
    "Jordan is a small Arab kingdom in the heart of the Middle East, home to Petra — the ancient Nabataean city carved into rose-red sandstone cliffs — one of the world's most spectacular archaeological sites and one of the New Seven Wonders of the World. The Dead Sea on Jordan's western border is the lowest land on Earth, about 440 meters below sea level and still falling, and its hypersaline waters allow bathers to float effortlessly. Jordan has been a relatively stable center in a volatile region and hosts millions of refugees.":
      "La Jordanie est un petit royaume arabe au cœur du Moyen-Orient, où se trouve Pétra – l’antique cité nabatéenne taillée dans des falaises de grès rose –, l’un des sites archéologiques les plus spectaculaires du monde et l’une des sept nouvelles merveilles du monde. La mer Morte, à la frontière ouest de la Jordanie, est le point le plus bas des terres émergées, à environ 440 mètres sous le niveau de la mer, et elle continue de baisser ; ses eaux très salées permettent de flotter sans effort. La Jordanie est restée un pôle relativement stable dans une région instable et accueille des millions de réfugiés.",
    // KW
    "Kuwait is a small emirate in the northwestern Persian Gulf with some of the world's largest proven oil reserves. It was occupied by Iraq in 1990 and liberated by a US-led coalition in the 1991 Gulf War, an event that shaped modern Middle Eastern geopolitics. Kuwait has used its oil wealth to develop generous social services for its citizens, including free healthcare, education, and no personal income tax.":
      "Le Koweït est un petit émirat situé au nord-ouest du golfe Persique, qui possède certaines des plus grandes réserves prouvées de pétrole du monde. Il a été occupé par l’Irak en 1990, puis libéré par une coalition menée par les États-Unis lors de la guerre du Golfe de 1991, un événement qui a façonné la géopolitique moderne du Moyen-Orient. Le Koweït a utilisé sa richesse pétrolière pour offrir à ses citoyens de généreux services sociaux : santé et éducation gratuites, et aucun impôt sur le revenu.",
    // LB
    "Lebanon is a small country on the eastern Mediterranean coast with an extraordinarily diverse cultural heritage shaped by Phoenician, Greek, Roman, Arab, Crusader, Ottoman, and French influences. Once called the 'Switzerland of the Middle East' for its banking sector and cosmopolitan lifestyle, Beirut was a major regional cultural and commercial center. Lebanon is home to the ancient cedars of Lebanon, celebrated in the Bible and depicted prominently on the national flag and coat of arms.":
      "Le Liban est un petit pays de la côte est de la Méditerranée, au patrimoine culturel extraordinairement varié, façonné par les Phéniciens, les Grecs, les Romains, les Arabes, les croisés, les Ottomans et les Français. On le surnommait autrefois la « Suisse du Moyen-Orient » pour son secteur bancaire et son mode de vie cosmopolite, et Beyrouth était un grand centre culturel et commercial de la région. Le Liban abrite les cèdres millénaires du Liban, célébrés dans la Bible et bien en vue sur son drapeau et ses armoiries.",
    // OM
    "Oman is located on the southeastern corner of the Arabian Peninsula with coastlines on the Arabian Sea and Gulf of Oman, and is one of the oldest independent states in the Arab world with a seafaring and trading tradition stretching back 5,000 years. The Sultan of Oman has historically pursued a carefully balanced foreign policy, maintaining good relations across regional political divides. Oman is known for its beautiful wadis, ancient forts, and frankincense production from the southern Dhofar region.":
      "Oman se trouve à l’extrémité sud-est de la péninsule Arabique, avec des côtes sur la mer d’Arabie et le golfe d’Oman ; c’est l’un des plus anciens États indépendants du monde arabe, avec une tradition maritime et commerciale vieille de 5 000 ans. Le sultan d’Oman a toujours mené une politique étrangère soigneusement équilibrée, en entretenant de bonnes relations par-delà les clivages politiques de la région. Oman est connu pour ses beaux wadis, ses forts anciens et l’encens produit dans la région du Dhofar, au sud.",
    // PS
    "Palestine refers to the Palestinian territories of the West Bank and the Gaza Strip, home to a population of around 5 million Palestinians. The region has deep historical and religious significance to Judaism, Christianity, and Islam — Jerusalem contains some of the most sacred sites for all three faiths. The Palestinian Authority, established following the 1993 Oslo Accords, exercises limited self-governance in parts of the West Bank.":
      "La Palestine désigne les territoires palestiniens de Cisjordanie et de la bande de Gaza, où vivent environ 5 millions de Palestiniens. La région a une profonde importance historique et religieuse pour le judaïsme, le christianisme et l’islam : Jérusalem abrite certains des lieux les plus sacrés de ces trois religions. L’Autorité palestinienne, créée après les accords d’Oslo de 1993, exerce une autonomie limitée sur une partie de la Cisjordanie.",
    // QA
    "Qatar is a small peninsula in the Persian Gulf with one of the world's highest per-capita incomes, driven by its enormous natural gas reserves — the world's third-largest. It is home to Al Jazeera, one of the world's most widely watched international news networks, launched in 1996. Qatar hosted the 2022 FIFA World Cup, becoming the first Arab and Muslim-majority country to host the tournament, a milestone of major cultural significance.":
      "Le Qatar est une petite péninsule du golfe Persique qui a l’un des revenus par habitant les plus élevés du monde, grâce à ses énormes réserves de gaz naturel, les troisièmes du monde. Il abrite Al Jazeera, lancée en 1996, l’une des chaînes d’information internationales les plus regardées du monde. Le Qatar a accueilli la Coupe du monde 2022 : il est ainsi devenu le premier pays arabe et à majorité musulmane à organiser le tournoi, un événement d’une grande portée culturelle.",
    // SA
    "Saudi Arabia is the largest country in the Middle East and the birthplace of Islam, home to its two holiest cities — Mecca and Medina — which together receive millions of Muslim pilgrims every year for the Hajj and Umrah. The country holds the world's second-largest proven oil reserves and is the world's largest oil exporter, making it a central player in global energy markets. Saudi Arabia is governed as an absolute monarchy by the Al Saud royal family and is undergoing significant social and economic reform.":
      "L’Arabie saoudite est le plus grand pays du Moyen-Orient et le berceau de l’islam : elle abrite ses deux villes les plus saintes, La Mecque et Médine, qui accueillent chaque année des millions de pèlerins musulmans pour le hadj et la omra. Le pays possède les deuxièmes réserves prouvées de pétrole du monde et en est le premier exportateur, ce qui en fait un acteur central des marchés mondiaux de l’énergie. L’Arabie saoudite est une monarchie absolue dirigée par la famille royale des Saoud et connaît d’importantes réformes sociales et économiques.",
    // SY
    "Syria is one of the oldest inhabited regions in the world, home to some of humanity's earliest permanent settlements, and Damascus is often cited as the world's oldest continuously inhabited city. The country has extraordinary historical heritage, including the ancient cities of Aleppo, Palmyra, and Bosra, all UNESCO World Heritage Sites. Syria experienced a devastating civil war from 2011 until the fall of Bashar al-Assad in December 2024, which caused immense destruction to its people and to irreplaceable archaeological sites.":
      "La Syrie est l’une des plus anciennes régions habitées du monde, où sont apparus certains des tout premiers villages permanents de l’humanité, et Damas est souvent citée comme la plus ancienne ville habitée sans interruption du monde. Le pays possède un patrimoine historique extraordinaire, dont les cités antiques d’Alep, de Palmyre et de Bosra, toutes inscrites au patrimoine mondial de l’UNESCO. La Syrie a connu une guerre civile dévastatrice de 2011 jusqu’à la chute de Bachar al-Assad, en décembre 2024 ; elle a causé d’immenses souffrances à sa population et des destructions irréparables sur des sites archéologiques.",
    // TR
    "Turkey is a transcontinental country bridging Europe and Asia, with most of its territory on the Anatolian Peninsula. Istanbul, its largest city, was historically known as Constantinople and served as the imperial capital of both the Byzantine and Ottoman Empires for over a millennium. Turkey is home to extraordinary natural and archaeological wonders including Cappadocia's surreal rock formations, the ancient Greek city of Ephesus, and the Hagia Sophia.":
      "La Turquie est un pays transcontinental à cheval sur l’Europe et l’Asie, dont la plus grande partie du territoire se trouve sur la péninsule anatolienne. Istanbul, sa plus grande ville, autrefois appelée Constantinople, a été la capitale impériale des Empires byzantin et ottoman pendant plus d’un millénaire. La Turquie abrite des merveilles naturelles et archéologiques extraordinaires, comme les étonnantes formations rocheuses de Cappadoce, l’ancienne cité grecque d’Éphèse et Sainte-Sophie.",
    // AE
    "The United Arab Emirates is a federation of seven emirates on the southeastern Arabian Peninsula that has transformed from a collection of small fishing and pearl-diving communities into one of the world's wealthiest nations in barely five decades, driven by oil revenues and economic diversification. Dubai is home to the Burj Khalifa, the world's tallest building, and has become a global hub for aviation, finance, tourism, and international business. Abu Dhabi, the capital emirate, holds the majority of the federation's oil wealth.":
      "Les Émirats arabes unis sont une fédération de sept émirats du sud-est de la péninsule Arabique qui, en à peine cinq décennies, sont passés d’un ensemble de petites communautés de pêcheurs et de pêcheurs de perles à l’un des pays les plus riches du monde, grâce aux revenus du pétrole et à la diversification de l’économie. Dubaï abrite la tour Burj Khalifa, le plus haut gratte-ciel du monde, et est devenue une plaque tournante mondiale du transport aérien, de la finance, du tourisme et des affaires internationales. Abou Dhabi, l’émirat où se trouve la capitale, détient la majeure partie de la richesse pétrolière de la fédération.",
    // YE
    "Yemen is located at the southern tip of the Arabian Peninsula where the Red Sea meets the Gulf of Aden, and is home to some of the Arabian Peninsula's oldest human settlements. The ancient city of Sana'a, the capital, features distinctive tower houses decorated with geometric plasterwork and is a UNESCO World Heritage Site. Yemen is one of the Arab world's poorest nations and the island of Socotra — part of Yemen — is sometimes called the 'Galápagos of the Indian Ocean' for its extraordinary endemic biodiversity.":
      "Le Yémen se trouve à l’extrémité sud de la péninsule Arabique, là où la mer Rouge rejoint le golfe d’Aden, et abrite certains des plus anciens peuplements humains de la péninsule. L’ancienne ville de Sanaa, la capitale, est célèbre pour ses maisons-tours ornées de motifs géométriques en plâtre et est inscrite au patrimoine mondial de l’UNESCO. Le Yémen est l’un des pays les plus pauvres du monde arabe, et l’île de Socotra, qui lui appartient, est parfois surnommée les « Galápagos de l’océan Indien » pour son extraordinaire biodiversité endémique.",
    // AG
    "Antigua and Barbuda is a twin-island Caribbean nation said to have 365 beaches — one for each day of the year — and for hosting Antigua Sailing Week, one of the world's most celebrated regattas. The island of Antigua was a major British Royal Navy base in the 18th century, with English Harbour preserving the historic dockyard where Admiral Horatio Nelson was stationed. The country gained independence from Britain in 1981.":
      "Antigua-et-Barbuda, État caribéen formé de deux îles, compterait 365 plages – une pour chaque jour de l’année – et accueille l’Antigua Sailing Week, l’une des régates les plus célèbres du monde. Au XVIIIe siècle, l’île d’Antigua était une grande base de la Royal Navy britannique, et English Harbour conserve le chantier naval historique où l’amiral Horatio Nelson a été en poste. Le pays a obtenu son indépendance du Royaume-Uni en 1981.",
    // AR
    "Argentina is the second-largest country in South America, stretching from the subtropical north down to sub-Antarctic Patagonia and Tierra del Fuego. Buenos Aires, the capital, is a cosmopolitan city strongly influenced by European immigration and known for its tango music and dance, vibrant cultural scene, and world-class restaurants. Argentina has won the FIFA World Cup three times and produced celebrated writers including Jorge Luis Borges.":
      "L’Argentine est le deuxième plus grand pays d’Amérique du Sud ; elle s’étend du nord subtropical jusqu’à la Patagonie subantarctique et à la Terre de Feu. Buenos Aires, la capitale, est une ville cosmopolite fortement marquée par l’immigration européenne, connue pour le tango, musique et danse, sa scène culturelle foisonnante et ses restaurants de haut niveau. L’Argentine a remporté trois fois la Coupe du monde et a vu naître de grands écrivains, dont Jorge Luis Borges.",
    // BS
    "The Bahamas is an archipelago of about 700 islands and 2,400 cays in the Atlantic Ocean north of Cuba, and is the site of Christopher Columbus's first landfall in the Americas on October 12, 1492. Today the Bahamas is one of the Caribbean's most prosperous nations, with tourism and offshore financial services as its main economic pillars. Its turquoise waters, coral reefs, and marine life make it a world-class scuba diving and sailing destination.":
      "Les Bahamas sont un archipel d’environ 700 îles et 2 400 cayes de l’océan Atlantique, au nord de Cuba ; c’est là que Christophe Colomb a touché terre pour la première fois en Amérique, le 12 octobre 1492. Aujourd’hui, les Bahamas comptent parmi les pays les plus prospères des Caraïbes, grâce au tourisme et aux services financiers offshore, les deux piliers de leur économie. Leurs eaux turquoise, leurs récifs coralliens et leur faune marine en font une destination de premier plan pour la plongée et la voile.",
    // BB
    "Barbados is the easternmost island in the Caribbean and is widely credited as the birthplace of rum — production from molasses began on Barbadian sugar plantations in the 17th century. The island was continuously under British rule from 1625 until independence in 1966, making it one of the most stable British colonial territories. In 2021, Barbados transitioned from a constitutional monarchy to a republic, with Rihanna — its most famous daughter — named a National Hero.":
      "La Barbade est l’île la plus orientale des Caraïbes et passe pour le berceau du rhum : sa production à partir de la mélasse a commencé au XVIIe siècle dans les plantations de canne à sucre de l’île. L’île est restée sans interruption sous domination britannique de 1625 jusqu’à son indépendance en 1966, ce qui en fait l’une des colonies britanniques les plus stables. En 2021, la Barbade est passée de la monarchie constitutionnelle à la république, et Rihanna, sa plus célèbre enfant, a été proclamée héroïne nationale.",
    // BZ
    "Belize is the only Central American country with English as its official language and has extraordinary natural and cultural heritage. The Mesoamerican Barrier Reef, the second-longest coral reef in the world, runs along its entire Caribbean coastline. Belize also contains a remarkable concentration of ancient Maya sites scattered throughout its jungles, including the great city of Caracol, and gained independence from Britain (as British Honduras) in 1981.":
      "Le Belize est le seul pays d’Amérique centrale dont la langue officielle est l’anglais, et il possède un patrimoine naturel et culturel extraordinaire. Le récif mésoaméricain, deuxième plus longue barrière de corail du monde, longe toute sa côte caribéenne. Le Belize compte aussi une remarquable concentration de sites mayas anciens, disséminés dans la jungle, dont la grande cité de Caracol. Ancien Honduras britannique, il a obtenu son indépendance du Royaume-Uni en 1981.",
    // BO
    "Bolivia is a landlocked South American country with one of the world's highest and most isolated seats of government — La Paz, the administrative capital, sits at over 3,600 meters above sea level. The country has the world's largest salt flat, Salar de Uyuni (10,582 sq km), which becomes the world's largest natural mirror when flooded with a thin film of water. Bolivia also holds the world's largest known lithium resources, a metal critical for electric vehicle batteries.":
      "La Bolivie est un pays enclavé d’Amérique du Sud dont le siège du gouvernement est l’un des plus élevés et des plus isolés du monde : La Paz, la capitale administrative, se trouve à plus de 3 600 mètres d’altitude. Le pays possède le plus grand désert de sel du monde, le salar d’Uyuni (10 582 km²), qui devient le plus grand miroir naturel du monde quand une fine pellicule d’eau le recouvre. La Bolivie détient aussi les plus grandes ressources connues de lithium au monde, un métal essentiel aux batteries des voitures électriques.",
    // BR
    "Brazil is the largest country in South America and the fifth-largest in the world, home to the Amazon Rainforest — the world's largest tropical rainforest — which contains roughly 10% of all species on Earth. Brazil has one of the world's most diverse populations, shaped by Indigenous, African, Portuguese, and subsequent immigrant heritage from around the world. It is renowned for its Carnival festival, passionate football culture, and the music genres of samba and bossa nova.":
      "Le Brésil est le plus grand pays d’Amérique du Sud et le cinquième du monde ; il abrite la forêt amazonienne – la plus grande forêt tropicale du monde –, qui concentre environ 10 % de toutes les espèces de la planète. Le Brésil a l’une des populations les plus diverses du monde, façonnée par les héritages autochtones, africains et portugais, puis par des immigrants venus du monde entier. Il est célèbre pour son carnaval, sa passion du football et ses genres musicaux, la samba et la bossa nova.",
    // CA
    "Canada is the second-largest country in the world by total area, spanning six time zones from the Atlantic to the Pacific to the Arctic Ocean. It is a bilingual nation with English and French as official languages, reflecting its complex colonial history and the distinct heritage of its Francophone population, particularly in Quebec. Canada is known for its vast and diverse natural landscapes, multicultural cities, and a universal healthcare system.":
      "Le Canada est le deuxième plus grand pays du monde par sa superficie totale ; il s’étend sur six fuseaux horaires, de l’Atlantique au Pacifique et jusqu’à l’océan Arctique. C’est un pays bilingue, qui a l’anglais et le français pour langues officielles, reflet de son histoire coloniale complexe et de l’héritage propre de sa population francophone, notamment au Québec. Le Canada est connu pour ses paysages naturels immenses et variés, ses villes multiculturelles et son système de santé universel.",
    // CL
    "Chile is a long, narrow country stretching approximately 4,300 kilometers along South America's western coast, from the world's driest non-polar desert in the north to Patagonian glaciers and Cape Horn in the south. The Atacama Desert in northern Chile is so dry that in some areas no rainfall has ever been recorded. Easter Island (Rapa Nui), famous for its mysterious moai statues carved by the Rapa Nui people, is a Chilean Pacific territory.":
      "Le Chili est un pays long et étroit qui s’étire sur environ 4 300 kilomètres le long de la côte ouest de l’Amérique du Sud, du désert non polaire le plus sec du monde, au nord, jusqu’aux glaciers de Patagonie et au cap Horn, au sud. Le désert d’Atacama, dans le nord du Chili, est si sec que dans certaines zones, on n’y a jamais enregistré la moindre pluie. L’île de Pâques (Rapa Nui), célèbre pour ses mystérieuses statues moaï sculptées par le peuple rapanui, est un territoire chilien du Pacifique.",
    // CO
    "Colombia is the only South American country with coastlines on both the Caribbean Sea and the Pacific Ocean, situated in the continent's northwestern corner. It is the world's top producer of emeralds and also produces significant coal, oil, and the world-famous Colombian coffee. Colombia has more bird species (over 1,900) than any other country on Earth, making it a premier destination for birdwatchers.":
      "La Colombie, à l’angle nord-ouest du continent, est le seul pays d’Amérique du Sud bordé à la fois par la mer des Caraïbes et par l’océan Pacifique. C’est le premier producteur mondial d’émeraudes, et elle produit aussi beaucoup de charbon, de pétrole et le célèbre café colombien. La Colombie compte plus d’espèces d’oiseaux (plus de 1 900) que tout autre pays sur Terre, ce qui en fait une destination de choix pour les ornithologues amateurs.",
    // CR
    "Costa Rica is a Central American country celebrated for its pioneering environmental policies and extraordinary biodiversity, protecting more than 25% of its territory in national parks, wildlife refuges, and biological reserves. It abolished its military in 1948 and has since channeled resources into education and healthcare. Costa Rica generates the vast majority of its electricity from renewable sources, primarily hydropower, wind, and geothermal energy from its chain of active volcanoes.":
      "Le Costa Rica est un pays d’Amérique centrale réputé pour ses politiques environnementales pionnières et sa biodiversité extraordinaire : il protège plus de 25 % de son territoire dans des parcs nationaux, des refuges de faune et des réserves biologiques. Il a aboli son armée en 1948 et a depuis consacré ses ressources à l’éducation et à la santé. Le Costa Rica produit l’immense majorité de son électricité à partir de sources renouvelables, surtout l’hydroélectricité, l’éolien et la géothermie tirée de sa chaîne de volcans actifs.",
    // CU
    "Cuba is the largest island in the Caribbean Sea, known internationally for its preserved classic American cars from the 1950s, hand-rolled cigars, rum, and vibrant music and dance traditions including salsa, son cubano, and mambo. The country has been governed by a communist government since the Cuban Revolution of 1959. Despite economic challenges, Cuba has an unusually high number of doctors per capita and has developed a significant pharmaceutical and medical biotechnology sector.":
      "Cuba est la plus grande île de la mer des Caraïbes, connue dans le monde entier pour ses voitures américaines des années 1950 toujours en circulation, ses cigares roulés à la main, son rhum et ses musiques et danses pleines de vie, comme la salsa, le son cubain et le mambo. Le pays est dirigé par un gouvernement communiste depuis la révolution cubaine de 1959. Malgré ses difficultés économiques, Cuba compte un nombre de médecins par habitant exceptionnellement élevé et a développé un important secteur pharmaceutique et de biotechnologies médicales.",
    // DM
    "Dominica is known as the 'Nature Isle of the Caribbean' for its lush, volcanic landscape, hot springs, and some of the last well-preserved primary rainforest in the Eastern Caribbean. Not to be confused with the Dominican Republic, Dominica is home to the Kalinago people — descendants of the island's pre-Columbian inhabitants — who maintain their own territory on the island's eastern coast. The island has a growing eco-tourism industry.":
      "La Dominique est surnommée « l’île nature des Caraïbes » pour ses paysages volcaniques luxuriants, ses sources chaudes et certaines des dernières forêts tropicales primaires bien préservées de la Caraïbe orientale. À ne pas confondre avec la République dominicaine, la Dominique abrite le peuple kalinago, descendant des habitants précolombiens de l’île, qui dispose de son propre territoire sur la côte est. L’écotourisme y est en plein essor.",
    // DO
    "The Dominican Republic shares the island of Hispaniola with Haiti and its capital, Santo Domingo, founded by Bartholomew Columbus in 1496, is the oldest continuously inhabited European settlement in the Americas. It is the most visited country in the Caribbean, with large resort areas along its northern and eastern coasts. Santo Domingo is home to the Cathedral of Santa María la Menor (1512), the oldest cathedral in the Americas.":
      "La République dominicaine partage l’île d’Hispaniola avec Haïti ; sa capitale, Saint-Domingue, fondée par Barthélemy Colomb en 1496, est le plus ancien établissement européen habité sans interruption des Amériques. C’est le pays le plus visité des Caraïbes, avec de grandes zones de complexes hôteliers sur ses côtes nord et est. Saint-Domingue abrite la cathédrale Santa María la Menor (1512), la plus ancienne cathédrale des Amériques.",
    // EC
    "Ecuador is a small country on South America's northwestern coast named after the equator that runs through its territory. It is considered one of the world's most biodiverse countries by land area, and the Galápagos Islands — an Ecuadorian archipelago 1,000 kilometers offshore — are where Charles Darwin developed key insights that led to his theory of natural selection. Ecuador was the first country to enshrine the legal rights of nature in its national constitution, in 2008.":
      "L’Équateur est un petit pays de la côte nord-ouest de l’Amérique du Sud, qui doit son nom à l’équateur qui traverse son territoire. Il est considéré comme l’un des pays les plus riches en biodiversité au monde par rapport à sa superficie, et c’est dans les îles Galápagos – un archipel équatorien situé à 1 000 kilomètres des côtes – que Charles Darwin a eu des intuitions clés qui l’ont conduit à sa théorie de la sélection naturelle. En 2008, l’Équateur a été le premier pays à inscrire les droits de la nature dans sa Constitution.",
    // SV
    "El Salvador is the smallest and most densely populated country in Central America and the only one without a Caribbean coastline. It is known for its surf culture along the Pacific coast, the ancient Maya village of Joya de Cerén (preserved by volcanic ash and called the 'Pompeii of the Americas'), and its chain of active volcanoes. El Salvador became the first country in the world to adopt Bitcoin as legal tender in 2021, though it dropped that status in 2025.":
      "Le Salvador est le plus petit et le plus densément peuplé des pays d’Amérique centrale, et le seul sans côte sur la mer des Caraïbes. Il est connu pour sa culture du surf sur la côte pacifique, l’ancien village maya de Joya de Cerén (préservé par les cendres volcaniques et surnommé la « Pompéi des Amériques ») et sa chaîne de volcans actifs. En 2021, le Salvador est devenu le premier pays au monde à faire du bitcoin une monnaie légale, avant de lui retirer ce statut en 2025.",
    // GD
    "Grenada, the 'Spice Isle,' is famous for its nutmeg and mace, along with cinnamon, cloves, and ginger. This small Caribbean island gained independence from Britain in 1974. St George's, the capital, with its horseshoe-shaped harbor ringed by colorful colonial buildings and overlooked by a French fort, is widely considered one of the most beautiful harbor towns in the Caribbean.":
      "La Grenade, surnommée « l’île aux épices », est célèbre pour sa noix de muscade et son macis, ainsi que pour sa cannelle, ses clous de girofle et son gingembre. Cette petite île des Caraïbes a obtenu son indépendance du Royaume-Uni en 1974. Saint George’s, la capitale, avec son port en fer à cheval entouré de bâtiments coloniaux colorés et dominé par un fort français, est souvent considérée comme l’une des plus belles villes portuaires des Caraïbes.",
    // GT
    "Guatemala is the most populous country in Central America and was the heartland of the ancient Maya civilization, which built cities with sophisticated astronomical observatories and developed one of the few fully developed writing systems in the pre-Columbian Americas. The Maya Long Count calendar, whose great cycle ended in December 2012, attracted global attention that year. The colonial capital Antigua Guatemala is a UNESCO World Heritage Site.":
      "Le Guatemala est le pays le plus peuplé d’Amérique centrale et fut le cœur de l’ancienne civilisation maya, qui a bâti des villes dotées d’observatoires astronomiques perfectionnés et mis au point l’un des rares systèmes d’écriture complets de l’Amérique précolombienne. Le calendrier maya du compte long, dont le grand cycle s’est achevé en décembre 2012, a attiré l’attention du monde entier cette année-là. L’ancienne capitale coloniale, Antigua Guatemala, est inscrite au patrimoine mondial de l’UNESCO.",
    // GY
    "Guyana is the only English-speaking country in South America, sharing borders with Venezuela, Brazil, and Suriname, and was formerly British Guiana before independence in 1966. More than 80% of its territory is covered by tropical rainforest, among the most intact in South America. The discovery of major offshore oil reserves in 2015 has made Guyana one of the world's fastest-growing economies.":
      "Le Guyana est le seul pays anglophone d’Amérique du Sud ; voisin du Venezuela, du Brésil et du Suriname, il s’appelait la Guyane britannique avant son indépendance en 1966. Plus de 80 % de son territoire est couvert de forêt tropicale, l’une des mieux préservées d’Amérique du Sud. La découverte d’importantes réserves de pétrole en mer en 2015 a fait du Guyana l’une des économies à la croissance la plus rapide du monde.",
    // HT
    "Haiti occupies the western third of Hispaniola in the Caribbean and in 1804 became the first Black republic in the world and the first nation established through a successful slave revolt — the Haitian Revolution inspired abolitionists worldwide. Haiti has a rich culture deeply connected to West African traditions, with Haitian Creole spoken nationwide and Vodou practiced alongside Roman Catholicism. Despite significant challenges, it has a vibrant artistic tradition including internationally recognized painting and sculpture.":
      "Haïti occupe le tiers ouest de l’île d’Hispaniola, dans les Caraïbes ; en 1804, elle est devenue la première république noire du monde et le premier pays né d’une révolte d’esclaves victorieuse – la révolution haïtienne a inspiré les abolitionnistes du monde entier. Haïti possède une riche culture, profondément liée aux traditions d’Afrique de l’Ouest : le créole haïtien est parlé dans tout le pays, et le vaudou est pratiqué aux côtés du catholicisme. Malgré d’importantes difficultés, le pays a une tradition artistique très vivante, avec une peinture et une sculpture reconnues dans le monde entier.",
    // HN
    "Honduras is a Central American country with coastlines on the Caribbean Sea and the Pacific, home to Copán — one of the most important archaeological sites of the ancient Maya, known for its elaborately carved stelae and hieroglyphic stairway. The Bay Islands off the Caribbean coast are renowned for scuba diving due to their position on the Mesoamerican Barrier Reef. Honduras is one of Central America's most biodiverse countries.":
      "Le Honduras est un pays d’Amérique centrale bordé par la mer des Caraïbes et par le Pacifique ; il abrite Copán, l’un des sites archéologiques les plus importants de la civilisation maya, connu pour ses stèles finement sculptées et son escalier hiéroglyphique. Les îles de la Baie, au large de la côte caribéenne, sont réputées pour la plongée, car elles se trouvent sur le récif mésoaméricain. Le Honduras est l’un des pays les plus riches en biodiversité d’Amérique centrale.",
    // JM
    "Jamaica is a small Caribbean island that has had a cultural influence on the world far exceeding its size. It is the birthplace of reggae music, popularized globally by Bob Marley, and of Rastafarianism. Jamaica has produced some of history's greatest sprinters, including Usain Bolt who set world records at the 2009 World Championships, and gained independence from Britain in 1962. The island is known for its Blue Mountains, vibrant markets, and jerk cuisine.":
      "La Jamaïque est une petite île des Caraïbes dont l’influence culturelle sur le monde dépasse de loin sa taille. C’est le berceau du reggae, popularisé dans le monde entier par Bob Marley, et du mouvement rastafari. La Jamaïque a produit certains des plus grands sprinteurs de l’histoire, dont Usain Bolt, qui a battu des records du monde aux Championnats du monde de 2009, et elle a obtenu son indépendance du Royaume-Uni en 1962. L’île est connue pour ses Blue Mountains, ses marchés animés et sa cuisine jerk.",
    // MX
    "Mexico is one of the world's largest countries by area, located in southern North America, and Mexico City — built on the ancient Aztec capital Tenochtitlan — is one of the Western Hemisphere's largest and most historic cities. Mexico was the center of major pre-Columbian civilizations including the Aztec Empire and the Maya, and today is the world's largest silver producer. Its culinary tradition has been recognized by UNESCO as Intangible Cultural Heritage of Humanity.":
      "Le Mexique, dans le sud de l’Amérique du Nord, est l’un des plus grands pays du monde par sa superficie, et Mexico – bâtie sur l’ancienne capitale aztèque, Tenochtitlan – est l’une des villes les plus grandes et les plus chargées d’histoire de l’hémisphère occidental. Le Mexique a été le centre de grandes civilisations précolombiennes, dont l’Empire aztèque et les Mayas, et c’est aujourd’hui le premier producteur mondial d’argent. Sa tradition culinaire est inscrite par l’UNESCO au patrimoine culturel immatériel de l’humanité.",
    // NI
    "Nicaragua is the largest country in Central America by area, known as the 'Land of Lakes and Volcanoes' for its dramatic landscape. Lake Nicaragua is famous for its bull sharks, which swim up the San Juan River from the Caribbean Sea, leaping its rapids like salmon. Nicaragua gained independence from Spain in 1821 and was the site of significant revolutionary conflict in the late 1970s and 1980s.":
      "Le Nicaragua est le plus grand pays d’Amérique centrale par sa superficie ; on le surnomme le « pays des lacs et des volcans » pour ses paysages spectaculaires. Le lac Nicaragua est célèbre pour ses requins-bouledogues, qui remontent le río San Juan depuis la mer des Caraïbes en sautant ses rapides comme des saumons. Le Nicaragua a obtenu son indépendance de l’Espagne en 1821 et a été le théâtre d’importants conflits révolutionnaires à la fin des années 1970 et dans les années 1980.",
    // PA
    "Panama is located at the narrow isthmus connecting North and South America and is home to the Panama Canal, one of the world's most important engineering achievements, connecting the Pacific and Atlantic Oceans and handling around 5% of global trade. The canal was completed in 1914 and transferred to Panamanian sovereignty in 1999. Panama has extraordinary biodiversity, with more bird species than the continental United States and Canada combined.":
      "Le Panama se trouve sur l’étroit isthme qui relie l’Amérique du Nord à l’Amérique du Sud ; il abrite le canal de Panama, l’une des plus grandes prouesses d’ingénierie du monde, qui relie les océans Pacifique et Atlantique et voit passer environ 5 % du commerce mondial. Le canal a été achevé en 1914 et placé sous souveraineté panaméenne en 1999. Le Panama possède une biodiversité extraordinaire, avec plus d’espèces d’oiseaux que les États-Unis continentaux et le Canada réunis.",
    // PY
    "Paraguay is a landlocked South American country bordered by Argentina, Brazil, and Bolivia, and is one of only two landlocked countries on the continent. Despite its landlocked status, it is a major electricity exporter from the Itaipú Dam, one of the world's largest hydroelectric power plants. Paraguay is notable for being the only country in the Americas where most of the population speaks an indigenous language, Guaraní, which is official alongside Spanish.":
      "Le Paraguay est un pays enclavé d’Amérique du Sud, voisin de l’Argentine, du Brésil et de la Bolivie, et l’un des deux seuls pays du continent sans accès à la mer. Malgré cela, il exporte beaucoup d’électricité grâce au barrage d’Itaipú, l’une des plus grandes centrales hydroélectriques du monde. Le Paraguay se distingue comme le seul pays des Amériques où la majorité de la population parle une langue autochtone, le guarani, langue officielle aux côtés de l’espagnol.",
    // PE
    "Peru is located in western South America and was the center of the Inca Empire, the largest empire in pre-Columbian America, which at its peak stretched from present-day Colombia to Chile. Machu Picchu, the 15th-century Inca citadel perched at 2,430 meters in the Andes, is one of the world's most visited and photographed archaeological sites. Peru has extraordinary ecological diversity spanning the Andes mountains, the Amazon jungle (covering over 60% of the country), and a coastal desert.":
      "Le Pérou, dans l’ouest de l’Amérique du Sud, a été le centre de l’Empire inca, le plus vaste empire de l’Amérique précolombienne, qui s’étendait à son apogée de l’actuelle Colombie jusqu’au Chili. Le Machu Picchu, citadelle inca du XVe siècle perchée à 2 430 mètres dans les Andes, est l’un des sites archéologiques les plus visités et les plus photographiés du monde. Le Pérou possède une diversité écologique extraordinaire, entre la cordillère des Andes, la forêt amazonienne (qui couvre plus de 60 % du pays) et un désert côtier.",
    // KN
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere by both area and population, a twin-island Caribbean nation in the Lesser Antilles. Saint Kitts was Britain's first Caribbean colony, established in 1623, and served as the base for subsequent colonization of other islands. The country gained independence in 1983 and Brimstone Hill Fortress — a UNESCO World Heritage Site — stands as an impressive reminder of the colonial era.":
      "Saint-Christophe-et-Niévès est le plus petit État souverain de l’hémisphère occidental, tant par la superficie que par la population : un pays formé de deux îles, dans les Petites Antilles. Saint-Christophe (Saint Kitts) a été la première colonie britannique des Caraïbes, fondée en 1623, et a servi de base à la colonisation d’autres îles. Le pays a obtenu son indépendance en 1983, et la forteresse de Brimstone Hill, inscrite au patrimoine mondial de l’UNESCO, rappelle de façon impressionnante l’époque coloniale.",
    // LC
    "Saint Lucia is a Caribbean island nation sometimes called 'Helen of the West Indies' because it was fought over so intensely that it changed hands between Britain and France fourteen times. The Pitons — two dramatic volcanic spires rising from the sea on the island's southwestern coast — are a UNESCO World Heritage Site. Saint Lucia is known for its rum production, jazz festival, and one of the highest densities of Nobel Prize winners per capita of any country in the world.":
      "Sainte-Lucie, État insulaire des Caraïbes, est parfois surnommée « l’Hélène des Antilles » : on se l’est disputée si âprement qu’elle a changé quatorze fois de mains entre la Grande-Bretagne et la France. Les Pitons – deux spectaculaires pics volcaniques qui surgissent de la mer sur la côte sud-ouest de l’île – sont inscrits au patrimoine mondial de l’UNESCO. Sainte-Lucie est connue pour son rhum, son festival de jazz et l’une des plus fortes proportions de lauréats du prix Nobel par habitant au monde.",
    // VC
    "Saint Vincent and the Grenadines is a Caribbean island nation consisting of the main island of Saint Vincent and 32 smaller Grenadine islands and cays. The Grenadines — including Bequia and the Tobago Cays — are among the Caribbean's most sought-after sailing destinations. Saint Vincent is home to La Soufrière, an active volcano that erupted dramatically in 2021, and is one of the Caribbean's leading producers of arrowroot.":
      "Saint-Vincent-et-les-Grenadines est un État insulaire des Caraïbes formé de l’île principale de Saint-Vincent et de 32 îles et cayes plus petites, les Grenadines. Les Grenadines – dont Bequia et les Tobago Cays – comptent parmi les destinations de voile les plus prisées des Caraïbes. Saint-Vincent abrite la Soufrière, un volcan actif qui est entré en éruption de façon spectaculaire en 2021, et l’île est l’un des premiers producteurs d’arrow-root des Caraïbes.",
    // SR
    "Suriname is the smallest sovereign country in South America by area and the only South American country where Dutch is the official language, a legacy of its colonial history as Dutch Guiana. More than 90% of its territory is covered by tropical rainforest, one of the most intact such ecosystems in the world. Paramaribo, the capital, has a historic inner city of Dutch colonial wooden architecture that is a UNESCO World Heritage Site.":
      "Le Suriname est le plus petit pays souverain d’Amérique du Sud par sa superficie et le seul du continent dont la langue officielle est le néerlandais, héritage de son passé colonial de Guyane néerlandaise. Plus de 90 % de son territoire est couvert de forêt tropicale, l’un des écosystèmes de ce type les mieux préservés du monde. Paramaribo, la capitale, possède un centre historique aux bâtiments coloniaux néerlandais en bois, inscrit au patrimoine mondial de l’UNESCO.",
    // TT
    "Trinidad and Tobago is a twin-island Caribbean nation just off the northeastern coast of Venezuela and is the birthplace of two distinctive cultural contributions. Trinidad is the origin of the steelpan, the national instrument developed in the 1930s and 1940s from oil drums. It is also the birthplace of Caribbean Carnival as it developed, with Trinidad's annual Carnival renowned worldwide for its elaborate masquerade bands and calypso and soca music.":
      "Trinité-et-Tobago est un État caribéen formé de deux îles, tout près de la côte nord-est du Venezuela, et le berceau de deux apports culturels singuliers. C’est à Trinité qu’est né le steelpan, l’instrument national, mis au point dans les années 1930 et 1940 à partir de bidons de pétrole. Trinité est aussi le berceau du carnaval caribéen tel qu’il s’est développé : son carnaval annuel est réputé dans le monde entier pour ses somptueux groupes costumés et ses musiques calypso et soca.",
    // US
    "The United States of America is the world's third- or fourth-largest country by area, depending on how it is measured, and the third-most-populous, a federal republic of 50 states that declared independence from Britain in 1776. It has been the world's largest economy for over a century and has dominated global political, military, and cultural influence in the modern era. The United States has made profound contributions to global science, technology, literature, music, and film, and hosts the world's most prestigious universities and research institutions.":
      "Les États-Unis d’Amérique sont le troisième ou le quatrième plus grand pays du monde par la superficie, selon le mode de calcul, et le troisième plus peuplé : une république fédérale de 50 États, qui a proclamé son indépendance vis-à-vis de la Grande-Bretagne en 1776. Ils sont la première économie mondiale depuis plus d’un siècle et dominent la scène politique, militaire et culturelle mondiale à l’époque moderne. Les États-Unis ont apporté des contributions majeures à la science, à la technologie, à la littérature, à la musique et au cinéma, et accueillent les universités et les instituts de recherche les plus prestigieux du monde.",
    // UY
    "Uruguay is the second-smallest country in South America and is regularly ranked among Latin America's most democratic, transparent, and socially progressive nations. It legalized same-sex marriage in 2013, three years after Argentina, and was the first country in the world to fully legalize recreational cannabis (2013). Uruguay has a strong tradition of public education dating to the 19th century and a high level of human development relative to its regional neighbors.":
      "L’Uruguay est le deuxième plus petit pays d’Amérique du Sud et figure régulièrement parmi les pays d’Amérique latine les plus démocratiques, les plus transparents et les plus progressistes sur le plan social. Il a légalisé le mariage entre personnes de même sexe en 2013, trois ans après l’Argentine, et a été le premier pays au monde à légaliser entièrement le cannabis récréatif (2013). L’Uruguay a une solide tradition d’éducation publique qui remonte au XIXe siècle et un niveau de développement humain élevé par rapport à ses voisins.",
    // VE
    "Venezuela is located on the northern coast of South America and has the world's largest proven oil reserves, though managing this wealth has been a central challenge throughout its modern history. The country is home to Angel Falls (Salto Ángel), the world's highest uninterrupted waterfall at 979 meters, located in the Canaima National Park in the tepui highlands. Venezuela has an extraordinary ecological range encompassing the Andes, the Orinoco River delta, Caribbean beaches, and the unique table-top tepui mountains.":
      "Le Venezuela, sur la côte nord de l’Amérique du Sud, possède les plus grandes réserves prouvées de pétrole du monde, même si la gestion de cette richesse a été un défi constant tout au long de son histoire moderne. Le pays abrite le Salto Ángel, la plus haute chute d’eau ininterrompue du monde (979 mètres), dans le parc national Canaima, au cœur des hauts plateaux des tepuys. Le Venezuela offre une palette écologique extraordinaire : les Andes, le delta de l’Orénoque, des plages caribéennes et les étonnantes montagnes tabulaires que sont les tepuys.",
    // AU
    "Australia is the world's sixth-largest country by area and the only nation that covers a whole continental mainland, a vast land with ecological diversity from tropical rainforests to scorching deserts to temperate forests. It is home to unique wildlife such as kangaroos, koalas and wombats, and to the platypus and echidnas, the world's only egg-laying mammals. The Great Barrier Reef, stretching 2,300 kilometers along the Queensland coast, is the world's largest coral reef system.":
      "L’Australie est le sixième plus grand pays du monde par sa superficie et le seul qui occupe tout un continent ; c’est un immense territoire d’une grande diversité écologique, des forêts tropicales humides aux déserts brûlants en passant par les forêts tempérées. Elle abrite une faune unique, comme les kangourous, les koalas et les wombats, ainsi que l’ornithorynque et les échidnés, les seuls mammifères au monde qui pondent des œufs. La Grande Barrière de corail, qui s’étend sur 2 300 kilomètres le long de la côte du Queensland, est le plus grand système de récifs coralliens du monde.",
    // FJ
    "Fiji is a South Pacific archipelago of more than 330 islands, of which about 110 are permanently inhabited, located northeast of New Zealand. The country is known for its crystal-clear lagoons, vibrant coral reefs, and a culture of warm hospitality centered around the greeting 'bula' (life, health, and happiness). Fiji has a diverse population of indigenous Fijians and Indo-Fijians descended from laborers brought by British colonial authorities, and has been independent since 1970.":
      "Les Fidji sont un archipel du Pacifique Sud de plus de 330 îles, dont environ 110 sont habitées en permanence, situé au nord-est de la Nouvelle-Zélande. Le pays est connu pour ses lagons cristallins, ses récifs coralliens éclatants et une culture de l’accueil chaleureux, résumée par la salutation « bula » (la vie, la santé et le bonheur). Les Fidji ont une population diverse, composée de Fidjiens autochtones et d’Indo-Fidjiens, descendants de travailleurs amenés par les autorités coloniales britanniques, et sont indépendantes depuis 1970.",
    // KI
    "Kiribati (pronounced 'Kiribas') is a Pacific island nation spanning three island groups across the central Pacific and is the world's only country to straddle all four hemispheres — north, south, east, and west. Its 32 atolls and one raised coral island are spread across an ocean area larger than India. Kiribati faces an existential threat from rising sea levels, with most of its land just one to two meters above sea level.":
      "Les Kiribati (prononcer « Kiribass ») sont un État insulaire formé de trois groupes d’îles dispersés dans le Pacifique central, et le seul pays du monde à s’étendre sur les quatre hémisphères : nord, sud, est et ouest. Leurs 32 atolls et leur île corallienne surélevée sont répartis sur une étendue d’océan plus grande que l’Inde. Les Kiribati sont menacées dans leur existence même par la montée des eaux : la plupart de leurs terres ne s’élèvent qu’à un ou deux mètres au-dessus du niveau de la mer.",
    // MH
    "The Marshall Islands is an archipelago of 1,156 islands and islets in the central Pacific and was the site of multiple US nuclear weapons tests from 1946 to 1958, including the Castle Bravo test in 1954 — the largest US nuclear test ever conducted, more than 1,000 times the power of the Hiroshima bomb. The nation gained independence from US administration in 1986. Like Kiribati, the Marshall Islands faces a severe existential threat from rising sea levels.":
      "Les Îles Marshall sont un archipel de 1 156 îles et îlots du Pacifique central ; elles ont été le théâtre de nombreux essais nucléaires américains de 1946 à 1958, dont l’essai Castle Bravo, en 1954, le plus puissant jamais réalisé par les États-Unis, plus de 1 000 fois la puissance de la bombe d’Hiroshima. Le pays s’est affranchi de l’administration américaine en 1986. Comme les Kiribati, les Îles Marshall sont gravement menacées dans leur existence même par la montée des eaux.",
    // FM
    "The Federated States of Micronesia is an island group of 607 islands in the western Pacific, organized into four states: Yap, Chuuk, Pohnpei, and Kosrae. The islands were administered by the United States under a UN Trusteeship until independence in 1986. Micronesia is celebrated for its extraordinary marine biodiversity, particularly the Japanese WWII wrecks in Chuuk Lagoon, which attract scuba divers from around the world.":
      "Les États fédérés de Micronésie forment un ensemble de 607 îles du Pacifique occidental, réparties en quatre États : Yap, Chuuk, Pohnpei et Kosrae. Les îles ont été administrées par les États-Unis dans le cadre d’une tutelle de l’ONU jusqu’à leur indépendance en 1986. La Micronésie est célèbre pour sa biodiversité marine extraordinaire, et surtout pour les épaves japonaises de la Seconde Guerre mondiale du lagon de Chuuk, qui attirent des plongeurs du monde entier.",
    // NR
    "Nauru is the world's smallest island nation, a single oval-shaped island of just 21 square kilometers in the central Pacific, roughly halfway between Hawaii and Australia. In the 1970s, Nauru briefly had one of the world's highest per-capita incomes from phosphate mining, before deposits were exhausted and the island's interior left as a barren, strip-mined landscape. Today Nauru faces significant economic and environmental challenges and has one of the world's highest rates of obesity.":
      "Nauru est le plus petit État insulaire du monde : une seule île ovale de 21 km² à peine, dans le Pacifique central, à peu près à mi-chemin entre Hawaï et l’Australie. Dans les années 1970, grâce à l’extraction du phosphate, Nauru a brièvement eu l’un des revenus par habitant les plus élevés du monde, avant que les gisements ne s’épuisent, laissant l’intérieur de l’île à l’état de paysage stérile, ravagé par les mines à ciel ouvert. Aujourd’hui, Nauru fait face à d’importantes difficultés économiques et environnementales, et son taux d’obésité est l’un des plus élevés du monde.",
    // NZ
    "New Zealand is an island country in the southwestern Pacific known for its dramatic and diverse landscapes of fjords, mountains, volcanoes, beaches, and geothermal areas — landscapes that served as the filming location for the Lord of the Rings trilogy. In 1893 New Zealand became the first self-governing country in the world where all women could vote in parliamentary elections. The indigenous Māori culture, with its haka, whakairo (carving), and te reo Māori language, has a deep and growing influence on national identity.":
      "La Nouvelle-Zélande est un pays insulaire du sud-ouest du Pacifique, connu pour ses paysages spectaculaires et variés – fjords, montagnes, volcans, plages et zones géothermiques –, qui ont servi de décor à la trilogie du Seigneur des anneaux. En 1893, la Nouvelle-Zélande est devenue le premier pays autonome au monde où toutes les femmes pouvaient voter aux élections législatives. La culture maorie, avec son haka, le whakairo (la sculpture) et la langue maorie, le te reo maori, marque de plus en plus profondément l’identité nationale.",
    // PW
    "Palau is an archipelago of about 340 islands in the western Pacific, home to some of the world's most pristine marine ecosystems. Jellyfish Lake, where millions of golden jellyfish, with no predators to fend off, evolved stings too mild for people to notice, is one of Palau's most famous attractions. Palau gained independence from US administration in 1994 and has established some of the Pacific's strictest marine protection zones.":
      "Les Palaos sont un archipel d’environ 340 îles du Pacifique occidental, qui abrite certains des écosystèmes marins les plus préservés du monde. Le lac aux Méduses, où des millions de méduses dorées, sans prédateurs à repousser, ont développé au fil de l’évolution des piqûres trop faibles pour que les humains les sentent, est l’une des attractions les plus célèbres du pays. Les Palaos se sont affranchies de l’administration américaine en 1994 et ont créé certaines des zones de protection marine les plus strictes du Pacifique.",
    // PG
    "Papua New Guinea occupies the eastern half of the island of New Guinea and is one of the world's most linguistically diverse countries, with over 800 languages spoken by a population of about 10 million — more languages than any other country on Earth. The country has extraordinary biodiversity with large areas of intact tropical rainforest and species found nowhere else. Papua New Guinea achieved independence from Australian administration in 1975.":
      "La Papouasie-Nouvelle-Guinée occupe la moitié est de l’île de Nouvelle-Guinée ; c’est l’un des pays les plus riches au monde sur le plan linguistique, avec plus de 800 langues parlées par une population d’environ 10 millions d’habitants, soit plus de langues que dans tout autre pays. Le pays possède une biodiversité extraordinaire, avec de vastes forêts tropicales intactes et des espèces qui ne vivent nulle part ailleurs. La Papouasie-Nouvelle-Guinée s’est affranchie de l’administration australienne en 1975.",
    // WS
    "Samoa is a Polynesian island nation in the South Pacific consisting of two main islands and several smaller ones. It was the first Pacific Island country to gain independence, in 1962. Samoan culture is deeply centered on fa'a Samoa (the Samoan way), which emphasizes community, family, and respect for elders. In 2011, Samoa shifted its position relative to the International Date Line to better align its trading week with Australia and New Zealand.":
      "Les Samoa sont un État insulaire polynésien du Pacifique Sud, formé de deux îles principales et de plusieurs îles plus petites. Elles ont été le premier pays insulaire du Pacifique à accéder à l’indépendance, en 1962. La culture samoane est profondément ancrée dans le fa’a Samoa (« la manière samoane »), qui met l’accent sur la communauté, la famille et le respect des aînés. En 2011, les Samoa ont changé de côté par rapport à la ligne de changement de date, afin d’aligner leur semaine commerciale sur celle de l’Australie et de la Nouvelle-Zélande.",
    // SB
    "The Solomon Islands is an archipelago of nearly 1,000 islands in the southwestern Pacific and was the site of some of the Pacific War's most strategically significant battles during World War II, particularly the Guadalcanal campaign of 1942-43. The islands have extraordinary marine biodiversity with some of the healthiest coral reefs in the Pacific. The Solomon Islands gained independence from Britain in 1978.":
      "Les Îles Salomon sont un archipel de près de 1 000 îles du sud-ouest du Pacifique ; elles ont été le théâtre de certaines des batailles les plus stratégiques de la guerre du Pacifique, pendant la Seconde Guerre mondiale, en particulier la campagne de Guadalcanal, en 1942-1943. Les îles possèdent une biodiversité marine extraordinaire, avec certains des récifs coralliens les mieux préservés du Pacifique. Les Îles Salomon ont obtenu leur indépendance du Royaume-Uni en 1978.",
    // TO
    "Tonga is an archipelago kingdom of 171 islands in the South Pacific and the only indigenous monarchy left in the Pacific islands. It is the only Pacific nation never to have been fully colonized by a European power, maintaining sovereignty throughout the 19th century under the Tupou dynasty. Tongan culture has a passionate sporting tradition, particularly in rugby union, with the national team competing regularly in Rugby World Cups despite a population of only about 100,000.":
      "Les Tonga sont un royaume formé de 171 îles dans le Pacifique Sud, la dernière monarchie autochtone des îles du Pacifique. C’est le seul pays du Pacifique à n’avoir jamais été entièrement colonisé par une puissance européenne : il a conservé sa souveraineté tout au long du XIXe siècle sous la dynastie Tupou. Les Tongiens ont une véritable passion pour le sport, en particulier le rugby à XV : l’équipe nationale participe régulièrement à la Coupe du monde de rugby, alors que le pays ne compte qu’environ 100 000 habitants.",
    // TV
    "Tuvalu is one of the world's smallest, most remote, and most threatened nations — a Polynesian island group in the central Pacific with a highest point of just 4.6 meters above sea level. The country faces an existential threat from rising sea levels caused by climate change, with much of its land at risk of flooding and saltwater intrusion. Tuvalu licenses its highly sought-after '.tv' internet domain extension for significant revenue, providing crucial income for this tiny nation.":
      "Les Tuvalu sont l’un des pays les plus petits, les plus isolés et les plus menacés du monde : un groupe d’îles polynésiennes du Pacifique central dont le point culminant ne dépasse pas 4,6 mètres au-dessus du niveau de la mer. Le pays est menacé dans son existence même par la montée des eaux due au changement climatique : une grande partie de ses terres risque d’être inondée ou envahie par l’eau salée. Les Tuvalu louent leur très convoitée extension de nom de domaine « .tv », qui leur rapporte des revenus importants, vitaux pour ce minuscule pays.",
    // VU
    "Vanuatu is an archipelago of about 80 islands in the southwestern Pacific that gained independence from joint British-French colonial administration in 1980. It is notable for its extraordinary linguistic diversity — over 100 distinct local languages are spoken by a population of only about 300,000, giving it the world's highest concentration of languages per capita. Vanuatu is home to some of the world's most accessible active volcanoes, including Mount Yasur on Tanna island, where visitors can walk to the crater rim.":
      "Le Vanuatu est un archipel d’environ 80 îles du sud-ouest du Pacifique, qui a obtenu son indépendance en 1980, mettant fin à l’administration coloniale conjointe britannique et française. Il se distingue par sa diversité linguistique extraordinaire : plus de 100 langues locales distinctes y sont parlées par une population d’environ 300 000 habitants seulement, ce qui lui donne la plus forte concentration de langues par habitant au monde. Le Vanuatu abrite certains des volcans actifs les plus accessibles du monde, dont le mont Yasur, sur l’île de Tanna, où les visiteurs peuvent marcher jusqu’au bord du cratère.",

    // ── World Cup 2026: the teams without a Codex overview (data/worldCup2026.ts WC_BLURB) ──
    // gb-eng
    "England is the largest nation of the United Kingdom and the birthplace of modern football, codifying the game's first laws in 1863. The Three Lions' sole World Cup triumph came on home soil in 1966, and they remain one of the sport's most-watched sides.":
      "L’Angleterre est la plus grande nation du Royaume-Uni et le berceau du football moderne : c’est là que les premières règles du jeu ont été codifiées, en 1863. Les Three Lions ont remporté leur seule Coupe du monde à domicile, en 1966, et restent l’une des sélections les plus suivies de la planète.",
    // gb-sct
    "Scotland, the northern nation of the United Kingdom, is famed for its highlands, lochs and tartan heritage. Its football team is one of the oldest in the world, having contested the very first international match in 1872 — and reaches the 2026 finals after a long absence.":
      "L’Écosse, la nation du nord du Royaume-Uni, est célèbre pour ses Highlands, ses lochs et sa tradition du tartan. Son équipe nationale de football est l’une des plus anciennes du monde : elle a disputé le tout premier match international, en 1872. Après une longue absence, elle se qualifie pour la phase finale de la Coupe du monde 2026.",
    // CW
    "Curaçao is a Dutch Caribbean island off the coast of Venezuela, known for the pastel waterfront of UNESCO-listed Willemstad, its coral reefs and the namesake blue liqueur. The 2026 World Cup is its first ever — among the smallest nations by population to qualify.":
      "Curaçao est une île néerlandaise des Caraïbes, au large du Venezuela, connue pour le front de mer aux couleurs pastel de Willemstad, inscrit au patrimoine mondial de l’UNESCO, pour ses récifs coralliens et pour la liqueur bleue qui porte son nom. La Coupe du monde 2026 est la toute première de son histoire : Curaçao est l’un des plus petits pays, par la population, à s’être jamais qualifiés.",

    // ── Flag News sources: the outlets' names stay as published; only our
    //    own words in a label are translated (its language, "the bill"). A
    //    French-language source needs no "(French)". ──
    "AP (via WJLA)":
      "AP (via WJLA)",
    "Alwihda Info (French)":
      "Alwihda Info",
    "Banque des Territoires (French)":
      "Banque des Territoires",
    "Constitutional Declaration, Article 6":
      "Déclaration constitutionnelle, article 6",
    "El Heraldo (Spanish)":
      "El Heraldo (en espagnol)",
    "El Heraldo: the September 2026 bill (Spanish)":
      "El Heraldo : la proposition de loi de septembre 2026 (en espagnol)",
    "Estrategia y Negocios (Spanish)":
      "Estrategia y Negocios (en espagnol)",
    "French Senate: the bill (French)":
      "Sénat français : le projet de loi",
    "La Prensa (Spanish)":
      "La Prensa (en espagnol)",
    "Le360 Afrique (French)":
      "Le360 Afrique",

    // ── Flag News (data/flagNews.ts): headline, story, captions and alt texts ──
    // French headline style: short, present tense. Alt texts include the ones
    // flagNews.ts builds ("Flag of <place>, <label>") when a story names none.
    // north-korea-2026
    "North Korea makes its flag shorter":
      "La Corée du Nord raccourcit son drapeau",
    "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.":
      "Le drapeau nord-coréen a désormais des proportions de 1 sur 1,65, et non plus de 1 sur 2 : c’est la première modification de sa forme depuis 1948. Le nouveau rapport figure à l’article 166 de la Constitution révisée de la Corée du Nord, dont le texte a été connu le 13 novembre, quand le site officiel Naenara l’a publié. L’étoile rouge, le disque blanc et les bandes ne changent pas, mais NK News a remarqué que les fines bandes blanches sont un peu plus larges.",
    "Before (1:2)":
      "Avant (1:2)",
    "Now (1:1.65)":
      "Désormais (1:1,65)",
    "North Korea's flag before 2026, twice as wide as it is tall":
      "Le drapeau nord-coréen avant 2026, deux fois plus large que haut",
    "North Korea's flag from 2026, 1.65 times as wide as it is tall":
      "Le drapeau nord-coréen depuis 2026, 1,65 fois plus large que haut",
    // new-caledonia-2026
    "No flag of its own for New Caledonia yet":
      "La Nouvelle-Calédonie reste sans drapeau propre",
    "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.":
      "Le 2 avril 2026, l’Assemblée nationale française a rejeté par 190 voix contre 107 le projet de loi créant un « État de la Nouvelle-Calédonie ». Ce projet, issu de l’accord de Bougival de juillet 2025, aurait permis au Congrès de la Nouvelle-Calédonie de choisir ses propres signes identitaires, comme un drapeau. La Nouvelle-Calédonie reste un territoire français, et non un pays : le drapeau tricolore français est son seul drapeau officiel, et la plupart des communes hissent aussi à ses côtés le drapeau kanak (FLNKS).",
    "Official flag":
      "Drapeau officiel",
    "Flown beside it":
      "Hissé à ses côtés",
    "The French tricolor, New Caledonia's official flag":
      "Le drapeau tricolore français, drapeau officiel de la Nouvelle-Calédonie",
    "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia":
      "Le drapeau kanak (FLNKS), hissé à côté du drapeau français en Nouvelle-Calédonie",
    // honduras-2026
    "Honduras goes back to navy blue":
      "Le Honduras revient au bleu marine",
    "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.":
      "Le nouveau Congrès du Honduras a rétabli le drapeau bleu marine lors de sa première session, le 25 janvier 2026, mettant fin à quatre années de turquoise. Le Parti national, au pouvoir, avait promis ce changement. Il n’est pas encore inscrit dans la loi : le décret de 1949 qui décrit le drapeau parle toujours de turquoise, et une proposition de loi visant à officialiser ce bleu plus foncé a été déposée en septembre 2026.",
    "Turquoise, 2022–2026":
      "Turquoise, de 2022 à 2026",
    "Navy, from 2026":
      "Bleu marine, depuis 2026",
    "Flag of Honduras, turquoise, 2022–2026":
      "Drapeau du Honduras, turquoise, 2022–2026",
    "Flag of Honduras, navy, from 2026":
      "Drapeau du Honduras, bleu marine, depuis 2026",
    // syria-2025
    "Syria's three-star flag becomes official":
      "Le drapeau syrien aux trois étoiles devient officiel",
    "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.":
      "La déclaration constitutionnelle syrienne du 13 mars 2025 a fait du drapeau vert, blanc et noir à trois étoiles rouges le drapeau national. Les Syriens le hissaient depuis la chute du gouvernement de Bachar al-Assad, le 8 décembre 2024, à la place du drapeau rouge, blanc et noir à deux étoiles vertes. C’est le drapeau qu’utilisait la Syrie avant 1963, et que le soulèvement de 2011 avait repris.",
    "Flag of Syria, before":
      "Drapeau de la Syrie, avant",
    "Flag of Syria, after":
      "Drapeau de la Syrie, après",
    // illinois-2025
    "Illinois votes to keep its flag":
      "L’Illinois vote pour garder son drapeau",
    "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.":
      "L’Illinois a soumis 13 projets de drapeau au vote du public, et le drapeau actuel l’a emporté avec environ 43 % des voix, sur près de 385 000 votes, a annoncé le secrétaire d’État de l’Illinois le 6 mars 2025. Ce vote n’était que consultatif pour la commission du drapeau de l’État : c’est l’Assemblée générale de l’Illinois qui a le dernier mot sur tout nouveau drapeau.",
    "Kept":
      "Conservé",
    "Flag of Illinois, the state seal on white":
      "Drapeau de l’Illinois : le sceau de l’État sur fond blanc",
    // sahel-states-2025
    "The Alliance of Sahel States gets a flag":
      "L’Alliance des États du Sahel se dote d’un drapeau",
    "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.":
      "Le Mali, le Burkina Faso et le Niger ont dévoilé le 22 février 2025, à Bamako, un drapeau pour leur Alliance des États du Sahel. Il est vert, pour l’espoir et les ressources naturelles de la région, avec le logo de l’alliance au centre. Chaque pays garde son propre drapeau national.",
    // maine-2024
    "Maine voters keep their state flag":
      "Les électeurs du Maine gardent leur drapeau",
    "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.":
      "Le 5 novembre 2024, les électeurs du Maine ont rejeté un nouveau drapeau de l’État, à environ 56 % contre 44 %. Le projet montrait un pin vert et une étoile bleue sur fond chamois, d’après le drapeau que le Maine avait arboré de 1901 à 1909. Le drapeau bleu aux armoiries de l’État est conservé.",
    "Turned down":
      "Rejeté",
    "The proposed Maine flag: a pine tree and a blue star on a buff field":
      "Le drapeau proposé pour le Maine : un pin et une étoile bleue sur fond chamois",
    "Flag of Maine, the state coat of arms on blue":
      "Drapeau du Maine : les armoiries de l’État sur fond bleu",
    // minnesota-2024
    "Minnesota raises its new flag":
      "Le Minnesota hisse son nouveau drapeau",
    "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.":
      "Le nouveau drapeau du Minnesota est devenu officiel le 11 mai 2024, jour anniversaire de l’entrée de l’État dans l’Union (Statehood Day). Une forme bleu foncé, qui reprend les contours de l’État, porte une étoile du Nord blanche à huit branches, à côté d’un fond bleu clair qui représente les lacs et les rivières de l’État. Une commission de l’État a choisi ce dessin en décembre 2023 ; il a remplacé le sceau de l’État sur fond bleu.",
    "Flag of Minnesota, United States, before":
      "Drapeau du Minnesota (États-Unis), avant",
    "Flag of Minnesota, United States, after":
      "Drapeau du Minnesota (États-Unis), après",
    // utah-2024
    "Utah's beehive flag becomes official":
      "Le drapeau à la ruche de l’Utah devient officiel",
    "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.":
      "Le nouveau drapeau de l’Utah est devenu officiel le 9 mars 2024, jour du drapeau de l’État (Utah State Flag Day), un an après que le gouverneur Spencer Cox a promulgué la loi qui l’adopte. Une ruche dans un hexagone bordé d’or repose sur trois bandes, bleue, blanche et rouge, pour le ciel, les montagnes enneigées et les canyons de roche rouge. L’ancien drapeau, avec le sceau de l’État, est conservé comme drapeau historique de l’État.",
    "Flag of Utah, United States, before":
      "Drapeau de l’Utah (États-Unis), avant",
    "Flag of Utah, United States, after":
      "Drapeau de l’Utah (États-Unis), après",
    // kyrgyzstan-2023
    "Kyrgyzstan straightens its sun's rays":
      "Le Kirghizstan redresse les rayons de son soleil",
    "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.":
      "Le président Sadyr Japarov a promulgué la nouvelle loi sur le drapeau du Kirghizstan le 22 décembre 2023, deux jours après son adoption par le Parlement. Les rayons ondulés du soleil jaune sont devenus droits. Selon les députés, les anciens rayons faisaient ressembler le soleil à un tournesol, un mot qui a un second sens peu flatteur en kirghiz.",
    "Flag of Kyrgyzstan, before":
      "Drapeau du Kirghizstan, avant",
    "Flag of Kyrgyzstan, after":
      "Drapeau du Kirghizstan, après",
    // honduras-2022
    "Honduras switches to turquoise":
      "Le Honduras passe au turquoise",
    "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.":
      "Quand Xiomara Castro est devenue présidente, le 27 janvier 2022, le Honduras a commencé à arborer son drapeau en turquoise plutôt qu’en bleu marine. Le turquoise est la couleur qu’un décret de 1949 fixe pour les bandes et les étoiles, et l’université nationale, l’UNAH, avait recommandé d’y revenir.",
    "Flag of Honduras, before":
      "Drapeau du Honduras, avant",
    "Flag of Honduras, after":
      "Drapeau du Honduras, après",
    // afghanistan-2021
    "The Taliban's white flag returns to Afghanistan":
      "Le drapeau blanc des talibans revient en Afghanistan",
    "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.":
      "Après la prise de Kaboul par les talibans, le 15 août 2021, leur drapeau blanc portant en noir la chahada, la profession de foi musulmane, a remplacé le drapeau tricolore noir, rouge et vert sur les bâtiments officiels. Ils l’ont hissé sur le palais présidentiel le 11 septembre 2021. Le drapeau tricolore reste utilisé aux Nations unies et aux Jeux olympiques.",
    "Before (still used at the UN)":
      "Avant (toujours utilisé à l’ONU)",
    "Taliban flag":
      "Drapeau des talibans",
    "Flag of Afghanistan, before (still used at the UN)":
      "Drapeau de l’Afghanistan, avant (toujours utilisé à l’ONU)",
    "Flag of Afghanistan, the Taliban flag":
      "Le drapeau des talibans en Afghanistan",
    // mississippi-2021
    "Mississippi adopts the magnolia flag":
      "Le Mississippi adopte le drapeau au magnolia",
    "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.":
      "Le nouveau drapeau du Mississippi a été inscrit dans la loi le 11 janvier 2021, après l’approbation du dessin par les électeurs en novembre 2020. Un magnolia blanc est entouré d’un cercle d’étoiles, dont une étoile dorée pour les peuples amérindiens de l’État, et de la devise « In God We Trust ». Il a remplacé le drapeau de 1894, le dernier drapeau d’État américain à porter l’emblème de bataille des Confédérés, que les élus avaient retiré en juin 2020.",
    "The new flag":
      "Le nouveau drapeau",
    "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands":
      "Drapeau du Mississippi : un magnolia blanc dans un cercle d’étoiles, sur une bande bleue entre deux bandes rouges",

    // ── Atlas: hints and clues (data/atlasWhen.ts STRINGS) ──
    "Look at North America and the names used for Australia.":
      "Regarde l’Amérique du Nord et les noms donnés à l’Australie.",
    "Australia is labeled New Holland. The British Admiralty adopted “Australia” in 1824, so this name favors a map before then, although older names could persist.":
      "L’Australie y est appelée New Holland (Nouvelle-Hollande). L’Amirauté britannique a adopté le nom « Australia » en 1824 : ce nom fait donc pencher pour une carte antérieure, même si les anciens noms ont pu perdurer.",
    "The United States is already named, following its Declaration of Independence in 1776. Combined with New Holland, that suggests the late eighteenth or early nineteenth century.":
      "Les États-Unis figurent déjà sur la carte, après leur déclaration d’indépendance de 1776. Avec la Nouvelle-Hollande, cela indique la fin du XVIIIe ou le début du XIXe siècle.",
    "Spanish territories still dominate the Americas: Mexico’s independence in 1821 would substantially change that political picture.":
      "Les territoires espagnols dominent encore les Amériques : l’indépendance du Mexique, en 1821, changerait nettement ce tableau politique.",
    "Try the newly independent countries of the Americas.":
      "Intéresse-toi aux pays des Amériques tout juste indépendants.",
    "Colombia covers present-day Venezuela and Ecuador as well as Colombia. This is Gran Colombia, which existed from 1819 to 1831.":
      "La Colombie englobe, en plus de la Colombie actuelle, le Venezuela et l’Équateur d’aujourd’hui. C’est la Grande Colombie, qui a existé de 1819 à 1831.",
    "Mexico is already separate from Spain, following independence in 1821. Combine that with Gran Colombia to get a window of roughly 1821–31.":
      "Le Mexique est déjà séparé de l’Espagne, depuis son indépendance en 1821. Combine cet indice avec la Grande Colombie : tu obtiens une période d’environ 1821–1831.",
    "Alaska is still Russian America, before the 1867 transfer to the United States.":
      "L’Alaska est encore l’Amérique russe, avant sa cession aux États-Unis en 1867.",
    "Look for the Soviet Union, and compare colonial territories with independent states.":
      "Cherche l’Union soviétique et compare les territoires coloniaux aux États indépendants.",
    "Manchukuo is printed over northeast China. This Japanese-controlled state existed from 1932 to 1945, immediately narrowing the political geography to those years.":
      "Le Mandchoukouo est inscrit sur le nord-est de la Chine. Cet État contrôlé par le Japon a existé de 1932 à 1945, ce qui resserre aussitôt la géographie politique sur ces années-là.",
    "The Soviet Union is already shown: it was established in 1922 and dissolved in 1991. Manchukuo provides the much tighter constraint.":
      "L’Union soviétique figure déjà sur la carte : elle a été créée en 1922 et dissoute en 1991. Le Mandchoukouo donne une fourchette bien plus étroite.",
    "Korea is shown under Japanese control, which lasted from 1910 until 1945. This agrees with the 1932–45 window.":
      "La Corée est sous contrôle japonais, ce qui a duré de 1910 à 1945. Cela concorde avec la période 1932–1945.",
    "Check country names and territorial borders in the Americas, Europe and Australia.":
      "Vérifie les noms des pays et les frontières dans les Amériques, en Europe et en Australie.",
    "The US–Mexico boundary changed after the 1848 treaty ending the Mexican–American War, then again with the Gadsden Purchase agreed in 1853. Compare the southwestern US border.":
      "La frontière entre les États-Unis et le Mexique a changé après le traité de 1848 qui a mis fin à la guerre américano-mexicaine, puis de nouveau avec l’achat Gadsden, conclu en 1853. Compare la frontière sud-ouest des États-Unis.",
    "Van Diemen’s Land → Tasmania in 1856: the older island name favors the early 1850s or before.":
      "Terre de Van Diemen → Tasmanie en 1856 : l’ancien nom de l’île fait pencher pour le début des années 1850 ou avant.",
    "Alaska remained Russian until its transfer to the United States in 1867. “Russian America” gives another upper-bound check.":
      "L’Alaska est resté russe jusqu’à sa cession aux États-Unis en 1867. « Amérique russe » donne un autre repère pour la date au plus tard.",
    "Congo Free State existed from 1885 until Belgian annexation in 1908. That exact name is much more useful than “colonial Africa” as a general impression.":
      "L’État indépendant du Congo a existé de 1885 jusqu’à son annexion par la Belgique en 1908. Ce nom précis est bien plus utile que l’impression générale d’une « Afrique coloniale ».",
    "German South West Africa was established in 1884; German rule ended during the First World War in 1915. Compare the label over present-day Namibia.":
      "Le Sud-Ouest africain allemand a été créé en 1884 ; la domination allemande y a pris fin pendant la Première Guerre mondiale, en 1915. Regarde le nom inscrit sur l’actuelle Namibie.",
    "Austria-Hungary existed from 1867 to 1918. Its combined territory provides another upper-bound check.":
      "L’Autriche-Hongrie a existé de 1867 à 1918. Son territoire d’un seul tenant donne un autre repère pour la date au plus tard.",
    "Compare the names and borders in central Europe and Africa.":
      "Compare les noms et les frontières en Europe centrale et en Afrique.",
    "Zaire has become the Democratic Republic of the Congo: the name changed in May 1997, putting this after that change.":
      "Le Zaïre est devenu la République démocratique du Congo : le nom a changé en mai 1997, la carte est donc postérieure à ce changement.",
    "Yugoslavia still labels the Serbia–Montenegro federation. It was renamed Serbia and Montenegro on February 4, 2003, providing an upper bound.":
      "La fédération de Serbie et du Monténégro porte encore le nom de Yougoslavie. Elle a été rebaptisée Serbie-et-Monténégro le 4 février 2003, ce qui donne une date au plus tard.",
    "Eritrea is already separate from Ethiopia, following independence in 1993. Combining the Congo and Yugoslavia labels narrows the map to roughly 1997–2003.":
      "L’Érythrée est déjà séparée de l’Éthiopie, depuis son indépendance en 1993. En combinant les noms du Congo et de la Yougoslavie, on resserre la carte sur 1997–2003 environ.",
    "The German Empire was proclaimed in 1871. Its appearance gives an important lower-bound check.":
      "L’Empire allemand a été proclamé en 1871. Sa présence donne un repère important pour la date au plus tôt.",
    "German South West Africa was established in 1884, in present-day Namibia. Check whether the German colonial label has appeared yet.":
      "Le Sud-Ouest africain allemand a été créé en 1884, sur l’actuelle Namibie. Vérifie si le nom de la colonie allemande apparaît déjà.",
    "Austria-Hungary was created in 1867 and dissolved in 1918. Its combined outline is another check on this period.":
      "L’Autriche-Hongrie a été créée en 1867 et dissoute en 1918. Ses contours d’un seul tenant donnent un autre repère pour cette période.",
    "New Holland → Australia: the British Admiralty adopted “Australia” in 1824. “New Holland” favors an earlier map, although old names persisted on later editions.":
      "Nouvelle-Hollande → Australie : l’Amirauté britannique a adopté le nom « Australia » en 1824. « Nouvelle-Hollande » fait pencher pour une carte plus ancienne, même si les anciens noms ont subsisté sur des éditions plus tardives.",
    "Russian America → US Alaska: Russia transferred Alaska to the United States in 1867. Check its label and boundary with British North America.":
      "Amérique russe → Alaska américain : la Russie a cédé l’Alaska aux États-Unis en 1867. Vérifie son nom et sa frontière avec l’Amérique du Nord britannique.",
    "Mexico became independent from Spain in 1821. Spanish possession of mainland Mexico points earlier; an independent Mexico points later.":
      "Le Mexique a obtenu son indépendance de l’Espagne en 1821. Un Mexique continental encore espagnol indique une date antérieure ; un Mexique indépendant, une date postérieure.",
    "Serbia and Montenegro are separate, a change dating from June 2006.":
      "La Serbie et le Monténégro sont séparés, un changement qui date de juin 2006.",
    "Sudan is still a single country. South Sudan became independent on July 9, 2011, giving a useful upper bound. Together: roughly 2006 to mid-2011.":
      "Le Soudan est encore un seul pays. Le Soudan du Sud est devenu indépendant le 9 juillet 2011, ce qui donne une date au plus tard utile. Au total : de 2006 à mi-2011 environ.",
    "Swaziland had not yet become Eswatini; the change was announced in April 2018.":
      "Le Swaziland n’est pas encore devenu l’Eswatini ; le changement a été annoncé en avril 2018.",
    "Van Diemen’s Land was formally renamed Tasmania in 1856. The newer name, when adopted on a map, helps set a lower bound.":
      "La Terre de Van Diemen a été officiellement rebaptisée Tasmanie en 1856. Le nouveau nom, quand une carte l’adopte, aide à fixer une date au plus tôt.",
    "The Kingdom of Italy was proclaimed in 1861. Separate Sardinian, Neapolitan and other Italian states favor a map before unification.":
      "Le royaume d’Italie a été proclamé en 1861. Le royaume de Sardaigne, celui de Naples et d’autres États italiens encore séparés indiquent une carte antérieure à l’unification.",
    "Russia controlled Alaska until 1867: look for Russian America rather than US Alaska.":
      "La Russie a contrôlé l’Alaska jusqu’en 1867 : cherche l’Amérique russe plutôt que l’Alaska américain.",
    "Serbia and Montenegro appear as one country under that name. Yugoslavia took this name on February 4, 2003; Montenegro declared independence on June 3, 2006. This is a particularly tight 2003–06 clue.":
      "La Serbie-et-Monténégro apparaît comme un seul pays, sous ce nom. La Yougoslavie a pris ce nom le 4 février 2003 ; le Monténégro a proclamé son indépendance le 3 juin 2006. C’est un indice particulièrement précis : 2003–2006.",
    "Sudan is still one country. South Sudan became independent on July 9, 2011, so this is before that boundary change.":
      "Le Soudan est encore un seul pays. Le Soudan du Sud est devenu indépendant le 9 juillet 2011 : la carte est donc antérieure à ce changement de frontières.",
    "Austria-Hungary dissolved in 1918. Separate Austria, Hungary and Czechoslovakia are clues to the post-First World War settlement.":
      "L’Autriche-Hongrie a été dissoute en 1918. Une Autriche, une Hongrie et une Tchécoslovaquie séparées sont des indices du nouvel ordre issu de la Première Guerre mondiale.",
    "The Ottoman sultanate ended in 1922 and the Republic of Turkey was proclaimed in 1923. Check the country’s name and reduced borders.":
      "Le sultanat ottoman a été aboli en 1922, et la République de Turquie proclamée en 1923. Vérifie le nom du pays et ses frontières réduites.",
    "The Soviet Union was established in December 1922. A Soviet label, rather than the old Russian Empire, is another useful dating check.":
      "L’Union soviétique a été créée en décembre 1922. La mention de l’Union soviétique, plutôt que de l’ancien Empire russe, est un autre repère utile pour dater la carte.",
    "Texas was an independent republic from 1836 to 1845, when it joined the United States. Its status here can distinguish a pre-1836, 1836–45 or later map.":
      "Le Texas a été une république indépendante de 1836 à 1845, année où il a rejoint les États-Unis. Son statut sur la carte permet de distinguer une carte d’avant 1836, de 1836–1845 ou plus tardive.",
    "Gran Colombia broke up in 1830–31. Look for Venezuela and Ecuador separated from Colombia rather than a single large Colombia.":
      "La Grande Colombie s’est disloquée en 1830–1831. Cherche un Venezuela et un Équateur séparés de la Colombie plutôt qu’une seule grande Colombie.",
    "Van Diemen’s Land was renamed Tasmania in 1856. Check the small island immediately south of mainland Australia.":
      "La Terre de Van Diemen a été rebaptisée Tasmanie en 1856. Regarde la petite île juste au sud de l’Australie continentale.",
    "Alaska transferred from Russia to the United States in 1867. US control favors 1867 or later.":
      "L’Alaska est passé de la Russie aux États-Unis en 1867. Un Alaska américain indique 1867 ou plus tard.",
    "The German Empire was proclaimed in 1871. A patchwork of German states rather than the new empire favors a date before 1871.":
      "L’Empire allemand a été proclamé en 1871. Une mosaïque d’États allemands plutôt que le nouvel empire indique une date antérieure à 1871.",
    "Italy gained Rome in 1870. Check whether the Papal States still survive around Rome.":
      "L’Italie a pris Rome en 1870. Vérifie si les États pontificaux subsistent encore autour de Rome.",
    "Gran Colombia existed from 1819 to 1831. A Colombia that also includes present-day Venezuela and Ecuador is a particularly useful clue to the 1820s.":
      "La Grande Colombie a existé de 1819 à 1831. Une Colombie qui englobe aussi le Venezuela et l’Équateur d’aujourd’hui est un indice particulièrement utile pour les années 1820.",
    "Mexico became independent in 1821. Compare its status with the still-unbroken Gran Colombia to narrow the window.":
      "Le Mexique est devenu indépendant en 1821. Compare son statut avec celui de la Grande Colombie, pas encore éclatée, pour resserrer la période.",
    "Van Diemen’s Land → Tasmania: the island’s name formally changed in 1856. The old label is an additional early nineteenth-century clue.":
      "Terre de Van Diemen → Tasmanie : le nom de l’île a officiellement changé en 1856. L’ancien nom est un indice de plus en faveur du début du XIXe siècle.",
    "Burkina Faso has replaced Upper Volta: that name changed in 1984, so the map is later than that change.":
      "Le Burkina Faso a remplacé la Haute-Volta : le nom a changé en 1984, la carte est donc postérieure à ce changement.",
    "North and South Yemen are separate here. They united in 1990, providing an upper bound.":
      "Le Yémen du Nord et le Yémen du Sud sont séparés ici. Ils se sont unifiés en 1990, ce qui donne une date au plus tard.",
    "East and West Germany are still separate. Reunification took place on October 3, 1990. Together these clues favor the second half of the 1980s.":
      "L’Allemagne de l’Est et l’Allemagne de l’Ouest sont encore séparées. La réunification a eu lieu le 3 octobre 1990. Ensemble, ces indices font pencher pour la seconde moitié des années 1980.",
    "Congo Free State became Belgian Congo in 1908. The newer name favors a map from 1908 onward.":
      "L’État indépendant du Congo est devenu le Congo belge en 1908. Le nouveau nom indique une carte de 1908 ou plus tardive.",
    "Austria-Hungary broke up in 1918. A surviving combined empire points before the postwar redrawing of central Europe.":
      "L’Autriche-Hongrie a éclaté en 1918. Si l’empire existe encore d’un seul tenant, la carte est antérieure au redécoupage de l’Europe centrale après la guerre.",
    "Korea was annexed by Japan in 1910 and remained under Japanese rule until 1945. Compare the map’s treatment of the peninsula.":
      "La Corée a été annexée par le Japon en 1910 et est restée sous domination japonaise jusqu’en 1945. Regarde comment la carte présente la péninsule.",
    "Italy unified as a kingdom in 1861, but Venetia joined in 1866 and Rome in 1870. The exact Italian outline can distinguish stages of unification.":
      "L’Italie s’est unifiée en royaume en 1861, mais la Vénétie ne l’a rejointe qu’en 1866, et Rome en 1870. Le contour exact de l’Italie permet de distinguer les étapes de l’unification.",
    "Russian America became US Alaska in 1867. Russian control alongside a newly unified Italy would narrow the window to roughly 1861–67.":
      "L’Amérique russe est devenue l’Alaska américain en 1867. Un Alaska encore russe à côté d’une Italie tout juste unifiée resserrerait la période sur 1861–1867 environ.",
    "Serbia and Montenegro are now separate countries: Montenegro declared independence on June 3, 2006, setting a lower bound.":
      "La Serbie et le Monténégro sont désormais deux pays distincts : le Monténégro a proclamé son indépendance le 3 juin 2006, ce qui fixe une date au plus tôt.",
    "Sudan is still united, before South Sudan’s independence on July 9, 2011. Together those borders suggest roughly 2006–11.":
      "Le Soudan est encore uni, avant l’indépendance du Soudan du Sud, le 9 juillet 2011. Ensemble, ces frontières indiquent environ 2006–2011.",
    "Swaziland still uses its old name; it became Eswatini in April 2018.":
      "Le Swaziland porte encore son ancien nom ; il est devenu l’Eswatini en avril 2018.",
    "Eritrea is separate from Ethiopia: it became independent in 1993, giving a lower bound.":
      "L’Érythrée est séparée de l’Éthiopie : elle est devenue indépendante en 1993, ce qui fixe une date au plus tôt.",
    "The Democratic Republic of the Congo is still named Zaire. That name was replaced in May 1997, giving an upper bound. Together: about 1993–97.":
      "La République démocratique du Congo s’appelle encore Zaïre. Ce nom a été remplacé en mai 1997, ce qui fixe une date au plus tard. Au total : environ 1993–1997.",
    "Czechoslovakia has split into the Czech Republic and Slovakia, which became separate states on January 1, 1993.":
      "La Tchécoslovaquie s’est scindée en Tchéquie et en Slovaquie, devenues des États distincts le 1er janvier 1993.",
    "Upper Volta is still labeled here. It became Burkina Faso on August 4, 1984, putting the political geography before that change.":
      "La Haute-Volta figure encore ici. Elle est devenue le Burkina Faso le 4 août 1984 : la géographie politique de la carte est donc antérieure à ce changement.",
    "Zimbabwe is already labeled here. It became independent under that name in 1980, narrowing the combination to about 1980–84.":
      "Le Zimbabwe figure déjà sur la carte. Il est devenu indépendant sous ce nom en 1980, ce qui resserre la combinaison sur 1980–1984 environ.",
    "Zaire was the name of today’s Democratic Republic of the Congo from 1971 to 1997. It confirms that wider interval.":
      "Zaïre était le nom de l’actuelle République démocratique du Congo de 1971 à 1997. Cela confirme cette période plus large.",
    "South Sudan is shown as a separate country. It became independent on July 9, 2011, setting a lower bound.":
      "Le Soudan du Sud apparaît comme un pays distinct. Il est devenu indépendant le 9 juillet 2011, ce qui fixe une date au plus tôt.",
    "Swaziland is still labeled with its old name. It became Eswatini on April 19, 2018, setting an upper bound. Together those clues suggest roughly 2011–18.":
      "Le Swaziland porte encore son ancien nom. Il est devenu l’Eswatini le 19 avril 2018, ce qui fixe une date au plus tard. Ensemble, ces indices indiquent environ 2011–2018.",
    "Macedonia has not yet become North Macedonia. The new name took effect in February 2019.":
      "La Macédoine n’est pas encore devenue la Macédoine du Nord. Le nouveau nom est entré en vigueur en février 2019.",
    // ── Codex: what each former state was (data/stateLines.ts; CodexParts → stateLine) ──
    "Adriatic maritime republic": "République maritime de l’Adriatique",
    "Afghan emirate": "Émirat afghan",
    "Afghan kingdom": "Royaume afghan",
    "Afghan principality": "Principauté afghane",
    "Albanian military alliance": "Alliance militaire albanaise",
    "Alpine confederation": "Confédération alpine",
    "Alpine county": "Comté alpin",
    "Alpine duchy": "Duché alpin",
    "Anarchist territory in Ukraine": "Territoire anarchiste en Ukraine",
    "Andean Indigenous flag": "Drapeau autochtone andin",
    "Anglo-French condominium in the Pacific": "Condominium franco-britannique dans le Pacifique",
    "Arab kingdom": "Royaume arabe",
    "Arab socialist republic": "République socialiste arabe",
    "Arabian emirate": "Émirat d’Arabie",
    "Arabian kingdom": "Royaume d’Arabie",
    "Arabian sultanate": "Sultanat d’Arabie",
    "Autonomous Ottoman island principality": "Principauté insulaire ottomane autonome",
    "Autonomous Ottoman province": "Province ottomane autonome",
    "Autonomous island state": "État insulaire autonome",
    "Autonomous state in Somalia": "État autonome de Somalie",
    "Axis puppet state": "État fantoche de l’Axe",
    "Balinese kingdom": "Royaume balinais",
    "Balkan kingdom": "Royaume balkanique",
    "Balkan principality": "Principauté balkanique",
    "Baltic duchy": "Duché balte",
    "Baltic territory detached from Germany": "Territoire balte détaché de l’Allemagne",
    "Banner of Monaco's princely family": "Bannière de la famille princière de Monaco",
    "Bashkir autonomous state": "État autonome bachkir",
    "Berber caliphate": "Califat berbère",
    "Berber republic in northern Morocco": "République berbère du nord du Maroc",
    "Berber sultanate": "Sultanat berbère",
    "Boer republic": "République boer",
    "Breakaway Balkan state": "État sécessionniste des Balkans",
    "Breakaway Central American state": "État sécessionniste d’Amérique centrale",
    "Breakaway Serb state in Croatia": "État serbe sécessionniste en Croatie",
    "Breakaway confederacy in the United States": "Confédération sécessionniste aux États-Unis",
    "Breakaway free cities on the Riviera": "Villes libres sécessionnistes sur la Riviera",
    "Breakaway island republic in the Maldives": "République insulaire sécessionniste aux Maldives",
    "Breakaway island state in the Comoros": "État insulaire sécessionniste aux Comores",
    "Breakaway republic in Brazil": "République sécessionniste au Brésil",
    "Breakaway republic in Mexico": "République sécessionniste au Mexique",
    "Breakaway republic in Moldova": "République sécessionniste en Moldavie",
    "Breakaway republic in Nigeria": "République sécessionniste au Nigeria",
    "Breakaway republic in eastern Indonesia": "République sécessionniste dans l’est de l’Indonésie",
    "Breakaway republic in the North Caucasus": "République sécessionniste du Caucase du Nord",
    "Breakaway republic in the South Caucasus": "République sécessionniste du Caucase du Sud",
    "Breakaway state in Argentina": "État sécessionniste en Argentine",
    "Breakaway state in the Congo": "État sécessionniste au Congo",
    "Breakaway state proclaimed in Angola": "État sécessionniste proclamé en Angola",
    "British Caribbean colony": "Colonie britannique des Caraïbes",
    "British Caribbean federation": "Fédération britannique des Caraïbes",
    "British client kingdom on Corsica": "Royaume client britannique en Corse",
    "British company-ruled territory": "Territoire gouverné par une compagnie britannique",
    "British dominion in North America": "Dominion britannique d’Amérique du Nord",
    "British dominion in southern Africa": "Dominion britannique d’Afrique australe",
    "British federation in southern Africa": "Fédération britannique d’Afrique australe",
    "British protectorate federation in Arabia": "Fédération sous protectorat britannique en Arabie",
    "British protectorate in the Horn of Africa": "Protectorat britannique dans la Corne de l’Afrique",
    "British protectorate in the Ionian Sea": "Protectorat britannique en mer Ionienne",
    "British-Egyptian condominium": "Condominium anglo-égyptien",
    "British-protected Arab emirate": "Émirat arabe sous protection britannique",
    "British-protected Gulf sheikhdom": "Cheikhat du Golfe sous protection britannique",
    "British-protected Gulf sheikhdoms": "Cheikhats du Golfe sous protection britannique",
    "Burmese dynasty": "Dynastie birmane",
    "Byzantine successor empire": "Empire successeur de Byzance",
    "Cambodian republic": "République cambodgienne",
    "Caribbean republic": "République des Caraïbes",
    "Caribbean state": "État des Caraïbes",
    "Catholic order with sovereign status": "Ordre catholique souverain",
    "Central African empire": "Empire d’Afrique centrale",
    "Central African kingdom": "Royaume d’Afrique centrale",
    "Central African republic": "République d’Afrique centrale",
    "Central African state under Mobutu": "État d’Afrique centrale sous Mobutu",
    "Central American federation": "Fédération d’Amérique centrale",
    "Central Asian emirate": "Émirat d’Asie centrale",
    "Central Asian empire": "Empire d’Asie centrale",
    "Central Asian khanate": "Khanat d’Asie centrale",
    "Central European empire": "Empire d’Europe centrale",
    "Central European kingdom": "Royaume d’Europe centrale",
    "Central European republic": "République d’Europe centrale",
    "Chinese republic on Borneo": "République chinoise à Bornéo",
    "Colombian federal state": "État fédéré colombien",
    "Communist Central African state": "État communiste d’Afrique centrale",
    "Communist German state": "État allemand communiste",
    "Communist Hungarian state": "État hongrois communiste",
    "Communist Mongolian state": "État mongol communiste",
    "Communist Polish state": "État polonais communiste",
    "Communist West African state": "État communiste d’Afrique de l’Ouest",
    "Communist superpower": "Superpuissance communiste",
    "Cossack republic": "République cosaque",
    "Cossack state in Ukraine": "État cosaque en Ukraine",
    "Danish lands, ceded to Sweden": "Terres danoises, cédées à la Suède",
    "Danubian principality": "Principauté danubienne",
    "Deccan sultanate": "Sultanat du Deccan",
    "Duchy between France and Germany": "Duché entre la France et l’Allemagne",
    "Dutch city": "Ville néerlandaise",
    "Dutch colony in Brazil": "Colonie néerlandaise au Brésil",
    "Dutch republic": "République néerlandaise",
    "Dutch trading company": "Compagnie commerciale néerlandaise",
    "Early Chinese republic": "Première république chinoise",
    "Early flag of the United States": "Premier drapeau des États-Unis",
    "East African coastal sultanate": "Sultanat côtier d’Afrique de l’Est",
    "East African empire": "Empire d’Afrique de l’Est",
    "East African island sultanate": "Sultanat insulaire d’Afrique de l’Est",
    "East African republic, joined Tanzania": "République d’Afrique de l’Est, intégrée à la Tanzanie",
    "Eastern European union": "Union d’Europe de l’Est",
    "Eastern Roman empire": "Empire romain d’Orient",
    "Egyptian and Syrian sultanate": "Sultanat d’Égypte et de Syrie",
    "Emirate in the Horn of Africa": "Émirat de la Corne de l’Afrique",
    "Empire in the Punjab": "Empire au Pendjab",
    "Empire spanning three continents": "Empire sur trois continents",
    "English republic": "République anglaise",
    "English-ruled lordship in Ireland": "Seigneurie anglaise en Irlande",
    "Eurasian empire": "Empire eurasien",
    "European kingdom": "Royaume européen",
    "Federal state in Indonesia": "État fédéré d’Indonésie",
    "Fijian confederacy": "Confédération fidjienne",
    "Fijian kingdom": "Royaume fidjien",
    "First flag of Bolivia": "Premier drapeau de la Bolivie",
    "First flag of Tonga": "Premier drapeau des Tonga",
    "Flag of an Indigenous people of Japan": "Drapeau d’un peuple autochtone du Japon",
    "Flag of the Spanish Empire": "Drapeau de l’Empire espagnol",
    "Former flag of Chile": "Ancien drapeau du Chili",
    "Former flag of Ghana": "Ancien drapeau du Ghana",
    "Former flag of a U.S. state": "Ancien drapeau d’un État américain",
    "Former name of Thailand's kingdom": "Ancien nom du royaume de Thaïlande",
    "Free city under League of Nations protection": "Ville libre sous la protection de la Société des Nations",
    "Free city under joint protection": "Ville libre sous protection conjointe",
    "Free territory under UN protection": "Territoire libre sous la protection de l’ONU",
    "French island territory": "Territoire insulaire français",
    "French protectorate in Germany": "Protectorat français en Allemagne",
    "Georgian principality": "Principauté géorgienne",
    "German client state in the Baltics": "État satellite allemand dans les pays baltes",
    "German duchy": "Duché allemand",
    "German electorate": "Électorat allemand",
    "German empire": "Empire allemand",
    "German free city": "Ville libre allemande",
    "German grand duchy": "Grand-duché allemand",
    "German kingdom": "Royaume allemand",
    "German principality": "Principauté allemande",
    "German republic": "République allemande",
    "Greek kingdom": "Royaume grec",
    "Habsburg county": "Comté des Habsbourg",
    "Habsburg crown land": "Terre de la Couronne des Habsbourg",
    "Habsburg duchy": "Duché des Habsbourg",
    "Hanseatic city-state": "Ville-État hanséatique",
    "Hanseatic city-state, today a German state": "Ville-État hanséatique, aujourd’hui un Land allemand",
    "Himalayan kingdom": "Royaume himalayen",
    "Himalayan kingdom, joined India": "Royaume himalayen, intégré à l’Inde",
    "Himalayan state, de facto independent": "État himalayen, indépendant de fait",
    "Horn of Africa sultanate": "Sultanat de la Corne de l’Afrique",
    "Iberian principality": "Principauté ibérique",
    "Iberian union of kingdoms": "Union ibérique de royaumes",
    "Imperial Japanese state": "État impérial japonais",
    "Indian empire": "Empire indien",
    "Indian kingdom": "Royaume indien",
    "Indian sultanate": "Sultanat indien",
    "Indigenous breakaway state in Siberia": "État autochtone sécessionniste en Sibérie",
    "Indigenous confederacy in North America": "Confédération autochtone d’Amérique du Nord",
    "Ionian island republic": "République insulaire ionienne",
    "Iranian monarchy": "Monarchie iranienne",
    "Irish Catholic rebel government": "Gouvernement rebelle catholique irlandais",
    "Irish kingdom under the English crown": "Royaume irlandais sous la couronne anglaise",
    "Islamic caliphate": "Califat islamique",
    "Islamic state in Sudan": "État islamique au Soudan",
    "Islamic state in the North Caucasus": "État islamique du Caucase du Nord",
    "Island kingdom, now part of Japan": "Royaume insulaire, aujourd’hui au Japon",
    "Island republic in the Mediterranean": "République insulaire en Méditerranée",
    "Italian city-state": "Cité-État italienne",
    "Italian duchy": "Duché italien",
    "Italian grand duchy": "Grand-duché italien",
    "Italian kingdom": "Royaume italien",
    "Italian maritime republic": "République maritime italienne",
    "Italian marquisate": "Marquisat italien",
    "Italian state ruled by the pope": "État italien gouverné par le pape",
    "Japanese military government": "Gouvernement militaire japonais",
    "Japanese puppet state in Inner Mongolia": "État fantoche japonais en Mongolie-Intérieure",
    "Japanese puppet state in Manchuria": "État fantoche japonais en Mandchourie",
    "Japanese puppet state in Southeast Asia": "État fantoche japonais en Asie du Sud-Est",
    "Japanese-backed Indian government in exile": "Gouvernement indien en exil soutenu par le Japon",
    "Javanese empire": "Empire javanais",
    "Javanese sultanate": "Sultanat javanais",
    "Khmer Rouge state": "État khmer rouge",
    "Kingdom in Britain": "Royaume de Grande-Bretagne",
    "Kingdom in highland Madagascar": "Royaume des hautes terres de Madagascar",
    "Kingdom on Borneo ruled by British rajahs": "Royaume de Bornéo gouverné par des rajahs britanniques",
    "Korean government in exile": "Gouvernement coréen en exil",
    "Korean kingdom": "Royaume coréen",
    "Lao kingdom": "Royaume lao",
    "Last Korean monarchy": "Dernière monarchie coréenne",
    "Last Muslim state in Iberia": "Dernier État musulman de la péninsule Ibérique",
    "Last imperial dynasty of China": "Dernière dynastie impériale de Chine",
    "League of German states": "Ligue d’États allemands",
    "Libyan state under Gaddafi": "État libyen sous Kadhafi",
    "Malay sultanate": "Sultanat malais",
    "Malay sultanate, now a state of Malaysia": "Sultanat malais, aujourd’hui un État de Malaisie",
    "Medieval Breton duchy": "Duché breton médiéval",
    "Medieval Celtic kingdom": "Royaume celte médiéval",
    "Medieval French county": "Comté français médiéval",
    "Medieval French duchy": "Duché français médiéval",
    "Medieval Georgian kingdom": "Royaume géorgien médiéval",
    "Medieval Iberian kingdom": "Royaume ibérique médiéval",
    "Medieval Korean kingdom": "Royaume coréen médiéval",
    "Medieval Scandinavian kingdom": "Royaume scandinave médiéval",
    "Medieval Serbian state": "État serbe médiéval",
    "Medieval Welsh kingdom": "Royaume gallois médiéval",
    "Medieval ecclesiastical state": "État ecclésiastique médiéval",
    "Medieval island kingdom": "Royaume insulaire médiéval",
    "Mexican federal republic": "République fédérale mexicaine",
    "Mongol dynasty in China": "Dynastie mongole en Chine",
    "Mongol khanate": "Khanat mongol",
    "Mongolian theocratic monarchy": "Monarchie théocratique mongole",
    "Muslim rebel movement in Central Asia": "Mouvement rebelle musulman d’Asie centrale",
    "Napoleon's island principality": "Principauté insulaire de Napoléon",
    "Napoleonic client republic": "République sœur napoléonienne",
    "Napoleonic client republic in Italy": "République sœur napoléonienne en Italie",
    "Napoleonic client state in Germany": "État satellite napoléonien en Allemagne",
    "Napoleonic client state in Italy": "État satellite napoléonien en Italie",
    "Napoleonic client state in Poland": "État satellite napoléonien en Pologne",
    "Native American nation": "Nation amérindienne",
    "Native American state in Florida": "État amérindien en Floride",
    "Nazi dictatorship": "Dictature nazie",
    "Neutral territory in Europe": "Territoire neutre en Europe",
    "North African dynasty": "Dynastie nord-africaine",
    "North African kingdom": "Royaume nord-africain",
    "North African republic": "République nord-africaine",
    "North African sultanate": "Sultanat nord-africain",
    "North American republic": "République nord-américaine",
    "North American republic, joined the United States": "République nord-américaine, intégrée aux États-Unis",
    "Ottoman province": "Province ottomane",
    "Ottoman vassal principality": "Principauté vassale ottomane",
    "Ottoman vassal state": "État vassal ottoman",
    "Pacific island kingdom": "Royaume insulaire du Pacifique",
    "Papal enclave in France": "Enclave pontificale en France",
    "Partisan republic in Ukraine": "République de partisans en Ukraine",
    "Persian empire": "Empire perse",
    "Peru under San Martín": "Le Pérou sous San Martín",
    "Philippine revolutionary society": "Société révolutionnaire philippine",
    "Philippine sultanate": "Sultanat philippin",
    "Polish client state": "État satellite polonais",
    "Polynesian island kingdom": "Royaume insulaire polynésien",
    "Portuguese kingdom": "Royaume portugais",
    "Princely state in India": "État princier de l’Inde",
    "Princely state in Pakistan": "État princier du Pakistan",
    "Proposed Greek republic on the Black Sea": "Projet de république grecque sur la mer Noire",
    "Proposed U.S. state": "Projet d’État américain",
    "Province of Portugal and then Brazil": "Province du Portugal puis du Brésil",
    "Rebel Irish republic": "République rebelle irlandaise",
    "Rebel kingdom in China": "Royaume rebelle en Chine",
    "Rebel movement in British North America": "Mouvement rebelle en Amérique du Nord britannique",
    "Rebel republic in British North America": "République rebelle en Amérique du Nord britannique",
    "Revolutionary society in British America": "Société révolutionnaire en Amérique britannique",
    "Self-declared republic in the Horn of Africa": "République autoproclamée dans la Corne de l’Afrique",
    "Self-governing South African homeland": "Bantoustan autonome d’Afrique du Sud",
    "Self-governing microstate": "Micro-État autonome",
    "Self-governing state in French West Africa": "État autonome d’Afrique-Occidentale française",
    "Seljuk Turkish sultanate": "Sultanat seldjoukide",
    "Separatist movement in southern Thailand": "Mouvement séparatiste du sud de la Thaïlande",
    "Short-lived Adriatic city-state": "Éphémère cité-État de l’Adriatique",
    "Short-lived Afghan rebel emirate": "Éphémère émirat rebelle afghan",
    "Short-lived Balkan principality": "Éphémère principauté balkanique",
    "Short-lived Caribbean empire": "Éphémère empire des Caraïbes",
    "Short-lived Caribbean republic": "Éphémère république des Caraïbes",
    "Short-lived Central American union": "Éphémère union centraméricaine",
    "Short-lived Chinese empire": "Éphémère empire chinois",
    "Short-lived European republic": "Éphémère république européenne",
    "Short-lived Finnish kingdom": "Éphémère royaume finlandais",
    "Short-lived Ingrian Finnish state": "Éphémère État des Finnois d’Ingrie",
    "Short-lived Japanese breakaway republic": "Éphémère république sécessionniste japonaise",
    "Short-lived Karelian state": "Éphémère État carélien",
    "Short-lived Kazakh government": "Éphémère gouvernement kazakh",
    "Short-lived Kurdish state": "Éphémère État kurde",
    "Short-lived Mexican empire": "Éphémère empire mexicain",
    "Short-lived Middle Eastern republic": "Éphémère république du Moyen-Orient",
    "Short-lived North African emirate": "Éphémère émirat nord-africain",
    "Short-lived North American republic": "Éphémère république nord-américaine",
    "Short-lived Philippine republic": "Éphémère république philippine",
    "Short-lived South American republic": "Éphémère république sud-américaine",
    "Short-lived Soviet government": "Éphémère gouvernement soviétique",
    "Short-lived Soviet republic": "Éphémère république soviétique",
    "Short-lived West African federation": "Éphémère fédération d’Afrique de l’Ouest",
    "Short-lived anti-Bolshevik government": "Éphémère gouvernement antibolchevique",
    "Short-lived anti-Bolshevik state in Siberia": "Éphémère État antibolchevique en Sibérie",
    "Short-lived breakaway republic in Papua New Guinea": "Éphémère république sécessionniste en Papouasie-Nouvelle-Guinée",
    "Short-lived breakaway state in Mali": "Éphémère État sécessionniste au Mali",
    "Short-lived breakaway state in Nigeria": "Éphémère État sécessionniste au Nigeria",
    "Short-lived communist state": "Éphémère État communiste",
    "Short-lived confederation in the Low Countries": "Éphémère confédération aux Pays-Bas",
    "Short-lived filibuster republic in Mexico": "Éphémère république flibustière au Mexique",
    "Short-lived island kingdom": "Éphémère royaume insulaire",
    "Short-lived island republic off Sardinia": "Éphémère république insulaire au large de la Sardaigne",
    "Short-lived island republic, joined Tanzania": "Éphémère république insulaire, intégrée à la Tanzanie",
    "Short-lived island state in the South Atlantic": "Éphémère État insulaire de l’Atlantique Sud",
    "Short-lived kingdom in Indochina": "Éphémère royaume en Indochine",
    "Short-lived republic on Taiwan": "Éphémère république à Taïwan",
    "Short-lived self-governing commune in the Pacific": "Éphémère commune autonome dans le Pacifique",
    "Short-lived state in the Caucasus": "Éphémère État du Caucase",
    "Short-lived union of Arab kingdoms": "Éphémère union de royaumes arabes",
    "Short-lived unrecognized state in southern Africa": "Éphémère État non reconnu d’Afrique australe",
    "Socialist Balkan federation": "Fédération socialiste balkanique",
    "Somali resistance state": "État de la résistance somalie",
    "South Africa under apartheid": "L’Afrique du Sud sous l’apartheid",
    "South African homeland, nominally independent": "Bantoustan sud-africain, indépendant en théorie",
    "South American confederation": "Confédération sud-américaine",
    "South American empire": "Empire sud-américain",
    "South American independent state": "État indépendant d’Amérique du Sud",
    "South American republic": "République sud-américaine",
    "Southeast Asian empire": "Empire d’Asie du Sud-Est",
    "Southeast Asian republic": "République d’Asie du Sud-Est",
    "Southern Italian kingdom": "Royaume d’Italie du Sud",
    "Soviet buffer state in the Russian Far East": "État tampon soviétique en Extrême-Orient russe",
    "Soviet republic": "République soviétique",
    "Soviet satellite state in Central Asia": "État satellite soviétique d’Asie centrale",
    "Spanish republic": "République espagnole",
    "Spice Islands sultanate": "Sultanat des îles aux épices",
    "Sri Lankan kingdom": "Royaume du Sri Lanka",
    "Sultanate in Sumatra": "Sultanat de Sumatra",
    "Sultanate on Borneo": "Sultanat de Bornéo",
    "Sultanate on Sulawesi": "Sultanat de Célèbes",
    "Swiss city-republic": "Cité-république suisse",
    "Tatar khanate": "Khanat tatar",
    "Tiny island kingdom off Sardinia": "Minuscule royaume insulaire au large de la Sardaigne",
    "Traditional kingdom in Côte d'Ivoire": "Royaume traditionnel de Côte d’Ivoire",
    "Traditional kingdom in Uganda": "Royaume traditionnel d’Ouganda",
    "Turkoman tribal confederation": "Confédération tribale turkmène",
    "UN trust territory in the Pacific": "Territoire sous tutelle de l’ONU dans le Pacifique",
    "Ukrainian settlement in the Russian Far East": "Peuplement ukrainien en Extrême-Orient russe",
    "Union of Arab states": "Union d’États arabes",
    "Union of Egypt and Syria": "Union de l’Égypte et de la Syrie",
    "Union of Spain and Portugal": "Union de l’Espagne et du Portugal",
    "Union of the Scandinavian kingdoms": "Union des royaumes scandinaves",
    "Unrecognized kingdom in South America": "Royaume non reconnu d’Amérique du Sud",
    "Unrecognized micronation in the South Atlantic": "Micronation non reconnue dans l’Atlantique Sud",
    "Unrecognized republic in South America": "République non reconnue d’Amérique du Sud",
    "Unrecognized state in southern Africa": "État non reconnu d’Afrique australe",
    "Uruguayan independence fighters": "Combattants de l’indépendance uruguayenne",
    "Uyghur republic in Central Asia": "République ouïghoure d’Asie centrale",
    "Venetian crusader duchy in the Aegean": "Duché croisé vénitien en mer Égée",
    "Village republic in Lithuania": "République villageoise en Lituanie",
    "West African empire": "Empire d’Afrique de l’Ouest",
    "West African kingdom": "Royaume d’Afrique de l’Ouest",
    "West African republic": "République d’Afrique de l’Ouest",
    "West African republic, joined Liberia": "République d’Afrique de l’Ouest, intégrée au Liberia",

    // ── Codex: Flag Proposals, each proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail) ──
    "Proposed as a new flag for New Zealand before the 2015–2016 referendums":
      "Proposé comme nouveau drapeau de la Nouvelle-Zélande avant les référendums de 2015–2016",
    "On the longlist of 40 for New Zealand's 2015 flag referendum":
      "Parmi les 40 projets présélectionnés pour le référendum néo-zélandais de 2015 sur le drapeau",
    "Added to New Zealand's first flag referendum in 2015 after a petition":
      "Ajouté au premier référendum néo-zélandais sur le drapeau en 2015 après une pétition",
    "A joke entry in New Zealand's 2015 flag search that became an internet favorite":
      "Une proposition pour rire lors de la recherche d’un nouveau drapeau néo-zélandais en 2015, devenue culte sur Internet",
    "One of the five designs in New Zealand's first flag referendum, in 2015":
      "L’un des cinq projets du premier référendum néo-zélandais sur le drapeau, en 2015",
    "Won New Zealand's first flag referendum in 2015, then lost to the current flag in 2016, 43% to 57%":
      "A remporté le premier référendum néo-zélandais sur le drapeau en 2015, puis a perdu face au drapeau actuel en 2016, 43 % contre 57 %",
    "Proposed for Canada before the Maple Leaf flag was adopted in 1965":
      "Proposé pour le Canada avant l’adoption du drapeau à la feuille d’érable en 1965",
    "Won the newspaper La Presse's 1926 contest for a Canadian flag":
      "A remporté le concours du journal La Presse pour un drapeau canadien, en 1926",
    "Won a 1963 flag contest run by the magazines Weekend and Canadian Art":
      "A remporté un concours de drapeaux des magazines Weekend et Canadian Art, en 1963",
    "Proposed during Canada's Great Flag Debate of 1964":
      "Proposé pendant le grand débat canadien sur le drapeau, en 1964",
    "Prime Minister Lester B. Pearson's first choice in the Great Flag Debate of 1964":
      "Le premier choix du Premier ministre Lester B. Pearson lors du grand débat sur le drapeau, en 1964",
    "A finalist of the parliamentary flag committee in 1964":
      "Finaliste du comité parlementaire du drapeau en 1964",
    "Today's flag with blue bars added for French Canada":
      "Le drapeau actuel, avec des bandes bleues ajoutées pour le Canada français",
    "From the Melbourne Herald's flag contest of 1900, before Federation":
      "Issu du concours de drapeaux du Melbourne Herald de 1900, avant la Fédération",
    "An entry in the 1901 Federal Flag Design Competition":
      "Un projet du concours fédéral de dessin du drapeau de 1901",
    "Proposed in Australia's debate over a flag without the Union Jack":
      "Proposé dans le débat australien sur un drapeau sans l’Union Jack",
    "A finalist in The Daily Telegraph's flag contest of 1982":
      "Finaliste du concours de drapeaux du Daily Telegraph de 1982",
    "From The Advertiser's flag contest of 1992":
      "Issu du concours de drapeaux de The Advertiser de 1992",
    "From A Current Affair's flag contest of 1993":
      "Issu du concours de drapeaux de l’émission A Current Affair de 1993",
    "One of 23 designs shortlisted for a new Fijian flag in 2015; the change was dropped in 2016":
      "L’un des 23 projets retenus pour un nouveau drapeau des Fidji en 2015 ; le changement a été abandonné en 2016",
    "Proposed in the dispute of 1925–1928 over South Africa's first national flag":
      "Proposé lors du conflit de 1925–1928 sur le premier drapeau national de l’Afrique du Sud",
    "A 1965 design with a springbok and a protea":
      "Un projet de 1965 avec un springbok et une protée",
    "On the 1993 shortlist of the Commission on National Symbols":
      "Sur la liste finale de 1993 de la Commission des symboles nationaux",
    "Rejected in February 1994, weeks before today's flag was chosen":
      "Rejeté en février 1994, quelques semaines avant le choix du drapeau actuel",
    "Put forward by the African National Congress in 1994":
      "Présenté par le Congrès national africain en 1994",
    "Unveiled for the new Iraq in 2004, then dropped after wide criticism":
      "Dévoilé pour le nouvel Irak en 2004, puis abandonné après de vives critiques",
    "Proposed in 2008, when Iraq was replacing its flag":
      "Proposé en 2008, quand l’Irak remplaçait son drapeau",
    "One of the designs weighed in 1949, when South Korea fixed the form of its flag":
      "L’un des projets étudiés en 1949, quand la Corée du Sud a fixé la forme de son drapeau",
    "Sent to The Irish Times by an unnamed reader":
      "Envoyé à l’Irish Times par un lecteur anonyme",
    "Sent to Éamon de Valera, adding a cross for Ireland's Christian faith":
      "Envoyé à Éamon de Valera, avec une croix pour la foi chrétienne de l’Irlande",
    "Printed in The Drogheda Independent":
      "Publié dans The Drogheda Independent",
    "Designed for a communist Ireland":
      "Conçu pour une Irlande communiste",
    "One of the designs drawn up in 1604 for a flag joining England and Scotland":
      "L’un des projets dessinés en 1604 pour un drapeau unissant l’Angleterre et l’Écosse",
    "Proposed in 1801 to bring Ireland into the Union Flag":
      "Proposé en 1801 pour faire entrer l’Irlande dans l’Union Jack",
    "A tricolour for a British republic":
      "Un drapeau tricolore pour une république britannique",
    "Proposed in 2007 to add the Welsh dragon to the Union Flag":
      "Proposé en 2007 pour ajouter le dragon gallois à l’Union Jack",
    "Drawn up for a United Kingdom without Scotland, before the 2014 referendum":
      "Dessiné pour un Royaume-Uni sans l’Écosse, avant le référendum de 2014",
    "Proposed during the Weimar Republic's dispute over the national flag":
      "Proposé pendant la querelle du drapeau sous la république de Weimar",
    "Josef Wirmer's design, put forward for West Germany in 1948":
      "Le projet de Josef Wirmer, présenté pour l’Allemagne de l’Ouest en 1948",
    "Proposed in 1948 for the new West German state":
      "Proposé en 1948 pour le nouvel État ouest-allemand",
    "Theodor Herzl's flag, described in his book The Jewish State (1896)":
      "Le drapeau de Theodor Herzl, décrit dans son livre L’État des Juifs (1896)",
    "Entered in the 1948 contest for Israel's flag":
      "Présenté au concours de 1948 pour le drapeau d’Israël",
    "Proposed in 1814–1815, as Norway sought a flag of its own":
      "Proposé en 1814–1815, quand la Norvège cherchait son propre drapeau",
    "Proposed to the Storting in 1821, when Norway chose its flag":
      "Présenté au Storting en 1821, quand la Norvège a choisi son drapeau",
    "A Norwegian flag without the Christian cross, proposed in 2014":
      "Un drapeau norvégien sans la croix chrétienne, proposé en 2014",
    "Proposed before Iceland adopted its flag in 1915":
      "Proposé avant que l’Islande adopte son drapeau en 1915",
    "Independent Jamaica's first design, dropped in 1962 for looking too like Tanganyika's flag":
      "Le premier projet de la Jamaïque indépendante, écarté en 1962 car trop proche du drapeau du Tanganyika",
    "Proposed for Jamaica's independence in 1962":
      "Proposé pour l’indépendance de la Jamaïque en 1962",
    "One of the designs offered for Bosnia and Herzegovina in 1997":
      "L’un des projets présentés pour la Bosnie-Herzégovine en 1997",
    "Put forward by High Representative Carlos Westendorp in 1997":
      "Présenté par le haut représentant Carlos Westendorp en 1997",
    "Entered in the 2008 contest for Kosovo's flag":
      "Présenté au concours de 2008 pour le drapeau du Kosovo",
    "A proposed change to the Philippine flag, never made":
      "Une modification proposée du drapeau philippin, jamais adoptée",
    "Sent in by the public in 1991, after independence":
      "Envoyé par le public en 1991, après l’indépendance",
    "Lost the 1995 referendum to a design based on the Soviet-era flag":
      "A perdu le référendum de 1995 face à un projet inspiré du drapeau de l’époque soviétique",
    "The British colonial government's design for independent Cyprus, turned down in 1959":
      "Le projet du gouvernement colonial britannique pour Chypre indépendante, refusé en 1959",
    "For the United Cyprus Republic of the 2004 Annan Plan, which voters rejected":
      "Pour la République unie de Chypre du plan Annan de 2004, que les électeurs ont rejeté",
    "Today's design with the gold and aquamarine swapped; the Bahamas kept its own":
      "Le dessin actuel, l’or et l’aigue-marine inversés ; les Bahamas ont gardé le leur",
    "Lord Mountbatten's 1947 suggestion, with the Union Jack in the corner; India turned it down":
      "La suggestion de lord Mountbatten en 1947, avec l’Union Jack dans le coin ; l’Inde l’a refusée",
    "Mao Zedong's first choice in 1949, dropped after criticism of its yellow stripe":
      "Le premier choix de Mao Zedong en 1949, écarté après des critiques sur sa bande jaune",
    "Zeng Liansong's design, the basis of China's flag":
      "Le projet de Zeng Liansong, à l’origine du drapeau chinois",
    "International orange to stand out on the ice, with the emblem at the hoist so a wind-frayed flag keeps it":
      "Orange international pour se voir sur la glace, l’emblème côté hampe pour qu’un drapeau effiloché par le vent le garde",
    "A white map of the continent on blue, inspired by the Antarctic Treaty emblem":
      "Une carte blanche du continent sur fond bleu, inspirée de l’emblème du traité sur l’Antarctique",
    "Navy and white, with a white peak whose shadow forms a compass arrow pointing south":
      "Bleu marine et blanc, avec un pic blanc dont l’ombre forme une flèche de boussole pointée vers le sud",
    "Bartram's 2024 redesign: the continent in multicolored dots, for the microplastics in Antarctica":
      "La refonte de Bartram en 2024 : le continent en points multicolores, pour les microplastiques en Antarctique",
    // ── Codex: Greek Life, each organization's line, its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail) ──
    "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South":
      "Fondée en 1856 à l’University of Alabama ; la seule fraternité nationale née dans le Sud d’avant la guerre de Sécession",
    "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon":
      "Fondée en 1855 à la Miami University par des membres qui avaient quitté Delta Kappa Epsilon",
    "Founded at the University of Virginia in 1868; known as PIKE":
      "Fondée en 1868 à l’University of Virginia ; surnommée PIKE",
    "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp":
      "Fondée en 1901 au Richmond College, aujourd’hui University of Richmond ; surnommée SigEp",
    "Founded at the University of Virginia in 1869; one of the largest fraternities":
      "Fondée en 1869 à l’University of Virginia ; l’une des plus grandes fraternités",
    "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad":
      "Fondée en 1865 au Virginia Military Institute ; membre de la Lexington Triad",
    "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad":
      "Fondée en 1869 au Virginia Military Institute ; membre de la Lexington Triad",
    "Founded at Boston University in 1909; the third-largest fraternity by members initiated":
      "Fondée en 1909 à la Boston University ; la troisième fraternité par le nombre de membres initiés",
    "Founded at Miami University in 1848; part of the Miami Triad":
      "Fondée en 1848 à la Miami University ; membre de la Miami Triad",
    "Founded at Miami University in 1839; the oldest of the Miami Triad":
      "Fondée en 1839 à la Miami University ; la plus ancienne de la Miami Triad",
    "Founded at Bethany College, then in Virginia, in 1858":
      "Fondée en 1858 au Bethany College, alors en Virginie",
    "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI":
      "Fondée en 1848 au Jefferson College, en Pennsylvanie ; surnommée FIJI",
    "Founded at Norwich University, then in Norwich, Vermont, in 1856":
      "Fondée en 1856 à la Norwich University, alors à Norwich, dans le Vermont",
    "Founded at the College of Charleston in 1904":
      "Fondée en 1904 au College of Charleston",
    "Founded at Washington College, now Washington and Lee University, in 1865":
      "Fondée en 1865 au Washington College, aujourd’hui Washington and Lee University",
    "Founded at the City College of New York in 1899, open to men of every faith":
      "Fondée en 1899 au City College of New York, ouverte aux hommes de toutes les religions",
    "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo":
      "Fondée en 1852 au Jefferson College, en Pennsylvanie ; une moitié du Jefferson Duo",
    "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States":
      "Fondée en 1845 à Yale ; la dixième plus ancienne fraternité sociale des États-Unis",
    "Founded at Illinois Wesleyan University in 1899; known as Teke":
      "Fondée en 1899 à l’Illinois Wesleyan University ; surnommée Teke",
    "Founded at the City College of New York in 1898; the first Jewish fraternity":
      "Fondée en 1898 au City College of New York ; la première fraternité juive",
    "Founded at New York University in 1913, on Jewish principles":
      "Fondée en 1913 à la New York University, sur des principes juifs",
    "Founded at Cornell University in 1890 as a fraternity for law students":
      "Fondée en 1890 à la Cornell University comme fraternité d’étudiants en droit",
    "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity":
      "Fondée en 1834 au Williams College ; la sixième plus ancienne fraternité masculine à lettres grecques",
    "Founded at the University of Pennsylvania in 1850; its members are called Skulls":
      "Fondée en 1850 à l’University of Pennsylvania ; ses membres sont appelés les Skulls",
    "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873":
      "Fondée en 1873 au Massachusetts Agricultural College, aujourd’hui UMass Amherst",
    "Founded at Vincennes University, Indiana, in 1897":
      "Fondée en 1897 à la Vincennes University, dans l’Indiana",
    "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War":
      "Fondée en 1864 au Rensselaer Polytechnic Institute ; la seule fraternité née pendant la guerre de Sécession",
    "Founded at the University of Michigan in 1904 by undergraduate Freemasons":
      "Fondée en 1904 à l’University of Michigan par des étudiants francs-maçons",
    "Founded at Ohio State University in 1904; a fraternity for agriculture":
      "Fondée en 1904 à l’Ohio State University ; une fraternité tournée vers l’agriculture",
    "Founded at Union College, New York, in 1841":
      "Fondée en 1841 à l’Union College, dans l’État de New York",
    "Founded at Yale in 1844; its flags have been to the North Pole and the Moon":
      "Fondée en 1844 à Yale ; ses drapeaux sont allés au pôle Nord et sur la Lune",
    "Founded at Union College, New York, in 1833":
      "Fondée en 1833 à l’Union College, dans l’État de New York",
    "Founded at the University of Central Missouri in 1920 by friends who had served in World War I":
      "Fondée en 1920 à l’University of Central Missouri par des amis qui avaient servi pendant la Première Guerre mondiale",
    "Founded at the University of Illinois in 1907, for students of engineering and the sciences":
      "Fondée en 1907 à l’University of Illinois, pour les étudiants en ingénierie et en sciences",
    "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference":
      "Fondée en 1847 à la New York University ; membre fondateur de la North American Interfraternity Conference",
    "Founded at the University of Missouri in 1905":
      "Fondée en 1905 à l’University of Missouri",
    "Founded at Hamilton College, New York, in 1832 as a literary society":
      "Fondée en 1832 au Hamilton College, dans l’État de New York, comme société littéraire",
    "Founded at the City College of New York in 1909; known as Sammy":
      "Fondée en 1909 au City College of New York ; surnommée Sammy",
    "Founded at Cornell University in 1906; the first intercollegiate Black fraternity":
      "Fondée en 1906 à la Cornell University ; la première fraternité noire interuniversitaire",
    "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine":
      "Fondée en 1911 à l’Indiana University ; une fraternité historiquement noire des Divine Nine",
    "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council":
      "Fondée en 1911 à la Howard University ; membre fondateur du National Pan-Hellenic Council",
    "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine":
      "Fondée en 1914 à la Howard University ; une fraternité historiquement noire des Divine Nine",
    "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine":
      "Fondée en 1963 au Morgan State College, à Baltimore ; la plus jeune des Divine Nine",
    "Founded at UCLA in 1981; the largest Asian American interest fraternity":
      "Fondée en 1981 à l’UCLA ; la plus grande fraternité tournée vers les Américains d’origine asiatique",
    "Founded at Kean College, New Jersey, in 1975; a Latino fraternity":
      "Fondée en 1975 au Kean College, dans le New Jersey ; une fraternité latino",
    "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots":
      "Fondée en 1986 à l’University of Iowa ; une fraternité multiculturelle aux racines latinos",
    "Founded at Cornell University in 1982; known as La Unidad Latina":
      "Fondée en 1982 à la Cornell University ; connue sous le nom de La Unidad Latina",
    "Drawn by Globalio from the organization’s flag":
      "Dessiné par Globalio d’après le drapeau de l’organisation",
    "Founded at Texas Tech University in 1987; a multicultural fraternity":
      "Fondée en 1987 à la Texas Tech University ; une fraternité multiculturelle",
    "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members":
      "Fondée en 1919 à l’Oklahoma A&M College, aujourd’hui l’Oklahoma State University ; la fraternité honorifique des membres des orchestres universitaires",
    "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts":
      "Fondée en 1999 à l’université de Dayton ; une fraternité pour les Eagle Scouts",
    "Founded at DePauw University, Indiana, in 1885":
      "Fondée en 1885 à la DePauw University, dans l’Indiana",
    "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women":
      "Fondée en 1851 au Wesleyan College, en Géorgie ; la plus ancienne société secrète féminine",
    "Founded at Barnard College in 1909 by seven Jewish students":
      "Fondée en 1909 au Barnard College par sept étudiantes juives",
    "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad":
      "Fondée en 1904 à la Syracuse University ; la plus jeune de la Syracuse Triad",
    "Founded at Barnard College, New York, in 1897":
      "Fondée en 1897 au Barnard College, à New York",
    "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast":
      "Fondée en 1872 à la Syracuse University ; la première fraternité féminine du Nord-Est",
    "Founded at what is now Longwood University, Virginia, in 1901":
      "Fondée en 1901 dans l’actuelle Longwood University, en Virginie",
    "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899":
      "Fondée en 1899 au Michigan State Normal College, aujourd’hui Eastern Michigan University",
    "Founded at Lombard College, Illinois, in 1893":
      "Fondée en 1893 au Lombard College, dans l’Illinois",
    "Founded at the University of Arkansas in 1895; the largest women's fraternity":
      "Fondée en 1895 à l’University of Arkansas ; la plus grande fraternité féminine",
    "Founded at Boston University in 1888; known as Tri Delta":
      "Fondée en 1888 à la Boston University ; surnommée Tri Delta",
    "Founded at the Lewis School in Oxford, Mississippi, in 1873":
      "Fondée en 1873 à la Lewis School d’Oxford, dans le Mississippi",
    "Founded at New York University Law School in 1917":
      "Fondée en 1917 à la faculté de droit de la New York University",
    "Founded at Miami University in 1902":
      "Fondée en 1902 à la Miami University",
    "Founded at Syracuse University in 1874; the first to call itself a sorority":
      "Fondée en 1874 à la Syracuse University ; la première à se dire « sorority »",
    "Founded at DePauw University in 1870; the first Greek-letter fraternity for women":
      "Fondée en 1870 à la DePauw University ; la première fraternité à lettres grecques pour femmes",
    "Founded at what is now Longwood University, Virginia, in 1897":
      "Fondée en 1897 dans l’actuelle Longwood University, en Virginie",
    "Founded at Monmouth College, Illinois, in 1870":
      "Fondée en 1870 au Monmouth College, dans l’Illinois",
    "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society":
      "Fondée en 1852 au Wesleyan College, en Géorgie, sous le nom de Philomathean Society",
    "Founded at Hunter College in 1913; the first nonsectarian sorority":
      "Fondée en 1913 au Hunter College ; la première sororité non confessionnelle",
    "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis":
      "Fondée en 1867 au Monmouth College, dans l’Illinois, sous le nom d’I.C. Sorosis",
    "Founded at Cornell University in 1917 by Jewish women":
      "Fondée en 1917 à la Cornell University par des femmes juives",
    "Founded at Colby College, Maine, in 1874":
      "Fondée en 1874 au Colby College, dans le Maine",
    "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma":
      "Fondée en 1898 dans l’actuelle Longwood University, en Virginie ; surnommée Tri Sigma",
    "Founded at the University of Michigan in 1912":
      "Fondée en 1912 à l’University of Michigan",
    "Founded at what is now Longwood University, Virginia, in 1898":
      "Fondée en 1898 dans l’actuelle Longwood University, en Virginie",
    "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine":
      "Fondée en 1908 à la Howard University ; une sororité historiquement noire des Divine Nine",
    "Founded at Howard University in 1913 by 22 women":
      "Fondée en 1913 à la Howard University par 22 femmes",
    "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine":
      "Fondée en 1920 à la Howard University ; une sororité historiquement noire des Divine Nine",
    "Founded in Indianapolis in 1922 by seven teachers":
      "Fondée en 1922 à Indianapolis par sept enseignantes",
    "Founded at Kean College, New Jersey, in 1975; the first Latina sorority":
      "Fondée en 1975 au Kean College, dans le New Jersey ; la première sororité latina",
    "Founded at the University of Iowa in 1990; a multicultural sorority":
      "Fondée en 1990 à l’University of Iowa ; une sororité multiculturelle",
    "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority":
      "Fondée en 1990 à l’University of California, Berkeley ; une sororité tournée vers les Américaines d’origine asiatique",
    "Founded at Texas Tech University in 1987; a Latina service sorority":
      "Fondée en 1987 à la Texas Tech University ; une sororité latina tournée vers le bénévolat",
    "Purple, with a red diagonal band edged in gold and a gold star on the band":
      "Violet, avec une bande diagonale rouge bordée d’or et une étoile d’or sur la bande",
    "Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars":
      "Violet, avec une croix et un croissant d’or portant un écu vert aux lettres ΛΧΑ en or, dans un triangle de trois étoiles d’or",
    "Three vertical stripes: blue with three white stars, white with ΦΔΘ in blue, and blue with three white stars":
      "Trois bandes verticales : bleue avec trois étoiles blanches, blanche avec ΦΔΘ en bleu, et bleue avec trois étoiles blanches",
    "Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon":
      "Trois bandes horizontales bleue, blanche et bleue, avec trois étoiles en triangle autour du dragon de Beta",
    "A purple field with a gold center, and the letters ΔΤΔ in white, edged in purple, in the upper corner":
      "Un champ violet au centre doré, avec les lettres ΔΤΔ en blanc, bordées de violet, dans le coin supérieur",
    "Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center":
      "Trois bandes horizontales égales, noire, blanche et or, avec un serpent d’or enroulé au centre",
    "A cherry-red field with a gray diagonal band bearing five cherry-red outlined triangles":
      "Un champ rouge cerise avec une bande diagonale grise chargée de cinq triangles évidés rouge cerise",
    "Light blue stripes at each side and a white center stripe with the letters ZBT in gold":
      "Des bandes bleu clair de chaque côté et une bande centrale blanche aux lettres ZBT en or",
    "Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold":
      "Noir, avec les lettres ΦΚΣ au centre et une tête de mort sur tibias croisés dans le coin supérieur, le tout en or",
    "Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left":
      "Trois bandes horizontales rouge, argent et rouge, avec ΦΣΚ sur l’argent et les Tumbling T’s dans un triangle en haut à gauche",
    "Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it":
      "Trois bandes verticales or, noire et or, avec les armoiries au centre et le nom en or au-dessus",
    "Three stripes of blue, gold and crimson, with a rampant lion on the gold":
      "Trois bandes bleue, or et cramoisie, avec un lion rampant sur l’or",
    "A gray field with a yellow T, and the coat of arms on the T":
      "Un champ gris avec un T jaune, et les armoiries sur le T",
    "Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill":
      "Trois bandes horizontales : bleu foncé avec dix étoiles d’or, bleu clair avec ΑΞΔ en or, et bleu foncé avec une plume d’or",
    "A white pennant with the letters ΚΔ in olive green":
      "Un fanion blanc aux lettres ΚΔ vert olive",
    "In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha":
      "En bleu turquoise et gris acier, avec les armoiries entourées des mots Zeta Tau Alpha",
    "royal purple and old gold":
      "pourpre royal et vieil or",
    "garnet and old gold":
      "grenat et vieil or",
    "scarlet, white and emerald green":
      "écarlate, blanc et vert émeraude",
    "nile green and carnation white":
      "vert Nil et blanc œillet",
    "gold and blue":
      "or et bleu",
    "azure blue and silver":
      "bleu azur et argent",
    "dark green and gold":
      "vert foncé et or",
    "purple and gold":
      "violet et or",
    "garnet and gold":
      "grenat et or",
    "azure blue and white":
      "bleu azur et blanc",
    "green, white and gold":
      "vert, blanc et or",
    "purple and white":
      "violet et blanc",
    "old gold and black":
      "vieil or et noir",
    "crimson and cream":
      "cramoisi et crème",
    "royal blue and white":
      "bleu roi et blanc",
    "charcoal brown and gilded gold":
      "brun charbon et or doré",
    "brown and white":
      "brun et blanc",
    "royal purple and white":
      "pourpre royal et blanc",
    "brown, gold, white and red":
      "brun, or, blanc et rouge",
    "scarlet, silver and black":
      "écarlate, argent et noir",
    "scarlet red and olive green":
      "rouge écarlate et vert olive",
    "azure and white":
      "azur et blanc",
    "green and white":
      "vert et blanc",
    "red, buff and green":
      "rouge, chamois et vert",
    "cardinal":
      "rouge cardinal",
    "bordeaux and silver":
      "bordeaux et argent",
    "crimson, pearl white, palm green and gold":
      "cramoisi, blanc nacré, vert palmier et or",
    "emerald green and gold":
      "vert émeraude et or",
    "cardinal and straw":
      "rouge cardinal et paille",
    "silver, gold and cerulean blue":
      "argent, or et bleu céruléen",
    "bronze, pink and blue":
      "bronze, rose et bleu",
    "royal purple and pure gold":
      "pourpre royal et or pur",
    "rose and green":
      "rose et vert",
    "pink and brown":
      "rose et brun",
    "black and gold":
      "noir et or",
    "dark blue and light blue":
      "bleu foncé et bleu clair",
    "rose and white":
      "rose et blanc",
    "king blue and gold":
      "bleu roi et or",
    "wine and silver blue":
      "lie-de-vin et bleu argenté",
    "café au lait and old blue":
      "café au lait et vieux bleu",
    "maroon and lavender":
      "marron et lavande",
    "blue, gold and silver":
      "bleu, or et argent",
    "salmon pink and apple green":
      "rose saumon et vert pomme",
    "royal blue and gold":
      "bleu roi et or",
    "burgundy and gray":
      "bordeaux et gris",
    "shocking pink and majestic purple":
      "rose vif et pourpre majestueux",
    "pink and maroon":
      "rose et marron",
    "Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white":
      "Trois bandes verticales cramoisie, blanche et vieil or, avec une croix à huit pointes sur le blanc",
    "military red and white":
      "rouge militaire et blanc",
    "red and buff":
      "rouge et chamois",
  },
}

export default part
