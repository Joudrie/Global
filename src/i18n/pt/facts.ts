// Portuguese for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Curiosidade, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Portuguese is updated, never a stale fact.
// Merged in ../pt-data.ts, the chunk loaded right after the first render.
//
// Facts must stay true: numbers, dates and names as in the English; Portuguese
// country and capital names (places.ts), each with its article from
// countryCase.ts → PT ("a do Chade", "a de Mônaco"); flag terms from
// glossary-pt.md. Numbers as Brazil writes them ("1.244", "0,44 km²", "90%"),
// round ones in words where Brazilians would ("17 mil ilhas", "250 milhões").
// A tip avoids naming its own country or demonym ("o brasão nacional"), as
// Describe-It leaves out a tip that names the answer.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {

    // ── Europe ──────────────────────────────────────────────────────
    // AL Albania
    "Black double-headed eagle on red field — no other European flag has this eagle.":
      "Águia preta de duas cabeças sobre campo vermelho: nenhuma outra bandeira europeia tem essa águia.",
    "Albania's red flag with its black double-headed eagle was raised in Vlorë on 28 November 1912, the day the country declared independence.":
      "A bandeira vermelha da Albânia, com sua águia preta de duas cabeças, foi hasteada em Vlorë em 28 de novembro de 1912, dia em que o país declarou a independência.",
    // AD Andorra
    "Vertical blue-yellow-red with a coat of arms in the yellow centre band.":
      "Faixas verticais azul, amarela e vermelha, com um brasão na faixa amarela central.",
    "Andorra is the only country in the world whose official language is Catalan.":
      "Andorra é o único país do mundo cujo idioma oficial é o catalão.",
    // AT Austria
    "Simple horizontal red-white-red stripes — one of the oldest national flags still in use.":
      "Simples faixas horizontais vermelha, branca e vermelha: uma das bandeiras nacionais mais antigas ainda em uso.",
    "Legend says Austria's red-white-red flag began at the Siege of Acre in 1191, when Duke Leopold V's white tunic was soaked in blood except under his belt.":
      "Segundo a lenda, a bandeira vermelha, branca e vermelha da Áustria surgiu no Cerco de Acre, em 1191, quando a túnica branca do duque Leopoldo V ficou encharcada de sangue, menos onde o cinto a cobria.",
    // BY Belarus
    "Red and green horizontal stripes with a decorative white-red vertical band at the hoist.":
      "Faixas horizontais vermelha e verde, com uma faixa vertical decorativa branca e vermelha junto ao mastro.",
    "The red-and-white ornament on Belarus's flag is a folk pattern designed in 1917 by Matrona Markevich, like those woven into ceremonial rushnyk towels.":
      "O ornamento vermelho e branco da bandeira da Bielorrússia é um padrão folclórico criado em 1917 por Matrona Markevich, como os que são tecidos nas toalhas cerimoniais rushnyk.",
    // BE Belgium
    "Vertical black-yellow-red stripes. Germany's similar colours are horizontal.":
      "Faixas verticais preta, amarela e vermelha. A da Alemanha tem cores parecidas, mas na horizontal.",
    "Belgium's flag officially has an unusual, almost square 13:15 shape, though it is rarely made in those proportions.":
      "Oficialmente, a bandeira da Bélgica tem um formato incomum, quase quadrado, na proporção 13:15, embora raramente seja feita com essas medidas.",
    // BA Bosnia and Herzegovina
    "Blue field with a yellow right-angled triangle and diagonal white stars.":
      "Campo azul com um triângulo retângulo amarelo e uma fileira diagonal de estrelas brancas.",
    "Mostar's Stari Most, an Ottoman bridge completed in 1566, was destroyed in the Bosnian War in 1993 and rebuilt in 2004.":
      "A Stari Most (Ponte Velha) de Mostar, uma ponte otomana concluída em 1566, foi destruída em 1993, durante a Guerra da Bósnia, e reconstruída em 2004.",
    // BG Bulgaria
    "Horizontal white-green-red. Hungary is red-white-green. Italy is vertical green-white-red.":
      "Faixas horizontais branca, verde e vermelha. A da Hungria é vermelha, branca e verde; a da Itália, verde, branca e vermelha na vertical.",
    "The Cyrillic alphabet was created in the First Bulgarian Empire in the 9th century and is now used by about 250 million people.":
      "O alfabeto cirílico foi criado no Primeiro Império Búlgaro, no século IX, e hoje é usado por cerca de 250 milhões de pessoas.",
    // HR Croatia
    "Horizontal red-white-blue with a distinctive red-and-white checkerboard shield in the centre.":
      "Faixas horizontais vermelha, branca e azul, com um marcante escudo xadrez vermelho e branco no centro.",
    "Croatia has 1,244 islands, islets and reefs along its Adriatic coast, but only about 50 of them are inhabited.":
      "A Croácia tem 1.244 ilhas, ilhotas e recifes ao longo da costa do Adriático, mas só cerca de 50 deles são habitados.",
    // CY Cyprus
    "White flag with a copper-coloured map of the island above two crossed olive branches.":
      "Bandeira branca com um mapa da ilha cor de cobre sobre dois ramos de oliveira cruzados.",
    "Cyprus is one of only two countries whose flag shows a map of the country. The other is Kosovo.":
      "O Chipre é um dos dois únicos países cuja bandeira mostra um mapa do próprio país. O outro é o Kosovo.",
    // CZ Czech Republic
    "Horizontal white-red with a blue triangle on the left (hoist) side.":
      "Faixas horizontais branca e vermelha, com um triângulo azul à esquerda (junto ao mastro).",
    "The Czech Republic has the highest beer consumption per capita in the world.":
      "A Tchéquia tem o maior consumo de cerveja por habitante do mundo.",
    // DK Denmark
    "Red with a white Nordic cross. Often called the oldest national flag in continuous use; legend says it fell from the sky in 1219.":
      "Vermelha com uma cruz nórdica branca. Muitas vezes considerada a bandeira nacional mais antiga em uso contínuo; segundo a lenda, caiu do céu em 1219.",
    "Denmark consistently ranks as one of the happiest countries in the world.":
      "A Dinamarca está sempre entre os países mais felizes do mundo.",
    // EE Estonia
    "Horizontal blue-black-white — no other national flag has these three stripes.":
      "Faixas horizontais azul, preta e branca: nenhuma outra bandeira nacional tem essas três faixas.",
    "Estonia was the first country to hold a nationwide election with internet voting, for local councils in 2005, and the first to use it for parliament, in 2007.":
      "A Estônia foi o primeiro país a usar o voto pela internet em uma eleição em todo o território, a municipal de 2005, e o primeiro a usá-lo para o Parlamento, em 2007.",
    // FI Finland
    "White field with a blue Nordic cross slightly offset to the left.":
      "Campo branco com uma cruz nórdica azul, um pouco deslocada para a esquerda.",
    "Finland has the most metal bands per capita of any country in the world.":
      "A Finlândia tem mais bandas de metal por habitante do que qualquer outro país do mundo.",
    // FR France
    "Vertical blue-white-red. Italy is vertical green-white-red. Ireland is green-white-orange.":
      "Faixas verticais azul, branca e vermelha. A da Itália é verde, branca e vermelha; a da Irlanda, verde, branca e laranja.",
    "France is the most visited country in the world, welcoming about 100 million foreign tourists a year.":
      "A França é o país mais visitado do mundo, com cerca de 100 milhões de turistas estrangeiros por ano.",
    // DE Germany
    "Horizontal black-red-gold. Belgium's similar colours are vertical.":
      "Faixas horizontais preta, vermelha e dourada. A da Bélgica tem cores parecidas, mas na vertical.",
    "Germany gave the world Gutenberg's printing press and Benz's motor car, and has more UNESCO World Heritage Sites than almost any country.":
      "A Alemanha deu ao mundo a prensa de Gutenberg e o automóvel de Benz, e tem mais sítios do Patrimônio Mundial da Unesco do que quase qualquer outro país.",
    // GR Greece
    "Nine alternating blue-white horizontal stripes with a blue canton holding a white cross.":
      "Nove faixas horizontais alternando azul e branco e um cantão azul com uma cruz branca.",
    "Popular tradition says the nine stripes on Greece's flag stand for the nine syllables of \"Eleftheria i Thanatos\" — \"Freedom or Death\".":
      "Segundo a tradição popular, as nove faixas da bandeira da Grécia representam as nove sílabas de “Eleftheria i Thanatos”: “Liberdade ou morte”.",
    // HU Hungary
    "Horizontal red-white-green (top to bottom). Italy is vertical green-white-red.":
      "Faixas horizontais vermelha, branca e verde (de cima para baixo). A da Itália é verde, branca e vermelha na vertical.",
    "Hungarian inventors gave the world the Rubik's Cube, the modern ballpoint pen and holography.":
      "Inventores húngaros deram ao mundo o cubo mágico, a caneta esferográfica moderna e a holografia.",
    // IS Iceland
    "Blue with a white-bordered red Nordic cross. Norway swaps the colours: red with a white-bordered blue cross.":
      "Azul com uma cruz nórdica vermelha de borda branca. A da Noruega inverte as cores: vermelha com uma cruz azul de borda branca.",
    "Iceland has no army and has not been at war with another country since gaining independence in 1944.":
      "A Islândia não tem exército e não esteve em guerra com nenhum outro país desde a independência, em 1944.",
    // IE Ireland
    "Vertical green-white-orange. Côte d'Ivoire is the exact mirror: orange-white-green.":
      "Faixas verticais verde, branca e laranja. A da Costa do Marfim é o reflexo exato: laranja, branca e verde.",
    "Halloween owes many customs, like dressing up and going door to door, to Samhain, an ancient Gaelic festival celebrated in Ireland.":
      "O Halloween deve muitos de seus costumes, como se fantasiar e ir de porta em porta, ao Samhain, um antigo festival gaélico celebrado na Irlanda.",
    // IT Italy
    "Vertical green-white-red. Ireland is green-white-orange. France is blue-white-red. Mexico has the same colours but with a coat of arms in the centre.":
      "Faixas verticais verde, branca e vermelha. A da Irlanda é verde, branca e laranja; a da França, azul, branca e vermelha. A do México tem as mesmas cores, mas com um brasão no centro.",
    "Italy has more UNESCO World Heritage Sites than any other country in the world.":
      "A Itália tem mais sítios do Patrimônio Mundial da Unesco do que qualquer outro país do mundo.",
    // XK Kosovo
    "Blue field with a golden map of Kosovo and six white stars above it.":
      "Campo azul com um mapa dourado do país e seis estrelas brancas acima dele.",
    "Kosovo declared independence in 2008 and is recognised by over 100 UN member states.":
      "O Kosovo declarou independência em 2008 e é reconhecido por mais de 100 estados-membros da ONU.",
    // LV Latvia
    "Horizontal dark carmine red-white-dark carmine red. One of the world's oldest flag designs, first recorded around 1279.":
      "Faixas horizontais em vermelho-carmim escuro, branco e vermelho-carmim escuro. Um dos desenhos de bandeira mais antigos do mundo, registrado pela primeira vez por volta de 1279.",
    "Riga has the world's highest concentration of Art Nouveau buildings — about a third of all buildings in its city centre.":
      "Riga tem a maior concentração de prédios art nouveau do mundo: cerca de um terço de todos os prédios do centro da cidade.",
    // LI Liechtenstein
    "Horizontal blue-red with a small gold crown in the upper left.":
      "Faixas horizontais azul e vermelha, com uma pequena coroa dourada no canto superior esquerdo.",
    "Liechtenstein is one of only two doubly landlocked countries, surrounded entirely by landlocked countries. The other is Uzbekistan.":
      "Liechtenstein é um dos dois únicos países duplamente sem saída para o mar, cercados apenas por países que também não têm litoral. O outro é o Uzbequistão.",
    // LT Lithuania
    "Horizontal yellow-green-red — the only flag in Europe with these three colours in this order.":
      "Faixas horizontais amarela, verde e vermelha: a única bandeira da Europa com essas três cores nessa ordem.",
    "Lithuania was the last country in Europe to officially adopt Christianity, in 1387.":
      "A Lituânia foi o último país da Europa a adotar oficialmente o cristianismo, em 1387.",
    // LU Luxembourg
    "Nearly identical to Netherlands but the bottom stripe is lighter (sky blue vs. navy).":
      "Quase idêntica à dos Países Baixos, mas a faixa de baixo é mais clara (azul-celeste em vez de azul-marinho).",
    "Luxembourg has the highest GDP per person in the European Union and one of the highest in the world.":
      "Luxemburgo tem o maior PIB per capita da União Europeia e um dos maiores do mundo.",
    // MT Malta
    "Vertical white-red with a George Cross medal in the white canton.":
      "Faixas verticais branca e vermelha, com a medalha da Cruz de Jorge no cantão branco.",
    "Malta is one of the world's smallest and most densely populated countries.":
      "Malta é um dos menores países do mundo e um dos mais densamente povoados.",
    // MD Moldova
    "Like Romania (blue-yellow-red) but has an eagle with a shield in the centre yellow stripe.":
      "Como a da Romênia (azul, amarela e vermelha), mas com uma águia com um escudo na faixa amarela central.",
    "Moldova's Mileștii Mici cellars hold the world's largest wine collection, about 1.5 million bottles, according to Guinness World Records.":
      "As adegas de Mileștii Mici, na Moldávia, guardam a maior coleção de vinhos do mundo, cerca de 1,5 milhão de garrafas, segundo o Guinness World Records.",
    // MC Monaco
    "Horizontal red-over-white in a roughly 4:5 ratio. Indonesia is wider (2:3). Poland is white-over-red.":
      "Vermelho em cima e branco embaixo, numa proporção de cerca de 4:5. A da Indonésia é mais alongada (2:3). A da Polônia é branca em cima e vermelha embaixo.",
    "Monaco has no income tax, making it a magnet for the world's wealthiest people.":
      "Mônaco não cobra imposto de renda, o que atrai as pessoas mais ricas do mundo como um ímã.",
    // ME Montenegro
    "Gold-bordered red field with a golden eagle and coat of arms in the centre.":
      "Campo vermelho com borda dourada e uma águia dourada com brasão no centro.",
    "Montenegro means \"Black Mountain\" in Venetian, a translation of its local name, Crna Gora, after the dark forests of Mount Lovćen.":
      "Montenegro significa “Montanha Negra” em vêneto, uma tradução do nome local, Crna Gora, por causa das florestas escuras do monte Lovćen.",
    // NL Netherlands
    "Horizontal red-white-blue. Luxembourg looks identical but has lighter blue. Russia's is also red-white-blue.":
      "Faixas horizontais vermelha, branca e azul. A de Luxemburgo parece idêntica, mas o azul é mais claro. A da Rússia também tem vermelho, branco e azul.",
    "The Netherlands has more bicycles than people — over 23 million bikes for about 18 million residents.":
      "Os Países Baixos têm mais bicicletas que habitantes: mais de 23 milhões de bicicletas para cerca de 18 milhões de pessoas.",
    // MK North Macedonia
    "Red field with a golden sun with eight rays emanating from the centre.":
      "Campo vermelho com um sol dourado de oito raios que partem do centro.",
    "Mother Teresa was born in Skopje, now the capital of North Macedonia, in 1910.":
      "Madre Teresa de Calcutá nasceu em 1910 em Skopje, hoje capital da Macedônia do Norte.",
    // NO Norway
    "Red with a white-bordered blue Nordic cross offset left. Iceland swaps the colours: blue with a white-bordered red cross.":
      "Vermelha com uma cruz nórdica azul de borda branca, deslocada para a esquerda. A da Islândia inverte as cores: azul com uma cruz vermelha de borda branca.",
    "Norway's sovereign wealth fund is the largest in the world, worth more than $2 trillion.":
      "O fundo soberano da Noruega é o maior do mundo, com mais de US$\u00a02 trilhões.",
    // PL Poland
    "Horizontal white-over-red. Indonesia and Monaco are red-over-white (red on top).":
      "Branco em cima e vermelho embaixo. As da Indonésia e de Mônaco são o contrário (vermelho em cima).",
    "Poland has the largest population of storks in Europe — about 25% of the world's white storks.":
      "A Polônia tem a maior população de cegonhas da Europa: cerca de 25% das cegonhas-brancas do mundo.",
    // PT Portugal
    "Vertical green-red with a complex coat of arms straddling the two colour sections.":
      "Faixas verticais verde e vermelha, com um brasão complexo sobre a divisão entre as duas cores.",
    "Portugal's borders have barely changed since the Treaty of Alcañices in 1297, making them among the oldest in Europe.":
      "As fronteiras de Portugal quase não mudaram desde o Tratado de Alcanizes, de 1297, o que as coloca entre as mais antigas da Europa.",
    // RO Romania
    "Vertical blue-yellow-red. Chad is nearly identical, but its blue is darker.":
      "Faixas verticais azul, amarela e vermelha. A do Chade é quase idêntica, mas o azul é mais escuro.",
    "Romania's Bran Castle is marketed as Dracula's Castle, though most historians agree Vlad the Impaler never lived there.":
      "O Castelo de Bran, na Romênia, é divulgado como o Castelo do Drácula, embora a maioria dos historiadores concorde que Vlad, o Empalador, nunca morou lá.",
    // RU Russia
    "Horizontal white-blue-red. The Netherlands is also red-white-blue but in different order.":
      "Faixas horizontais branca, azul e vermelha. A dos Países Baixos também é vermelha, branca e azul, mas em outra ordem.",
    "Russia is the largest country in the world, spanning 11 time zones.":
      "A Rússia é o maior país do mundo e se estende por 11 fusos horários.",
    // SM San Marino
    "Horizontal white-over-light blue with a coat of arms in the centre.":
      "Branco em cima e azul-claro embaixo, com um brasão no centro.",
    "San Marino claims to be the world's oldest republic, founded in 301 AD.":
      "San Marino afirma ser a república mais antiga do mundo, fundada em 301 d.C.",
    // RS Serbia
    "Horizontal red-blue-white with a small coat of arms on the left.":
      "Faixas horizontais vermelha, azul e branca, com um pequeno brasão à esquerda.",
    "Serbia is one of the world's top raspberry producers, alongside Russia, Mexico and Poland.":
      "A Sérvia é um dos maiores produtores de framboesa do mundo, ao lado da Rússia, do México e da Polônia.",
    // SK Slovakia
    "Horizontal white-blue-red with a Slovak double cross shield on the left.":
      "Faixas horizontais branca, azul e vermelha, com um escudo de cruz dupla à esquerda.",
    "Slovakia added its coat of arms to its white-blue-red flag in 1992, which helps tell it apart from Russia's.":
      "A Eslováquia acrescentou o brasão à sua bandeira branca, azul e vermelha em 1992, o que ajuda a diferenciá-la da bandeira russa.",
    // SI Slovenia
    "Horizontal white-blue-red with a shield showing Mount Triglav and stars on the left.":
      "Faixas horizontais branca, azul e vermelha, com um escudo à esquerda que mostra o monte Triglav e estrelas.",
    "Slovenia was the first former Yugoslav republic to join both NATO and the EU.":
      "A Eslovênia foi a primeira ex-república iugoslava a entrar tanto na Otan quanto na UE.",
    // ES Spain
    "Horizontal red-yellow-red, the yellow twice as wide, with the national coat of arms set towards the hoist.":
      "Faixas horizontais vermelha, amarela e vermelha, a amarela com o dobro da largura, e o brasão nacional deslocado para o lado do mastro.",
    "Spain is home to La Tomatina — an annual festival where participants throw tomatoes at each other.":
      "Na Espanha acontece La Tomatina, uma festa anual em que os participantes atiram tomates uns nos outros.",
    // SE Sweden
    "Blue with a yellow Nordic cross offset to the left.":
      "Azul com uma cruz nórdica amarela deslocada para a esquerda.",
    "Sweden has given the world IKEA, Spotify, Minecraft, and the Nobel Prize.":
      "A Suécia deu ao mundo a IKEA, o Spotify, o Minecraft e o Prêmio Nobel.",
    // CH Switzerland
    "SQUARE (not rectangular) red flag with bold white plus sign that doesn't reach the edges.":
      "Bandeira vermelha QUADRADA (não retangular) com uma cruz branca grossa, como um sinal de mais, que não chega às bordas.",
    "Switzerland has been neutral in international armed conflicts since 1815.":
      "A Suíça é neutra nos conflitos armados internacionais desde 1815.",
    // UA Ukraine
    "Horizontal blue-over-yellow — the only European flag with exactly this simple two-colour horizontal split.":
      "Azul em cima e amarelo embaixo: a única bandeira europeia com essa divisão horizontal simples em duas cores.",
    "Ukraine has the largest territory of any country located entirely within Europe.":
      "A Ucrânia tem o maior território entre os países que ficam inteiramente na Europa.",
    // GB United Kingdom
    "The Union Jack: overlapping red, white, and blue crosses of England, Scotland, and Ireland.":
      "A Union Jack: as cruzes sobrepostas, em vermelho, branco e azul, da Inglaterra, da Escócia e da Irlanda.",
    "Britain gave the world modern football, cricket, golf and tennis, and a Briton, Tim Berners-Lee, invented the World Wide Web.":
      "A Grã-Bretanha deu ao mundo o futebol moderno, o críquete, o golfe e o tênis, e um britânico, Tim Berners-Lee, inventou a World Wide Web.",
    // VA Vatican City
    "Vertical yellow-white with the papal tiara and crossed keys emblem on the white half.":
      "Faixas verticais amarela e branca, com o emblema da tiara papal e das chaves cruzadas na metade branca.",
    "Vatican City is the world's smallest internationally recognised state at just 0.44 km².":
      "A Cidade do Vaticano é o menor estado reconhecido internacionalmente do mundo, com apenas 0,44 km².",

    // ── Africa ──────────────────────────────────────────────────────
    // DZ Algeria
    "Green-white vertical with a red crescent and star in the centre.":
      "Faixas verticais verde e branca, com um crescente e uma estrela vermelhos no centro.",
    "Algeria is the largest country in Africa and the Arab world by total area.":
      "A Argélia é o maior país da África e do mundo árabe em área total.",
    // AO Angola
    "Horizontal red-over-black with a yellow machete, star, and half-gear wheel in the centre.":
      "Vermelho em cima e preto embaixo, com um facão, uma estrela e meia roda dentada amarelos no centro.",
    "The machete and half cogwheel on Angola's flag stand for the country's farmers and industrial workers.":
      "O facão e a meia roda dentada da bandeira de Angola representam os camponeses e os operários do país.",
    // BJ Benin
    "Vertical green stripe on the left, with horizontal yellow-red on the right.":
      "Faixa vertical verde à esquerda e, à direita, faixas horizontais amarela e vermelha.",
    "Benin is considered the birthplace of Vodun (Voodoo), which originated here and spread to the Americas.":
      "O Benin é considerado o berço do vodum (vodu), que nasceu ali e se espalhou pelas Américas.",
    // BW Botswana
    "Horizontal light blue-white-black-white-light blue stripes.":
      "Faixas horizontais azul-claro, branca, preta, branca e azul-claro.",
    "Botswana transformed from one of the poorest countries to a middle-income nation in just one generation through diamond revenues.":
      "Graças à renda dos diamantes, Botsuana deixou de ser um dos países mais pobres do mundo e virou um país de renda média em apenas uma geração.",
    // BF Burkina Faso
    "Horizontal red-over-green with a yellow five-pointed star in the centre.":
      "Vermelho em cima e verde embaixo, com uma estrela amarela de cinco pontas no centro.",
    "Burkina Faso means \"Land of Incorruptible People\" in the Mossi and Dioula languages.":
      "Burquina Faso significa “terra das pessoas incorruptíveis” nas línguas mossi e diúla.",
    // BI Burundi
    "Red-white-green divided diagonally by a white saltire, with three green-edged red stars on a white disc in the centre.":
      "Triângulos vermelhos e verdes separados por uma cruz de Santo André branca, com três estrelas vermelhas de borda verde sobre um disco branco no centro.",
    "Burundi's ritual dance of the royal drum has been on UNESCO's list of the Intangible Cultural Heritage of Humanity since 2014.":
      "A dança ritual do tambor real de Burundi está na lista do Patrimônio Cultural Imaterial da Humanidade da Unesco desde 2014.",
    // CM Cameroon
    "Vertical green-red-yellow with a single yellow star in the red centre.":
      "Faixas verticais verde, vermelha e amarela, com uma única estrela amarela na faixa vermelha central.",
    "Cameroon is often called \"Africa in miniature\" because it contains nearly every major climate zone found in Africa.":
      "Muitos chamam Camarões de “África em miniatura”, porque o país reúne quase todas as grandes zonas climáticas da África.",
    // CV Cape Verde
    "Blue with a horizontal red stripe and a ring of ten yellow stars on the left.":
      "Azul com uma faixa horizontal vermelha e um círculo de dez estrelas amarelas à esquerda.",
    "The ring of ten stars on Cape Verde's flag stands for the ten islands of the archipelago.":
      "O círculo de dez estrelas da bandeira de Cabo Verde representa as dez ilhas do arquipélago.",
    // CF Central African Republic
    "Four horizontal stripes (blue, white, green, yellow) crossed by a vertical red stripe with a yellow star top left.":
      "Quatro faixas horizontais (azul, branca, verde e amarela) cruzadas por uma faixa vertical vermelha, com uma estrela amarela no canto superior esquerdo.",
    "The Central African Republic's flag joins France's blue and white to Africa's green and yellow with a red stripe for unity.":
      "A bandeira da República Centro-Africana une o azul e o branco da França ao verde e ao amarelo da África, com uma faixa vermelha que simboliza a união.",
    // TD Chad
    "Vertical blue-yellow-red. Romania's blue is brighter; Chad's is a darker indigo.":
      "Faixas verticais azul, amarela e vermelha. O azul da Romênia é mais vivo; aqui é um anil mais escuro.",
    "Lake Chad, once one of Africa's largest lakes, lost about 90% of its open water between the 1960s and the 1980s.":
      "O lago Chade, antes um dos maiores lagos da África, perdeu cerca de 90% de sua superfície de água entre os anos 1960 e 1980.",
    // KM Comoros
    "Four horizontal stripes of yellow, white, red and blue, with a green triangle at the hoist holding a white crescent and four stars.":
      "Quatro faixas horizontais amarela, branca, vermelha e azul, com um triângulo verde junto ao mastro que traz um crescente branco e quatro estrelas.",
    "Comoros is the world's largest producer of ylang-ylang, a flower used in perfumes.":
      "As Comores são o maior produtor mundial de ylang-ylang, uma flor usada em perfumes.",
    // CG Republic of the Congo
    "Diagonal green-yellow-red stripes from lower left to upper right.":
      "Dividida na diagonal em verde, amarelo e vermelho, do canto inferior esquerdo ao superior direito.",
    "The Republic of the Congo has one of the highest urbanisation rates in sub-Saharan Africa.":
      "A República do Congo tem uma das maiores taxas de urbanização da África Subsaariana.",
    // CD DR Congo
    "Blue with a diagonal red stripe edged in yellow and a yellow star in the upper left.":
      "Azul com uma faixa diagonal vermelha de borda amarela e uma estrela amarela no canto superior esquerdo.",
    "The DR Congo contains the world's second-largest tropical rainforest, after the Amazon.":
      "A República Democrática do Congo abriga a segunda maior floresta tropical do mundo, depois da Amazônia.",
    // CI Côte d'Ivoire
    "Vertical orange-white-green. Ireland is the exact mirror: green-white-orange.":
      "Faixas verticais laranja, branca e verde. A da Irlanda é o reflexo exato: verde, branca e laranja.",
    "Côte d'Ivoire produces about 40% of the world's cocoa supply.":
      "A Costa do Marfim produz cerca de 40% do cacau do mundo.",
    // DJ Djibouti
    "Horizontal light blue-over-green with a white triangle on the left containing a red star.":
      "Azul-claro em cima e verde embaixo, com um triângulo branco à esquerda que traz uma estrela vermelha.",
    "Djibouti hosts more foreign military bases than almost any other country, due to its strategic location.":
      "Por sua localização estratégica, o Djibuti abriga mais bases militares estrangeiras do que quase qualquer outro país.",
    // EG Egypt
    "Horizontal red-white-black with the Eagle of Saladin in the centre white stripe.":
      "Faixas horizontais vermelha, branca e preta, com a Águia de Saladino na faixa branca central.",
    "Egypt is home to the only surviving wonder of the ancient world — the Great Pyramid of Giza.":
      "O Egito abriga a única maravilha do mundo antigo que ainda está de pé: a Grande Pirâmide de Gizé.",
    // GQ Equatorial Guinea
    "Horizontal green-white-red with a blue triangle at the hoist and a silk-cotton tree coat of arms.":
      "Faixas horizontais verde, branca e vermelha, com um triângulo azul junto ao mastro e um brasão com uma árvore, a sumaúma.",
    "Equatorial Guinea is the only Spanish-speaking country in sub-Saharan Africa.":
      "A Guiné Equatorial é o único país de língua espanhola da África Subsaariana.",
    // ER Eritrea
    "Red triangle on the left (hoist) with a yellow olive wreath; horizontal green-blue stripes behind.":
      "Triângulo vermelho à esquerda (junto ao mastro) com uma coroa de oliveira amarela; atrás, faixas horizontais verde e azul.",
    "Eritrea gained independence from Ethiopia in 1993 after a 30-year war — one of Africa's longest.":
      "A Eritreia se tornou independente da Etiópia em 1993, depois de uma guerra de 30 anos, uma das mais longas da África.",
    // SZ Eswatini
    "Horizontal blue-yellow-red-yellow-blue with a black-and-white oxhide shield and spears in the centre.":
      "Faixas horizontais azul, amarela, vermelha, amarela e azul, com um escudo de couro de boi preto e branco e lanças no centro.",
    "Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.":
      "Essuatíni (antiga Suazilândia) é uma das últimas monarquias absolutas do mundo.",
    // ET Ethiopia
    "Horizontal green-yellow-red with a blue disc and yellow star in the centre.":
      "Faixas horizontais verde, amarela e vermelha, com um disco azul e uma estrela amarela no centro.",
    "Ethiopia beat Italy at the Battle of Adwa in 1896, and its green, yellow and red were adopted by many newly independent African nations.":
      "A Etiópia derrotou a Itália na Batalha de Adwa, em 1896, e suas cores, verde, amarelo e vermelho, foram adotadas por muitas nações africanas recém-independentes.",
    // GA Gabon
    "Horizontal green-yellow-blue stripes, no symbol — one of the simplest African flags.":
      "Faixas horizontais verde, amarela e azul, sem símbolo: uma das bandeiras africanas mais simples.",
    "Gabon is over 85% forested and has set aside about 11% of its land as national parks.":
      "Mais de 85% do Gabão é coberto por florestas, e o país reservou cerca de 11% de seu território para parques nacionais.",
    // GM Gambia
    "Horizontal red-blue-green stripes separated by thin white lines.":
      "Faixas horizontais vermelha, azul e verde, separadas por finas linhas brancas.",
    "The Gambia is the smallest country in mainland Africa, a thin sliver of land surrounding the Gambia River.":
      "A Gâmbia é o menor país da África continental, uma estreita faixa de terra em torno do rio Gâmbia.",
    // GH Ghana
    "Horizontal red-gold-green with a single black star in the centre gold stripe.":
      "Faixas horizontais vermelha, dourada e verde, com uma única estrela preta na faixa dourada central.",
    "Ghana was the first sub-Saharan African country to gain independence, in 1957.":
      "Gana foi o primeiro país da África Subsaariana a conquistar a independência, em 1957.",
    // GN Guinea
    "Vertical red-yellow-green — the same colours as Mali but in reverse order.":
      "Faixas verticais vermelha, amarela e verde: as mesmas cores do Mali, mas em ordem inversa.",
    "Guinea holds the world's largest reserves of bauxite, the ore used to make aluminium.":
      "A Guiné tem as maiores reservas de bauxita do mundo, o minério usado para fazer alumínio.",
    // GW Guinea-Bissau
    "Vertical red stripe with a black star on the left; horizontal yellow-green on the right.":
      "Faixa vertical vermelha com uma estrela preta à esquerda; à direita, faixas horizontais amarela e verde.",
    "Guinea-Bissau's Bijagós Archipelago has about 88 islands and islets, but only 20 are inhabited all year.":
      "O Arquipélago dos Bijagós, na Guiné-Bissau, tem cerca de 88 ilhas e ilhotas, mas só 20 são habitadas o ano todo.",
    // KE Kenya
    "Horizontal black-red-green with thin white borders, and a Maasai shield and spears in the centre.":
      "Faixas horizontais preta, vermelha e verde com finas bordas brancas, e um escudo massai com lanças no centro.",
    "Kenya is home to the Great Rift Valley, one of the most geologically significant places on Earth.":
      "O Quênia abriga o Grande Vale do Rift, um dos lugares geologicamente mais importantes da Terra.",
    // LS Lesotho
    "Horizontal blue-white-green with a black conical straw hat (mokorotlo) in the centre.":
      "Faixas horizontais azul, branca e verde, com um chapéu cônico de palha preto (mokorotlo) no centro.",
    "Lesotho is one of only three countries in the world that is completely surrounded by one other country (South Africa).":
      "O Lesoto é um dos três únicos países do mundo totalmente cercados por um único outro país (a África do Sul).",
    // LR Liberia
    "Similar to the US flag: 11 red-white stripes and a blue canton, but with only ONE white star.":
      "Parecida com a dos EUA: 11 listras vermelhas e brancas e um cantão azul, mas com UMA só estrela branca.",
    "Liberia was founded in 1822 as a home for freed African Americans and in 1847 became Africa's first independent republic.":
      "A Libéria foi fundada em 1822 como lar para afro-americanos libertos e, em 1847, se tornou a primeira república independente da África.",
    // LY Libya
    "Horizontal red-black-green with a white crescent and star in the centre.":
      "Faixas horizontais vermelha, preta e verde, com um crescente e uma estrela brancos no centro.",
    "Libya has the largest proven oil reserves in Africa.":
      "A Líbia tem as maiores reservas comprovadas de petróleo da África.",
    // MG Madagascar
    "Vertical white stripe on the left, with horizontal red-over-green on the right.":
      "Faixa vertical branca à esquerda e, à direita, vermelho em cima e verde embaixo.",
    "Madagascar is the world's fourth-largest island and home to species found nowhere else on Earth.":
      "Madagascar é a quarta maior ilha do mundo e abriga espécies que não existem em nenhum outro lugar da Terra.",
    // MW Malawi
    "Horizontal black-red-green with a rising red sun in the centre of the black stripe.":
      "Faixas horizontais preta, vermelha e verde, com um sol nascente vermelho no centro da faixa preta.",
    "Malawi is nicknamed \"the Warm Heart of Africa\" for the friendliness of its people.":
      "O Malaui tem o apelido de “coração caloroso da África” pela simpatia de seu povo.",
    // ML Mali
    "Vertical green-yellow-red with no symbol. Senegal has a green star; Guinea reverses the order.":
      "Faixas verticais verde, amarela e vermelha, sem símbolo. A do Senegal tem uma estrela verde; a da Guiné inverte a ordem.",
    "Timbuktu, a city in Mali, was once one of the wealthiest cities in the world and a major Islamic scholarship centre.":
      "Tombuctu, uma cidade do Mali, já foi uma das cidades mais ricas do mundo e um grande centro de estudos islâmicos.",
    // MR Mauritania
    "Green with a yellow crescent and star, and horizontal red stripes top and bottom.":
      "Verde com um crescente e uma estrela amarelos, e faixas horizontais vermelhas em cima e embaixo.",
    "Mauritania was the last country in the world to officially abolish slavery, in 1981 (criminalised in 2007).":
      "A Mauritânia foi o último país do mundo a abolir oficialmente a escravidão, em 1981 (e só a tornou crime em 2007).",
    // MU Mauritius
    "Horizontal red-blue-yellow-green stripes — four equal bands.":
      "Faixas horizontais vermelha, azul, amarela e verde: quatro faixas iguais.",
    "Mauritius is famous as the home of the now-extinct dodo bird.":
      "A fama de Maurício vem do dodô, uma ave hoje extinta que vivia na ilha.",
    // MA Morocco
    "Red with a green five-pointed star (the Seal of Solomon) in the centre.":
      "Vermelha com uma estrela verde de cinco pontas (o Selo de Salomão) no centro.",
    "Morocco's University of al-Qarawiyyin, founded in Fez in 859, is listed by UNESCO and Guinness as the world's oldest continually operating university.":
      "A Universidade de al-Qarawiyyin, no Marrocos, fundada em Fez em 859, é apontada pela Unesco e pelo Guinness como a universidade mais antiga do mundo em funcionamento contínuo.",
    // MZ Mozambique
    "Horizontal green-black-yellow edged in white, with a red triangle at the hoist bearing a star, a Kalashnikov rifle, a hoe and a book.":
      "Faixas horizontais verde, preta e amarela com bordas brancas, e um triângulo vermelho junto ao mastro com uma estrela, um fuzil Kalashnikov, uma enxada e um livro.",
    "Mozambique has the only national flag with a modern assault rifle on it (an AK-47).":
      "Moçambique tem a única bandeira nacional com um fuzil de assalto moderno (um AK-47).",
    // NA Namibia
    "Diagonal red-white stripe from lower left to upper right; blue in upper left, green in lower right, with a yellow sun.":
      "Faixa diagonal vermelha com bordas brancas, do canto inferior esquerdo ao superior direito; azul no canto superior esquerdo, verde no inferior direito e um sol amarelo.",
    "Namibia is one of the most sparsely populated countries in the world, with fewer than four people per square kilometre.":
      "A Namíbia é um dos países menos povoados do mundo, com menos de quatro pessoas por quilômetro quadrado.",
    // NE Niger
    "Horizontal orange-white-green with an orange circle in the centre white stripe.":
      "Faixas horizontais laranja, branca e verde, com um círculo laranja na faixa branca central.",
    "Niger is the largest country in West Africa and one of the hottest countries on Earth.":
      "O Níger é o maior país da África Ocidental e um dos mais quentes da Terra.",
    // NG Nigeria
    "Two vertical green stripes flanking a white centre — no symbol, no other colours.":
      "Duas faixas verticais verdes dos lados de uma faixa branca central: sem símbolo e sem outras cores.",
    "Nigeria is Africa's most populous country and home to more than 500 distinct languages.":
      "A Nigéria é o país mais populoso da África, e lá se falam mais de 500 línguas diferentes.",
    // RW Rwanda
    "Horizontal light blue-yellow-green with a sun in the upper right corner.":
      "Faixas horizontais azul-claro, amarela e verde, com um sol no canto superior direito.",
    "Rwanda has one of the highest percentages of women in parliament in the world, over 60%.":
      "Ruanda tem uma das maiores porcentagens de mulheres no Parlamento do mundo: mais de 60%.",
    // ST São Tomé and Príncipe
    "Horizontal green-yellow-green with a red triangle at the hoist and two black stars in the yellow stripe.":
      "Faixas horizontais verde, amarela e verde, com um triângulo vermelho junto ao mastro e duas estrelas pretas na faixa amarela.",
    "São Tomé and Príncipe is Africa's second-smallest country, and by 1905 it was the world's largest producer of cocoa.":
      "São Tomé e Príncipe é o segundo menor país da África e, em 1905, já era o maior produtor de cacau do mundo.",
    // SN Senegal
    "Vertical green-yellow-red with a green star in the yellow centre band.":
      "Faixas verticais verde, amarela e vermelha, com uma estrela verde na faixa amarela central.",
    "Dakar, Senegal's capital, was the finish line of the famous Paris-Dakar Rally for nearly 30 years.":
      "Dacar, a capital do Senegal, foi a linha de chegada do famoso Rali Paris-Dakar por quase 30 anos.",
    // SC Seychelles
    "Five oblique bands of blue, yellow, red, white and green fanning out from the lower-hoist corner.":
      "Cinco faixas oblíquas azul, amarela, vermelha, branca e verde que se abrem em leque a partir do canto inferior junto ao mastro.",
    "Seychelles is Africa's smallest country — an Indian Ocean archipelago of 115 islands, home to the giant Aldabra tortoise and the coco de mer, which bears the world's largest seed.":
      "As Seicheles são o menor país da África: um arquipélago de 115 ilhas no oceano Índico, lar da tartaruga-gigante-de-aldabra e do coco-do-mar, que tem a maior semente do mundo.",
    // SL Sierra Leone
    "Horizontal green-white-blue stripes — simple, no symbol.":
      "Faixas horizontais verde, branca e azul: simples, sem símbolo.",
    "Freetown, Sierra Leone's capital, has the largest natural harbour in Africa.":
      "Freetown, a capital de Serra Leoa, tem o maior porto natural da África.",
    // SO Somalia
    "Light blue field with a white five-pointed star in the centre.":
      "Campo azul-claro com uma estrela branca de cinco pontas no centro.",
    "The Somali coastline is the longest on the African mainland at about 3,333 km.":
      "O litoral da Somália é o mais longo da África continental, com cerca de 3.333 km.",
    // ZA South Africa
    "Unique Y-shaped green chevron splitting red-blue horizontals from a black-yellow-white wedge at the hoist.":
      "Um inconfundível Y verde deitado separa as faixas horizontais vermelha e azul de uma cunha preta, amarela e branca junto ao mastro.",
    "South Africa has three capital cities: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).":
      "A África do Sul tem três capitais: Pretória (executiva), Cidade do Cabo (legislativa) e Bloemfontein (judiciária).",
    // SS South Sudan
    "Horizontal black-red-green with white borders and a blue triangle at the hoist containing a yellow star.":
      "Faixas horizontais preta, vermelha e verde com bordas brancas, e um triângulo azul junto ao mastro com uma estrela amarela.",
    "South Sudan is the world's newest internationally recognised country, having gained independence in 2011.":
      "O Sudão do Sul é o país reconhecido internacionalmente mais novo do mundo: conquistou a independência em 2011.",
    // SD Sudan
    "Horizontal red-white-black with a green triangle at the hoist.":
      "Faixas horizontais vermelha, branca e preta, com um triângulo verde junto ao mastro.",
    "Sudan has more ancient pyramids than Egypt — over 200 pyramids built by the Kushite kingdoms.":
      "O Sudão tem mais pirâmides antigas que o Egito: mais de 200, construídas pelos reinos de Kush.",
    // TZ Tanzania
    "Diagonal black stripe with yellow borders going from lower left to upper right; green top left, blue bottom right.":
      "Faixa diagonal preta com bordas amarelas, do canto inferior esquerdo ao superior direito; verde no canto superior esquerdo e azul no inferior direito.",
    "Tanzania is home to Mount Kilimanjaro, the highest peak in Africa at 5,895 metres.":
      "A Tanzânia abriga o Kilimanjaro, o pico mais alto da África, com 5.895 metros.",
    // TG Togo
    "Five horizontal stripes (green-yellow alternating) with a red canton and white star.":
      "Cinco faixas horizontais (verdes e amarelas alternadas) com um cantão vermelho e uma estrela branca.",
    "Togo is a narrow strip of a country, less than 115 km wide between Ghana and Benin.":
      "O Togo é um país estreito e comprido: tem menos de 115 km de largura entre Gana e o Benin.",
    // TN Tunisia
    "Red with a white circle containing a red crescent and star.":
      "Vermelha com um círculo branco que contém um crescente e uma estrela vermelhos.",
    "Luke Skywalker's home planet Tatooine is named after Tataouine in Tunisia, and his family's home was filmed in Matmata.":
      "Tatooine, o planeta natal de Luke Skywalker, tem o nome inspirado em Tataouine, na Tunísia, e a casa da família dele foi filmada em Matmata.",
    // UG Uganda
    "Six horizontal stripes (black-yellow-red repeating) with a white circle containing a grey crowned crane.":
      "Seis faixas horizontais (preta, amarela e vermelha, duas vezes) com um círculo branco que contém um grou-coroado cinza.",
    "Uganda's Bwindi Impenetrable Forest is home to almost half of the world's mountain gorillas.":
      "A Floresta Impenetrável de Bwindi, em Uganda, abriga quase metade dos gorilas-das-montanhas do mundo.",
    // ZM Zambia
    "Green field with a vertical stripe of red-black-orange on the right and an orange eagle in the top right.":
      "Campo verde com um bloco de faixas verticais vermelha, preta e laranja à direita e uma águia laranja no canto superior direito.",
    "Zambia and Zimbabwe share Victoria Falls — one of the world's largest waterfalls.":
      "A Zâmbia e o Zimbábue dividem as Cataratas Vitória, uma das maiores cachoeiras do mundo.",
    // ZW Zimbabwe
    "Seven horizontal stripes (green-yellow-red-black-red-yellow-green) with a white triangle at the hoist bearing a bird and red star.":
      "Sete faixas horizontais (verde, amarela, vermelha, preta, vermelha, amarela e verde) com um triângulo branco junto ao mastro que traz uma ave e uma estrela vermelha.",
    "Zimbabwe has one of the highest literacy rates in Africa at over 90%.":
      "O Zimbábue tem uma das maiores taxas de alfabetização da África: mais de 90%.",

    // ── Asia ────────────────────────────────────────────────────────
    // AF Afghanistan
    "Black-red-green vertical stripes with the Shahada and mosque emblem in the centre.":
      "Faixas verticais preta, vermelha e verde, com o emblema da shahada e da mesquita no centro.",
    "Afghanistan has been a crossroads of civilisations for millennia, and caves at Bamiyan hold the oldest known oil paintings, from the 7th century.":
      "O Afeganistão é há milênios uma encruzilhada de civilizações, e as cavernas de Bamiyan guardam as pinturas a óleo mais antigas que se conhecem, do século VII.",
    // AM Armenia
    "Horizontal red-blue-orange stripes.":
      "Faixas horizontais vermelha, azul e laranja.",
    "Armenia was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD.":
      "A Armênia foi o primeiro país do mundo a adotar o cristianismo como religião oficial, segundo a tradição em 301 d.C.",
    // AZ Azerbaijan
    "Horizontal blue-red-green with a white crescent and eight-pointed star in the red stripe.":
      "Faixas horizontais azul, vermelha e verde, com um crescente branco e uma estrela de oito pontas na faixa vermelha.",
    "Azerbaijan was the world's first predominantly Muslim nation to operate as a democratic republic, in 1918.":
      "Em 1918, o Azerbaijão foi a primeira nação de maioria muçulmana do mundo a funcionar como uma república democrática.",
    // BD Bangladesh
    "Green field with a red disc offset slightly to the left. Japan is white with red disc.":
      "Campo verde com um disco vermelho um pouco deslocado para a esquerda. A do Japão é branca com um disco vermelho.",
    "Bangladesh is home to the Sundarbans, the world's largest mangrove forest, shared with India.":
      "Bangladesh abriga os Sundarbans, o maior manguezal do mundo, que divide com a Índia.",
    // BT Bhutan
    "Diagonally split yellow and orange with a white dragon (Druk) in the centre.":
      "Dividida na diagonal em amarelo e laranja, com um dragão branco (Druk) no centro.",
    "Bhutan measures its progress by Gross National Happiness, which its king declared in the 1970s to be \"more important than Gross National Product\".":
      "O Butão mede seu progresso pela Felicidade Interna Bruta, que o rei declarou nos anos 1970 ser “mais importante que o Produto Nacional Bruto”.",
    // BN Brunei
    "Yellow with black and white diagonal stripes and the Brunei coat of arms in the centre.":
      "Amarela com faixas diagonais preta e branca e o brasão nacional no centro.",
    "Brunei's sultan is one of the wealthiest individuals in the world, with a 1,788-room palace.":
      "O sultão de Brunei é uma das pessoas mais ricas do mundo e tem um palácio com 1.788 cômodos.",
    // KH Cambodia
    "Horizontal blue-red-blue with an image of Angkor Wat in the centre.":
      "Faixas horizontais azul, vermelha e azul, com uma imagem de Angkor Wat no centro.",
    "Cambodia is home to Angkor Wat, the world's largest religious monument.":
      "O Camboja abriga Angkor Wat, o maior monumento religioso do mundo.",
    // CN China
    "Red with one large yellow star and four smaller yellow stars in the upper left.":
      "Vermelha com uma grande estrela amarela e quatro estrelas amarelas menores no canto superior esquerdo.",
    "China is one of the world's oldest continuous civilisations, with written records going back more than 3,000 years.":
      "A China é uma das civilizações contínuas mais antigas do mundo, com registros escritos de mais de 3 mil anos.",
    // GE Georgia
    "White with a large red cross and four smaller red crosses in each quadrant (Five Cross Flag).":
      "Branca com uma grande cruz vermelha e uma cruz vermelha menor em cada quadrante (a “bandeira das cinco cruzes”).",
    "Georgia's winemaking tradition dates back 8,000 years — it is considered the birthplace of wine.":
      "A tradição vinícola da Geórgia tem 8 mil anos, e o país é considerado o berço do vinho.",
    // IN India
    "Horizontal saffron-white-green with a blue 24-spoke Ashoka Chakra in the white stripe.":
      "Faixas horizontais cor de açafrão, branca e verde, com uma roda de Ashoka (Ashoka Chakra) azul de 24 raios na faixa branca.",
    "Indian mathematicians gave the world zero as a number and the decimal place-value system, and chess grew from India's chaturanga.":
      "Matemáticos indianos deram ao mundo o zero como número e o sistema decimal posicional, e o xadrez nasceu do chaturanga indiano.",
    // ID Indonesia
    "Horizontal red-over-white. Monaco is red-over-white but narrower. Poland is the reverse: white-over-red.":
      "Vermelho em cima e branco embaixo. A de Mônaco também, mas é menos alongada. A da Polônia é o contrário: branco em cima e vermelho embaixo.",
    "Indonesia is the world's largest archipelago, comprising over 17,000 islands.":
      "A Indonésia é o maior arquipélago do mundo, com mais de 17 mil ilhas.",
    // JP Japan
    "White with a red disc (Hinomaru) in the exact centre. Bangladesh is green with its red disc set slightly left of centre.":
      "Branca com um disco vermelho (Hinomaru) bem no centro. A de Bangladesh é verde, com o disco vermelho um pouco à esquerda do centro.",
    "Japan's Kongō Gumi, a temple builder founded in 578 AD, is often called the world's oldest company.":
      "A japonesa Kongō Gumi, construtora de templos fundada em 578 d.C., costuma ser chamada de empresa mais antiga do mundo.",
    // KZ Kazakhstan
    "Light blue with a yellow sun and soaring eagle in the centre, and a decorative yellow ornament running down the hoist.":
      "Azul-claro com um sol e uma águia em voo amarelos no centro, e um ornamento decorativo amarelo descendo junto ao mastro.",
    "Kazakhstan is the world's largest landlocked country and the ninth-largest country overall.":
      "O Cazaquistão é o maior país sem saída para o mar do mundo e o nono maior país em área.",
    // KG Kyrgyzstan
    "Red with a yellow sun containing a stylised yurt top-opening design.":
      "Vermelha com um sol amarelo que contém o desenho estilizado da abertura do teto de uma iurta.",
    "Kyrgyzstan is home to one of the world's largest walnut forests.":
      "O Quirguistão abriga uma das maiores florestas de nogueiras do mundo.",
    // LA Laos
    "Horizontal red-blue-red with a white circle in the blue centre stripe.":
      "Faixas horizontais vermelha, azul e vermelha, com um círculo branco na faixa azul central.",
    "Laos is the most heavily bombed country per person in history: the US dropped over 2 million tons of bombs on it from 1964 to 1973.":
      "O Laos é o país mais bombardeado por habitante da história: os Estados Unidos lançaram mais de 2 milhões de toneladas de bombas sobre ele entre 1964 e 1973.",
    // MY Malaysia
    "Fourteen alternating red-white stripes with a blue canton containing a crescent and 14-pointed star.":
      "Catorze listras alternando vermelho e branco, com um cantão azul que traz um crescente e uma estrela de 14 pontas.",
    "The 14 stripes and 14-pointed star on Malaysia's flag stand for its 13 states and the federal territories.":
      "As 14 listras e a estrela de 14 pontas da bandeira da Malásia representam seus 13 estados e os territórios federais.",
    // MV Maldives
    "Red border, green centre rectangle, white crescent.":
      "Borda vermelha, retângulo verde no centro, crescente branco.",
    "The Maldives is the world's lowest-lying country, about 1.5 metres above sea level on average, and one of the most at risk from rising seas.":
      "As Maldivas são o país mais baixo do mundo, com altitude média de cerca de um metro e meio, e um dos mais ameaçados pela elevação do nível do mar.",
    // MN Mongolia
    "Vertical red-blue-red with a golden Soyombo symbol on the left red stripe.":
      "Faixas verticais vermelha, azul e vermelha, com o símbolo soyombo dourado na faixa vermelha da esquerda.",
    "Mongolia has the lowest population density of any country in the world.":
      "A Mongólia tem a menor densidade populacional de todos os países do mundo.",
    // MM Myanmar
    "Horizontal yellow-green-red with a large white five-pointed star in the centre.":
      "Faixas horizontais amarela, verde e vermelha, com uma grande estrela branca de cinco pontas no centro.",
    "Myanmar produces more than 70% of the world's high-quality jadeite jade.":
      "Mianmar produz mais de 70% do jade jadeíta de alta qualidade do mundo.",
    // NP Nepal
    "The world's only non-rectangular national flag — two stacked red triangles with blue borders.":
      "A única bandeira nacional do mundo que não é retangular: dois triângulos vermelhos, um sobre o outro, com bordas azuis.",
    "Nepal is home to eight of the world's ten tallest mountains, including Mount Everest.":
      "O Nepal abriga oito das dez montanhas mais altas do mundo, entre elas o Everest.",
    // KP North Korea
    "Horizontal blue-red-blue with white borders, and a white circle with a red star on the red stripe.":
      "Faixas horizontais azul, vermelha e azul com bordas brancas, e um círculo branco com uma estrela vermelha na faixa vermelha.",
    "North Korea and South Korea are still technically at war — only an armistice, not a peace treaty, was signed in 1953.":
      "A Coreia do Norte e a Coreia do Sul ainda estão tecnicamente em guerra: em 1953 só foi assinado um armistício, não um tratado de paz.",
    // PK Pakistan
    "Dark green with a white vertical stripe at the hoist and a white crescent and star.":
      "Verde-escuro com uma faixa vertical branca junto ao mastro e um crescente e uma estrela brancos.",
    "Pakistan is home to five of the world's fourteen 8,000-metre peaks.":
      "O Paquistão abriga cinco dos 14 picos com mais de 8 mil metros do mundo.",
    // PH Philippines
    "Horizontal blue-over-red with a white equilateral triangle at the hoist containing a sun and three stars.":
      "Azul em cima e vermelho embaixo, com um triângulo equilátero branco junto ao mastro que traz um sol e três estrelas.",
    "The Philippine flag is flown upside down, with red on top, to show that the country is at war.":
      "A bandeira das Filipinas é hasteada de cabeça para baixo, com o vermelho em cima, para mostrar que o país está em guerra.",
    // SG Singapore
    "Horizontal red-over-white with a white crescent and five white stars on the red half.":
      "Vermelho em cima e branco embaixo, com um crescente branco e cinco estrelas brancas na metade vermelha.",
    "The five stars on Singapore's flag stand for democracy, peace, progress, justice and equality.":
      "As cinco estrelas da bandeira de Singapura representam a democracia, a paz, o progresso, a justiça e a igualdade.",
    // LK Sri Lanka
    "Dark red with a golden lion holding a sword, surrounded by four bo leaves; green and orange vertical stripes on the left.":
      "Vermelho-escuro com um leão dourado segurando uma espada, cercado por quatro folhas de bo; faixas verticais verde e laranja à esquerda.",
    "In 1960 Sri Lanka elected the world's first female prime minister, Sirimavo Bandaranaike.":
      "Em 1960, o Sri Lanka elegeu a primeira mulher primeira-ministra do mundo, Sirimavo Bandaranaike.",
    // KR South Korea
    "White with a red-blue yin-yang (Taeguk) circle and four black trigrams in the corners.":
      "Branca com um círculo yin-yang vermelho e azul (taeguk) e quatro trigramas pretos nos cantos.",
    "South Korea's flag, the Taegukgi, surrounds its red-and-blue yin-yang with four trigrams for heaven, earth, water and fire.":
      "A bandeira da Coreia do Sul, a Taegukgi, cerca seu yin-yang vermelho e azul com quatro trigramas que representam o céu, a terra, a água e o fogo.",
    // TW Taiwan
    "Red field with a blue canton bearing a white sun of twelve rays — the \"Blue Sky, White Sun\".":
      "Campo vermelho com um cantão azul que traz um sol branco de doze raios: o “Céu Azul, Sol Branco”.",
    "Taiwan, officially the Republic of China, produces the majority of the world's most advanced semiconductors; Taipei 101 was the world's tallest building from 2004 to 2010.":
      "Taiwan, oficialmente República da China, produz a maioria dos semicondutores mais avançados do mundo; o Taipei 101 foi o prédio mais alto do mundo de 2004 a 2010.",
    // TJ Tajikistan
    "Horizontal red-white-green with a gold crown and seven stars in the centre white stripe.":
      "Faixas horizontais vermelha, branca e verde, com uma coroa dourada e sete estrelas na faixa branca central.",
    "Mountains cover more than 90% of Tajikistan, and its Pamirs are known as the \"Roof of the World\".":
      "As montanhas cobrem mais de 90% do Tadjiquistão, e seu Pamir é conhecido como o “Teto do Mundo”.",
    // TH Thailand
    "Horizontal red-white-blue-white-red — the blue centre stripe is twice the width of the others.":
      "Faixas horizontais vermelha, branca, azul, branca e vermelha: a azul central tem o dobro da largura das outras.",
    "Thailand is one of the world's biggest rice exporters and the only South-East Asian country never colonised by a European power.":
      "A Tailândia é um dos maiores exportadores de arroz do mundo e o único país do Sudeste Asiático que nunca foi colonizado por uma potência europeia.",
    // TL Timor-Leste
    "Black triangle at hoist with a white star, red field, yellow triangle behind the black.":
      "Triângulo preto junto ao mastro com uma estrela branca, campo vermelho e um triângulo amarelo atrás do preto.",
    "Timor-Leste is one of the world's newest countries, gaining independence in 2002.":
      "Timor-Leste é um dos países mais novos do mundo: conquistou a independência em 2002.",
    // TM Turkmenistan
    "Dark green with a vertical red stripe near the hoist bearing intricate carpet gul patterns.":
      "Verde-escuro com uma faixa vertical vermelha perto do mastro, com intrincados padrões de tapete (guls).",
    "Turkmenistan has one of the world's largest natural gas reserves and a burning crater called \"The Door to Hell.\"":
      "O Turcomenistão tem uma das maiores reservas de gás natural do mundo e uma cratera em chamas chamada “Porta do Inferno”.",
    // UZ Uzbekistan
    "Horizontal blue-white-green with thin red borders and a crescent with twelve stars on the blue stripe.":
      "Faixas horizontais azul, branca e verde com finas bordas vermelhas, e um crescente com doze estrelas na faixa azul.",
    "Uzbekistan's Muruntau, in the Kyzylkum Desert, is one of the largest open-pit gold mines in the world.":
      "Muruntau, no deserto de Kyzylkum, no Uzbequistão, é uma das maiores minas de ouro a céu aberto do mundo.",
    // VN Vietnam
    "Solid red with ONE large five-pointed yellow star in the centre. China has FIVE stars in the upper left.":
      "Toda vermelha, com UMA grande estrela amarela de cinco pontas no centro. A da China tem CINCO estrelas no canto superior esquerdo.",
    "Vietnam is one of the world's largest exporters of coffee, second only to Brazil.":
      "O Vietnã é um dos maiores exportadores de café do mundo, atrás apenas do Brasil.",

    // ── Middle East ─────────────────────────────────────────────────
    // BH Bahrain
    "Red with a white band at the hoist ending in five white points. Qatar is similar but maroon, longer and with nine points.":
      "Vermelha com uma faixa branca junto ao mastro que termina em cinco pontas brancas. A do Catar é parecida, mas bordô, mais comprida e com nove pontas.",
    "Bahrain struck oil in 1932, the first discovery on the Arab side of the Persian Gulf.":
      "O Barein encontrou petróleo em 1932, a primeira descoberta no lado árabe do golfo Pérsico.",
    // IR Iran
    "Horizontal green-white-red with the Allah emblem and \"Allahu Akbar\" inscribed on the borders.":
      "Faixas horizontais verde, branca e vermelha, com o emblema de Alá e a inscrição “Allahu Akbar” nas bordas das faixas.",
    "The words \"Allahu Akbar\" are written 22 times along the edges of Iran's flag, 11 times each on the green and red bands.":
      "As palavras “Allahu Akbar” aparecem 22 vezes nas bordas da bandeira do Irã: 11 na faixa verde e 11 na vermelha.",
    // IQ Iraq
    "Horizontal red-white-black with the Takbir written in Arabic in the white stripe.":
      "Faixas horizontais vermelha, branca e preta, com o takbir escrito em árabe na faixa branca.",
    "Iraq (Mesopotamia) is called the cradle of civilisation: some of the earliest known writing, law codes and wheels come from there.":
      "O Iraque (Mesopotâmia) é chamado de berço da civilização: de lá vêm alguns dos registros escritos, códigos de leis e rodas mais antigos que se conhecem.",
    // IL Israel
    "White with two horizontal blue stripes and a blue Star of David in the centre.":
      "Branca com duas faixas horizontais azuis e uma estrela de Davi azul no centro.",
    "The blue stripes on Israel's flag are modelled on the tallit, the Jewish prayer shawl.":
      "As faixas azuis da bandeira de Israel foram inspiradas no talit, o xale de oração judaico.",
    // JO Jordan
    "Horizontal black-white-green with a red triangle at the hoist containing a white seven-pointed star.":
      "Faixas horizontais preta, branca e verde, com um triângulo vermelho junto ao mastro que traz uma estrela branca de sete pontas.",
    "Jordan is home to Petra, the ancient rose-red city carved into rock, one of the New Seven Wonders.":
      "A Jordânia abriga Petra, a antiga cidade de tom rosado esculpida na rocha, uma das sete novas maravilhas do mundo.",
    // KW Kuwait
    "Horizontal green-white-red with a black trapezoid at the hoist.":
      "Faixas horizontais verde, branca e vermelha, com um trapézio preto junto ao mastro.",
    "Kuwait adopted a constitution in 1962 and elected a parliament in 1963, the first Arab Gulf monarchy to do so.":
      "O Kuwait adotou uma constituição em 1962 e elegeu um parlamento em 1963: foi a primeira monarquia árabe do Golfo a fazer isso.",
    // LB Lebanon
    "Horizontal red-white-red with a green cedar tree in the white centre.":
      "Faixas horizontais vermelha, branca e vermelha, com um cedro verde no centro branco.",
    "Lebanon's flag is one of the few national flags with a tree on it: the Lebanese cedar, which grows in the country's mountains.":
      "A bandeira do Líbano é uma das poucas bandeiras nacionais com uma árvore: o cedro-do-líbano, que cresce nas montanhas do país.",
    // OM Oman
    "Horizontal white-red-green with a vertical red stripe at the hoist bearing the Omani coat of arms.":
      "Faixas horizontais branca, vermelha e verde, com uma faixa vertical vermelha junto ao mastro que traz o emblema nacional.",
    "Oman has been continuously ruled by the same family, the Al Said dynasty, since 1744.":
      "A mesma família, a dinastia Al Said, governa Omã sem interrupção desde 1744.",
    // PS Palestine
    "Horizontal black-white-green with a red triangle at the hoist — similar to Jordan but no star.":
      "Faixas horizontais preta, branca e verde, com um triângulo vermelho junto ao mastro: parecida com a da Jordânia, mas sem estrela.",
    "Palestine is recognised as a state by more than 150 of the 193 UN member states.":
      "A Palestina é reconhecida como estado por mais de 150 dos 193 estados-membros da ONU.",
    // QA Qatar
    "Maroon (not red) with a serrated white stripe on the left. Bahrain is red, not maroon.":
      "Bordô (não vermelha), com uma faixa branca serrilhada à esquerda. A do Barein é vermelha, não bordô.",
    "Qatar's flag is the only national flag more than twice as long as it is tall, at a ratio of 11:28.":
      "A bandeira do Catar é a única bandeira nacional mais de duas vezes mais comprida do que alta, na proporção 11:28.",
    // SA Saudi Arabia
    "Dark green with white Arabic script (the Shahada) and a white sword below it.":
      "Verde-escuro com uma inscrição branca em árabe (a shahada) e uma espada branca embaixo.",
    "Saudi Arabia is the world's largest country with no permanent river.":
      "A Arábia Saudita é o maior país do mundo sem nenhum rio permanente.",
    // SY Syria
    "Horizontal green-white-black with three red stars in the white stripe.":
      "Faixas horizontais verde, branca e preta, com três estrelas vermelhas na faixa branca.",
    "Syria is home to Damascus, one of the oldest continuously inhabited cities in the world.":
      "A Síria abriga Damasco, uma das cidades habitadas sem interrupção mais antigas do mundo.",
    // TR Turkey
    "Red with a white crescent and five-pointed star. Tunisia is similar but has a white disc behind the crescent.":
      "Vermelha com um crescente branco e uma estrela de cinco pontas. A da Tunísia é parecida, mas tem um disco branco atrás do crescente.",
    "Istanbul straddles the Bosphorus, with about two-thirds of its people in Europe and the rest in Asia.":
      "Istambul se estende dos dois lados do Bósforo: cerca de dois terços de seus habitantes vivem na Europa e o resto na Ásia.",
    // AE UAE
    "Horizontal green-white-black with a vertical red stripe at the hoist.":
      "Faixas horizontais verde, branca e preta, com uma faixa vertical vermelha junto ao mastro.",
    "The UAE is home to the world's tallest building, the Burj Khalifa, at 828 metres.":
      "Os Emirados Árabes Unidos abrigam o prédio mais alto do mundo, o Burj Khalifa, com 828 metros.",
    // YE Yemen
    "Simple horizontal red-white-black stripes, no symbol. Similar to Egypt and Iraq but with NO emblem.":
      "Simples faixas horizontais vermelha, branca e preta, sem símbolo. Parecida com as do Egito e do Iraque, mas SEM emblema.",
    "Yemen is home to the ancient city of Shibam, nicknamed the \"Manhattan of the Desert\" for its skyscraper mudbrick towers.":
      "O Iêmen abriga a antiga cidade de Shibam, apelidada de “Manhattan do deserto” por suas torres de adobe que parecem arranha-céus.",

    // ── Americas ────────────────────────────────────────────────────
    // AG Antigua and Barbuda
    "Red field with a large V of black, blue and white, and a golden sun rising from the black band.":
      "Campo vermelho com um grande V preto, azul e branco, e um sol dourado nascendo da faixa preta.",
    "Antigua has 365 beaches — one for every day of the year, according to local legend.":
      "Antígua tem 365 praias, uma para cada dia do ano, segundo a lenda local.",
    // AR Argentina
    "Horizontal light blue-white-light blue with a yellow Sun of May in the centre.":
      "Faixas horizontais azul-claro, branca e azul-claro, com um Sol de Maio amarelo no centro.",
    "Argentina has produced more Nobel Prize winners in the sciences than any other Latin American country.":
      "A Argentina já teve mais ganhadores do Prêmio Nobel nas ciências do que qualquer outro país da América Latina.",
    // BS Bahamas
    "Horizontal blue-gold-blue with a black equilateral triangle at the hoist.":
      "Faixas horizontais azul, dourada e azul, com um triângulo equilátero preto junto ao mastro.",
    "The Bahamas is made up of about 700 islands, and Columbus made his first landfall in the Americas there, in 1492.":
      "As Bahamas são formadas por cerca de 700 ilhas, e foi lá que Colombo desembarcou pela primeira vez nas Américas, em 1492.",
    // BB Barbados
    "Vertical blue-gold-blue with a broken black trident (Neptune's trident) in the centre.":
      "Faixas verticais azul, dourada e azul, com um tridente preto quebrado (o tridente de Netuno) no centro.",
    "Barbados's parliament, first held in 1639, is the third-oldest legislature in the Americas.":
      "O Parlamento de Barbados, reunido pela primeira vez em 1639, é o terceiro órgão legislativo mais antigo das Américas.",
    // BZ Belize
    "Royal blue with red stripes top and bottom, and a white circle with the coat of arms in the centre.":
      "Azul royal com faixas vermelhas em cima e embaixo, e um círculo branco com o brasão no centro.",
    "Belize is home to the world's second-largest barrier reef, the Mesoamerican Barrier Reef.":
      "Belize abriga a segunda maior barreira de corais do mundo, a Barreira de Corais Mesoamericana.",
    // BO Bolivia
    "Horizontal red-yellow-green with the Bolivian coat of arms in the centre.":
      "Faixas horizontais vermelha, amarela e verde, com o brasão nacional no centro.",
    "Bolivia has two capital cities: Sucre (constitutional) and La Paz (seat of government).":
      "A Bolívia tem duas capitais: Sucre (constitucional) e La Paz (sede do governo).",
    // BR Brazil
    "Green field with a yellow diamond, blue globe with stars and the motto \"Ordem e Progresso.\"":
      "Campo verde com um losango amarelo, um globo azul com estrelas e o lema “Ordem e Progresso”.",
    "Brazil is the only country in the Americas where Portuguese is the official language.":
      "O Brasil é o único país das Américas que tem o português como idioma oficial.",
    // CA Canada
    "Vertical red-white-red with a red maple leaf in the white centre.":
      "Faixas verticais vermelha, branca e vermelha, com uma folha de bordo vermelha no centro branco.",
    "Canada has the world's longest coastline at over 202,000 km and 20% of the world's freshwater.":
      "O Canadá tem o litoral mais extenso do mundo, com mais de 202 mil km, e 20% da água doce do planeta.",
    // CL Chile
    "Horizontal white-over-red with a blue canton containing a white star in the upper left.":
      "Branco em cima e vermelho embaixo, com um cantão azul no canto superior esquerdo que traz uma estrela branca.",
    "Chile stretches about 4,270 km from north to south but averages only 177 km wide.":
      "O Chile se estende por cerca de 4.270 km de norte a sul, mas tem em média só 177 km de largura.",
    // CO Colombia
    "Horizontal yellow-blue-red stripes, yellow being the widest.":
      "Faixas horizontais amarela, azul e vermelha; a amarela é a mais larga.",
    "Colombia is the world's largest producer of emeralds and the second-largest exporter of flowers, after the Netherlands.":
      "A Colômbia é o maior produtor de esmeraldas do mundo e o segundo maior exportador de flores, atrás dos Países Baixos.",
    // CR Costa Rica
    "Horizontal blue-white-red-white-blue with a red centre band twice as wide as the others (the state flag adds a coat of arms).":
      "Faixas horizontais azul, branca, vermelha, branca e azul; a vermelha central tem o dobro da largura das outras (a versão usada pelo governo acrescenta um brasão).",
    "Costa Rica has no army — it abolished its military in 1948 and is one of the most biodiverse countries on Earth.":
      "A Costa Rica não tem exército (aboliu as Forças Armadas em 1948) e é um dos países com maior biodiversidade da Terra.",
    // CU Cuba
    "Five horizontal stripes (blue-white alternating) with a red equilateral triangle and white star at the hoist.":
      "Cinco faixas horizontais (azuis e brancas alternadas) com um triângulo equilátero vermelho e uma estrela branca junto ao mastro.",
    "Cuba has one of the highest literacy rates in the world at over 99%.":
      "Cuba tem uma das maiores taxas de alfabetização do mundo: mais de 99%.",
    // DM Dominica
    "Green with a cross of yellow-black-white and a purple Sisserou parrot in the centre.":
      "Verde com uma cruz de faixas amarela, preta e branca e um papagaio sisserou roxo no centro.",
    "Dominica's flag is one of very few with purple, on its Sisserou parrot; Nicaragua and El Salvador have a touch of it in their coats of arms.":
      "A bandeira da Dominica é uma das pouquíssimas com roxo, no papagaio sisserou; a Nicarágua e El Salvador têm um toque dessa cor em seus brasões.",
    // DO Dominican Republic
    "Quartered blue-red with a white cross and coat of arms in the centre.":
      "Esquartelada em azul e vermelho, com uma cruz branca e um brasão no centro.",
    "The Dominican Republic's flag is the only national flag with a Bible on it, open at the Gospel of John in the coat of arms.":
      "A bandeira da República Dominicana é a única bandeira nacional com uma Bíblia: ela aparece no brasão, aberta no Evangelho de João.",
    // EC Ecuador
    "Horizontal yellow-blue-red with a double-width yellow stripe, like Colombia, but with a coat of arms (a condor above Mount Chimborazo) in the centre.":
      "Faixas horizontais amarela, azul e vermelha, com a amarela duas vezes mais larga, como a da Colômbia, mas com um brasão no centro (um condor sobre o monte Chimborazo).",
    "Ecuador is named after the Equator, which runs through the northern outskirts of its capital, Quito.":
      "O Equador deve seu nome à linha do equador, que passa pelos arredores ao norte da capital, Quito.",
    // SV El Salvador
    "Horizontal blue-white-blue with the coat of arms in the white centre stripe.":
      "Faixas horizontais azul, branca e azul, com o brasão na faixa branca central.",
    "El Salvador is the smallest country in Central America and the most densely populated.":
      "El Salvador é o menor país da América Central e o mais densamente povoado.",
    // GD Grenada
    "Red border with yellow stars, green-yellow-green triangles inside, and a red disc with a yellow star plus a nutmeg.":
      "Borda vermelha com estrelas amarelas, triângulos verdes e amarelos por dentro e um disco vermelho com uma estrela amarela, além de uma noz-moscada.",
    "Grenada is known as the \"Island of Spice\", and a nutmeg, its best-known crop, appears on its flag.":
      "Granada é conhecida como a “Ilha das Especiarias”, e uma noz-moscada, seu cultivo mais famoso, aparece na bandeira.",
    // GT Guatemala
    "Vertical light blue-white-light blue with the Guatemalan coat of arms in the white centre.":
      "Faixas verticais azul-claro, branca e azul-claro, com o brasão nacional no centro branco.",
    "Guatemala is home to Tikal, one of the largest Mayan cities and a UNESCO World Heritage Site.":
      "A Guatemala abriga Tikal, uma das maiores cidades maias e Patrimônio Mundial da Unesco.",
    // GY Guyana
    "Green with a white-edged golden arrowhead, and a black-edged red triangle at the hoist (the Golden Arrowhead).":
      "Verde com uma ponta de flecha dourada de borda branca e um triângulo vermelho de borda preta junto ao mastro (a “Ponta de Flecha Dourada”).",
    "Guyana is the only English-speaking country in South America.":
      "A Guiana é o único país de língua inglesa da América do Sul.",
    // HT Haiti
    "Horizontal blue-over-red with the Haitian coat of arms on a white square in the centre.":
      "Azul em cima e vermelho embaixo, com o brasão nacional sobre um quadrado branco no centro.",
    "Haiti was the first Black republic in history, achieving independence from France in 1804.":
      "O Haiti foi a primeira república negra da história e conquistou a independência da França em 1804.",
    // HN Honduras
    "Horizontal blue-white-blue with five blue stars in the white stripe.":
      "Faixas horizontais azul, branca e azul, com cinco estrelas azuis na faixa branca.",
    "Honduras is home to Copán, one of the most important Maya archaeological sites in the world.":
      "Honduras abriga Copán, um dos sítios arqueológicos maias mais importantes do mundo.",
    // JM Jamaica
    "Diagonal gold cross (saltire) dividing green upper/lower triangles from black left/right triangles.":
      "Uma cruz de Santo André dourada separa os triângulos verdes de cima e de baixo dos triângulos pretos da esquerda e da direita.",
    "Jamaica is the birthplace of reggae, and its black, green and gold flag is the only national flag with no red, white or blue.":
      "A Jamaica é o berço do reggae, e sua bandeira preta, verde e dourada é a única bandeira nacional sem vermelho, branco ou azul.",
    // MX Mexico
    "Vertical green-white-red with a detailed eagle-on-cactus coat of arms in the white band.":
      "Faixas verticais verde, branca e vermelha, com um brasão detalhado de uma águia sobre um cacto na faixa branca.",
    "Mexico City sits on a drained lake bed, and parts of it are sinking by more than 20 cm a year.":
      "A Cidade do México fica sobre o leito de um lago drenado, e partes dela afundam mais de 20 cm por ano.",
    // NI Nicaragua
    "Horizontal blue-white-blue with the Nicaraguan coat of arms containing a rainbow and triangle.":
      "Faixas horizontais azul, branca e azul, com o brasão nacional, que contém um arco-íris e um triângulo.",
    "Lake Nicaragua, the largest lake in Central America, holds Ometepe, an island made of two volcanoes, one of them still active.":
      "O lago Nicarágua, o maior da América Central, abriga Ometepe, uma ilha formada por dois vulcões, um deles ainda ativo.",
    // PA Panama
    "Quartered white-red (top) and blue-white (bottom) with a blue star and red star in the white quarters.":
      "Esquartelada: branco e vermelho em cima, azul e branco embaixo, com uma estrela azul e uma estrela vermelha nos quartos brancos.",
    "The Panama Canal, opened in 1914, lets ships cross between the Atlantic and Pacific without sailing around South America.":
      "O Canal do Panamá, inaugurado em 1914, permite que navios passem do Atlântico ao Pacífico sem contornar a América do Sul.",
    // PY Paraguay
    "Horizontal red-white-blue — the only national flag with different emblems on each side.":
      "Faixas horizontais vermelha, branca e azul: a única bandeira nacional com emblemas diferentes em cada lado.",
    "Paraguay is one of the few countries where most people speak an indigenous language: Guaraní, official alongside Spanish.":
      "O Paraguai é um dos poucos países onde a maioria das pessoas fala uma língua indígena: o guarani, oficial junto com o espanhol.",
    // PE Peru
    "Vertical red-white-red, no emblem on the plain national flag (coat of arms only on state flag).":
      "Faixas verticais vermelha, branca e vermelha; a bandeira nacional simples não tem emblema (o brasão só aparece na versão usada pelo governo).",
    "Peru is home to Machu Picchu and the Amazon River (measured by volume, the world's largest).":
      "O Peru abriga Machu Picchu e o rio Amazonas (o maior do mundo em volume de água).",
    // KN Saint Kitts and Nevis
    "Diagonal green-black-red with two white stars on the black stripe.":
      "Dividida na diagonal em verde, preto e vermelho, com duas estrelas brancas na faixa preta.",
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere.":
      "São Cristóvão e Névis é o menor estado soberano do hemisfério ocidental.",
    // LC Saint Lucia
    "Cerulean blue with a white-edged black triangle and a smaller gold triangle in front of it.":
      "Azul-cerúleo com um triângulo preto de borda branca e, na frente dele, um triângulo dourado menor.",
    "The triangles on Saint Lucia's flag represent the Pitons, the island's famous twin volcanic peaks.":
      "Os triângulos da bandeira de Santa Lúcia representam os Pitons, os famosos picos vulcânicos gêmeos da ilha.",
    // VC Saint Vincent and the Grenadines
    "Vertical blue-yellow-green with three green diamonds arranged in a V shape on the yellow stripe.":
      "Faixas verticais azul, amarela e verde, com três losangos verdes formando um V na faixa amarela.",
    "The three green diamonds on Saint Vincent's flag form a V for Vincent, giving the flag its nickname, \"the Gems\".":
      "Os três losangos verdes da bandeira de São Vicente formam um V, de Vincent (Vicente). Como em inglês eles se chamam “diamonds”, a bandeira ganhou o apelido de “the Gems” (“as joias”).",
    // SR Suriname
    "Horizontal green-white-red-white-green with a yellow star in the red stripe.":
      "Faixas horizontais verde, branca, vermelha, branca e verde, com uma estrela amarela na faixa vermelha.",
    "Suriname is the smallest independent country in South America.":
      "O Suriname é o menor país independente da América do Sul.",
    // TT Trinidad and Tobago
    "Red field with a black diagonal stripe bordered in white from upper left to lower right.":
      "Campo vermelho com uma faixa diagonal preta de borda branca, do canto superior esquerdo ao inferior direito.",
    "Trinidad is the birthplace of the steelpan, developed from oil drums in the 1930s and 1940s and now the national instrument.":
      "Trinidad é o berço do steelpan, tambor de aço criado a partir de barris de petróleo nas décadas de 1930 e 1940 e hoje o instrumento nacional.",
    // US United States
    "Thirteen red-white stripes with a blue canton bearing 50 white stars.":
      "Treze listras vermelhas e brancas, com um cantão azul que traz 50 estrelas brancas.",
    "Today's 50-star US flag, flown since 1960, is the 27th official version of the design.":
      "A atual bandeira dos EUA, com 50 estrelas e usada desde 1960, é a 27ª versão oficial do desenho.",
    // UY Uruguay
    "Horizontal white and light blue stripes with a golden Sun of May in the white canton.":
      "Faixas horizontais brancas e azul-claro, com um Sol de Maio dourado no cantão branco.",
    "Uruguay was the first country to give a free laptop to every child in its state primary schools, through Plan Ceibal.":
      "O Uruguai foi o primeiro país a dar um notebook gratuito a cada criança das escolas primárias públicas, com o Plano Ceibal.",
    // VE Venezuela
    "Horizontal yellow-blue-red with eight white stars in an arc on the blue stripe (the state flag adds a coat of arms on the left).":
      "Faixas horizontais amarela, azul e vermelha, com oito estrelas brancas em arco na faixa azul (a versão usada pelo governo acrescenta um brasão à esquerda).",
    "Venezuela has the world's largest proven oil reserves and Angel Falls, the world's highest uninterrupted waterfall.":
      "A Venezuela tem as maiores reservas comprovadas de petróleo do mundo e o Salto Ángel, a cachoeira de queda ininterrupta mais alta do mundo.",

    // ── Oceania ─────────────────────────────────────────────────────
    // AU Australia
    "Union Jack + large 7-pointed Commonwealth Star + 5-star Southern Cross. New Zealand has only 4 stars.":
      "Union Jack + grande Estrela da Federação de 7 pontas + Cruzeiro do Sul de 5 estrelas. A da Nova Zelândia tem só 4 estrelas.",
    "Australia is the only country that covers a whole continental mainland, and it has more than twice as many sheep as people.":
      "A Austrália é o único país que ocupa um continente inteiro, e tem mais de duas ovelhas por habitante.",
    // FJ Fiji
    "Light blue with the Union Jack in the canton and the Fijian shield on the right.":
      "Azul-claro com a Union Jack no cantão e o escudo nacional à direita.",
    "Fiji is an archipelago of over 330 islands, of which about 110 are permanently inhabited.":
      "Fiji é um arquipélago de mais de 330 ilhas, das quais cerca de 110 são habitadas permanentemente.",
    // KI Kiribati
    "Red upper half with a yellow frigate bird over a rising sun; blue lower half with three wavy white stripes.":
      "Metade de cima vermelha, com uma ave fragata amarela sobre um sol nascente; metade de baixo azul, com três faixas onduladas brancas.",
    "Kiribati is the only country in the world to lie in all four hemispheres simultaneously.":
      "Quiribati é o único país do mundo que fica ao mesmo tempo nos quatro hemisférios.",
    // MH Marshall Islands
    "Blue with diagonal orange-white stripes from lower left to upper right and a white sun in the upper left.":
      "Azul com faixas diagonais laranja e branca, do canto inferior esquerdo ao superior direito, e um sol branco no canto superior esquerdo.",
    "The Marshall Islands was the site of 67 US nuclear tests between 1946 and 1958.":
      "As Ilhas Marshall foram palco de 67 testes nucleares dos EUA entre 1946 e 1958.",
    // FM Micronesia
    "Light blue with four white stars in a diamond pattern in the centre.":
      "Azul-claro com quatro estrelas brancas formando um losango no centro.",
    "Micronesia is made up of over 600 islands spread across the western Pacific Ocean.":
      "A Micronésia é formada por mais de 600 ilhas espalhadas pelo oeste do oceano Pacífico.",
    // NR Nauru
    "Blue with a yellow horizontal stripe and a white 12-pointed star below it on the left.":
      "Azul com uma faixa horizontal amarela e, abaixo dela, à esquerda, uma estrela branca de 12 pontas.",
    "Nauru is the world's smallest island nation and the world's smallest republic.":
      "Nauru é a menor nação insular e a menor república do mundo.",
    // NZ New Zealand
    "Union Jack + 4 red Southern Cross stars. Australia has 5 stars and a Commonwealth Star.":
      "Union Jack + 4 estrelas vermelhas do Cruzeiro do Sul. A da Austrália tem 5 estrelas e uma Estrela da Federação.",
    "New Zealand was the first country to grant women the right to vote, in 1893.":
      "A Nova Zelândia foi o primeiro país a dar às mulheres o direito de votar, em 1893.",
    // PW Palau
    "Light blue with a yellow circle offset slightly to the left of centre.":
      "Azul-claro com um círculo amarelo um pouco à esquerda do centro.",
    "Palau's Jellyfish Lake is filled with millions of golden jellyfish, whose sting is too mild for swimmers to notice.":
      "O Lago das Águas-Vivas, em Palau, está cheio de milhões de águas-vivas douradas, cuja queimadura é tão fraca que os banhistas nem percebem.",
    // PG Papua New Guinea
    "Diagonal red-over-black with a yellow bird of paradise on the red and a white Southern Cross on the black.":
      "Dividida na diagonal, vermelha em cima e preta embaixo, com uma ave-do-paraíso amarela no vermelho e o Cruzeiro do Sul branco no preto.",
    "Papua New Guinea has the most languages of any country — over 800 distinct languages.":
      "A Papua-Nova Guiné é o país com mais idiomas do mundo: mais de 800 línguas diferentes.",
    // WS Samoa
    "Red with a blue rectangle in the upper left containing five white stars of the Southern Cross.":
      "Vermelha com um retângulo azul no canto superior esquerdo que traz cinco estrelas brancas do Cruzeiro do Sul.",
    "In 2011 Samoa moved to the west of the International Date Line, skipping 30 December entirely, so it is now one of the first countries to see each new day.":
      "Em 2011, a Samoa passou para o oeste da Linha Internacional de Data e pulou o dia 30 de dezembro inteiro; por isso, hoje é um dos primeiros países a ver cada novo dia.",
    // SB Solomon Islands
    "Diagonal blue-green split with a yellow stripe and five white stars on the blue section.":
      "Dividida na diagonal em azul e verde por uma faixa amarela, com cinco estrelas brancas na parte azul.",
    "The Solomon Islands was the site of some of the fiercest naval battles of World War II.":
      "As Ilhas Salomão foram palco de algumas das batalhas navais mais ferozes da Segunda Guerra Mundial.",
    // TO Tonga
    "Red with a white canton containing a red Greek cross.":
      "Vermelha com um cantão branco que traz uma cruz grega vermelha.",
    "Tonga is the only Pacific Island nation that was never fully colonised by a European power.":
      "Tonga é o único país insular do Pacífico que nunca foi totalmente colonizado por uma potência europeia.",
    // TV Tuvalu
    "Light blue with the Union Jack in the canton and nine yellow stars, one for each of its nine islands.":
      "Azul-claro com a Union Jack no cantão e nove estrelas amarelas que representam suas nove ilhas.",
    "Tuvalu is the world's fourth-smallest country and one of the most threatened by rising sea levels.":
      "Tuvalu é o quarto menor país do mundo e um dos mais ameaçados pela elevação do nível do mar.",
    // VU Vanuatu
    "Horizontal red-over-green split by a black triangle at the hoist with a yellow boar's tusk emblem.":
      "Vermelho em cima e verde embaixo, separados por um triângulo preto junto ao mastro com uma presa de javali amarela como emblema.",
    "The curled boar's tusk on Vanuatu's flag is a symbol of prosperity, and the two namele leaves inside it stand for peace.":
      "A presa de javali curvada da bandeira de Vanuatu simboliza a prosperidade, e as duas folhas de namele dentro dela representam a paz.",
  },
}

export default part
