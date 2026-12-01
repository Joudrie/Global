// French for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Fun Fact, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the French is updated, never a stale fact.
// Merged in ../fr-data.ts, the chunk loaded right after the first render.
//
// Facts must stay true: numbers, dates and names as in the English; French
// country and capital names (places.ts), each with its article and form from
// countryCase.ts → FR ("celui du Tchad", "comme celui de Monaco", "aux
// Palaos"); flag terms from glossary-fr.md ("bandes verticales bleue, jaune
// et rouge", "côté hampe", "croix de Saint-André", "armoiries"). Numbers as
// French writes them ("1 244", "0,44 km²", "90 %", "IXe siècle"), with their
// no-break spaces. A tip avoids naming its own country or demonym ("les
// armoiries nationales", "l’écu national"), as Describe-It leaves out a tip
// that names the answer.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {

    // ── Europe ──────────────────────────────────────────────────────
    // AL Albania
    "Black double-headed eagle on red field — no other European flag has this eagle.":
      "Aigle bicéphale noir sur fond rouge : aucun autre drapeau européen ne porte cet aigle.",
    "Albania's red flag with its black double-headed eagle was raised in Vlorë on 28 November 1912, the day the country declared independence.":
      "Le drapeau rouge de l’Albanie, avec son aigle bicéphale noir, a été hissé à Vlora le 28 novembre 1912, jour où le pays a proclamé son indépendance.",
    // AD Andorra
    "Vertical blue-yellow-red with a coat of arms in the yellow centre band.":
      "Bandes verticales bleue, jaune et rouge, avec des armoiries sur la bande jaune centrale.",
    "Andorra is the only country in the world whose official language is Catalan.":
      "L’Andorre est le seul pays au monde dont la langue officielle est le catalan.",
    // AT Austria
    "Simple horizontal red-white-red stripes — one of the oldest national flags still in use.":
      "De simples bandes horizontales rouge, blanche et rouge : l’un des plus anciens drapeaux nationaux encore en usage.",
    "Legend says Austria's red-white-red flag began at the Siege of Acre in 1191, when Duke Leopold V's white tunic was soaked in blood except under his belt.":
      "Selon la légende, le drapeau rouge-blanc-rouge de l’Autriche est né au siège de Saint-Jean-d’Acre, en 1191 : la tunique blanche du duc Léopold V était trempée de sang, sauf sous sa ceinture.",
    // BY Belarus
    "Red and green horizontal stripes with a decorative white-red vertical band at the hoist.":
      "Bandes horizontales rouge et verte, avec une bande ornementale verticale blanche et rouge près de la hampe.",
    "The red-and-white ornament on Belarus's flag is a folk pattern designed in 1917 by Matrona Markevich, like those woven into ceremonial rushnyk towels.":
      "L’ornement rouge et blanc du drapeau de la Biélorussie est un motif populaire dessiné en 1917 par Matrona Markevitch, comme ceux que l’on tisse sur les rouchnyks, des serviettes de cérémonie.",
    // BE Belgium
    "Vertical black-yellow-red stripes. Germany's similar colours are horizontal.":
      "Bandes verticales noire, jaune et rouge. Celui de l’Allemagne, aux couleurs proches, a des bandes horizontales.",
    "Belgium's flag officially has an unusual, almost square 13:15 shape, though it is rarely made in those proportions.":
      "Officiellement, le drapeau de la Belgique a une forme inhabituelle, presque carrée, de 13:15, même s’il est rarement fabriqué dans ces proportions.",
    // BA Bosnia and Herzegovina
    "Blue field with a yellow right-angled triangle and diagonal white stars.":
      "Fond bleu avec un triangle rectangle jaune et une rangée d’étoiles blanches en diagonale.",
    "Mostar's Stari Most, an Ottoman bridge completed in 1566, was destroyed in the Bosnian War in 1993 and rebuilt in 2004.":
      "Le Vieux Pont de Mostar (Stari Most), pont ottoman achevé en 1566, a été détruit en 1993 pendant la guerre de Bosnie-Herzégovine et reconstruit en 2004.",
    // BG Bulgaria
    "Horizontal white-green-red. Hungary is red-white-green. Italy is vertical green-white-red.":
      "Bandes horizontales blanche, verte et rouge. Celui de la Hongrie est rouge-blanc-vert ; celui de l’Italie, vert-blanc-rouge, à bandes verticales.",
    "The Cyrillic alphabet was created in the First Bulgarian Empire in the 9th century and is now used by about 250 million people.":
      "L’alphabet cyrillique est né au IXe siècle dans le Premier Empire bulgare ; il est aujourd’hui utilisé par environ 250 millions de personnes.",
    // HR Croatia
    "Horizontal red-white-blue with a distinctive red-and-white checkerboard shield in the centre.":
      "Bandes horizontales rouge, blanche et bleue, avec au centre un écu caractéristique en damier rouge et blanc.",
    "Croatia has 1,244 islands, islets and reefs along its Adriatic coast, but only about 50 of them are inhabited.":
      "La Croatie compte 1 244 îles, îlots et récifs le long de sa côte adriatique, mais seulement 50 environ sont habités.",
    // CY Cyprus
    "White flag with a copper-coloured map of the island above two crossed olive branches.":
      "Drapeau blanc avec une carte de l’île couleur cuivre, au-dessus de deux rameaux d’olivier croisés.",
    "Cyprus is one of only two countries whose flag shows a map of the country. The other is Kosovo.":
      "Chypre est l’un des deux seuls pays dont le drapeau montre la carte du pays. L’autre est le Kosovo.",
    // CZ Czech Republic
    "Horizontal white-red with a blue triangle on the left (hoist) side.":
      "Bandes horizontales blanche et rouge, avec un triangle bleu à gauche (côté hampe).",
    "The Czech Republic has the highest beer consumption per capita in the world.":
      "La Tchéquie détient la plus forte consommation de bière par habitant au monde.",
    // DK Denmark
    "Red with a white Nordic cross. Often called the oldest national flag in continuous use; legend says it fell from the sky in 1219.":
      "Rouge à croix nordique blanche. Souvent présenté comme le plus ancien drapeau national utilisé sans interruption ; selon la légende, il est tombé du ciel en 1219.",
    "Denmark consistently ranks as one of the happiest countries in the world.":
      "Le Danemark figure régulièrement parmi les pays les plus heureux du monde.",
    // EE Estonia
    "Horizontal blue-black-white — no other national flag has these three stripes.":
      "Bandes horizontales bleue, noire et blanche : aucun autre drapeau national n’a ces trois bandes.",
    "Estonia was the first country to hold a nationwide election with internet voting, for local councils in 2005, and the first to use it for parliament, in 2007.":
      "L’Estonie a été le premier pays à organiser une élection à l’échelle nationale avec vote par Internet, les municipales de 2005, puis le premier à l’utiliser pour des législatives, en 2007.",
    // FI Finland
    "White field with a blue Nordic cross slightly offset to the left.":
      "Fond blanc à croix nordique bleue, légèrement décalée vers la gauche.",
    "Finland has the most metal bands per capita of any country in the world.":
      "La Finlande compte plus de groupes de metal par habitant que n’importe quel autre pays au monde.",
    // FR France
    "Vertical blue-white-red. Italy is vertical green-white-red. Ireland is green-white-orange.":
      "Bandes verticales bleue, blanche et rouge. Celui de l’Italie est vert-blanc-rouge, aussi à bandes verticales ; celui de l’Irlande, vert-blanc-orange.",
    "France is the most visited country in the world, welcoming about 100 million foreign tourists a year.":
      "La France est le pays le plus visité au monde : elle accueille environ 100 millions de touristes étrangers par an.",
    // DE Germany
    "Horizontal black-red-gold. Belgium's similar colours are vertical.":
      "Bandes horizontales noire, rouge et or. Celui de la Belgique, aux couleurs proches, a des bandes verticales.",
    "Germany gave the world Gutenberg's printing press and Benz's motor car, and has more UNESCO World Heritage Sites than almost any country.":
      "L’Allemagne a donné au monde la presse à imprimer de Gutenberg et l’automobile de Benz, et compte plus de sites du patrimoine mondial de l’UNESCO que presque tout autre pays.",
    // GR Greece
    "Nine alternating blue-white horizontal stripes with a blue canton holding a white cross.":
      "Neuf bandes horizontales, alternativement bleues et blanches, avec un canton bleu portant une croix blanche.",
    "Popular tradition says the nine stripes on Greece's flag stand for the nine syllables of \"Eleftheria i Thanatos\" — \"Freedom or Death\".":
      "Selon la tradition populaire, les neuf bandes du drapeau de la Grèce représentent les neuf syllabes de la devise « Eleftheria i Thanatos » (« La liberté ou la mort »).",
    // HU Hungary
    "Horizontal red-white-green (top to bottom). Italy is vertical green-white-red.":
      "Bandes horizontales rouge, blanche et verte (de haut en bas). Celui de l’Italie est vert-blanc-rouge, à bandes verticales.",
    "Hungarian inventors gave the world the Rubik's Cube, the modern ballpoint pen and holography.":
      "Des inventeurs hongrois ont donné au monde le Rubik’s Cube, le stylo à bille moderne et l’holographie.",
    // IS Iceland
    "Blue with a white-bordered red Nordic cross. Norway swaps the colours: red with a white-bordered blue cross.":
      "Bleu à croix nordique rouge bordée de blanc. Celui de la Norvège inverse les couleurs : rouge à croix bleue bordée de blanc.",
    "Iceland has no army and has not been at war with another country since gaining independence in 1944.":
      "L’Islande n’a pas d’armée et n’a été en guerre contre aucun autre pays depuis son indépendance, en 1944.",
    // IE Ireland
    "Vertical green-white-orange. Côte d'Ivoire is the exact mirror: orange-white-green.":
      "Bandes verticales verte, blanche et orange. Celui de la Côte d’Ivoire en est le reflet exact : orange-blanc-vert.",
    "Halloween owes many customs, like dressing up and going door to door, to Samhain, an ancient Gaelic festival celebrated in Ireland.":
      "Halloween doit bien des coutumes, comme se déguiser et aller de porte en porte, à Samain, une ancienne fête gaélique célébrée en Irlande.",
    // IT Italy
    "Vertical green-white-red. Ireland is green-white-orange. France is blue-white-red. Mexico has the same colours but with a coat of arms in the centre.":
      "Bandes verticales verte, blanche et rouge. Celui de l’Irlande est vert-blanc-orange, celui de la France bleu-blanc-rouge. Celui du Mexique a les mêmes couleurs, avec des armoiries au centre.",
    "Italy has more UNESCO World Heritage Sites than any other country in the world.":
      "L’Italie compte plus de sites du patrimoine mondial de l’UNESCO que n’importe quel autre pays au monde.",
    // XK Kosovo
    "Blue field with a golden map of Kosovo and six white stars above it.":
      "Fond bleu avec une carte dorée du pays et six étoiles blanches au-dessus.",
    "Kosovo declared independence in 2008 and is recognised by over 100 UN member states.":
      "Le Kosovo a proclamé son indépendance en 2008 ; il est reconnu par plus de 100 États membres de l’ONU.",
    // LV Latvia
    "Horizontal dark carmine red-white-dark carmine red. One of the world's oldest flag designs, first recorded around 1279.":
      "Bandes horizontales rouge carmin foncé, blanche et rouge carmin foncé. L’un des plus anciens drapeaux au monde, mentionné pour la première fois vers 1279.",
    "Riga has the world's highest concentration of Art Nouveau buildings — about a third of all buildings in its city centre.":
      "Riga possède la plus forte concentration de bâtiments Art nouveau au monde : environ un tiers des bâtiments de son centre-ville.",
    // LI Liechtenstein
    "Horizontal blue-red with a small gold crown in the upper left.":
      "Bandes horizontales bleue et rouge, avec une petite couronne dorée en haut à gauche.",
    "Liechtenstein is one of only two doubly landlocked countries, surrounded entirely by landlocked countries. The other is Uzbekistan.":
      "Le Liechtenstein est l’un des deux seuls pays doublement enclavés, entourés uniquement de pays sans accès à la mer. L’autre est l’Ouzbékistan.",
    // LT Lithuania
    "Horizontal yellow-green-red — the only flag in Europe with these three colours in this order.":
      "Bandes horizontales jaune, verte et rouge : le seul drapeau d’Europe avec ces trois couleurs dans cet ordre.",
    "Lithuania was the last country in Europe to officially adopt Christianity, in 1387.":
      "La Lituanie a été le dernier pays d’Europe à adopter officiellement le christianisme, en 1387.",
    // LU Luxembourg
    "Nearly identical to Netherlands but the bottom stripe is lighter (sky blue vs. navy).":
      "Presque identique à celui des Pays-Bas, mais la bande du bas est plus claire (bleu ciel au lieu de bleu marine).",
    "Luxembourg has the highest GDP per person in the European Union and one of the highest in the world.":
      "Le Luxembourg a le PIB par habitant le plus élevé de l’Union européenne et l’un des plus élevés au monde.",
    // MT Malta
    "Vertical white-red with a George Cross medal in the white canton.":
      "Bandes verticales blanche et rouge, avec la médaille de la croix de George dans le canton blanc.",
    "Malta is one of the world's smallest and most densely populated countries.":
      "Malte est l’un des pays les plus petits et les plus densément peuplés du monde.",
    // MD Moldova
    "Like Romania (blue-yellow-red) but has an eagle with a shield in the centre yellow stripe.":
      "Comme celui de la Roumanie (bleu-jaune-rouge), mais avec un aigle portant un écu sur la bande jaune centrale.",
    "Moldova's Mileștii Mici cellars hold the world's largest wine collection, about 1.5 million bottles, according to Guinness World Records.":
      "Les caves de Mileștii Mici, en Moldavie, abritent la plus grande collection de vins au monde, environ 1,5 million de bouteilles, selon le Livre Guinness des records.",
    // MC Monaco
    "Horizontal red-over-white in a roughly 4:5 ratio. Indonesia is wider (2:3). Poland is white-over-red.":
      "Rouge au-dessus, blanc en dessous, aux proportions d’environ 4:5. Celui de l’Indonésie est plus allongé (2:3) ; celui de la Pologne est blanc au-dessus, rouge en dessous.",
    "Monaco has no income tax, making it a magnet for the world's wealthiest people.":
      "Monaco n’a pas d’impôt sur le revenu, ce qui y attire les plus grandes fortunes du monde.",
    // ME Montenegro
    "Gold-bordered red field with a golden eagle and coat of arms in the centre.":
      "Fond rouge bordé d’or, avec au centre un aigle doré et des armoiries.",
    "Montenegro means \"Black Mountain\" in Venetian, a translation of its local name, Crna Gora, after the dark forests of Mount Lovćen.":
      "Le nom du Monténégro signifie « montagne noire » en vénitien : c’est la traduction de son nom local, Crna Gora, inspiré des sombres forêts du mont Lovćen.",
    // NL Netherlands
    "Horizontal red-white-blue. Luxembourg looks identical but has lighter blue. Russia's is also red-white-blue.":
      "Bandes horizontales rouge, blanche et bleue. Celui du Luxembourg semble identique, mais son bleu est plus clair. Celui de la Russie a aussi du rouge, du blanc et du bleu.",
    "The Netherlands has more bicycles than people — over 23 million bikes for about 18 million residents.":
      "Les Pays-Bas comptent plus de vélos que d’habitants : plus de 23 millions de vélos pour environ 18 millions d’habitants.",
    // MK North Macedonia
    "Red field with a golden sun with eight rays emanating from the centre.":
      "Fond rouge avec, au centre, un soleil doré d’où partent huit rayons.",
    "Mother Teresa was born in Skopje, now the capital of North Macedonia, in 1910.":
      "Mère Teresa est née en 1910 à Skopje, aujourd’hui capitale de la Macédoine du Nord.",
    // NO Norway
    "Red with a white-bordered blue Nordic cross offset left. Iceland swaps the colours: blue with a white-bordered red cross.":
      "Rouge à croix nordique bleue bordée de blanc, décalée vers la gauche. Celui de l’Islande inverse les couleurs : bleu à croix rouge bordée de blanc.",
    "Norway's sovereign wealth fund is the largest in the world, worth more than $2 trillion.":
      "Le fonds souverain de la Norvège est le plus important du monde : il vaut plus de 2 000 milliards de dollars.",
    // PL Poland
    "Horizontal white-over-red. Indonesia and Monaco are red-over-white (red on top).":
      "Deux bandes horizontales, blanche en haut, rouge en bas. Ceux de l’Indonésie et de Monaco sont inversés, avec le rouge en haut.",
    "Poland has the largest population of storks in Europe — about 25% of the world's white storks.":
      "La Pologne abrite la plus grande population de cigognes d’Europe : environ 25 % des cigognes blanches du monde.",
    // PT Portugal
    "Vertical green-red with a complex coat of arms straddling the two colour sections.":
      "Deux bandes verticales, verte et rouge, avec des armoiries complexes à cheval sur les deux couleurs.",
    "Portugal's borders have barely changed since the Treaty of Alcañices in 1297, making them among the oldest in Europe.":
      "Les frontières du Portugal ont à peine changé depuis le traité d’Alcañices, en 1297 : elles comptent parmi les plus anciennes d’Europe.",
    // RO Romania
    "Vertical blue-yellow-red. Chad is nearly identical, but its blue is darker.":
      "Bandes verticales bleue, jaune et rouge. Celui du Tchad est presque identique, mais son bleu est plus foncé.",
    "Romania's Bran Castle is marketed as Dracula's Castle, though most historians agree Vlad the Impaler never lived there.":
      "Le château de Bran, en Roumanie, est vendu comme le « château de Dracula », même si la plupart des historiens s’accordent à dire que Vlad l’Empaleur n’y a jamais vécu.",
    // RU Russia
    "Horizontal white-blue-red. The Netherlands is also red-white-blue but in different order.":
      "Bandes horizontales blanche, bleue et rouge. Celui des Pays-Bas a aussi du rouge, du blanc et du bleu, mais dans un autre ordre.",
    "Russia is the largest country in the world, spanning 11 time zones.":
      "La Russie est le plus grand pays du monde : elle s’étend sur 11 fuseaux horaires.",
    // SM San Marino
    "Horizontal white-over-light blue with a coat of arms in the centre.":
      "Blanc au-dessus, bleu clair en dessous, avec des armoiries au centre.",
    "San Marino claims to be the world's oldest republic, founded in 301 AD.":
      "Saint-Marin se présente comme la plus ancienne république du monde, fondée en 301.",
    // RS Serbia
    "Horizontal red-blue-white with a small coat of arms on the left.":
      "Bandes horizontales rouge, bleue et blanche, avec de petites armoiries à gauche.",
    "Serbia is one of the world's top raspberry producers, alongside Russia, Mexico and Poland.":
      "La Serbie est l’un des premiers producteurs de framboises au monde, avec la Russie, le Mexique et la Pologne.",
    // SK Slovakia
    "Horizontal white-blue-red with a Slovak double cross shield on the left.":
      "Bandes horizontales blanche, bleue et rouge, avec à gauche un écu à la croix double.",
    "Slovakia added its coat of arms to its white-blue-red flag in 1992, which helps tell it apart from Russia's.":
      "La Slovaquie a ajouté ses armoiries à son drapeau blanc-bleu-rouge en 1992, ce qui aide à le distinguer de celui de la Russie.",
    // SI Slovenia
    "Horizontal white-blue-red with a shield showing Mount Triglav and stars on the left.":
      "Bandes horizontales blanche, bleue et rouge, avec à gauche un écu montrant le mont Triglav et des étoiles.",
    "Slovenia was the first former Yugoslav republic to join both NATO and the EU.":
      "La Slovénie a été la première ex-république yougoslave à rejoindre à la fois l’OTAN et l’UE.",
    // ES Spain
    "Horizontal red-yellow-red, the yellow twice as wide, with the national coat of arms set towards the hoist.":
      "Bandes horizontales rouge, jaune et rouge, la jaune deux fois plus large, avec les armoiries nationales placées vers la hampe.",
    "Spain is home to La Tomatina — an annual festival where participants throw tomatoes at each other.":
      "L’Espagne accueille la Tomatina, une fête annuelle où les participants se lancent des tomates.",
    // SE Sweden
    "Blue with a yellow Nordic cross offset to the left.":
      "Bleu à croix nordique jaune, décalée vers la gauche.",
    "Sweden has given the world IKEA, Spotify, Minecraft, and the Nobel Prize.":
      "La Suède a donné au monde IKEA, Spotify, Minecraft et le prix Nobel.",
    // CH Switzerland
    "SQUARE (not rectangular) red flag with bold white plus sign that doesn't reach the edges.":
      "Drapeau rouge CARRÉ (et non rectangulaire), avec une épaisse croix blanche qui ne touche pas les bords.",
    "Switzerland has been neutral in international armed conflicts since 1815.":
      "La Suisse est neutre dans les conflits armés internationaux depuis 1815.",
    // UA Ukraine
    "Horizontal blue-over-yellow — the only European flag with exactly this simple two-colour horizontal split.":
      "Deux bandes horizontales, bleue en haut, jaune en bas : le seul drapeau européen partagé exactement ainsi, en deux couleurs.",
    "Ukraine has the largest territory of any country located entirely within Europe.":
      "L’Ukraine a le plus vaste territoire de tous les pays situés entièrement en Europe.",
    // GB United Kingdom
    "The Union Jack: overlapping red, white, and blue crosses of England, Scotland, and Ireland.":
      "L’Union Jack : les croix superposées de l’Angleterre, de l’Écosse et de l’Irlande, en rouge, blanc et bleu.",
    "Britain gave the world modern football, cricket, golf and tennis, and a Briton, Tim Berners-Lee, invented the World Wide Web.":
      "La Grande-Bretagne a donné au monde le football moderne, le cricket, le golf et le tennis, et c’est un Britannique, Tim Berners-Lee, qui a inventé le World Wide Web.",
    // VA Vatican City
    "Vertical yellow-white with the papal tiara and crossed keys emblem on the white half.":
      "Deux bandes verticales, jaune et blanche, avec la tiare pontificale et les clés croisées sur la moitié blanche.",
    "Vatican City is the world's smallest internationally recognised state at just 0.44 km².":
      "Avec seulement 0,44 km², le Vatican est le plus petit État reconnu internationalement au monde.",

    // ── Africa ──────────────────────────────────────────────────────
    // DZ Algeria
    "Green-white vertical with a red crescent and star in the centre.":
      "Deux bandes verticales, verte et blanche, avec un croissant et une étoile rouges au centre.",
    "Algeria is the largest country in Africa and the Arab world by total area.":
      "L’Algérie est le plus grand pays d’Afrique et du monde arabe par sa superficie.",
    // AO Angola
    "Horizontal red-over-black with a yellow machete, star, and half-gear wheel in the centre.":
      "Rouge au-dessus, noir en dessous, avec au centre une machette, une étoile et une demi-roue dentée jaunes.",
    "The machete and half cogwheel on Angola's flag stand for the country's farmers and industrial workers.":
      "La machette et la demi-roue dentée du drapeau de l’Angola représentent les paysans et les ouvriers du pays.",
    // BJ Benin
    "Vertical green stripe on the left, with horizontal yellow-red on the right.":
      "Une bande verticale verte à gauche ; à droite, deux bandes horizontales, jaune et rouge.",
    "Benin is considered the birthplace of Vodun (Voodoo), which originated here and spread to the Americas.":
      "Le Bénin est considéré comme le berceau du vodoun (vaudou), né sur son sol avant de gagner les Amériques.",
    // BW Botswana
    "Horizontal light blue-white-black-white-light blue stripes.":
      "Bandes horizontales bleu clair, blanche, noire, blanche et bleu clair.",
    "Botswana transformed from one of the poorest countries to a middle-income nation in just one generation through diamond revenues.":
      "Grâce aux revenus des diamants, le Botswana est passé en une seule génération de l’un des pays les plus pauvres du monde à un pays à revenu intermédiaire.",
    // BF Burkina Faso
    "Horizontal red-over-green with a yellow five-pointed star in the centre.":
      "Rouge au-dessus, vert en dessous, avec une étoile jaune à cinq branches au centre.",
    "Burkina Faso means \"Land of Incorruptible People\" in the Mossi and Dioula languages.":
      "Le nom Burkina Faso signifie « pays des hommes intègres » en mooré (la langue des Mossis) et en dioula.",
    // BI Burundi
    "Red-white-green divided diagonally by a white saltire, with three green-edged red stars on a white disc in the centre.":
      "Rouge et vert, partagé par une croix de Saint-André blanche, avec au centre trois étoiles rouges bordées de vert sur un disque blanc.",
    "Burundi's ritual dance of the royal drum has been on UNESCO's list of the Intangible Cultural Heritage of Humanity since 2014.":
      "La danse rituelle au tambour royal du Burundi est inscrite depuis 2014 sur la liste du patrimoine culturel immatériel de l’humanité de l’UNESCO.",
    // CM Cameroon
    "Vertical green-red-yellow with a single yellow star in the red centre.":
      "Bandes verticales verte, rouge et jaune, avec une seule étoile jaune au centre, sur le rouge.",
    "Cameroon is often called \"Africa in miniature\" because it contains nearly every major climate zone found in Africa.":
      "On surnomme souvent le Cameroun « l’Afrique en miniature », car on y trouve presque tous les grands climats du continent.",
    // CV Cape Verde
    "Blue with a horizontal red stripe and a ring of ten yellow stars on the left.":
      "Bleu avec une bande horizontale rouge et un cercle de dix étoiles jaunes à gauche.",
    "The ring of ten stars on Cape Verde's flag stands for the ten islands of the archipelago.":
      "Le cercle de dix étoiles du drapeau du Cap-Vert représente les dix îles de l’archipel.",
    // CF Central African Republic
    "Four horizontal stripes (blue, white, green, yellow) crossed by a vertical red stripe with a yellow star top left.":
      "Quatre bandes horizontales (bleue, blanche, verte, jaune) coupées par une bande verticale rouge, avec une étoile jaune en haut à gauche.",
    "The Central African Republic's flag joins France's blue and white to Africa's green and yellow with a red stripe for unity.":
      "Le drapeau de la Centrafrique unit le bleu et le blanc de la France au vert et au jaune de l’Afrique, avec une bande rouge pour l’unité.",
    // TD Chad
    "Vertical blue-yellow-red. Romania's blue is brighter; Chad's is a darker indigo.":
      "Bandes verticales bleue, jaune et rouge. Celui de la Roumanie a un bleu plus vif ; ici, c’est un indigo plus sombre.",
    "Lake Chad, once one of Africa's largest lakes, lost about 90% of its open water between the 1960s and the 1980s.":
      "Le lac Tchad, autrefois l’un des plus grands lacs d’Afrique, a perdu environ 90 % de sa surface en eau libre entre les années 1960 et les années 1980.",
    // KM Comoros
    "Four horizontal stripes of yellow, white, red and blue, with a green triangle at the hoist holding a white crescent and four stars.":
      "Quatre bandes horizontales jaune, blanche, rouge et bleue, avec un triangle vert côté hampe portant un croissant blanc et quatre étoiles.",
    "Comoros is the world's largest producer of ylang-ylang, a flower used in perfumes.":
      "Les Comores sont le premier producteur mondial d’ylang-ylang, une fleur utilisée en parfumerie.",
    // CG Republic of the Congo
    "Diagonal green-yellow-red stripes from lower left to upper right.":
      "Vert, jaune et rouge en bandes diagonales, du coin inférieur gauche au coin supérieur droit.",
    "The Republic of the Congo has one of the highest urbanisation rates in sub-Saharan Africa.":
      "La République du Congo a l’un des taux d’urbanisation les plus élevés d’Afrique subsaharienne.",
    // CD DR Congo
    "Blue with a diagonal red stripe edged in yellow and a yellow star in the upper left.":
      "Bleu avec une bande diagonale rouge bordée de jaune et une étoile jaune en haut à gauche.",
    "The DR Congo contains the world's second-largest tropical rainforest, after the Amazon.":
      "La RD Congo abrite la deuxième plus grande forêt tropicale humide du monde, après l’Amazonie.",
    // CI Côte d'Ivoire
    "Vertical orange-white-green. Ireland is the exact mirror: green-white-orange.":
      "Bandes verticales orange, blanche et verte. Celui de l’Irlande en est le reflet exact : vert-blanc-orange.",
    "Côte d'Ivoire produces about 40% of the world's cocoa supply.":
      "La Côte d’Ivoire produit environ 40 % du cacao mondial.",
    // DJ Djibouti
    "Horizontal light blue-over-green with a white triangle on the left containing a red star.":
      "Bleu clair au-dessus, vert en dessous, avec à gauche un triangle blanc portant une étoile rouge.",
    "Djibouti hosts more foreign military bases than almost any other country, due to its strategic location.":
      "Grâce à sa position stratégique, Djibouti accueille plus de bases militaires étrangères que presque tout autre pays.",
    // EG Egypt
    "Horizontal red-white-black with the Eagle of Saladin in the centre white stripe.":
      "Bandes horizontales rouge, blanche et noire, avec l’aigle de Saladin sur la bande blanche centrale.",
    "Egypt is home to the only surviving wonder of the ancient world — the Great Pyramid of Giza.":
      "L’Égypte abrite la seule merveille du monde antique encore debout : la grande pyramide de Gizeh.",
    // GQ Equatorial Guinea
    "Horizontal green-white-red with a blue triangle at the hoist and a silk-cotton tree coat of arms.":
      "Bandes horizontales verte, blanche et rouge, avec un triangle bleu côté hampe et des armoiries ornées d’un fromager.",
    "Equatorial Guinea is the only Spanish-speaking country in sub-Saharan Africa.":
      "La Guinée équatoriale est le seul pays hispanophone d’Afrique subsaharienne.",
    // ER Eritrea
    "Red triangle on the left (hoist) with a yellow olive wreath; horizontal green-blue stripes behind.":
      "Triangle rouge à gauche (côté hampe) portant une couronne d’olivier jaune ; derrière, deux bandes horizontales, verte et bleue.",
    "Eritrea gained independence from Ethiopia in 1993 after a 30-year war — one of Africa's longest.":
      "L’Érythrée a obtenu son indépendance de l’Éthiopie en 1993, après une guerre de 30 ans, l’une des plus longues d’Afrique.",
    // SZ Eswatini
    "Horizontal blue-yellow-red-yellow-blue with a black-and-white oxhide shield and spears in the centre.":
      "Bandes horizontales bleue, jaune, rouge, jaune et bleue, avec au centre un bouclier en peau de bœuf noir et blanc et des lances.",
    "Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.":
      "L’Eswatini (anciennement Swaziland) est l’une des dernières monarchies absolues au monde.",
    // ET Ethiopia
    "Horizontal green-yellow-red with a blue disc and yellow star in the centre.":
      "Bandes horizontales verte, jaune et rouge, avec au centre un disque bleu et une étoile jaune.",
    "Ethiopia beat Italy at the Battle of Adwa in 1896, and its green, yellow and red were adopted by many newly independent African nations.":
      "L’Éthiopie a battu l’Italie à la bataille d’Adoua en 1896, et son vert, son jaune et son rouge ont été adoptés par de nombreux pays africains devenus indépendants.",
    // GA Gabon
    "Horizontal green-yellow-blue stripes, no symbol — one of the simplest African flags.":
      "Bandes horizontales verte, jaune et bleue, sans symbole : l’un des drapeaux africains les plus simples.",
    "Gabon is over 85% forested and has set aside about 11% of its land as national parks.":
      "Le Gabon est couvert à plus de 85 % de forêts et a classé environ 11 % de son territoire en parcs nationaux.",
    // GM Gambia
    "Horizontal red-blue-green stripes separated by thin white lines.":
      "Bandes horizontales rouge, bleue et verte, séparées par de fins liserés blancs.",
    "The Gambia is the smallest country in mainland Africa, a thin sliver of land surrounding the Gambia River.":
      "La Gambie est le plus petit pays d’Afrique continentale : une mince bande de terre de part et d’autre du fleuve Gambie.",
    // GH Ghana
    "Horizontal red-gold-green with a single black star in the centre gold stripe.":
      "Bandes horizontales rouge, or et verte, avec une seule étoile noire sur la bande dorée centrale.",
    "Ghana was the first sub-Saharan African country to gain independence, in 1957.":
      "Le Ghana a été le premier pays d’Afrique subsaharienne à obtenir son indépendance, en 1957.",
    // GN Guinea
    "Vertical red-yellow-green — the same colours as Mali but in reverse order.":
      "Bandes verticales rouge, jaune et verte : les couleurs du Mali, mais dans l’ordre inverse.",
    "Guinea holds the world's largest reserves of bauxite, the ore used to make aluminium.":
      "La Guinée possède les plus grandes réserves de bauxite au monde, le minerai dont on tire l’aluminium.",
    // GW Guinea-Bissau
    "Vertical red stripe with a black star on the left; horizontal yellow-green on the right.":
      "Une bande verticale rouge à gauche, avec une étoile noire ; à droite, deux bandes horizontales, jaune et verte.",
    "Guinea-Bissau's Bijagós Archipelago has about 88 islands and islets, but only 20 are inhabited all year.":
      "L’archipel des Bijagos, en Guinée-Bissau, compte environ 88 îles et îlots, mais seuls 20 sont habités toute l’année.",
    // KE Kenya
    "Horizontal black-red-green with thin white borders, and a Maasai shield and spears in the centre.":
      "Bandes horizontales noire, rouge et verte séparées par de fins liserés blancs, avec au centre un bouclier massaï et des lances.",
    "Kenya is home to the Great Rift Valley, one of the most geologically significant places on Earth.":
      "Le Kenya abrite la vallée du Grand Rift, l’un des sites géologiques les plus importants de la planète.",
    // LS Lesotho
    "Horizontal blue-white-green with a black conical straw hat (mokorotlo) in the centre.":
      "Bandes horizontales bleue, blanche et verte, avec au centre un chapeau de paille conique noir (le mokorotlo).",
    "Lesotho is one of only three countries in the world that is completely surrounded by one other country (South Africa).":
      "Le Lesotho est l’un des trois seuls pays au monde entièrement entourés par un seul autre pays (l’Afrique du Sud).",
    // LR Liberia
    "Similar to the US flag: 11 red-white stripes and a blue canton, but with only ONE white star.":
      "Proche du drapeau des États-Unis : 11 bandes rouges et blanches et un canton bleu, mais avec UNE seule étoile blanche.",
    "Liberia was founded in 1822 as a home for freed African Americans and in 1847 became Africa's first independent republic.":
      "Le Liberia a été fondé en 1822 pour accueillir des Afro-Américains affranchis ; en 1847, il est devenu la première république indépendante d’Afrique.",
    // LY Libya
    "Horizontal red-black-green with a white crescent and star in the centre.":
      "Bandes horizontales rouge, noire et verte, avec au centre un croissant et une étoile blancs.",
    "Libya has the largest proven oil reserves in Africa.":
      "La Libye possède les plus grandes réserves prouvées de pétrole d’Afrique.",
    // MG Madagascar
    "Vertical white stripe on the left, with horizontal red-over-green on the right.":
      "Une bande verticale blanche à gauche ; à droite, deux bandes horizontales, rouge en haut et verte en bas.",
    "Madagascar is the world's fourth-largest island and home to species found nowhere else on Earth.":
      "Madagascar est la quatrième plus grande île du monde et abrite des espèces qu’on ne trouve nulle part ailleurs sur Terre.",
    // MW Malawi
    "Horizontal black-red-green with a rising red sun in the centre of the black stripe.":
      "Bandes horizontales noire, rouge et verte, avec un soleil levant rouge au milieu de la bande noire.",
    "Malawi is nicknamed \"the Warm Heart of Africa\" for the friendliness of its people.":
      "On surnomme le Malawi « le cœur chaleureux de l’Afrique » pour l’accueil de ses habitants.",
    // ML Mali
    "Vertical green-yellow-red with no symbol. Senegal has a green star; Guinea reverses the order.":
      "Bandes verticales verte, jaune et rouge, sans symbole. Celui du Sénégal a une étoile verte ; celui de la Guinée inverse l’ordre.",
    "Timbuktu, a city in Mali, was once one of the wealthiest cities in the world and a major Islamic scholarship centre.":
      "Tombouctou, ville du Mali, a été l’une des villes les plus riches du monde et un grand centre du savoir islamique.",
    // MR Mauritania
    "Green with a yellow crescent and star, and horizontal red stripes top and bottom.":
      "Vert avec un croissant et une étoile jaunes, et une bande horizontale rouge en haut et en bas.",
    "Mauritania was the last country in the world to officially abolish slavery, in 1981 (criminalised in 2007).":
      "La Mauritanie a été le dernier pays au monde à abolir officiellement l’esclavage, en 1981 (il n’est devenu un crime qu’en 2007).",
    // MU Mauritius
    "Horizontal red-blue-yellow-green stripes — four equal bands.":
      "Quatre bandes horizontales égales : rouge, bleue, jaune et verte.",
    "Mauritius is famous as the home of the now-extinct dodo bird.":
      "Maurice est célèbre pour avoir été la patrie du dodo, un oiseau aujourd’hui disparu.",
    // MA Morocco
    "Red with a green five-pointed star (the Seal of Solomon) in the centre.":
      "Rouge avec au centre une étoile verte à cinq branches (le sceau de Salomon).",
    "Morocco's University of al-Qarawiyyin, founded in Fez in 859, is listed by UNESCO and Guinness as the world's oldest continually operating university.":
      "Au Maroc, l’université Al Quaraouiyine, fondée à Fès en 859, est reconnue par l’UNESCO et le Livre Guinness des records comme la plus ancienne université du monde encore en activité.",
    // MZ Mozambique
    "Horizontal green-black-yellow edged in white, with a red triangle at the hoist bearing a star, a Kalashnikov rifle, a hoe and a book.":
      "Bandes horizontales verte, noire et jaune bordées de blanc, avec un triangle rouge côté hampe portant une étoile, une kalachnikov, une houe et un livre.",
    "Mozambique has the only national flag with a modern assault rifle on it (an AK-47).":
      "Le drapeau du Mozambique est le seul drapeau national à porter un fusil d’assaut moderne (un AK-47).",
    // NA Namibia
    "Diagonal red-white stripe from lower left to upper right; blue in upper left, green in lower right, with a yellow sun.":
      "Une bande diagonale rouge bordée de blanc, du coin inférieur gauche au coin supérieur droit ; bleu en haut à gauche, vert en bas à droite, avec un soleil jaune.",
    "Namibia is one of the most sparsely populated countries in the world, with fewer than four people per square kilometre.":
      "La Namibie est l’un des pays les moins densément peuplés du monde, avec moins de quatre habitants au kilomètre carré.",
    // NE Niger
    "Horizontal orange-white-green with an orange circle in the centre white stripe.":
      "Bandes horizontales orange, blanche et verte, avec un disque orange au milieu de la bande blanche.",
    "Niger is the largest country in West Africa and one of the hottest countries on Earth.":
      "Le Niger est le plus grand pays d’Afrique de l’Ouest et l’un des plus chauds de la planète.",
    // NG Nigeria
    "Two vertical green stripes flanking a white centre — no symbol, no other colours.":
      "Deux bandes verticales vertes encadrant une bande blanche : ni symbole, ni autre couleur.",
    "Nigeria is Africa's most populous country and home to more than 500 distinct languages.":
      "Le Nigeria est le pays le plus peuplé d’Afrique et compte plus de 500 langues différentes.",
    // RW Rwanda
    "Horizontal light blue-yellow-green with a sun in the upper right corner.":
      "Bandes horizontales bleu clair, jaune et verte, avec un soleil en haut à droite.",
    "Rwanda has one of the highest percentages of women in parliament in the world, over 60%.":
      "Le Rwanda compte l’une des plus fortes proportions de femmes au Parlement au monde : plus de 60 %.",
    // ST São Tomé and Príncipe
    "Horizontal green-yellow-green with a red triangle at the hoist and two black stars in the yellow stripe.":
      "Bandes horizontales verte, jaune et verte, avec un triangle rouge côté hampe et deux étoiles noires sur la bande jaune.",
    "São Tomé and Príncipe is Africa's second-smallest country, and by 1905 it was the world's largest producer of cocoa.":
      "Sao Tomé-et-Principe est le deuxième plus petit pays d’Afrique ; dès 1905, c’était le premier producteur mondial de cacao.",
    // SN Senegal
    "Vertical green-yellow-red with a green star in the yellow centre band.":
      "Bandes verticales verte, jaune et rouge, avec une étoile verte sur la bande jaune centrale.",
    "Dakar, Senegal's capital, was the finish line of the famous Paris-Dakar Rally for nearly 30 years.":
      "Dakar, la capitale du Sénégal, a été pendant près de 30 ans l’arrivée du célèbre rallye Paris-Dakar.",
    // SC Seychelles
    "Five oblique bands of blue, yellow, red, white and green fanning out from the lower-hoist corner.":
      "Cinq bandes obliques, bleue, jaune, rouge, blanche et verte, qui partent en éventail du coin inférieur côté hampe.",
    "Seychelles is Africa's smallest country — an Indian Ocean archipelago of 115 islands, home to the giant Aldabra tortoise and the coco de mer, which bears the world's largest seed.":
      "Les Seychelles sont le plus petit pays d’Afrique : un archipel de 115 îles dans l’océan Indien, où vivent la tortue géante d’Aldabra et le coco de mer, qui porte la plus grosse graine du monde.",
    // SL Sierra Leone
    "Horizontal green-white-blue stripes — simple, no symbol.":
      "Bandes horizontales verte, blanche et bleue : simple, sans symbole.",
    "Freetown, Sierra Leone's capital, has the largest natural harbour in Africa.":
      "Freetown, la capitale de la Sierra Leone, possède le plus grand port naturel d’Afrique.",
    // SO Somalia
    "Light blue field with a white five-pointed star in the centre.":
      "Fond bleu clair avec au centre une étoile blanche à cinq branches.",
    "The Somali coastline is the longest on the African mainland at about 3,333 km.":
      "Le littoral de la Somalie est le plus long d’Afrique continentale : environ 3 333 km.",
    // ZA South Africa
    "Unique Y-shaped green chevron splitting red-blue horizontals from a black-yellow-white wedge at the hoist.":
      "Un Y vert couché, unique en son genre, sépare le rouge et le bleu horizontaux d’un triangle noir, jaune et blanc côté hampe.",
    "South Africa has three capital cities: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).":
      "L’Afrique du Sud a trois capitales : Pretoria (exécutif), Le Cap (législatif) et Bloemfontein (judiciaire).",
    // SS South Sudan
    "Horizontal black-red-green with white borders and a blue triangle at the hoist containing a yellow star.":
      "Bandes horizontales noire, rouge et verte séparées par des liserés blancs, avec un triangle bleu côté hampe portant une étoile jaune.",
    "South Sudan is the world's newest internationally recognised country, having gained independence in 2011.":
      "Le Soudan du Sud est le plus jeune pays reconnu internationalement : il est devenu indépendant en 2011.",
    // SD Sudan
    "Horizontal red-white-black with a green triangle at the hoist.":
      "Bandes horizontales rouge, blanche et noire, avec un triangle vert côté hampe.",
    "Sudan has more ancient pyramids than Egypt — over 200 pyramids built by the Kushite kingdoms.":
      "Le Soudan compte plus de pyramides antiques que l’Égypte : plus de 200, bâties par les royaumes koushites.",
    // TZ Tanzania
    "Diagonal black stripe with yellow borders going from lower left to upper right; green top left, blue bottom right.":
      "Une bande diagonale noire bordée de jaune, du coin inférieur gauche au coin supérieur droit ; vert en haut à gauche, bleu en bas à droite.",
    "Tanzania is home to Mount Kilimanjaro, the highest peak in Africa at 5,895 metres.":
      "La Tanzanie abrite le Kilimandjaro, le plus haut sommet d’Afrique avec ses 5 895 mètres.",
    // TG Togo
    "Five horizontal stripes (green-yellow alternating) with a red canton and white star.":
      "Cinq bandes horizontales, alternativement vertes et jaunes, avec un canton rouge et une étoile blanche.",
    "Togo is a narrow strip of a country, less than 115 km wide between Ghana and Benin.":
      "Le Togo est un pays tout en longueur, large de moins de 115 km entre le Ghana et le Bénin.",
    // TN Tunisia
    "Red with a white circle containing a red crescent and star.":
      "Rouge avec un disque blanc portant un croissant et une étoile rouges.",
    "Luke Skywalker's home planet Tatooine is named after Tataouine in Tunisia, and his family's home was filmed in Matmata.":
      "Tatooine, la planète natale de Luke Skywalker, doit son nom à Tataouine, en Tunisie, et la maison de sa famille a été filmée à Matmata.",
    // UG Uganda
    "Six horizontal stripes (black-yellow-red repeating) with a white circle containing a grey crowned crane.":
      "Six bandes horizontales (noir, jaune et rouge, deux fois) avec un disque blanc portant une grue royale.",
    "Uganda's Bwindi Impenetrable Forest is home to almost half of the world's mountain gorillas.":
      "La forêt impénétrable de Bwindi, en Ouganda, abrite près de la moitié des gorilles de montagne du monde.",
    // ZM Zambia
    "Green field with a vertical stripe of red-black-orange on the right and an orange eagle in the top right.":
      "Fond vert avec, à droite, trois bandes verticales rouge, noire et orange, et un aigle orange en haut à droite.",
    "Zambia and Zimbabwe share Victoria Falls — one of the world's largest waterfalls.":
      "La Zambie et le Zimbabwe se partagent les chutes Victoria, parmi les plus grandes chutes d’eau du monde.",
    // ZW Zimbabwe
    "Seven horizontal stripes (green-yellow-red-black-red-yellow-green) with a white triangle at the hoist bearing a bird and red star.":
      "Sept bandes horizontales (vert, jaune, rouge, noir, rouge, jaune, vert) avec un triangle blanc côté hampe portant un oiseau et une étoile rouge.",
    "Zimbabwe has one of the highest literacy rates in Africa at over 90%.":
      "Le Zimbabwe a l’un des taux d’alphabétisation les plus élevés d’Afrique : plus de 90 %.",

    // ── Asia ────────────────────────────────────────────────────────
    // AF Afghanistan
    "Black-red-green vertical stripes with the Shahada and mosque emblem in the centre.":
      "Bandes verticales noire, rouge et verte, avec au centre l’emblème à la mosquée et la chahada.",
    "Afghanistan has been a crossroads of civilisations for millennia, and caves at Bamiyan hold the oldest known oil paintings, from the 7th century.":
      "L’Afghanistan est un carrefour de civilisations depuis des millénaires, et les grottes de Bamiyan abritent les plus anciennes peintures à l’huile connues, du VIIe siècle.",
    // AM Armenia
    "Horizontal red-blue-orange stripes.":
      "Bandes horizontales rouge, bleue et orange.",
    "Armenia was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD.":
      "L’Arménie a été le premier pays au monde à faire du christianisme sa religion d’État, en 301 selon la tradition.",
    // AZ Azerbaijan
    "Horizontal blue-red-green with a white crescent and eight-pointed star in the red stripe.":
      "Bandes horizontales bleue, rouge et verte, avec un croissant et une étoile à huit branches blancs sur la bande rouge.",
    "Azerbaijan was the world's first predominantly Muslim nation to operate as a democratic republic, in 1918.":
      "En 1918, l’Azerbaïdjan a été le premier pays à majorité musulmane à fonctionner comme une république démocratique.",
    // BD Bangladesh
    "Green field with a red disc offset slightly to the left. Japan is white with red disc.":
      "Fond vert avec un disque rouge légèrement décalé vers la gauche. Celui du Japon est blanc à disque rouge.",
    "Bangladesh is home to the Sundarbans, the world's largest mangrove forest, shared with India.":
      "Le Bangladesh abrite les Sundarbans, la plus grande mangrove du monde, qu’il partage avec l’Inde.",
    // BT Bhutan
    "Diagonally split yellow and orange with a white dragon (Druk) in the centre.":
      "Divisé en diagonale, jaune et orange, avec un dragon blanc (le Druk) au centre.",
    "Bhutan measures its progress by Gross National Happiness, which its king declared in the 1970s to be \"more important than Gross National Product\".":
      "Le Bhoutan mesure ses progrès au bonheur national brut, que son roi a déclaré dans les années 1970 « plus important que le produit national brut ».",
    // BN Brunei
    "Yellow with black and white diagonal stripes and the Brunei coat of arms in the centre.":
      "Jaune avec des bandes diagonales noire et blanche, et les armoiries nationales au centre.",
    "Brunei's sultan is one of the wealthiest individuals in the world, with a 1,788-room palace.":
      "Le sultan du Brunei est l’une des personnes les plus riches du monde, avec un palais de 1 788 pièces.",
    // KH Cambodia
    "Horizontal blue-red-blue with an image of Angkor Wat in the centre.":
      "Bandes horizontales bleue, rouge et bleue, avec au centre une image d’Angkor Vat.",
    "Cambodia is home to Angkor Wat, the world's largest religious monument.":
      "Le Cambodge abrite Angkor Vat, le plus grand monument religieux du monde.",
    // CN China
    "Red with one large yellow star and four smaller yellow stars in the upper left.":
      "Rouge avec, en haut à gauche, une grande étoile jaune et quatre étoiles jaunes plus petites.",
    "China is one of the world's oldest continuous civilisations, with written records going back more than 3,000 years.":
      "La Chine est l’une des plus anciennes civilisations ininterrompues du monde, avec des écrits vieux de plus de 3 000 ans.",
    // GE Georgia
    "White with a large red cross and four smaller red crosses in each quadrant (Five Cross Flag).":
      "Blanc avec une grande croix rouge et quatre petites croix rouges, une par quartier (le drapeau aux cinq croix).",
    "Georgia's winemaking tradition dates back 8,000 years — it is considered the birthplace of wine.":
      "La tradition viticole de la Géorgie remonte à 8 000 ans : le pays est considéré comme le berceau du vin.",
    // IN India
    "Horizontal saffron-white-green with a blue 24-spoke Ashoka Chakra in the white stripe.":
      "Bandes horizontales safran, blanche et verte, avec sur la bande blanche l’Ashoka Chakra, une roue bleue à 24 rayons.",
    "Indian mathematicians gave the world zero as a number and the decimal place-value system, and chess grew from India's chaturanga.":
      "Des mathématiciens indiens ont donné au monde le zéro en tant que nombre et la numération décimale de position, et les échecs sont nés du chaturanga indien.",
    // ID Indonesia
    "Horizontal red-over-white. Monaco is red-over-white but narrower. Poland is the reverse: white-over-red.":
      "Rouge au-dessus, blanc en dessous. Celui de Monaco aussi, mais moins allongé. Celui de la Pologne est inversé : blanc au-dessus, rouge en dessous.",
    "Indonesia is the world's largest archipelago, comprising over 17,000 islands.":
      "L’Indonésie est le plus grand archipel du monde, avec plus de 17 000 îles.",
    // JP Japan
    "White with a red disc (Hinomaru) in the exact centre. Bangladesh is green with its red disc set slightly left of centre.":
      "Blanc avec un disque rouge (le Hinomaru) exactement au centre. Celui du Bangladesh est vert, avec un disque rouge légèrement décalé vers la gauche.",
    "Japan's Kongō Gumi, a temple builder founded in 578 AD, is often called the world's oldest company.":
      "L’entreprise japonaise Kongō Gumi, bâtisseur de temples fondé en 578, est souvent présentée comme la plus ancienne du monde.",
    // KZ Kazakhstan
    "Light blue with a yellow sun and soaring eagle in the centre, and a decorative yellow ornament running down the hoist.":
      "Bleu clair avec au centre un soleil et un aigle en vol jaunes, et un motif ornemental jaune le long de la hampe.",
    "Kazakhstan is the world's largest landlocked country and the ninth-largest country overall.":
      "Le Kazakhstan est le plus grand pays enclavé du monde et le neuvième plus vaste, tous pays confondus.",
    // KG Kyrgyzstan
    "Red with a yellow sun containing a stylised yurt top-opening design.":
      "Rouge avec un soleil jaune où figure, stylisée, l’ouverture du toit d’une yourte.",
    "Kyrgyzstan is home to one of the world's largest walnut forests.":
      "Le Kirghizstan abrite l’une des plus grandes forêts de noyers du monde.",
    // LA Laos
    "Horizontal red-blue-red with a white circle in the blue centre stripe.":
      "Bandes horizontales rouge, bleue et rouge, avec un disque blanc sur la bande bleue centrale.",
    "Laos is the most heavily bombed country per person in history: the US dropped over 2 million tons of bombs on it from 1964 to 1973.":
      "Le Laos est le pays le plus bombardé de l’histoire par habitant : les États-Unis y ont largué plus de 2 millions de tonnes de bombes de 1964 à 1973.",
    // MY Malaysia
    "Fourteen alternating red-white stripes with a blue canton containing a crescent and 14-pointed star.":
      "Quatorze bandes alternativement rouges et blanches, avec un canton bleu portant un croissant et une étoile à 14 branches.",
    "The 14 stripes and 14-pointed star on Malaysia's flag stand for its 13 states and the federal territories.":
      "Les 14 bandes et l’étoile à 14 branches du drapeau de la Malaisie représentent ses 13 États et les territoires fédéraux.",
    // MV Maldives
    "Red border, green centre rectangle, white crescent.":
      "Bordure rouge, rectangle vert au centre, croissant blanc.",
    "The Maldives is the world's lowest-lying country, about 1.5 metres above sea level on average, and one of the most at risk from rising seas.":
      "Les Maldives sont le pays le plus bas du monde, à environ 1,5 mètre au-dessus du niveau de la mer en moyenne, et l’un des plus menacés par la montée des eaux.",
    // MN Mongolia
    "Vertical red-blue-red with a golden Soyombo symbol on the left red stripe.":
      "Bandes verticales rouge, bleue et rouge, avec le symbole Soyombo doré sur la bande rouge de gauche.",
    "Mongolia has the lowest population density of any country in the world.":
      "La Mongolie a la plus faible densité de population de tous les pays du monde.",
    // MM Myanmar
    "Horizontal yellow-green-red with a large white five-pointed star in the centre.":
      "Bandes horizontales jaune, verte et rouge, avec au centre une grande étoile blanche à cinq branches.",
    "Myanmar produces more than 70% of the world's high-quality jadeite jade.":
      "La Birmanie produit plus de 70 % de la jadéite de haute qualité du monde.",
    // NP Nepal
    "The world's only non-rectangular national flag — two stacked red triangles with blue borders.":
      "Le seul drapeau national non rectangulaire au monde : deux triangles rouges superposés, bordés de bleu.",
    "Nepal is home to eight of the world's ten tallest mountains, including Mount Everest.":
      "Le Népal abrite huit des dix plus hautes montagnes du monde, dont l’Everest.",
    // KP North Korea
    "Horizontal blue-red-blue with white borders, and a white circle with a red star on the red stripe.":
      "Bandes horizontales bleue, rouge et bleue séparées par des liserés blancs, avec sur la bande rouge un disque blanc portant une étoile rouge.",
    "North Korea and South Korea are still technically at war — only an armistice, not a peace treaty, was signed in 1953.":
      "La Corée du Nord et la Corée du Sud sont toujours techniquement en guerre : seul un armistice, et non un traité de paix, a été signé en 1953.",
    // PK Pakistan
    "Dark green with a white vertical stripe at the hoist and a white crescent and star.":
      "Vert foncé avec une bande verticale blanche côté hampe, un croissant et une étoile blancs.",
    "Pakistan is home to five of the world's fourteen 8,000-metre peaks.":
      "Le Pakistan abrite cinq des quatorze sommets de plus de 8 000 mètres du monde.",
    // PH Philippines
    "Horizontal blue-over-red with a white equilateral triangle at the hoist containing a sun and three stars.":
      "Bleu au-dessus, rouge en dessous, avec un triangle équilatéral blanc côté hampe portant un soleil et trois étoiles.",
    "The Philippine flag is flown upside down, with red on top, to show that the country is at war.":
      "Le drapeau des Philippines est hissé à l’envers, rouge en haut, pour signaler que le pays est en guerre.",
    // SG Singapore
    "Horizontal red-over-white with a white crescent and five white stars on the red half.":
      "Rouge au-dessus, blanc en dessous, avec un croissant et cinq étoiles blancs sur la moitié rouge.",
    "The five stars on Singapore's flag stand for democracy, peace, progress, justice and equality.":
      "Les cinq étoiles du drapeau de Singapour représentent la démocratie, la paix, le progrès, la justice et l’égalité.",
    // LK Sri Lanka
    "Dark red with a golden lion holding a sword, surrounded by four bo leaves; green and orange vertical stripes on the left.":
      "Rouge foncé avec un lion doré tenant une épée, entouré de quatre feuilles de pipal ; à gauche, deux bandes verticales, verte et orange.",
    "In 1960 Sri Lanka elected the world's first female prime minister, Sirimavo Bandaranaike.":
      "En 1960, le Sri Lanka a élu la première femme Première ministre du monde, Sirimavo Bandaranaike.",
    // KR South Korea
    "White with a red-blue yin-yang (Taeguk) circle and four black trigrams in the corners.":
      "Blanc avec un cercle yin-yang rouge et bleu (le taeguk) et quatre trigrammes noirs dans les coins.",
    "South Korea's flag, the Taegukgi, surrounds its red-and-blue yin-yang with four trigrams for heaven, earth, water and fire.":
      "Le drapeau de la Corée du Sud, le Taegukgi, entoure son yin-yang rouge et bleu de quatre trigrammes : le ciel, la terre, l’eau et le feu.",
    // TW Taiwan
    "Red field with a blue canton bearing a white sun of twelve rays — the \"Blue Sky, White Sun\".":
      "Fond rouge avec un canton bleu portant un soleil blanc à douze rayons : le « Ciel bleu, soleil blanc ».",
    "Taiwan, officially the Republic of China, produces the majority of the world's most advanced semiconductors; Taipei 101 was the world's tallest building from 2004 to 2010.":
      "Taïwan, officiellement la République de Chine, produit la majorité des semi-conducteurs les plus avancés du monde ; Taipei 101 a été le plus haut immeuble du monde de 2004 à 2010.",
    // TJ Tajikistan
    "Horizontal red-white-green with a gold crown and seven stars in the centre white stripe.":
      "Bandes horizontales rouge, blanche et verte, avec une couronne et sept étoiles dorées sur la bande blanche centrale.",
    "Mountains cover more than 90% of Tajikistan, and its Pamirs are known as the \"Roof of the World\".":
      "Les montagnes couvrent plus de 90 % du Tadjikistan, et son Pamir est surnommé le « toit du monde ».",
    // TH Thailand
    "Horizontal red-white-blue-white-red — the blue centre stripe is twice the width of the others.":
      "Bandes horizontales rouge, blanche, bleue, blanche et rouge : la bande bleue centrale est deux fois plus large que les autres.",
    "Thailand is one of the world's biggest rice exporters and the only South-East Asian country never colonised by a European power.":
      "La Thaïlande est l’un des plus grands exportateurs de riz au monde et le seul pays d’Asie du Sud-Est jamais colonisé par une puissance européenne.",
    // TL Timor-Leste
    "Black triangle at hoist with a white star, red field, yellow triangle behind the black.":
      "Triangle noir côté hampe portant une étoile blanche, fond rouge, triangle jaune derrière le noir.",
    "Timor-Leste is one of the world's newest countries, gaining independence in 2002.":
      "Le Timor oriental est l’un des plus jeunes pays du monde : il est devenu indépendant en 2002.",
    // TM Turkmenistan
    "Dark green with a vertical red stripe near the hoist bearing intricate carpet gul patterns.":
      "Vert foncé avec, près de la hampe, une bande verticale rouge ornée de motifs de tapis (les guls) très détaillés.",
    "Turkmenistan has one of the world's largest natural gas reserves and a burning crater called \"The Door to Hell.\"":
      "Le Turkménistan possède l’une des plus grandes réserves de gaz naturel au monde et un cratère en feu surnommé la « porte de l’Enfer ».",
    // UZ Uzbekistan
    "Horizontal blue-white-green with thin red borders and a crescent with twelve stars on the blue stripe.":
      "Bandes horizontales bleue, blanche et verte séparées par de fins liserés rouges, avec un croissant et douze étoiles sur la bande bleue.",
    "Uzbekistan's Muruntau, in the Kyzylkum Desert, is one of the largest open-pit gold mines in the world.":
      "La mine de Muruntau, dans le désert du Kyzylkoum, en Ouzbékistan, est l’une des plus grandes mines d’or à ciel ouvert du monde.",
    // VN Vietnam
    "Solid red with ONE large five-pointed yellow star in the centre. China has FIVE stars in the upper left.":
      "Entièrement rouge, avec UNE grande étoile jaune à cinq branches au centre. Celui de la Chine a CINQ étoiles en haut à gauche.",
    "Vietnam is one of the world's largest exporters of coffee, second only to Brazil.":
      "Le Vietnam est l’un des plus grands exportateurs de café au monde, juste derrière le Brésil.",

    // ── Middle East ─────────────────────────────────────────────────
    // BH Bahrain
    "Red with a white band at the hoist ending in five white points. Qatar is similar but maroon, longer and with nine points.":
      "Rouge avec une bande blanche côté hampe terminée par cinq pointes blanches. Celui du Qatar est proche, mais bordeaux, plus allongé et à neuf pointes.",
    "Bahrain struck oil in 1932, the first discovery on the Arab side of the Persian Gulf.":
      "Bahreïn a trouvé du pétrole en 1932 : une première sur la rive arabe du golfe Persique.",
    // IR Iran
    "Horizontal green-white-red with the Allah emblem and \"Allahu Akbar\" inscribed on the borders.":
      "Bandes horizontales verte, blanche et rouge, avec l’emblème d’Allah et « Allahu Akbar » inscrit le long des bandes.",
    "The words \"Allahu Akbar\" are written 22 times along the edges of Iran's flag, 11 times each on the green and red bands.":
      "Les mots « Allahu Akbar » sont écrits 22 fois le long des bords du drapeau de l’Iran : 11 fois sur la bande verte et 11 fois sur la rouge.",
    // IQ Iraq
    "Horizontal red-white-black with the Takbir written in Arabic in the white stripe.":
      "Bandes horizontales rouge, blanche et noire, avec le takbir écrit en arabe sur la bande blanche.",
    "Iraq (Mesopotamia) is called the cradle of civilisation: some of the earliest known writing, law codes and wheels come from there.":
      "L’Irak (la Mésopotamie) est appelé le berceau de la civilisation : certains des plus anciens exemples connus d’écriture, de codes de lois et de roues en viennent.",
    // IL Israel
    "White with two horizontal blue stripes and a blue Star of David in the centre.":
      "Blanc avec deux bandes horizontales bleues et une étoile de David bleue au centre.",
    "The blue stripes on Israel's flag are modelled on the tallit, the Jewish prayer shawl.":
      "Les bandes bleues du drapeau d’Israël s’inspirent du tallit, le châle de prière juif.",
    // JO Jordan
    "Horizontal black-white-green with a red triangle at the hoist containing a white seven-pointed star.":
      "Bandes horizontales noire, blanche et verte, avec un triangle rouge côté hampe portant une étoile blanche à sept branches.",
    "Jordan is home to Petra, the ancient rose-red city carved into rock, one of the New Seven Wonders.":
      "La Jordanie abrite Pétra, l’antique cité rose taillée dans la roche, l’une des sept nouvelles merveilles du monde.",
    // KW Kuwait
    "Horizontal green-white-red with a black trapezoid at the hoist.":
      "Bandes horizontales verte, blanche et rouge, avec un trapèze noir côté hampe.",
    "Kuwait adopted a constitution in 1962 and elected a parliament in 1963, the first Arab Gulf monarchy to do so.":
      "Le Koweït a adopté une Constitution en 1962 et élu un Parlement en 1963 : la première monarchie arabe du Golfe à le faire.",
    // LB Lebanon
    "Horizontal red-white-red with a green cedar tree in the white centre.":
      "Bandes horizontales rouge, blanche et rouge, avec un cèdre vert au centre, sur le blanc.",
    "Lebanon's flag is one of the few national flags with a tree on it: the Lebanese cedar, which grows in the country's mountains.":
      "Le drapeau du Liban est l’un des rares drapeaux nationaux à porter un arbre : le cèdre du Liban, qui pousse dans les montagnes du pays.",
    // OM Oman
    "Horizontal white-red-green with a vertical red stripe at the hoist bearing the Omani coat of arms.":
      "Bandes horizontales blanche, rouge et verte, avec une bande verticale rouge côté hampe portant l’emblème national.",
    "Oman has been continuously ruled by the same family, the Al Said dynasty, since 1744.":
      "Oman est gouverné sans interruption par la même famille, la dynastie Al Saïd, depuis 1744.",
    // PS Palestine
    "Horizontal black-white-green with a red triangle at the hoist — similar to Jordan but no star.":
      "Bandes horizontales noire, blanche et verte, avec un triangle rouge côté hampe : comme celui de la Jordanie, mais sans étoile.",
    "Palestine is recognised as a state by more than 150 of the 193 UN member states.":
      "La Palestine est reconnue comme État par plus de 150 des 193 États membres de l’ONU.",
    // QA Qatar
    "Maroon (not red) with a serrated white stripe on the left. Bahrain is red, not maroon.":
      "Bordeaux (et non rouge) avec une bande blanche dentelée à gauche. Celui de Bahreïn est rouge, pas bordeaux.",
    "Qatar's flag is the only national flag more than twice as long as it is tall, at a ratio of 11:28.":
      "Le drapeau du Qatar est le seul drapeau national plus de deux fois plus long que haut, dans des proportions de 11:28.",
    // SA Saudi Arabia
    "Dark green with white Arabic script (the Shahada) and a white sword below it.":
      "Vert foncé avec une inscription blanche (la chahada) et un sabre blanc en dessous.",
    "Saudi Arabia is the world's largest country with no permanent river.":
      "L’Arabie saoudite est le plus grand pays du monde sans aucun cours d’eau permanent.",
    // SY Syria
    "Horizontal green-white-black with three red stars in the white stripe.":
      "Bandes horizontales verte, blanche et noire, avec trois étoiles rouges sur la bande blanche.",
    "Syria is home to Damascus, one of the oldest continuously inhabited cities in the world.":
      "La Syrie abrite Damas, l’une des plus anciennes villes habitées sans interruption au monde.",
    // TR Turkey
    "Red with a white crescent and five-pointed star. Tunisia is similar but has a white disc behind the crescent.":
      "Rouge avec un croissant et une étoile à cinq branches blancs. Celui de la Tunisie est proche, mais avec un disque blanc derrière le croissant.",
    "Istanbul straddles the Bosphorus, with about two-thirds of its people in Europe and the rest in Asia.":
      "Istanbul est à cheval sur le Bosphore : environ deux tiers de ses habitants vivent en Europe, les autres en Asie.",
    // AE UAE
    "Horizontal green-white-black with a vertical red stripe at the hoist.":
      "Bandes horizontales verte, blanche et noire, avec une bande verticale rouge côté hampe.",
    "The UAE is home to the world's tallest building, the Burj Khalifa, at 828 metres.":
      "Les Émirats arabes unis abritent le plus haut gratte-ciel du monde, la Burj Khalifa, haute de 828 mètres.",
    // YE Yemen
    "Simple horizontal red-white-black stripes, no symbol. Similar to Egypt and Iraq but with NO emblem.":
      "De simples bandes horizontales rouge, blanche et noire, sans symbole. Comme ceux de l’Égypte et de l’Irak, mais SANS emblème.",
    "Yemen is home to the ancient city of Shibam, nicknamed the \"Manhattan of the Desert\" for its skyscraper mudbrick towers.":
      "Le Yémen abrite la cité antique de Shibam, surnommée le « Manhattan du désert » pour ses tours en brique crue hautes comme des gratte-ciel.",

    // ── Americas ────────────────────────────────────────────────────
    // AG Antigua and Barbuda
    "Red field with a large V of black, blue and white, and a golden sun rising from the black band.":
      "Fond rouge avec un grand V noir, bleu et blanc, et un soleil doré qui se lève sur la bande noire.",
    "Antigua has 365 beaches — one for every day of the year, according to local legend.":
      "Antigua compte 365 plages, une pour chaque jour de l’année, selon la légende locale.",
    // AR Argentina
    "Horizontal light blue-white-light blue with a yellow Sun of May in the centre.":
      "Bandes horizontales bleu clair, blanche et bleu clair, avec un soleil de Mai jaune au centre.",
    "Argentina has produced more Nobel Prize winners in the sciences than any other Latin American country.":
      "L’Argentine compte plus de lauréats du prix Nobel en sciences que tout autre pays d’Amérique latine.",
    // BS Bahamas
    "Horizontal blue-gold-blue with a black equilateral triangle at the hoist.":
      "Bandes horizontales bleue, or et bleue, avec un triangle équilatéral noir côté hampe.",
    "The Bahamas is made up of about 700 islands, and Columbus made his first landfall in the Americas there, in 1492.":
      "Les Bahamas comptent environ 700 îles, et c’est là que Christophe Colomb a touché terre pour la première fois dans les Amériques, en 1492.",
    // BB Barbados
    "Vertical blue-gold-blue with a broken black trident (Neptune's trident) in the centre.":
      "Bandes verticales bleue, or et bleue, avec au centre un trident noir brisé (celui de Neptune).",
    "Barbados's parliament, first held in 1639, is the third-oldest legislature in the Americas.":
      "Le Parlement de la Barbade, réuni pour la première fois en 1639, est la troisième plus ancienne assemblée législative des Amériques.",
    // BZ Belize
    "Royal blue with red stripes top and bottom, and a white circle with the coat of arms in the centre.":
      "Bleu roi avec une bande rouge en haut et en bas, et au centre un disque blanc portant les armoiries.",
    "Belize is home to the world's second-largest barrier reef, the Mesoamerican Barrier Reef.":
      "Le Belize abrite la deuxième plus grande barrière de corail du monde, le récif mésoaméricain.",
    // BO Bolivia
    "Horizontal red-yellow-green with the Bolivian coat of arms in the centre.":
      "Bandes horizontales rouge, jaune et verte, avec les armoiries nationales au centre.",
    "Bolivia has two capital cities: Sucre (constitutional) and La Paz (seat of government).":
      "La Bolivie a deux capitales : Sucre (constitutionnelle) et La Paz (siège du gouvernement).",
    // BR Brazil
    "Green field with a yellow diamond, blue globe with stars and the motto \"Ordem e Progresso.\"":
      "Fond vert avec un losange jaune, un globe bleu étoilé et la devise « Ordem e Progresso ».",
    "Brazil is the only country in the Americas where Portuguese is the official language.":
      "Le Brésil est le seul pays des Amériques dont la langue officielle est le portugais.",
    // CA Canada
    "Vertical red-white-red with a red maple leaf in the white centre.":
      "Bandes verticales rouge, blanche et rouge, avec une feuille d’érable rouge au centre, sur le blanc.",
    "Canada has the world's longest coastline at over 202,000 km and 20% of the world's freshwater.":
      "Le Canada a le plus long littoral du monde, plus de 202 000 km, et 20 % de l’eau douce de la planète.",
    // CL Chile
    "Horizontal white-over-red with a blue canton containing a white star in the upper left.":
      "Blanc au-dessus, rouge en dessous, avec en haut à gauche un canton bleu portant une étoile blanche.",
    "Chile stretches about 4,270 km from north to south but averages only 177 km wide.":
      "Le Chili s’étire sur environ 4 270 km du nord au sud, mais ne fait en moyenne que 177 km de large.",
    // CO Colombia
    "Horizontal yellow-blue-red stripes, yellow being the widest.":
      "Bandes horizontales jaune, bleue et rouge, la jaune étant la plus large.",
    "Colombia is the world's largest producer of emeralds and the second-largest exporter of flowers, after the Netherlands.":
      "La Colombie est le premier producteur mondial d’émeraudes et le deuxième exportateur de fleurs, derrière les Pays-Bas.",
    // CR Costa Rica
    "Horizontal blue-white-red-white-blue with a red centre band twice as wide as the others (the state flag adds a coat of arms).":
      "Bandes horizontales bleue, blanche, rouge, blanche et bleue, la rouge centrale deux fois plus large que les autres (le drapeau d’État ajoute des armoiries).",
    "Costa Rica has no army — it abolished its military in 1948 and is one of the most biodiverse countries on Earth.":
      "Le Costa Rica n’a pas d’armée : il l’a abolie en 1948, et c’est l’un des pays à la plus grande biodiversité de la planète.",
    // CU Cuba
    "Five horizontal stripes (blue-white alternating) with a red equilateral triangle and white star at the hoist.":
      "Cinq bandes horizontales, alternativement bleues et blanches, avec un triangle équilatéral rouge et une étoile blanche côté hampe.",
    "Cuba has one of the highest literacy rates in the world at over 99%.":
      "Cuba a l’un des taux d’alphabétisation les plus élevés du monde : plus de 99 %.",
    // DM Dominica
    "Green with a cross of yellow-black-white and a purple Sisserou parrot in the centre.":
      "Vert avec une croix jaune, noire et blanche, et au centre un perroquet sisserou violet.",
    "Dominica's flag is one of very few with purple, on its Sisserou parrot; Nicaragua and El Salvador have a touch of it in their coats of arms.":
      "Le drapeau de la Dominique est l’un des très rares à comporter du violet, sur son perroquet sisserou ; le Nicaragua et le Salvador en ont une touche dans leurs armoiries.",
    // DO Dominican Republic
    "Quartered blue-red with a white cross and coat of arms in the centre.":
      "Écartelé bleu et rouge par une croix blanche, avec des armoiries au centre.",
    "The Dominican Republic's flag is the only national flag with a Bible on it, open at the Gospel of John in the coat of arms.":
      "Le drapeau de la République dominicaine est le seul drapeau national à porter une Bible, ouverte à l’Évangile selon Jean, dans ses armoiries.",
    // EC Ecuador
    "Horizontal yellow-blue-red with a double-width yellow stripe, like Colombia, but with a coat of arms (a condor above Mount Chimborazo) in the centre.":
      "Bandes horizontales jaune, bleue et rouge, la jaune deux fois plus large, comme celui de la Colombie, mais avec au centre des armoiries (un condor au-dessus du Chimborazo).",
    "Ecuador is named after the Equator, which runs through the northern outskirts of its capital, Quito.":
      "L’Équateur doit son nom à la ligne de l’équateur, qui passe dans la banlieue nord de sa capitale, Quito.",
    // SV El Salvador
    "Horizontal blue-white-blue with the coat of arms in the white centre stripe.":
      "Bandes horizontales bleue, blanche et bleue, avec les armoiries sur la bande blanche centrale.",
    "El Salvador is the smallest country in Central America and the most densely populated.":
      "Le Salvador est le plus petit pays d’Amérique centrale et le plus densément peuplé.",
    // GD Grenada
    "Red border with yellow stars, green-yellow-green triangles inside, and a red disc with a yellow star plus a nutmeg.":
      "Bordure rouge à étoiles jaunes, triangles verts et jaunes à l’intérieur, et un disque rouge à étoile jaune avec une noix de muscade.",
    "Grenada is known as the \"Island of Spice\", and a nutmeg, its best-known crop, appears on its flag.":
      "On surnomme la Grenade « l’île aux épices », et une noix de muscade, sa culture la plus célèbre, figure sur son drapeau.",
    // GT Guatemala
    "Vertical light blue-white-light blue with the Guatemalan coat of arms in the white centre.":
      "Bandes verticales bleu clair, blanche et bleu clair, avec les armoiries nationales au centre, sur le blanc.",
    "Guatemala is home to Tikal, one of the largest Mayan cities and a UNESCO World Heritage Site.":
      "Le Guatemala abrite Tikal, l’une des plus grandes cités mayas, inscrite au patrimoine mondial de l’UNESCO.",
    // GY Guyana
    "Green with a white-edged golden arrowhead, and a black-edged red triangle at the hoist (the Golden Arrowhead).":
      "Vert avec une pointe de flèche dorée bordée de blanc et un triangle rouge bordé de noir côté hampe (la « Pointe de flèche dorée »).",
    "Guyana is the only English-speaking country in South America.":
      "Le Guyana est le seul pays anglophone d’Amérique du Sud.",
    // HT Haiti
    "Horizontal blue-over-red with the Haitian coat of arms on a white square in the centre.":
      "Bleu au-dessus, rouge en dessous, avec les armoiries nationales sur un carré blanc au centre.",
    "Haiti was the first Black republic in history, achieving independence from France in 1804.":
      "Haïti a été la première république noire de l’histoire, en conquérant son indépendance face à la France en 1804.",
    // HN Honduras
    "Horizontal blue-white-blue with five blue stars in the white stripe.":
      "Bandes horizontales bleue, blanche et bleue, avec cinq étoiles bleues sur la bande blanche.",
    "Honduras is home to Copán, one of the most important Maya archaeological sites in the world.":
      "Le Honduras abrite Copán, l’un des sites archéologiques mayas les plus importants du monde.",
    // JM Jamaica
    "Diagonal gold cross (saltire) dividing green upper/lower triangles from black left/right triangles.":
      "Croix de Saint-André dorée séparant des triangles verts (en haut et en bas) de triangles noirs (à gauche et à droite).",
    "Jamaica is the birthplace of reggae, and its black, green and gold flag is the only national flag with no red, white or blue.":
      "La Jamaïque est le berceau du reggae, et son drapeau noir, vert et or est le seul drapeau national sans rouge, ni blanc, ni bleu.",
    // MX Mexico
    "Vertical green-white-red with a detailed eagle-on-cactus coat of arms in the white band.":
      "Bandes verticales verte, blanche et rouge, avec sur la bande blanche des armoiries détaillées : un aigle sur un cactus.",
    "Mexico City sits on a drained lake bed, and parts of it are sinking by more than 20 cm a year.":
      "Mexico est bâtie sur le lit d’un lac asséché, et certains quartiers s’enfoncent de plus de 20 cm par an.",
    // NI Nicaragua
    "Horizontal blue-white-blue with the Nicaraguan coat of arms containing a rainbow and triangle.":
      "Bandes horizontales bleue, blanche et bleue, avec les armoiries nationales, où figurent un triangle et un arc-en-ciel.",
    "Lake Nicaragua, the largest lake in Central America, holds Ometepe, an island made of two volcanoes, one of them still active.":
      "Le lac Nicaragua, le plus grand d’Amérique centrale, abrite Ometepe, une île formée de deux volcans, dont l’un est encore actif.",
    // PA Panama
    "Quartered white-red (top) and blue-white (bottom) with a blue star and red star in the white quarters.":
      "Écartelé : blanc et rouge en haut, bleu et blanc en bas, avec une étoile bleue et une étoile rouge dans les quartiers blancs.",
    "The Panama Canal, opened in 1914, lets ships cross between the Atlantic and Pacific without sailing around South America.":
      "Le canal de Panama, ouvert en 1914, permet aux navires de passer de l’Atlantique au Pacifique sans contourner l’Amérique du Sud.",
    // PY Paraguay
    "Horizontal red-white-blue — the only national flag with different emblems on each side.":
      "Bandes horizontales rouge, blanche et bleue : le seul drapeau national dont les emblèmes diffèrent d’une face à l’autre.",
    "Paraguay is one of the few countries where most people speak an indigenous language: Guaraní, official alongside Spanish.":
      "Le Paraguay est l’un des rares pays où la majorité de la population parle une langue autochtone : le guarani, langue officielle avec l’espagnol.",
    // PE Peru
    "Vertical red-white-red, no emblem on the plain national flag (coat of arms only on state flag).":
      "Bandes verticales rouge, blanche et rouge, sans emblème sur le drapeau national simple (armoiries uniquement sur le drapeau d’État).",
    "Peru is home to Machu Picchu and the Amazon River (measured by volume, the world's largest).":
      "Le Pérou abrite le Machu Picchu et l’Amazone (le plus grand fleuve du monde par son débit).",
    // KN Saint Kitts and Nevis
    "Diagonal green-black-red with two white stars on the black stripe.":
      "Vert, noir et rouge en diagonale, avec deux étoiles blanches sur la bande noire.",
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere.":
      "Saint-Christophe-et-Niévès est le plus petit État souverain de l’hémisphère occidental.",
    // LC Saint Lucia
    "Cerulean blue with a white-edged black triangle and a smaller gold triangle in front of it.":
      "Bleu céruléen avec un triangle noir bordé de blanc et, devant, un triangle doré plus petit.",
    "The triangles on Saint Lucia's flag represent the Pitons, the island's famous twin volcanic peaks.":
      "Les triangles du drapeau de Sainte-Lucie représentent les Pitons, les célèbres pics volcaniques jumeaux de l’île.",
    // VC Saint Vincent and the Grenadines
    "Vertical blue-yellow-green with three green diamonds arranged in a V shape on the yellow stripe.":
      "Bandes verticales bleue, jaune et verte, avec trois losanges verts disposés en V sur la bande jaune.",
    "The three green diamonds on Saint Vincent's flag form a V for Vincent, giving the flag its nickname, \"the Gems\".":
      "Les trois losanges verts du drapeau de Saint-Vincent-et-les-Grenadines forment un V comme Vincent, d’où le surnom du drapeau, « the Gems » (les joyaux).",
    // SR Suriname
    "Horizontal green-white-red-white-green with a yellow star in the red stripe.":
      "Bandes horizontales verte, blanche, rouge, blanche et verte, avec une étoile jaune sur la bande rouge.",
    "Suriname is the smallest independent country in South America.":
      "Le Suriname est le plus petit pays indépendant d’Amérique du Sud.",
    // TT Trinidad and Tobago
    "Red field with a black diagonal stripe bordered in white from upper left to lower right.":
      "Fond rouge avec une bande diagonale noire bordée de blanc, du coin supérieur gauche au coin inférieur droit.",
    "Trinidad is the birthplace of the steelpan, developed from oil drums in the 1930s and 1940s and now the national instrument.":
      "L’île de la Trinité est le berceau du steelpan, mis au point à partir de bidons de pétrole dans les années 1930 et 1940, et devenu l’instrument national.",
    // US United States
    "Thirteen red-white stripes with a blue canton bearing 50 white stars.":
      "Treize bandes rouges et blanches, avec un canton bleu portant 50 étoiles blanches.",
    "Today's 50-star US flag, flown since 1960, is the 27th official version of the design.":
      "L’actuel drapeau des États-Unis à 50 étoiles, en usage depuis 1960, est la 27e version officielle du dessin.",
    // UY Uruguay
    "Horizontal white and light blue stripes with a golden Sun of May in the white canton.":
      "Bandes horizontales blanches et bleu clair, avec un soleil de Mai doré dans le canton blanc.",
    "Uruguay was the first country to give a free laptop to every child in its state primary schools, through Plan Ceibal.":
      "L’Uruguay a été le premier pays à offrir un ordinateur portable à chaque enfant de ses écoles primaires publiques, grâce au Plan Ceibal.",
    // VE Venezuela
    "Horizontal yellow-blue-red with eight white stars in an arc on the blue stripe (the state flag adds a coat of arms on the left).":
      "Bandes horizontales jaune, bleue et rouge, avec huit étoiles blanches en arc de cercle sur la bande bleue (le drapeau d’État ajoute des armoiries à gauche).",
    "Venezuela has the world's largest proven oil reserves and Angel Falls, the world's highest uninterrupted waterfall.":
      "Le Venezuela possède les plus grandes réserves prouvées de pétrole au monde et le Salto Ángel, la plus haute chute d’eau ininterrompue du monde.",

    // ── Oceania ─────────────────────────────────────────────────────
    // AU Australia
    "Union Jack + large 7-pointed Commonwealth Star + 5-star Southern Cross. New Zealand has only 4 stars.":
      "Union Jack + grande étoile du Commonwealth à 7 branches + Croix du Sud à 5 étoiles. Celui de la Nouvelle-Zélande n’a que 4 étoiles.",
    "Australia is the only country that covers a whole continental mainland, and it has more than twice as many sheep as people.":
      "L’Australie est le seul pays à occuper tout un continent, et elle compte plus de deux fois plus de moutons que d’habitants.",
    // FJ Fiji
    "Light blue with the Union Jack in the canton and the Fijian shield on the right.":
      "Bleu clair avec l’Union Jack dans le canton et l’écu national à droite.",
    "Fiji is an archipelago of over 330 islands, of which about 110 are permanently inhabited.":
      "Les Fidji forment un archipel de plus de 330 îles, dont environ 110 sont habitées en permanence.",
    // KI Kiribati
    "Red upper half with a yellow frigate bird over a rising sun; blue lower half with three wavy white stripes.":
      "Moitié supérieure rouge avec un oiseau-frégate jaune au-dessus d’un soleil levant ; moitié inférieure bleue avec trois bandes blanches ondulées.",
    "Kiribati is the only country in the world to lie in all four hemispheres simultaneously.":
      "Les Kiribati sont le seul pays au monde à s’étendre sur les quatre hémisphères à la fois.",
    // MH Marshall Islands
    "Blue with diagonal orange-white stripes from lower left to upper right and a white sun in the upper left.":
      "Bleu avec deux bandes diagonales, orange et blanche, du coin inférieur gauche au coin supérieur droit, et un soleil blanc en haut à gauche.",
    "The Marshall Islands was the site of 67 US nuclear tests between 1946 and 1958.":
      "Les Îles Marshall ont été le théâtre de 67 essais nucléaires américains entre 1946 et 1958.",
    // FM Micronesia
    "Light blue with four white stars in a diamond pattern in the centre.":
      "Bleu clair avec quatre étoiles blanches disposées en losange au centre.",
    "Micronesia is made up of over 600 islands spread across the western Pacific Ocean.":
      "La Micronésie compte plus de 600 îles dispersées dans l’ouest de l’océan Pacifique.",
    // NR Nauru
    "Blue with a yellow horizontal stripe and a white 12-pointed star below it on the left.":
      "Bleu avec une bande horizontale jaune et, en dessous à gauche, une étoile blanche à 12 branches.",
    "Nauru is the world's smallest island nation and the world's smallest republic.":
      "Nauru est le plus petit État insulaire du monde et la plus petite république du monde.",
    // NZ New Zealand
    "Union Jack + 4 red Southern Cross stars. Australia has 5 stars and a Commonwealth Star.":
      "Union Jack + 4 étoiles rouges de la Croix du Sud. Celui de l’Australie a 5 étoiles et une étoile du Commonwealth.",
    "New Zealand was the first country to grant women the right to vote, in 1893.":
      "La Nouvelle-Zélande a été le premier pays à accorder le droit de vote aux femmes, en 1893.",
    // PW Palau
    "Light blue with a yellow circle offset slightly to the left of centre.":
      "Bleu clair avec un disque jaune légèrement décalé vers la gauche.",
    "Palau's Jellyfish Lake is filled with millions of golden jellyfish, whose sting is too mild for swimmers to notice.":
      "Aux Palaos, le lac aux Méduses abrite des millions de méduses dorées, dont la piqûre est trop faible pour que les nageurs la sentent.",
    // PG Papua New Guinea
    "Diagonal red-over-black with a yellow bird of paradise on the red and a white Southern Cross on the black.":
      "Divisé en diagonale, rouge en haut et noir en bas, avec un oiseau de paradis jaune sur le rouge et la Croix du Sud blanche sur le noir.",
    "Papua New Guinea has the most languages of any country — over 800 distinct languages.":
      "La Papouasie-Nouvelle-Guinée compte plus de langues que tout autre pays : plus de 800 langues différentes.",
    // WS Samoa
    "Red with a blue rectangle in the upper left containing five white stars of the Southern Cross.":
      "Rouge avec, en haut à gauche, un rectangle bleu portant les cinq étoiles blanches de la Croix du Sud.",
    "In 2011 Samoa moved to the west of the International Date Line, skipping 30 December entirely, so it is now one of the first countries to see each new day.":
      "En 2011, les Samoa sont passées à l’ouest de la ligne de changement de date, en sautant complètement le 30 décembre : elles sont désormais l’un des premiers pays à voir chaque nouveau jour.",
    // SB Solomon Islands
    "Diagonal blue-green split with a yellow stripe and five white stars on the blue section.":
      "Divisé en diagonale, bleu et vert, par une bande jaune, avec cinq étoiles blanches sur la partie bleue.",
    "The Solomon Islands was the site of some of the fiercest naval battles of World War II.":
      "Les Îles Salomon ont été le théâtre de certaines des batailles navales les plus féroces de la Seconde Guerre mondiale.",
    // TO Tonga
    "Red with a white canton containing a red Greek cross.":
      "Rouge avec un canton blanc portant une croix grecque rouge.",
    "Tonga is the only Pacific Island nation that was never fully colonised by a European power.":
      "Les Tonga sont le seul État insulaire du Pacifique à n’avoir jamais été entièrement colonisé par une puissance européenne.",
    // TV Tuvalu
    "Light blue with the Union Jack in the canton and nine yellow stars, one for each of its nine islands.":
      "Bleu clair avec l’Union Jack dans le canton et neuf étoiles jaunes, une pour chacune de ses neuf îles.",
    "Tuvalu is the world's fourth-smallest country and one of the most threatened by rising sea levels.":
      "Les Tuvalu sont le quatrième plus petit pays du monde et l’un des plus menacés par la montée des eaux.",
    // VU Vanuatu
    "Horizontal red-over-green split by a black triangle at the hoist with a yellow boar's tusk emblem.":
      "Rouge en haut, vert en bas, séparés par un triangle noir côté hampe portant une défense de sanglier jaune.",
    "The curled boar's tusk on Vanuatu's flag is a symbol of prosperity, and the two namele leaves inside it stand for peace.":
      "La défense de sanglier recourbée du drapeau du Vanuatu symbolise la prospérité, et les deux feuilles de namele qu’elle entoure représentent la paix.",
  },
}

export default part
