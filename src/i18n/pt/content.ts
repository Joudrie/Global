// Brazilian Portuguese for data text shown in play: the Codex's country
// overviews (also on the World Cup cards), the World Cup's three teams without a
// Codex entry, Flag News and Atlas's hints and clues. Wired where shown with t(…)
// (CodexCountry, WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Portuguese is updated, never a stale fact.
// Left as published, on purpose: Flag News sources, and each Atlas map's catalogue
// record (title, maker, publisher, credit). Merged in ../pt-data.ts, the chunk
// loaded right after the first render. Exactly the keys of ../de/content.ts, in
// the same order (scripts/i18n.test.mjs checks). Rules and names: ../README.md
// and ../glossary-pt.md.
//
// Written as a Brazilian encyclopedia or news site for teens would put it.
// Countries take their article from ../countryCase.ts → PT ("a bandeira do
// Chade", "em Honduras"); capitals and places as ../pt/places.ts names them
// (Moscou, Kiev, Uagadugu, Iaundé). Numbers as Brazil writes them: "3.400 anos",
// "4,6 metros", "1:1,65", "43%"; round ones in words ("6 mil ilhas", "385 mil
// votos", "1,3 bilhão"); a non-breaking space between a number and "km".
// Centuries in Roman numerals ("século XV"), "d.C." / "a.C.", "1º de janeiro".
// Year ranges keep the English en dash ("1998–99", "2022–2026").
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
    // ── Codex: country overviews (data/codex.ts CODEX_SUMMARIES), by region ──
    // AL
    "Albania is a small Balkan nation on the Adriatic and Ionian coasts of southeastern Europe, bordered by Montenegro, Kosovo, North Macedonia, and Greece. Once one of the most isolated countries in the world under communist rule until 1991, it has since opened significantly to the wider world. The country is known for its ancient Illyrian heritage, its distinctive double-headed eagle national symbol, and its well-preserved Ottoman-era cities such as UNESCO-listed Gjirokastër.":
      "A Albânia é um pequeno país dos Bálcãs, no litoral dos mares Adriático e Jônico, no sudeste da Europa, e faz fronteira com Montenegro, o Kosovo, a Macedônia do Norte e a Grécia. Sob o regime comunista, que durou até 1991, foi um dos países mais isolados do mundo; desde então, se abriu bastante ao resto do mundo. O país é conhecido pela antiga herança ilíria, pela marcante águia de duas cabeças que é seu símbolo nacional e por cidades da época otomana muito bem preservadas, como Gjirokastër, Patrimônio Mundial da UNESCO.",
    // AD
    "Andorra is a tiny microstate nestled in the Pyrenean mountains between France and Spain, one of Europe's smallest countries. It has been jointly governed as a co-principality by the French head of state and the Bishop of Urgell since 1278, an arrangement unique in the modern world. Despite its small size, Andorra is a popular destination known for duty-free shopping, skiing, and spectacular mountain scenery.":
      "Andorra é um microestado minúsculo encravado nos Pireneus, entre a França e a Espanha, e um dos menores países da Europa. Desde 1278, o país é governado como um coprincipado pelo chefe de Estado francês e pelo bispo de Urgell, um arranjo sem igual no mundo de hoje. Apesar do tamanho, Andorra é um destino muito procurado, conhecido pelas compras livres de impostos, pelo esqui e por paisagens de montanha espetaculares.",
    // AT
    "Austria is a landlocked country in Central Europe known for its alpine scenery, imperial architecture, and extraordinary musical heritage. For centuries it was the center of the Habsburg Empire, one of Europe's most powerful dynasties, which shaped the culture of the entire continent. Vienna, the capital, was home to Mozart, Beethoven, Schubert, Brahms, and Mahler, and remains one of the world's preeminent cultural cities.":
      "A Áustria é um país sem saída para o mar na Europa Central, conhecido pelas paisagens alpinas, pela arquitetura imperial e por uma herança musical extraordinária. Durante séculos, foi o centro do império dos Habsburgos, uma das dinastias mais poderosas da Europa, que moldou a cultura de todo o continente. Viena, a capital, foi o lar de Mozart, Beethoven, Schubert, Brahms e Mahler e continua sendo uma das cidades culturais mais importantes do mundo.",
    // BY
    "Belarus is a landlocked country in Eastern Europe bordered by Russia, Ukraine, Poland, Lithuania, and Latvia, maintaining close political and economic ties with Russia. Minsk, the capital, was almost entirely destroyed during World War II and was meticulously rebuilt in an imposing Soviet architectural style with wide boulevards and grand public squares. The country has a rich tradition of folk art, weaving, and woodcraft.":
      "A Bielorrússia é um país sem saída para o mar no Leste Europeu que faz fronteira com a Rússia, a Ucrânia, a Polônia, a Lituânia e a Letônia e mantém laços políticos e econômicos estreitos com a Rússia. Minsk, a capital, foi quase totalmente destruída na Segunda Guerra Mundial e reconstruída com todo o cuidado num imponente estilo arquitetônico soviético, com largas avenidas e grandes praças públicas. O país tem uma rica tradição de arte popular, tecelagem e artesanato em madeira.",
    // BE
    "Belgium is a small but densely populated country in Western Europe that serves as the de facto capital of the European Union, hosting the EU's major institutions in Brussels. The country is divided into three linguistic communities — Dutch-speaking Flanders, French-speaking Wallonia, and a small German-speaking area — giving it a complex federal structure. Belgium is celebrated globally for its chocolate, beer, waffles, and its rich tradition of comic art.":
      "A Bélgica é um país pequeno, mas densamente povoado, da Europa Ocidental e, na prática, a capital da União Europeia: as principais instituições do bloco ficam em Bruxelas. O país se divide em três comunidades linguísticas: Flandres, de língua holandesa, a Valônia, de língua francesa, e uma pequena região de língua alemã. Por isso, tem uma estrutura federal complexa. A Bélgica é famosa no mundo todo pelo chocolate, pela cerveja, pelos waffles e por sua rica tradição de histórias em quadrinhos.",
    // BA
    "Bosnia and Herzegovina is a country in the western Balkans with a complex administrative structure established by the 1995 Dayton Agreement following the Bosnian War. The country is home to a mix of Bosniak, Serb, and Croat communities sharing a mountainous, almost landlocked landscape threaded with rivers. Sarajevo, the capital, famously hosted the 1984 Winter Olympics and is known for its blend of Ottoman, Austro-Hungarian, and socialist architectural heritage.":
      "A Bósnia e Herzegovina é um país dos Bálcãs ocidentais com uma estrutura administrativa complexa, criada pelo Acordo de Dayton de 1995, depois da Guerra da Bósnia. Ali convivem bosníacos, sérvios e croatas, numa paisagem montanhosa, cortada por rios e quase sem saída para o mar. Sarajevo, a capital, ficou famosa por sediar os Jogos Olímpicos de Inverno de 1984 e é conhecida pela mistura de arquitetura otomana, austro-húngara e socialista.",
    // BG
    "Bulgaria is a country in southeastern Europe on the Black Sea coast with one of the longest recorded national histories in Europe, having been founded as a state in 681 AD. The Cyrillic alphabet, now used by hundreds of millions of people, was developed in the First Bulgarian Empire in the 9th century by disciples of Saints Cyril and Methodius. Bulgaria is known for its rose oil production, ancient Thracian treasures, Black Sea resorts, and UNESCO-listed Rila Monastery.":
      "A Bulgária é um país do sudeste da Europa, no litoral do mar Negro, com uma das histórias nacionais registradas mais longas do continente: foi fundada como estado em 681 d.C. O alfabeto cirílico, hoje usado por centenas de milhões de pessoas, foi criado no Primeiro Império Búlgaro, no século IX, por discípulos dos santos Cirilo e Metódio. A Bulgária é conhecida pela produção de óleo de rosas, pelos antigos tesouros trácios, pelos balneários do mar Negro e pelo Mosteiro de Rila, Patrimônio Mundial da UNESCO.",
    // HR
    "Croatia stretches along the eastern Adriatic Sea and is known for its dramatic coastline, more than a thousand islands, and well-preserved medieval cities. Dubrovnik, encircled by massive limestone walls, is one of Europe's most iconic historic cities and has been a UNESCO World Heritage Site since 1979. Croatia joined the European Union in 2013 and is famous worldwide for the crystalline waterfalls of Plitvice Lakes National Park.":
      "A Croácia se estende pela costa leste do mar Adriático e é conhecida pelo litoral espetacular, por mais de mil ilhas e por cidades medievais bem preservadas. Dubrovnik, cercada por enormes muralhas de calcário, é uma das cidades históricas mais icônicas da Europa e é Patrimônio Mundial da UNESCO desde 1979. A Croácia entrou na União Europeia em 2013 e é famosa no mundo todo pelas cachoeiras cristalinas do Parque Nacional dos Lagos de Plitvice.",
    // CY
    "Cyprus is an island nation in the Eastern Mediterranean — the third-largest island in the sea — known as the mythological birthplace of the goddess Aphrodite. The island has been divided since 1974, with the northern portion under Turkish administration and the internationally recognized Republic of Cyprus governing the south. It is famous for its warm climate, ancient ruins, Venetian walls, and the unique copper-colored map depicted on its national flag.":
      "O Chipre é um país insular no Mediterrâneo Oriental, na terceira maior ilha desse mar, conhecida na mitologia como o lugar onde nasceu a deusa Afrodite. A ilha está dividida desde 1974: o norte fica sob administração turca, e o sul é governado pela República de Chipre, reconhecida internacionalmente. O país é famoso pelo clima quente, pelas ruínas antigas, pelas muralhas venezianas e pelo inconfundível mapa cor de cobre estampado em sua bandeira nacional.",
    // CZ
    "The Czech Republic, also called Czechia, is a landlocked Central European country celebrated for its medieval architecture, rich brewing tradition, and wealth of historic towns. Prague, the capital, served as an imperial seat of the Holy Roman Empire and remains one of the best-preserved Gothic and Baroque cities in Europe. Czechoslovakia peacefully dissolved into the Czech Republic and Slovakia in 1993, an event known as the Velvet Divorce.":
      "A República Tcheca, também chamada de Tchéquia, é um país sem saída para o mar na Europa Central, famoso pela arquitetura medieval, pela rica tradição cervejeira e pela quantidade de cidades históricas. Praga, a capital, foi sede imperial do Sacro Império Romano-Germânico e continua sendo uma das cidades góticas e barrocas mais bem preservadas da Europa. Em 1993, a Tchecoslováquia se dividiu pacificamente em República Tcheca e Eslováquia, episódio conhecido como Divórcio de Veludo.",
    // DK
    "Denmark is a Nordic nation comprising the Jutland Peninsula and numerous islands, consistently ranking among the world's happiest and most prosperous countries. The Danish flag, the Dannebrog, is the oldest national flag still in use by an independent nation, dating to at least 1370. Denmark is a constitutional monarchy with a long maritime trading tradition, and its territories include Greenland, the world's largest island.":
      "A Dinamarca é um país nórdico formado pela península da Jutlândia e por muitas ilhas, e aparece sempre entre os países mais felizes e prósperos do mundo. A bandeira dinamarquesa, a Dannebrog, é a bandeira nacional mais antiga ainda em uso por um país independente e existe pelo menos desde 1370. A Dinamarca é uma monarquia constitucional com uma longa tradição de comércio marítimo, e seus territórios incluem a Groenlândia, a maior ilha do mundo.",
    // EE
    "Estonia is one of the three Baltic states on the eastern shore of the Baltic Sea, having re-declared independence from the Soviet Union in 1991 as one of its first republics to do so. It rapidly transformed into one of the world's most digitally advanced societies, pioneering e-government, digital voting, and the concept of e-residency. Tallinn, the capital, has one of the best-preserved medieval old towns in all of Northern Europe.":
      "A Estônia é um dos três países bálticos, na costa leste do mar Báltico. Em 1991, voltou a declarar sua independência da União Soviética, entre as primeiras repúblicas soviéticas a fazer isso. Em pouco tempo, se tornou uma das sociedades digitalmente mais avançadas do mundo, pioneira em governo eletrônico, voto pela internet e residência eletrônica (e-residency). Tallinn, a capital, tem um dos centros históricos medievais mais bem preservados de todo o norte da Europa.",
    // FI
    "Finland is a Nordic country bordering Sweden, Norway, and Russia, known for its vast forests, tens of thousands of lakes, and the spectacular aurora borealis. It was part of Sweden for more than five centuries before becoming a Russian Grand Duchy in 1809 and declaring independence in 1917. Finland consistently ranks at the very top of global happiness, education, and quality-of-life indices.":
      "A Finlândia é um país nórdico que faz fronteira com a Suécia, a Noruega e a Rússia, conhecido pelas vastas florestas, por dezenas de milhares de lagos e pela espetacular aurora boreal. Fez parte da Suécia por mais de cinco séculos, até se tornar um grão-ducado russo em 1809, e declarou independência em 1917. A Finlândia aparece sempre no topo dos rankings mundiais de felicidade, educação e qualidade de vida.",
    // FR
    "France is one of the world's most visited countries, attracting around 100 million foreign tourists annually, and a founding member of the European Union and a permanent member of the UN Security Council. It has been a major cultural, philosophical, and political force in Western civilization for centuries. Paris, the capital, is globally associated with art, fashion, gastronomy, the Eiffel Tower, and some of the world's greatest museums.":
      "A França é um dos países mais visitados do mundo, com cerca de 100 milhões de turistas estrangeiros por ano, além de membro fundador da União Europeia e membro permanente do Conselho de Segurança da ONU. Há séculos é uma grande força cultural, filosófica e política da civilização ocidental. Paris, a capital, é associada no mundo inteiro à arte, à moda, à gastronomia, à Torre Eiffel e a alguns dos maiores museus do planeta.",
    // DE
    "Germany is the most populous country in the European Union and the largest economy in Europe, known worldwide for its engineering, automotive industry, and precision manufacturing. Reunified in 1990 after four decades of division, Germany became a leading force in European politics and global trade. Berlin, the capital, is one of Europe's most culturally vibrant cities with a history that spans Prussian grandeur, division, and remarkable reunification.":
      "A Alemanha é o país mais populoso da União Europeia e a maior economia da Europa, conhecida no mundo todo pela engenharia, pela indústria automobilística e pela fabricação de precisão. Reunificada em 1990, depois de quatro décadas de divisão, a Alemanha se tornou uma força de liderança na política europeia e no comércio mundial. Berlim, a capital, é uma das cidades culturalmente mais vibrantes da Europa, com uma história que passa pela grandeza prussiana, pela divisão e por uma reunificação marcante.",
    // GR
    "Greece is widely regarded as the cradle of Western civilization, birthplace of democracy, Western philosophy, the Olympic Games, and significant foundations of modern literature and science. The country consists of a mountainous mainland peninsula and about 6,000 islands and islets, of which about 230 are inhabited. Athens, one of the world's oldest cities, has a recorded history of more than 3,400 years and is home to the ancient Acropolis.":
      "A Grécia é considerada o berço da civilização ocidental: ali nasceram a democracia, a filosofia ocidental e os Jogos Olímpicos, além de bases importantes da literatura e da ciência modernas. O país é formado por uma península continental montanhosa e por cerca de 6 mil ilhas e ilhotas, das quais umas 230 são habitadas. Atenas, uma das cidades mais antigas do mundo, tem mais de 3.400 anos de história registrada e abriga a antiga Acrópole.",
    // HU
    "Hungary is a landlocked Central European country with a language unrelated to its Slavic and Germanic neighbors, belonging to the Finno-Ugric language family. Budapest, formed by the union of Buda and Pest in 1873, is often called the 'Paris of the East' for its grand boulevards, thermal baths, and ornate parliament building on the Danube. Hungary was a major power within the Austro-Hungarian Empire and joined the European Union in 2004.":
      "A Hungria é um país sem saída para o mar na Europa Central, com uma língua sem parentesco com as de seus vizinhos eslavos e germânicos: o húngaro pertence à família das línguas fino-úgricas. Budapeste, formada em 1873 pela união de Buda e Peste, é muitas vezes chamada de “Paris do Leste” pelas grandes avenidas, pelos banhos termais e pelo ornamentado prédio do Parlamento às margens do Danúbio. A Hungria foi uma grande potência dentro do Império Austro-Húngaro e entrou na União Europeia em 2004.",
    // IS
    "Iceland is a Nordic island nation in the North Atlantic, the most sparsely populated country in Europe and one of the most geologically active places on Earth, home to active volcanoes, geysers, hot springs, and vast lava fields. Despite its position near the Arctic Circle, the Gulf Stream keeps its coastal areas relatively mild. Iceland's parliament, the Althing, founded in 930 AD, is often called the world's oldest parliament.":
      "A Islândia é um país insular nórdico no Atlântico Norte, o menos densamente povoado da Europa e um dos lugares geologicamente mais ativos da Terra, com vulcões ativos, gêiseres, fontes termais e vastos campos de lava. Embora o país fique perto do Círculo Polar Ártico, a Corrente do Golfo deixa seu litoral relativamente ameno. O Parlamento islandês, o Althing, fundado em 930 d.C., costuma ser chamado de parlamento mais antigo do mundo.",
    // IE
    "Ireland is an island nation in northwestern Europe known for its lush green landscapes, rich literary heritage from writers like Oscar Wilde and James Joyce, and vibrant Celtic culture. The island is divided between the Republic of Ireland and Northern Ireland, which is part of the United Kingdom. Ireland joined the European Economic Community in 1973 and has since become one of Europe's most prosperous economies, home to the European headquarters of many global technology companies.":
      "A Irlanda é um país insular no noroeste da Europa, conhecido pelas paisagens verdejantes, pela rica herança literária de escritores como Oscar Wilde e James Joyce e pela vibrante cultura celta. A ilha é dividida entre a República da Irlanda e a Irlanda do Norte, que faz parte do Reino Unido. A Irlanda entrou na Comunidade Econômica Europeia em 1973 e desde então se tornou uma das economias mais prósperas da Europa, sede europeia de muitas empresas globais de tecnologia.",
    // IT
    "Italy is a southern European country occupying the boot-shaped peninsula that reaches into the Mediterranean, together with the islands of Sicily and Sardinia. The heart of the ancient Roman Empire and the birthplace of the Renaissance, Italy has shaped Western art, architecture, music, and cuisine more than almost any other nation. It holds more UNESCO World Heritage Sites than any country on Earth, and Rome, the capital, completely surrounds the independent Vatican City. Italy unified into a single kingdom only in 1861.":
      "A Itália é um país do sul da Europa que ocupa a península em forma de bota que avança pelo Mediterrâneo, além das ilhas da Sicília e da Sardenha. Coração do antigo Império Romano e berço do Renascimento, a Itália influenciou a arte, a arquitetura, a música e a culinária do Ocidente como quase nenhum outro país. Tem mais sítios do Patrimônio Mundial da UNESCO do que qualquer outro país do mundo, e Roma, a capital, cerca por completo a Cidade do Vaticano, um país independente. A Itália só se unificou num único reino em 1861.",
    // XK
    "Kosovo is one of the world's newest countries, having declared independence from Serbia in 2008 following a period of international administration after the 1998-99 conflict. It is recognized by over 100 UN member states and is a predominantly Albanian-populated territory with significant Serbian Orthodox cultural heritage, including medieval monasteries that are UNESCO World Heritage Sites. Pristina is its rapidly developing capital and largest city.":
      "O Kosovo é um dos países mais novos do mundo: declarou independência da Sérvia em 2008, depois de um período de administração internacional que se seguiu ao conflito de 1998–99. É reconhecido por mais de 100 países-membros da ONU; sua população é majoritariamente albanesa, mas o território guarda um importante patrimônio cultural sérvio ortodoxo, incluindo mosteiros medievais que são Patrimônio Mundial da UNESCO. Pristina, a capital e maior cidade, cresce rapidamente.",
    // LV
    "Latvia is one of the three Baltic states, situated between Estonia and Lithuania on the eastern shore of the Baltic Sea. It regained independence from the Soviet Union in 1991 and joined both NATO and the European Union in 2004. Riga, the capital, is the largest city in the Baltic states and is renowned for its outstanding collection of Art Nouveau architecture — the highest concentration of such buildings in the world.":
      "A Letônia é um dos três países bálticos e fica entre a Estônia e a Lituânia, na costa leste do mar Báltico. Recuperou a independência da União Soviética em 1991 e entrou na OTAN e na União Europeia em 2004. Riga, a capital, é a maior cidade dos países bálticos e é famosa por seu extraordinário conjunto de prédios art nouveau, a maior concentração desse estilo no mundo.",
    // LI
    "Liechtenstein is a tiny doubly landlocked microstate in Central Europe nestled between Switzerland and Austria, and is one of only two countries in the world entirely surrounded by landlocked countries. Despite covering just 160 square kilometers, it has one of the world's highest per-capita incomes and is a significant international financial center. Liechtenstein is a constitutional monarchy ruled by the Prince of Liechtenstein and has no airport.":
      "Liechtenstein é um microestado minúsculo e duplamente sem saída para o mar, encravado entre a Suíça e a Áustria, na Europa Central: é um dos dois únicos países do mundo cercados apenas por países também sem saída para o mar. Com apenas 160\u00a0km², tem uma das maiores rendas per capita do mundo e é um importante centro financeiro internacional. Liechtenstein é uma monarquia constitucional governada pelo príncipe de Liechtenstein e não tem aeroporto.",
    // LT
    "Lithuania is the southernmost and largest of the three Baltic states and was historically the center of the Grand Duchy of Lithuania, one of the largest states in medieval Europe. It was the first Soviet republic to declare independence in 1990 and joined both NATO and the EU in 2004. Vilnius, the capital, is known for its remarkably well-preserved Baroque old town, a UNESCO World Heritage Site.":
      "A Lituânia é o maior e o mais meridional dos três países bálticos e foi, historicamente, o centro do Grão-Ducado da Lituânia, um dos maiores estados da Europa medieval. Foi a primeira república soviética a declarar independência, em 1990, e entrou na OTAN e na União Europeia em 2004. Vilnius, a capital, é conhecida por seu centro histórico barroco muito bem preservado, Patrimônio Mundial da UNESCO.",
    // LU
    "Luxembourg is a small landlocked grand duchy in Western Europe, bordered by Belgium, France, and Germany, and is one of the wealthiest countries in the world per capita. It hosts key European Union institutions and is a major center for European banking and finance. Despite its tiny size, Luxembourg has three official languages — Luxembourgish, French, and German — reflecting its position at the crossroads of European cultures.":
      "Luxemburgo é um pequeno grão-ducado sem saída para o mar na Europa Ocidental, que faz fronteira com a Bélgica, a França e a Alemanha, e um dos países mais ricos do mundo per capita. Abriga instituições importantes da União Europeia e é um grande centro bancário e financeiro europeu. Apesar do tamanho minúsculo, tem três línguas oficiais (luxemburguês, francês e alemão), reflexo de sua posição no cruzamento das culturas europeias.",
    // MT
    "Malta is a small Mediterranean archipelago south of Sicily and one of the world's smallest and most densely populated countries. Its strategic location has made it a crossroads of civilizations for millennia, ruled by the Phoenicians, Romans, Arabs, Normans, Knights of St John, French, and British. The island has an extraordinary concentration of prehistoric temples, Baroque architecture, and ancient fortifications, and joined the EU in 2004.":
      "Malta é um pequeno arquipélago do Mediterrâneo ao sul da Sicília e um dos menores e mais densamente povoados países do mundo. Por sua localização estratégica, foi durante milênios uma encruzilhada de civilizações, governada por fenícios, romanos, árabes, normandos, Cavaleiros de São João, franceses e britânicos. O arquipélago tem uma concentração extraordinária de templos pré-históricos, arquitetura barroca e fortificações antigas, e o país entrou na União Europeia em 2004.",
    // MD
    "Moldova is a small landlocked country in Eastern Europe bordered by Romania and Ukraine, one of Europe's least visited yet historically fascinating nations. Gaining independence from the Soviet Union in 1991, it navigates the challenge of the breakaway region of Transnistria, which has functioned as a de facto separate state since 1990. Moldova has a long winemaking tradition stretching back thousands of years and is known for producing excellent wines.":
      "A Moldávia é um pequeno país sem saída para o mar no Leste Europeu, que faz fronteira com a Romênia e a Ucrânia: um dos países menos visitados da Europa, mas de história fascinante. Independente da União Soviética desde 1991, enfrenta o desafio da região separatista da Transnístria, que funciona na prática como um estado à parte desde 1990. A Moldávia tem uma tradição vinícola de milhares de anos e é conhecida por produzir vinhos excelentes.",
    // MC
    "Monaco is a tiny city-state on the French Riviera, the world's second-smallest country by area after Vatican City, and the most densely populated sovereign state in the world. Synonymous with luxury, it is home to the famous Monte Carlo Casino, the Formula One Monaco Grand Prix, and a high concentration of the world's wealthiest individuals. The Grimaldi family has ruled Monaco since 1297, making it one of the world's oldest ruling dynasties.":
      "Mônaco é uma minúscula cidade-estado na Riviera Francesa, o segundo menor país do mundo em área, depois da Cidade do Vaticano, e o país soberano mais densamente povoado do planeta. Sinônimo de luxo, abriga o famoso Cassino de Monte Carlo, o Grande Prêmio de Mônaco de Fórmula 1 e uma grande concentração das pessoas mais ricas do mundo. A família Grimaldi governa Mônaco desde 1297, o que faz dela uma das dinastias reinantes mais antigas do mundo.",
    // ME
    "Montenegro is a small Balkan nation on the Adriatic Sea that declared independence from the State Union of Serbia and Montenegro in 2006. Its name means 'Black Mountain' in Venetian, after the dark forests of Mount Lovćen. The country is known for its dramatic mountain landscape, medieval walled towns, and the stunning Bay of Kotor, sometimes described as Europe's southernmost fjord.":
      "Montenegro é um pequeno país dos Bálcãs, no mar Adriático, que declarou independência da União Estatal da Sérvia e Montenegro em 2006. Seu nome significa “Montanha Negra” em vêneto, por causa das florestas escuras do monte Lovćen. O país é conhecido pelas paisagens montanhosas impressionantes, pelas cidades medievais muradas e pela deslumbrante baía de Kotor, às vezes descrita como o fiorde mais ao sul da Europa.",
    // NL
    "The Netherlands is a densely populated country in Western Europe famous for its flat landscape, extensive canal systems, windmills, tulip fields, and masters of Dutch Golden Age painting such as Rembrandt and Vermeer. A historically significant maritime and trading nation, the Netherlands built a major colonial empire during its 17th-century Golden Age. Amsterdam is the constitutional capital while The Hague is the seat of government and home to the International Court of Justice.":
      "Os Países Baixos são um país densamente povoado da Europa Ocidental, famoso pela paisagem plana, pelas extensas redes de canais, pelos moinhos de vento, pelos campos de tulipas e por mestres da pintura do Século de Ouro holandês, como Rembrandt e Vermeer. Grande potência marítima e comercial, o país construiu um importante império colonial durante esse Século de Ouro, no século XVII. Amsterdã é a capital segundo a Constituição, enquanto Haia é a sede do governo e da Corte Internacional de Justiça.",
    // MK
    "North Macedonia is a small landlocked country in the southern Balkans that was part of Yugoslavia until 1991. A prolonged dispute with Greece over the use of the name 'Macedonia' was resolved in 2019 when it officially became the Republic of North Macedonia. Skopje, the capital, was largely destroyed by a devastating earthquake in 1963 and was rebuilt over subsequent decades, and is home to one of the largest and oldest bazaars in the Balkans.":
      "A Macedônia do Norte é um pequeno país sem saída para o mar no sul dos Bálcãs, que fez parte da Iugoslávia até 1991. Uma longa disputa com a Grécia pelo uso do nome “Macedônia” terminou em 2019, quando o país passou a se chamar oficialmente República da Macedônia do Norte. Skopje, a capital, foi em grande parte destruída por um terremoto devastador em 1963 e reconstruída nas décadas seguintes; ali fica um dos maiores e mais antigos bazares dos Bálcãs.",
    // NO
    "Norway is a Nordic country occupying the western part of the Scandinavian Peninsula, famous for its dramatic fjords, the aurora borealis, the midnight sun, and a remarkably high standard of living. The country manages one of the world's largest sovereign wealth funds, generated from its offshore oil and gas revenues. Norway has a strong tradition of international peacekeeping and humanitarian aid and consistently ranks among the best countries in the world for human development.":
      "A Noruega é um país nórdico que ocupa a parte oeste da península Escandinava, famoso pelos fiordes impressionantes, pela aurora boreal, pelo sol da meia-noite e por um padrão de vida altíssimo. O país administra um dos maiores fundos soberanos do mundo, formado com as receitas do petróleo e do gás extraídos do mar. A Noruega tem uma forte tradição de missões de paz e ajuda humanitária internacional e aparece sempre entre os melhores países do mundo em desenvolvimento humano.",
    // PL
    "Poland is one of the largest countries in Central Europe, with a turbulent history shaped by centuries of partition and occupation by neighboring empires. Warsaw, the capital, was almost entirely destroyed during World War II and was painstakingly rebuilt by its citizens, with the historic center now a UNESCO World Heritage Site. Poland joined NATO in 1999 and the European Union in 2004 and has become one of Europe's fastest-growing economies.":
      "A Polônia é um dos maiores países da Europa Central, com uma história turbulenta marcada por séculos de partilhas e ocupações por impérios vizinhos. Varsóvia, a capital, foi quase totalmente destruída na Segunda Guerra Mundial e reconstruída com muito esforço por seus moradores; o centro histórico hoje é Patrimônio Mundial da UNESCO. A Polônia entrou na OTAN em 1999 e na União Europeia em 2004 e se tornou uma das economias que mais crescem na Europa.",
    // PT
    "Portugal occupies the southwestern tip of continental Europe and was once the center of one of history's most far-reaching maritime empires. Portuguese navigators in the 15th and 16th centuries opened sea routes to Africa, Asia, and the Americas, fundamentally reshaping global trade. Today Portugal is known for its fado music, azulejo tilework, pastel de nata custard tarts, port wine, and is one of the oldest nation-states in Europe.":
      "Portugal ocupa o extremo sudoeste da Europa continental e já foi o centro de um dos impérios marítimos de maior alcance da história. Nos séculos XV e XVI, navegadores portugueses abriram rotas marítimas para a África, a Ásia e as Américas, mudando profundamente o comércio mundial. Hoje, Portugal é conhecido pelo fado, pelos azulejos, pelo pastel de nata e pelo vinho do Porto, e é um dos estados-nação mais antigos da Europa.",
    // RO
    "Romania is a country at the intersection of Central, Eastern, and Southeastern Europe, home to the legendary Transylvania region, the Carpathian Mountains, and the biodiverse Danube Delta. The country emerged dramatically from communist rule in December 1989, when Nicolae Ceaușescu's government was overthrown in the only violent revolution of the Eastern Bloc's 1989 wave. Romania joined the EU in 2007 and is known for its medieval citadels, painted monasteries of Bucovina, and unique folk traditions.":
      "A Romênia fica no encontro da Europa Central, do Leste Europeu e do Sudeste Europeu e abriga a lendária região da Transilvânia, os montes Cárpatos e o delta do Danúbio, de enorme biodiversidade. O país saiu de forma dramática do regime comunista em dezembro de 1989, quando o governo de Nicolae Ceaușescu foi derrubado na única revolução violenta da onda de 1989 no Bloco do Leste. A Romênia entrou na União Europeia em 2007 e é conhecida pelas cidadelas medievais, pelos mosteiros pintados da Bucovina e por tradições populares únicas.",
    // RU
    "Russia is the world's largest country by land area, spanning eleven time zones and stretching from Eastern Europe across northern Asia to the Pacific Ocean. Moscow, the capital, is one of Europe's largest cities and a major global political, economic, and cultural center. Russia has an extraordinarily rich literary and artistic heritage, with writers like Tolstoy and Dostoevsky, composers like Tchaikovsky and Stravinsky, and a deep tradition of classical ballet.":
      "A Rússia é o maior país do mundo em área: abrange onze fusos horários e se estende do Leste Europeu, atravessando o norte da Ásia, até o oceano Pacífico. Moscou, a capital, é uma das maiores cidades da Europa e um grande centro político, econômico e cultural do mundo. A Rússia tem uma herança literária e artística extraordinária, com escritores como Tolstói e Dostoiévski, compositores como Tchaikovsky e Stravinsky e uma profunda tradição de balé clássico.",
    // SM
    "San Marino is a landlocked microstate entirely surrounded by Italy, and according to tradition was founded in 301 AD, making it the world's oldest republic still in existence. Its territory consists of the slopes of Mount Titano, topped by three medieval fortified towers that have overlooked the surrounding Italian plain for centuries. Despite being completely surrounded by Italian territory, San Marino maintains its own government, passport, and distinct national identity.":
      "San Marino é um microestado sem saída para o mar, cercado inteiramente pela Itália, e, segundo a tradição, foi fundado em 301 d.C., o que faz dele a república mais antiga do mundo ainda existente. Seu território ocupa as encostas do monte Titano, coroado por três torres medievais fortificadas que há séculos dominam a planície italiana ao redor. Mesmo cercado por território italiano, San Marino mantém governo e passaporte próprios e uma identidade nacional bem marcada.",
    // RS
    "Serbia is a landlocked Balkan country that was historically the dominant republic within the former Yugoslavia. Belgrade, the capital, sits at the confluence of the Sava and Danube rivers and has been an important regional hub for thousands of years — it has been destroyed and rebuilt more than 40 times in its history. Serbia is known for its vibrant music scene, including the Exit Festival, and a rich Eastern Orthodox Christian heritage with important medieval monasteries.":
      "A Sérvia é um país dos Bálcãs sem saída para o mar que, historicamente, foi a república dominante da antiga Iugoslávia. Belgrado, a capital, fica na confluência dos rios Sava e Danúbio e é um importante centro regional há milhares de anos: ao longo da história, foi destruída e reconstruída mais de 40 vezes. A Sérvia é conhecida pela vibrante cena musical, que inclui o festival Exit, e por uma rica herança cristã ortodoxa, com importantes mosteiros medievais.",
    // SK
    "Slovakia is a landlocked Central European country sharing borders with Austria, Czech Republic, Hungary, Poland, and Ukraine. It was joined with the Czech Republic in Czechoslovakia until the two nations amicably separated in 1993 in the Velvet Divorce. Bratislava, the capital, is the only national capital that borders two other countries, Austria and Hungary, and lies less than 60 kilometers from Vienna.":
      "A Eslováquia é um país sem saída para o mar na Europa Central que faz fronteira com a Áustria, a Tchéquia, a Hungria, a Polônia e a Ucrânia. Formou com a República Tcheca a Tchecoslováquia até 1993, quando as duas nações se separaram amigavelmente no chamado Divórcio de Veludo. Bratislava, a capital, é a única capital nacional que faz fronteira com dois outros países, a Áustria e a Hungria, e fica a menos de 60\u00a0km de Viena.",
    // SI
    "Slovenia is one of the smallest and most prosperous countries in Central Europe, known for its alpine terrain, pristine lakes, medieval old towns, and remarkable biodiversity packed into a small area. It was the first former Yugoslav republic to join the European Union in 2004. Lake Bled, with its island church and clifftop castle reflected in turquoise glacial waters, is one of Europe's most photographed and widely recognized landscapes.":
      "A Eslovênia é um dos menores e mais prósperos países da Europa Central. É conhecida pelo relevo alpino, pelos lagos intocados, pelos centros históricos medievais e pela enorme biodiversidade concentrada numa área pequena. Em 2004, foi a primeira ex-república iugoslava a entrar na União Europeia. O lago Bled, com a igreja na ilhota e o castelo no alto do penhasco refletidos nas águas glaciais cor de turquesa, é uma das paisagens mais fotografadas e conhecidas da Europa.",
    // ES
    "Spain is the second-largest country in the European Union by area, situated on the Iberian Peninsula with additional territory in the Canary Islands, Balearic Islands, and two cities on the North African coast. It has a rich cultural heritage blending Roman, Moorish, and Christian traditions, visible in its architecture, art, cuisine, and festivals. Spain has more UNESCO World Heritage Sites than almost any other country and is one of the world's most visited nations.":
      "A Espanha é o segundo maior país da União Europeia em área. Fica na península Ibérica e tem ainda territórios nas ilhas Canárias e nas ilhas Baleares e duas cidades no litoral norte da África. Sua rica herança cultural mistura tradições romanas, mouras e cristãs, visíveis na arquitetura, na arte, na culinária e nas festas. A Espanha tem mais sítios do Patrimônio Mundial da UNESCO do que quase qualquer outro país e é um dos destinos mais visitados do mundo.",
    // SE
    "Sweden is the largest country in Northern Europe and is known for its progressive social model, high standard of living, and a long tradition of neutrality, which it set aside to join NATO in 2024. It is home to the Nobel Prizes, awarded each year in Stockholm (the Peace Prize in Oslo), and has produced globally influential exports including IKEA, Spotify, Volvo, ABBA, and a remarkable tradition of children's literature. Sweden joined the European Union in 1995 and has one of the world's highest rates of gender equality.":
      "A Suécia é o maior país do norte da Europa e é conhecida pelo modelo social progressista, pelo alto padrão de vida e por uma longa tradição de neutralidade, que deixou de lado para entrar na OTAN em 2024. É a terra dos prêmios Nobel, entregues todo ano em Estocolmo (o da Paz, em Oslo), e criou sucessos mundiais como IKEA, Spotify, Volvo e ABBA, além de uma tradição notável de literatura infantil. A Suécia entrou na União Europeia em 1995 e tem um dos maiores índices de igualdade de gênero do mundo.",
    // CH
    "Switzerland is a landlocked country in Central Europe famous for its stunning alpine scenery, precision watchmaking, chocolate, cheese, and centuries of political neutrality. The Swiss Confederation, traditionally dated to 1291, is one of the world's oldest federations and has maintained armed neutrality in European conflicts since 1815. Switzerland is home to the International Red Cross (founded there in 1863), numerous United Nations agencies, and has four official national languages: German, French, Italian, and Romansh.":
      "A Suíça é um país sem saída para o mar na Europa Central, famoso pelas paisagens alpinas deslumbrantes, pela relojoaria de precisão, pelo chocolate, pelo queijo e por séculos de neutralidade política. A Confederação Suíça, que pela tradição data de 1291, é uma das federações mais antigas do mundo e mantém uma neutralidade armada nos conflitos europeus desde 1815. O país abriga a Cruz Vermelha Internacional (fundada ali em 1863) e várias agências das Nações Unidas, e tem quatro línguas nacionais oficiais: alemão, francês, italiano e romanche.",
    // UA
    "Ukraine is the largest country situated entirely within Europe, a vast nation with a rich agricultural tradition — it was once called the 'breadbasket of Europe' — and significant mineral and industrial resources. Kyiv, one of Eastern Europe's oldest and most historic cities, was the capital of the medieval Kyivan Rus state, a major cultural and political center of early medieval Europe. Ukraine declared independence from the Soviet Union in 1991 and has resisted a full-scale Russian invasion since 2022.":
      "A Ucrânia é o maior país situado inteiramente na Europa, uma nação vasta com uma rica tradição agrícola (já foi chamada de “celeiro da Europa”) e importantes recursos minerais e industriais. Kiev, uma das cidades mais antigas e históricas do Leste Europeu, foi a capital do estado medieval da Rus de Kiev, um grande centro cultural e político da Europa medieval. A Ucrânia declarou independência da União Soviética em 1991 e resiste a uma invasão russa em grande escala desde 2022.",
    // GB
    "The United Kingdom consists of four constituent nations — England, Scotland, Wales, and Northern Ireland — and was historically the center of the world's largest empire, covering approximately a quarter of Earth's land surface at its peak. London, the capital, is one of the world's leading financial, cultural, and political cities, home to institutions from the British Museum to the Houses of Parliament. The UK is a founding member of NATO and a permanent member of the UN Security Council.":
      "O Reino Unido é formado por quatro nações constituintes (Inglaterra, Escócia, País de Gales e Irlanda do Norte) e foi, historicamente, o centro do maior império do mundo, que no auge cobria cerca de um quarto das terras do planeta. Londres, a capital, é uma das principais cidades financeiras, culturais e políticas do mundo, com instituições que vão do Museu Britânico ao Parlamento. O Reino Unido é membro fundador da OTAN e membro permanente do Conselho de Segurança da ONU.",
    // VA
    "Vatican City is the world's smallest internationally recognized country, an independent city-state entirely within Rome covering just 44 hectares. It serves as the headquarters of the Roman Catholic Church and the residence of the Pope, giving this tiny territory immense religious significance for over 1.3 billion Catholics worldwide. Vatican City is home to St Peter's Basilica, the Sistine Chapel with Michelangelo's famous ceiling fresco, and some of the world's most important art and historical collections.":
      "A Cidade do Vaticano é o menor país do mundo reconhecido internacionalmente: uma cidade-estado independente, toda dentro de Roma, com apenas 44 hectares. É a sede da Igreja Católica e a residência do papa, o que dá a esse território minúsculo uma enorme importância religiosa para mais de 1,3 bilhão de católicos no mundo todo. Ali ficam a Basílica de São Pedro, a Capela Sistina, com o famoso afresco de Michelangelo no teto, e algumas das coleções de arte e de história mais importantes do mundo.",
    // DZ
    "Algeria is the largest country in Africa and in the Arab world by area, located in North Africa with a Mediterranean coastline in the north and the Sahara Desert covering more than four-fifths of its territory. The country gained independence from France in 1962 after a long and costly eight-year independence war. Algeria has significant oil and natural gas reserves, and its capital Algiers — known as 'Alger la Blanche' (Algiers the White) — is one of North Africa's most striking cities.":
      "A Argélia é o maior país da África e do mundo árabe em área. Fica no norte da África, com litoral no Mediterrâneo ao norte, e o deserto do Saara cobre mais de quatro quintos do território. O país conquistou a independência da França em 1962, depois de uma longa e custosa guerra de independência que durou oito anos. A Argélia tem grandes reservas de petróleo e gás natural, e sua capital, Argel, conhecida como “Alger la Blanche” (Argel, a Branca), é uma das cidades mais marcantes do norte da África.",
    // AO
    "Angola is a large country on the southwestern coast of Africa, rich in oil, diamonds, and other natural resources. It was under Portuguese rule for about four centuries before gaining independence in 1975, which was immediately followed by a devastating civil war that lasted until 2002. Luanda, the capital, grew rapidly into one of Africa's most expensive cities due to the oil boom, though the country's wealth remains very unevenly distributed.":
      "Angola é um grande país na costa sudoeste da África, rico em petróleo, diamantes e outros recursos naturais. Ficou cerca de quatro séculos sob domínio português até conquistar a independência em 1975, logo seguida por uma guerra civil devastadora que durou até 2002. Luanda, a capital, cresceu rapidamente e se tornou uma das cidades mais caras da África graças ao boom do petróleo, embora a riqueza do país continue muito mal distribuída.",
    // BJ
    "Benin is a small West African nation historically home to the powerful Kingdom of Dahomey, known for its sophisticated military, its all-female royal regiment called the Agojie, and its significant role in the Atlantic slave trade. The country is considered the birthplace of Vodun (Voodoo) religion, which spread to Haiti and other parts of the Americas through the slave trade. Benin was renamed from the Republic of Dahomey in 1975.":
      "O Benin é um pequeno país da África Ocidental onde ficava o poderoso Reino do Daomé, conhecido pelo exército sofisticado, pelo regimento real formado só por mulheres, as Agojie, e pelo papel importante no tráfico atlântico de escravizados. O país é considerado o berço do vodum (vodu), religião que se espalhou para o Haiti e outras partes das Américas por meio do tráfico de escravizados. O nome Benin substituiu o de República do Daomé em 1975.",
    // BW
    "Botswana is a landlocked country in Southern Africa that has undergone one of history's most remarkable development transformations, going from one of Africa's poorest nations at independence in 1966 to a middle-income country driven by diamond mining and stable governance. It is home to the Okavango Delta, one of the world's largest inland deltas, which floods seasonally to create an extraordinary wildlife-rich oasis in the Kalahari Desert. Botswana has maintained democratic governance since independence.":
      "Botsuana é um país sem saída para o mar no sul da África que passou por uma das transformações mais notáveis da história em desenvolvimento: de um dos países mais pobres da África na independência, em 1966, passou a ser um país de renda média, graças à mineração de diamantes e a um governo estável. Ali fica o delta do Okavango, um dos maiores deltas interiores do mundo, que se alaga a cada estação e cria um oásis extraordinário, cheio de vida selvagem, no deserto do Kalahari. Botsuana mantém um governo democrático desde a independência.",
    // BF
    "Burkina Faso is a landlocked West African country with a rich tradition of art, music, and film despite being one of the world's least economically developed nations. It was formerly known as Upper Volta before being renamed in 1984 to mean 'Land of Incorruptible People' in two local languages. The country hosts FESPACO, one of Africa's most prestigious film and television festivals, held every two years in the capital Ouagadougou.":
      "Burquina Faso é um país sem saída para o mar na África Ocidental, com uma rica tradição de arte, música e cinema, apesar de ser um dos países economicamente menos desenvolvidos do mundo. Antes se chamava Alto Volta; em 1984, recebeu o nome atual, que significa “terra das pessoas íntegras” em duas línguas locais. O país sedia o FESPACO, um dos festivais de cinema e televisão mais prestigiados da África, realizado a cada dois anos na capital, Uagadugu.",
    // BI
    "Burundi is one of Africa's smallest and most densely populated countries, a landlocked nation in the Great Rift Valley of Central Africa. It shares significant ethnic, linguistic, and cultural ties with Rwanda to the north. Despite having fertile agricultural land and a beautiful landscape of hills and lakes overlooking Lake Tanganyika, Burundi is consistently ranked among the world's least developed nations.":
      "Burundi é um dos menores e mais densamente povoados países da África, sem saída para o mar, no Grande Vale do Rift, na África Central. Tem fortes laços étnicos, linguísticos e culturais com Ruanda, ao norte. Apesar das terras férteis e da bela paisagem de colinas e lagos voltada para o lago Tanganica, Burundi aparece sempre entre os países menos desenvolvidos do mundo.",
    // CM
    "Cameroon is located at the junction of West and Central Africa and is often called 'Africa in miniature' for its extraordinary geographical and cultural diversity, encompassing Atlantic beaches, volcanic mountains, savanna grasslands, tropical rainforests, and the Saharan fringes. The country has over 250 ethnic groups and was formerly divided between British and French colonial administration. Yaoundé is the political capital while Douala is the main port city and economic hub.":
      "Camarões fica no encontro da África Ocidental com a África Central e é muitas vezes chamado de “África em miniatura” pela extraordinária diversidade geográfica e cultural: praias no Atlântico, montanhas vulcânicas, savanas, florestas tropicais e as bordas do Saara. O país tem mais de 250 grupos étnicos e já foi dividido entre a administração colonial britânica e a francesa. Iaundé é a capital política, enquanto Duala é o principal porto e centro econômico.",
    // CV
    "Cape Verde is an archipelago of ten volcanic islands in the central Atlantic Ocean, located about 570 kilometers off the coast of West Africa. The islands had no indigenous population and were uninhabited until Portuguese colonization in the 15th century. Cape Verde is known internationally for its distinctive morna music, associated with the legendary singer Cesária Évora, and has developed a stable democratic government and relatively strong economy for a small island nation.":
      "Cabo Verde é um arquipélago de dez ilhas vulcânicas no meio do oceano Atlântico, a cerca de 570\u00a0km da costa da África Ocidental. As ilhas não tinham população nativa e estavam desabitadas até a colonização portuguesa, no século XV. Cabo Verde é conhecido internacionalmente pela morna, seu gênero musical característico, ligado à lendária cantora Cesária Évora, e construiu uma democracia estável e uma economia relativamente forte para um pequeno país insular.",
    // CF
    "The Central African Republic is a landlocked country in Central Africa, one of the world's least developed and most sparsely populated nations despite having significant timber, diamond, gold, and uranium resources. Bangui, the capital, sits on the Ubangi River which forms the border with the Democratic Republic of the Congo. The country has experienced persistent political instability and armed conflict since independence from France in 1960.":
      "A República Centro-Africana é um país sem saída para o mar na África Central e, apesar de ter importantes recursos de madeira, diamantes, ouro e urânio, um dos países menos desenvolvidos e menos densamente povoados do mundo. Bangui, a capital, fica às margens do rio Ubangui, que forma a fronteira com a República Democrática do Congo. O país vive instabilidade política e conflitos armados persistentes desde a independência da França, em 1960.",
    // TD
    "Chad is the fifth-largest country in Africa, a vast landlocked nation spanning from the Sahara Desert in the north — where the Tibesti Mountains contain dramatic desert landscapes — to tropical savannas and wetlands in the south. Lake Chad, which gives the country its name, was once one of Africa's largest lakes but has shrunk dramatically since the 1960s due to drought and agricultural water use. Chad is among the world's most remote and least developed countries.":
      "O Chade é o quinto maior país da África, um território vasto e sem saída para o mar que vai do deserto do Saara, no norte, onde o maciço do Tibesti tem paisagens desérticas impressionantes, até savanas tropicais e áreas alagadas no sul. O lago Chade, que dá nome ao país, já foi um dos maiores lagos da África, mas encolheu drasticamente desde a década de 1960 por causa das secas e do uso da água na agricultura. O Chade está entre os países mais remotos e menos desenvolvidos do mundo.",
    // KM
    "Comoros is a small archipelago nation in the Indian Ocean between northern Madagascar and the coast of Mozambique, consisting of three main volcanic islands. It is one of the world's smallest and least developed nations and has experienced remarkable political instability since gaining independence from France in 1975. The Comoros islands are a major global producer of ylang-ylang, an essential oil widely used in the fragrance and cosmetics industry.":
      "As Comores são um pequeno arquipélago no oceano Índico, entre o norte de Madagascar e a costa de Moçambique, formado por três ilhas vulcânicas principais. O país é um dos menores e menos desenvolvidos do mundo e vive uma instabilidade política fora do comum desde a independência da França, em 1975. As ilhas Comores estão entre os maiores produtores mundiais de ylang-ylang, um óleo essencial muito usado na indústria de perfumes e cosméticos.",
    // CG
    "The Republic of the Congo, sometimes called Congo-Brazzaville, is a Central African country along the Congo River, distinct from the much larger Democratic Republic of the Congo across the water. It gained independence from France in 1960 and has significant offshore oil reserves. Its capital Brazzaville sits directly across the Congo River from Kinshasa, making them the world's closest pair of capital cities apart from Rome and Vatican City, visible to each other across the water.":
      "A República do Congo, às vezes chamada de Congo-Brazzaville, é um país da África Central às margens do rio Congo, diferente da República Democrática do Congo, muito maior, do outro lado do rio. Conquistou a independência da França em 1960 e tem grandes reservas de petróleo no mar. Sua capital, Brazzaville, fica bem em frente a Kinshasa, do outro lado do rio Congo: tirando Roma e a Cidade do Vaticano, são as duas capitais mais próximas do mundo, e uma pode ser vista da outra.",
    // CD
    "The Democratic Republic of the Congo is the second-largest country in Africa and home to the Congo Rainforest, the world's second-largest tropical rainforest, sometimes called the 'lungs of Africa.' The country has extraordinary mineral wealth, including the majority of the world's cobalt reserves along with significant coltan, diamonds, and gold, though this has been a persistent source of conflict. Kinshasa is one of the most populous cities in Africa.":
      "A República Democrática do Congo é o segundo maior país da África e abriga a floresta tropical do Congo, a segunda maior do mundo, às vezes chamada de “pulmão da África”. O país tem uma riqueza mineral extraordinária, incluindo a maior parte das reservas mundiais de cobalto, além de muito coltan, diamantes e ouro, o que tem sido uma fonte constante de conflitos. Kinshasa é uma das cidades mais populosas da África.",
    // CI
    "Côte d'Ivoire (Ivory Coast) is the world's largest producer of cocoa beans, supplying around 40 per cent of the global supply, and is a major economic hub in West Africa. It has two capitals: Yamoussoukro, the official political capital home to the enormous Basilica of Our Lady of Peace, and Abidjan, the economic and commercial center. The country has a diverse cultural heritage and significant mineral resources.":
      "A Costa do Marfim é o maior produtor mundial de cacau, com cerca de 40% da oferta global, e um importante centro econômico da África Ocidental. Tem duas capitais: Yamoussoukro, a capital política oficial, onde fica a enorme Basílica de Nossa Senhora da Paz, e Abidjan, o centro econômico e comercial. O país tem uma herança cultural diversa e recursos minerais importantes.",
    // DJ
    "Djibouti is a tiny nation at the Horn of Africa where the Red Sea meets the Gulf of Aden, occupying one of the world's most strategically important maritime chokepoints. This location has made it home to multiple foreign military bases — American, French, Chinese, Japanese, and Italian — a unique concentration for such a small country. Despite limited natural resources, Djibouti generates significant revenue from port services and serves as the main trade gateway for landlocked Ethiopia.":
      "O Djibuti é um pequeno país no Chifre da África, onde o mar Vermelho encontra o golfo de Áden, e ocupa um dos pontos de passagem marítima mais estratégicos do mundo. Por causa dessa localização, abriga várias bases militares estrangeiras (americana, francesa, chinesa, japonesa e italiana), uma concentração única para um país tão pequeno. Apesar dos poucos recursos naturais, o Djibuti tem receitas importantes com serviços portuários e é a principal porta de entrada do comércio da Etiópia, que não tem saída para o mar.",
    // EG
    "Egypt is a transcontinental country spanning northeastern Africa and the Sinai Peninsula of Asia, home to one of the world's oldest and most influential civilizations, which flourished for over 3,000 years along the Nile River. The country is home to iconic ancient monuments including the Pyramids of Giza, whose Great Pyramid is the only surviving wonder of the ancient world, and the Sphinx. Egypt controls the Suez Canal, one of the world's most strategically vital shipping routes, connecting the Mediterranean and Red Seas.":
      "O Egito é um país transcontinental que abrange o nordeste da África e a península do Sinai, na Ásia. Foi o berço de uma das civilizações mais antigas e influentes do mundo, que floresceu por mais de 3 mil anos às margens do rio Nilo. O país tem monumentos antigos icônicos, como as Pirâmides de Gizé, entre elas a Grande Pirâmide, a única das sete maravilhas do mundo antigo que ainda existe, e a Esfinge. O Egito controla o canal de Suez, uma das rotas marítimas mais estratégicas do mundo, que liga o Mediterrâneo ao mar Vermelho.",
    // GQ
    "Equatorial Guinea is the only African country with Spanish as an official language, a legacy of its history as a Spanish territory. It consists of a mainland region called Río Muni and several islands including Bioko, home to Malabo, the capital until the government moved it to mainland Ciudad de la Paz in 2026. The discovery of significant offshore oil deposits in the 1990s dramatically increased national income, though wealth distribution remains highly unequal among the population.":
      "A Guiné Equatorial é o único país africano que tem o espanhol como língua oficial, herança de seu passado como território espanhol. É formada por uma região continental chamada Río Muni e por várias ilhas, entre elas Bioko, onde fica Malabo, que foi a capital até 2026, quando o governo a transferiu para Cidade da Paz (Ciudad de la Paz), no continente. A descoberta de grandes jazidas de petróleo no mar, nos anos 1990, aumentou muito a renda nacional, mas a riqueza continua muito mal distribuída entre a população.",
    // ER
    "Eritrea is a small nation on the Horn of Africa with a long Red Sea coastline, bordering Sudan, Ethiopia, and Djibouti. It gained independence from Ethiopia in 1993 following a 30-year independence war. The country has nine officially recognized ethnic groups and maintains a mandatory national service program. Its port city of Massawa and capital Asmara feature distinctive Italian colonial architecture, and Asmara's modernist buildings are a UNESCO World Heritage Site.":
      "A Eritreia é um pequeno país no Chifre da África, com um longo litoral no mar Vermelho, que faz fronteira com o Sudão, a Etiópia e o Djibuti. Conquistou a independência da Etiópia em 1993, depois de uma guerra de independência de 30 anos. O país tem nove grupos étnicos reconhecidos oficialmente e mantém um serviço nacional obrigatório. A cidade portuária de Massaua e a capital, Asmara, têm uma arquitetura colonial italiana marcante, e os prédios modernistas de Asmara são Patrimônio Mundial da UNESCO.",
    // SZ
    "Eswatini (formerly Swaziland, renamed in 2018) is a small landlocked kingdom in Southern Africa almost entirely surrounded by South Africa. It is one of the world's last remaining absolute monarchies, ruled by King Mswati III. The country is known for its colorful cultural traditions, including the annual Umhlanga (Reed Dance) ceremony and the Incwala first fruits festival.":
      "Essuatíni (antiga Suazilândia, rebatizada em 2018) é um pequeno reino sem saída para o mar no sul da África, quase todo cercado pela África do Sul. É uma das últimas monarquias absolutas do mundo, governada pelo rei Mswati III. O país é conhecido por suas tradições culturais coloridas, como a cerimônia anual do Umhlanga (Dança dos Juncos) e o Incwala, o festival dos primeiros frutos.",
    // ET
    "Ethiopia is one of the world's oldest nations and kept its independence through the European scramble for Africa, defeating Italy at the Battle of Adwa in 1896, though Italy occupied it from 1936 to 1941. It is the second most populous country in Africa and the most populous landlocked country in the world. Ethiopia is widely considered the birthplace of coffee and is home to some of humanity's earliest known fossil remains, including the famous 'Lucy' skeleton discovered in 1974.":
      "A Etiópia é uma das nações mais antigas do mundo e manteve sua independência durante a partilha da África pelos europeus, ao derrotar a Itália na Batalha de Adwa, em 1896, embora a Itália a tenha ocupado de 1936 a 1941. É o segundo país mais populoso da África e o país sem saída para o mar mais populoso do mundo. A Etiópia é considerada o berço do café e guarda alguns dos fósseis de ancestrais humanos mais antigos que se conhecem, como o famoso esqueleto de “Lucy”, descoberto em 1974.",
    // GA
    "Gabon is a Central African country on the Atlantic coast known for its exceptional tropical rainforest, which covers more than 85% of its territory and is home to forest elephants, gorillas, chimpanzees, and the world's largest population of mandrills. The country has significant offshore oil reserves and manganese deposits, making it one of the more prosperous nations in sub-Saharan Africa. Gabon has committed to protecting large portions of its territory in national parks.":
      "O Gabão é um país da África Central, no litoral atlântico, conhecido por sua excepcional floresta tropical, que cobre mais de 85% do território e abriga elefantes-da-floresta, gorilas, chimpanzés e a maior população de mandris do mundo. O país tem grandes reservas de petróleo no mar e jazidas de manganês, o que faz dele um dos países mais prósperos da África Subsaariana. O Gabão se comprometeu a proteger grandes partes do território em parques nacionais.",
    // GM
    "Gambia is the smallest country on mainland Africa, a narrow strip of land less than 50 kilometers wide that follows the Gambia River inland for more than 300 kilometers, almost entirely surrounded by Senegal. The Gambia River region was a significant area for the Atlantic slave trade. Today the country is known for its abundant birdlife, attracting birdwatchers from across Europe, and the Kunta Kinteh Island, a UNESCO World Heritage Site connected to the history of slavery.":
      "A Gâmbia é o menor país da África continental: uma faixa estreita de terra, com menos de 50\u00a0km de largura, que acompanha o rio Gâmbia por mais de 300\u00a0km para o interior e é quase toda cercada pelo Senegal. A região do rio Gâmbia teve papel importante no tráfico atlântico de escravizados. Hoje, o país é conhecido pela enorme variedade de aves, que atrai observadores de toda a Europa, e pela ilha Kunta Kinteh, Patrimônio Mundial da UNESCO ligado à história da escravidão.",
    // GH
    "Ghana was the first sub-Saharan African country to gain independence from colonial rule, achieving it in 1957 under Kwame Nkrumah, inspiring independence movements across the continent. Known during the colonial era as the Gold Coast, the country chose the name Ghana after the ancient Ghana Empire. Ghana has developed into one of West Africa's most stable democracies and is a significant producer of gold, cocoa, and increasingly, oil.":
      "Gana foi o primeiro país da África Subsaariana a se libertar do domínio colonial, em 1957, sob a liderança de Kwame Nkrumah, inspirando movimentos de independência em todo o continente. Chamado de Costa do Ouro na era colonial, o país escolheu o nome Gana em homenagem ao antigo Império de Gana. Gana se tornou uma das democracias mais estáveis da África Ocidental e é um grande produtor de ouro, cacau e, cada vez mais, petróleo.",
    // GN
    "Guinea is a West African nation on the Atlantic coast, sometimes called Guinea-Conakry to distinguish it from Guinea-Bissau and Equatorial Guinea. It is one of the world's largest producers of bauxite, the ore from which aluminum is refined, and has significant iron ore, gold, and diamond deposits. Despite this mineral wealth, Guinea is one of the world's least developed countries, with most of its population depending on agriculture.":
      "A Guiné é um país da África Ocidental no litoral atlântico, às vezes chamado de Guiné-Conacri para se diferenciar da Guiné-Bissau e da Guiné Equatorial. É um dos maiores produtores mundiais de bauxita, o minério do qual se extrai o alumínio, e tem grandes jazidas de minério de ferro, ouro e diamantes. Apesar dessa riqueza mineral, a Guiné é um dos países menos desenvolvidos do mundo, e a maior parte da população vive da agricultura.",
    // GW
    "Guinea-Bissau is a small West African nation bordering Senegal and Guinea and is one of the world's least developed countries. The country includes the Bijagós Archipelago, a UNESCO biosphere reserve of extraordinary ecological richness, home to saltwater hippopotamuses and rare marine turtles. Guinea-Bissau declared independence from Portugal in 1973, which Portugal recognized in 1974, and has experienced significant political instability since.":
      "A Guiné-Bissau é um pequeno país da África Ocidental que faz fronteira com o Senegal e a Guiné e é um dos países menos desenvolvidos do mundo. O país inclui o arquipélago dos Bijagós, reserva da biosfera da UNESCO de riqueza ecológica extraordinária, onde vivem hipopótamos de água salgada e tartarugas marinhas raras. A Guiné-Bissau declarou a independência em 1973, reconhecida por Portugal em 1974, e, desde então, vive grande instabilidade política.",
    // KE
    "Kenya is a country in East Africa straddling the equator, renowned worldwide for the Maasai Mara ecosystem and the spectacular annual Great Migration of wildebeest and zebra. Nairobi, the capital, is one of East Africa's largest cities and a major hub for international organizations and multinational companies. Kenya has long dominated international long-distance running, producing world record-holders and Olympic champions across distances from the 800 meters to the marathon.":
      "O Quênia é um país da África Oriental cortado pela linha do Equador, famoso no mundo todo pelo ecossistema do Masai Mara e pela espetacular Grande Migração anual de gnus e zebras. Nairóbi, a capital, é uma das maiores cidades da África Oriental e um grande centro de organizações internacionais e empresas multinacionais. O Quênia domina há décadas as corridas de longa distância, com recordistas mundiais e campeões olímpicos em provas que vão dos 800 metros à maratona.",
    // LS
    "Lesotho is a completely landlocked country entirely surrounded by South Africa, one of only three countries in the world with this geography. Known as the 'Kingdom in the Sky,' it is the only country in the world whose entire territory lies above 1,000 meters in elevation, giving it cool temperatures and spectacular mountain scenery. The Basotho people are known for their distinctive woven blankets and conical grass hats called mokorotlo.":
      "O Lesoto é um país sem saída para o mar totalmente cercado pela África do Sul, um dos três únicos países do mundo nessa situação. Conhecido como “Reino do Céu”, é o único país do mundo com todo o território acima de 1.000 metros de altitude, o que lhe garante temperaturas frescas e paisagens de montanha espetaculares. O povo basoto é conhecido pelos cobertores tecidos característicos e pelos chapéus cônicos de palha chamados mokorotlo.",
    // LR
    "Liberia is Africa's oldest republic, founded in 1847 by free Black Americans and formerly enslaved people who returned from the United States with the support of the American Colonization Society. This unusual history means Liberia's capital Monrovia is named after US President James Monroe, and the country's flag closely resembles the American flag. Liberia experienced devastating civil wars from 1989 to 2003 but has since made significant progress in rebuilding its institutions.":
      "A Libéria é a república mais antiga da África, fundada em 1847 por afro-americanos livres e ex-escravizados que deixaram os Estados Unidos com o apoio da Sociedade Americana de Colonização. Por essa história incomum, a capital, Monróvia, tem o nome do presidente americano James Monroe, e a bandeira do país lembra muito a dos Estados Unidos. A Libéria viveu guerras civis devastadoras de 1989 a 2003, mas desde então avançou bastante na reconstrução de suas instituições.",
    // LY
    "Libya is the fourth-largest country in Africa, situated in North Africa on the Mediterranean coast between Egypt and Tunisia. It has the continent's largest proven oil reserves, discovered in 1959, which transformed the country's economy. Libya was an Italian colonial territory from 1911 and gained independence in 1951. The ancient Roman cities of Leptis Magna and Sabratha on its Mediterranean coast are UNESCO World Heritage Sites of extraordinary grandeur.":
      "A Líbia é o quarto maior país da África e fica no norte do continente, no litoral do Mediterrâneo, entre o Egito e a Tunísia. Tem as maiores reservas comprovadas de petróleo da África, descobertas em 1959, que transformaram a economia do país. A Líbia foi colônia italiana a partir de 1911 e conquistou a independência em 1951. As antigas cidades romanas de Léptis Magna e Sabrata, de uma grandiosidade impressionante, ficam no litoral e são Patrimônio Mundial da UNESCO.",
    // MG
    "Madagascar is the world's fourth-largest island, located in the Indian Ocean off the southeastern coast of Africa. It is one of the world's most important biodiversity hotspots, with over 90% of its wildlife found nowhere else on Earth — including all of its lemur species, most of the world's chameleon species, and iconic baobab trees. Madagascar separated from the Indian subcontinent approximately 88 million years ago and was first settled by seafarers from Borneo around 2,000 years ago.":
      "Madagascar é a quarta maior ilha do mundo e fica no oceano Índico, perto da costa sudeste da África. É um dos lugares mais importantes do planeta em biodiversidade: mais de 90% de sua vida selvagem não existe em nenhum outro lugar da Terra, incluindo todas as suas espécies de lêmures, a maioria das espécies de camaleões do mundo e os icônicos baobás. Madagascar se separou do subcontinente indiano há cerca de 88 milhões de anos, e os primeiros a se fixar na ilha foram navegadores vindos de Bornéu, há cerca de 2 mil anos.",
    // MW
    "Malawi is a small landlocked country in southeastern Africa known as the 'Warm Heart of Africa' for the warmth and friendliness of its people. Lake Malawi, one of Africa's Great Rift Valley lakes, covers about a fifth of the country's area and contains more species of fish than any other lake on Earth. Despite this ecological richness, Malawi is one of the world's least developed nations with most of the population living in rural areas.":
      "O Malaui é um pequeno país sem saída para o mar no sudeste da África, conhecido como “o coração caloroso da África” pela simpatia e pelo acolhimento de seu povo. O lago Malaui, um dos lagos do Grande Vale do Rift, cobre cerca de um quinto da área do país e tem mais espécies de peixes do que qualquer outro lago da Terra. Apesar dessa riqueza ecológica, o Malaui é um dos países menos desenvolvidos do mundo, e a maior parte da população vive na zona rural.",
    // ML
    "Mali is a large landlocked country in West Africa, much of which is covered by the Sahara Desert. It was home to three successive powerful empires — the Ghana, Mali, and Songhai Empires — which were major centers of trans-Saharan trade and Islamic scholarship from the 8th to the 16th centuries. Timbuktu, once one of the world's great centers of Islamic learning, is a UNESCO World Heritage Site in northern Mali.":
      "O Mali é um grande país sem saída para o mar na África Ocidental, coberto em boa parte pelo deserto do Saara. Foi o lar de três grandes impérios sucessivos (Gana, Mali e Songai), importantes centros do comércio transaariano e do saber islâmico entre os séculos VIII e XVI. Tombuctu, que já foi um dos grandes centros de estudos islâmicos do mundo, fica no norte do Mali e é Patrimônio Mundial da UNESCO.",
    // MR
    "Mauritania is a large country in northwestern Africa, serving as a cultural and geographical bridge between the Arab Maghreb of North Africa and sub-Saharan West Africa. The Sahara Desert covers most of its territory, with most of the population concentrated in the south. Mauritania was the last country in the world to officially abolish slavery, doing so in 1981, though enforcement continues to be a challenge.":
      "A Mauritânia é um grande país do noroeste da África, uma ponte cultural e geográfica entre o Magrebe árabe, no norte da África, e a África Ocidental subsaariana. O deserto do Saara cobre a maior parte do território, e a maioria da população vive no sul. A Mauritânia foi o último país do mundo a abolir oficialmente a escravidão, em 1981, mas fazer cumprir a lei continua sendo um desafio.",
    // MU
    "Mauritius is a small island nation in the Indian Ocean, lying about 2,000 kilometers off the southeastern coast of Africa, with no indigenous human population before Portuguese sailors arrived in 1507. Mauritius was the only known habitat of the dodo, the large flightless bird that became extinct in the late 17th century after human arrival. Today it is known for its diverse culture, pristine beaches, and has developed into one of Africa's higher-income economies through tourism and financial services.":
      "Maurício é um pequeno país insular no oceano Índico, a cerca de 2 mil km da costa sudeste da África, que não tinha população humana nativa antes da chegada de navegadores portugueses, em 1507. A ilha era o único hábitat conhecido do dodô, uma grande ave que não voava e que foi extinta no fim do século XVII, depois da chegada dos seres humanos. Hoje, o país é conhecido pela cultura diversa e pelas praias intocadas, e se tornou uma das economias de renda mais alta da África graças ao turismo e aos serviços financeiros.",
    // MA
    "Morocco is a country in northwestern Africa at the crossroads of the Arab, Berber, and Mediterranean worlds, separated from Spain by only 14 kilometers at the Strait of Gibraltar. It is home to four UNESCO-listed imperial cities — Fes, Marrakech, Meknès, and Rabat — each with a historic old city of extraordinary character. Morocco's Atlas Mountains, Sahara Desert, Atlantic and Mediterranean coasts make it one of Africa's most geographically and culturally diverse countries.":
      "O Marrocos é um país do noroeste da África no cruzamento dos mundos árabe, berbere e mediterrâneo, separado da Espanha por apenas 14\u00a0km no estreito de Gibraltar. Tem quatro cidades imperiais que são Patrimônio Mundial da UNESCO (Fez, Marrakech, Meknès e Rabat), cada uma com uma medina histórica de caráter extraordinário. A cordilheira do Atlas, o deserto do Saara e os litorais atlântico e mediterrâneo fazem do Marrocos um dos países mais diversos da África, em geografia e em cultura.",
    // MZ
    "Mozambique is a country in southeastern Africa with a long Indian Ocean coastline of 2,470 kilometers. It gained independence from Portugal in 1975 after a decade-long independence war, followed by a civil war lasting until 1992. Mozambique has significant natural gas reserves off its northern coast, attracting major international energy investment, and is known for its vibrant music, cuisine, and the historic island of Mozambique, a UNESCO World Heritage Site.":
      "Moçambique é um país do sudeste da África com um longo litoral de 2.470\u00a0km no oceano Índico. Conquistou a independência de Portugal em 1975, depois de uma guerra de independência de dez anos, seguida por uma guerra civil que durou até 1992. Moçambique tem grandes reservas de gás natural na costa norte, que atraem grandes investimentos internacionais em energia, e é conhecido pela música vibrante, pela culinária e pela histórica Ilha de Moçambique, Patrimônio Mundial da UNESCO.",
    // NA
    "Namibia is a southern African country known for the Namib Desert — one of the world's oldest deserts, having been arid for at least 55 million years — from which the country takes its name. It is one of Africa's most sparsely populated countries despite being larger than France. Namibia has spectacular wildlife experiences including the desert-adapted elephants and lions of Damaraland and the vast seal colonies of Cape Cross.":
      "A Namíbia é um país do sul da África conhecido pelo deserto do Namibe, que dá nome ao país e é um dos mais antigos do mundo: é árido há pelo menos 55 milhões de anos. Apesar de ser maior que a França, é um dos países menos densamente povoados da África. A Namíbia oferece encontros espetaculares com a vida selvagem, como os elefantes e leões adaptados ao deserto da Damaralândia e as enormes colônias de focas de Cape Cross.",
    // NE
    "Niger is the largest country in West Africa by area, though the vast majority of its territory is covered by the Sahara Desert, with most of the population concentrated in a narrow fertile zone along its southern border. Named after the Niger River that passes through its southwestern corner, the country has significant uranium deposits making it one of the world's top uranium producers. Niger consistently ranks near the very bottom of global human development indices.":
      "O Níger é o maior país da África Ocidental em área, mas a grande maioria do território é coberta pelo deserto do Saara, e a maior parte da população vive numa estreita faixa fértil ao longo da fronteira sul. O nome vem do rio Níger, que atravessa o canto sudoeste do país, e as grandes jazidas de urânio fazem dele um dos maiores produtores mundiais desse metal. O Níger aparece sempre perto do último lugar nos índices mundiais de desenvolvimento humano.",
    // NG
    "Nigeria is Africa's most populous country, home to over 200 million people and more than 500 distinct languages and ethnic groups, making it one of the world's most diverse nations. It is one of Africa's largest economies and a significant oil exporter, with a vibrant creative culture including Nollywood (the world's second-largest film industry by volume) and Afrobeats music that has gained enormous global influence. Nigeria's celebrated writers include Chinua Achebe and Nobel Prize laureate Wole Soyinka.":
      "A Nigéria é o país mais populoso da África, com mais de 200 milhões de habitantes e mais de 500 línguas e grupos étnicos diferentes, o que faz dela um dos países mais diversos do mundo. É uma das maiores economias da África e um grande exportador de petróleo, com uma cultura criativa vibrante que inclui Nollywood (a segunda maior indústria de cinema do mundo em número de filmes) e o afrobeats, que ganhou enorme influência mundial. Entre os escritores nigerianos mais célebres estão Chinua Achebe e Wole Soyinka, ganhador do Prêmio Nobel.",
    // RW
    "Rwanda is a small, densely populated landlocked country in Central Africa that has undergone an extraordinary transformation following the 1994 genocide, in which an estimated 500,000 to 800,000 people, most of them Tutsi, were killed in about 100 days — one of history's swiftest mass atrocities. In the decades since, Rwanda has achieved remarkable political stability, rapid economic growth, and progressive environmental policies. Kigali, the capital, is consistently rated one of Africa's cleanest, safest, and most organized cities.":
      "Ruanda é um país pequeno, densamente povoado e sem saída para o mar na África Central, que passou por uma transformação extraordinária depois do genocídio de 1994, quando, segundo estimativas, entre 500 mil e 800 mil pessoas, a maioria tútsis, foram mortas em cerca de 100 dias, uma das atrocidades em massa mais rápidas da história. Nas décadas seguintes, Ruanda alcançou uma estabilidade política notável, crescimento econômico acelerado e políticas ambientais progressistas. Kigali, a capital, é sempre apontada como uma das cidades mais limpas, seguras e organizadas da África.",
    // ST
    "São Tomé and Príncipe is a small island nation in the Gulf of Guinea and was uninhabited until Portuguese settlement in the 15th century made it one of Africa's first colonial outposts. The islands became a major sugar-producing center using enslaved labor and were a crucial node in the Atlantic slave trade. Today São Tomé and Príncipe is known for its rich biodiversity, its peaceful transition to multiparty democracy in 1990, and the production of high-quality fine-flavor cacao.":
      "São Tomé e Príncipe é um pequeno país insular no golfo da Guiné, desabitado até a colonização portuguesa, no século XV, que fez dele um dos primeiros postos coloniais da África. As ilhas se tornaram um grande centro produtor de açúcar com trabalho escravizado e foram um ponto crucial do tráfico atlântico de escravizados. Hoje, São Tomé e Príncipe é conhecido pela rica biodiversidade, pela transição pacífica para a democracia multipartidária em 1990 e pela produção de cacau fino de alta qualidade.",
    // SN
    "Senegal is located on the westernmost tip of the African mainland and is one of West Africa's most stable and long-standing democracies. Known as the 'Gateway to Africa,' its capital Dakar was historically the administrative capital of French West Africa. Senegal's culture is celebrated for its traditional wrestling, its rich griot oral historian tradition, and internationally renowned artists like Youssou N'Dour.":
      "O Senegal fica no extremo oeste da África continental e é uma das democracias mais estáveis e antigas da África Ocidental. Conhecido como “Porta da África”, o país tem como capital Dacar, que foi historicamente a capital administrativa da África Ocidental Francesa. A cultura senegalesa é celebrada pela luta tradicional, pela rica tradição dos griôs, os historiadores da tradição oral, e por artistas de fama internacional como Youssou N’Dour.",
    // SC
    "Seychelles is an archipelago of 115 islands in the Indian Ocean off East Africa, and is Africa's smallest sovereign country by both area and population. Long uninhabited, it was settled under French rule and later held by Britain before independence in 1976. Today it has the highest GDP per capita in Africa, driven by upmarket tourism and tuna fishing, and is celebrated for its biodiversity — including the giant Aldabra tortoise and the coco de mer palm, which produces the largest seed in the plant kingdom.":
      "As Seicheles são um arquipélago de 115 ilhas no oceano Índico, perto da África Oriental, e o menor país soberano da África, tanto em área quanto em população. Desabitadas por muito tempo, as ilhas foram colonizadas sob domínio francês e depois passaram ao Reino Unido, até a independência em 1976. Hoje, o país tem o maior PIB per capita da África, graças ao turismo de luxo e à pesca de atum, e é celebrado pela biodiversidade, como a tartaruga-gigante-de-aldabra e o coco-do-mar, uma palmeira que produz a maior semente do reino vegetal.",
    // SL
    "Sierra Leone is a West African country with a history deeply intertwined with the transatlantic slave trade. Freetown, the capital, grew from a 1787 settlement for freed slaves from Britain and was founded in 1792 by Black settlers from Nova Scotia, and its name reflects that founding purpose. The country has extraordinary natural resources including diamonds, titanium, and bauxite, and was severely affected by a civil war from 1991 to 2002.":
      "Serra Leoa é um país da África Ocidental cuja história está profundamente ligada ao tráfico transatlântico de escravizados. Freetown, a capital, nasceu de um assentamento criado em 1787 para escravizados libertos vindos da Grã-Bretanha e foi fundada em 1792 por colonos negros vindos da Nova Escócia; seu nome (“cidade livre”) reflete esse propósito. O país tem recursos naturais extraordinários, como diamantes, titânio e bauxita, e foi duramente afetado por uma guerra civil de 1991 a 2002.",
    // SO
    "Somalia occupies the Horn of Africa and has the longest coastline in mainland Africa, stretching more than 3,300 kilometers. Despite having a common language, culture, and religion shared across its population — unusual in a region of great ethnic diversity — Somalia was without a functioning central government from 1991 until 2012 and has experienced prolonged clan-based conflict. Somali culture has a rich tradition of poetry, and the country is sometimes called a 'nation of poets.'":
      "A Somália ocupa o Chifre da África e tem o litoral mais longo da África continental, com mais de 3.300\u00a0km. Apesar de a população compartilhar a mesma língua, a mesma cultura e a mesma religião (algo raro numa região de grande diversidade étnica), a Somália ficou sem um governo central em funcionamento de 1991 a 2012 e viveu longos conflitos entre clãs. A cultura somali tem uma rica tradição de poesia, e o país às vezes é chamado de “nação de poetas”.",
    // ZA
    "South Africa is the southernmost country in Africa and one of the continent's most economically developed and culturally diverse nations. The country peacefully ended its apartheid system of racial segregation in 1994, holding its first fully democratic elections that year and electing Nelson Mandela as president. South Africa has extraordinary natural diversity spanning the Cape Floristic Region, Kruger National Park, and the Drakensberg Mountains, and is the only country to have built its own nuclear weapons and then voluntarily given them up.":
      "A África do Sul é o país mais ao sul da África e um dos mais desenvolvidos economicamente e mais diversos culturalmente do continente. O país pôs fim de forma pacífica ao apartheid, seu sistema de segregação racial, em 1994, quando realizou as primeiras eleições plenamente democráticas e elegeu Nelson Mandela presidente. A África do Sul tem uma diversidade natural extraordinária, que vai da Região Florística do Cabo ao Parque Nacional Kruger e aos montes Drakensberg, e é o único país que construiu as próprias armas nucleares e depois abriu mão delas por vontade própria.",
    // SS
    "South Sudan is the world's newest internationally recognized country, gaining independence from Sudan in July 2011 following a 2005 peace agreement and a referendum in which 98.83% voted for independence. Despite significant oil reserves, it is one of the world's least developed nations and was quickly embroiled in a devastating civil war starting in 2013. Juba, the capital, sits on the Nile River and is a rapidly growing frontier city.":
      "O Sudão do Sul é o país reconhecido internacionalmente mais novo do mundo: conquistou a independência do Sudão em julho de 2011, depois de um acordo de paz de 2005 e de um referendo em que 98,83% votaram pela independência. Apesar das grandes reservas de petróleo, é um dos países menos desenvolvidos do mundo e logo mergulhou numa guerra civil devastadora, que começou em 2013. Juba, a capital, fica às margens do rio Nilo e é uma cidade nova em rápido crescimento.",
    // SD
    "Sudan is the third-largest country in Africa and was the continent's largest until South Sudan seceded in 2011. Located in northeastern Africa, Sudan is home to more ancient pyramids than Egypt — the Nubian kingdoms at Meroe, Nuri, and El-Kurru have hundreds of smaller, steeper pyramids scattered across the desert. Sudan gained independence from British-Egyptian rule in 1956 and the Nile flows through the country from south to north.":
      "O Sudão é o terceiro maior país da África e foi o maior do continente até a separação do Sudão do Sul, em 2011. No nordeste da África, o Sudão tem mais pirâmides antigas que o Egito: nos reinos núbios de Méroe, Nuri e El-Kurru, centenas de pirâmides menores e mais íngremes se espalham pelo deserto. O Sudão se tornou independente do domínio anglo-egípcio em 1956, e o Nilo atravessa o país de sul a norte.",
    // TZ
    "Tanzania is one of East Africa's largest countries and home to some of the continent's most iconic landscapes and wildlife. Mount Kilimanjaro, Africa's highest peak, the Serengeti's annual wildebeest migration, and the Ngorongoro Crater are all within its borders. The semi-autonomous archipelago of Zanzibar, once a powerful independent sultanate and center of the Indian Ocean spice trade, merged with mainland Tanganyika to form Tanzania in 1964.":
      "A Tanzânia é um dos maiores países da África Oriental e abriga algumas das paisagens e da vida selvagem mais icônicas do continente. O monte Kilimanjaro, o ponto mais alto da África, a migração anual de gnus do Serengeti e a cratera de Ngorongoro ficam todos dentro de suas fronteiras. O arquipélago semiautônomo de Zanzibar, que já foi um poderoso sultanato independente e centro do comércio de especiarias do oceano Índico, se uniu a Tanganica, no continente, para formar a Tanzânia em 1964.",
    // TG
    "Togo is one of Africa's narrowest nations, stretching from the Gulf of Guinea in the south to Burkina Faso in the north. It was a German protectorate before being divided between France and Britain after World War I, with the French portion becoming independent Togo in 1960. Lomé, the capital, sits on the Atlantic coast and is known as one of West Africa's more pleasant and accessible cities.":
      "O Togo é um dos países mais estreitos da África e se estende do golfo da Guiné, no sul, até Burquina Faso, no norte. Foi um protetorado alemão antes de ser dividido entre a França e o Reino Unido depois da Primeira Guerra Mundial; a parte francesa se tornou o Togo independente em 1960. Lomé, a capital, fica no litoral atlântico e é conhecida como uma das cidades mais agradáveis e acessíveis da África Ocidental.",
    // TN
    "Tunisia is the northernmost country in Africa, with only about 145 kilometers of sea separating it from the Italian island of Sicily. The ancient Carthaginian civilization, a rival of Rome, was centered near modern-day Tunis. Tunisia was the birthplace of the Arab Spring in late 2010, when protests sparked a wave of revolutionary movements that spread across the Arab world.":
      "A Tunísia é o país mais ao norte da África: apenas cerca de 145\u00a0km de mar a separam da ilha italiana da Sicília. A antiga civilização cartaginesa, rival de Roma, tinha seu centro perto da atual Túnis. A Tunísia foi o berço da Primavera Árabe, no fim de 2010, quando protestos desencadearam uma onda de movimentos revolucionários que se espalhou pelo mundo árabe.",
    // UG
    "Uganda is a landlocked East African country known as the 'Pearl of Africa' for its extraordinary natural beauty and biodiversity. The country is home to approximately half of the world's remaining mountain gorillas, and the source of the Nile River is at the northern end of Lake Victoria within Uganda. Kampala, the capital, is a rapidly growing city built across multiple hills and is one of East Africa's most dynamic urban centers.":
      "Uganda é um país sem saída para o mar na África Oriental, conhecido como “Pérola da África” por sua extraordinária beleza natural e biodiversidade. O país abriga cerca de metade dos gorilas-das-montanhas que restam no mundo, e a nascente do rio Nilo fica no extremo norte do lago Vitória, em território ugandense. Kampala, a capital, é uma cidade em rápido crescimento, construída sobre várias colinas, e um dos centros urbanos mais dinâmicos da África Oriental.",
    // ZM
    "Zambia is a landlocked country in southern Africa, formerly known as Northern Rhodesia, which gained independence from Britain in 1964. It is named after the Zambezi River, one of Africa's great rivers and the site of Victoria Falls on the Zambia-Zimbabwe border — one of the world's most spectacular waterfalls. Zambia is a significant copper producer, and the Copperbelt region in the north was historically one of the world's richest copper deposits.":
      "A Zâmbia é um país sem saída para o mar no sul da África, antes conhecido como Rodésia do Norte, que se tornou independente do Reino Unido em 1964. O nome vem do rio Zambeze, um dos grandes rios da África, onde ficam as Cataratas Vitória, na fronteira com o Zimbábue, uma das quedas-d’água mais espetaculares do mundo. A Zâmbia é uma grande produtora de cobre, e o Cinturão do Cobre, no norte, foi historicamente uma das jazidas de cobre mais ricas do mundo.",
    // ZW
    "Zimbabwe is a landlocked country in southern Africa home to the ruins of Great Zimbabwe, a medieval stone city that at its peak housed up to 18,000 people and gave the country its name. Victoria Falls, shared with Zambia and one of the Seven Natural Wonders of the World, lies on its northwestern border. Once the 'breadbasket of Africa' for its agricultural productivity, Zimbabwe experienced severe economic difficulties in the 2000s and has been in a period of recovery since.":
      "O Zimbábue é um país sem saída para o mar no sul da África onde ficam as ruínas do Grande Zimbábue, uma cidade medieval de pedra que, no auge, abrigou até 18 mil pessoas e deu nome ao país. As Cataratas Vitória, divididas com a Zâmbia e uma das Sete Maravilhas Naturais do Mundo, ficam na fronteira noroeste. Já chamado de “celeiro da África” por sua produtividade agrícola, o Zimbábue enfrentou graves dificuldades econômicas nos anos 2000 e desde então vive um período de recuperação.",
    // AF
    "Afghanistan is a landlocked country at the crossroads of Central and South Asia, bordered by Pakistan, Iran, Turkmenistan, Uzbekistan, Tajikistan, and China. It has been at the center of geopolitical competition for centuries, often described as the 'Graveyard of Empires' for the many foreign powers who have attempted to subdue it. Afghanistan has extraordinary untapped mineral deposits, including lithium deposits that the Pentagon once compared to Bolivia's, along with significant iron, copper, gold, and rare earth minerals.":
      "O Afeganistão é um país sem saída para o mar no encontro da Ásia Central com o Sul da Ásia e faz fronteira com o Paquistão, o Irã, o Turcomenistão, o Uzbequistão, o Tadjiquistão e a China. Há séculos está no centro de disputas geopolíticas e é muitas vezes chamado de “cemitério de impérios”, pelas muitas potências estrangeiras que tentaram dominá-lo. O Afeganistão tem jazidas minerais extraordinárias ainda inexploradas, como reservas de lítio que o Pentágono chegou a comparar às da Bolívia, além de muito ferro, cobre, ouro e terras raras.",
    // AM
    "Armenia is a small landlocked country in the South Caucasus with one of the world's oldest continuous civilizations, and was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD. The country is home to some of the world's earliest Christian churches and monasteries, including Etchmiadzin Cathedral, and has a 6,000-year winemaking tradition evidenced by archaeological finds. Armenia has a deep cultural identity shaped significantly by the Armenian Genocide of 1915.":
      "A Armênia é um pequeno país sem saída para o mar no Cáucaso do Sul, com uma das civilizações contínuas mais antigas do mundo, e foi o primeiro país do mundo a adotar o cristianismo como religião oficial, segundo a tradição em 301 d.C. O país tem algumas das igrejas e mosteiros cristãos mais antigos do mundo, como a Catedral de Etchmiadzin, e uma tradição vinícola de 6 mil anos comprovada por achados arqueológicos. A Armênia tem uma identidade cultural profunda, marcada em grande parte pelo genocídio armênio de 1915.",
    // AZ
    "Azerbaijan is a South Caucasian country bordering the Caspian Sea, Georgia, Russia, Iran, and Armenia, and is one of the oldest oil-producing regions in the world, with records of oil collection dating to the 10th century. Baku, the capital, is known for its striking contrast of medieval walls and winding old city lanes alongside futuristic modern architecture including the flame-shaped Flame Towers. The country is also home to Yanar Dag ('Burning Mountain'), a natural gas fire that burns constantly on a hillside near Baku.":
      "O Azerbaijão é um país do Cáucaso do Sul banhado pelo mar Cáspio, que faz fronteira com a Geórgia, a Rússia, o Irã e a Armênia, e uma das regiões produtoras de petróleo mais antigas do mundo, com registros de coleta de petróleo desde o século X. Baku, a capital, é conhecida pelo contraste marcante entre as muralhas medievais e as ruelas sinuosas da cidade velha e a arquitetura futurista, como as Flame Towers, em forma de chamas. No país fica também o Yanar Dag (“montanha em chamas”), um fogo alimentado por gás natural que arde sem parar numa encosta perto de Baku.",
    // BD
    "Bangladesh is a South Asian country almost entirely surrounded by India, with a small border with Myanmar, and is one of the world's most densely populated countries, with more than 170 million people in an area only slightly larger than Greece. It achieved independence from Pakistan in 1971 following a liberation war. Bangladesh is the world's second-largest garment exporter and has made remarkable progress in poverty reduction, women's education, and reducing child mortality.":
      "Bangladesh é um país do Sul da Ásia quase todo cercado pela Índia, com uma pequena fronteira com Mianmar, e um dos países mais densamente povoados do mundo: tem mais de 170 milhões de habitantes numa área só um pouco maior que a da Grécia. Conquistou a independência do Paquistão em 1971, depois de uma guerra de libertação. Bangladesh é o segundo maior exportador de roupas do mundo e avançou de forma notável na redução da pobreza, na educação das mulheres e na queda da mortalidade infantil.",
    // BT
    "Bhutan is a small Himalayan Buddhist kingdom between India and China, known for its unique philosophy of measuring national progress through 'Gross National Happiness' rather than purely economic indicators. It was one of the last countries in the world to introduce television and the internet, both in 1999. Bhutan is entirely carbon negative, absorbing far more carbon dioxide than it produces due to its vast protected forests, and conservation is central to national policy.":
      "O Butão é um pequeno reino budista no Himalaia, entre a Índia e a China, conhecido pela filosofia única de medir o progresso do país pela “Felicidade Interna Bruta”, e não apenas por indicadores econômicos. Foi um dos últimos países do mundo a ter televisão e internet, ambas liberadas em 1999. O Butão tem emissão de carbono negativa: graças às vastas florestas protegidas, absorve muito mais dióxido de carbono do que emite, e a preservação ambiental é central na política do país.",
    // BN
    "Brunei is a small, wealthy sultanate on the island of Borneo in Southeast Asia, entirely surrounded by Malaysia except for its South China Sea coastline. It has one of the highest per-capita incomes in the world due to its substantial oil and natural gas reserves, and is governed by Sultan Hassanal Bolkiah, one of the world's longest-reigning monarchs. Brunei maintains Islamic law alongside civil law and is one of the few remaining absolute monarchies.":
      "Brunei é um pequeno e rico sultanato na ilha de Bornéu, no Sudeste Asiático, totalmente cercado pela Malásia, a não ser pelo litoral no mar da China Meridional. Graças às grandes reservas de petróleo e gás natural, tem uma das maiores rendas per capita do mundo e é governado pelo sultão Hassanal Bolkiah, um dos monarcas há mais tempo no trono no mundo. Brunei aplica a lei islâmica ao lado do direito civil e é uma das poucas monarquias absolutas que restam.",
    // KH
    "Cambodia is a Southeast Asian country home to Angkor Wat, the world's largest religious monument, a 12th-century Hindu temple complex later converted to Buddhism. The country suffered the devastating Khmer Rouge genocide from 1975 to 1979, during which an estimated 1.7 to 2.5 million people — roughly a quarter of the population — died from execution, starvation, disease, and forced labor. Cambodia has since rebuilt significantly and attracts millions of tourists to the magnificent temples of Angkor.":
      "O Camboja é um país do Sudeste Asiático onde fica Angkor Wat, o maior monumento religioso do mundo, um complexo de templos hindus do século XII depois convertido ao budismo. O país sofreu o devastador genocídio do Khmer Vermelho, de 1975 a 1979, quando, segundo estimativas, entre 1,7 milhão e 2,5 milhões de pessoas (cerca de um quarto da população) morreram executadas, de fome, de doenças e de trabalho forçado. Desde então, o Camboja se reconstruiu bastante e atrai milhões de turistas aos magníficos templos de Angkor.",
    // CN
    "China is one of the world's two most populous countries and has the world's second-largest economy, home to one of history's longest continuous civilizations, with written records going back more than 3,000 years. The Great Wall, the Terracotta Army, the Forbidden City, and the Li River karst landscape are among its most iconic landmarks. China's 'Four Great Inventions' — paper, printing, gunpowder, and the compass — transformed human civilization worldwide, and the country has been a center of philosophical, scientific, and artistic achievement throughout recorded history.":
      "A China é um dos dois países mais populosos do mundo e tem a segunda maior economia do planeta, além de uma das civilizações contínuas mais longas da história, com registros escritos de mais de 3 mil anos. A Grande Muralha, o Exército de Terracota, a Cidade Proibida e a paisagem cárstica do rio Li estão entre seus pontos mais icônicos. As “Quatro Grandes Invenções” da China (o papel, a impressão, a pólvora e a bússola) transformaram a civilização humana no mundo todo, e o país foi um centro de realizações filosóficas, científicas e artísticas ao longo de toda a história registrada.",
    // GE
    "Georgia is a country at the crossroads of Eastern Europe and Western Asia in the South Caucasus, bordered by Russia, Turkey, Armenia, and Azerbaijan. It is one of the world's oldest winemaking regions, with an 8,000-year tradition of fermenting wine in clay vessels called qvevri buried underground. Georgia adopted Christianity as its state religion in the 4th century AD and has one of the world's oldest and most distinctive alphabets, the Georgian script, dating to at least the 5th century.":
      "A Geórgia é um país no Cáucaso do Sul, no encontro do Leste Europeu com a Ásia Ocidental, que faz fronteira com a Rússia, a Turquia, a Armênia e o Azerbaijão. É uma das regiões vinícolas mais antigas do mundo, com uma tradição de 8 mil anos de fermentar vinho em ânforas de barro chamadas qvevri, enterradas no chão. A Geórgia adotou o cristianismo como religião oficial no século IV d.C. e tem um dos alfabetos mais antigos e originais do mundo, o georgiano, que existe pelo menos desde o século V.",
    // IN
    "India is the world's most populous country, home to one of history's oldest civilizations and extraordinary diversity in language, religion, culture, and geography — it has 22 officially recognized languages and hundreds more spoken across the subcontinent. It is the birthplace of four major world religions: Hinduism, Buddhism, Jainism, and Sikhism. India has the world's largest film industry by number of productions and has made fundamental contributions to mathematics, astronomy, medicine, and philosophy throughout history.":
      "A Índia é o país mais populoso do mundo e abriga uma das civilizações mais antigas da história, com uma diversidade extraordinária de línguas, religiões, culturas e paisagens: tem 22 línguas reconhecidas oficialmente e centenas de outras faladas no subcontinente. É o berço de quatro grandes religiões mundiais: o hinduísmo, o budismo, o jainismo e o siquismo. A Índia tem a maior indústria de cinema do mundo em número de produções e deu contribuições fundamentais à matemática, à astronomia, à medicina e à filosofia ao longo da história.",
    // ID
    "Indonesia is the world's largest archipelago nation, consisting of more than 17,000 islands and home to the world's fourth-largest population. It spans a vast area straddling the equator in Southeast Asia and has extraordinary biodiversity including orangutans, Komodo dragons, Sumatran tigers, and pygmy elephants. Indonesia has the world's largest Muslim population, though it is not an Islamic state and officially recognizes six religions, and is home to a remarkable diversity of more than 700 languages.":
      "A Indonésia é o maior país arquipélago do mundo, com mais de 17 mil ilhas, e tem a quarta maior população do planeta. Ocupa uma área enorme do Sudeste Asiático, cortada pela linha do Equador, e tem uma biodiversidade extraordinária, com orangotangos, dragões-de-komodo, tigres-de-sumatra e elefantes-pigmeus. A Indonésia tem a maior população muçulmana do mundo, embora não seja um estado islâmico: reconhece oficialmente seis religiões. O país também tem uma diversidade notável de línguas, mais de 700.",
    // JP
    "Japan is an island nation in the Pacific Ocean comprising four main islands plus more than 14,000 smaller ones, home to a society that uniquely blends ancient traditions with cutting-edge modernity. The Japanese imperial dynasty traditionally traces its line back to 660 BC and is the world's oldest continuous hereditary monarchy. Japan is famous for its cherry blossom festivals, tea ceremony, manga and anime, sushi, precision engineering, and has made profound contributions to global culture, design, and technology.":
      "O Japão é um país insular no oceano Pacífico formado por quatro ilhas principais e mais de 14 mil ilhas menores, com uma sociedade que combina de forma única tradições antigas e modernidade de ponta. Segundo a tradição, a dinastia imperial japonesa remonta a 660 a.C. e é a monarquia hereditária contínua mais antiga do mundo. O Japão é famoso pelos festivais das cerejeiras em flor, pela cerimônia do chá, pelos mangás e animes, pelo sushi e pela engenharia de precisão, e deu contribuições profundas à cultura, ao design e à tecnologia do mundo.",
    // KZ
    "Kazakhstan is the world's largest landlocked country, a vast Central Asian nation spanning parts of both Europe and Asia, about the size of Western Europe. It was the last Soviet republic to declare independence in 1991 and has significant oil, natural gas, and mineral deposits that have driven rapid economic development. Astana, the capital since 1997, features striking futuristic architecture rising from the Kazakh steppe.":
      "O Cazaquistão é o maior país sem saída para o mar do mundo, uma vasta nação da Ásia Central que se estende por partes da Europa e da Ásia, com uma área parecida com a da Europa Ocidental. Foi a última república soviética a declarar independência, em 1991, e tem grandes jazidas de petróleo, gás natural e minérios, que impulsionaram um rápido desenvolvimento econômico. Astana, a capital desde 1997, tem uma arquitetura futurista impressionante que se ergue na estepe cazaque.",
    // KG
    "Kyrgyzstan is a small, mountainous Central Asian country where more than 90% of the territory lies above 1,500 meters in elevation. It is known for its spectacular alpine scenery, nomadic heritage, and one of the world's longest epic poems — the Manas — which runs to approximately 500,000 lines and is still recited by professional storytellers. Kyrgyzstan created the World Nomad Games, first held there in 2014, a celebration of traditional nomadic sports and culture from across Central Asia.":
      "O Quirguistão é um pequeno país montanhoso da Ásia Central em que mais de 90% do território fica acima de 1.500 metros de altitude. É conhecido pelas espetaculares paisagens alpinas, pela herança nômade e por um dos poemas épicos mais longos do mundo, o Manas, com cerca de 500 mil versos, que ainda é recitado por contadores de histórias profissionais. O Quirguistão criou os Jogos Mundiais Nômades, realizados pela primeira vez ali em 2014, uma celebração dos esportes e da cultura nômades tradicionais de toda a Ásia Central.",
    // LA
    "Laos is the only landlocked country in Southeast Asia and one of the world's few remaining single-party communist states. During the Vietnam War era, Laos was the most heavily bombed country per capita in history, with over 2 million tonnes of ordnance dropped between 1964 and 1973. Despite this history, modern Laos is known for its Buddhist temple culture, the Mekong River, and the charming UNESCO-listed ancient capital Luang Prabang.":
      "O Laos é o único país sem saída para o mar do Sudeste Asiático e um dos poucos estados comunistas de partido único que restam no mundo. Na época da Guerra do Vietnã, o Laos foi o país mais bombardeado da história por habitante: mais de 2 milhões de toneladas de explosivos foram lançadas sobre ele entre 1964 e 1973. Apesar dessa história, o Laos de hoje é conhecido pela cultura dos templos budistas, pelo rio Mekong e pela encantadora antiga capital Luang Prabang, Patrimônio Mundial da UNESCO.",
    // MY
    "Malaysia is a Southeast Asian country consisting of two distinct regions separated by the South China Sea — Peninsular Malaysia (bordering Thailand) and Malaysian Borneo. It is a multicultural melting pot of Malay, Chinese, Indian, and indigenous cultures, reflected in its extraordinarily diverse food, festivals, and languages. The Petronas Twin Towers in Kuala Lumpur were the world's tallest buildings from 1998 to 2004 and remain iconic symbols of Malaysia's rapid development.":
      "A Malásia é um país do Sudeste Asiático formado por duas regiões separadas pelo mar da China Meridional: a Malásia Peninsular, que faz fronteira com a Tailândia, e a parte malaia de Bornéu. É um caldeirão multicultural de culturas malaia, chinesa, indiana e indígenas, o que se reflete na enorme diversidade de comidas, festas e línguas. As Torres Petronas, em Kuala Lumpur, foram os prédios mais altos do mundo de 1998 a 2004 e continuam sendo símbolos icônicos do rápido desenvolvimento da Malásia.",
    // MV
    "The Maldives is an archipelago nation in the Indian Ocean south of India, consisting of 26 coral atolls and more than 1,000 individual coral islands. It is the world's lowest-lying country, with an average ground elevation of just 1.5 meters above sea level, making it acutely vulnerable to rising sea levels caused by climate change. The Maldives has developed a successful tourism economy centered on its legendary overwater bungalows, crystal-clear lagoons, and exceptional marine biodiversity.":
      "As Maldivas são um país arquipélago no oceano Índico, ao sul da Índia, formado por 26 atóis de coral e mais de mil ilhas de coral. São o país mais baixo do mundo, com altitude média de apenas 1,5 metro acima do nível do mar, o que as deixa extremamente vulneráveis à elevação do nível do mar causada pelas mudanças climáticas. As Maldivas construíram uma economia de turismo de sucesso, com os famosos bangalôs sobre a água, lagoas cristalinas e uma vida marinha excepcional.",
    // MN
    "Mongolia is a vast landlocked country in East Asia between Russia and China, and is the world's most sparsely populated sovereign state, with only about 3.5 million people spread across an area nearly three times the size of France. It was the center of the Mongol Empire under Genghis Khan in the 13th century, the largest contiguous land empire in history. A significant portion of Mongolia's population still maintains a semi-nomadic lifestyle, living seasonally in traditional portable dwellings called gers.":
      "A Mongólia é um vasto país sem saída para o mar no Leste Asiático, entre a Rússia e a China, e o país soberano menos densamente povoado do mundo: tem apenas cerca de 3,5 milhões de habitantes numa área quase três vezes maior que a da França. Foi o centro do Império Mongol de Gengis Khan, no século XIII, o maior império terrestre contínuo da história. Boa parte da população ainda mantém um modo de vida seminômade e passa temporadas em moradias portáteis tradicionais chamadas gers.",
    // MM
    "Myanmar (also known as Burma) is a Southeast Asian country with remarkable ethnic and cultural diversity, home to more than 135 distinct ethnic groups. Its ancient city of Bagan has more than 2,000 surviving Buddhist temples and pagodas spread across a plain of about 100 square kilometers, one of Asia's most extraordinary archaeological landscapes. Myanmar has a deeply complex modern political history and is navigating significant internal challenges.":
      "Mianmar (também chamado de Birmânia) é um país do Sudeste Asiático com uma diversidade étnica e cultural notável: tem mais de 135 grupos étnicos. A antiga cidade de Bagan conserva mais de 2 mil templos e pagodes budistas espalhados por uma planície de cerca de 100\u00a0km², uma das paisagens arqueológicas mais extraordinárias da Ásia. Mianmar tem uma história política moderna muito complexa e enfrenta grandes desafios internos.",
    // NP
    "Nepal is a small Himalayan country between India and China, home to eight of the world's ten highest mountain peaks, including Mount Everest at 8,849 meters. It is the birthplace of Siddhartha Gautama, the historical Buddha, born in Lumbini, traditionally around 563 BCE. Despite being one of Asia's poorest nations, Nepal attracts hundreds of thousands of trekkers and mountaineers every year drawn by its extraordinary Himalayan landscapes and spiritual heritage.":
      "O Nepal é um pequeno país do Himalaia, entre a Índia e a China, onde ficam oito das dez montanhas mais altas do mundo, entre elas o monte Everest, com 8.849 metros. É a terra natal de Sidarta Gautama, o Buda histórico, nascido em Lumbini, segundo a tradição por volta de 563 a.C. Apesar de ser um dos países mais pobres da Ásia, o Nepal atrai centenas de milhares de trilheiros e alpinistas todos os anos, encantados pelas paisagens extraordinárias do Himalaia e pela herança espiritual do país.",
    // KP
    "North Korea (the Democratic People's Republic of Korea) occupies the northern half of the Korean Peninsula and operates as one of the world's most isolated and secretive states, governed by a single family dynasty — the Kim family — since its founding. The country declared itself a nuclear weapons state in 2005 and maintains one of the world's largest standing armies. Despite its isolation, North Korea has ancient Buddhist temples, the Paektu Mountain crater lake, and a highly developed domestic cultural tradition.":
      "A Coreia do Norte (República Popular Democrática da Coreia) ocupa a metade norte da península da Coreia e é um dos estados mais isolados e fechados do mundo, governado por uma única dinastia familiar, a família Kim, desde a fundação. O país se declarou uma potência nuclear em 2005 e mantém um dos maiores exércitos permanentes do mundo. Apesar do isolamento, a Coreia do Norte tem templos budistas antigos, o lago na cratera do monte Paektu e uma tradição cultural interna muito desenvolvida.",
    // PK
    "Pakistan is a South Asian country created from British India in 1947 as a homeland for South Asian Muslims during Partition. It is the world's second-most populous Muslim-majority country and has a complex ethnic tapestry including Punjabis, Pashtuns, Sindhis, and Baloch peoples. Pakistan is home to K2 (the world's second-highest mountain), the ancient Indus Valley city of Mohenjo-daro, and some of the most spectacular mountain scenery on Earth in the Karakoram and Hindu Kush ranges.":
      "O Paquistão é um país do Sul da Ásia criado a partir da Índia britânica em 1947, na Partição, como pátria para os muçulmanos do Sul da Ásia. É o segundo país de maioria muçulmana mais populoso do mundo e tem uma composição étnica complexa, com punjabis, pachtuns, sindis e balúchis. No Paquistão ficam o K2 (a segunda montanha mais alta do mundo), Mohenjo-daro, cidade antiga do vale do Indo, e algumas das paisagens de montanha mais espetaculares da Terra, nas cordilheiras do Caracórum e do Hindu Kush.",
    // PH
    "The Philippines is a Southeast Asian archipelago of more than 7,600 islands, named after King Philip II of Spain, reflecting more than 300 years of Spanish colonial rule that ended in 1898. It is one of the world's largest English-speaking countries and has a culture uniquely blending indigenous, Malay, Spanish, and American influences. The Philippines has extraordinary marine biodiversity, with Palawan and the Tubbataha Reef sitting within the Coral Triangle, the global center of marine biodiversity.":
      "As Filipinas são um arquipélago do Sudeste Asiático com mais de 7.600 ilhas; o nome homenageia o rei Filipe II da Espanha e reflete mais de 300 anos de domínio colonial espanhol, que terminou em 1898. O país é um dos maiores de língua inglesa do mundo e tem uma cultura que mistura de forma única influências indígenas, malaias, espanholas e americanas. As Filipinas têm uma biodiversidade marinha extraordinária: Palawan e o recife de Tubbataha ficam no Triângulo de Coral, o centro mundial da biodiversidade marinha.",
    // SG
    "Singapore is a city-state and island nation at the southern tip of the Malay Peninsula, one of the world's most prosperous countries and a major global hub for finance, trade, aviation, and logistics. Despite having no natural resources, Singapore has built a remarkable economy through strategic port management, manufacturing, and financial services. It is the world's most densely populated country after Monaco, with more than 6 million people in about 740 square kilometers.":
      "Singapura é uma cidade-estado e um país insular no extremo sul da península Malaia, um dos países mais prósperos do mundo e um grande centro global de finanças, comércio, aviação e logística. Mesmo sem recursos naturais, Singapura construiu uma economia notável com a gestão estratégica do porto, a indústria e os serviços financeiros. É o país mais densamente povoado do mundo depois de Mônaco, com mais de 6 milhões de habitantes em cerca de 740\u00a0km².",
    // LK
    "Sri Lanka is a teardrop-shaped island nation in the Indian Ocean off the southern tip of India, known as the 'Pearl of the Indian Ocean.' It has one of the oldest documented histories in Asia, with a chronicle of rulers, the Mahavamsa, that traditionally begins in the 6th century BCE. Sri Lanka is one of the world's leading tea exporters, famous for Ceylon tea, and has a rich Buddhist heritage with ancient cities such as Anuradhapura and Polonnaruwa, both UNESCO World Heritage Sites.":
      "O Sri Lanka é um país insular em forma de lágrima no oceano Índico, ao sul da Índia, conhecido como “Pérola do Oceano Índico”. Tem uma das histórias documentadas mais antigas da Ásia, com uma crônica de governantes, o Mahavamsa, que pela tradição começa no século VI a.C. O Sri Lanka é um dos maiores exportadores de chá do mundo, famoso pelo chá do Ceilão, e tem uma rica herança budista, com cidades antigas como Anuradhapura e Polonnaruwa, ambas Patrimônio Mundial da UNESCO.",
    // KR
    "South Korea occupies the southern portion of the Korean Peninsula and has achieved one of the most dramatic economic transformations in history, going from one of the world's poorest nations after the 1950-53 Korean War to a high-income, technologically advanced society in a single generation. It is home to globally recognized companies including Samsung, LG, Hyundai, and Kia. South Korean pop culture — K-pop, K-drama, and films such as the Oscar-winning Parasite — has achieved extraordinary global reach.":
      "A Coreia do Sul ocupa a parte sul da península da Coreia e passou por uma das transformações econômicas mais impressionantes da história: em uma única geração, deixou de ser um dos países mais pobres do mundo, depois da Guerra da Coreia (1950–53), para se tornar uma sociedade rica e tecnologicamente avançada. É a terra de empresas conhecidas no mundo todo, como Samsung, LG, Hyundai e Kia. A cultura pop sul-coreana (o K-pop, os K-dramas e filmes como o oscarizado “Parasita”) alcançou um sucesso mundial extraordinário.",
    // TJ
    "Tajikistan is the smallest country in Central Asia by area, yet more than 90% of it is covered by mountains, including the Pamir range — often called the 'Roof of the World.' It is the poorest of the former Soviet Central Asian republics. Tajikistan is the only Persian-speaking former Soviet republic and has heritage closely tied to ancient Persian civilization; the Sogdian people, ancestors of modern Tajiks, played a major role on the Silk Road.":
      "O Tadjiquistão é o menor país da Ásia Central em área, mas mais de 90% do território é coberto por montanhas, como a cordilheira do Pamir, muitas vezes chamada de “Teto do Mundo”. É a mais pobre das antigas repúblicas soviéticas da Ásia Central. O Tadjiquistão é a única ex-república soviética de língua persa e tem uma herança muito ligada à antiga civilização persa; os sogdianos, antepassados dos tadjiques atuais, tiveram um papel importante na Rota da Seda.",
    // TH
    "Thailand is a Southeast Asian country known as the 'Land of Smiles' and is the only country in mainland Southeast Asia never to have been colonized by a European power. Bangkok, the capital, is one of the world's most visited cities, known for its ornate temples, vibrant street food culture, and famous floating markets. Thailand is a constitutional monarchy where the king holds deep cultural reverence, and has a strong Theravada Buddhist tradition.":
      "A Tailândia é um país do Sudeste Asiático conhecido como “Terra dos Sorrisos” e o único do Sudeste Asiático continental que nunca foi colonizado por uma potência europeia. Bangcoc, a capital, é uma das cidades mais visitadas do mundo, conhecida pelos templos ornamentados, pela vibrante cultura de comida de rua e pelos famosos mercados flutuantes. A Tailândia é uma monarquia constitucional em que o rei é profundamente reverenciado e tem uma forte tradição budista teravada.",
    // TW
    "Taiwan, officially the Republic of China, is an island state off the southeast coast of mainland China. The ROC government relocated to Taiwan in 1949 after losing the Chinese Civil War, and the island has since grown into a prosperous, high-tech democracy. Its political status is disputed — the People's Republic of China claims it as a province — but it functions as a self-governing state with its own military, currency and elections. Taiwan is the world's leading producer of advanced semiconductors and is known for its night markets, dramatic mountain scenery and vibrant civil society.":
      "Taiwan, oficialmente República da China, é um estado insular perto da costa sudeste da China continental. O governo da República da China se mudou para Taiwan em 1949, depois de perder a Guerra Civil Chinesa, e desde então a ilha se tornou uma democracia próspera e de alta tecnologia. Seu status político é disputado (a República Popular da China a reivindica como uma província), mas Taiwan funciona como um estado autônomo, com Forças Armadas, moeda e eleições próprias. Taiwan é o maior produtor mundial de semicondutores avançados e é conhecido pelos mercados noturnos, pelas paisagens de montanha impressionantes e por uma sociedade civil vibrante.",
    // TL
    "Timor-Leste (East Timor) is one of the world's newest countries, gaining independence in 2002 after 24 years of Indonesian occupation following Portugal's withdrawal from its former colony. Located on the eastern half of the island of Timor in Southeast Asia, it is one of only two predominantly Roman Catholic nations in Asia. Timor-Leste has significant offshore oil and gas reserves and is home to remarkable coral reef systems in the Coral Triangle.":
      "Timor-Leste (Timor Oriental) é um dos países mais novos do mundo: conquistou a independência em 2002, depois de 24 anos de ocupação indonésia, que começou quando Portugal se retirou de sua antiga colônia. Fica na metade leste da ilha de Timor, no Sudeste Asiático, e é um dos dois únicos países de maioria católica da Ásia. Timor-Leste tem grandes reservas de petróleo e gás no mar e sistemas de recifes de coral notáveis no Triângulo de Coral.",
    // TM
    "Turkmenistan is a Central Asian country bordered by Kazakhstan, Uzbekistan, Afghanistan, Iran, and the Caspian Sea, and is one of the world's most isolated and authoritarian states. It holds the world's fourth-largest natural gas reserves and uses this wealth to provide heavily subsidized utilities and fuel to citizens. The country is home to the Darvaza gas crater — a natural gas field reportedly set alight in 1971 that still burns today, nicknamed the 'Door to Hell.'":
      "O Turcomenistão é um país da Ásia Central que faz fronteira com o Cazaquistão, o Uzbequistão, o Afeganistão e o Irã e é banhado pelo mar Cáspio; é um dos estados mais isolados e autoritários do mundo. Tem a quarta maior reserva de gás natural do mundo e usa essa riqueza para oferecer à população serviços públicos e combustível muito subsidiados. No país fica a cratera de gás de Darvaza, um campo de gás natural que, segundo relatos, foi incendiado em 1971 e arde até hoje, apelidado de “Porta do Inferno”.",
    // UZ
    "Uzbekistan is a double-landlocked Central Asian country that was the heartland of the ancient Silk Road, the trade network connecting China to the Mediterranean world. Cities like Samarkand and Bukhara were among the medieval world's greatest centers of Islamic scholarship, architecture, and commerce, with breathtaking tilework that rivals anything on Earth. Uzbekistan is also the birthplace of medieval mathematician al-Khwarizmi, from whose name the word 'algorithm' is ultimately derived.":
      "O Uzbequistão é um país da Ásia Central duplamente sem saída para o mar que foi o coração da antiga Rota da Seda, a rede de comércio que ligava a China ao mundo mediterrâneo. Cidades como Samarcanda e Bucara estavam entre os maiores centros de saber islâmico, arquitetura e comércio do mundo medieval, com azulejos de tirar o fôlego que não perdem para nada na Terra. O Uzbequistão também é a terra natal do matemático medieval al-Khwarizmi, de cujo nome vem, em última análise, a palavra “algoritmo”.",
    // VN
    "Vietnam is a Southeast Asian country stretching 1,650 kilometers along the eastern Indochinese Peninsula with an extraordinarily long and varied coastline. Despite centuries of Chinese rule, French colonization, and a devastating war with American involvement that ended in 1975, Vietnam has maintained a strong and distinct cultural identity. Since the Doi Moi economic reforms of 1986, Vietnam has become one of Asia's fastest-growing economies, transforming from an agricultural society to a major manufacturing and export hub.":
      "O Vietnã é um país do Sudeste Asiático que se estende por 1.650\u00a0km ao longo do leste da península da Indochina, com um litoral extraordinariamente longo e variado. Apesar de séculos de domínio chinês, da colonização francesa e de uma guerra devastadora com participação americana, que terminou em 1975, o Vietnã manteve uma identidade cultural forte e própria. Desde as reformas econômicas Doi Moi, de 1986, o Vietnã se tornou uma das economias que mais crescem na Ásia e deixou de ser uma sociedade agrícola para virar um grande centro industrial e exportador.",
    // BH
    "Bahrain is a small island nation in the Persian Gulf and in 1932 made the first oil discovery in the Gulf outside Iran. It was the site of the ancient Dilmun civilization, one of the ancient world's great trading centers, and has been a regional hub for commerce and pearl diving for thousands of years. Bahrain is often considered one of the most socially liberal Gulf monarchies and has a cosmopolitan, diverse population.":
      "O Barein é um pequeno país insular no golfo Pérsico e, em 1932, fez a primeira descoberta de petróleo no Golfo fora do Irã. Ali ficava a antiga civilização de Dilmun, um dos grandes centros comerciais do mundo antigo, e há milhares de anos a região é um polo de comércio e de pesca de pérolas. O Barein é muitas vezes considerado uma das monarquias do Golfo mais liberais nos costumes e tem uma população cosmopolita e diversa.",
    // IR
    "Iran, historically known as Persia, is home to one of the world's oldest continuous civilizations with a history spanning more than 5,000 years, including some of antiquity's greatest empires such as the Achaemenid Empire under Cyrus the Great. It is the world's largest Shia Muslim-majority country and has about 30 UNESCO World Heritage Sites including Persepolis, the ceremonial capital of the ancient Persian Empire. Iran holds the world's second-largest natural gas reserves and some of its largest oil reserves.":
      "O Irã, historicamente conhecido como Pérsia, abriga uma das civilizações contínuas mais antigas do mundo, com mais de 5 mil anos de história, incluindo alguns dos maiores impérios da Antiguidade, como o Império Aquemênida de Ciro, o Grande. É o maior país de maioria muçulmana xiita do mundo e tem cerca de 30 sítios do Patrimônio Mundial da UNESCO, entre eles Persépolis, a capital cerimonial do antigo Império Persa. O Irã tem a segunda maior reserva de gás natural do mundo e algumas das maiores reservas de petróleo.",
    // IQ
    "Iraq is located in the Fertile Crescent of western Asia, in the region of ancient Mesopotamia — the 'land between the rivers' of the Tigris and Euphrates — widely regarded as a cradle of civilization, where some of the earliest known writing, law codes and cities emerged. The ancient city of Babylon was one of the ancient world's most magnificent metropolises. Iraq holds the world's fifth-largest proven oil reserves and has extraordinary archaeological heritage including the ancient Sumerian city of Ur.":
      "O Iraque fica no Crescente Fértil, na Ásia Ocidental, na região da antiga Mesopotâmia, a “terra entre os rios” Tigre e Eufrates, considerada um berço da civilização, onde surgiram algumas das primeiras formas de escrita, os primeiros códigos de leis e as primeiras cidades que se conhecem. A antiga Babilônia foi uma das metrópoles mais magníficas do mundo antigo. O Iraque tem a quinta maior reserva comprovada de petróleo do mundo e um patrimônio arqueológico extraordinário, como a antiga cidade suméria de Ur.",
    // IL
    "Israel is a small Middle Eastern country on the eastern shore of the Mediterranean Sea, established in 1948 as the world's only Jewish-majority state and the historical homeland of the Jewish people. Jerusalem, its proclaimed capital, is one of the world's oldest continuously inhabited cities and is sacred to Judaism, Christianity, and Islam. Israel has developed one of the world's most innovative technology sectors, often called 'Silicon Wadi,' with more startup companies per capita than almost any other nation.":
      "Israel é um pequeno país do Oriente Médio, na costa leste do mar Mediterrâneo, criado em 1948 como o único estado de maioria judaica do mundo e terra histórica do povo judeu. Jerusalém, a capital proclamada pelo país, é uma das cidades habitadas continuamente há mais tempo no mundo e é sagrada para o judaísmo, o cristianismo e o islamismo. Israel desenvolveu um dos setores de tecnologia mais inovadores do mundo, muitas vezes chamado de “Silicon Wadi”, com mais startups por habitante do que quase qualquer outro país.",
    // JO
    "Jordan is a small Arab kingdom in the heart of the Middle East, home to Petra — the ancient Nabataean city carved into rose-red sandstone cliffs — one of the world's most spectacular archaeological sites and one of the New Seven Wonders of the World. The Dead Sea on Jordan's western border is the lowest land on Earth, about 440 meters below sea level and still falling, and its hypersaline waters allow bathers to float effortlessly. Jordan has been a relatively stable center in a volatile region and hosts millions of refugees.":
      "A Jordânia é um pequeno reino árabe no coração do Oriente Médio, onde fica Petra, a antiga cidade nabateia esculpida em penhascos de arenito rosado, um dos sítios arqueológicos mais espetaculares do mundo e uma das Sete Novas Maravilhas do Mundo. O mar Morto, na fronteira oeste da Jordânia, é o ponto mais baixo da superfície terrestre, a cerca de 440 metros abaixo do nível do mar, e continua baixando; suas águas hipersalinas permitem que os banhistas flutuem sem esforço. A Jordânia tem sido um polo relativamente estável numa região instável e abriga milhões de refugiados.",
    // KW
    "Kuwait is a small emirate in the northwestern Persian Gulf with some of the world's largest proven oil reserves. It was occupied by Iraq in 1990 and liberated by a US-led coalition in the 1991 Gulf War, an event that shaped modern Middle Eastern geopolitics. Kuwait has used its oil wealth to develop generous social services for its citizens, including free healthcare, education, and no personal income tax.":
      "O Kuwait é um pequeno emirado no noroeste do golfo Pérsico com algumas das maiores reservas comprovadas de petróleo do mundo. Foi ocupado pelo Iraque em 1990 e libertado por uma coalizão liderada pelos Estados Unidos na Guerra do Golfo de 1991, um acontecimento que moldou a geopolítica moderna do Oriente Médio. O Kuwait usou a riqueza do petróleo para criar serviços sociais generosos para seus cidadãos, como saúde e educação gratuitas, e não cobra imposto de renda de pessoas físicas.",
    // LB
    "Lebanon is a small country on the eastern Mediterranean coast with an extraordinarily diverse cultural heritage shaped by Phoenician, Greek, Roman, Arab, Crusader, Ottoman, and French influences. Once called the 'Switzerland of the Middle East' for its banking sector and cosmopolitan lifestyle, Beirut was a major regional cultural and commercial center. Lebanon is home to the ancient cedars of Lebanon, celebrated in the Bible and depicted prominently on the national flag and coat of arms.":
      "O Líbano é um pequeno país no litoral leste do Mediterrâneo, com uma herança cultural extraordinariamente diversa, moldada por fenícios, gregos, romanos, árabes, cruzados, otomanos e franceses. Na época em que o país era chamado de “Suíça do Oriente Médio”, pelo setor bancário e pelo estilo de vida cosmopolita, Beirute foi um grande centro cultural e comercial da região. No Líbano ficam os antigos cedros-do-líbano, celebrados na Bíblia e estampados em destaque na bandeira e no brasão do país.",
    // OM
    "Oman is located on the southeastern corner of the Arabian Peninsula with coastlines on the Arabian Sea and Gulf of Oman, and is one of the oldest independent states in the Arab world with a seafaring and trading tradition stretching back 5,000 years. The Sultan of Oman has historically pursued a carefully balanced foreign policy, maintaining good relations across regional political divides. Oman is known for its beautiful wadis, ancient forts, and frankincense production from the southern Dhofar region.":
      "Omã fica no extremo sudeste da península Arábica, com litoral no mar da Arábia e no golfo de Omã, e é um dos estados independentes mais antigos do mundo árabe, com uma tradição de navegação e comércio de 5 mil anos. O sultão de Omã segue historicamente uma política externa cuidadosamente equilibrada, mantendo boas relações com todos os lados das divisões políticas da região. Omã é conhecido pelos belos uádis, pelos fortes antigos e pela produção de olíbano (incenso) na região de Dhofar, no sul.",
    // PS
    "Palestine refers to the Palestinian territories of the West Bank and the Gaza Strip, home to a population of around 5 million Palestinians. The region has deep historical and religious significance to Judaism, Christianity, and Islam — Jerusalem contains some of the most sacred sites for all three faiths. The Palestinian Authority, established following the 1993 Oslo Accords, exercises limited self-governance in parts of the West Bank.":
      "A Palestina corresponde aos territórios palestinos da Cisjordânia e da Faixa de Gaza, onde vivem cerca de 5 milhões de palestinos. A região tem um profundo significado histórico e religioso para o judaísmo, o cristianismo e o islamismo: em Jerusalém ficam alguns dos lugares mais sagrados das três religiões. A Autoridade Nacional Palestina, criada depois dos Acordos de Oslo de 1993, exerce um autogoverno limitado em partes da Cisjordânia.",
    // QA
    "Qatar is a small peninsula in the Persian Gulf with one of the world's highest per-capita incomes, driven by its enormous natural gas reserves — the world's third-largest. It is home to Al Jazeera, one of the world's most widely watched international news networks, launched in 1996. Qatar hosted the 2022 FIFA World Cup, becoming the first Arab and Muslim-majority country to host the tournament, a milestone of major cultural significance.":
      "O Catar é uma pequena península no golfo Pérsico com uma das maiores rendas per capita do mundo, graças às enormes reservas de gás natural, as terceiras maiores do mundo. É a sede da Al Jazeera, uma das redes internacionais de notícias mais assistidas do mundo, criada em 1996. O Catar sediou a Copa do Mundo de 2022 e se tornou o primeiro país árabe e de maioria muçulmana a receber o torneio, um marco de grande importância cultural.",
    // SA
    "Saudi Arabia is the largest country in the Middle East and the birthplace of Islam, home to its two holiest cities — Mecca and Medina — which together receive millions of Muslim pilgrims every year for the Hajj and Umrah. The country holds the world's second-largest proven oil reserves and is the world's largest oil exporter, making it a central player in global energy markets. Saudi Arabia is governed as an absolute monarchy by the Al Saud royal family and is undergoing significant social and economic reform.":
      "A Arábia Saudita é o maior país do Oriente Médio e o berço do islamismo; ali ficam as duas cidades mais sagradas da religião, Meca e Medina, que recebem juntas milhões de peregrinos muçulmanos todos os anos para o Hajj e a Umrah. O país tem a segunda maior reserva comprovada de petróleo do mundo e é o maior exportador de petróleo do planeta, o que faz dele um ator central nos mercados mundiais de energia. A Arábia Saudita é uma monarquia absoluta governada pela família real Al Saud e passa por grandes reformas sociais e econômicas.",
    // SY
    "Syria is one of the oldest inhabited regions in the world, home to some of humanity's earliest permanent settlements, and Damascus is often cited as the world's oldest continuously inhabited city. The country has extraordinary historical heritage, including the ancient cities of Aleppo, Palmyra, and Bosra, all UNESCO World Heritage Sites. Syria experienced a devastating civil war from 2011 until the fall of Bashar al-Assad in December 2024, which caused immense destruction to its people and to irreplaceable archaeological sites.":
      "A Síria é uma das regiões habitadas mais antigas do mundo, onde surgiram alguns dos primeiros assentamentos permanentes da humanidade, e Damasco é muitas vezes apontada como a cidade habitada continuamente há mais tempo no mundo. O país tem um patrimônio histórico extraordinário, como as antigas cidades de Alepo, Palmira e Bosra, todas Patrimônio Mundial da UNESCO. A Síria viveu uma guerra civil devastadora de 2011 até a queda de Bashar al-Assad, em dezembro de 2024, que causou uma destruição imensa ao povo e a sítios arqueológicos insubstituíveis.",
    // TR
    "Turkey is a transcontinental country bridging Europe and Asia, with most of its territory on the Anatolian Peninsula. Istanbul, its largest city, was historically known as Constantinople and served as the imperial capital of both the Byzantine and Ottoman Empires for over a millennium. Turkey is home to extraordinary natural and archaeological wonders including Cappadocia's surreal rock formations, the ancient Greek city of Ephesus, and the Hagia Sophia.":
      "A Turquia é um país transcontinental que liga a Europa e a Ásia, com a maior parte do território na península da Anatólia. Istambul, sua maior cidade, foi chamada historicamente de Constantinopla e foi a capital imperial dos impérios Bizantino e Otomano por mais de mil anos. A Turquia tem maravilhas naturais e arqueológicas extraordinárias, como as formações rochosas surreais da Capadócia, a antiga cidade grega de Éfeso e a Santa Sofia.",
    // AE
    "The United Arab Emirates is a federation of seven emirates on the southeastern Arabian Peninsula that has transformed from a collection of small fishing and pearl-diving communities into one of the world's wealthiest nations in barely five decades, driven by oil revenues and economic diversification. Dubai is home to the Burj Khalifa, the world's tallest building, and has become a global hub for aviation, finance, tourism, and international business. Abu Dhabi, the capital emirate, holds the majority of the federation's oil wealth.":
      "Os Emirados Árabes Unidos são uma federação de sete emirados no sudeste da península Arábica que, em apenas cinco décadas, deixou de ser um conjunto de pequenas comunidades de pescadores e mergulhadores de pérolas para se tornar um dos países mais ricos do mundo, graças às receitas do petróleo e à diversificação da economia. Em Dubai fica o Burj Khalifa, o prédio mais alto do mundo, e a cidade se tornou um centro mundial de aviação, finanças, turismo e negócios internacionais. Abu Dhabi, o emirado da capital, concentra a maior parte da riqueza petrolífera da federação.",
    // YE
    "Yemen is located at the southern tip of the Arabian Peninsula where the Red Sea meets the Gulf of Aden, and is home to some of the Arabian Peninsula's oldest human settlements. The ancient city of Sana'a, the capital, features distinctive tower houses decorated with geometric plasterwork and is a UNESCO World Heritage Site. Yemen is one of the Arab world's poorest nations and the island of Socotra — part of Yemen — is sometimes called the 'Galápagos of the Indian Ocean' for its extraordinary endemic biodiversity.":
      "O Iêmen fica no extremo sul da península Arábica, onde o mar Vermelho encontra o golfo de Áden, e abriga alguns dos assentamentos humanos mais antigos da península. A antiga cidade de Sanaa, a capital, tem casas-torre características, decoradas com relevos geométricos de gesso, e é Patrimônio Mundial da UNESCO. O Iêmen é um dos países mais pobres do mundo árabe, e a ilha de Socotorá, que faz parte do país, às vezes é chamada de “Galápagos do oceano Índico” pela extraordinária biodiversidade endêmica.",
    // AG
    "Antigua and Barbuda is a twin-island Caribbean nation said to have 365 beaches — one for each day of the year — and for hosting Antigua Sailing Week, one of the world's most celebrated regattas. The island of Antigua was a major British Royal Navy base in the 18th century, with English Harbour preserving the historic dockyard where Admiral Horatio Nelson was stationed. The country gained independence from Britain in 1981.":
      "Antígua e Barbuda é um país caribenho de duas ilhas que, dizem, tem 365 praias, uma para cada dia do ano, e que sedia a Antigua Sailing Week, uma das regatas mais celebradas do mundo. A ilha de Antígua foi uma importante base da Marinha Real britânica no século XVIII, e English Harbour preserva o estaleiro histórico onde o almirante Horatio Nelson serviu. O país conquistou a independência do Reino Unido em 1981.",
    // AR
    "Argentina is the second-largest country in South America, stretching from the subtropical north down to sub-Antarctic Patagonia and Tierra del Fuego. Buenos Aires, the capital, is a cosmopolitan city strongly influenced by European immigration and known for its tango music and dance, vibrant cultural scene, and world-class restaurants. Argentina has won the FIFA World Cup three times and produced celebrated writers including Jorge Luis Borges.":
      "A Argentina é o segundo maior país da América do Sul e se estende do norte subtropical até a Patagônia subantártica e a Terra do Fogo. Buenos Aires, a capital, é uma cidade cosmopolita, muito influenciada pela imigração europeia e conhecida pelo tango, pela vibrante cena cultural e por restaurantes de nível internacional. A Argentina ganhou a Copa do Mundo três vezes e deu ao mundo escritores celebrados como Jorge Luis Borges.",
    // BS
    "The Bahamas is an archipelago of about 700 islands and 2,400 cays in the Atlantic Ocean north of Cuba, and is the site of Christopher Columbus's first landfall in the Americas on October 12, 1492. Today the Bahamas is one of the Caribbean's most prosperous nations, with tourism and offshore financial services as its main economic pillars. Its turquoise waters, coral reefs, and marine life make it a world-class scuba diving and sailing destination.":
      "As Bahamas são um arquipélago de cerca de 700 ilhas e 2.400 ilhotas no oceano Atlântico, ao norte de Cuba, onde Cristóvão Colombo desembarcou pela primeira vez nas Américas, em 12 de outubro de 1492. Hoje, as Bahamas são um dos países mais prósperos do Caribe, com o turismo e os serviços financeiros offshore como principais pilares da economia. As águas cor de turquesa, os recifes de coral e a vida marinha fazem do país um destino de primeira linha para mergulho e vela.",
    // BB
    "Barbados is the easternmost island in the Caribbean and is widely credited as the birthplace of rum — production from molasses began on Barbadian sugar plantations in the 17th century. The island was continuously under British rule from 1625 until independence in 1966, making it one of the most stable British colonial territories. In 2021, Barbados transitioned from a constitutional monarchy to a republic, with Rihanna — its most famous daughter — named a National Hero.":
      "Barbados é a ilha mais oriental do Caribe e costuma ser apontada como o berço do rum: a produção a partir do melaço começou nas plantações de cana-de-açúcar da ilha no século XVII. A ilha ficou sob domínio britânico sem interrupção de 1625 até a independência, em 1966, o que faz dela um dos territórios coloniais britânicos mais estáveis. Em 2021, Barbados deixou de ser uma monarquia constitucional e se tornou uma república, e Rihanna, sua filha mais famosa, foi declarada Heroína Nacional.",
    // BZ
    "Belize is the only Central American country with English as its official language and has extraordinary natural and cultural heritage. The Mesoamerican Barrier Reef, the second-longest coral reef in the world, runs along its entire Caribbean coastline. Belize also contains a remarkable concentration of ancient Maya sites scattered throughout its jungles, including the great city of Caracol, and gained independence from Britain (as British Honduras) in 1981.":
      "Belize é o único país da América Central que tem o inglês como língua oficial e tem um patrimônio natural e cultural extraordinário. A Barreira de Corais Mesoamericana, o segundo recife de coral mais extenso do mundo, acompanha todo o seu litoral caribenho. Belize também tem uma concentração notável de sítios maias antigos espalhados pela selva, como a grande cidade de Caracol, e conquistou a independência do Reino Unido em 1981 (antes, era Honduras Britânicas).",
    // BO
    "Bolivia is a landlocked South American country with one of the world's highest and most isolated seats of government — La Paz, the administrative capital, sits at over 3,600 meters above sea level. The country has the world's largest salt flat, Salar de Uyuni (10,582 sq km), which becomes the world's largest natural mirror when flooded with a thin film of water. Bolivia also holds the world's largest known lithium resources, a metal critical for electric vehicle batteries.":
      "A Bolívia é um país sem saída para o mar na América do Sul com uma das sedes de governo mais altas e isoladas do mundo: La Paz, a capital administrativa, fica a mais de 3.600 metros acima do nível do mar. O país tem o maior deserto de sal do mundo, o Salar de Uyuni (10.582\u00a0km²), que vira o maior espelho natural do planeta quando fica coberto por uma fina camada de água. A Bolívia também tem os maiores recursos de lítio conhecidos do mundo, um metal essencial para as baterias de carros elétricos.",
    // BR
    "Brazil is the largest country in South America and the fifth-largest in the world, home to the Amazon Rainforest — the world's largest tropical rainforest — which contains roughly 10% of all species on Earth. Brazil has one of the world's most diverse populations, shaped by Indigenous, African, Portuguese, and subsequent immigrant heritage from around the world. It is renowned for its Carnival festival, passionate football culture, and the music genres of samba and bossa nova.":
      "O Brasil é o maior país da América do Sul e o quinto maior do mundo, e abriga a Floresta Amazônica, a maior floresta tropical do planeta, onde vivem cerca de 10% de todas as espécies da Terra. Tem uma das populações mais diversas do mundo, formada pela herança indígena, africana e portuguesa e por imigrantes que vieram depois de todas as partes do mundo. O Brasil é famoso pelo Carnaval, pela paixão pelo futebol e por gêneros musicais como o samba e a bossa nova.",
    // CA
    "Canada is the second-largest country in the world by total area, spanning six time zones from the Atlantic to the Pacific to the Arctic Ocean. It is a bilingual nation with English and French as official languages, reflecting its complex colonial history and the distinct heritage of its Francophone population, particularly in Quebec. Canada is known for its vast and diverse natural landscapes, multicultural cities, and a universal healthcare system.":
      "O Canadá é o segundo maior país do mundo em área total e se estende por seis fusos horários, do Atlântico ao Pacífico e ao oceano Ártico. É um país bilíngue, com o inglês e o francês como línguas oficiais, reflexo de sua complexa história colonial e da herança própria de sua população de língua francesa, sobretudo na província de Quebec. O Canadá é conhecido pelas paisagens naturais vastas e variadas, pelas cidades multiculturais e por um sistema de saúde universal.",
    // CL
    "Chile is a long, narrow country stretching approximately 4,300 kilometers along South America's western coast, from the world's driest non-polar desert in the north to Patagonian glaciers and Cape Horn in the south. The Atacama Desert in northern Chile is so dry that in some areas no rainfall has ever been recorded. Easter Island (Rapa Nui), famous for its mysterious moai statues carved by the Rapa Nui people, is a Chilean Pacific territory.":
      "O Chile é um país longo e estreito que se estende por cerca de 4.300\u00a0km ao longo da costa oeste da América do Sul, do deserto não polar mais seco do mundo, no norte, até as geleiras da Patagônia e o cabo Horn, no sul. O deserto do Atacama, no norte do Chile, é tão seco que em algumas áreas nunca se registrou chuva. A Ilha de Páscoa (Rapa Nui), famosa pelos misteriosos moais esculpidos pelo povo rapanui, é um território chileno no Pacífico.",
    // CO
    "Colombia is the only South American country with coastlines on both the Caribbean Sea and the Pacific Ocean, situated in the continent's northwestern corner. It is the world's top producer of emeralds and also produces significant coal, oil, and the world-famous Colombian coffee. Colombia has more bird species (over 1,900) than any other country on Earth, making it a premier destination for birdwatchers.":
      "A Colômbia fica no noroeste da América do Sul e é o único país do continente com litoral tanto no mar do Caribe quanto no oceano Pacífico. É o maior produtor mundial de esmeraldas e também produz muito carvão, petróleo e o famoso café colombiano. A Colômbia tem mais espécies de aves (mais de 1.900) do que qualquer outro país da Terra, o que faz dela um destino de primeira linha para observadores de aves.",
    // CR
    "Costa Rica is a Central American country celebrated for its pioneering environmental policies and extraordinary biodiversity, protecting more than 25% of its territory in national parks, wildlife refuges, and biological reserves. It abolished its military in 1948 and has since channeled resources into education and healthcare. Costa Rica generates the vast majority of its electricity from renewable sources, primarily hydropower, wind, and geothermal energy from its chain of active volcanoes.":
      "A Costa Rica é um país da América Central celebrado pelas políticas ambientais pioneiras e pela biodiversidade extraordinária: protege mais de 25% do território em parques nacionais, refúgios de vida silvestre e reservas biológicas. Aboliu o exército em 1948 e, desde então, investe esses recursos em educação e saúde. A Costa Rica gera a grande maioria de sua eletricidade com fontes renováveis, principalmente a hidrelétrica, a eólica e a geotérmica, que vem de sua cadeia de vulcões ativos.",
    // CU
    "Cuba is the largest island in the Caribbean Sea, known internationally for its preserved classic American cars from the 1950s, hand-rolled cigars, rum, and vibrant music and dance traditions including salsa, son cubano, and mambo. The country has been governed by a communist government since the Cuban Revolution of 1959. Despite economic challenges, Cuba has an unusually high number of doctors per capita and has developed a significant pharmaceutical and medical biotechnology sector.":
      "Cuba é a maior ilha do mar do Caribe, conhecida internacionalmente pelos carros americanos clássicos dos anos 1950 ainda conservados, pelos charutos enrolados à mão, pelo rum e pelas vibrantes tradições de música e dança, como a salsa, o son cubano e o mambo. O país tem um governo comunista desde a Revolução Cubana de 1959. Apesar das dificuldades econômicas, Cuba tem um número de médicos por habitante fora do comum e desenvolveu um importante setor farmacêutico e de biotecnologia médica.",
    // DM
    "Dominica is known as the 'Nature Isle of the Caribbean' for its lush, volcanic landscape, hot springs, and some of the last well-preserved primary rainforest in the Eastern Caribbean. Not to be confused with the Dominican Republic, Dominica is home to the Kalinago people — descendants of the island's pre-Columbian inhabitants — who maintain their own territory on the island's eastern coast. The island has a growing eco-tourism industry.":
      "A Dominica é conhecida como “a ilha natureza do Caribe” pela paisagem vulcânica exuberante, pelas fontes termais e por uma das últimas florestas tropicais primárias bem preservadas do Caribe Oriental. Não confunda com a República Dominicana: a Dominica abriga o povo kalinago, descendente dos habitantes pré-colombianos da ilha, que mantém seu próprio território na costa leste. A ilha tem uma indústria de ecoturismo em crescimento.",
    // DO
    "The Dominican Republic shares the island of Hispaniola with Haiti and its capital, Santo Domingo, founded by Bartholomew Columbus in 1496, is the oldest continuously inhabited European settlement in the Americas. It is the most visited country in the Caribbean, with large resort areas along its northern and eastern coasts. Santo Domingo is home to the Cathedral of Santa María la Menor (1512), the oldest cathedral in the Americas.":
      "A República Dominicana divide a ilha de Hispaniola com o Haiti, e sua capital, Santo Domingo, fundada por Bartolomeu Colombo em 1496, é o assentamento europeu habitado continuamente há mais tempo nas Américas. É o país mais visitado do Caribe, com grandes áreas de resorts nos litorais norte e leste. Em Santo Domingo fica a Catedral de Santa María la Menor (1512), a catedral mais antiga das Américas.",
    // EC
    "Ecuador is a small country on South America's northwestern coast named after the equator that runs through its territory. It is considered one of the world's most biodiverse countries by land area, and the Galápagos Islands — an Ecuadorian archipelago 1,000 kilometers offshore — are where Charles Darwin developed key insights that led to his theory of natural selection. Ecuador was the first country to enshrine the legal rights of nature in its national constitution, in 2008.":
      "O Equador é um país pequeno na costa noroeste da América do Sul, batizado em homenagem à linha do Equador, que passa por seu território. É considerado um dos países com maior biodiversidade do mundo em relação à área, e nas ilhas Galápagos, um arquipélago equatoriano a mil quilômetros da costa, Charles Darwin teve ideias fundamentais que o levaram à teoria da seleção natural. Em 2008, o Equador foi o primeiro país a garantir na Constituição os direitos da natureza.",
    // SV
    "El Salvador is the smallest and most densely populated country in Central America and the only one without a Caribbean coastline. It is known for its surf culture along the Pacific coast, the ancient Maya village of Joya de Cerén (preserved by volcanic ash and called the 'Pompeii of the Americas'), and its chain of active volcanoes. El Salvador became the first country in the world to adopt Bitcoin as legal tender in 2021, though it dropped that status in 2025.":
      "El Salvador é o menor e mais densamente povoado país da América Central e o único da região sem litoral no Caribe. É conhecido pela cultura do surfe na costa do Pacífico, pela antiga aldeia maia de Joya de Cerén (preservada pelas cinzas de um vulcão e chamada de “Pompeia das Américas”) e por sua cadeia de vulcões ativos. Em 2021, El Salvador se tornou o primeiro país do mundo a adotar o bitcoin como moeda de curso legal, mas abriu mão desse status em 2025.",
    // GD
    "Grenada, the 'Spice Isle,' is famous for its nutmeg and mace, along with cinnamon, cloves, and ginger. This small Caribbean island gained independence from Britain in 1974. St George's, the capital, with its horseshoe-shaped harbor ringed by colorful colonial buildings and overlooked by a French fort, is widely considered one of the most beautiful harbor towns in the Caribbean.":
      "Granada, a “Ilha das Especiarias”, é famosa pela noz-moscada e pelo macis, além de canela, cravo e gengibre. A pequena ilha caribenha conquistou a independência do Reino Unido em 1974. A capital, St. George’s, com seu porto em forma de ferradura cercado por prédios coloniais coloridos e vigiado por um forte francês, é considerada uma das cidades portuárias mais bonitas do Caribe.",
    // GT
    "Guatemala is the most populous country in Central America and was the heartland of the ancient Maya civilization, which built cities with sophisticated astronomical observatories and developed one of the few fully developed writing systems in the pre-Columbian Americas. The Maya Long Count calendar, whose great cycle ended in December 2012, attracted global attention that year. The colonial capital Antigua Guatemala is a UNESCO World Heritage Site.":
      "A Guatemala é o país mais populoso da América Central e foi o coração da antiga civilização maia, que construiu cidades com observatórios astronômicos sofisticados e criou um dos poucos sistemas de escrita completos das Américas pré-colombianas. O calendário maia de Contagem Longa, cujo grande ciclo terminou em dezembro de 2012, chamou a atenção do mundo todo naquele ano. A antiga capital colonial, Antigua Guatemala, é Patrimônio Mundial da UNESCO.",
    // GY
    "Guyana is the only English-speaking country in South America, sharing borders with Venezuela, Brazil, and Suriname, and was formerly British Guiana before independence in 1966. More than 80% of its territory is covered by tropical rainforest, among the most intact in South America. The discovery of major offshore oil reserves in 2015 has made Guyana one of the world's fastest-growing economies.":
      "A Guiana é o único país de língua inglesa da América do Sul, faz fronteira com a Venezuela, o Brasil e o Suriname e se chamava Guiana Inglesa antes da independência, em 1966. Mais de 80% do território é coberto por floresta tropical, uma das mais intactas da América do Sul. A descoberta de grandes reservas de petróleo no mar, em 2015, fez da Guiana uma das economias que mais crescem no mundo.",
    // HT
    "Haiti occupies the western third of Hispaniola in the Caribbean and in 1804 became the first Black republic in the world and the first nation established through a successful slave revolt — the Haitian Revolution inspired abolitionists worldwide. Haiti has a rich culture deeply connected to West African traditions, with Haitian Creole spoken nationwide and Vodou practiced alongside Roman Catholicism. Despite significant challenges, it has a vibrant artistic tradition including internationally recognized painting and sculpture.":
      "O Haiti ocupa o terço oeste da ilha de Hispaniola, no Caribe, e em 1804 se tornou a primeira república negra do mundo e o primeiro país criado a partir de uma revolta de escravizados vitoriosa; a Revolução Haitiana inspirou abolicionistas no mundo todo. O Haiti tem uma rica cultura muito ligada às tradições da África Ocidental: o crioulo haitiano é falado em todo o país, e o vodu é praticado ao lado do catolicismo. Apesar das grandes dificuldades, o país tem uma tradição artística vibrante, com pintura e escultura reconhecidas internacionalmente.",
    // HN
    "Honduras is a Central American country with coastlines on the Caribbean Sea and the Pacific, home to Copán — one of the most important archaeological sites of the ancient Maya, known for its elaborately carved stelae and hieroglyphic stairway. The Bay Islands off the Caribbean coast are renowned for scuba diving due to their position on the Mesoamerican Barrier Reef. Honduras is one of Central America's most biodiverse countries.":
      "Honduras é um país da América Central com litoral no mar do Caribe e no Pacífico, onde fica Copán, um dos sítios arqueológicos mais importantes da antiga civilização maia, conhecido pelas estelas esculpidas com riqueza de detalhes e pela Escadaria Hieroglífica. As Ilhas da Baía, na costa caribenha, são famosas pelo mergulho, por ficarem na Barreira de Corais Mesoamericana. Honduras é um dos países com maior biodiversidade da América Central.",
    // JM
    "Jamaica is a small Caribbean island that has had a cultural influence on the world far exceeding its size. It is the birthplace of reggae music, popularized globally by Bob Marley, and of Rastafarianism. Jamaica has produced some of history's greatest sprinters, including Usain Bolt who set world records at the 2009 World Championships, and gained independence from Britain in 1962. The island is known for its Blue Mountains, vibrant markets, and jerk cuisine.":
      "A Jamaica é uma pequena ilha do Caribe cuja influência cultural no mundo é muito maior que o seu tamanho. É o berço do reggae, que Bob Marley popularizou no mundo todo, e do movimento rastafári. A Jamaica revelou alguns dos maiores velocistas da história, como Usain Bolt, que bateu recordes mundiais no Mundial de Atletismo de 2009, e conquistou a independência do Reino Unido em 1962. A ilha é conhecida pelas Montanhas Azuis, pelos mercados animados e pela culinária jerk.",
    // MX
    "Mexico is one of the world's largest countries by area, located in southern North America, and Mexico City — built on the ancient Aztec capital Tenochtitlan — is one of the Western Hemisphere's largest and most historic cities. Mexico was the center of major pre-Columbian civilizations including the Aztec Empire and the Maya, and today is the world's largest silver producer. Its culinary tradition has been recognized by UNESCO as Intangible Cultural Heritage of Humanity.":
      "O México é um dos maiores países do mundo em área e fica no sul da América do Norte; a Cidade do México, construída sobre a antiga capital asteca, Tenochtitlán, é uma das maiores e mais históricas cidades do hemisfério ocidental. O México foi o centro de grandes civilizações pré-colombianas, como o Império Asteca e os maias, e hoje é o maior produtor de prata do mundo. Sua tradição culinária foi reconhecida pela UNESCO como Patrimônio Cultural Imaterial da Humanidade.",
    // NI
    "Nicaragua is the largest country in Central America by area, known as the 'Land of Lakes and Volcanoes' for its dramatic landscape. Lake Nicaragua is famous for its bull sharks, which swim up the San Juan River from the Caribbean Sea, leaping its rapids like salmon. Nicaragua gained independence from Spain in 1821 and was the site of significant revolutionary conflict in the late 1970s and 1980s.":
      "A Nicarágua, conhecida como “Terra de Lagos e Vulcões” pela paisagem impressionante, é o maior país da América Central em área. O lago Nicarágua é famoso pelos tubarões-cabeça-chata, que sobem o rio San Juan desde o mar do Caribe saltando as corredeiras como salmões. A Nicarágua conquistou a independência da Espanha em 1821 e foi palco de importantes conflitos revolucionários no fim dos anos 1970 e nos anos 1980.",
    // PA
    "Panama is located at the narrow isthmus connecting North and South America and is home to the Panama Canal, one of the world's most important engineering achievements, connecting the Pacific and Atlantic Oceans and handling around 5% of global trade. The canal was completed in 1914 and transferred to Panamanian sovereignty in 1999. Panama has extraordinary biodiversity, with more bird species than the continental United States and Canada combined.":
      "O Panamá fica no estreito istmo que liga a América do Norte à América do Sul e abriga o canal do Panamá, uma das obras de engenharia mais importantes do mundo, que liga os oceanos Pacífico e Atlântico e movimenta cerca de 5% do comércio mundial. O canal foi concluído em 1914 e passou à soberania panamenha em 1999. O Panamá tem uma biodiversidade extraordinária, com mais espécies de aves do que os Estados Unidos continentais e o Canadá juntos.",
    // PY
    "Paraguay is a landlocked South American country bordered by Argentina, Brazil, and Bolivia, and is one of only two landlocked countries on the continent. Despite its landlocked status, it is a major electricity exporter from the Itaipú Dam, one of the world's largest hydroelectric power plants. Paraguay is notable for being the only country in the Americas where most of the population speaks an indigenous language, Guaraní, which is official alongside Spanish.":
      "O Paraguai faz fronteira com a Argentina, o Brasil e a Bolívia e é um dos dois únicos países da América do Sul sem saída para o mar. Mesmo assim, é um grande exportador de eletricidade graças a Itaipu, usina que divide com o Brasil e que é uma das maiores hidrelétricas do mundo. O Paraguai se destaca por ser o único país das Américas em que a maioria da população fala uma língua indígena, o guarani, oficial ao lado do espanhol.",
    // PE
    "Peru is located in western South America and was the center of the Inca Empire, the largest empire in pre-Columbian America, which at its peak stretched from present-day Colombia to Chile. Machu Picchu, the 15th-century Inca citadel perched at 2,430 meters in the Andes, is one of the world's most visited and photographed archaeological sites. Peru has extraordinary ecological diversity spanning the Andes mountains, the Amazon jungle (covering over 60% of the country), and a coastal desert.":
      "O Peru fica no oeste da América do Sul e foi o centro do Império Inca, o maior império da América pré-colombiana, que no auge se estendia da atual Colômbia até o Chile. Machu Picchu, a cidadela inca do século XV encravada a 2.430 metros de altitude nos Andes, é um dos sítios arqueológicos mais visitados e fotografados do mundo. O Peru tem uma diversidade ecológica extraordinária, que inclui a cordilheira dos Andes, a Floresta Amazônica (que cobre mais de 60% do país) e um deserto no litoral.",
    // KN
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere by both area and population, a twin-island Caribbean nation in the Lesser Antilles. Saint Kitts was Britain's first Caribbean colony, established in 1623, and served as the base for subsequent colonization of other islands. The country gained independence in 1983 and Brimstone Hill Fortress — a UNESCO World Heritage Site — stands as an impressive reminder of the colonial era.":
      "São Cristóvão e Névis é o menor país soberano do hemisfério ocidental, tanto em área quanto em população: uma nação caribenha de duas ilhas nas Pequenas Antilhas. A ilha de São Cristóvão foi a primeira colônia britânica no Caribe, fundada em 1623, e serviu de base para a colonização de outras ilhas. O país conquistou a independência em 1983, e a Fortaleza de Brimstone Hill, Patrimônio Mundial da UNESCO, é uma lembrança impressionante da época colonial.",
    // LC
    "Saint Lucia is a Caribbean island nation sometimes called 'Helen of the West Indies' because it was fought over so intensely that it changed hands between Britain and France fourteen times. The Pitons — two dramatic volcanic spires rising from the sea on the island's southwestern coast — are a UNESCO World Heritage Site. Saint Lucia is known for its rum production, jazz festival, and one of the highest densities of Nobel Prize winners per capita of any country in the world.":
      "Santa Lúcia é um país insular do Caribe às vezes chamado de “Helena das Índias Ocidentais”, porque foi tão disputado que passou de mãos entre britânicos e franceses catorze vezes. Os Pitons, dois picos vulcânicos impressionantes que se erguem do mar na costa sudoeste da ilha, são Patrimônio Mundial da UNESCO. Santa Lúcia é conhecida pela produção de rum, pelo festival de jazz e por ter uma das maiores proporções de ganhadores do Prêmio Nobel por habitante do mundo.",
    // VC
    "Saint Vincent and the Grenadines is a Caribbean island nation consisting of the main island of Saint Vincent and 32 smaller Grenadine islands and cays. The Grenadines — including Bequia and the Tobago Cays — are among the Caribbean's most sought-after sailing destinations. Saint Vincent is home to La Soufrière, an active volcano that erupted dramatically in 2021, and is one of the Caribbean's leading producers of arrowroot.":
      "São Vicente e Granadinas é um país insular do Caribe formado pela ilha principal de São Vicente e por 32 ilhas e ilhotas menores das Granadinas. As Granadinas, entre elas Bequia e os Tobago Cays, estão entre os destinos de vela mais procurados do Caribe. Em São Vicente fica La Soufrière, um vulcão ativo que entrou em erupção de forma dramática em 2021, e o país é um dos maiores produtores de araruta do Caribe.",
    // SR
    "Suriname is the smallest sovereign country in South America by area and the only South American country where Dutch is the official language, a legacy of its colonial history as Dutch Guiana. More than 90% of its territory is covered by tropical rainforest, one of the most intact such ecosystems in the world. Paramaribo, the capital, has a historic inner city of Dutch colonial wooden architecture that is a UNESCO World Heritage Site.":
      "O Suriname é o menor país soberano da América do Sul em área e o único do continente que tem o holandês como língua oficial, herança de seu passado colonial como Guiana Holandesa. Mais de 90% do território é coberto por floresta tropical, um dos ecossistemas desse tipo mais intactos do mundo. Paramaribo, a capital, tem um centro histórico de arquitetura colonial holandesa em madeira que é Patrimônio Mundial da UNESCO.",
    // TT
    "Trinidad and Tobago is a twin-island Caribbean nation just off the northeastern coast of Venezuela and is the birthplace of two distinctive cultural contributions. Trinidad is the origin of the steelpan, the national instrument developed in the 1930s and 1940s from oil drums. It is also the birthplace of Caribbean Carnival as it developed, with Trinidad's annual Carnival renowned worldwide for its elaborate masquerade bands and calypso and soca music.":
      "Trinidad e Tobago é um país caribenho de duas ilhas, bem perto da costa nordeste da Venezuela, e o berço de duas contribuições culturais marcantes. Trinidad é a terra do steelpan, o instrumento nacional, criado nos anos 1930 e 1940 a partir de tambores de petróleo. É também o berço do Carnaval caribenho como ele se desenvolveu, e o Carnaval anual de Trinidad é famoso no mundo todo pelos elaborados desfiles de grupos fantasiados e pela música calipso e soca.",
    // US
    "The United States of America is the world's third- or fourth-largest country by area, depending on how it is measured, and the third-most-populous, a federal republic of 50 states that declared independence from Britain in 1776. It has been the world's largest economy for over a century and has dominated global political, military, and cultural influence in the modern era. The United States has made profound contributions to global science, technology, literature, music, and film, and hosts the world's most prestigious universities and research institutions.":
      "Os Estados Unidos da América são o terceiro ou o quarto maior país do mundo em área, dependendo de como se mede, e o terceiro mais populoso: uma república federal de 50 estados que declarou independência da Grã-Bretanha em 1776. São a maior economia do mundo há mais de um século e exercem uma influência política, militar e cultural dominante no mundo moderno. Os Estados Unidos deram contribuições profundas à ciência, à tecnologia, à literatura, à música e ao cinema do mundo e abrigam as universidades e instituições de pesquisa mais prestigiadas do planeta.",
    // UY
    "Uruguay is the second-smallest country in South America and is regularly ranked among Latin America's most democratic, transparent, and socially progressive nations. It legalized same-sex marriage in 2013, three years after Argentina, and was the first country in the world to fully legalize recreational cannabis (2013). Uruguay has a strong tradition of public education dating to the 19th century and a high level of human development relative to its regional neighbors.":
      "O Uruguai é o segundo menor país da América do Sul e aparece sempre entre os países mais democráticos, transparentes e socialmente progressistas da América Latina. Legalizou o casamento entre pessoas do mesmo sexo em 2013, três anos depois da Argentina, e foi o primeiro país do mundo a legalizar totalmente o uso recreativo da maconha (2013). O Uruguai tem uma forte tradição de educação pública que vem do século XIX e um alto nível de desenvolvimento humano em comparação com os vizinhos.",
    // VE
    "Venezuela is located on the northern coast of South America and has the world's largest proven oil reserves, though managing this wealth has been a central challenge throughout its modern history. The country is home to Angel Falls (Salto Ángel), the world's highest uninterrupted waterfall at 979 meters, located in the Canaima National Park in the tepui highlands. Venezuela has an extraordinary ecological range encompassing the Andes, the Orinoco River delta, Caribbean beaches, and the unique table-top tepui mountains.":
      "A Venezuela fica no litoral norte da América do Sul e tem as maiores reservas comprovadas de petróleo do mundo, embora administrar essa riqueza tenha sido um desafio central em toda a sua história moderna. No país fica o Salto Ángel, a queda-d’água ininterrupta mais alta do mundo, com 979 metros, no Parque Nacional Canaima, na região dos tepuis. A Venezuela tem uma variedade ecológica extraordinária, que inclui os Andes, o delta do rio Orinoco, praias caribenhas e os tepuis, montanhas únicas de topo plano.",
    // AU
    "Australia is the world's sixth-largest country by area and the only nation that covers a whole continental mainland, a vast land with ecological diversity from tropical rainforests to scorching deserts to temperate forests. It is home to unique wildlife such as kangaroos, koalas and wombats, and to the platypus and echidnas, the world's only egg-laying mammals. The Great Barrier Reef, stretching 2,300 kilometers along the Queensland coast, is the world's largest coral reef system.":
      "A Austrália é o sexto maior país do mundo em área e o único que ocupa todo um continente: uma terra vasta, com ecossistemas que vão das florestas tropicais aos desertos escaldantes e às florestas temperadas. Ali vivem animais únicos, como cangurus, coalas e vombates, além do ornitorrinco e das équidnas, os únicos mamíferos do mundo que põem ovos. A Grande Barreira de Corais, que se estende por 2.300\u00a0km ao longo do litoral de Queensland, é o maior sistema de recifes de coral do mundo.",
    // FJ
    "Fiji is a South Pacific archipelago of more than 330 islands, of which about 110 are permanently inhabited, located northeast of New Zealand. The country is known for its crystal-clear lagoons, vibrant coral reefs, and a culture of warm hospitality centered around the greeting 'bula' (life, health, and happiness). Fiji has a diverse population of indigenous Fijians and Indo-Fijians descended from laborers brought by British colonial authorities, and has been independent since 1970.":
      "Fiji é um arquipélago do Pacífico Sul com mais de 330 ilhas, das quais cerca de 110 são habitadas permanentemente, a nordeste da Nova Zelândia. O país é conhecido pelas lagoas cristalinas, pelos recifes de coral coloridos e por uma cultura de hospitalidade calorosa que gira em torno da saudação “bula” (vida, saúde e felicidade). Fiji tem uma população diversa de fijianos nativos e indo-fijianos, descendentes de trabalhadores trazidos pelas autoridades coloniais britânicas, e é independente desde 1970.",
    // KI
    "Kiribati (pronounced 'Kiribas') is a Pacific island nation spanning three island groups across the central Pacific and is the world's only country to straddle all four hemispheres — north, south, east, and west. Its 32 atolls and one raised coral island are spread across an ocean area larger than India. Kiribati faces an existential threat from rising sea levels, with most of its land just one to two meters above sea level.":
      "Quiribati (Kiribati no idioma local, pronunciado “Kiribás”) é um país insular formado por três grupos de ilhas no Pacífico central e o único país do mundo que fica nos quatro hemisférios: norte, sul, leste e oeste. Seus 32 atóis e uma ilha de coral elevada se espalham por uma área de oceano maior que a Índia. Quiribati enfrenta uma ameaça à própria existência com a elevação do nível do mar: a maior parte de suas terras fica só de um a dois metros acima do nível do mar.",
    // MH
    "The Marshall Islands is an archipelago of 1,156 islands and islets in the central Pacific and was the site of multiple US nuclear weapons tests from 1946 to 1958, including the Castle Bravo test in 1954 — the largest US nuclear test ever conducted, more than 1,000 times the power of the Hiroshima bomb. The nation gained independence from US administration in 1986. Like Kiribati, the Marshall Islands faces a severe existential threat from rising sea levels.":
      "As Ilhas Marshall são um arquipélago de 1.156 ilhas e ilhotas no Pacífico central e foram palco de vários testes de armas nucleares dos Estados Unidos de 1946 a 1958, como o teste Castle Bravo, em 1954, o maior teste nuclear americano da história, mais de mil vezes mais potente que a bomba de Hiroshima. O país conquistou a independência da administração americana em 1986. Assim como Quiribati, as Ilhas Marshall enfrentam uma grave ameaça à própria existência com a elevação do nível do mar.",
    // FM
    "The Federated States of Micronesia is an island group of 607 islands in the western Pacific, organized into four states: Yap, Chuuk, Pohnpei, and Kosrae. The islands were administered by the United States under a UN Trusteeship until independence in 1986. Micronesia is celebrated for its extraordinary marine biodiversity, particularly the Japanese WWII wrecks in Chuuk Lagoon, which attract scuba divers from around the world.":
      "Os Estados Federados da Micronésia são um conjunto de 607 ilhas no oeste do Pacífico, divididas em quatro estados: Yap, Chuuk, Pohnpei e Kosrae. As ilhas foram administradas pelos Estados Unidos sob tutela da ONU até a independência, em 1986. A Micronésia é celebrada pela extraordinária biodiversidade marinha e sobretudo pelos naufrágios japoneses da Segunda Guerra Mundial na lagoa de Chuuk, que atraem mergulhadores do mundo todo.",
    // NR
    "Nauru is the world's smallest island nation, a single oval-shaped island of just 21 square kilometers in the central Pacific, roughly halfway between Hawaii and Australia. In the 1970s, Nauru briefly had one of the world's highest per-capita incomes from phosphate mining, before deposits were exhausted and the island's interior left as a barren, strip-mined landscape. Today Nauru faces significant economic and environmental challenges and has one of the world's highest rates of obesity.":
      "Nauru é o menor país insular do mundo: uma única ilha oval de apenas 21\u00a0km² no Pacífico central, mais ou menos a meio caminho entre o Havaí e a Austrália. Nos anos 1970, Nauru teve por um tempo uma das maiores rendas per capita do mundo graças à mineração de fosfato, até as jazidas se esgotarem e o interior da ilha virar uma paisagem árida, devastada pela mineração a céu aberto. Hoje, Nauru enfrenta grandes desafios econômicos e ambientais e tem uma das maiores taxas de obesidade do mundo.",
    // NZ
    "New Zealand is an island country in the southwestern Pacific known for its dramatic and diverse landscapes of fjords, mountains, volcanoes, beaches, and geothermal areas — landscapes that served as the filming location for the Lord of the Rings trilogy. In 1893 New Zealand became the first self-governing country in the world where all women could vote in parliamentary elections. The indigenous Māori culture, with its haka, whakairo (carving), and te reo Māori language, has a deep and growing influence on national identity.":
      "A Nova Zelândia é um país insular no sudoeste do Pacífico conhecido pelas paisagens impressionantes e variadas, com fiordes, montanhas, vulcões, praias e áreas geotérmicas, que serviram de cenário para a trilogia “O Senhor dos Anéis”. Em 1893, a Nova Zelândia se tornou o primeiro país autônomo do mundo a dar a todas as mulheres o direito de votar nas eleições parlamentares. A cultura indígena maori, com o haka, o whakairo (entalhe em madeira) e a língua te reo māori, tem uma influência profunda e crescente na identidade nacional.",
    // PW
    "Palau is an archipelago of about 340 islands in the western Pacific, home to some of the world's most pristine marine ecosystems. Jellyfish Lake, where millions of golden jellyfish, with no predators to fend off, evolved stings too mild for people to notice, is one of Palau's most famous attractions. Palau gained independence from US administration in 1994 and has established some of the Pacific's strictest marine protection zones.":
      "Palau é um arquipélago de cerca de 340 ilhas no oeste do Pacífico, com alguns dos ecossistemas marinhos mais intocados do mundo. O Lago das Águas-Vivas, onde milhões de águas-vivas douradas, sem predadores para afastar, desenvolveram ferroadas tão fracas que as pessoas nem sentem, é uma das atrações mais famosas de Palau. Palau conquistou a independência da administração americana em 1994 e criou algumas das zonas de proteção marinha mais rigorosas do Pacífico.",
    // PG
    "Papua New Guinea occupies the eastern half of the island of New Guinea and is one of the world's most linguistically diverse countries, with over 800 languages spoken by a population of about 10 million — more languages than any other country on Earth. The country has extraordinary biodiversity with large areas of intact tropical rainforest and species found nowhere else. Papua New Guinea achieved independence from Australian administration in 1975.":
      "A Papua-Nova Guiné ocupa a metade leste da ilha da Nova Guiné e é um dos países com maior diversidade linguística do mundo: mais de 800 línguas são faladas por uma população de cerca de 10 milhões de pessoas, mais línguas do que em qualquer outro país da Terra. O país tem uma biodiversidade extraordinária, com grandes áreas de floresta tropical intacta e espécies que não existem em nenhum outro lugar. A Papua-Nova Guiné conquistou a independência da administração australiana em 1975.",
    // WS
    "Samoa is a Polynesian island nation in the South Pacific consisting of two main islands and several smaller ones. It was the first Pacific Island country to gain independence, in 1962. Samoan culture is deeply centered on fa'a Samoa (the Samoan way), which emphasizes community, family, and respect for elders. In 2011, Samoa shifted its position relative to the International Date Line to better align its trading week with Australia and New Zealand.":
      "A Samoa é um país insular polinésio no Pacífico Sul formado por duas ilhas principais e várias menores. Foi o primeiro país das ilhas do Pacífico a conquistar a independência, em 1962. A cultura samoana gira em torno do fa’a Samoa (“o jeito samoano”), que valoriza a comunidade, a família e o respeito aos mais velhos. Em 2011, a Samoa mudou de lado em relação à Linha Internacional de Data para alinhar melhor sua semana de comércio com a da Austrália e da Nova Zelândia.",
    // SB
    "The Solomon Islands is an archipelago of nearly 1,000 islands in the southwestern Pacific and was the site of some of the Pacific War's most strategically significant battles during World War II, particularly the Guadalcanal campaign of 1942-43. The islands have extraordinary marine biodiversity with some of the healthiest coral reefs in the Pacific. The Solomon Islands gained independence from Britain in 1978.":
      "As Ilhas Salomão são um arquipélago de quase mil ilhas no sudoeste do Pacífico e foram palco de algumas das batalhas mais estratégicas da Guerra do Pacífico, na Segunda Guerra Mundial, sobretudo a Campanha de Guadalcanal, de 1942–43. As ilhas têm uma biodiversidade marinha extraordinária, com alguns dos recifes de coral mais saudáveis do Pacífico. As Ilhas Salomão conquistaram a independência do Reino Unido em 1978.",
    // TO
    "Tonga is an archipelago kingdom of 171 islands in the South Pacific and the only indigenous monarchy left in the Pacific islands. It is the only Pacific nation never to have been fully colonized by a European power, maintaining sovereignty throughout the 19th century under the Tupou dynasty. Tongan culture has a passionate sporting tradition, particularly in rugby union, with the national team competing regularly in Rugby World Cups despite a population of only about 100,000.":
      "Tonga é um reino formado por um arquipélago de 171 ilhas no Pacífico Sul e a única monarquia nativa que resta nas ilhas do Pacífico. É o único país do Pacífico que nunca foi totalmente colonizado por uma potência europeia: manteve a soberania durante todo o século XIX sob a dinastia Tupou. A cultura tonganesa tem uma tradição esportiva apaixonada, sobretudo no rúgbi, e a seleção nacional disputa com frequência a Copa do Mundo de Rúgbi, apesar de o país ter só cerca de 100 mil habitantes.",
    // TV
    "Tuvalu is one of the world's smallest, most remote, and most threatened nations — a Polynesian island group in the central Pacific with a highest point of just 4.6 meters above sea level. The country faces an existential threat from rising sea levels caused by climate change, with much of its land at risk of flooding and saltwater intrusion. Tuvalu licenses its highly sought-after '.tv' internet domain extension for significant revenue, providing crucial income for this tiny nation.":
      "Tuvalu é um dos menores, mais remotos e mais ameaçados países do mundo: um grupo de ilhas polinésias no Pacífico central cujo ponto mais alto fica a apenas 4,6 metros acima do nível do mar. O país enfrenta uma ameaça à própria existência com a elevação do nível do mar causada pelas mudanças climáticas, e boa parte de suas terras corre risco de inundação e de invasão de água salgada. Tuvalu licencia seu cobiçado domínio de internet “.tv” e obtém com isso uma receita importante, vital para o pequeno país.",
    // VU
    "Vanuatu is an archipelago of about 80 islands in the southwestern Pacific that gained independence from joint British-French colonial administration in 1980. It is notable for its extraordinary linguistic diversity — over 100 distinct local languages are spoken by a population of only about 300,000, giving it the world's highest concentration of languages per capita. Vanuatu is home to some of the world's most accessible active volcanoes, including Mount Yasur on Tanna island, where visitors can walk to the crater rim.":
      "Vanuatu é um arquipélago de cerca de 80 ilhas no sudoeste do Pacífico que conquistou a independência em 1980, depois de um governo colonial dividido entre o Reino Unido e a França. Chama a atenção pela extraordinária diversidade linguística: mais de 100 línguas locais diferentes são faladas por uma população de apenas cerca de 300 mil pessoas, a maior concentração de línguas por habitante do mundo. Em Vanuatu ficam alguns dos vulcões ativos mais acessíveis do mundo, como o monte Yasur, na ilha de Tanna, onde os visitantes podem caminhar até a borda da cratera.",

    // ── World Cup 2026: the teams without a Codex overview (data/worldCup2026.ts WC_BLURB) ──
    // gb-eng
    "England is the largest nation of the United Kingdom and the birthplace of modern football, codifying the game's first laws in 1863. The Three Lions' sole World Cup triumph came on home soil in 1966, and they remain one of the sport's most-watched sides.":
      "A Inglaterra é a maior nação do Reino Unido e o berço do futebol moderno: foi lá que as primeiras regras do jogo foram escritas, em 1863. O único título de Copa do Mundo dos Três Leões veio em casa, em 1966, e a seleção inglesa continua sendo uma das mais acompanhadas do mundo.",
    // gb-sct
    "Scotland, the northern nation of the United Kingdom, is famed for its highlands, lochs and tartan heritage. Its football team is one of the oldest in the world, having contested the very first international match in 1872 — and reaches the 2026 finals after a long absence.":
      "A Escócia, a nação do norte do Reino Unido, é famosa pelas Terras Altas, pelos lagos (os lochs) e pela tradição do tartã. Sua seleção de futebol é uma das mais antigas do mundo: disputou a primeira partida internacional da história, em 1872, e volta a uma Copa do Mundo em 2026, depois de uma longa ausência.",
    // CW
    "Curaçao is a Dutch Caribbean island off the coast of Venezuela, known for the pastel waterfront of UNESCO-listed Willemstad, its coral reefs and the namesake blue liqueur. The 2026 World Cup is its first ever — among the smallest nations by population to qualify.":
      "Curaçao é uma ilha holandesa do Caribe, perto da costa da Venezuela, conhecida pela orla em tons pastel de Willemstad, Patrimônio Mundial da UNESCO, pelos recifes de coral e pelo licor azul que leva seu nome. A Copa do Mundo de 2026 é a primeira de sua história, e Curaçao é um dos países menos populosos que já se classificaram para o torneio.",

    // ── Flag News (data/flagNews.ts): headline, story, captions and alt texts ──
    // Brazilian headline style: short, present tense, no article. Alt texts include the ones
    // flagNews.ts builds ("Flag of <place>, <label>") when a story names none.
    // north-korea-2026
    "North Korea makes its flag shorter":
      "Coreia do Norte encurta sua bandeira",
    "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.":
      "A bandeira da Coreia do Norte agora tem proporção de 1 por 1,65, e não mais de 1 por 2: é a primeira mudança em seu formato desde 1948. A nova proporção está no artigo 166 da Constituição revisada do país, que veio a público em 13 de novembro, quando o site estatal Naenara publicou o texto. A estrela vermelha, o disco branco e as faixas continuam, mas o site NK News notou que as faixas brancas ficaram um pouco mais largas.",
    "Before (1:2)":
      "Antes (1:2)",
    "Now (1:1.65)":
      "Agora (1:1,65)",
    "North Korea's flag before 2026, twice as wide as it is tall":
      "Bandeira da Coreia do Norte antes de 2026, duas vezes mais larga do que alta",
    "North Korea's flag from 2026, 1.65 times as wide as it is tall":
      "Bandeira da Coreia do Norte a partir de 2026, 1,65 vez mais larga do que alta",
    // new-caledonia-2026
    "No flag of its own for New Caledonia yet":
      "Nova Caledônia continua sem bandeira própria",
    "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.":
      "A Assembleia Nacional da França rejeitou em 2 de abril de 2026, por 190 votos a 107, o projeto de lei de um “Estado da Nova Caledônia”. O plano, saído do acordo de Bougival, de julho de 2025, permitiria que o Congresso da Nova Caledônia escolhesse seus próprios símbolos de identidade, como uma bandeira. A Nova Caledônia continua sendo um território francês, e não um país: a tricolor francesa é sua única bandeira oficial, e a maioria das cidades também hasteia ao lado dela a bandeira canaque (da FLNKS).",
    "Official flag":
      "Bandeira oficial",
    "Flown beside it":
      "Hasteada ao lado",
    "The French tricolor, New Caledonia's official flag":
      "A tricolor francesa, bandeira oficial da Nova Caledônia",
    "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia":
      "A bandeira canaque (FLNKS), hasteada ao lado da francesa na Nova Caledônia",
    // honduras-2026
    "Honduras goes back to navy blue":
      "Honduras volta ao azul-marinho",
    "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.":
      "O novo Congresso de Honduras trouxe de volta a bandeira azul-marinho em sua primeira sessão, em 25 de janeiro de 2026, encerrando quatro anos de turquesa. O Partido Nacional, que governa o país, tinha prometido a mudança. Ela ainda não está na lei: o decreto de 1949 que descreve a bandeira continua dizendo turquesa, e um projeto de lei para oficializar o azul mais escuro foi apresentado em setembro de 2026.",
    "Turquoise, 2022–2026":
      "Turquesa, 2022–2026",
    "Navy, from 2026":
      "Azul-marinho, desde 2026",
    "Flag of Honduras, turquoise, 2022–2026":
      "Bandeira de Honduras em turquesa, 2022–2026",
    "Flag of Honduras, navy, from 2026":
      "Bandeira de Honduras em azul-marinho, desde 2026",
    // syria-2025
    "Syria's three-star flag becomes official":
      "Síria oficializa bandeira de três estrelas",
    "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.":
      "A declaração constitucional da Síria de 13 de março de 2025 fez da bandeira verde, branca e preta com três estrelas vermelhas a bandeira nacional. Os sírios já a hasteavam desde a queda do governo de Bashar al-Assad, em 8 de dezembro de 2024, no lugar da bandeira vermelha, branca e preta com duas estrelas verdes. É a bandeira que a Síria usava antes de 1963 e que a revolta de 2011 adotou.",
    "Flag of Syria, before":
      "Bandeira da Síria, antes",
    "Flag of Syria, after":
      "Bandeira da Síria, depois",
    // illinois-2025
    "Illinois votes to keep its flag":
      "Illinois vota por manter sua bandeira",
    "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.":
      "Illinois fez uma votação popular entre 13 propostas para sua bandeira estadual, e a bandeira atual venceu com cerca de 43% de quase 385 mil votos, anunciou o secretário de Estado em 6 de março de 2025. A votação servia apenas de recomendação para a Comissão da Bandeira do estado: a palavra final sobre qualquer bandeira nova é da Assembleia Geral.",
    "Kept":
      "Mantida",
    "Flag of Illinois, the state seal on white":
      "Bandeira de Illinois: o selo do estado sobre fundo branco",
    // sahel-states-2025
    "The Alliance of Sahel States gets a flag":
      "Aliança dos Estados do Sahel ganha bandeira",
    "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.":
      "O Mali, Burquina Faso e o Níger lançaram uma bandeira para sua Aliança dos Estados do Sahel em Bamako, em 22 de fevereiro de 2025. Ela é verde, cor da esperança e dos recursos naturais da região, com o logotipo da aliança no centro. Cada país mantém sua própria bandeira nacional.",
    // maine-2024
    "Maine voters keep their state flag":
      "Eleitores do Maine mantêm bandeira estadual",
    "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.":
      "Os eleitores do Maine rejeitaram uma nova bandeira estadual em 5 de novembro de 2024, por cerca de 56% a 44%. A proposta era um pinheiro verde e uma estrela azul sobre fundo bege, inspirada na bandeira estadual que o Maine usou de 1901 a 1909. Continua valendo a bandeira azul com o brasão do estado.",
    "Turned down":
      "Rejeitada",
    "The proposed Maine flag: a pine tree and a blue star on a buff field":
      "A proposta de bandeira do Maine: um pinheiro e uma estrela azul sobre fundo bege",
    "Flag of Maine, the state coat of arms on blue":
      "Bandeira do Maine: o brasão do estado sobre fundo azul",
    // minnesota-2024
    "Minnesota raises its new flag":
      "Minnesota hasteia sua nova bandeira",
    "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.":
      "A nova bandeira de Minnesota se tornou oficial em 11 de maio de 2024, aniversário da admissão de Minnesota como estado. Uma forma do estado em azul-escuro traz uma Estrela do Norte branca de oito pontas, ao lado de um campo azul-claro que representa os lagos e rios do estado. Uma comissão estadual escolheu o desenho em dezembro de 2023, e ele substituiu o selo do estado sobre fundo azul.",
    "Flag of Minnesota, United States, before":
      "Bandeira de Minnesota, Estados Unidos, antes",
    "Flag of Minnesota, United States, after":
      "Bandeira de Minnesota, Estados Unidos, depois",
    // utah-2024
    "Utah's beehive flag becomes official":
      "Utah oficializa bandeira da colmeia",
    "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.":
      "A nova bandeira de Utah se tornou oficial em 9 de março de 2024, Dia da Bandeira de Utah, um ano depois de o governador Spencer Cox sancionar a lei. Uma colmeia num hexágono com borda dourada fica sobre faixas em azul, branco e vermelho, que representam o céu, as montanhas nevadas e os cânions de rocha vermelha. A antiga bandeira com o selo do estado foi mantida como bandeira histórica do estado.",
    "Flag of Utah, United States, before":
      "Bandeira de Utah, Estados Unidos, antes",
    "Flag of Utah, United States, after":
      "Bandeira de Utah, Estados Unidos, depois",
    // kyrgyzstan-2023
    "Kyrgyzstan straightens its sun's rays":
      "Quirguistão endireita os raios do seu sol",
    "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.":
      "O presidente Sadyr Japarov sancionou a nova lei da bandeira do Quirguistão em 22 de dezembro de 2023, dois dias depois de o Parlamento aprová-la. Os raios ondulados do sol amarelo ficaram retos. Parlamentares disseram que os raios antigos faziam o sol parecer um girassol, palavra que em quirguiz tem um segundo sentido pouco lisonjeiro.",
    "Flag of Kyrgyzstan, before":
      "Bandeira do Quirguistão, antes",
    "Flag of Kyrgyzstan, after":
      "Bandeira do Quirguistão, depois",
    // honduras-2022
    "Honduras switches to turquoise":
      "Honduras troca azul-marinho por turquesa",
    "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.":
      "Quando Xiomara Castro assumiu a presidência, em 27 de janeiro de 2022, Honduras passou a hastear sua bandeira em turquesa, e não em azul-marinho. O turquesa é a cor que um decreto de 1949 determina para as faixas e as estrelas, e a universidade nacional, a UNAH, tinha recomendado a volta a ela.",
    "Flag of Honduras, before":
      "Bandeira de Honduras, antes",
    "Flag of Honduras, after":
      "Bandeira de Honduras, depois",
    // afghanistan-2021
    "The Taliban's white flag returns to Afghanistan":
      "Bandeira branca do Talibã volta ao Afeganistão",
    "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.":
      "Depois que o Talibã tomou Cabul, em 15 de agosto de 2021, sua bandeira branca, com a shahada (a declaração de fé muçulmana) escrita em preto, substituiu a tricolor preta, vermelha e verde nos prédios do governo. O grupo a hasteou sobre o palácio presidencial em 11 de setembro de 2021. A tricolor continua sendo usada nas Nações Unidas e nos Jogos Olímpicos.",
    "Before (still used at the UN)":
      "Antes (ainda usada na ONU)",
    "Taliban flag":
      "Bandeira do Talibã",
    "Flag of Afghanistan, before (still used at the UN)":
      "Bandeira do Afeganistão antes de 2021, ainda usada na ONU",
    "Flag of Afghanistan, the Taliban flag":
      "A bandeira do Talibã no Afeganistão",
    // mississippi-2021
    "Mississippi adopts the magnolia flag":
      "Mississippi adota bandeira da magnólia",
    "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.":
      "A nova bandeira do Mississippi virou lei em 11 de janeiro de 2021, depois que os eleitores aprovaram o desenho em novembro de 2020. Uma magnólia branca fica dentro de um círculo de estrelas, com uma estrela dourada para os povos indígenas do estado e as palavras “In God We Trust” (“Em Deus confiamos”). Ela substituiu a bandeira de 1894, a última bandeira estadual dos EUA com o emblema de batalha dos Confederados, que os deputados estaduais retiraram de uso em junho de 2020.",
    "The new flag":
      "A nova bandeira",
    "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands":
      "Bandeira do Mississippi: uma magnólia branca num círculo de estrelas sobre uma faixa azul entre faixas vermelhas",

    // ── Atlas: hints and clues (data/atlasWhen.ts STRINGS) ──
    "Look at North America and the names used for Australia.":
      "Observe a América do Norte e os nomes usados para a Austrália.",
    "Australia is labeled New Holland. The British Admiralty adopted “Australia” in 1824, so this name favors a map before then, although older names could persist.":
      "A Austrália aparece como Nova Holanda (New Holland). O Almirantado britânico adotou o nome “Austrália” em 1824, então esse nome aponta para um mapa anterior a essa data, embora nomes antigos pudessem continuar em uso.",
    "The United States is already named, following its Declaration of Independence in 1776. Combined with New Holland, that suggests the late eighteenth or early nineteenth century.":
      "Os Estados Unidos já aparecem com esse nome, depois da Declaração de Independência de 1776. Junto com a Nova Holanda, isso sugere o fim do século XVIII ou o início do século XIX.",
    "Spanish territories still dominate the Americas: Mexico’s independence in 1821 would substantially change that political picture.":
      "Os territórios espanhóis ainda dominam as Américas: a independência do México, em 1821, mudaria bastante esse quadro político.",
    "Try the newly independent countries of the Americas.":
      "Procure os países recém-independentes das Américas.",
    "Colombia covers present-day Venezuela and Ecuador as well as Colombia. This is Gran Colombia, which existed from 1819 to 1831.":
      "A Colômbia abrange a atual Venezuela e o atual Equador, além da própria Colômbia. É a Grã-Colômbia, que existiu de 1819 a 1831.",
    "Mexico is already separate from Spain, following independence in 1821. Combine that with Gran Colombia to get a window of roughly 1821–31.":
      "O México já está separado da Espanha, depois da independência em 1821. Combine isso com a Grã-Colômbia para chegar a uma janela de mais ou menos 1821–31.",
    "Alaska is still Russian America, before the 1867 transfer to the United States.":
      "O Alasca ainda é a América Russa, antes da transferência para os Estados Unidos em 1867.",
    "Look for the Soviet Union, and compare colonial territories with independent states.":
      "Procure a União Soviética e compare os territórios coloniais com os países independentes.",
    "Manchukuo is printed over northeast China. This Japanese-controlled state existed from 1932 to 1945, immediately narrowing the political geography to those years.":
      "Manchukuo aparece sobre o nordeste da China. Esse estado controlado pelo Japão existiu de 1932 a 1945, o que restringe de imediato a geografia política a esses anos.",
    "The Soviet Union is already shown: it was established in 1922 and dissolved in 1991. Manchukuo provides the much tighter constraint.":
      "A União Soviética já aparece: foi criada em 1922 e dissolvida em 1991. Manchukuo dá um limite bem mais estreito.",
    "Korea is shown under Japanese control, which lasted from 1910 until 1945. This agrees with the 1932–45 window.":
      "A Coreia aparece sob controle japonês, que durou de 1910 a 1945. Isso confere com a janela de 1932–45.",
    "Check country names and territorial borders in the Americas, Europe and Australia.":
      "Confira os nomes dos países e as fronteiras nas Américas, na Europa e na Austrália.",
    "The US–Mexico boundary changed after the 1848 treaty ending the Mexican–American War, then again with the Gadsden Purchase agreed in 1853. Compare the southwestern US border.":
      "A fronteira entre os EUA e o México mudou depois do tratado de 1848 que encerrou a Guerra Mexicano-Americana e de novo com a Compra Gadsden, acertada em 1853. Compare a fronteira do sudoeste dos EUA.",
    "Van Diemen’s Land → Tasmania in 1856: the older island name favors the early 1850s or before.":
      "Terra de Van Diemen → Tasmânia em 1856: o nome antigo da ilha aponta para o início da década de 1850 ou antes.",
    "Alaska remained Russian until its transfer to the United States in 1867. “Russian America” gives another upper-bound check.":
      "O Alasca continuou russo até a transferência para os Estados Unidos em 1867. “América Russa” serve para conferir mais um limite superior.",
    "Congo Free State existed from 1885 until Belgian annexation in 1908. That exact name is much more useful than “colonial Africa” as a general impression.":
      "O Estado Livre do Congo existiu de 1885 até a anexação pela Bélgica em 1908. Esse nome exato é muito mais útil do que a impressão geral de “África colonial”.",
    "German South West Africa was established in 1884; German rule ended during the First World War in 1915. Compare the label over present-day Namibia.":
      "O Sudoeste Africano Alemão foi criado em 1884; o domínio alemão terminou durante a Primeira Guerra Mundial, em 1915. Compare o nome escrito sobre a atual Namíbia.",
    "Austria-Hungary existed from 1867 to 1918. Its combined territory provides another upper-bound check.":
      "A Áustria-Hungria existiu de 1867 a 1918. Seu território unificado serve para conferir mais um limite superior.",
    "Compare the names and borders in central Europe and Africa.":
      "Compare os nomes e as fronteiras na Europa Central e na África.",
    "Zaire has become the Democratic Republic of the Congo: the name changed in May 1997, putting this after that change.":
      "O Zaire virou República Democrática do Congo: o nome mudou em maio de 1997, então o mapa é posterior a essa mudança.",
    "Yugoslavia still labels the Serbia–Montenegro federation. It was renamed Serbia and Montenegro on February 4, 2003, providing an upper bound.":
      "O nome Iugoslávia ainda aparece sobre a federação entre Sérvia e Montenegro. Ela passou a se chamar Sérvia e Montenegro em 4 de fevereiro de 2003, o que dá um limite superior.",
    "Eritrea is already separate from Ethiopia, following independence in 1993. Combining the Congo and Yugoslavia labels narrows the map to roughly 1997–2003.":
      "A Eritreia já está separada da Etiópia, depois da independência em 1993. Combinando os nomes do Congo e da Iugoslávia, o mapa fica mais ou menos entre 1997 e 2003.",
    "The German Empire was proclaimed in 1871. Its appearance gives an important lower-bound check.":
      "O Império Alemão foi proclamado em 1871. A presença dele é um limite inferior importante para conferir.",
    "German South West Africa was established in 1884, in present-day Namibia. Check whether the German colonial label has appeared yet.":
      "O Sudoeste Africano Alemão foi criado em 1884, na atual Namíbia. Veja se o nome colonial alemão já aparece.",
    "Austria-Hungary was created in 1867 and dissolved in 1918. Its combined outline is another check on this period.":
      "A Áustria-Hungria foi criada em 1867 e dissolvida em 1918. O contorno unificado dela é mais uma forma de conferir esse período.",
    "New Holland → Australia: the British Admiralty adopted “Australia” in 1824. “New Holland” favors an earlier map, although old names persisted on later editions.":
      "Nova Holanda → Austrália: o Almirantado britânico adotou o nome “Austrália” em 1824. “Nova Holanda” (New Holland) aponta para um mapa anterior, embora nomes antigos tenham continuado em edições posteriores.",
    "Russian America → US Alaska: Russia transferred Alaska to the United States in 1867. Check its label and boundary with British North America.":
      "América Russa → Alasca americano: a Rússia transferiu o Alasca para os Estados Unidos em 1867. Confira o nome e a fronteira com a América do Norte Britânica.",
    "Mexico became independent from Spain in 1821. Spanish possession of mainland Mexico points earlier; an independent Mexico points later.":
      "O México se tornou independente da Espanha em 1821. O México continental em mãos espanholas aponta para antes; um México independente aponta para depois.",
    "Serbia and Montenegro are separate, a change dating from June 2006.":
      "Sérvia e Montenegro estão separados, uma mudança que data de junho de 2006.",
    "Sudan is still a single country. South Sudan became independent on July 9, 2011, giving a useful upper bound. Together: roughly 2006 to mid-2011.":
      "O Sudão ainda é um só país. O Sudão do Sul se tornou independente em 9 de julho de 2011, o que dá um limite superior útil. Juntando tudo: mais ou menos de 2006 a meados de 2011.",
    "Swaziland had not yet become Eswatini; the change was announced in April 2018.":
      "A Suazilândia ainda não tinha virado Essuatíni; a mudança foi anunciada em abril de 2018.",
    "Van Diemen’s Land was formally renamed Tasmania in 1856. The newer name, when adopted on a map, helps set a lower bound.":
      "A Terra de Van Diemen passou a se chamar oficialmente Tasmânia em 1856. O nome novo, quando aparece num mapa, ajuda a definir um limite inferior.",
    "The Kingdom of Italy was proclaimed in 1861. Separate Sardinian, Neapolitan and other Italian states favor a map before unification.":
      "O Reino da Itália foi proclamado em 1861. Estados italianos separados, como os reinos da Sardenha e de Nápoles, apontam para um mapa anterior à unificação.",
    "Russia controlled Alaska until 1867: look for Russian America rather than US Alaska.":
      "A Rússia controlou o Alasca até 1867: procure a América Russa, e não o Alasca americano.",
    "Serbia and Montenegro appear as one country under that name. Yugoslavia took this name on February 4, 2003; Montenegro declared independence on June 3, 2006. This is a particularly tight 2003–06 clue.":
      "Sérvia e Montenegro aparecem como um só país, com esse nome. A Iugoslávia adotou esse nome em 4 de fevereiro de 2003; Montenegro declarou independência em 3 de junho de 2006. É uma pista especialmente precisa para 2003–06.",
    "Sudan is still one country. South Sudan became independent on July 9, 2011, so this is before that boundary change.":
      "O Sudão ainda é um só país. O Sudão do Sul se tornou independente em 9 de julho de 2011, então o mapa é anterior a essa mudança de fronteira.",
    "Austria-Hungary dissolved in 1918. Separate Austria, Hungary and Czechoslovakia are clues to the post-First World War settlement.":
      "A Áustria-Hungria se dissolveu em 1918. Áustria, Hungria e Tchecoslováquia separadas são pistas da nova ordem criada depois da Primeira Guerra Mundial.",
    "The Ottoman sultanate ended in 1922 and the Republic of Turkey was proclaimed in 1923. Check the country’s name and reduced borders.":
      "O sultanato otomano acabou em 1922, e a República da Turquia foi proclamada em 1923. Confira o nome do país e as fronteiras reduzidas.",
    "The Soviet Union was established in December 1922. A Soviet label, rather than the old Russian Empire, is another useful dating check.":
      "A União Soviética foi criada em dezembro de 1922. Um nome soviético, em vez do antigo Império Russo, é mais uma pista útil para datar o mapa.",
    "Texas was an independent republic from 1836 to 1845, when it joined the United States. Its status here can distinguish a pre-1836, 1836–45 or later map.":
      "O Texas foi uma república independente de 1836 a 1845, quando entrou para os Estados Unidos. A situação dele aqui pode separar um mapa de antes de 1836, de 1836–45 ou posterior.",
    "Gran Colombia broke up in 1830–31. Look for Venezuela and Ecuador separated from Colombia rather than a single large Colombia.":
      "A Grã-Colômbia se desfez em 1830–31. Procure a Venezuela e o Equador separados da Colômbia, em vez de uma única Colômbia grande.",
    "Van Diemen’s Land was renamed Tasmania in 1856. Check the small island immediately south of mainland Australia.":
      "A Terra de Van Diemen passou a se chamar Tasmânia em 1856. Confira a pequena ilha logo ao sul da Austrália continental.",
    "Alaska transferred from Russia to the United States in 1867. US control favors 1867 or later.":
      "O Alasca passou da Rússia para os Estados Unidos em 1867. O controle americano aponta para 1867 ou depois.",
    "The German Empire was proclaimed in 1871. A patchwork of German states rather than the new empire favors a date before 1871.":
      "O Império Alemão foi proclamado em 1871. Uma colcha de retalhos de estados alemães, em vez do novo império, aponta para antes de 1871.",
    "Italy gained Rome in 1870. Check whether the Papal States still survive around Rome.":
      "A Itália conquistou Roma em 1870. Veja se os Estados Pontifícios ainda existem em volta de Roma.",
    "Gran Colombia existed from 1819 to 1831. A Colombia that also includes present-day Venezuela and Ecuador is a particularly useful clue to the 1820s.":
      "A Grã-Colômbia existiu de 1819 a 1831. Uma Colômbia que inclui também a atual Venezuela e o atual Equador é uma pista especialmente útil para a década de 1820.",
    "Mexico became independent in 1821. Compare its status with the still-unbroken Gran Colombia to narrow the window.":
      "O México se tornou independente em 1821. Compare a situação dele com a da Grã-Colômbia, ainda inteira, para estreitar a janela.",
    "Van Diemen’s Land → Tasmania: the island’s name formally changed in 1856. The old label is an additional early nineteenth-century clue.":
      "Terra de Van Diemen → Tasmânia: o nome da ilha mudou oficialmente em 1856. O nome antigo é mais uma pista do início do século XIX.",
    "Burkina Faso has replaced Upper Volta: that name changed in 1984, so the map is later than that change.":
      "Burquina Faso substituiu o Alto Volta: o nome mudou em 1984, então o mapa é posterior a essa mudança.",
    "North and South Yemen are separate here. They united in 1990, providing an upper bound.":
      "O Iêmen do Norte e o Iêmen do Sul aparecem separados. Eles se unificaram em 1990, o que dá um limite superior.",
    "East and West Germany are still separate. Reunification took place on October 3, 1990. Together these clues favor the second half of the 1980s.":
      "A Alemanha Oriental e a Ocidental ainda estão separadas. A reunificação aconteceu em 3 de outubro de 1990. Juntas, essas pistas apontam para a segunda metade dos anos 1980.",
    "Congo Free State became Belgian Congo in 1908. The newer name favors a map from 1908 onward.":
      "O Estado Livre do Congo virou Congo Belga em 1908. O nome mais novo aponta para um mapa de 1908 em diante.",
    "Austria-Hungary broke up in 1918. A surviving combined empire points before the postwar redrawing of central Europe.":
      "A Áustria-Hungria se desfez em 1918. Um império unificado ainda de pé aponta para antes da redivisão da Europa Central no pós-guerra.",
    "Korea was annexed by Japan in 1910 and remained under Japanese rule until 1945. Compare the map’s treatment of the peninsula.":
      "A Coreia foi anexada pelo Japão em 1910 e ficou sob domínio japonês até 1945. Compare como o mapa mostra a península.",
    "Italy unified as a kingdom in 1861, but Venetia joined in 1866 and Rome in 1870. The exact Italian outline can distinguish stages of unification.":
      "A Itália se unificou como reino em 1861, mas o Vêneto entrou em 1866 e Roma em 1870. O contorno exato da Itália pode distinguir as etapas da unificação.",
    "Russian America became US Alaska in 1867. Russian control alongside a newly unified Italy would narrow the window to roughly 1861–67.":
      "A América Russa virou o Alasca americano em 1867. O controle russo ao lado de uma Itália recém-unificada estreitaria a janela para mais ou menos 1861–67.",
    "Serbia and Montenegro are now separate countries: Montenegro declared independence on June 3, 2006, setting a lower bound.":
      "Sérvia e Montenegro agora são países separados: Montenegro declarou independência em 3 de junho de 2006, o que dá um limite inferior.",
    "Sudan is still united, before South Sudan’s independence on July 9, 2011. Together those borders suggest roughly 2006–11.":
      "O Sudão ainda está unido, antes da independência do Sudão do Sul em 9 de julho de 2011. Juntas, essas fronteiras sugerem mais ou menos 2006–11.",
    "Swaziland still uses its old name; it became Eswatini in April 2018.":
      "A Suazilândia ainda usa o nome antigo; ela virou Essuatíni em abril de 2018.",
    "Eritrea is separate from Ethiopia: it became independent in 1993, giving a lower bound.":
      "A Eritreia está separada da Etiópia: ela se tornou independente em 1993, o que dá um limite inferior.",
    "The Democratic Republic of the Congo is still named Zaire. That name was replaced in May 1997, giving an upper bound. Together: about 1993–97.":
      "A República Democrática do Congo ainda se chama Zaire. Esse nome foi substituído em maio de 1997, o que dá um limite superior. Juntando tudo: mais ou menos 1993–97.",
    "Czechoslovakia has split into the Czech Republic and Slovakia, which became separate states on January 1, 1993.":
      "A Tchecoslováquia já se dividiu em República Tcheca e Eslováquia, que se tornaram países separados em 1º de janeiro de 1993.",
    "Upper Volta is still labeled here. It became Burkina Faso on August 4, 1984, putting the political geography before that change.":
      "O Alto Volta ainda aparece aqui. Ele virou Burquina Faso em 4 de agosto de 1984, o que coloca a geografia política antes dessa mudança.",
    "Zimbabwe is already labeled here. It became independent under that name in 1980, narrowing the combination to about 1980–84.":
      "O Zimbábue já aparece aqui. O país se tornou independente com esse nome em 1980, o que estreita a combinação para mais ou menos 1980–84.",
    "Zaire was the name of today’s Democratic Republic of the Congo from 1971 to 1997. It confirms that wider interval.":
      "Zaire foi o nome da atual República Democrática do Congo de 1971 a 1997. Isso confirma esse intervalo mais amplo.",
    "South Sudan is shown as a separate country. It became independent on July 9, 2011, setting a lower bound.":
      "O Sudão do Sul aparece como país separado. Ele se tornou independente em 9 de julho de 2011, o que dá um limite inferior.",
    "Swaziland is still labeled with its old name. It became Eswatini on April 19, 2018, setting an upper bound. Together those clues suggest roughly 2011–18.":
      "A Suazilândia ainda aparece com o nome antigo. Ela virou Essuatíni em 19 de abril de 2018, o que dá um limite superior. Juntas, essas pistas sugerem mais ou menos 2011–18.",
    "Macedonia has not yet become North Macedonia. The new name took effect in February 2019.":
      "A Macedônia ainda não virou Macedônia do Norte. O novo nome passou a valer em fevereiro de 2019.",
    // Flag News sources (shown under each story)
    "AP (via WJLA)": "AP (via WJLA)",
    "Alwihda Info (French)": "Alwihda Info (em francês)",
    "Banque des Territoires (French)": "Banque des Territoires (em francês)",
    "Constitutional Declaration, Article 6": "Declaração Constitucional, artigo 6",
    "El Heraldo (Spanish)": "El Heraldo (em espanhol)",
    "El Heraldo: the September 2026 bill (Spanish)": "El Heraldo: o projeto de lei de setembro de 2026 (em espanhol)",
    "Estrategia y Negocios (Spanish)": "Estrategia y Negocios (em espanhol)",
    "French Senate: the bill (French)": "Senado da França: o projeto de lei (em francês)",
    "La Prensa (Spanish)": "La Prensa (em espanhol)",
    "Le360 Afrique (French)": "Le360 Afrique (em francês)",
    // ── Codex: what each former state was (data/stateLines.ts; CodexParts → stateLine) ──
    "Adriatic maritime republic": "República marítima do Adriático",
    "Afghan emirate": "Emirado afegão",
    "Afghan kingdom": "Reino afegão",
    "Afghan principality": "Principado afegão",
    "Albanian military alliance": "Aliança militar albanesa",
    "Alpine confederation": "Confederação alpina",
    "Alpine county": "Condado alpino",
    "Alpine duchy": "Ducado alpino",
    "Anarchist territory in Ukraine": "Território anarquista na Ucrânia",
    "Andean Indigenous flag": "Bandeira indígena andina",
    "Anglo-French condominium in the Pacific": "Condomínio anglo-francês no Pacífico",
    "Arab kingdom": "Reino árabe",
    "Arab socialist republic": "República socialista árabe",
    "Arabian emirate": "Emirado da Arábia",
    "Arabian kingdom": "Reino da Arábia",
    "Arabian sultanate": "Sultanato da Arábia",
    "Autonomous Ottoman island principality": "Principado insular otomano autônomo",
    "Autonomous Ottoman province": "Província otomana autônoma",
    "Autonomous island state": "Estado insular autônomo",
    "Autonomous state in Somalia": "Estado autônomo da Somália",
    "Axis puppet state": "Estado fantoche do Eixo",
    "Balinese kingdom": "Reino balinês",
    "Balkan kingdom": "Reino balcânico",
    "Balkan principality": "Principado balcânico",
    "Baltic duchy": "Ducado báltico",
    "Baltic territory detached from Germany": "Território báltico separado da Alemanha",
    "Banner of Monaco's princely family": "Estandarte da família principesca de Mônaco",
    "Bashkir autonomous state": "Estado autônomo basquir",
    "Berber caliphate": "Califado berbere",
    "Berber republic in northern Morocco": "República berbere do norte do Marrocos",
    "Berber sultanate": "Sultanato berbere",
    "Boer republic": "República bôer",
    "Breakaway Balkan state": "Estado separatista balcânico",
    "Breakaway Central American state": "Estado separatista centro-americano",
    "Breakaway Serb state in Croatia": "Estado sérvio separatista na Croácia",
    "Breakaway confederacy in the United States": "Confederação separatista nos Estados Unidos",
    "Breakaway free cities on the Riviera": "Cidades livres separatistas na Riviera",
    "Breakaway island republic in the Maldives": "República insular separatista nas Maldivas",
    "Breakaway island state in the Comoros": "Estado insular separatista em Comores",
    "Breakaway republic in Brazil": "República separatista no Brasil",
    "Breakaway republic in Mexico": "República separatista no México",
    "Breakaway republic in Moldova": "República separatista na Moldávia",
    "Breakaway republic in Nigeria": "República separatista na Nigéria",
    "Breakaway republic in eastern Indonesia": "República separatista no leste da Indonésia",
    "Breakaway republic in the North Caucasus": "República separatista no Cáucaso do Norte",
    "Breakaway republic in the South Caucasus": "República separatista no Cáucaso do Sul",
    "Breakaway state in Argentina": "Estado separatista na Argentina",
    "Breakaway state in the Congo": "Estado separatista no Congo",
    "Breakaway state proclaimed in Angola": "Estado separatista proclamado em Angola",
    "British Caribbean colony": "Colônia britânica no Caribe",
    "British Caribbean federation": "Federação britânica no Caribe",
    "British client kingdom on Corsica": "Reino cliente britânico na Córsega",
    "British company-ruled territory": "Território governado por uma companhia britânica",
    "British dominion in North America": "Domínio britânico na América do Norte",
    "British dominion in southern Africa": "Domínio britânico no sul da África",
    "British federation in southern Africa": "Federação britânica no sul da África",
    "British protectorate federation in Arabia": "Federação sob protetorado britânico na Arábia",
    "British protectorate in the Horn of Africa": "Protetorado britânico no Chifre da África",
    "British protectorate in the Ionian Sea": "Protetorado britânico no mar Jônico",
    "British-Egyptian condominium": "Condomínio anglo-egípcio",
    "British-protected Arab emirate": "Emirado árabe sob proteção britânica",
    "British-protected Gulf sheikhdom": "Xeicado do Golfo sob proteção britânica",
    "British-protected Gulf sheikhdoms": "Xeicados do Golfo sob proteção britânica",
    "Burmese dynasty": "Dinastia birmanesa",
    "Byzantine successor empire": "Império sucessor de Bizâncio",
    "Cambodian republic": "República cambojana",
    "Caribbean republic": "República caribenha",
    "Caribbean state": "Estado caribenho",
    "Catholic order with sovereign status": "Ordem católica com status soberano",
    "Central African empire": "Império da África Central",
    "Central African kingdom": "Reino da África Central",
    "Central African republic": "República da África Central",
    "Central African state under Mobutu": "Estado da África Central sob Mobutu",
    "Central American federation": "Federação centro-americana",
    "Central Asian emirate": "Emirado da Ásia Central",
    "Central Asian empire": "Império da Ásia Central",
    "Central Asian khanate": "Canato da Ásia Central",
    "Central European empire": "Império da Europa Central",
    "Central European kingdom": "Reino da Europa Central",
    "Central European republic": "República da Europa Central",
    "Chinese republic on Borneo": "República chinesa em Bornéu",
    "Colombian federal state": "Estado federal colombiano",
    "Communist Central African state": "Estado comunista da África Central",
    "Communist German state": "Estado alemão comunista",
    "Communist Hungarian state": "Estado húngaro comunista",
    "Communist Mongolian state": "Estado mongol comunista",
    "Communist Polish state": "Estado polonês comunista",
    "Communist West African state": "Estado comunista da África Ocidental",
    "Communist superpower": "Superpotência comunista",
    "Cossack republic": "República cossaca",
    "Cossack state in Ukraine": "Estado cossaco na Ucrânia",
    "Danish lands, ceded to Sweden": "Terras dinamarquesas, cedidas à Suécia",
    "Danubian principality": "Principado do Danúbio",
    "Deccan sultanate": "Sultanato do Decão",
    "Duchy between France and Germany": "Ducado entre a França e a Alemanha",
    "Dutch city": "Cidade holandesa",
    "Dutch colony in Brazil": "Colônia holandesa no Brasil",
    "Dutch republic": "República holandesa",
    "Dutch trading company": "Companhia de comércio holandesa",
    "Early Chinese republic": "Primeira república chinesa",
    "Early flag of the United States": "Primeira bandeira dos Estados Unidos",
    "East African coastal sultanate": "Sultanato costeiro da África Oriental",
    "East African empire": "Império da África Oriental",
    "East African island sultanate": "Sultanato insular da África Oriental",
    "East African republic, joined Tanzania": "República da África Oriental, unida à Tanzânia",
    "Eastern European union": "União da Europa Oriental",
    "Eastern Roman empire": "Império Romano do Oriente",
    "Egyptian and Syrian sultanate": "Sultanato do Egito e da Síria",
    "Emirate in the Horn of Africa": "Emirado do Chifre da África",
    "Empire in the Punjab": "Império no Punjab",
    "Empire spanning three continents": "Império em três continentes",
    "English republic": "República inglesa",
    "English-ruled lordship in Ireland": "Senhorio inglês na Irlanda",
    "Eurasian empire": "Império eurasiático",
    "European kingdom": "Reino europeu",
    "Federal state in Indonesia": "Estado federado da Indonésia",
    "Fijian confederacy": "Confederação fijiana",
    "Fijian kingdom": "Reino fijiano",
    "First flag of Bolivia": "Primeira bandeira da Bolívia",
    "First flag of Tonga": "Primeira bandeira de Tonga",
    "Flag of an Indigenous people of Japan": "Bandeira de um povo indígena do Japão",
    "Flag of the Spanish Empire": "Bandeira do Império Espanhol",
    "Former flag of Chile": "Antiga bandeira do Chile",
    "Former flag of Ghana": "Antiga bandeira de Gana",
    "Former flag of a U.S. state": "Antiga bandeira de um estado dos EUA",
    "Former name of Thailand's kingdom": "Antigo nome do reino da Tailândia",
    "Free city under League of Nations protection": "Cidade livre sob proteção da Liga das Nações",
    "Free city under joint protection": "Cidade livre sob proteção conjunta",
    "Free territory under UN protection": "Território livre sob proteção da ONU",
    "French island territory": "Território insular francês",
    "French protectorate in Germany": "Protetorado francês na Alemanha",
    "Georgian principality": "Principado georgiano",
    "German client state in the Baltics": "Estado satélite alemão no Báltico",
    "German duchy": "Ducado alemão",
    "German electorate": "Eleitorado alemão",
    "German empire": "Império alemão",
    "German free city": "Cidade livre alemã",
    "German grand duchy": "Grão-ducado alemão",
    "German kingdom": "Reino alemão",
    "German principality": "Principado alemão",
    "German republic": "República alemã",
    "Greek kingdom": "Reino grego",
    "Habsburg county": "Condado dos Habsburgos",
    "Habsburg crown land": "Terra da Coroa dos Habsburgos",
    "Habsburg duchy": "Ducado dos Habsburgos",
    "Hanseatic city-state": "Cidade-estado hanseática",
    "Hanseatic city-state, today a German state": "Cidade-estado hanseática, hoje um estado alemão",
    "Himalayan kingdom": "Reino do Himalaia",
    "Himalayan kingdom, joined India": "Reino do Himalaia, unido à Índia",
    "Himalayan state, de facto independent": "Estado do Himalaia, independente de fato",
    "Horn of Africa sultanate": "Sultanato do Chifre da África",
    "Iberian principality": "Principado ibérico",
    "Iberian union of kingdoms": "União ibérica de reinos",
    "Imperial Japanese state": "Estado imperial japonês",
    "Indian empire": "Império indiano",
    "Indian kingdom": "Reino indiano",
    "Indian sultanate": "Sultanato indiano",
    "Indigenous breakaway state in Siberia": "Estado indígena separatista na Sibéria",
    "Indigenous confederacy in North America": "Confederação indígena da América do Norte",
    "Ionian island republic": "República insular jônica",
    "Iranian monarchy": "Monarquia iraniana",
    "Irish Catholic rebel government": "Governo rebelde católico irlandês",
    "Irish kingdom under the English crown": "Reino irlandês sob a coroa inglesa",
    "Islamic caliphate": "Califado islâmico",
    "Islamic state in Sudan": "Estado islâmico no Sudão",
    "Islamic state in the North Caucasus": "Estado islâmico no Cáucaso do Norte",
    "Island kingdom, now part of Japan": "Reino insular, hoje parte do Japão",
    "Island republic in the Mediterranean": "República insular no Mediterrâneo",
    "Italian city-state": "Cidade-estado italiana",
    "Italian duchy": "Ducado italiano",
    "Italian grand duchy": "Grão-ducado italiano",
    "Italian kingdom": "Reino italiano",
    "Italian maritime republic": "República marítima italiana",
    "Italian marquisate": "Marquesado italiano",
    "Italian state ruled by the pope": "Estado italiano governado pelo papa",
    "Japanese military government": "Governo militar japonês",
    "Japanese puppet state in Inner Mongolia": "Estado fantoche japonês na Mongólia Interior",
    "Japanese puppet state in Manchuria": "Estado fantoche japonês na Manchúria",
    "Japanese puppet state in Southeast Asia": "Estado fantoche japonês no Sudeste Asiático",
    "Japanese-backed Indian government in exile": "Governo indiano no exílio apoiado pelo Japão",
    "Javanese empire": "Império javanês",
    "Javanese sultanate": "Sultanato javanês",
    "Khmer Rouge state": "Estado do Khmer Vermelho",
    "Kingdom in Britain": "Reino da Grã-Bretanha",
    "Kingdom in highland Madagascar": "Reino do planalto de Madagascar",
    "Kingdom on Borneo ruled by British rajahs": "Reino em Bornéu governado por rajás britânicos",
    "Korean government in exile": "Governo coreano no exílio",
    "Korean kingdom": "Reino coreano",
    "Lao kingdom": "Reino laosiano",
    "Last Korean monarchy": "Última monarquia coreana",
    "Last Muslim state in Iberia": "Último Estado muçulmano da Península Ibérica",
    "Last imperial dynasty of China": "Última dinastia imperial da China",
    "League of German states": "Liga de Estados alemães",
    "Libyan state under Gaddafi": "Estado líbio sob Kadafi",
    "Malay sultanate": "Sultanato malaio",
    "Malay sultanate, now a state of Malaysia": "Sultanato malaio, hoje um estado da Malásia",
    "Medieval Breton duchy": "Ducado bretão medieval",
    "Medieval Celtic kingdom": "Reino celta medieval",
    "Medieval French county": "Condado francês medieval",
    "Medieval French duchy": "Ducado francês medieval",
    "Medieval Georgian kingdom": "Reino georgiano medieval",
    "Medieval Iberian kingdom": "Reino ibérico medieval",
    "Medieval Korean kingdom": "Reino coreano medieval",
    "Medieval Scandinavian kingdom": "Reino escandinavo medieval",
    "Medieval Serbian state": "Estado sérvio medieval",
    "Medieval Welsh kingdom": "Reino galês medieval",
    "Medieval ecclesiastical state": "Estado eclesiástico medieval",
    "Medieval island kingdom": "Reino insular medieval",
    "Mexican federal republic": "República federal mexicana",
    "Mongol dynasty in China": "Dinastia mongol na China",
    "Mongol khanate": "Canato mongol",
    "Mongolian theocratic monarchy": "Monarquia teocrática mongol",
    "Muslim rebel movement in Central Asia": "Movimento rebelde muçulmano na Ásia Central",
    "Napoleon's island principality": "Principado insular de Napoleão",
    "Napoleonic client republic": "República satélite napoleônica",
    "Napoleonic client republic in Italy": "República satélite napoleônica na Itália",
    "Napoleonic client state in Germany": "Estado satélite napoleônico na Alemanha",
    "Napoleonic client state in Italy": "Estado satélite napoleônico na Itália",
    "Napoleonic client state in Poland": "Estado satélite napoleônico na Polônia",
    "Native American nation": "Nação indígena norte-americana",
    "Native American state in Florida": "Estado indígena na Flórida",
    "Nazi dictatorship": "Ditadura nazista",
    "Neutral territory in Europe": "Território neutro na Europa",
    "North African dynasty": "Dinastia norte-africana",
    "North African kingdom": "Reino norte-africano",
    "North African republic": "República norte-africana",
    "North African sultanate": "Sultanato norte-africano",
    "North American republic": "República norte-americana",
    "North American republic, joined the United States": "República norte-americana, unida aos Estados Unidos",
    "Ottoman province": "Província otomana",
    "Ottoman vassal principality": "Principado vassalo otomano",
    "Ottoman vassal state": "Estado vassalo otomano",
    "Pacific island kingdom": "Reino insular do Pacífico",
    "Papal enclave in France": "Enclave papal na França",
    "Partisan republic in Ukraine": "República partisana na Ucrânia",
    "Persian empire": "Império persa",
    "Peru under San Martín": "Peru sob San Martín",
    "Philippine revolutionary society": "Sociedade revolucionária filipina",
    "Philippine sultanate": "Sultanato filipino",
    "Polish client state": "Estado satélite polonês",
    "Polynesian island kingdom": "Reino insular polinésio",
    "Portuguese kingdom": "Reino português",
    "Princely state in India": "Estado principesco da Índia",
    "Princely state in Pakistan": "Estado principesco do Paquistão",
    "Proposed Greek republic on the Black Sea": "Projeto de república grega no mar Negro",
    "Proposed U.S. state": "Projeto de estado dos EUA",
    "Province of Portugal and then Brazil": "Província de Portugal e depois do Brasil",
    "Rebel Irish republic": "República rebelde irlandesa",
    "Rebel kingdom in China": "Reino rebelde na China",
    "Rebel movement in British North America": "Movimento rebelde na América do Norte britânica",
    "Rebel republic in British North America": "República rebelde na América do Norte britânica",
    "Revolutionary society in British America": "Sociedade revolucionária na América britânica",
    "Self-declared republic in the Horn of Africa": "República autoproclamada no Chifre da África",
    "Self-governing South African homeland": "Bantustão autônomo da África do Sul",
    "Self-governing microstate": "Microestado autônomo",
    "Self-governing state in French West Africa": "Estado autônomo da África Ocidental Francesa",
    "Seljuk Turkish sultanate": "Sultanato seljúcida",
    "Separatist movement in southern Thailand": "Movimento separatista do sul da Tailândia",
    "Short-lived Adriatic city-state": "Efêmera cidade-estado do Adriático",
    "Short-lived Afghan rebel emirate": "Efêmero emirado rebelde afegão",
    "Short-lived Balkan principality": "Efêmero principado balcânico",
    "Short-lived Caribbean empire": "Efêmero império caribenho",
    "Short-lived Caribbean republic": "Efêmera república caribenha",
    "Short-lived Central American union": "Efêmera união centro-americana",
    "Short-lived Chinese empire": "Efêmero império chinês",
    "Short-lived European republic": "Efêmera república europeia",
    "Short-lived Finnish kingdom": "Efêmero reino finlandês",
    "Short-lived Ingrian Finnish state": "Efêmero Estado dos finlandeses da Íngria",
    "Short-lived Japanese breakaway republic": "Efêmera república separatista japonesa",
    "Short-lived Karelian state": "Efêmero Estado careliano",
    "Short-lived Kazakh government": "Efêmero governo cazaque",
    "Short-lived Kurdish state": "Efêmero Estado curdo",
    "Short-lived Mexican empire": "Efêmero império mexicano",
    "Short-lived Middle Eastern republic": "Efêmera república do Oriente Médio",
    "Short-lived North African emirate": "Efêmero emirado norte-africano",
    "Short-lived North American republic": "Efêmera república norte-americana",
    "Short-lived Philippine republic": "Efêmera república filipina",
    "Short-lived South American republic": "Efêmera república sul-americana",
    "Short-lived Soviet government": "Efêmero governo soviético",
    "Short-lived Soviet republic": "Efêmera república soviética",
    "Short-lived West African federation": "Efêmera federação da África Ocidental",
    "Short-lived anti-Bolshevik government": "Efêmero governo antibolchevique",
    "Short-lived anti-Bolshevik state in Siberia": "Efêmero Estado antibolchevique na Sibéria",
    "Short-lived breakaway republic in Papua New Guinea": "Efêmera república separatista em Papua-Nova Guiné",
    "Short-lived breakaway state in Mali": "Efêmero Estado separatista no Mali",
    "Short-lived breakaway state in Nigeria": "Efêmero Estado separatista na Nigéria",
    "Short-lived communist state": "Efêmero Estado comunista",
    "Short-lived confederation in the Low Countries": "Efêmera confederação nos Países Baixos",
    "Short-lived filibuster republic in Mexico": "Efêmera república flibusteira no México",
    "Short-lived island kingdom": "Efêmero reino insular",
    "Short-lived island republic off Sardinia": "Efêmera república insular perto da Sardenha",
    "Short-lived island republic, joined Tanzania": "Efêmera república insular, unida à Tanzânia",
    "Short-lived island state in the South Atlantic": "Efêmero Estado insular do Atlântico Sul",
    "Short-lived kingdom in Indochina": "Efêmero reino na Indochina",
    "Short-lived republic on Taiwan": "Efêmera república em Taiwan",
    "Short-lived self-governing commune in the Pacific": "Efêmera comuna autônoma no Pacífico",
    "Short-lived state in the Caucasus": "Efêmero Estado do Cáucaso",
    "Short-lived union of Arab kingdoms": "Efêmera união de reinos árabes",
    "Short-lived unrecognized state in southern Africa": "Efêmero Estado não reconhecido no sul da África",
    "Socialist Balkan federation": "Federação socialista balcânica",
    "Somali resistance state": "Estado da resistência somali",
    "South Africa under apartheid": "África do Sul sob o apartheid",
    "South African homeland, nominally independent": "Bantustão sul-africano, nominalmente independente",
    "South American confederation": "Confederação sul-americana",
    "South American empire": "Império sul-americano",
    "South American independent state": "Estado independente sul-americano",
    "South American republic": "República sul-americana",
    "Southeast Asian empire": "Império do Sudeste Asiático",
    "Southeast Asian republic": "República do Sudeste Asiático",
    "Southern Italian kingdom": "Reino do sul da Itália",
    "Soviet buffer state in the Russian Far East": "Estado-tampão soviético no Extremo Oriente russo",
    "Soviet republic": "República soviética",
    "Soviet satellite state in Central Asia": "Estado satélite soviético na Ásia Central",
    "Spanish republic": "República espanhola",
    "Spice Islands sultanate": "Sultanato das ilhas das Especiarias",
    "Sri Lankan kingdom": "Reino do Sri Lanka",
    "Sultanate in Sumatra": "Sultanato de Sumatra",
    "Sultanate on Borneo": "Sultanato de Bornéu",
    "Sultanate on Sulawesi": "Sultanato de Celebes",
    "Swiss city-republic": "Cidade-república suíça",
    "Tatar khanate": "Canato tártaro",
    "Tiny island kingdom off Sardinia": "Minúsculo reino insular perto da Sardenha",
    "Traditional kingdom in Côte d'Ivoire": "Reino tradicional da Costa do Marfim",
    "Traditional kingdom in Uganda": "Reino tradicional de Uganda",
    "Turkoman tribal confederation": "Confederação tribal turcomana",
    "UN trust territory in the Pacific": "Território sob tutela da ONU no Pacífico",
    "Ukrainian settlement in the Russian Far East": "Assentamento ucraniano no Extremo Oriente russo",
    "Union of Arab states": "União de Estados árabes",
    "Union of Egypt and Syria": "União do Egito e da Síria",
    "Union of Spain and Portugal": "União de Espanha e Portugal",
    "Union of the Scandinavian kingdoms": "União dos reinos escandinavos",
    "Unrecognized kingdom in South America": "Reino não reconhecido na América do Sul",
    "Unrecognized micronation in the South Atlantic": "Micronação não reconhecida no Atlântico Sul",
    "Unrecognized republic in South America": "República não reconhecida na América do Sul",
    "Unrecognized state in southern Africa": "Estado não reconhecido no sul da África",
    "Uruguayan independence fighters": "Combatentes pela independência uruguaia",
    "Uyghur republic in Central Asia": "República uigur na Ásia Central",
    "Venetian crusader duchy in the Aegean": "Ducado cruzado veneziano no Egeu",
    "Village republic in Lithuania": "República de aldeia na Lituânia",
    "West African empire": "Império da África Ocidental",
    "West African kingdom": "Reino da África Ocidental",
    "West African republic": "República da África Ocidental",
    "West African republic, joined Liberia": "República da África Ocidental, unida à Libéria",

    // ── Codex: Flag Proposals, each proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail) ──
    "Proposed as a new flag for New Zealand before the 2015–2016 referendums":
      "Proposta como nova bandeira da Nova Zelândia antes dos referendos de 2015–2016",
    "On the longlist of 40 for New Zealand's 2015 flag referendum":
      "Na pré-seleção de 40 designs para o referendo da bandeira da Nova Zelândia de 2015",
    "Added to New Zealand's first flag referendum in 2015 after a petition":
      "Incluída no primeiro referendo da bandeira da Nova Zelândia em 2015 após uma petição",
    "A joke entry in New Zealand's 2015 flag search that became an internet favorite":
      "Uma proposta de brincadeira na busca por uma nova bandeira da Nova Zelândia em 2015 que virou favorita na internet",
    "One of the five designs in New Zealand's first flag referendum, in 2015":
      "Um dos cinco designs do primeiro referendo da bandeira da Nova Zelândia, em 2015",
    "Won New Zealand's first flag referendum in 2015, then lost to the current flag in 2016, 43% to 57%":
      "Venceu o primeiro referendo da bandeira da Nova Zelândia em 2015 e perdeu para a bandeira atual em 2016, por 43% a 57%",
    "Proposed for Canada before the Maple Leaf flag was adopted in 1965":
      "Proposta para o Canadá antes da adoção da bandeira da folha de bordo em 1965",
    "Won the newspaper La Presse's 1926 contest for a Canadian flag":
      "Venceu o concurso do jornal La Presse de 1926 para uma bandeira canadense",
    "Won a 1963 flag contest run by the magazines Weekend and Canadian Art":
      "Venceu um concurso de bandeiras de 1963 das revistas Weekend e Canadian Art",
    "Proposed during Canada's Great Flag Debate of 1964":
      "Proposta durante o grande debate da bandeira do Canadá, em 1964",
    "Prime Minister Lester B. Pearson's first choice in the Great Flag Debate of 1964":
      "A preferida do primeiro-ministro Lester B. Pearson no grande debate da bandeira de 1964",
    "A finalist of the parliamentary flag committee in 1964":
      "Finalista do comitê parlamentar da bandeira em 1964",
    "Today's flag with blue bars added for French Canada":
      "A bandeira atual com faixas azuis acrescentadas pelo Canadá francófono",
    "From the Melbourne Herald's flag contest of 1900, before Federation":
      "Do concurso de bandeiras do Melbourne Herald de 1900, antes da Federação",
    "An entry in the 1901 Federal Flag Design Competition":
      "Uma proposta do concurso federal de design de bandeira de 1901",
    "Proposed in Australia's debate over a flag without the Union Jack":
      "Proposta no debate australiano sobre uma bandeira sem a Union Jack",
    "A finalist in The Daily Telegraph's flag contest of 1982":
      "Finalista do concurso de bandeiras do The Daily Telegraph de 1982",
    "From The Advertiser's flag contest of 1992":
      "Do concurso de bandeiras do The Advertiser de 1992",
    "From A Current Affair's flag contest of 1993":
      "Do concurso de bandeiras do programa A Current Affair de 1993",
    "One of 23 designs shortlisted for a new Fijian flag in 2015; the change was dropped in 2016":
      "Um dos 23 designs pré-selecionados para uma nova bandeira de Fiji em 2015; a troca foi abandonada em 2016",
    "Proposed in the dispute of 1925–1928 over South Africa's first national flag":
      "Proposta na disputa de 1925–1928 sobre a primeira bandeira nacional da África do Sul",
    "A 1965 design with a springbok and a protea":
      "Um design de 1965 com um springbok e uma protea",
    "On the 1993 shortlist of the Commission on National Symbols":
      "Na lista final de 1993 da Comissão de Símbolos Nacionais",
    "Rejected in February 1994, weeks before today's flag was chosen":
      "Rejeitada em fevereiro de 1994, semanas antes da escolha da bandeira atual",
    "Put forward by the African National Congress in 1994":
      "Apresentada pelo Congresso Nacional Africano em 1994",
    "Unveiled for the new Iraq in 2004, then dropped after wide criticism":
      "Apresentada para o novo Iraque em 2004 e abandonada após muitas críticas",
    "Proposed in 2008, when Iraq was replacing its flag":
      "Proposta em 2008, quando o Iraque substituía sua bandeira",
    "One of the designs weighed in 1949, when South Korea fixed the form of its flag":
      "Um dos designs avaliados em 1949, quando a Coreia do Sul fixou a forma de sua bandeira",
    "Sent to The Irish Times by an unnamed reader":
      "Enviada ao The Irish Times por um leitor anônimo",
    "Sent to Éamon de Valera, adding a cross for Ireland's Christian faith":
      "Enviada a Éamon de Valera, com uma cruz pela fé cristã da Irlanda",
    "Printed in The Drogheda Independent":
      "Publicada no The Drogheda Independent",
    "Designed for a communist Ireland":
      "Criada para uma Irlanda comunista",
    "One of the designs drawn up in 1604 for a flag joining England and Scotland":
      "Um dos designs de 1604 para uma bandeira que unisse Inglaterra e Escócia",
    "Proposed in 1801 to bring Ireland into the Union Flag":
      "Proposta em 1801 para incluir a Irlanda na Union Jack",
    "A tricolour for a British republic":
      "Uma tricolor para uma república britânica",
    "Proposed in 2007 to add the Welsh dragon to the Union Flag":
      "Proposta em 2007 para acrescentar o dragão galês à Union Jack",
    "Drawn up for a United Kingdom without Scotland, before the 2014 referendum":
      "Pensada para um Reino Unido sem a Escócia, antes do referendo de 2014",
    "Proposed during the Weimar Republic's dispute over the national flag":
      "Proposta durante a disputa da República de Weimar sobre a bandeira nacional",
    "Josef Wirmer's design, put forward for West Germany in 1948":
      "O design de Josef Wirmer, apresentado para a Alemanha Ocidental em 1948",
    "Proposed in 1948 for the new West German state":
      "Proposta em 1948 para o novo Estado da Alemanha Ocidental",
    "Theodor Herzl's flag, described in his book The Jewish State (1896)":
      "A bandeira de Theodor Herzl, descrita em seu livro O Estado Judeu (1896)",
    "Entered in the 1948 contest for Israel's flag":
      "Inscrita no concurso de 1948 para a bandeira de Israel",
    "Proposed in 1814–1815, as Norway sought a flag of its own":
      "Proposta em 1814–1815, quando a Noruega buscava uma bandeira própria",
    "Proposed to the Storting in 1821, when Norway chose its flag":
      "Apresentada ao Storting em 1821, quando a Noruega escolheu sua bandeira",
    "A Norwegian flag without the Christian cross, proposed in 2014":
      "Uma bandeira norueguesa sem a cruz cristã, proposta em 2014",
    "Proposed before Iceland adopted its flag in 1915":
      "Proposta antes de a Islândia adotar sua bandeira em 1915",
    "Independent Jamaica's first design, dropped in 1962 for looking too like Tanganyika's flag":
      "O primeiro design da Jamaica independente, descartado em 1962 por se parecer demais com a bandeira de Tanganica",
    "Proposed for Jamaica's independence in 1962":
      "Proposta para a independência da Jamaica em 1962",
    "One of the designs offered for Bosnia and Herzegovina in 1997":
      "Um dos designs apresentados para a Bósnia e Herzegovina em 1997",
    "Put forward by High Representative Carlos Westendorp in 1997":
      "Apresentada pelo alto representante Carlos Westendorp em 1997",
    "Entered in the 2008 contest for Kosovo's flag":
      "Inscrita no concurso de 2008 para a bandeira do Kosovo",
    "A proposed change to the Philippine flag, never made":
      "Uma mudança proposta na bandeira filipina, nunca feita",
    "Sent in by the public in 1991, after independence":
      "Enviada pelo público em 1991, após a independência",
    "Lost the 1995 referendum to a design based on the Soviet-era flag":
      "Perdeu o referendo de 1995 para um design baseado na bandeira da era soviética",
    "The British colonial government's design for independent Cyprus, turned down in 1959":
      "O design do governo colonial britânico para o Chipre independente, rejeitado em 1959",
    "For the United Cyprus Republic of the 2004 Annan Plan, which voters rejected":
      "Para a República Unida de Chipre do Plano Annan de 2004, rejeitado pelos eleitores",
    "Today's design with the gold and aquamarine swapped; the Bahamas kept its own":
      "O design atual com o dourado e o água-marinha trocados; as Bahamas mantiveram o seu",
    "Lord Mountbatten's 1947 suggestion, with the Union Jack in the corner; India turned it down":
      "A sugestão de lorde Mountbatten de 1947, com a Union Jack no canto; a Índia a recusou",
    "Mao Zedong's first choice in 1949, dropped after criticism of its yellow stripe":
      "A primeira escolha de Mao Zedong em 1949, descartada após críticas à sua faixa amarela",
    "Zeng Liansong's design, the basis of China's flag":
      "O design de Zeng Liansong, base da bandeira da China",
    "International orange to stand out on the ice, with the emblem at the hoist so a wind-frayed flag keeps it":
      "Laranja internacional para se destacar no gelo, com o emblema junto ao mastro para que uma bandeira desfiada pelo vento o mantenha",
    "A white map of the continent on blue, inspired by the Antarctic Treaty emblem":
      "Um mapa branco do continente sobre azul, inspirado no emblema do Tratado da Antártida",
    "Navy and white, with a white peak whose shadow forms a compass arrow pointing south":
      "Azul-marinho e branco, com um pico branco cuja sombra forma uma seta de bússola apontando para o sul",
    "Bartram's 2024 redesign: the continent in multicolored dots, for the microplastics in Antarctica":
      "O redesenho de Bartram de 2024: o continente em pontos coloridos, pelos microplásticos na Antártica",
    // ── Codex: Greek Life, each organization's line, its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail) ──
    "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South":
      "Fundada em 1856 na University of Alabama; a única fraternidade nacional fundada no Sul antes da Guerra Civil",
    "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon":
      "Fundada em 1855 na Miami University por membros que se separaram da Delta Kappa Epsilon",
    "Founded at the University of Virginia in 1868; known as PIKE":
      "Fundada em 1868 na University of Virginia; conhecida como PIKE",
    "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp":
      "Fundada em 1901 no Richmond College, hoje University of Richmond; conhecida como SigEp",
    "Founded at the University of Virginia in 1869; one of the largest fraternities":
      "Fundada em 1869 na University of Virginia; uma das maiores fraternidades",
    "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad":
      "Fundada em 1865 no Virginia Military Institute; parte da Lexington Triad",
    "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad":
      "Fundada em 1869 no Virginia Military Institute; parte da Lexington Triad",
    "Founded at Boston University in 1909; the third-largest fraternity by members initiated":
      "Fundada em 1909 na Boston University; a terceira maior fraternidade em membros iniciados",
    "Founded at Miami University in 1848; part of the Miami Triad":
      "Fundada em 1848 na Miami University; parte da Miami Triad",
    "Founded at Miami University in 1839; the oldest of the Miami Triad":
      "Fundada em 1839 na Miami University; a mais antiga da Miami Triad",
    "Founded at Bethany College, then in Virginia, in 1858":
      "Fundada em 1858 no Bethany College, então na Virgínia",
    "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI":
      "Fundada em 1848 no Jefferson College, Pensilvânia; conhecida como FIJI",
    "Founded at Norwich University, then in Norwich, Vermont, in 1856":
      "Fundada em 1856 na Norwich University, então em Norwich, Vermont",
    "Founded at the College of Charleston in 1904":
      "Fundada em 1904 no College of Charleston",
    "Founded at Washington College, now Washington and Lee University, in 1865":
      "Fundada em 1865 no Washington College, hoje Washington and Lee University",
    "Founded at the City College of New York in 1899, open to men of every faith":
      "Fundada em 1899 no City College of New York, aberta a homens de todas as religiões",
    "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo":
      "Fundada em 1852 no Jefferson College, Pensilvânia; uma das metades do Jefferson Duo",
    "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States":
      "Fundada em 1845 em Yale; a décima fraternidade social mais antiga dos Estados Unidos",
    "Founded at Illinois Wesleyan University in 1899; known as Teke":
      "Fundada em 1899 na Illinois Wesleyan University; conhecida como Teke",
    "Founded at the City College of New York in 1898; the first Jewish fraternity":
      "Fundada em 1898 no City College of New York; a primeira fraternidade judaica",
    "Founded at New York University in 1913, on Jewish principles":
      "Fundada em 1913 na New York University, com base em princípios judaicos",
    "Founded at Cornell University in 1890 as a fraternity for law students":
      "Fundada em 1890 na Cornell University como fraternidade de estudantes de Direito",
    "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity":
      "Fundada em 1834 no Williams College; a sexta fraternidade masculina de letras gregas mais antiga",
    "Founded at the University of Pennsylvania in 1850; its members are called Skulls":
      "Fundada em 1850 na University of Pennsylvania; seus membros são chamados de Skulls",
    "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873":
      "Fundada em 1873 no Massachusetts Agricultural College, hoje UMass Amherst",
    "Founded at Vincennes University, Indiana, in 1897":
      "Fundada em 1897 na Vincennes University, Indiana",
    "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War":
      "Fundada em 1864 no Rensselaer Polytechnic Institute; a única fraternidade fundada durante a Guerra Civil",
    "Founded at the University of Michigan in 1904 by undergraduate Freemasons":
      "Fundada em 1904 na University of Michigan por estudantes maçons",
    "Founded at Ohio State University in 1904; a fraternity for agriculture":
      "Fundada em 1904 na Ohio State University; uma fraternidade voltada à agricultura",
    "Founded at Union College, New York, in 1841":
      "Fundada em 1841 no Union College, Nova York",
    "Founded at Yale in 1844; its flags have been to the North Pole and the Moon":
      "Fundada em 1844 em Yale; suas bandeiras já foram ao Polo Norte e à Lua",
    "Founded at Union College, New York, in 1833":
      "Fundada em 1833 no Union College, Nova York",
    "Founded at the University of Central Missouri in 1920 by friends who had served in World War I":
      "Fundada em 1920 na University of Central Missouri por amigos que serviram na Primeira Guerra Mundial",
    "Founded at the University of Illinois in 1907, for students of engineering and the sciences":
      "Fundada em 1907 na University of Illinois, para estudantes de engenharia e ciências",
    "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference":
      "Fundada em 1847 na New York University; membro fundador da North American Interfraternity Conference",
    "Founded at the University of Missouri in 1905":
      "Fundada em 1905 na University of Missouri",
    "Founded at Hamilton College, New York, in 1832 as a literary society":
      "Fundada em 1832 no Hamilton College, Nova York, como sociedade literária",
    "Founded at the City College of New York in 1909; known as Sammy":
      "Fundada em 1909 no City College of New York; conhecida como Sammy",
    "Founded at Cornell University in 1906; the first intercollegiate Black fraternity":
      "Fundada em 1906 na Cornell University; a primeira fraternidade negra intercolegial",
    "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine":
      "Fundada em 1911 na Indiana University; uma fraternidade historicamente negra das Divine Nine",
    "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council":
      "Fundada em 1911 na Howard University; membro fundador do National Pan-Hellenic Council",
    "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine":
      "Fundada em 1914 na Howard University; uma fraternidade historicamente negra das Divine Nine",
    "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine":
      "Fundada em 1963 no Morgan State College, Baltimore; a mais jovem das Divine Nine",
    "Founded at UCLA in 1981; the largest Asian American interest fraternity":
      "Fundada em 1981 na UCLA; a maior fraternidade de interesse asiático-americano",
    "Founded at Kean College, New Jersey, in 1975; a Latino fraternity":
      "Fundada em 1975 no Kean College, Nova Jersey; uma fraternidade latina",
    "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots":
      "Fundada em 1986 na University of Iowa; uma fraternidade multicultural de raízes latinas",
    "Founded at Cornell University in 1982; known as La Unidad Latina":
      "Fundada em 1982 na Cornell University; conhecida como La Unidad Latina",
    "Drawn by Globalio from the organization’s flag":
      "Desenhada pelo Globalio a partir da bandeira da organização",
    "Founded at Texas Tech University in 1987; a multicultural fraternity":
      "Fundada em 1987 na Texas Tech University; uma fraternidade multicultural",
    "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members":
      "Fundada em 1919 no Oklahoma A&M College, hoje Oklahoma State University; a fraternidade honorária dos membros de bandas universitárias",
    "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts":
      "Fundada em 1999 na Universidade de Dayton; uma fraternidade para Eagle Scouts",
    "Founded at DePauw University, Indiana, in 1885":
      "Fundada em 1885 na DePauw University, Indiana",
    "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women":
      "Fundada em 1851 no Wesleyan College, Geórgia; a mais antiga sociedade secreta feminina",
    "Founded at Barnard College in 1909 by seven Jewish students":
      "Fundada em 1909 no Barnard College por sete estudantes judias",
    "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad":
      "Fundada em 1904 na Syracuse University; a mais jovem da Syracuse Triad",
    "Founded at Barnard College, New York, in 1897":
      "Fundada em 1897 no Barnard College, Nova York",
    "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast":
      "Fundada em 1872 na Syracuse University; a primeira fraternidade feminina do Nordeste dos EUA",
    "Founded at what is now Longwood University, Virginia, in 1901":
      "Fundada em 1901 na atual Longwood University, Virgínia",
    "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899":
      "Fundada em 1899 no Michigan State Normal College, hoje Eastern Michigan University",
    "Founded at Lombard College, Illinois, in 1893":
      "Fundada em 1893 no Lombard College, Illinois",
    "Founded at the University of Arkansas in 1895; the largest women's fraternity":
      "Fundada em 1895 na University of Arkansas; a maior fraternidade feminina",
    "Founded at Boston University in 1888; known as Tri Delta":
      "Fundada em 1888 na Boston University; conhecida como Tri Delta",
    "Founded at the Lewis School in Oxford, Mississippi, in 1873":
      "Fundada em 1873 na Lewis School, em Oxford, Mississippi",
    "Founded at New York University Law School in 1917":
      "Fundada em 1917 na Faculdade de Direito da New York University",
    "Founded at Miami University in 1902":
      "Fundada em 1902 na Miami University",
    "Founded at Syracuse University in 1874; the first to call itself a sorority":
      "Fundada em 1874 na Syracuse University; a primeira a se chamar de sorority",
    "Founded at DePauw University in 1870; the first Greek-letter fraternity for women":
      "Fundada em 1870 na DePauw University; a primeira fraternidade de letras gregas para mulheres",
    "Founded at what is now Longwood University, Virginia, in 1897":
      "Fundada em 1897 na atual Longwood University, Virgínia",
    "Founded at Monmouth College, Illinois, in 1870":
      "Fundada em 1870 no Monmouth College, Illinois",
    "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society":
      "Fundada em 1852 no Wesleyan College, Geórgia, como Philomathean Society",
    "Founded at Hunter College in 1913; the first nonsectarian sorority":
      "Fundada em 1913 no Hunter College; a primeira sororidade não confessional",
    "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis":
      "Fundada em 1867 no Monmouth College, Illinois, como I.C. Sorosis",
    "Founded at Cornell University in 1917 by Jewish women":
      "Fundada em 1917 na Cornell University por mulheres judias",
    "Founded at Colby College, Maine, in 1874":
      "Fundada em 1874 no Colby College, Maine",
    "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma":
      "Fundada em 1898 na atual Longwood University, Virgínia; conhecida como Tri Sigma",
    "Founded at the University of Michigan in 1912":
      "Fundada em 1912 na University of Michigan",
    "Founded at what is now Longwood University, Virginia, in 1898":
      "Fundada em 1898 na atual Longwood University, Virgínia",
    "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine":
      "Fundada em 1908 na Howard University; uma sororidade historicamente negra das Divine Nine",
    "Founded at Howard University in 1913 by 22 women":
      "Fundada em 1913 na Howard University por 22 mulheres",
    "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine":
      "Fundada em 1920 na Howard University; uma sororidade historicamente negra das Divine Nine",
    "Founded in Indianapolis in 1922 by seven teachers":
      "Fundada em 1922 em Indianápolis por sete professoras",
    "Founded at Kean College, New Jersey, in 1975; the first Latina sorority":
      "Fundada em 1975 no Kean College, Nova Jersey; a primeira sororidade latina",
    "Founded at the University of Iowa in 1990; a multicultural sorority":
      "Fundada em 1990 na University of Iowa; uma sororidade multicultural",
    "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority":
      "Fundada em 1990 na University of California, Berkeley; uma sororidade de interesse asiático-americano",
    "Founded at Texas Tech University in 1987; a Latina service sorority":
      "Fundada em 1987 na Texas Tech University; uma sororidade latina de serviço comunitário",
    "Purple, with a red diagonal band edged in gold and a gold star on the band":
      "Roxa, com uma faixa diagonal vermelha debruada de dourado e uma estrela dourada sobre ela",
    "Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars":
      "Roxa, com uma cruz e um crescente dourados que trazem um escudo verde com ΛΧΑ em dourado, dentro de um triângulo de três estrelas douradas",
    "Three vertical stripes: blue with three white stars, white with ΦΔΘ in blue, and blue with three white stars":
      "Três faixas verticais: azul com três estrelas brancas, branca com ΦΔΘ em azul e azul com três estrelas brancas",
    "Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon":
      "Três faixas horizontais azul, branca e azul, com três estrelas em triângulo em volta do dragão da Beta",
    "A purple field with a gold center, and the letters ΔΤΔ in white, edged in purple, in the upper corner":
      "Um campo roxo com o centro dourado e as letras ΔΤΔ em branco, contornadas de roxo, no canto superior",
    "Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center":
      "Três faixas horizontais iguais, preta, branca e dourada, com uma serpente dourada enrolada no centro",
    "A cherry-red field with a gray diagonal band bearing five cherry-red outlined triangles":
      "Um campo vermelho-cereja com uma faixa diagonal cinza com cinco triângulos vazados vermelho-cereja",
    "Light blue stripes at each side and a white center stripe with the letters ZBT in gold":
      "Faixas azul-claras nas laterais e uma faixa central branca com as letras ZBT em dourado",
    "Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold":
      "Preta, com as letras ΦΚΣ no centro e uma caveira com ossos cruzados no canto superior, ambas em dourado",
    "Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left":
      "Três faixas horizontais vermelha, prateada e vermelha, com ΦΣΚ na prateada e as Tumbling T's em um triângulo no alto à esquerda",
    "Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it":
      "Três faixas verticais dourada, preta e dourada, com o brasão no centro e o nome em dourado acima",
    "Three stripes of blue, gold and crimson, with a rampant lion on the gold":
      "Três faixas azul, dourada e carmesim, com um leão rampante sobre a dourada",
    "A gray field with a yellow T, and the coat of arms on the T":
      "Um campo cinza com um T amarelo e o brasão sobre o T",
    "Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill":
      "Três faixas horizontais: azul-escura com dez estrelas douradas, azul-clara com ΑΞΔ em dourado e azul-escura com uma pena dourada",
    "A white pennant with the letters ΚΔ in olive green":
      "Uma flâmula branca com as letras ΚΔ em verde-oliva",
    "In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha":
      "Em azul-turquesa e cinza-aço, com o brasão cercado pelas palavras Zeta Tau Alpha",
    "royal purple and old gold":
      "roxo-real e ouro-velho",
    "garnet and old gold":
      "grená e ouro-velho",
    "scarlet, white and emerald green":
      "escarlate, branco e verde-esmeralda",
    "nile green and carnation white":
      "verde-nilo e branco-cravo",
    "gold and blue":
      "dourado e azul",
    "azure blue and silver":
      "azul-celeste e prata",
    "dark green and gold":
      "verde-escuro e dourado",
    "purple and gold":
      "roxo e dourado",
    "garnet and gold":
      "grená e dourado",
    "azure blue and white":
      "azul-celeste e branco",
    "green, white and gold":
      "verde, branco e dourado",
    "purple and white":
      "roxo e branco",
    "old gold and black":
      "ouro-velho e preto",
    "crimson and cream":
      "carmesim e creme",
    "royal blue and white":
      "azul-royal e branco",
    "charcoal brown and gilded gold":
      "marrom-carvão e ouro dourado",
    "brown and white":
      "marrom e branco",
    "royal purple and white":
      "roxo-real e branco",
    "brown, gold, white and red":
      "marrom, dourado, branco e vermelho",
    "scarlet, silver and black":
      "escarlate, prata e preto",
    "scarlet red and olive green":
      "vermelho-escarlate e verde-oliva",
    "azure and white":
      "azul-celeste e branco",
    "green and white":
      "verde e branco",
    "red, buff and green":
      "vermelho, camurça e verde",
    "cardinal":
      "vermelho-cardeal",
    "bordeaux and silver":
      "bordô e prata",
    "crimson, pearl white, palm green and gold":
      "carmesim, branco-pérola, verde-palmeira e dourado",
    "emerald green and gold":
      "verde-esmeralda e dourado",
    "cardinal and straw":
      "vermelho-cardeal e palha",
    "silver, gold and cerulean blue":
      "prata, dourado e azul-cerúleo",
    "bronze, pink and blue":
      "bronze, rosa e azul",
    "royal purple and pure gold":
      "roxo-real e ouro puro",
    "rose and green":
      "rosa e verde",
    "pink and brown":
      "rosa e marrom",
    "black and gold":
      "preto e dourado",
    "dark blue and light blue":
      "azul-escuro e azul-claro",
    "rose and white":
      "rosa e branco",
    "king blue and gold":
      "azul-rei e dourado",
    "wine and silver blue":
      "vinho e azul-prateado",
    "café au lait and old blue":
      "café com leite e azul-antigo",
    "maroon and lavender":
      "bordô e lavanda",
    "blue, gold and silver":
      "azul, dourado e prata",
    "salmon pink and apple green":
      "rosa-salmão e verde-maçã",
    "royal blue and gold":
      "azul-royal e dourado",
    "burgundy and gray":
      "bordô e cinza",
    "shocking pink and majestic purple":
      "rosa-choque e roxo-majestoso",
    "pink and maroon":
      "rosa e bordô",
    "Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white":
      "Três faixas verticais carmesim, branca e ouro-velho, com uma cruz de oito pontas sobre a branca",
    "military red and white":
      "vermelho-militar e branco",
    "red and buff":
      "vermelho e camurça",
  },
}

export default part
