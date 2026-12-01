// Spanish for data text shown in play: each country's fun fact and its tip
// ("how to tell it apart") from src/data/flags.ts, shown through t() where they
// appear (Quick Play, Flag Gacha, the Codex, Describe-It, Dato curioso, …).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Spanish is updated, never a stale fact.
// Merged in ../es-data.ts, the chunk loaded right after the first render.
//
// Facts must stay true: numbers, dates and names as in the English; Spanish
// country and capital names (places.ts); flag terms from glossary-es.md.
// Numbers fixed in the text: no separator below 10 000, a non-breaking space
// from 10 000 up and before % (RAE); decimals said in words where they can be
// ("un millón y medio"), since es-MX and es-ES write them differently.
// A tip avoids naming its own country or demonym ("el escudo nacional"), as
// Describe-It leaves out a tip that names the answer.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {

    // ── Europe ──────────────────────────────────────────────────────
    // AL Albania
    "Black double-headed eagle on red field — no other European flag has this eagle.":
      "Águila bicéfala negra sobre campo rojo: ninguna otra bandera europea tiene esta águila.",
    "Albania's red flag with its black double-headed eagle was raised in Vlorë on 28 November 1912, the day the country declared independence.":
      "La bandera roja de Albania, con su águila bicéfala negra, se izó en Vlorë el 28 de noviembre de 1912, el día en que el país declaró su independencia.",
    // AD Andorra
    "Vertical blue-yellow-red with a coat of arms in the yellow centre band.":
      "Franjas verticales azul, amarilla y roja, con un escudo en la franja amarilla central.",
    "Andorra is the only country in the world whose official language is Catalan.":
      "Andorra es el único país del mundo cuyo idioma oficial es el catalán.",
    // AT Austria
    "Simple horizontal red-white-red stripes — one of the oldest national flags still in use.":
      "Sencillas franjas horizontales roja, blanca y roja: una de las banderas nacionales más antiguas que siguen en uso.",
    "Legend says Austria's red-white-red flag began at the Siege of Acre in 1191, when Duke Leopold V's white tunic was soaked in blood except under his belt.":
      "Según la leyenda, la bandera roja, blanca y roja de Austria nació en el sitio de Acre, en 1191, cuando la túnica blanca del duque Leopoldo V quedó empapada de sangre salvo bajo el cinturón.",
    // BY Belarus
    "Red and green horizontal stripes with a decorative white-red vertical band at the hoist.":
      "Franjas horizontales roja y verde, con una franja vertical decorativa blanca y roja junto al asta.",
    "The red-and-white ornament on Belarus's flag is a folk pattern designed in 1917 by Matrona Markevich, like those woven into ceremonial rushnyk towels.":
      "El ornamento rojo y blanco de la bandera de Bielorrusia es un motivo popular diseñado en 1917 por Matrona Markevich, como los que se tejen en los rushnyk, unas toallas ceremoniales.",
    // BE Belgium
    "Vertical black-yellow-red stripes. Germany's similar colours are horizontal.":
      "Franjas verticales negra, amarilla y roja. Los colores parecidos de Alemania van en horizontal.",
    "Belgium's flag officially has an unusual, almost square 13:15 shape, though it is rarely made in those proportions.":
      "Oficialmente, la bandera de Bélgica tiene una forma inusual, casi cuadrada, de proporción 13:15, aunque rara vez se fabrica con esas medidas.",
    // BA Bosnia and Herzegovina
    "Blue field with a yellow right-angled triangle and diagonal white stars.":
      "Campo azul con un triángulo rectángulo amarillo y una hilera diagonal de estrellas blancas.",
    "Mostar's Stari Most, an Ottoman bridge completed in 1566, was destroyed in the Bosnian War in 1993 and rebuilt in 2004.":
      "El Stari Most de Mostar, un puente otomano terminado en 1566, fue destruido en 1993 durante la guerra de Bosnia y reconstruido en 2004.",
    // BG Bulgaria
    "Horizontal white-green-red. Hungary is red-white-green. Italy is vertical green-white-red.":
      "Franjas horizontales blanca, verde y roja. La de Hungría es roja, blanca y verde; la de Italia, verde, blanca y roja en vertical.",
    "The Cyrillic alphabet was created in the First Bulgarian Empire in the 9th century and is now used by about 250 million people.":
      "El alfabeto cirílico se creó en el siglo IX en el Primer Imperio búlgaro, y hoy lo usan unos 250 millones de personas.",
    // HR Croatia
    "Horizontal red-white-blue with a distinctive red-and-white checkerboard shield in the centre.":
      "Franjas horizontales roja, blanca y azul, con un llamativo escudo ajedrezado rojo y blanco en el centro.",
    "Croatia has 1,244 islands, islets and reefs along its Adriatic coast, but only about 50 of them are inhabited.":
      "Croacia tiene 1244 islas, islotes y arrecifes a lo largo de su costa adriática, pero solo unos 50 están habitados.",
    // CY Cyprus
    "White flag with a copper-coloured map of the island above two crossed olive branches.":
      "Bandera blanca con un mapa de la isla de color cobre sobre dos ramas de olivo cruzadas.",
    "Cyprus is one of only two countries whose flag shows a map of the country. The other is Kosovo.":
      "Chipre es uno de los dos únicos países cuya bandera muestra un mapa del propio país. El otro es Kosovo.",
    // CZ Czech Republic
    "Horizontal white-red with a blue triangle on the left (hoist) side.":
      "Franjas horizontales blanca y roja, con un triángulo azul a la izquierda (junto al asta).",
    "The Czech Republic has the highest beer consumption per capita in the world.":
      "Chequia tiene el mayor consumo de cerveza por habitante del mundo.",
    // DK Denmark
    "Red with a white Nordic cross. Often called the oldest national flag in continuous use; legend says it fell from the sky in 1219.":
      "Roja con una cruz nórdica blanca. A menudo se la considera la bandera nacional más antigua en uso continuo; según la leyenda, cayó del cielo en 1219.",
    "Denmark consistently ranks as one of the happiest countries in the world.":
      "Dinamarca figura año tras año entre los países más felices del mundo.",
    // EE Estonia
    "Horizontal blue-black-white — no other national flag has these three stripes.":
      "Franjas horizontales azul, negra y blanca: ninguna otra bandera nacional tiene estas tres franjas.",
    "Estonia was the first country to hold a nationwide election with internet voting, for local councils in 2005, and the first to use it for parliament, in 2007.":
      "Estonia fue el primer país en celebrar unas elecciones en todo su territorio con voto por internet, las municipales de 2005, y el primero en usarlo para el Parlamento, en 2007.",
    // FI Finland
    "White field with a blue Nordic cross slightly offset to the left.":
      "Campo blanco con una cruz nórdica azul ligeramente desplazada hacia la izquierda.",
    "Finland has the most metal bands per capita of any country in the world.":
      "Finlandia tiene más grupos de metal por habitante que cualquier otro país del mundo.",
    // FR France
    "Vertical blue-white-red. Italy is vertical green-white-red. Ireland is green-white-orange.":
      "Franjas verticales azul, blanca y roja. La de Italia es verde, blanca y roja; la de Irlanda, verde, blanca y naranja.",
    "France is the most visited country in the world, welcoming about 100 million foreign tourists a year.":
      "Francia es el país más visitado del mundo: recibe unos 100 millones de turistas extranjeros al año.",
    // DE Germany
    "Horizontal black-red-gold. Belgium's similar colours are vertical.":
      "Franjas horizontales negra, roja y dorada. Los colores parecidos de Bélgica van en vertical.",
    "Germany gave the world Gutenberg's printing press and Benz's motor car, and has more UNESCO World Heritage Sites than almost any country.":
      "Alemania dio al mundo la imprenta de Gutenberg y el automóvil de Benz, y tiene más sitios declarados Patrimonio de la Humanidad por la Unesco que casi cualquier otro país.",
    // GR Greece
    "Nine alternating blue-white horizontal stripes with a blue canton holding a white cross.":
      "Nueve franjas horizontales que alternan azul y blanco, con un cantón azul que lleva una cruz blanca.",
    "Popular tradition says the nine stripes on Greece's flag stand for the nine syllables of \"Eleftheria i Thanatos\" — \"Freedom or Death\".":
      "Según la tradición popular, las nueve franjas de la bandera de Grecia representan las nueve sílabas de “Eleftheria i Thanatos”: “Libertad o muerte”.",
    // HU Hungary
    "Horizontal red-white-green (top to bottom). Italy is vertical green-white-red.":
      "Franjas horizontales roja, blanca y verde (de arriba abajo). La de Italia es verde, blanca y roja en vertical.",
    "Hungarian inventors gave the world the Rubik's Cube, the modern ballpoint pen and holography.":
      "Inventores húngaros dieron al mundo el cubo de Rubik, el bolígrafo moderno y la holografía.",
    // IS Iceland
    "Blue with a white-bordered red Nordic cross. Norway swaps the colours: red with a white-bordered blue cross.":
      "Azul con una cruz nórdica roja bordeada de blanco. Noruega invierte los colores: roja con una cruz azul bordeada de blanco.",
    "Iceland has no army and has not been at war with another country since gaining independence in 1944.":
      "Islandia no tiene ejército y no ha estado en guerra con ningún otro país desde su independencia, en 1944.",
    // IE Ireland
    "Vertical green-white-orange. Côte d'Ivoire is the exact mirror: orange-white-green.":
      "Franjas verticales verde, blanca y naranja. La de Costa de Marfil es su reflejo exacto: naranja, blanca y verde.",
    "Halloween owes many customs, like dressing up and going door to door, to Samhain, an ancient Gaelic festival celebrated in Ireland.":
      "Halloween debe muchas de sus costumbres, como disfrazarse e ir de puerta en puerta, a Samhain, una antigua fiesta gaélica que se celebraba en Irlanda.",
    // IT Italy
    "Vertical green-white-red. Ireland is green-white-orange. France is blue-white-red. Mexico has the same colours but with a coat of arms in the centre.":
      "Franjas verticales verde, blanca y roja. La de Irlanda es verde, blanca y naranja; la de Francia, azul, blanca y roja. México tiene los mismos colores, pero con un escudo en el centro.",
    "Italy has more UNESCO World Heritage Sites than any other country in the world.":
      "Italia tiene más sitios declarados Patrimonio de la Humanidad por la Unesco que ningún otro país del mundo.",
    // XK Kosovo
    "Blue field with a golden map of Kosovo and six white stars above it.":
      "Campo azul con un mapa dorado del país y seis estrellas blancas encima.",
    "Kosovo declared independence in 2008 and is recognised by over 100 UN member states.":
      "Kosovo declaró su independencia en 2008, y más de 100 Estados miembros de la ONU lo reconocen.",
    // LV Latvia
    "Horizontal dark carmine red-white-dark carmine red. One of the world's oldest flag designs, first recorded around 1279.":
      "Franjas horizontales en rojo carmín oscuro, blanco y rojo carmín oscuro. Uno de los diseños de bandera más antiguos del mundo, documentado por primera vez hacia 1279.",
    "Riga has the world's highest concentration of Art Nouveau buildings — about a third of all buildings in its city centre.":
      "Riga tiene la mayor concentración de edificios art nouveau del mundo: alrededor de un tercio de todos los edificios de su centro.",
    // LI Liechtenstein
    "Horizontal blue-red with a small gold crown in the upper left.":
      "Franjas horizontales azul y roja, con una pequeña corona dorada arriba a la izquierda.",
    "Liechtenstein is one of only two doubly landlocked countries, surrounded entirely by landlocked countries. The other is Uzbekistan.":
      "Liechtenstein es uno de los dos únicos países doblemente sin salida al mar: solo limita con países que tampoco tienen costa. El otro es Uzbekistán.",
    // LT Lithuania
    "Horizontal yellow-green-red — the only flag in Europe with these three colours in this order.":
      "Franjas horizontales amarilla, verde y roja: la única bandera de Europa con estos tres colores en este orden.",
    "Lithuania was the last country in Europe to officially adopt Christianity, in 1387.":
      "Lituania fue el último país de Europa en adoptar oficialmente el cristianismo, en 1387.",
    // LU Luxembourg
    "Nearly identical to Netherlands but the bottom stripe is lighter (sky blue vs. navy).":
      "Casi idéntica a la de los Países Bajos, pero la franja inferior es más clara (celeste frente a azul oscuro).",
    "Luxembourg has the highest GDP per person in the European Union and one of the highest in the world.":
      "Luxemburgo tiene el PIB por habitante más alto de la Unión Europea y uno de los más altos del mundo.",
    // MT Malta
    "Vertical white-red with a George Cross medal in the white canton.":
      "Franjas verticales blanca y roja, con la medalla de la Cruz de Jorge en el cantón blanco.",
    "Malta is one of the world's smallest and most densely populated countries.":
      "Malta es uno de los países más pequeños y más densamente poblados del mundo.",
    // MD Moldova
    "Like Romania (blue-yellow-red) but has an eagle with a shield in the centre yellow stripe.":
      "Como la de Rumanía (azul, amarilla y roja), pero con un águila con escudo en la franja amarilla central.",
    "Moldova's Mileștii Mici cellars hold the world's largest wine collection, about 1.5 million bottles, according to Guinness World Records.":
      "Las bodegas de Mileștii Mici, en Moldavia, guardan la mayor colección de vinos del mundo, con cerca de un millón y medio de botellas, según Guinness World Records.",
    // MC Monaco
    "Horizontal red-over-white in a roughly 4:5 ratio. Indonesia is wider (2:3). Poland is white-over-red.":
      "Rojo arriba y blanco abajo, en una proporción de aproximadamente 4:5. La de Indonesia es más alargada (2:3). La de Polonia es al revés: blanco arriba y rojo abajo.",
    "Monaco has no income tax, making it a magnet for the world's wealthiest people.":
      "Mónaco no cobra impuesto sobre la renta, lo que lo convierte en un imán para las personas más ricas del mundo.",
    // ME Montenegro
    "Gold-bordered red field with a golden eagle and coat of arms in the centre.":
      "Campo rojo con borde dorado y un águila dorada con escudo en el centro.",
    "Montenegro means \"Black Mountain\" in Venetian, a translation of its local name, Crna Gora, after the dark forests of Mount Lovćen.":
      "Montenegro significa “Monte Negro” en veneciano, una traducción de su nombre local, Crna Gora, por los oscuros bosques del monte Lovćen.",
    // NL Netherlands
    "Horizontal red-white-blue. Luxembourg looks identical but has lighter blue. Russia's is also red-white-blue.":
      "Franjas horizontales roja, blanca y azul. La de Luxemburgo parece idéntica, pero su azul es más claro. La de Rusia también es roja, blanca y azul.",
    "The Netherlands has more bicycles than people — over 23 million bikes for about 18 million residents.":
      "En los Países Bajos hay más bicicletas que personas: más de 23 millones de bicicletas para unos 18 millones de habitantes.",
    // MK North Macedonia
    "Red field with a golden sun with eight rays emanating from the centre.":
      "Campo rojo con un sol dorado cuyos ocho rayos salen del centro.",
    "Mother Teresa was born in Skopje, now the capital of North Macedonia, in 1910.":
      "La Madre Teresa de Calcuta nació en 1910 en Skopie, hoy capital de Macedonia del Norte.",
    // NO Norway
    "Red with a white-bordered blue Nordic cross offset left. Iceland swaps the colours: blue with a white-bordered red cross.":
      "Roja con una cruz nórdica azul bordeada de blanco y desplazada hacia la izquierda. Islandia invierte los colores: azul con una cruz roja bordeada de blanco.",
    "Norway's sovereign wealth fund is the largest in the world, worth more than $2 trillion.":
      "El fondo soberano de Noruega es el mayor del mundo, con un valor de más de 2 billones de dólares.",
    // PL Poland
    "Horizontal white-over-red. Indonesia and Monaco are red-over-white (red on top).":
      "Blanco arriba y rojo abajo. Las de Indonesia y Mónaco son al revés (rojo arriba).",
    "Poland has the largest population of storks in Europe — about 25% of the world's white storks.":
      "Polonia tiene la mayor población de cigüeñas de Europa: alrededor del 25\u00a0% de las cigüeñas blancas del mundo.",
    // PT Portugal
    "Vertical green-red with a complex coat of arms straddling the two colour sections.":
      "Franjas verticales verde y roja, con un complejo escudo justo sobre la línea que separa ambos colores.",
    "Portugal's borders have barely changed since the Treaty of Alcañices in 1297, making them among the oldest in Europe.":
      "Las fronteras de Portugal apenas han cambiado desde el Tratado de Alcañices de 1297, lo que las sitúa entre las más antiguas de Europa.",
    // RO Romania
    "Vertical blue-yellow-red. Chad is nearly identical, but its blue is darker.":
      "Franjas verticales azul, amarilla y roja. La de Chad es casi idéntica, pero su azul es más oscuro.",
    "Romania's Bran Castle is marketed as Dracula's Castle, though most historians agree Vlad the Impaler never lived there.":
      "El castillo de Bran, en Rumanía, se promociona como el castillo de Drácula, aunque la mayoría de los historiadores coinciden en que Vlad el Empalador nunca vivió allí.",
    // RU Russia
    "Horizontal white-blue-red. The Netherlands is also red-white-blue but in different order.":
      "Franjas horizontales blanca, azul y roja. La de los Países Bajos tiene los mismos colores, pero en otro orden: roja, blanca y azul.",
    "Russia is the largest country in the world, spanning 11 time zones.":
      "Rusia es el país más grande del mundo y abarca 11 husos horarios.",
    // SM San Marino
    "Horizontal white-over-light blue with a coat of arms in the centre.":
      "Blanco arriba y celeste abajo, con un escudo en el centro.",
    "San Marino claims to be the world's oldest republic, founded in 301 AD.":
      "San Marino afirma ser la república más antigua del mundo, fundada en el año 301.",
    // RS Serbia
    "Horizontal red-blue-white with a small coat of arms on the left.":
      "Franjas horizontales roja, azul y blanca, con un pequeño escudo a la izquierda.",
    "Serbia is one of the world's top raspberry producers, alongside Russia, Mexico and Poland.":
      "Serbia es uno de los mayores productores de frambuesas del mundo, junto con Rusia, México y Polonia.",
    // SK Slovakia
    "Horizontal white-blue-red with a Slovak double cross shield on the left.":
      "Franjas horizontales blanca, azul y roja, con un escudo de cruz doble a la izquierda.",
    "Slovakia added its coat of arms to its white-blue-red flag in 1992, which helps tell it apart from Russia's.":
      "Eslovaquia agregó su escudo a su bandera blanca, azul y roja en 1992, lo que ayuda a distinguirla de la de Rusia.",
    // SI Slovenia
    "Horizontal white-blue-red with a shield showing Mount Triglav and stars on the left.":
      "Franjas horizontales blanca, azul y roja, con un escudo a la izquierda que muestra el monte Triglav y unas estrellas.",
    "Slovenia was the first former Yugoslav republic to join both NATO and the EU.":
      "Eslovenia fue la primera antigua república yugoslava en entrar tanto en la OTAN como en la UE.",
    // ES Spain
    "Horizontal red-yellow-red, the yellow twice as wide, with the national coat of arms set towards the hoist.":
      "Franjas horizontales roja, amarilla y roja, la amarilla el doble de ancha, con el escudo nacional desplazado hacia el asta.",
    "Spain is home to La Tomatina — an annual festival where participants throw tomatoes at each other.":
      "En España se celebra La Tomatina, una fiesta anual en la que los participantes se lanzan tomates unos a otros.",
    // SE Sweden
    "Blue with a yellow Nordic cross offset to the left.":
      "Azul con una cruz nórdica amarilla desplazada hacia la izquierda.",
    "Sweden has given the world IKEA, Spotify, Minecraft, and the Nobel Prize.":
      "Suecia ha dado al mundo IKEA, Spotify, Minecraft y el Premio Nobel.",
    // CH Switzerland
    "SQUARE (not rectangular) red flag with bold white plus sign that doesn't reach the edges.":
      "Bandera roja CUADRADA (no rectangular) con una gruesa cruz blanca, como un signo más, que no llega a los bordes.",
    "Switzerland has been neutral in international armed conflicts since 1815.":
      "Suiza se mantiene neutral en los conflictos armados internacionales desde 1815.",
    // UA Ukraine
    "Horizontal blue-over-yellow — the only European flag with exactly this simple two-colour horizontal split.":
      "Azul arriba y amarillo abajo: la única bandera europea con esta sencilla división horizontal en dos colores.",
    "Ukraine has the largest territory of any country located entirely within Europe.":
      "Ucrania es el país más extenso de todos los que están por completo en Europa.",
    // GB United Kingdom
    "The Union Jack: overlapping red, white, and blue crosses of England, Scotland, and Ireland.":
      "La Union Jack: las cruces superpuestas, en rojo, blanco y azul, de Inglaterra, Escocia e Irlanda.",
    "Britain gave the world modern football, cricket, golf and tennis, and a Briton, Tim Berners-Lee, invented the World Wide Web.":
      "Gran Bretaña dio al mundo el fútbol moderno, el críquet, el golf y el tenis, y un británico, Tim Berners-Lee, inventó la World Wide Web.",
    // VA Vatican City
    "Vertical yellow-white with the papal tiara and crossed keys emblem on the white half.":
      "Franjas verticales amarilla y blanca, con el emblema de la tiara papal y las llaves cruzadas en la mitad blanca.",
    "Vatican City is the world's smallest internationally recognised state at just 0.44 km².":
      "La Ciudad del Vaticano es el Estado reconocido internacionalmente más pequeño del mundo, con solo 44 hectáreas.",

    // ── Africa ──────────────────────────────────────────────────────
    // DZ Algeria
    "Green-white vertical with a red crescent and star in the centre.":
      "Franjas verticales verde y blanca, con una media luna y una estrella rojas en el centro.",
    "Algeria is the largest country in Africa and the Arab world by total area.":
      "Argelia es el país más grande de África y del mundo árabe por superficie total.",
    // AO Angola
    "Horizontal red-over-black with a yellow machete, star, and half-gear wheel in the centre.":
      "Rojo arriba y negro abajo, con un machete, una estrella y media rueda dentada, todo en amarillo, en el centro.",
    "The machete and half cogwheel on Angola's flag stand for the country's farmers and industrial workers.":
      "El machete y la media rueda dentada de la bandera de Angola representan a los campesinos y a los obreros industriales del país.",
    // BJ Benin
    "Vertical green stripe on the left, with horizontal yellow-red on the right.":
      "Una franja vertical verde a la izquierda y, a la derecha, franjas horizontales amarilla y roja.",
    "Benin is considered the birthplace of Vodun (Voodoo), which originated here and spread to the Americas.":
      "Benín se considera la cuna del vodún (vudú), que nació allí y se extendió hasta América.",
    // BW Botswana
    "Horizontal light blue-white-black-white-light blue stripes.":
      "Franjas horizontales celeste, blanca, negra, blanca y celeste.",
    "Botswana transformed from one of the poorest countries to a middle-income nation in just one generation through diamond revenues.":
      "Gracias a los ingresos de los diamantes, Botsuana pasó en una sola generación de ser uno de los países más pobres a ser un país de ingresos medios.",
    // BF Burkina Faso
    "Horizontal red-over-green with a yellow five-pointed star in the centre.":
      "Rojo arriba y verde abajo, con una estrella amarilla de cinco puntas en el centro.",
    "Burkina Faso means \"Land of Incorruptible People\" in the Mossi and Dioula languages.":
      "Burkina Faso significa “tierra de los hombres íntegros” en las lenguas mossi y diula.",
    // BI Burundi
    "Red-white-green divided diagonally by a white saltire, with three green-edged red stars on a white disc in the centre.":
      "Triángulos rojos y verdes separados por un aspa blanca, con tres estrellas rojas bordeadas de verde sobre un disco blanco en el centro.",
    "Burundi's ritual dance of the royal drum has been on UNESCO's list of the Intangible Cultural Heritage of Humanity since 2014.":
      "La danza ritual del tambor real de Burundi figura desde 2014 en la lista del Patrimonio Cultural Inmaterial de la Humanidad de la Unesco.",
    // CM Cameroon
    "Vertical green-red-yellow with a single yellow star in the red centre.":
      "Franjas verticales verde, roja y amarilla, con una sola estrella amarilla en la franja roja central.",
    "Cameroon is often called \"Africa in miniature\" because it contains nearly every major climate zone found in Africa.":
      "A menudo llaman a Camerún “África en miniatura”, porque reúne casi todas las grandes zonas climáticas de África.",
    // CV Cape Verde
    "Blue with a horizontal red stripe and a ring of ten yellow stars on the left.":
      "Azul con una franja horizontal roja y un círculo de diez estrellas amarillas a la izquierda.",
    "The ring of ten stars on Cape Verde's flag stands for the ten islands of the archipelago.":
      "El círculo de diez estrellas de la bandera de Cabo Verde representa las diez islas del archipiélago.",
    // CF Central African Republic
    "Four horizontal stripes (blue, white, green, yellow) crossed by a vertical red stripe with a yellow star top left.":
      "Cuatro franjas horizontales (azul, blanca, verde y amarilla) cruzadas por una franja vertical roja, con una estrella amarilla arriba a la izquierda.",
    "The Central African Republic's flag joins France's blue and white to Africa's green and yellow with a red stripe for unity.":
      "La bandera de la República Centroafricana une el azul y el blanco de Francia al verde y el amarillo de África con una franja roja que simboliza la unidad.",
    // TD Chad
    "Vertical blue-yellow-red. Romania's blue is brighter; Chad's is a darker indigo.":
      "Franjas verticales azul, amarilla y roja. El azul de Rumanía es más vivo; aquí es un añil más oscuro.",
    "Lake Chad, once one of Africa's largest lakes, lost about 90% of its open water between the 1960s and the 1980s.":
      "El lago Chad, antes uno de los mayores de África, perdió cerca del 90\u00a0% de sus aguas abiertas entre la década de 1960 y la de 1980.",
    // KM Comoros
    "Four horizontal stripes of yellow, white, red and blue, with a green triangle at the hoist holding a white crescent and four stars.":
      "Cuatro franjas horizontales amarilla, blanca, roja y azul, con un triángulo verde junto al asta que lleva una media luna blanca y cuatro estrellas.",
    "Comoros is the world's largest producer of ylang-ylang, a flower used in perfumes.":
      "Comoras es el mayor productor mundial de ylang-ylang, una flor que se usa en perfumería.",
    // CG Republic of the Congo
    "Diagonal green-yellow-red stripes from lower left to upper right.":
      "Dividida en diagonal en verde, amarillo y rojo, de abajo a la izquierda hacia arriba a la derecha.",
    "The Republic of the Congo has one of the highest urbanisation rates in sub-Saharan Africa.":
      "La República del Congo tiene una de las tasas de urbanización más altas del África subsahariana.",
    // CD DR Congo
    "Blue with a diagonal red stripe edged in yellow and a yellow star in the upper left.":
      "Azul con una banda diagonal roja bordeada de amarillo y una estrella amarilla arriba a la izquierda.",
    "The DR Congo contains the world's second-largest tropical rainforest, after the Amazon.":
      "En la República Democrática del Congo está la segunda selva tropical más grande del mundo, después de la Amazonía.",
    // CI Côte d'Ivoire
    "Vertical orange-white-green. Ireland is the exact mirror: green-white-orange.":
      "Franjas verticales naranja, blanca y verde. La de Irlanda es su reflejo exacto: verde, blanca y naranja.",
    "Côte d'Ivoire produces about 40% of the world's cocoa supply.":
      "Costa de Marfil produce cerca del 40\u00a0% del cacao del mundo.",
    // DJ Djibouti
    "Horizontal light blue-over-green with a white triangle on the left containing a red star.":
      "Celeste arriba y verde abajo, con un triángulo blanco a la izquierda que lleva una estrella roja.",
    "Djibouti hosts more foreign military bases than almost any other country, due to its strategic location.":
      "Por su ubicación estratégica, Yibuti alberga más bases militares extranjeras que casi cualquier otro país.",
    // EG Egypt
    "Horizontal red-white-black with the Eagle of Saladin in the centre white stripe.":
      "Franjas horizontales roja, blanca y negra, con el águila de Saladino en la franja blanca central.",
    "Egypt is home to the only surviving wonder of the ancient world — the Great Pyramid of Giza.":
      "En Egipto está la única maravilla del mundo antiguo que sigue en pie: la Gran Pirámide de Guiza.",
    // GQ Equatorial Guinea
    "Horizontal green-white-red with a blue triangle at the hoist and a silk-cotton tree coat of arms.":
      "Franjas horizontales verde, blanca y roja, con un triángulo azul junto al asta y un escudo con una ceiba.",
    "Equatorial Guinea is the only Spanish-speaking country in sub-Saharan Africa.":
      "Guinea Ecuatorial es el único país hispanohablante del África subsahariana.",
    // ER Eritrea
    "Red triangle on the left (hoist) with a yellow olive wreath; horizontal green-blue stripes behind.":
      "Triángulo rojo a la izquierda (junto al asta) con una corona de olivo amarilla; detrás, franjas horizontales verde y azul.",
    "Eritrea gained independence from Ethiopia in 1993 after a 30-year war — one of Africa's longest.":
      "Eritrea se independizó de Etiopía en 1993 tras una guerra de 30 años, una de las más largas de África.",
    // SZ Eswatini
    "Horizontal blue-yellow-red-yellow-blue with a black-and-white oxhide shield and spears in the centre.":
      "Franjas horizontales azul, amarilla, roja, amarilla y azul, con un escudo de piel de vaca blanco y negro y lanzas en el centro.",
    "Eswatini (formerly Swaziland) is one of the last absolute monarchies in the world.":
      "Esuatini (antes Suazilandia) es una de las últimas monarquías absolutas del mundo.",
    // ET Ethiopia
    "Horizontal green-yellow-red with a blue disc and yellow star in the centre.":
      "Franjas horizontales verde, amarilla y roja, con un disco azul y una estrella amarilla en el centro.",
    "Ethiopia beat Italy at the Battle of Adwa in 1896, and its green, yellow and red were adopted by many newly independent African nations.":
      "Etiopía venció a Italia en la batalla de Adua, en 1896, y muchas naciones africanas recién independizadas adoptaron su verde, amarillo y rojo.",
    // GA Gabon
    "Horizontal green-yellow-blue stripes, no symbol — one of the simplest African flags.":
      "Franjas horizontales verde, amarilla y azul, sin símbolos: una de las banderas africanas más sencillas.",
    "Gabon is over 85% forested and has set aside about 11% of its land as national parks.":
      "Más del 85\u00a0% de Gabón está cubierto de bosques, y el país ha reservado cerca del 11\u00a0% de su territorio para parques nacionales.",
    // GM Gambia
    "Horizontal red-blue-green stripes separated by thin white lines.":
      "Franjas horizontales roja, azul y verde separadas por finas líneas blancas.",
    "The Gambia is the smallest country in mainland Africa, a thin sliver of land surrounding the Gambia River.":
      "Gambia es el país más pequeño del África continental, una estrecha franja de tierra a ambos lados del río Gambia.",
    // GH Ghana
    "Horizontal red-gold-green with a single black star in the centre gold stripe.":
      "Franjas horizontales roja, dorada y verde, con una sola estrella negra en la franja dorada central.",
    "Ghana was the first sub-Saharan African country to gain independence, in 1957.":
      "Ghana fue el primer país del África subsahariana en independizarse, en 1957.",
    // GN Guinea
    "Vertical red-yellow-green — the same colours as Mali but in reverse order.":
      "Franjas verticales roja, amarilla y verde: los mismos colores que Mali, pero en orden inverso.",
    "Guinea holds the world's largest reserves of bauxite, the ore used to make aluminium.":
      "Guinea tiene las mayores reservas de bauxita del mundo, el mineral con el que se fabrica el aluminio.",
    // GW Guinea-Bissau
    "Vertical red stripe with a black star on the left; horizontal yellow-green on the right.":
      "Franja vertical roja con una estrella negra a la izquierda; a la derecha, franjas horizontales amarilla y verde.",
    "Guinea-Bissau's Bijagós Archipelago has about 88 islands and islets, but only 20 are inhabited all year.":
      "El archipiélago de las Bijagós, en Guinea-Bisáu, tiene unas 88 islas e islotes, pero solo 20 están habitados todo el año.",
    // KE Kenya
    "Horizontal black-red-green with thin white borders, and a Maasai shield and spears in the centre.":
      "Franjas horizontales negra, roja y verde con finos bordes blancos, y un escudo masái con lanzas en el centro.",
    "Kenya is home to the Great Rift Valley, one of the most geologically significant places on Earth.":
      "En Kenia está el Gran Valle del Rift, uno de los lugares geológicamente más importantes de la Tierra.",
    // LS Lesotho
    "Horizontal blue-white-green with a black conical straw hat (mokorotlo) in the centre.":
      "Franjas horizontales azul, blanca y verde, con un sombrero cónico de paja negro (mokorotlo) en el centro.",
    "Lesotho is one of only three countries in the world that is completely surrounded by one other country (South Africa).":
      "Lesoto es uno de los tres únicos países del mundo totalmente rodeados por otro país (Sudáfrica).",
    // LR Liberia
    "Similar to the US flag: 11 red-white stripes and a blue canton, but with only ONE white star.":
      "Parecida a la de Estados Unidos: 11 franjas rojas y blancas y un cantón azul, pero con UNA sola estrella blanca.",
    "Liberia was founded in 1822 as a home for freed African Americans and in 1847 became Africa's first independent republic.":
      "Liberia se fundó en 1822 como hogar para afroamericanos liberados y en 1847 se convirtió en la primera república independiente de África.",
    // LY Libya
    "Horizontal red-black-green with a white crescent and star in the centre.":
      "Franjas horizontales roja, negra y verde, con una media luna y una estrella blancas en el centro.",
    "Libya has the largest proven oil reserves in Africa.":
      "Libia tiene las mayores reservas probadas de petróleo de África.",
    // MG Madagascar
    "Vertical white stripe on the left, with horizontal red-over-green on the right.":
      "Franja vertical blanca a la izquierda y, a la derecha, rojo arriba y verde abajo.",
    "Madagascar is the world's fourth-largest island and home to species found nowhere else on Earth.":
      "Madagascar es la cuarta isla más grande del mundo y alberga especies que no existen en ningún otro lugar de la Tierra.",
    // MW Malawi
    "Horizontal black-red-green with a rising red sun in the centre of the black stripe.":
      "Franjas horizontales negra, roja y verde, con un sol rojo naciente en el centro de la franja negra.",
    "Malawi is nicknamed \"the Warm Heart of Africa\" for the friendliness of its people.":
      "A Malaui lo apodan “el cálido corazón de África” por la amabilidad de su gente.",
    // ML Mali
    "Vertical green-yellow-red with no symbol. Senegal has a green star; Guinea reverses the order.":
      "Franjas verticales verde, amarilla y roja, sin símbolos. La de Senegal tiene una estrella verde; la de Guinea invierte el orden.",
    "Timbuktu, a city in Mali, was once one of the wealthiest cities in the world and a major Islamic scholarship centre.":
      "Tombuctú, en Mali, fue una de las ciudades más ricas del mundo y un gran centro del saber islámico.",
    // MR Mauritania
    "Green with a yellow crescent and star, and horizontal red stripes top and bottom.":
      "Verde con una media luna y una estrella amarillas, y franjas horizontales rojas arriba y abajo.",
    "Mauritania was the last country in the world to officially abolish slavery, in 1981 (criminalised in 2007).":
      "Mauritania fue el último país del mundo en abolir oficialmente la esclavitud, en 1981 (se tipificó como delito en 2007).",
    // MU Mauritius
    "Horizontal red-blue-yellow-green stripes — four equal bands.":
      "Franjas horizontales roja, azul, amarilla y verde: cuatro franjas iguales.",
    "Mauritius is famous as the home of the now-extinct dodo bird.":
      "Mauricio es famoso por ser el hogar del dodo, un ave ya extinta.",
    // MA Morocco
    "Red with a green five-pointed star (the Seal of Solomon) in the centre.":
      "Roja con una estrella verde de cinco puntas (el sello de Salomón) en el centro.",
    "Morocco's University of al-Qarawiyyin, founded in Fez in 859, is listed by UNESCO and Guinness as the world's oldest continually operating university.":
      "La Universidad de al-Qarawiyyin de Marruecos, fundada en Fez en el año 859, es según la Unesco y Guinness World Records la universidad en funcionamiento continuo más antigua del mundo.",
    // MZ Mozambique
    "Horizontal green-black-yellow edged in white, with a red triangle at the hoist bearing a star, a Kalashnikov rifle, a hoe and a book.":
      "Franjas horizontales verde, negra y amarilla con bordes blancos, y un triángulo rojo junto al asta con una estrella, un fusil Kaláshnikov, una azada y un libro.",
    "Mozambique has the only national flag with a modern assault rifle on it (an AK-47).":
      "Mozambique tiene la única bandera nacional con un fusil de asalto moderno (un AK-47).",
    // NA Namibia
    "Diagonal red-white stripe from lower left to upper right; blue in upper left, green in lower right, with a yellow sun.":
      "Banda diagonal roja bordeada de blanco, de abajo a la izquierda hacia arriba a la derecha; azul arriba a la izquierda, verde abajo a la derecha y un sol amarillo.",
    "Namibia is one of the most sparsely populated countries in the world, with fewer than four people per square kilometre.":
      "Namibia es uno de los países menos densamente poblados del mundo, con menos de cuatro personas por kilómetro cuadrado.",
    // NE Niger
    "Horizontal orange-white-green with an orange circle in the centre white stripe.":
      "Franjas horizontales naranja, blanca y verde, con un círculo naranja en la franja blanca central.",
    "Niger is the largest country in West Africa and one of the hottest countries on Earth.":
      "Níger es el país más grande de África Occidental y uno de los más calurosos de la Tierra.",
    // NG Nigeria
    "Two vertical green stripes flanking a white centre — no symbol, no other colours.":
      "Dos franjas verticales verdes a los lados de una blanca central: sin símbolos ni otros colores.",
    "Nigeria is Africa's most populous country and home to more than 500 distinct languages.":
      "Nigeria es el país más poblado de África, y en él se hablan más de 500 lenguas distintas.",
    // RW Rwanda
    "Horizontal light blue-yellow-green with a sun in the upper right corner.":
      "Franjas horizontales celeste, amarilla y verde, con un sol en la esquina superior derecha.",
    "Rwanda has one of the highest percentages of women in parliament in the world, over 60%.":
      "Ruanda tiene uno de los porcentajes de mujeres en el Parlamento más altos del mundo: más del 60\u00a0%.",
    // ST São Tomé and Príncipe
    "Horizontal green-yellow-green with a red triangle at the hoist and two black stars in the yellow stripe.":
      "Franjas horizontales verde, amarilla y verde, con un triángulo rojo junto al asta y dos estrellas negras en la franja amarilla.",
    "São Tomé and Príncipe is Africa's second-smallest country, and by 1905 it was the world's largest producer of cocoa.":
      "Santo Tomé y Príncipe es el segundo país más pequeño de África, y en 1905 ya era el mayor productor de cacao del mundo.",
    // SN Senegal
    "Vertical green-yellow-red with a green star in the yellow centre band.":
      "Franjas verticales verde, amarilla y roja, con una estrella verde en la franja amarilla central.",
    "Dakar, Senegal's capital, was the finish line of the famous Paris-Dakar Rally for nearly 30 years.":
      "Dakar, la capital de Senegal, fue la meta del famoso rali París-Dakar durante casi 30 años.",
    // SC Seychelles
    "Five oblique bands of blue, yellow, red, white and green fanning out from the lower-hoist corner.":
      "Cinco bandas oblicuas azul, amarilla, roja, blanca y verde que se abren en abanico desde la esquina inferior junto al asta.",
    "Seychelles is Africa's smallest country — an Indian Ocean archipelago of 115 islands, home to the giant Aldabra tortoise and the coco de mer, which bears the world's largest seed.":
      "Seychelles es el país más pequeño de África: un archipiélago de 115 islas en el océano Índico, hogar de la tortuga gigante de Aldabra y del coco de mar, que da la semilla más grande del mundo.",
    // SL Sierra Leone
    "Horizontal green-white-blue stripes — simple, no symbol.":
      "Franjas horizontales verde, blanca y azul, sin ningún símbolo.",
    "Freetown, Sierra Leone's capital, has the largest natural harbour in Africa.":
      "Freetown, la capital de Sierra Leona, tiene el mayor puerto natural de África.",
    // SO Somalia
    "Light blue field with a white five-pointed star in the centre.":
      "Campo celeste con una estrella blanca de cinco puntas en el centro.",
    "The Somali coastline is the longest on the African mainland at about 3,333 km.":
      "La costa de Somalia es la más larga del África continental, con unos 3333 km.",
    // ZA South Africa
    "Unique Y-shaped green chevron splitting red-blue horizontals from a black-yellow-white wedge at the hoist.":
      "Una inconfundible Y verde tumbada separa las franjas horizontales roja y azul de una cuña negra, amarilla y blanca junto al asta.",
    "South Africa has three capital cities: Pretoria (executive), Cape Town (legislative), and Bloemfontein (judicial).":
      "Sudáfrica tiene tres capitales: Pretoria (ejecutiva), Ciudad del Cabo (legislativa) y Bloemfontein (judicial).",
    // SS South Sudan
    "Horizontal black-red-green with white borders and a blue triangle at the hoist containing a yellow star.":
      "Franjas horizontales negra, roja y verde con bordes blancos, y un triángulo azul junto al asta con una estrella amarilla.",
    "South Sudan is the world's newest internationally recognised country, having gained independence in 2011.":
      "Sudán del Sur es el país reconocido internacionalmente más joven del mundo: se independizó en 2011.",
    // SD Sudan
    "Horizontal red-white-black with a green triangle at the hoist.":
      "Franjas horizontales roja, blanca y negra, con un triángulo verde junto al asta.",
    "Sudan has more ancient pyramids than Egypt — over 200 pyramids built by the Kushite kingdoms.":
      "Sudán tiene más pirámides antiguas que Egipto: más de 200, construidas por los reinos de Kush.",
    // TZ Tanzania
    "Diagonal black stripe with yellow borders going from lower left to upper right; green top left, blue bottom right.":
      "Banda diagonal negra bordeada de amarillo, de abajo a la izquierda hacia arriba a la derecha; verde arriba a la izquierda y azul abajo a la derecha.",
    "Tanzania is home to Mount Kilimanjaro, the highest peak in Africa at 5,895 metres.":
      "En Tanzania está el Kilimanjaro, la cumbre más alta de África, con 5895 metros.",
    // TG Togo
    "Five horizontal stripes (green-yellow alternating) with a red canton and white star.":
      "Cinco franjas horizontales (verdes y amarillas alternadas) con un cantón rojo y una estrella blanca.",
    "Togo is a narrow strip of a country, less than 115 km wide between Ghana and Benin.":
      "Togo es un país estrecho y alargado: entre Ghana y Benín mide menos de 115 km de ancho.",
    // TN Tunisia
    "Red with a white circle containing a red crescent and star.":
      "Roja con un círculo blanco que contiene una media luna y una estrella rojas.",
    "Luke Skywalker's home planet Tatooine is named after Tataouine in Tunisia, and his family's home was filmed in Matmata.":
      "Tatooine, el planeta natal de Luke Skywalker, debe su nombre a Tataouine, en Túnez, y la casa de su familia se filmó en Matmata.",
    // UG Uganda
    "Six horizontal stripes (black-yellow-red repeating) with a white circle containing a grey crowned crane.":
      "Seis franjas horizontales (negra, amarilla y roja, dos veces) con un círculo blanco que contiene una grulla coronada gris.",
    "Uganda's Bwindi Impenetrable Forest is home to almost half of the world's mountain gorillas.":
      "En el Bosque Impenetrable de Bwindi, en Uganda, vive casi la mitad de los gorilas de montaña del mundo.",
    // ZM Zambia
    "Green field with a vertical stripe of red-black-orange on the right and an orange eagle in the top right.":
      "Campo verde con un bloque de franjas verticales roja, negra y naranja a la derecha y un águila naranja arriba a la derecha.",
    "Zambia and Zimbabwe share Victoria Falls — one of the world's largest waterfalls.":
      "Zambia y Zimbabue comparten las cataratas Victoria, unas de las mayores del mundo.",
    // ZW Zimbabwe
    "Seven horizontal stripes (green-yellow-red-black-red-yellow-green) with a white triangle at the hoist bearing a bird and red star.":
      "Siete franjas horizontales (verde, amarilla, roja, negra, roja, amarilla y verde) con un triángulo blanco junto al asta que lleva un ave y una estrella roja.",
    "Zimbabwe has one of the highest literacy rates in Africa at over 90%.":
      "Zimbabue tiene una de las tasas de alfabetización más altas de África: más del 90\u00a0%.",

    // ── Asia ────────────────────────────────────────────────────────
    // AF Afghanistan
    "Black-red-green vertical stripes with the Shahada and mosque emblem in the centre.":
      "Franjas verticales negra, roja y verde, con el emblema de la shahada y la mezquita en el centro.",
    "Afghanistan has been a crossroads of civilisations for millennia, and caves at Bamiyan hold the oldest known oil paintings, from the 7th century.":
      "Afganistán lleva milenios siendo una encrucijada de civilizaciones, y en las cuevas de Bamiyán están las pinturas al óleo más antiguas que se conocen, del siglo VII.",
    // AM Armenia
    "Horizontal red-blue-orange stripes.":
      "Franjas horizontales roja, azul y naranja.",
    "Armenia was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD.":
      "Armenia fue el primer país del mundo en adoptar el cristianismo como religión de Estado, según la tradición en el año 301.",
    // AZ Azerbaijan
    "Horizontal blue-red-green with a white crescent and eight-pointed star in the red stripe.":
      "Franjas horizontales azul, roja y verde, con una media luna blanca y una estrella de ocho puntas en la franja roja.",
    "Azerbaijan was the world's first predominantly Muslim nation to operate as a democratic republic, in 1918.":
      "En 1918, Azerbaiyán fue la primera nación de mayoría musulmana del mundo en funcionar como república democrática.",
    // BD Bangladesh
    "Green field with a red disc offset slightly to the left. Japan is white with red disc.":
      "Campo verde con un disco rojo un poco desplazado hacia la izquierda. La de Japón es blanca con un disco rojo.",
    "Bangladesh is home to the Sundarbans, the world's largest mangrove forest, shared with India.":
      "En Bangladés están los Sundarbans, el mayor manglar del mundo, que comparte con la India.",
    // BT Bhutan
    "Diagonally split yellow and orange with a white dragon (Druk) in the centre.":
      "Dividida en diagonal en amarillo y naranja, con un dragón blanco (Druk) en el centro.",
    "Bhutan measures its progress by Gross National Happiness, which its king declared in the 1970s to be \"more important than Gross National Product\".":
      "Bután mide su progreso con la felicidad nacional bruta, que su rey declaró en los años setenta “más importante que el producto nacional bruto”.",
    // BN Brunei
    "Yellow with black and white diagonal stripes and the Brunei coat of arms in the centre.":
      "Amarilla con bandas diagonales negra y blanca y el escudo nacional en el centro.",
    "Brunei's sultan is one of the wealthiest individuals in the world, with a 1,788-room palace.":
      "El sultán de Brunéi es una de las personas más ricas del mundo y tiene un palacio de 1788 habitaciones.",
    // KH Cambodia
    "Horizontal blue-red-blue with an image of Angkor Wat in the centre.":
      "Franjas horizontales azul, roja y azul, con una imagen de Angkor Wat en el centro.",
    "Cambodia is home to Angkor Wat, the world's largest religious monument.":
      "En Camboya está Angkor Wat, el monumento religioso más grande del mundo.",
    // CN China
    "Red with one large yellow star and four smaller yellow stars in the upper left.":
      "Roja con una gran estrella amarilla y cuatro estrellas amarillas más pequeñas arriba a la izquierda.",
    "China is one of the world's oldest continuous civilisations, with written records going back more than 3,000 years.":
      "China es una de las civilizaciones continuas más antiguas del mundo, con registros escritos de hace más de 3000 años.",
    // GE Georgia
    "White with a large red cross and four smaller red crosses in each quadrant (Five Cross Flag).":
      "Blanca con una gran cruz roja y una cruz roja más pequeña en cada cuartel (la “bandera de las cinco cruces”).",
    "Georgia's winemaking tradition dates back 8,000 years — it is considered the birthplace of wine.":
      "La tradición vinícola de Georgia tiene 8000 años, y el país se considera la cuna del vino.",
    // IN India
    "Horizontal saffron-white-green with a blue 24-spoke Ashoka Chakra in the white stripe.":
      "Franjas horizontales en azafrán, blanco y verde, con una rueda de Ashoka (Ashoka Chakra) azul de 24 radios en la franja blanca.",
    "Indian mathematicians gave the world zero as a number and the decimal place-value system, and chess grew from India's chaturanga.":
      "Matemáticos indios dieron al mundo el cero como número y el sistema decimal posicional, y el ajedrez surgió del chaturanga indio.",
    // ID Indonesia
    "Horizontal red-over-white. Monaco is red-over-white but narrower. Poland is the reverse: white-over-red.":
      "Rojo arriba y blanco abajo. La de Mónaco también, pero es menos alargada. La de Polonia es al revés: blanco arriba y rojo abajo.",
    "Indonesia is the world's largest archipelago, comprising over 17,000 islands.":
      "Indonesia es el mayor archipiélago del mundo, con más de 17\u00a0000 islas.",
    // JP Japan
    "White with a red disc (Hinomaru) in the exact centre. Bangladesh is green with its red disc set slightly left of centre.":
      "Blanca con un disco rojo (Hinomaru) justo en el centro. La de Bangladés es verde, con el disco rojo un poco a la izquierda del centro.",
    "Japan's Kongō Gumi, a temple builder founded in 578 AD, is often called the world's oldest company.":
      "La japonesa Kongō Gumi, constructora de templos fundada en el año 578, suele considerarse la empresa más antigua del mundo.",
    // KZ Kazakhstan
    "Light blue with a yellow sun and soaring eagle in the centre, and a decorative yellow ornament running down the hoist.":
      "Celeste con un sol y un águila en vuelo amarillos en el centro, y un ornamento vertical amarillo junto al asta.",
    "Kazakhstan is the world's largest landlocked country and the ninth-largest country overall.":
      "Kazajistán es el país sin salida al mar más grande del mundo y el noveno más extenso en total.",
    // KG Kyrgyzstan
    "Red with a yellow sun containing a stylised yurt top-opening design.":
      "Roja con un sol amarillo que contiene el dibujo estilizado de la abertura del techo de una yurta.",
    "Kyrgyzstan is home to one of the world's largest walnut forests.":
      "En Kirguistán hay uno de los mayores bosques de nogales del mundo.",
    // LA Laos
    "Horizontal red-blue-red with a white circle in the blue centre stripe.":
      "Franjas horizontales roja, azul y roja, con un círculo blanco en la franja azul central.",
    "Laos is the most heavily bombed country per person in history: the US dropped over 2 million tons of bombs on it from 1964 to 1973.":
      "Laos es el país más bombardeado por habitante de la historia: Estados Unidos lanzó sobre él más de 2 millones de toneladas de bombas entre 1964 y 1973.",
    // MY Malaysia
    "Fourteen alternating red-white stripes with a blue canton containing a crescent and 14-pointed star.":
      "Catorce franjas que alternan rojo y blanco, con un cantón azul que lleva una media luna y una estrella de 14 puntas.",
    "The 14 stripes and 14-pointed star on Malaysia's flag stand for its 13 states and the federal territories.":
      "Las 14 franjas y la estrella de 14 puntas de la bandera de Malasia representan sus 13 estados y los territorios federales.",
    // MV Maldives
    "Red border, green centre rectangle, white crescent.":
      "Borde rojo, rectángulo verde en el centro y media luna blanca.",
    "The Maldives is the world's lowest-lying country, about 1.5 metres above sea level on average, and one of the most at risk from rising seas.":
      "Maldivas es el país más bajo del mundo, con una altitud media de alrededor de metro y medio, y uno de los más amenazados por la subida del nivel del mar.",
    // MN Mongolia
    "Vertical red-blue-red with a golden Soyombo symbol on the left red stripe.":
      "Franjas verticales roja, azul y roja, con el símbolo soyombo dorado en la franja roja izquierda.",
    "Mongolia has the lowest population density of any country in the world.":
      "Mongolia es el país con menor densidad de población del mundo.",
    // MM Myanmar
    "Horizontal yellow-green-red with a large white five-pointed star in the centre.":
      "Franjas horizontales amarilla, verde y roja, con una gran estrella blanca de cinco puntas en el centro.",
    "Myanmar produces more than 70% of the world's high-quality jadeite jade.":
      "Myanmar produce más del 70\u00a0% del jade jadeíta de alta calidad del mundo.",
    // NP Nepal
    "The world's only non-rectangular national flag — two stacked red triangles with blue borders.":
      "La única bandera nacional del mundo que no es rectangular: dos triángulos rojos, uno sobre otro, con borde azul.",
    "Nepal is home to eight of the world's ten tallest mountains, including Mount Everest.":
      "En Nepal están ocho de las diez montañas más altas del mundo, entre ellas el Everest.",
    // KP North Korea
    "Horizontal blue-red-blue with white borders, and a white circle with a red star on the red stripe.":
      "Franjas horizontales azul, roja y azul con bordes blancos, y un círculo blanco con una estrella roja en la franja roja.",
    "North Korea and South Korea are still technically at war — only an armistice, not a peace treaty, was signed in 1953.":
      "Corea del Norte y Corea del Sur siguen técnicamente en guerra: en 1953 solo se firmó un armisticio, no un tratado de paz.",
    // PK Pakistan
    "Dark green with a white vertical stripe at the hoist and a white crescent and star.":
      "Verde oscuro con una franja vertical blanca junto al asta y una media luna y una estrella blancas.",
    "Pakistan is home to five of the world's fourteen 8,000-metre peaks.":
      "En Pakistán están cinco de los catorce ochomiles del mundo.",
    // PH Philippines
    "Horizontal blue-over-red with a white equilateral triangle at the hoist containing a sun and three stars.":
      "Azul arriba y rojo abajo, con un triángulo equilátero blanco junto al asta que lleva un sol y tres estrellas.",
    "The Philippine flag is flown upside down, with red on top, to show that the country is at war.":
      "La bandera de Filipinas se iza al revés, con el rojo arriba, para indicar que el país está en guerra.",
    // SG Singapore
    "Horizontal red-over-white with a white crescent and five white stars on the red half.":
      "Rojo arriba y blanco abajo, con una media luna blanca y cinco estrellas blancas en la mitad roja.",
    "The five stars on Singapore's flag stand for democracy, peace, progress, justice and equality.":
      "Las cinco estrellas de la bandera de Singapur representan la democracia, la paz, el progreso, la justicia y la igualdad.",
    // LK Sri Lanka
    "Dark red with a golden lion holding a sword, surrounded by four bo leaves; green and orange vertical stripes on the left.":
      "Rojo oscuro con un león dorado que sostiene una espada, rodeado de cuatro hojas de bo; a la izquierda, franjas verticales verde y naranja.",
    "In 1960 Sri Lanka elected the world's first female prime minister, Sirimavo Bandaranaike.":
      "En 1960, Sri Lanka eligió a Sirimavo Bandaranaike, la primera mujer del mundo en ser primera ministra.",
    // KR South Korea
    "White with a red-blue yin-yang (Taeguk) circle and four black trigrams in the corners.":
      "Blanca con un círculo yin-yang rojo y azul (taeguk) y cuatro trigramas negros en las esquinas.",
    "South Korea's flag, the Taegukgi, surrounds its red-and-blue yin-yang with four trigrams for heaven, earth, water and fire.":
      "La bandera de Corea del Sur, la Taegukgi, rodea su yin-yang rojo y azul con cuatro trigramas que representan el cielo, la tierra, el agua y el fuego.",
    // TW Taiwan
    "Red field with a blue canton bearing a white sun of twelve rays — the \"Blue Sky, White Sun\".":
      "Campo rojo con un cantón azul que lleva un sol blanco de doce rayos: el “Cielo azul, sol blanco”.",
    "Taiwan, officially the Republic of China, produces the majority of the world's most advanced semiconductors; Taipei 101 was the world's tallest building from 2004 to 2010.":
      "Taiwán, oficialmente la República de China, fabrica la mayoría de los semiconductores más avanzados del mundo; el Taipei 101 fue el edificio más alto del mundo de 2004 a 2010.",
    // TJ Tajikistan
    "Horizontal red-white-green with a gold crown and seven stars in the centre white stripe.":
      "Franjas horizontales roja, blanca y verde, con una corona dorada y siete estrellas en la franja blanca central.",
    "Mountains cover more than 90% of Tajikistan, and its Pamirs are known as the \"Roof of the World\".":
      "Las montañas cubren más del 90\u00a0% de Tayikistán, y su Pamir es conocido como el “techo del mundo”.",
    // TH Thailand
    "Horizontal red-white-blue-white-red — the blue centre stripe is twice the width of the others.":
      "Franjas horizontales roja, blanca, azul, blanca y roja: la azul central es el doble de ancha que las demás.",
    "Thailand is one of the world's biggest rice exporters and the only South-East Asian country never colonised by a European power.":
      "Tailandia es uno de los mayores exportadores de arroz del mundo y el único país del Sudeste Asiático que nunca fue colonizado por una potencia europea.",
    // TL Timor-Leste
    "Black triangle at hoist with a white star, red field, yellow triangle behind the black.":
      "Triángulo negro junto al asta con una estrella blanca, campo rojo y un triángulo amarillo detrás del negro.",
    "Timor-Leste is one of the world's newest countries, gaining independence in 2002.":
      "Timor Oriental es uno de los países más jóvenes del mundo: se independizó en 2002.",
    // TM Turkmenistan
    "Dark green with a vertical red stripe near the hoist bearing intricate carpet gul patterns.":
      "Verde oscuro con una franja vertical roja cerca del asta que lleva intrincados motivos de alfombra (guls).",
    "Turkmenistan has one of the world's largest natural gas reserves and a burning crater called \"The Door to Hell.\"":
      "Turkmenistán tiene una de las mayores reservas de gas natural del mundo y un cráter en llamas llamado “la Puerta del Infierno”.",
    // UZ Uzbekistan
    "Horizontal blue-white-green with thin red borders and a crescent with twelve stars on the blue stripe.":
      "Franjas horizontales azul, blanca y verde con finos bordes rojos, y una media luna con doce estrellas en la franja azul.",
    "Uzbekistan's Muruntau, in the Kyzylkum Desert, is one of the largest open-pit gold mines in the world.":
      "La mina de Muruntau, en el desierto de Kyzyl Kum (Uzbekistán), es una de las mayores minas de oro a cielo abierto del mundo.",
    // VN Vietnam
    "Solid red with ONE large five-pointed yellow star in the centre. China has FIVE stars in the upper left.":
      "Toda roja, con UNA gran estrella amarilla de cinco puntas en el centro. La de China tiene CINCO estrellas arriba a la izquierda.",
    "Vietnam is one of the world's largest exporters of coffee, second only to Brazil.":
      "Vietnam es uno de los mayores exportadores de café del mundo, solo por detrás de Brasil.",

    // ── Middle East ─────────────────────────────────────────────────
    // BH Bahrain
    "Red with a white band at the hoist ending in five white points. Qatar is similar but maroon, longer and with nine points.":
      "Roja con una franja blanca junto al asta que termina en cinco puntas blancas. La de Catar es parecida, pero granate, más alargada y con nueve puntas.",
    "Bahrain struck oil in 1932, the first discovery on the Arab side of the Persian Gulf.":
      "Baréin encontró petróleo en 1932: fue el primer hallazgo en la orilla árabe del golfo Pérsico.",
    // IR Iran
    "Horizontal green-white-red with the Allah emblem and \"Allahu Akbar\" inscribed on the borders.":
      "Franjas horizontales verde, blanca y roja, con el emblema de Alá y la inscripción “Allahu Akbar” en los bordes de las franjas.",
    "The words \"Allahu Akbar\" are written 22 times along the edges of Iran's flag, 11 times each on the green and red bands.":
      "Las palabras “Allahu Akbar” aparecen 22 veces en los bordes de la bandera de Irán: 11 en la franja verde y 11 en la roja.",
    // IQ Iraq
    "Horizontal red-white-black with the Takbir written in Arabic in the white stripe.":
      "Franjas horizontales roja, blanca y negra, con el takbir escrito en árabe en la franja blanca.",
    "Iraq (Mesopotamia) is called the cradle of civilisation: some of the earliest known writing, law codes and wheels come from there.":
      "Irak (Mesopotamia) es considerado la cuna de la civilización: de allí vienen algunas de las escrituras, los códigos de leyes y las ruedas más antiguos que se conocen.",
    // IL Israel
    "White with two horizontal blue stripes and a blue Star of David in the centre.":
      "Blanca con dos franjas horizontales azules y una estrella de David azul en el centro.",
    "The blue stripes on Israel's flag are modelled on the tallit, the Jewish prayer shawl.":
      "Las franjas azules de la bandera de Israel se inspiran en el talit, el manto de oración judío.",
    // JO Jordan
    "Horizontal black-white-green with a red triangle at the hoist containing a white seven-pointed star.":
      "Franjas horizontales negra, blanca y verde, con un triángulo rojo junto al asta que lleva una estrella blanca de siete puntas.",
    "Jordan is home to Petra, the ancient rose-red city carved into rock, one of the New Seven Wonders.":
      "En Jordania está Petra, la antigua ciudad de color rosado tallada en la roca, una de las nuevas siete maravillas del mundo.",
    // KW Kuwait
    "Horizontal green-white-red with a black trapezoid at the hoist.":
      "Franjas horizontales verde, blanca y roja, con un trapecio negro junto al asta.",
    "Kuwait adopted a constitution in 1962 and elected a parliament in 1963, the first Arab Gulf monarchy to do so.":
      "Kuwait adoptó una constitución en 1962 y eligió un parlamento en 1963: fue la primera monarquía árabe del Golfo en hacerlo.",
    // LB Lebanon
    "Horizontal red-white-red with a green cedar tree in the white centre.":
      "Franjas horizontales roja, blanca y roja, con un cedro verde en la franja blanca central.",
    "Lebanon's flag is one of the few national flags with a tree on it: the Lebanese cedar, which grows in the country's mountains.":
      "La bandera del Líbano es una de las pocas banderas nacionales con un árbol: el cedro del Líbano, que crece en las montañas del país.",
    // OM Oman
    "Horizontal white-red-green with a vertical red stripe at the hoist bearing the Omani coat of arms.":
      "Franjas horizontales blanca, roja y verde, con una franja vertical roja junto al asta que lleva el emblema nacional.",
    "Oman has been continuously ruled by the same family, the Al Said dynasty, since 1744.":
      "Omán está gobernado sin interrupción por la misma familia, la dinastía Al Said, desde 1744.",
    // PS Palestine
    "Horizontal black-white-green with a red triangle at the hoist — similar to Jordan but no star.":
      "Franjas horizontales negra, blanca y verde, con un triángulo rojo junto al asta: como la de Jordania, pero sin estrella.",
    "Palestine is recognised as a state by more than 150 of the 193 UN member states.":
      "Más de 150 de los 193 Estados miembros de la ONU reconocen a Palestina como Estado.",
    // QA Qatar
    "Maroon (not red) with a serrated white stripe on the left. Bahrain is red, not maroon.":
      "Granate, no rojo, con una franja blanca dentada a la izquierda. La de Baréin es roja, no granate.",
    "Qatar's flag is the only national flag more than twice as long as it is tall, at a ratio of 11:28.":
      "La bandera de Catar es la única bandera nacional que mide más del doble de largo que de alto, con una proporción de 11:28.",
    // SA Saudi Arabia
    "Dark green with white Arabic script (the Shahada) and a white sword below it.":
      "Verde oscuro con una inscripción blanca en árabe (la shahada) y una espada blanca debajo.",
    "Saudi Arabia is the world's largest country with no permanent river.":
      "Arabia Saudita es el país más grande del mundo sin ningún río permanente.",
    // SY Syria
    "Horizontal green-white-black with three red stars in the white stripe.":
      "Franjas horizontales verde, blanca y negra, con tres estrellas rojas en la franja blanca.",
    "Syria is home to Damascus, one of the oldest continuously inhabited cities in the world.":
      "En Siria está Damasco, una de las ciudades habitadas sin interrupción más antiguas del mundo.",
    // TR Turkey
    "Red with a white crescent and five-pointed star. Tunisia is similar but has a white disc behind the crescent.":
      "Roja con una media luna blanca y una estrella de cinco puntas. La de Túnez es parecida, pero tiene un disco blanco detrás de la media luna.",
    "Istanbul straddles the Bosphorus, with about two-thirds of its people in Europe and the rest in Asia.":
      "Estambul se extiende a ambos lados del Bósforo: cerca de dos tercios de sus habitantes viven en Europa y el resto en Asia.",
    // AE UAE
    "Horizontal green-white-black with a vertical red stripe at the hoist.":
      "Franjas horizontales verde, blanca y negra, con una franja vertical roja junto al asta.",
    "The UAE is home to the world's tallest building, the Burj Khalifa, at 828 metres.":
      "En los Emiratos Árabes Unidos está el edificio más alto del mundo, el Burj Khalifa, de 828 metros.",
    // YE Yemen
    "Simple horizontal red-white-black stripes, no symbol. Similar to Egypt and Iraq but with NO emblem.":
      "Sencillas franjas horizontales roja, blanca y negra, sin símbolos. Parecida a las de Egipto e Irak, pero SIN emblema.",
    "Yemen is home to the ancient city of Shibam, nicknamed the \"Manhattan of the Desert\" for its skyscraper mudbrick towers.":
      "En Yemen está la antigua ciudad de Shibam, apodada el “Manhattan del desierto” por sus torres de adobe con aspecto de rascacielos.",

    // ── Americas ────────────────────────────────────────────────────
    // AG Antigua and Barbuda
    "Red field with a large V of black, blue and white, and a golden sun rising from the black band.":
      "Campo rojo con una gran V negra, azul y blanca, y un sol dorado que sale de la franja negra.",
    "Antigua has 365 beaches — one for every day of the year, according to local legend.":
      "Según la leyenda local, Antigua tiene 365 playas: una para cada día del año.",
    // AR Argentina
    "Horizontal light blue-white-light blue with a yellow Sun of May in the centre.":
      "Franjas horizontales celeste, blanca y celeste, con un Sol de Mayo amarillo en el centro.",
    "Argentina has produced more Nobel Prize winners in the sciences than any other Latin American country.":
      "Argentina ha tenido más premios Nobel de ciencias que cualquier otro país de América Latina.",
    // BS Bahamas
    "Horizontal blue-gold-blue with a black equilateral triangle at the hoist.":
      "Franjas horizontales azul, dorada y azul, con un triángulo equilátero negro junto al asta.",
    "The Bahamas is made up of about 700 islands, and Columbus made his first landfall in the Americas there, in 1492.":
      "Las Bahamas están formadas por unas 700 islas, y fue allí donde Colón desembarcó por primera vez en América, en 1492.",
    // BB Barbados
    "Vertical blue-gold-blue with a broken black trident (Neptune's trident) in the centre.":
      "Franjas verticales azul, dorada y azul, con un tridente negro roto (el tridente de Neptuno) en el centro.",
    "Barbados's parliament, first held in 1639, is the third-oldest legislature in the Americas.":
      "El Parlamento de Barbados, que se reunió por primera vez en 1639, es el tercer órgano legislativo más antiguo de América.",
    // BZ Belize
    "Royal blue with red stripes top and bottom, and a white circle with the coat of arms in the centre.":
      "Azul real con franjas rojas arriba y abajo, y un círculo blanco con el escudo en el centro.",
    "Belize is home to the world's second-largest barrier reef, the Mesoamerican Barrier Reef.":
      "En Belice está la segunda barrera de coral más grande del mundo, el Arrecife Mesoamericano.",
    // BO Bolivia
    "Horizontal red-yellow-green with the Bolivian coat of arms in the centre.":
      "Franjas horizontales roja, amarilla y verde, con el escudo nacional en el centro.",
    "Bolivia has two capital cities: Sucre (constitutional) and La Paz (seat of government).":
      "Bolivia tiene dos capitales: Sucre (constitucional) y La Paz (sede del Gobierno).",
    // BR Brazil
    "Green field with a yellow diamond, blue globe with stars and the motto \"Ordem e Progresso.\"":
      "Campo verde con un rombo amarillo, un globo azul con estrellas y el lema “Ordem e Progresso”.",
    "Brazil is the only country in the Americas where Portuguese is the official language.":
      "Brasil es el único país de América cuyo idioma oficial es el portugués.",
    // CA Canada
    "Vertical red-white-red with a red maple leaf in the white centre.":
      "Franjas verticales roja, blanca y roja, con una hoja de arce roja en el centro blanco.",
    "Canada has the world's longest coastline at over 202,000 km and 20% of the world's freshwater.":
      "Canadá tiene la costa más larga del mundo, con más de 202\u00a0000 km, y el 20\u00a0% del agua dulce del planeta.",
    // CL Chile
    "Horizontal white-over-red with a blue canton containing a white star in the upper left.":
      "Blanco arriba y rojo abajo, con un cantón azul arriba a la izquierda que lleva una estrella blanca.",
    "Chile stretches about 4,270 km from north to south but averages only 177 km wide.":
      "Chile se extiende unos 4270 km de norte a sur, pero su anchura media es de solo 177 km.",
    // CO Colombia
    "Horizontal yellow-blue-red stripes, yellow being the widest.":
      "Franjas horizontales amarilla, azul y roja; la amarilla es la más ancha.",
    "Colombia is the world's largest producer of emeralds and the second-largest exporter of flowers, after the Netherlands.":
      "Colombia es el mayor productor de esmeraldas del mundo y el segundo exportador de flores, después de los Países Bajos.",
    // CR Costa Rica
    "Horizontal blue-white-red-white-blue with a red centre band twice as wide as the others (the state flag adds a coat of arms).":
      "Franjas horizontales azul, blanca, roja, blanca y azul; la roja central es el doble de ancha que las demás (la bandera del Estado agrega un escudo).",
    "Costa Rica has no army — it abolished its military in 1948 and is one of the most biodiverse countries on Earth.":
      "Costa Rica no tiene ejército (lo abolió en 1948) y es uno de los países con mayor biodiversidad de la Tierra.",
    // CU Cuba
    "Five horizontal stripes (blue-white alternating) with a red equilateral triangle and white star at the hoist.":
      "Cinco franjas horizontales (azules y blancas alternadas) con un triángulo equilátero rojo y una estrella blanca junto al asta.",
    "Cuba has one of the highest literacy rates in the world at over 99%.":
      "Cuba tiene una de las tasas de alfabetización más altas del mundo: más del 99\u00a0%.",
    // DM Dominica
    "Green with a cross of yellow-black-white and a purple Sisserou parrot in the centre.":
      "Verde con una cruz de franjas amarilla, negra y blanca, y un loro sisserou morado en el centro.",
    "Dominica's flag is one of very few with purple, on its Sisserou parrot; Nicaragua and El Salvador have a touch of it in their coats of arms.":
      "La bandera de Dominica es una de las poquísimas con morado, en su loro sisserou; las de Nicaragua y El Salvador tienen un toque de ese color en sus escudos.",
    // DO Dominican Republic
    "Quartered blue-red with a white cross and coat of arms in the centre.":
      "Cuartelada en azul y rojo, con una cruz blanca y un escudo en el centro.",
    "The Dominican Republic's flag is the only national flag with a Bible on it, open at the Gospel of John in the coat of arms.":
      "La bandera de la República Dominicana es la única bandera nacional con una Biblia: aparece en el escudo, abierta por el Evangelio de Juan.",
    // EC Ecuador
    "Horizontal yellow-blue-red with a double-width yellow stripe, like Colombia, but with a coat of arms (a condor above Mount Chimborazo) in the centre.":
      "Franjas horizontales amarilla, azul y roja, con la amarilla el doble de ancha, como la de Colombia, pero con un escudo en el centro (un cóndor sobre el Chimborazo).",
    "Ecuador is named after the Equator, which runs through the northern outskirts of its capital, Quito.":
      "Ecuador debe su nombre a la línea del ecuador, que pasa por las afueras del norte de su capital, Quito.",
    // SV El Salvador
    "Horizontal blue-white-blue with the coat of arms in the white centre stripe.":
      "Franjas horizontales azul, blanca y azul, con el escudo en la franja blanca central.",
    "El Salvador is the smallest country in Central America and the most densely populated.":
      "El Salvador es el país más pequeño de Centroamérica y el más densamente poblado.",
    // GD Grenada
    "Red border with yellow stars, green-yellow-green triangles inside, and a red disc with a yellow star plus a nutmeg.":
      "Borde rojo con estrellas amarillas, triángulos verdes y amarillos en el interior, un disco rojo con una estrella amarilla y una nuez moscada.",
    "Grenada is known as the \"Island of Spice\", and a nutmeg, its best-known crop, appears on its flag.":
      "Granada es conocida como la “isla de las especias”, y en su bandera aparece una nuez moscada, su cultivo más famoso.",
    // GT Guatemala
    "Vertical light blue-white-light blue with the Guatemalan coat of arms in the white centre.":
      "Franjas verticales celeste, blanca y celeste, con el escudo nacional en el centro blanco.",
    "Guatemala is home to Tikal, one of the largest Mayan cities and a UNESCO World Heritage Site.":
      "En Guatemala está Tikal, una de las mayores ciudades mayas, declarada Patrimonio de la Humanidad por la Unesco.",
    // GY Guyana
    "Green with a white-edged golden arrowhead, and a black-edged red triangle at the hoist (the Golden Arrowhead).":
      "Verde con una punta de flecha dorada bordeada de blanco y un triángulo rojo bordeado de negro junto al asta (la “punta de flecha dorada”).",
    "Guyana is the only English-speaking country in South America.":
      "Guyana es el único país de habla inglesa de Sudamérica.",
    // HT Haiti
    "Horizontal blue-over-red with the Haitian coat of arms on a white square in the centre.":
      "Azul arriba y rojo abajo, con el escudo nacional sobre un cuadrado blanco en el centro.",
    "Haiti was the first Black republic in history, achieving independence from France in 1804.":
      "Haití fue la primera república negra de la historia: se independizó de Francia en 1804.",
    // HN Honduras
    "Horizontal blue-white-blue with five blue stars in the white stripe.":
      "Franjas horizontales azul, blanca y azul, con cinco estrellas azules en la franja blanca.",
    "Honduras is home to Copán, one of the most important Maya archaeological sites in the world.":
      "En Honduras está Copán, uno de los yacimientos arqueológicos mayas más importantes del mundo.",
    // JM Jamaica
    "Diagonal gold cross (saltire) dividing green upper/lower triangles from black left/right triangles.":
      "Un aspa dorada separa los triángulos verdes de arriba y abajo de los triángulos negros de la izquierda y la derecha.",
    "Jamaica is the birthplace of reggae, and its black, green and gold flag is the only national flag with no red, white or blue.":
      "Jamaica es la cuna del reggae, y su bandera negra, verde y dorada es la única bandera nacional sin rojo, blanco ni azul.",
    // MX Mexico
    "Vertical green-white-red with a detailed eagle-on-cactus coat of arms in the white band.":
      "Franjas verticales verde, blanca y roja, con un detallado escudo de un águila sobre un nopal en la franja blanca.",
    "Mexico City sits on a drained lake bed, and parts of it are sinking by more than 20 cm a year.":
      "La Ciudad de México está asentada sobre el lecho de un lago desecado, y algunas zonas se hunden más de 20 cm al año.",
    // NI Nicaragua
    "Horizontal blue-white-blue with the Nicaraguan coat of arms containing a rainbow and triangle.":
      "Franjas horizontales azul, blanca y azul, con el escudo nacional, que contiene un arcoíris y un triángulo.",
    "Lake Nicaragua, the largest lake in Central America, holds Ometepe, an island made of two volcanoes, one of them still active.":
      "En el lago de Nicaragua, el mayor de Centroamérica, está Ometepe, una isla formada por dos volcanes, uno de ellos todavía activo.",
    // PA Panama
    "Quartered white-red (top) and blue-white (bottom) with a blue star and red star in the white quarters.":
      "Cuartelada: blanco y rojo arriba, azul y blanco abajo, con una estrella azul y otra roja en los cuarteles blancos.",
    "The Panama Canal, opened in 1914, lets ships cross between the Atlantic and Pacific without sailing around South America.":
      "El canal de Panamá, inaugurado en 1914, permite a los barcos pasar del Atlántico al Pacífico sin rodear Sudamérica.",
    // PY Paraguay
    "Horizontal red-white-blue — the only national flag with different emblems on each side.":
      "Franjas horizontales roja, blanca y azul: la única bandera nacional con un emblema distinto en cada cara.",
    "Paraguay is one of the few countries where most people speak an indigenous language: Guaraní, official alongside Spanish.":
      "Paraguay es uno de los pocos países donde la mayoría de la gente habla una lengua indígena: el guaraní, oficial junto con el español.",
    // PE Peru
    "Vertical red-white-red, no emblem on the plain national flag (coat of arms only on state flag).":
      "Franjas verticales roja, blanca y roja; la bandera nacional sencilla no lleva emblema (el escudo solo aparece en la bandera del Estado).",
    "Peru is home to Machu Picchu and the Amazon River (measured by volume, the world's largest).":
      "En Perú están Machu Picchu y el río Amazonas (el mayor del mundo por caudal).",
    // KN Saint Kitts and Nevis
    "Diagonal green-black-red with two white stars on the black stripe.":
      "Dividida en diagonal en verde, negro y rojo, con dos estrellas blancas en la banda negra.",
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere.":
      "San Cristóbal y Nieves es el Estado soberano más pequeño del hemisferio occidental.",
    // LC Saint Lucia
    "Cerulean blue with a white-edged black triangle and a smaller gold triangle in front of it.":
      "Azul cerúleo con un triángulo negro bordeado de blanco y, delante, un triángulo dorado más pequeño.",
    "The triangles on Saint Lucia's flag represent the Pitons, the island's famous twin volcanic peaks.":
      "Los triángulos de la bandera de Santa Lucía representan los Pitons, los famosos picos volcánicos gemelos de la isla.",
    // VC Saint Vincent and the Grenadines
    "Vertical blue-yellow-green with three green diamonds arranged in a V shape on the yellow stripe.":
      "Franjas verticales azul, amarilla y verde, con tres rombos verdes en forma de V en la franja amarilla.",
    "The three green diamonds on Saint Vincent's flag form a V for Vincent, giving the flag its nickname, \"the Gems\".":
      "Los tres rombos verdes de la bandera de San Vicente forman una V, la de Vincent (Vicente). En inglés, los rombos se llaman “diamonds”, de ahí el apodo de la bandera: “the Gems”, “las gemas”.",
    // SR Suriname
    "Horizontal green-white-red-white-green with a yellow star in the red stripe.":
      "Franjas horizontales verde, blanca, roja, blanca y verde, con una estrella amarilla en la franja roja.",
    "Suriname is the smallest independent country in South America.":
      "Surinam es el país independiente más pequeño de Sudamérica.",
    // TT Trinidad and Tobago
    "Red field with a black diagonal stripe bordered in white from upper left to lower right.":
      "Campo rojo con una banda diagonal negra bordeada de blanco, de arriba a la izquierda hacia abajo a la derecha.",
    "Trinidad is the birthplace of the steelpan, developed from oil drums in the 1930s and 1940s and now the national instrument.":
      "Trinidad es la cuna del steelpan, el tambor metálico creado con bidones de petróleo en las décadas de 1930 y 1940, que hoy es el instrumento nacional.",
    // US United States
    "Thirteen red-white stripes with a blue canton bearing 50 white stars.":
      "Trece franjas rojas y blancas, con un cantón azul que lleva 50 estrellas blancas.",
    "Today's 50-star US flag, flown since 1960, is the 27th official version of the design.":
      "La actual bandera de Estados Unidos, con 50 estrellas y en uso desde 1960, es la versión oficial número 27 del diseño.",
    // UY Uruguay
    "Horizontal white and light blue stripes with a golden Sun of May in the white canton.":
      "Franjas horizontales blancas y celestes, con un Sol de Mayo dorado en el cantón blanco.",
    "Uruguay was the first country to give a free laptop to every child in its state primary schools, through Plan Ceibal.":
      "Uruguay fue el primer país en dar una computadora portátil gratuita a cada niño de sus escuelas primarias públicas, con el Plan Ceibal.",
    // VE Venezuela
    "Horizontal yellow-blue-red with eight white stars in an arc on the blue stripe (the state flag adds a coat of arms on the left).":
      "Franjas horizontales amarilla, azul y roja, con ocho estrellas blancas en arco en la franja azul (la bandera del Estado agrega un escudo a la izquierda).",
    "Venezuela has the world's largest proven oil reserves and Angel Falls, the world's highest uninterrupted waterfall.":
      "Venezuela tiene las mayores reservas probadas de petróleo del mundo y el Salto Ángel, la cascada de caída ininterrumpida más alta del mundo.",

    // ── Oceania ─────────────────────────────────────────────────────
    // AU Australia
    "Union Jack + large 7-pointed Commonwealth Star + 5-star Southern Cross. New Zealand has only 4 stars.":
      "Union Jack + gran Estrella de la Mancomunidad de 7 puntas + Cruz del Sur de 5 estrellas. La de Nueva Zelanda solo tiene 4 estrellas.",
    "Australia is the only country that covers a whole continental mainland, and it has more than twice as many sheep as people.":
      "Australia es el único país que ocupa toda una masa continental, y tiene más del doble de ovejas que de personas.",
    // FJ Fiji
    "Light blue with the Union Jack in the canton and the Fijian shield on the right.":
      "Celeste con la Union Jack en el cantón y el escudo nacional a la derecha.",
    "Fiji is an archipelago of over 330 islands, of which about 110 are permanently inhabited.":
      "Fiyi es un archipiélago de más de 330 islas, de las que unas 110 están habitadas de forma permanente.",
    // KI Kiribati
    "Red upper half with a yellow frigate bird over a rising sun; blue lower half with three wavy white stripes.":
      "Mitad superior roja con un ave fragata amarilla sobre un sol naciente; mitad inferior azul con tres franjas onduladas blancas.",
    "Kiribati is the only country in the world to lie in all four hemispheres simultaneously.":
      "Kiribati es el único país del mundo que está a la vez en los cuatro hemisferios.",
    // MH Marshall Islands
    "Blue with diagonal orange-white stripes from lower left to upper right and a white sun in the upper left.":
      "Azul con franjas diagonales naranja y blanca, de abajo a la izquierda hacia arriba a la derecha, y un sol blanco arriba a la izquierda.",
    "The Marshall Islands was the site of 67 US nuclear tests between 1946 and 1958.":
      "Estados Unidos realizó 67 pruebas nucleares en las Islas Marshall entre 1946 y 1958.",
    // FM Micronesia
    "Light blue with four white stars in a diamond pattern in the centre.":
      "Celeste con cuatro estrellas blancas en forma de rombo en el centro.",
    "Micronesia is made up of over 600 islands spread across the western Pacific Ocean.":
      "Micronesia está formada por más de 600 islas repartidas por el oeste del océano Pacífico.",
    // NR Nauru
    "Blue with a yellow horizontal stripe and a white 12-pointed star below it on the left.":
      "Azul con una franja horizontal amarilla y, debajo a la izquierda, una estrella blanca de 12 puntas.",
    "Nauru is the world's smallest island nation and the world's smallest republic.":
      "Nauru es el Estado insular más pequeño y la república más pequeña del mundo.",
    // NZ New Zealand
    "Union Jack + 4 red Southern Cross stars. Australia has 5 stars and a Commonwealth Star.":
      "Union Jack + 4 estrellas rojas de la Cruz del Sur. La de Australia tiene 5 estrellas y una Estrella de la Mancomunidad.",
    "New Zealand was the first country to grant women the right to vote, in 1893.":
      "Nueva Zelanda fue el primer país en conceder el voto a las mujeres, en 1893.",
    // PW Palau
    "Light blue with a yellow circle offset slightly to the left of centre.":
      "Celeste con un círculo amarillo un poco a la izquierda del centro.",
    "Palau's Jellyfish Lake is filled with millions of golden jellyfish, whose sting is too mild for swimmers to notice.":
      "El lago de las Medusas, en Palaos, está lleno de millones de medusas doradas, cuya picadura es tan leve que los bañistas ni la notan.",
    // PG Papua New Guinea
    "Diagonal red-over-black with a yellow bird of paradise on the red and a white Southern Cross on the black.":
      "Dividida en diagonal, roja arriba y negra abajo, con un ave del paraíso amarilla sobre el rojo y la Cruz del Sur blanca sobre el negro.",
    "Papua New Guinea has the most languages of any country — over 800 distinct languages.":
      "Papúa Nueva Guinea es el país con más idiomas del mundo: más de 800 lenguas distintas.",
    // WS Samoa
    "Red with a blue rectangle in the upper left containing five white stars of the Southern Cross.":
      "Roja con un rectángulo azul arriba a la izquierda que lleva cinco estrellas blancas de la Cruz del Sur.",
    "In 2011 Samoa moved to the west of the International Date Line, skipping 30 December entirely, so it is now one of the first countries to see each new day.":
      "En 2011, Samoa pasó al oeste de la línea internacional de cambio de fecha y se saltó por completo el 30 de diciembre, así que hoy es uno de los primeros países en ver cada nuevo día.",
    // SB Solomon Islands
    "Diagonal blue-green split with a yellow stripe and five white stars on the blue section.":
      "Dividida en diagonal en azul y verde por una banda amarilla, con cinco estrellas blancas en la parte azul.",
    "The Solomon Islands was the site of some of the fiercest naval battles of World War II.":
      "En las Islas Salomón se libraron algunas de las batallas navales más feroces de la Segunda Guerra Mundial.",
    // TO Tonga
    "Red with a white canton containing a red Greek cross.":
      "Roja con un cantón blanco que lleva una cruz griega roja.",
    "Tonga is the only Pacific Island nation that was never fully colonised by a European power.":
      "Tonga es el único país insular del Pacífico que nunca fue colonizado del todo por una potencia europea.",
    // TV Tuvalu
    "Light blue with the Union Jack in the canton and nine yellow stars, one for each of its nine islands.":
      "Celeste con la Union Jack en el cantón y nueve estrellas amarillas que representan sus nueve islas.",
    "Tuvalu is the world's fourth-smallest country and one of the most threatened by rising sea levels.":
      "Tuvalu es el cuarto país más pequeño del mundo y uno de los más amenazados por la subida del nivel del mar.",
    // VU Vanuatu
    "Horizontal red-over-green split by a black triangle at the hoist with a yellow boar's tusk emblem.":
      "Rojo arriba y verde abajo, separados por un triángulo negro junto al asta con un colmillo de jabalí amarillo como emblema.",
    "The curled boar's tusk on Vanuatu's flag is a symbol of prosperity, and the two namele leaves inside it stand for peace.":
      "El colmillo de jabalí curvado de la bandera de Vanuatu simboliza la prosperidad, y las dos hojas de namele que hay dentro representan la paz.",
  },
}

export default part
