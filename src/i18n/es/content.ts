// Spanish for data text shown in play: the Codex's country overviews (also on
// the World Cup cards), the World Cup's three teams without a Codex entry,
// Flag News and Atlas's hints and clues. Wired where shown with t(…) (CodexCountry,
// WorldCupScreen, FlagNewsCard, FlagNewsScreen, AtlasScreen).
// Keyed by the exact English, like every other part: if the English changes,
// the game shows the new English until the Spanish is updated, never a stale fact.
// Left as published, on purpose: Flag News sources' names (our words in them are
// translated), and each Atlas map's catalogue
// record (title, maker, publisher, credit). Merged in ../es-data.ts, the chunk
// loaded right after the first render. Exactly the keys of ../de/content.ts, in
// the same order (scripts/i18n.test.mjs checks). Rules and names: ../README.md
// and ../glossary-es.md.
//
// Numbers written into the text: below 10 000 with no separator ("3400 años"),
// from 10 000 with a non-breaking space as the RAE groups them ("385 000"),
// decimals with a comma ("4,6 metros", "1:1,65"); a non-breaking space before %.
// Year ranges with a hyphen (RAE): "2022-2026", or "entre 1997 y 2003" in a sentence.
import type { PackPart } from "../types"

const part: PackPart = {
  messages: {
    // ── Codex: country overviews (data/codex.ts CODEX_SUMMARIES), by region ──
    // AL
    "Albania is a small Balkan nation on the Adriatic and Ionian coasts of southeastern Europe, bordered by Montenegro, Kosovo, North Macedonia, and Greece. Once one of the most isolated countries in the world under communist rule until 1991, it has since opened significantly to the wider world. The country is known for its ancient Illyrian heritage, its distinctive double-headed eagle national symbol, and its well-preserved Ottoman-era cities such as UNESCO-listed Gjirokastër.":
      "Albania es un pequeño país balcánico en las costas de los mares Adriático y Jónico, en el sureste de Europa, que limita con Montenegro, Kosovo, Macedonia del Norte y Grecia. Bajo el régimen comunista fue uno de los países más aislados del mundo hasta 1991; desde entonces se ha abierto mucho al resto del mundo. Es conocido por su antiguo legado ilirio, por el águila bicéfala que es su símbolo nacional y por ciudades de la época otomana muy bien conservadas, como Gjirokastër, Patrimonio de la Humanidad de la UNESCO.",
    // AD
    "Andorra is a tiny microstate nestled in the Pyrenean mountains between France and Spain, one of Europe's smallest countries. It has been jointly governed as a co-principality by the French head of state and the Bishop of Urgell since 1278, an arrangement unique in the modern world. Despite its small size, Andorra is a popular destination known for duty-free shopping, skiing, and spectacular mountain scenery.":
      "Andorra es un diminuto microestado enclavado en los Pirineos, entre Francia y España, y uno de los países más pequeños de Europa. Desde 1278 lo gobiernan juntos, como copríncipes, el jefe de Estado de Francia y el obispo de Urgel, un sistema que no existe en ningún otro lugar del mundo actual. Pese a su pequeño tamaño, Andorra es un destino muy popular, conocido por sus compras libres de impuestos, el esquí y sus espectaculares paisajes de montaña.",
    // AT
    "Austria is a landlocked country in Central Europe known for its alpine scenery, imperial architecture, and extraordinary musical heritage. For centuries it was the center of the Habsburg Empire, one of Europe's most powerful dynasties, which shaped the culture of the entire continent. Vienna, the capital, was home to Mozart, Beethoven, Schubert, Brahms, and Mahler, and remains one of the world's preeminent cultural cities.":
      "Austria es un país sin salida al mar de Europa central, conocido por sus paisajes alpinos, su arquitectura imperial y su extraordinario legado musical. Durante siglos fue el centro del Imperio de los Habsburgo, una de las dinastías más poderosas de Europa, que marcó la cultura de todo el continente. En Viena, la capital, vivieron Mozart, Beethoven, Schubert, Brahms y Mahler, y sigue siendo una de las grandes capitales culturales del mundo.",
    // BY
    "Belarus is a landlocked country in Eastern Europe bordered by Russia, Ukraine, Poland, Lithuania, and Latvia, maintaining close political and economic ties with Russia. Minsk, the capital, was almost entirely destroyed during World War II and was meticulously rebuilt in an imposing Soviet architectural style with wide boulevards and grand public squares. The country has a rich tradition of folk art, weaving, and woodcraft.":
      "Bielorrusia es un país sin salida al mar de Europa del Este que limita con Rusia, Ucrania, Polonia, Lituania y Letonia, y mantiene estrechos lazos políticos y económicos con Rusia. Minsk, la capital, quedó casi totalmente destruida en la Segunda Guerra Mundial y se reconstruyó con esmero en un imponente estilo arquitectónico soviético, con amplios bulevares y grandes plazas. El país tiene una rica tradición de arte popular, tejidos y artesanía en madera.",
    // BE
    "Belgium is a small but densely populated country in Western Europe that serves as the de facto capital of the European Union, hosting the EU's major institutions in Brussels. The country is divided into three linguistic communities — Dutch-speaking Flanders, French-speaking Wallonia, and a small German-speaking area — giving it a complex federal structure. Belgium is celebrated globally for its chocolate, beer, waffles, and its rich tradition of comic art.":
      "Bélgica es un país pequeño pero densamente poblado de Europa occidental y la capital de hecho de la Unión Europea, ya que Bruselas acoge sus principales instituciones. El país se divide en tres comunidades lingüísticas (Flandes, de habla neerlandesa; Valonia, de habla francesa, y una pequeña zona de habla alemana), lo que le da una compleja estructura federal. Bélgica es famosa en todo el mundo por su chocolate, su cerveza, sus gofres y su gran tradición de cómic.",
    // BA
    "Bosnia and Herzegovina is a country in the western Balkans with a complex administrative structure established by the 1995 Dayton Agreement following the Bosnian War. The country is home to a mix of Bosniak, Serb, and Croat communities sharing a mountainous, almost landlocked landscape threaded with rivers. Sarajevo, the capital, famously hosted the 1984 Winter Olympics and is known for its blend of Ottoman, Austro-Hungarian, and socialist architectural heritage.":
      "Bosnia y Herzegovina es un país de los Balcanes occidentales con una compleja estructura administrativa, creada en 1995 por los Acuerdos de Dayton tras la guerra de Bosnia. En él conviven bosníacos, serbios y croatas en un paisaje montañoso, surcado de ríos y casi sin salida al mar. Sarajevo, la capital, fue sede de los Juegos Olímpicos de Invierno de 1984 y es conocida por su mezcla de arquitectura otomana, austrohúngara y socialista.",
    // BG
    "Bulgaria is a country in southeastern Europe on the Black Sea coast with one of the longest recorded national histories in Europe, having been founded as a state in 681 AD. The Cyrillic alphabet, now used by hundreds of millions of people, was developed in the First Bulgarian Empire in the 9th century by disciples of Saints Cyril and Methodius. Bulgaria is known for its rose oil production, ancient Thracian treasures, Black Sea resorts, and UNESCO-listed Rila Monastery.":
      "Bulgaria es un país del sureste de Europa a orillas del mar Negro, con una de las historias nacionales documentadas más largas de Europa: se fundó como Estado en el año 681. El alfabeto cirílico, que hoy usan cientos de millones de personas, nació en el siglo IX en el Primer Imperio búlgaro, creado por discípulos de los santos Cirilo y Metodio. Bulgaria es conocida por su aceite de rosa, los antiguos tesoros tracios, sus playas del mar Negro y el monasterio de Rila, Patrimonio de la Humanidad de la UNESCO.",
    // HR
    "Croatia stretches along the eastern Adriatic Sea and is known for its dramatic coastline, more than a thousand islands, and well-preserved medieval cities. Dubrovnik, encircled by massive limestone walls, is one of Europe's most iconic historic cities and has been a UNESCO World Heritage Site since 1979. Croatia joined the European Union in 2013 and is famous worldwide for the crystalline waterfalls of Plitvice Lakes National Park.":
      "Croacia se extiende a lo largo de la costa oriental del Adriático y es conocida por su espectacular litoral, sus más de mil islas y sus ciudades medievales muy bien conservadas. Dubrovnik, rodeada de enormes murallas de piedra caliza, es una de las ciudades históricas más emblemáticas de Europa y es Patrimonio de la Humanidad de la UNESCO desde 1979. Croacia entró en la Unión Europea en 2013 y es famosa en todo el mundo por las cascadas cristalinas del Parque Nacional de los Lagos de Plitvice.",
    // CY
    "Cyprus is an island nation in the Eastern Mediterranean — the third-largest island in the sea — known as the mythological birthplace of the goddess Aphrodite. The island has been divided since 1974, with the northern portion under Turkish administration and the internationally recognized Republic of Cyprus governing the south. It is famous for its warm climate, ancient ruins, Venetian walls, and the unique copper-colored map depicted on its national flag.":
      "Chipre es un país insular del Mediterráneo oriental (la tercera isla más grande de ese mar) y, según la mitología, el lugar donde nació la diosa Afrodita. La isla está dividida desde 1974: el norte está bajo administración turca y el sur lo gobierna la República de Chipre, reconocida internacionalmente. Es famosa por su clima cálido, sus ruinas antiguas, sus murallas venecianas y el singular mapa de color cobre que aparece en su bandera nacional.",
    // CZ
    "The Czech Republic, also called Czechia, is a landlocked Central European country celebrated for its medieval architecture, rich brewing tradition, and wealth of historic towns. Prague, the capital, served as an imperial seat of the Holy Roman Empire and remains one of the best-preserved Gothic and Baroque cities in Europe. Czechoslovakia peacefully dissolved into the Czech Republic and Slovakia in 1993, an event known as the Velvet Divorce.":
      "La República Checa, también llamada Chequia, es un país sin salida al mar de Europa central, famoso por su arquitectura medieval, su gran tradición cervecera y sus muchas ciudades históricas. Praga, la capital, fue sede imperial del Sacro Imperio Romano Germánico y sigue siendo una de las ciudades góticas y barrocas mejor conservadas de Europa. En 1993, Checoslovaquia se dividió pacíficamente en la República Checa y Eslovaquia, un hecho conocido como el “divorcio de terciopelo”.",
    // DK
    "Denmark is a Nordic nation comprising the Jutland Peninsula and numerous islands, consistently ranking among the world's happiest and most prosperous countries. The Danish flag, the Dannebrog, is the oldest national flag still in use by an independent nation, dating to at least 1370. Denmark is a constitutional monarchy with a long maritime trading tradition, and its territories include Greenland, the world's largest island.":
      "Dinamarca es un país nórdico formado por la península de Jutlandia y numerosas islas, y figura con regularidad entre los países más felices y prósperos del mundo. Su bandera, el Dannebrog, es la bandera nacional más antigua que sigue usando un país independiente: existe al menos desde 1370. Dinamarca es una monarquía constitucional con una larga tradición de comercio marítimo, y entre sus territorios está Groenlandia, la isla más grande del mundo.",
    // EE
    "Estonia is one of the three Baltic states on the eastern shore of the Baltic Sea, having re-declared independence from the Soviet Union in 1991 as one of its first republics to do so. It rapidly transformed into one of the world's most digitally advanced societies, pioneering e-government, digital voting, and the concept of e-residency. Tallinn, the capital, has one of the best-preserved medieval old towns in all of Northern Europe.":
      "Estonia es uno de los tres países bálticos, en la orilla oriental del mar Báltico, y en 1991 volvió a declarar su independencia de la Unión Soviética, una de las primeras repúblicas en hacerlo. Rápidamente se convirtió en una de las sociedades más digitalizadas del mundo, pionera en gobierno electrónico, voto por internet y la idea de la residencia electrónica. Tallin, la capital, tiene uno de los cascos antiguos medievales mejor conservados de todo el norte de Europa.",
    // FI
    "Finland is a Nordic country bordering Sweden, Norway, and Russia, known for its vast forests, tens of thousands of lakes, and the spectacular aurora borealis. It was part of Sweden for more than five centuries before becoming a Russian Grand Duchy in 1809 and declaring independence in 1917. Finland consistently ranks at the very top of global happiness, education, and quality-of-life indices.":
      "Finlandia es un país nórdico que limita con Suecia, Noruega y Rusia, conocido por sus inmensos bosques, sus decenas de miles de lagos y la espectacular aurora boreal. Formó parte de Suecia durante más de cinco siglos, pasó a ser un gran ducado ruso en 1809 y declaró su independencia en 1917. Finlandia suele estar en lo más alto de las clasificaciones mundiales de felicidad, educación y calidad de vida.",
    // FR
    "France is one of the world's most visited countries, attracting around 100 million foreign tourists annually, and a founding member of the European Union and a permanent member of the UN Security Council. It has been a major cultural, philosophical, and political force in Western civilization for centuries. Paris, the capital, is globally associated with art, fashion, gastronomy, the Eiffel Tower, and some of the world's greatest museums.":
      "Francia es uno de los países más visitados del mundo, con unos 100 millones de turistas extranjeros al año, miembro fundador de la Unión Europea y miembro permanente del Consejo de Seguridad de la ONU. Desde hace siglos es una gran fuerza cultural, filosófica y política de la civilización occidental. París, la capital, se asocia en todo el mundo con el arte, la moda, la gastronomía, la Torre Eiffel y algunos de los mejores museos del mundo.",
    // DE
    "Germany is the most populous country in the European Union and the largest economy in Europe, known worldwide for its engineering, automotive industry, and precision manufacturing. Reunified in 1990 after four decades of division, Germany became a leading force in European politics and global trade. Berlin, the capital, is one of Europe's most culturally vibrant cities with a history that spans Prussian grandeur, division, and remarkable reunification.":
      "Alemania es el país más poblado de la Unión Europea y la mayor economía de Europa, conocida en todo el mundo por su ingeniería, su industria automotriz y su fabricación de precisión. Reunificada en 1990 tras cuatro décadas de división, Alemania se convirtió en una fuerza clave de la política europea y del comercio mundial. Berlín, la capital, es una de las ciudades con más vida cultural de Europa, con una historia que va del esplendor prusiano a la división y a una reunificación extraordinaria.",
    // GR
    "Greece is widely regarded as the cradle of Western civilization, birthplace of democracy, Western philosophy, the Olympic Games, and significant foundations of modern literature and science. The country consists of a mountainous mainland peninsula and about 6,000 islands and islets, of which about 230 are inhabited. Athens, one of the world's oldest cities, has a recorded history of more than 3,400 years and is home to the ancient Acropolis.":
      "Grecia es considerada la cuna de la civilización occidental: allí nacieron la democracia, la filosofía occidental, los Juegos Olímpicos y buena parte de las bases de la literatura y la ciencia modernas. El país está formado por una península continental montañosa y unas 6000 islas e islotes, de los que unos 230 están habitados. Atenas, una de las ciudades más antiguas del mundo, tiene más de 3400 años de historia documentada y alberga la antigua Acrópolis.",
    // HU
    "Hungary is a landlocked Central European country with a language unrelated to its Slavic and Germanic neighbors, belonging to the Finno-Ugric language family. Budapest, formed by the union of Buda and Pest in 1873, is often called the 'Paris of the East' for its grand boulevards, thermal baths, and ornate parliament building on the Danube. Hungary was a major power within the Austro-Hungarian Empire and joined the European Union in 2004.":
      "Hungría es un país sin salida al mar de Europa central cuya lengua no tiene parentesco con las de sus vecinos eslavos y germánicos: pertenece a la familia finoúgria. Budapest, nacida en 1873 de la unión de Buda y Pest, recibe a menudo el nombre de “París del Este” por sus grandes bulevares, sus baños termales y su ornamentado Parlamento a orillas del Danubio. Hungría fue una gran potencia dentro del Imperio austrohúngaro y entró en la Unión Europea en 2004.",
    // IS
    "Iceland is a Nordic island nation in the North Atlantic, the most sparsely populated country in Europe and one of the most geologically active places on Earth, home to active volcanoes, geysers, hot springs, and vast lava fields. Despite its position near the Arctic Circle, the Gulf Stream keeps its coastal areas relatively mild. Iceland's parliament, the Althing, founded in 930 AD, is often called the world's oldest parliament.":
      "Islandia es un país insular nórdico del Atlántico Norte, el menos densamente poblado de Europa y uno de los lugares con más actividad geológica de la Tierra, con volcanes activos, géiseres, aguas termales y enormes campos de lava. Aunque está cerca del círculo polar ártico, la corriente del Golfo mantiene sus costas relativamente templadas. Su parlamento, el Althing, fundado en el año 930, suele considerarse el parlamento más antiguo del mundo.",
    // IE
    "Ireland is an island nation in northwestern Europe known for its lush green landscapes, rich literary heritage from writers like Oscar Wilde and James Joyce, and vibrant Celtic culture. The island is divided between the Republic of Ireland and Northern Ireland, which is part of the United Kingdom. Ireland joined the European Economic Community in 1973 and has since become one of Europe's most prosperous economies, home to the European headquarters of many global technology companies.":
      "Irlanda es un país insular del noroeste de Europa, conocido por sus verdes paisajes, su rico legado literario, con escritores como Oscar Wilde y James Joyce, y su vibrante cultura celta. La isla está dividida entre la República de Irlanda e Irlanda del Norte, que forma parte del Reino Unido. Irlanda entró en la Comunidad Económica Europea en 1973 y desde entonces se ha convertido en una de las economías más prósperas de Europa, sede europea de muchas grandes empresas tecnológicas.",
    // IT
    "Italy is a southern European country occupying the boot-shaped peninsula that reaches into the Mediterranean, together with the islands of Sicily and Sardinia. The heart of the ancient Roman Empire and the birthplace of the Renaissance, Italy has shaped Western art, architecture, music, and cuisine more than almost any other nation. It holds more UNESCO World Heritage Sites than any country on Earth, and Rome, the capital, completely surrounds the independent Vatican City. Italy unified into a single kingdom only in 1861.":
      "Italia es un país del sur de Europa que ocupa la península con forma de bota que se adentra en el Mediterráneo, además de las islas de Sicilia y Cerdeña. Corazón del antiguo Imperio romano y cuna del Renacimiento, Italia ha marcado el arte, la arquitectura, la música y la cocina de Occidente como casi ningún otro país. Tiene más sitios Patrimonio de la Humanidad de la UNESCO que cualquier otro país de la Tierra, y Roma, la capital, rodea por completo a la Ciudad del Vaticano, un Estado independiente. Italia no se unificó en un solo reino hasta 1861.",
    // XK
    "Kosovo is one of the world's newest countries, having declared independence from Serbia in 2008 following a period of international administration after the 1998-99 conflict. It is recognized by over 100 UN member states and is a predominantly Albanian-populated territory with significant Serbian Orthodox cultural heritage, including medieval monasteries that are UNESCO World Heritage Sites. Pristina is its rapidly developing capital and largest city.":
      "Kosovo es uno de los países más jóvenes del mundo: declaró su independencia de Serbia en 2008, tras un periodo de administración internacional posterior al conflicto de 1998-1999. Lo reconocen más de 100 Estados miembros de la ONU; su población es mayoritariamente albanesa, pero tiene un importante patrimonio cultural ortodoxo serbio, con monasterios medievales que son Patrimonio de la Humanidad de la UNESCO. Pristina es su capital, en pleno crecimiento, y su ciudad más grande.",
    // LV
    "Latvia is one of the three Baltic states, situated between Estonia and Lithuania on the eastern shore of the Baltic Sea. It regained independence from the Soviet Union in 1991 and joined both NATO and the European Union in 2004. Riga, the capital, is the largest city in the Baltic states and is renowned for its outstanding collection of Art Nouveau architecture — the highest concentration of such buildings in the world.":
      "Letonia es uno de los tres países bálticos, situado entre Estonia y Lituania, en la orilla oriental del mar Báltico. Recuperó su independencia de la Unión Soviética en 1991 y entró en la OTAN y en la Unión Europea en 2004. Riga, la capital, es la ciudad más grande de los países bálticos y es famosa por su extraordinario conjunto de edificios art nouveau, la mayor concentración de este estilo en el mundo.",
    // LI
    "Liechtenstein is a tiny doubly landlocked microstate in Central Europe nestled between Switzerland and Austria, and is one of only two countries in the world entirely surrounded by landlocked countries. Despite covering just 160 square kilometers, it has one of the world's highest per-capita incomes and is a significant international financial center. Liechtenstein is a constitutional monarchy ruled by the Prince of Liechtenstein and has no airport.":
      "Liechtenstein es un diminuto microestado de Europa central, enclavado entre Suiza y Austria, y uno de los dos únicos países del mundo doblemente sin salida al mar, es decir, rodeados solo por países que tampoco tienen costa. Aunque mide apenas 160 kilómetros cuadrados, tiene una de las rentas per cápita más altas del mundo y es un importante centro financiero internacional. Liechtenstein es una monarquía constitucional gobernada por el príncipe de Liechtenstein y no tiene aeropuerto.",
    // LT
    "Lithuania is the southernmost and largest of the three Baltic states and was historically the center of the Grand Duchy of Lithuania, one of the largest states in medieval Europe. It was the first Soviet republic to declare independence in 1990 and joined both NATO and the EU in 2004. Vilnius, the capital, is known for its remarkably well-preserved Baroque old town, a UNESCO World Heritage Site.":
      "Lituania es el más meridional y el más grande de los tres países bálticos, y fue el centro histórico del Gran Ducado de Lituania, uno de los Estados más grandes de la Europa medieval. En 1990 fue la primera república soviética en declarar su independencia, y en 2004 entró en la OTAN y en la UE. Vilna, la capital, es conocida por su casco antiguo barroco, notablemente bien conservado y Patrimonio de la Humanidad de la UNESCO.",
    // LU
    "Luxembourg is a small landlocked grand duchy in Western Europe, bordered by Belgium, France, and Germany, and is one of the wealthiest countries in the world per capita. It hosts key European Union institutions and is a major center for European banking and finance. Despite its tiny size, Luxembourg has three official languages — Luxembourgish, French, and German — reflecting its position at the crossroads of European cultures.":
      "Luxemburgo es un pequeño gran ducado sin salida al mar de Europa occidental, que limita con Bélgica, Francia y Alemania, y uno de los países más ricos del mundo por habitante. Acoge instituciones clave de la Unión Europea y es un gran centro bancario y financiero de Europa. Pese a su pequeño tamaño, Luxemburgo tiene tres lenguas oficiales (luxemburgués, francés y alemán), reflejo de su posición en el cruce de las culturas europeas.",
    // MT
    "Malta is a small Mediterranean archipelago south of Sicily and one of the world's smallest and most densely populated countries. Its strategic location has made it a crossroads of civilizations for millennia, ruled by the Phoenicians, Romans, Arabs, Normans, Knights of St John, French, and British. The island has an extraordinary concentration of prehistoric temples, Baroque architecture, and ancient fortifications, and joined the EU in 2004.":
      "Malta es un pequeño archipiélago del Mediterráneo al sur de Sicilia y uno de los países más pequeños y densamente poblados del mundo. Su posición estratégica la ha convertido durante milenios en una encrucijada de civilizaciones, gobernada por fenicios, romanos, árabes, normandos, los caballeros de la Orden de San Juan, franceses y británicos. La isla reúne una cantidad extraordinaria de templos prehistóricos, arquitectura barroca y antiguas fortificaciones, y entró en la UE en 2004.",
    // MD
    "Moldova is a small landlocked country in Eastern Europe bordered by Romania and Ukraine, one of Europe's least visited yet historically fascinating nations. Gaining independence from the Soviet Union in 1991, it navigates the challenge of the breakaway region of Transnistria, which has functioned as a de facto separate state since 1990. Moldova has a long winemaking tradition stretching back thousands of years and is known for producing excellent wines.":
      "Moldavia es un pequeño país sin salida al mar de Europa del Este, entre Rumanía y Ucrania, uno de los menos visitados de Europa pero con una historia fascinante. Independiente de la Unión Soviética desde 1991, afronta el reto de la región separatista de Transnistria, que funciona de hecho como un Estado aparte desde 1990. Moldavia tiene una tradición vinícola de miles de años y es conocida por producir vinos excelentes.",
    // MC
    "Monaco is a tiny city-state on the French Riviera, the world's second-smallest country by area after Vatican City, and the most densely populated sovereign state in the world. Synonymous with luxury, it is home to the famous Monte Carlo Casino, the Formula One Monaco Grand Prix, and a high concentration of the world's wealthiest individuals. The Grimaldi family has ruled Monaco since 1297, making it one of the world's oldest ruling dynasties.":
      "Mónaco es una diminuta ciudad-Estado de la Riviera francesa, el segundo país más pequeño del mundo por superficie, después de la Ciudad del Vaticano, y el Estado soberano más densamente poblado del planeta. Sinónimo de lujo, allí están el famoso Casino de Montecarlo y el Gran Premio de Mónaco de Fórmula 1, y vive una gran concentración de las personas más ricas del mundo. La familia Grimaldi gobierna Mónaco desde 1297, lo que la convierte en una de las dinastías reinantes más antiguas del mundo.",
    // ME
    "Montenegro is a small Balkan nation on the Adriatic Sea that declared independence from the State Union of Serbia and Montenegro in 2006. Its name means 'Black Mountain' in Venetian, after the dark forests of Mount Lovćen. The country is known for its dramatic mountain landscape, medieval walled towns, and the stunning Bay of Kotor, sometimes described as Europe's southernmost fjord.":
      "Montenegro es un pequeño país balcánico a orillas del Adriático que en 2006 declaró su independencia de la Unión Estatal de Serbia y Montenegro. Su nombre significa “montaña negra” en veneciano, por los oscuros bosques del monte Lovćen. Es conocido por sus espectaculares paisajes de montaña, sus ciudades medievales amuralladas y la impresionante bahía de Kotor, que a veces se describe como el fiordo más meridional de Europa.",
    // NL
    "The Netherlands is a densely populated country in Western Europe famous for its flat landscape, extensive canal systems, windmills, tulip fields, and masters of Dutch Golden Age painting such as Rembrandt and Vermeer. A historically significant maritime and trading nation, the Netherlands built a major colonial empire during its 17th-century Golden Age. Amsterdam is the constitutional capital while The Hague is the seat of government and home to the International Court of Justice.":
      "Los Países Bajos son un país densamente poblado de Europa occidental, famoso por su paisaje llano, sus extensas redes de canales, sus molinos de viento, sus campos de tulipanes y los maestros de la pintura del Siglo de Oro neerlandés, como Rembrandt y Vermeer. Históricamente una gran potencia marítima y comercial, los Países Bajos levantaron un importante imperio colonial durante su Siglo de Oro, en el siglo XVII. Ámsterdam es la capital según la Constitución, mientras que La Haya es la sede del Gobierno y de la Corte Internacional de Justicia.",
    // MK
    "North Macedonia is a small landlocked country in the southern Balkans that was part of Yugoslavia until 1991. A prolonged dispute with Greece over the use of the name 'Macedonia' was resolved in 2019 when it officially became the Republic of North Macedonia. Skopje, the capital, was largely destroyed by a devastating earthquake in 1963 and was rebuilt over subsequent decades, and is home to one of the largest and oldest bazaars in the Balkans.":
      "Macedonia del Norte es un pequeño país sin salida al mar del sur de los Balcanes que formó parte de Yugoslavia hasta 1991. Una larga disputa con Grecia por el uso del nombre “Macedonia” se resolvió en 2019, cuando pasó a llamarse oficialmente República de Macedonia del Norte. Skopie, la capital, quedó en gran parte destruida por un devastador terremoto en 1963 y se reconstruyó en las décadas siguientes; alberga uno de los bazares más grandes y antiguos de los Balcanes.",
    // NO
    "Norway is a Nordic country occupying the western part of the Scandinavian Peninsula, famous for its dramatic fjords, the aurora borealis, the midnight sun, and a remarkably high standard of living. The country manages one of the world's largest sovereign wealth funds, generated from its offshore oil and gas revenues. Norway has a strong tradition of international peacekeeping and humanitarian aid and consistently ranks among the best countries in the world for human development.":
      "Noruega es un país nórdico que ocupa la parte occidental de la península escandinava, famoso por sus espectaculares fiordos, la aurora boreal, el sol de medianoche y un nivel de vida notablemente alto. El país gestiona uno de los mayores fondos soberanos del mundo, nutrido con los ingresos del petróleo y el gas de su mar. Noruega tiene una larga tradición en misiones internacionales de paz y ayuda humanitaria, y figura con regularidad entre los mejores países del mundo en desarrollo humano.",
    // PL
    "Poland is one of the largest countries in Central Europe, with a turbulent history shaped by centuries of partition and occupation by neighboring empires. Warsaw, the capital, was almost entirely destroyed during World War II and was painstakingly rebuilt by its citizens, with the historic center now a UNESCO World Heritage Site. Poland joined NATO in 1999 and the European Union in 2004 and has become one of Europe's fastest-growing economies.":
      "Polonia es uno de los países más grandes de Europa central, con una historia turbulenta marcada por siglos de repartos y ocupaciones a manos de los imperios vecinos. Varsovia, la capital, quedó casi totalmente destruida en la Segunda Guerra Mundial y sus habitantes la reconstruyeron con esmero; su centro histórico es hoy Patrimonio de la Humanidad de la UNESCO. Polonia entró en la OTAN en 1999 y en la Unión Europea en 2004, y se ha convertido en una de las economías de más rápido crecimiento de Europa.",
    // PT
    "Portugal occupies the southwestern tip of continental Europe and was once the center of one of history's most far-reaching maritime empires. Portuguese navigators in the 15th and 16th centuries opened sea routes to Africa, Asia, and the Americas, fundamentally reshaping global trade. Today Portugal is known for its fado music, azulejo tilework, pastel de nata custard tarts, port wine, and is one of the oldest nation-states in Europe.":
      "Portugal ocupa el extremo suroeste de la Europa continental y fue el centro de uno de los imperios marítimos de mayor alcance de la historia. En los siglos XV y XVI, los navegantes portugueses abrieron rutas marítimas hacia África, Asia y América, y cambiaron de raíz el comercio mundial. Hoy Portugal es conocido por el fado, los azulejos, los pasteles de nata y el vino de Oporto, y es uno de los Estados nación más antiguos de Europa.",
    // RO
    "Romania is a country at the intersection of Central, Eastern, and Southeastern Europe, home to the legendary Transylvania region, the Carpathian Mountains, and the biodiverse Danube Delta. The country emerged dramatically from communist rule in December 1989, when Nicolae Ceaușescu's government was overthrown in the only violent revolution of the Eastern Bloc's 1989 wave. Romania joined the EU in 2007 and is known for its medieval citadels, painted monasteries of Bucovina, and unique folk traditions.":
      "Rumanía es un país situado en el cruce entre Europa central, del Este y del Sureste, donde se encuentran la legendaria región de Transilvania, los montes Cárpatos y el delta del Danubio, rico en biodiversidad. El país salió de forma dramática del régimen comunista en diciembre de 1989, cuando cayó el gobierno de Nicolae Ceaușescu en la única revolución violenta de la ola de 1989 en el bloque del Este. Rumanía entró en la UE en 2007 y es conocida por sus ciudadelas medievales, los monasterios pintados de Bucovina y sus singulares tradiciones populares.",
    // RU
    "Russia is the world's largest country by land area, spanning eleven time zones and stretching from Eastern Europe across northern Asia to the Pacific Ocean. Moscow, the capital, is one of Europe's largest cities and a major global political, economic, and cultural center. Russia has an extraordinarily rich literary and artistic heritage, with writers like Tolstoy and Dostoevsky, composers like Tchaikovsky and Stravinsky, and a deep tradition of classical ballet.":
      "Rusia es el país más grande del mundo por superficie: abarca once husos horarios y se extiende desde Europa del Este, a través del norte de Asia, hasta el océano Pacífico. Moscú, la capital, es una de las ciudades más grandes de Europa y un gran centro político, económico y cultural del mundo. Rusia tiene un legado literario y artístico extraordinariamente rico, con escritores como Tolstói y Dostoyevski, compositores como Chaikovski y Stravinski, y una gran tradición de ballet clásico.",
    // SM
    "San Marino is a landlocked microstate entirely surrounded by Italy, and according to tradition was founded in 301 AD, making it the world's oldest republic still in existence. Its territory consists of the slopes of Mount Titano, topped by three medieval fortified towers that have overlooked the surrounding Italian plain for centuries. Despite being completely surrounded by Italian territory, San Marino maintains its own government, passport, and distinct national identity.":
      "San Marino es un microestado sin salida al mar rodeado por completo por Italia y, según la tradición, se fundó en el año 301, lo que lo convierte en la república más antigua del mundo que sigue existiendo. Su territorio ocupa las laderas del monte Titano, coronado por tres torres medievales fortificadas que dominan desde hace siglos la llanura italiana que lo rodea. Aunque está rodeado por completo de territorio italiano, San Marino tiene su propio gobierno, su propio pasaporte y una identidad nacional propia.",
    // RS
    "Serbia is a landlocked Balkan country that was historically the dominant republic within the former Yugoslavia. Belgrade, the capital, sits at the confluence of the Sava and Danube rivers and has been an important regional hub for thousands of years — it has been destroyed and rebuilt more than 40 times in its history. Serbia is known for its vibrant music scene, including the Exit Festival, and a rich Eastern Orthodox Christian heritage with important medieval monasteries.":
      "Serbia es un país balcánico sin salida al mar que fue históricamente la república dominante de la antigua Yugoslavia. Belgrado, la capital, está en la confluencia de los ríos Sava y Danubio y ha sido un importante centro regional durante miles de años: a lo largo de su historia ha sido destruida y reconstruida más de 40 veces. Serbia es conocida por su animada escena musical, con el festival Exit, y por un rico patrimonio cristiano ortodoxo con importantes monasterios medievales.",
    // SK
    "Slovakia is a landlocked Central European country sharing borders with Austria, Czech Republic, Hungary, Poland, and Ukraine. It was joined with the Czech Republic in Czechoslovakia until the two nations amicably separated in 1993 in the Velvet Divorce. Bratislava, the capital, is the only national capital that borders two other countries, Austria and Hungary, and lies less than 60 kilometers from Vienna.":
      "Eslovaquia es un país sin salida al mar de Europa central que limita con Austria, la República Checa, Hungría, Polonia y Ucrania. Formó con la República Checa el Estado de Checoslovaquia hasta que ambas naciones se separaron de forma amistosa en 1993, en el llamado “divorcio de terciopelo”. Bratislava, la capital, es la única capital nacional que limita con otros dos países, Austria y Hungría, y está a menos de 60 kilómetros de Viena.",
    // SI
    "Slovenia is one of the smallest and most prosperous countries in Central Europe, known for its alpine terrain, pristine lakes, medieval old towns, and remarkable biodiversity packed into a small area. It was the first former Yugoslav republic to join the European Union in 2004. Lake Bled, with its island church and clifftop castle reflected in turquoise glacial waters, is one of Europe's most photographed and widely recognized landscapes.":
      "Eslovenia es uno de los países más pequeños y prósperos de Europa central, conocido por su terreno alpino, sus lagos cristalinos, sus cascos antiguos medievales y una notable biodiversidad concentrada en poco espacio. En 2004 fue la primera antigua república yugoslava en entrar en la Unión Europea. El lago de Bled, con su iglesia en una isla y su castillo sobre un acantilado reflejados en aguas glaciares de color turquesa, es uno de los paisajes más fotografiados y conocidos de Europa.",
    // ES
    "Spain is the second-largest country in the European Union by area, situated on the Iberian Peninsula with additional territory in the Canary Islands, Balearic Islands, and two cities on the North African coast. It has a rich cultural heritage blending Roman, Moorish, and Christian traditions, visible in its architecture, art, cuisine, and festivals. Spain has more UNESCO World Heritage Sites than almost any other country and is one of the world's most visited nations.":
      "España es el segundo país más grande de la Unión Europea por superficie; está en la península ibérica y tiene además territorio en las islas Canarias, las islas Baleares y dos ciudades en la costa del norte de África. Su rico patrimonio cultural combina tradiciones romanas, musulmanas y cristianas, visibles en su arquitectura, su arte, su cocina y sus fiestas. España tiene más sitios Patrimonio de la Humanidad de la UNESCO que casi cualquier otro país y es uno de los países más visitados del mundo.",
    // SE
    "Sweden is the largest country in Northern Europe and is known for its progressive social model, high standard of living, and a long tradition of neutrality, which it set aside to join NATO in 2024. It is home to the Nobel Prizes, awarded each year in Stockholm (the Peace Prize in Oslo), and has produced globally influential exports including IKEA, Spotify, Volvo, ABBA, and a remarkable tradition of children's literature. Sweden joined the European Union in 1995 and has one of the world's highest rates of gender equality.":
      "Suecia es el país más grande del norte de Europa y es conocida por su modelo social progresista, su alto nivel de vida y una larga tradición de neutralidad, que dejó a un lado para entrar en la OTAN en 2024. Allí se entregan cada año, en Estocolmo, los premios Nobel (el de la Paz, en Oslo), y de allí han salido exportaciones de influencia mundial como IKEA, Spotify, Volvo y ABBA, además de una notable tradición de literatura infantil. Suecia entró en la Unión Europea en 1995 y tiene uno de los niveles de igualdad de género más altos del mundo.",
    // CH
    "Switzerland is a landlocked country in Central Europe famous for its stunning alpine scenery, precision watchmaking, chocolate, cheese, and centuries of political neutrality. The Swiss Confederation, traditionally dated to 1291, is one of the world's oldest federations and has maintained armed neutrality in European conflicts since 1815. Switzerland is home to the International Red Cross (founded there in 1863), numerous United Nations agencies, and has four official national languages: German, French, Italian, and Romansh.":
      "Suiza es un país sin salida al mar de Europa central, famoso por sus impresionantes paisajes alpinos, sus relojes de precisión, su chocolate, su queso y siglos de neutralidad política. La Confederación Suiza, cuyo origen se fecha tradicionalmente en 1291, es una de las federaciones más antiguas del mundo y mantiene una neutralidad armada en los conflictos europeos desde 1815. En Suiza tienen su sede la Cruz Roja Internacional (fundada allí en 1863) y numerosos organismos de las Naciones Unidas, y el país tiene cuatro lenguas nacionales oficiales: alemán, francés, italiano y romanche.",
    // UA
    "Ukraine is the largest country situated entirely within Europe, a vast nation with a rich agricultural tradition — it was once called the 'breadbasket of Europe' — and significant mineral and industrial resources. Kyiv, one of Eastern Europe's oldest and most historic cities, was the capital of the medieval Kyivan Rus state, a major cultural and political center of early medieval Europe. Ukraine declared independence from the Soviet Union in 1991 and has resisted a full-scale Russian invasion since 2022.":
      "Ucrania es el país más grande situado por completo en Europa, una nación inmensa con una rica tradición agrícola (en su día la llamaron “el granero de Europa”) e importantes recursos minerales e industriales. Kiev, una de las ciudades más antiguas e históricas de Europa del Este, fue la capital de la Rus de Kiev, un Estado medieval que fue un gran centro cultural y político de la Europa de la Alta Edad Media. Ucrania declaró su independencia de la Unión Soviética en 1991 y desde 2022 resiste una invasión rusa a gran escala.",
    // GB
    "The United Kingdom consists of four constituent nations — England, Scotland, Wales, and Northern Ireland — and was historically the center of the world's largest empire, covering approximately a quarter of Earth's land surface at its peak. London, the capital, is one of the world's leading financial, cultural, and political cities, home to institutions from the British Museum to the Houses of Parliament. The UK is a founding member of NATO and a permanent member of the UN Security Council.":
      "El Reino Unido está formado por cuatro naciones constituyentes (Inglaterra, Escocia, Gales e Irlanda del Norte) e históricamente fue el centro del mayor imperio del mundo, que en su apogeo abarcaba cerca de una cuarta parte de la superficie terrestre del planeta. Londres, la capital, es una de las principales ciudades financieras, culturales y políticas del mundo, con instituciones que van del Museo Británico al Parlamento. El Reino Unido es miembro fundador de la OTAN y miembro permanente del Consejo de Seguridad de la ONU.",
    // VA
    "Vatican City is the world's smallest internationally recognized country, an independent city-state entirely within Rome covering just 44 hectares. It serves as the headquarters of the Roman Catholic Church and the residence of the Pope, giving this tiny territory immense religious significance for over 1.3 billion Catholics worldwide. Vatican City is home to St Peter's Basilica, the Sistine Chapel with Michelangelo's famous ceiling fresco, and some of the world's most important art and historical collections.":
      "La Ciudad del Vaticano es el país reconocido internacionalmente más pequeño del mundo, una ciudad-Estado independiente situada por completo dentro de Roma que ocupa apenas 44 hectáreas. Es la sede de la Iglesia católica y la residencia del papa, lo que da a este diminuto territorio una enorme importancia religiosa para más de 1300 millones de católicos en todo el mundo. En la Ciudad del Vaticano están la basílica de San Pedro, la Capilla Sixtina, con el famoso fresco de Miguel Ángel en el techo, y algunas de las colecciones de arte e historia más importantes del mundo.",
    // DZ
    "Algeria is the largest country in Africa and in the Arab world by area, located in North Africa with a Mediterranean coastline in the north and the Sahara Desert covering more than four-fifths of its territory. The country gained independence from France in 1962 after a long and costly eight-year independence war. Algeria has significant oil and natural gas reserves, and its capital Algiers — known as 'Alger la Blanche' (Algiers the White) — is one of North Africa's most striking cities.":
      "Argelia es el país más grande de África y del mundo árabe por superficie; está en el norte de África, con costa mediterránea al norte, y el desierto del Sahara cubre más de cuatro quintas partes de su territorio. El país se independizó de Francia en 1962, tras una larga y costosa guerra de independencia de ocho años. Argelia tiene grandes reservas de petróleo y gas natural, y su capital, Argel, conocida como “Argel la Blanca” (Alger la Blanche), es una de las ciudades más llamativas del norte de África.",
    // AO
    "Angola is a large country on the southwestern coast of Africa, rich in oil, diamonds, and other natural resources. It was under Portuguese rule for about four centuries before gaining independence in 1975, which was immediately followed by a devastating civil war that lasted until 2002. Luanda, the capital, grew rapidly into one of Africa's most expensive cities due to the oil boom, though the country's wealth remains very unevenly distributed.":
      "Angola es un gran país de la costa suroccidental de África, rico en petróleo, diamantes y otros recursos naturales. Estuvo bajo dominio portugués unos cuatro siglos hasta su independencia en 1975, a la que siguió de inmediato una devastadora guerra civil que duró hasta 2002. Luanda, la capital, creció con rapidez hasta convertirse en una de las ciudades más caras de África gracias al auge del petróleo, aunque la riqueza del país sigue muy mal repartida.",
    // BJ
    "Benin is a small West African nation historically home to the powerful Kingdom of Dahomey, known for its sophisticated military, its all-female royal regiment called the Agojie, and its significant role in the Atlantic slave trade. The country is considered the birthplace of Vodun (Voodoo) religion, which spread to Haiti and other parts of the Americas through the slave trade. Benin was renamed from the Republic of Dahomey in 1975.":
      "Benín es un pequeño país de África occidental donde estuvo el poderoso reino de Dahomey, conocido por su sofisticado ejército, su regimiento real formado solo por mujeres, las agojie, y su importante papel en la trata atlántica de esclavos. Se considera la cuna del vudú (vodún), una religión que llegó a Haití y a otras partes de América a través de la trata de esclavos. La República de Dahomey pasó a llamarse Benín en 1975.",
    // BW
    "Botswana is a landlocked country in Southern Africa that has undergone one of history's most remarkable development transformations, going from one of Africa's poorest nations at independence in 1966 to a middle-income country driven by diamond mining and stable governance. It is home to the Okavango Delta, one of the world's largest inland deltas, which floods seasonally to create an extraordinary wildlife-rich oasis in the Kalahari Desert. Botswana has maintained democratic governance since independence.":
      "Botsuana es un país sin salida al mar del sur de África que ha vivido una de las transformaciones más notables de la historia: pasó de ser uno de los países más pobres de África al independizarse en 1966 a ser un país de renta media, gracias a la minería de diamantes y a un gobierno estable. Allí está el delta del Okavango, uno de los mayores deltas interiores del mundo, que se inunda cada temporada y crea un extraordinario oasis lleno de fauna en pleno desierto del Kalahari. Botsuana ha mantenido un gobierno democrático desde su independencia.",
    // BF
    "Burkina Faso is a landlocked West African country with a rich tradition of art, music, and film despite being one of the world's least economically developed nations. It was formerly known as Upper Volta before being renamed in 1984 to mean 'Land of Incorruptible People' in two local languages. The country hosts FESPACO, one of Africa's most prestigious film and television festivals, held every two years in the capital Ouagadougou.":
      "Burkina Faso es un país sin salida al mar de África occidental con una rica tradición de arte, música y cine, aunque es uno de los países menos desarrollados económicamente del mundo. Antes se llamaba Alto Volta; en 1984 recibió su nombre actual, que significa “tierra de los hombres íntegros” en dos lenguas locales. El país acoge el FESPACO, uno de los festivales de cine y televisión más prestigiosos de África, que se celebra cada dos años en la capital, Uagadugú.",
    // BI
    "Burundi is one of Africa's smallest and most densely populated countries, a landlocked nation in the Great Rift Valley of Central Africa. It shares significant ethnic, linguistic, and cultural ties with Rwanda to the north. Despite having fertile agricultural land and a beautiful landscape of hills and lakes overlooking Lake Tanganyika, Burundi is consistently ranked among the world's least developed nations.":
      "Burundi es uno de los países más pequeños y densamente poblados de África, un país sin salida al mar en el Gran Valle del Rift, en el centro de África. Comparte importantes lazos étnicos, lingüísticos y culturales con Ruanda, al norte. Aunque tiene tierras de cultivo fértiles y un bello paisaje de colinas y lagos que se asoma al lago Tanganica, Burundi figura con regularidad entre los países menos desarrollados del mundo.",
    // CM
    "Cameroon is located at the junction of West and Central Africa and is often called 'Africa in miniature' for its extraordinary geographical and cultural diversity, encompassing Atlantic beaches, volcanic mountains, savanna grasslands, tropical rainforests, and the Saharan fringes. The country has over 250 ethnic groups and was formerly divided between British and French colonial administration. Yaoundé is the political capital while Douala is the main port city and economic hub.":
      "Camerún está en el punto de unión entre África occidental y central, y a menudo lo llaman “África en miniatura” por su extraordinaria diversidad geográfica y cultural: playas atlánticas, montañas volcánicas, sabanas, selvas tropicales y los márgenes del Sahara. El país tiene más de 250 grupos étnicos y estuvo repartido entre la administración colonial británica y la francesa. Yaundé es la capital política, mientras que Duala es el principal puerto y el centro económico.",
    // CV
    "Cape Verde is an archipelago of ten volcanic islands in the central Atlantic Ocean, located about 570 kilometers off the coast of West Africa. The islands had no indigenous population and were uninhabited until Portuguese colonization in the 15th century. Cape Verde is known internationally for its distinctive morna music, associated with the legendary singer Cesária Évora, and has developed a stable democratic government and relatively strong economy for a small island nation.":
      "Cabo Verde es un archipiélago de diez islas volcánicas en el Atlántico central, a unos 570 kilómetros de la costa de África occidental. Las islas no tenían población indígena y estuvieron deshabitadas hasta la colonización portuguesa en el siglo XV. Cabo Verde es conocido en todo el mundo por la morna, su música característica, asociada a la legendaria cantante Cesária Évora, y ha logrado un gobierno democrático estable y una economía relativamente sólida para un país insular tan pequeño.",
    // CF
    "The Central African Republic is a landlocked country in Central Africa, one of the world's least developed and most sparsely populated nations despite having significant timber, diamond, gold, and uranium resources. Bangui, the capital, sits on the Ubangi River which forms the border with the Democratic Republic of the Congo. The country has experienced persistent political instability and armed conflict since independence from France in 1960.":
      "La República Centroafricana es un país sin salida al mar del centro de África, uno de los menos desarrollados y menos densamente poblados del mundo, pese a sus importantes recursos de madera, diamantes, oro y uranio. Bangui, la capital, está a orillas del río Ubangui, que forma la frontera con la República Democrática del Congo. El país ha sufrido una inestabilidad política y conflictos armados constantes desde su independencia de Francia en 1960.",
    // TD
    "Chad is the fifth-largest country in Africa, a vast landlocked nation spanning from the Sahara Desert in the north — where the Tibesti Mountains contain dramatic desert landscapes — to tropical savannas and wetlands in the south. Lake Chad, which gives the country its name, was once one of Africa's largest lakes but has shrunk dramatically since the 1960s due to drought and agricultural water use. Chad is among the world's most remote and least developed countries.":
      "Chad es el quinto país más grande de África, un inmenso país sin salida al mar que se extiende desde el desierto del Sahara, al norte (donde los montes Tibesti forman espectaculares paisajes desérticos), hasta sabanas tropicales y humedales al sur. El lago Chad, que da nombre al país, fue uno de los lagos más grandes de África, pero se ha reducido drásticamente desde la década de 1960 por las sequías y el uso del agua para la agricultura. Chad es uno de los países más remotos y menos desarrollados del mundo.",
    // KM
    "Comoros is a small archipelago nation in the Indian Ocean between northern Madagascar and the coast of Mozambique, consisting of three main volcanic islands. It is one of the world's smallest and least developed nations and has experienced remarkable political instability since gaining independence from France in 1975. The Comoros islands are a major global producer of ylang-ylang, an essential oil widely used in the fragrance and cosmetics industry.":
      "Comoras es un pequeño país insular del océano Índico, entre el norte de Madagascar y la costa de Mozambique, formado por tres islas volcánicas principales. Es uno de los países más pequeños y menos desarrollados del mundo, y ha vivido una notable inestabilidad política desde que se independizó de Francia en 1975. Las islas Comoras son uno de los grandes productores mundiales de ylang-ylang, un aceite esencial muy usado en perfumería y cosmética.",
    // CG
    "The Republic of the Congo, sometimes called Congo-Brazzaville, is a Central African country along the Congo River, distinct from the much larger Democratic Republic of the Congo across the water. It gained independence from France in 1960 and has significant offshore oil reserves. Its capital Brazzaville sits directly across the Congo River from Kinshasa, making them the world's closest pair of capital cities apart from Rome and Vatican City, visible to each other across the water.":
      "La República del Congo, a veces llamada Congo-Brazzaville, es un país del centro de África a orillas del río Congo, distinto de la mucho más grande República Democrática del Congo, al otro lado del río. Se independizó de Francia en 1960 y tiene importantes reservas de petróleo en el mar. Su capital, Brazzaville, está justo enfrente de Kinsasa, al otro lado del río Congo: después de Roma y la Ciudad del Vaticano, son las dos capitales más cercanas del mundo, y se ven una a la otra a través del agua.",
    // CD
    "The Democratic Republic of the Congo is the second-largest country in Africa and home to the Congo Rainforest, the world's second-largest tropical rainforest, sometimes called the 'lungs of Africa.' The country has extraordinary mineral wealth, including the majority of the world's cobalt reserves along with significant coltan, diamonds, and gold, though this has been a persistent source of conflict. Kinshasa is one of the most populous cities in Africa.":
      "La República Democrática del Congo es el segundo país más grande de África y alberga la selva del Congo, la segunda selva tropical más grande del mundo, a veces llamada “el pulmón de África”. El país tiene una riqueza mineral extraordinaria, con la mayor parte de las reservas mundiales de cobalto, además de grandes cantidades de coltán, diamantes y oro, aunque esa riqueza ha sido una fuente constante de conflictos. Kinsasa es una de las ciudades más pobladas de África.",
    // CI
    "Côte d'Ivoire (Ivory Coast) is the world's largest producer of cocoa beans, supplying around 40 per cent of the global supply, and is a major economic hub in West Africa. It has two capitals: Yamoussoukro, the official political capital home to the enormous Basilica of Our Lady of Peace, and Abidjan, the economic and commercial center. The country has a diverse cultural heritage and significant mineral resources.":
      "Costa de Marfil (Côte d’Ivoire) es el mayor productor mundial de granos de cacao, con alrededor del 40\u00a0% de la producción mundial, y un gran centro económico de África occidental. Tiene dos capitales: Yamusukro, la capital política oficial, donde se alza la enorme basílica de Nuestra Señora de la Paz, y Abiyán, el centro económico y comercial. El país tiene un patrimonio cultural diverso e importantes recursos minerales.",
    // DJ
    "Djibouti is a tiny nation at the Horn of Africa where the Red Sea meets the Gulf of Aden, occupying one of the world's most strategically important maritime chokepoints. This location has made it home to multiple foreign military bases — American, French, Chinese, Japanese, and Italian — a unique concentration for such a small country. Despite limited natural resources, Djibouti generates significant revenue from port services and serves as the main trade gateway for landlocked Ethiopia.":
      "Yibuti es un diminuto país del Cuerno de África, donde el mar Rojo se une con el golfo de Adén, y ocupa uno de los pasos marítimos más estratégicos del mundo. Por esa ubicación acoge varias bases militares extranjeras (estadounidense, francesa, china, japonesa e italiana), una concentración única para un país tan pequeño. Aunque tiene pocos recursos naturales, Yibuti obtiene grandes ingresos de sus servicios portuarios y es la principal puerta comercial de Etiopía, que no tiene salida al mar.",
    // EG
    "Egypt is a transcontinental country spanning northeastern Africa and the Sinai Peninsula of Asia, home to one of the world's oldest and most influential civilizations, which flourished for over 3,000 years along the Nile River. The country is home to iconic ancient monuments including the Pyramids of Giza, whose Great Pyramid is the only surviving wonder of the ancient world, and the Sphinx. Egypt controls the Suez Canal, one of the world's most strategically vital shipping routes, connecting the Mediterranean and Red Seas.":
      "Egipto es un país transcontinental que abarca el noreste de África y la península del Sinaí, en Asia, y fue la cuna de una de las civilizaciones más antiguas e influyentes del mundo, que floreció durante más de 3000 años a orillas del río Nilo. En el país hay monumentos antiguos emblemáticos, como las pirámides de Guiza, entre ellas la Gran Pirámide, la única maravilla del mundo antiguo que sigue en pie, y la Esfinge. Egipto controla el canal de Suez, una de las rutas marítimas más estratégicas del mundo, que une el mar Mediterráneo con el mar Rojo.",
    // GQ
    "Equatorial Guinea is the only African country with Spanish as an official language, a legacy of its history as a Spanish territory. It consists of a mainland region called Río Muni and several islands including Bioko, home to Malabo, the capital until the government moved it to mainland Ciudad de la Paz in 2026. The discovery of significant offshore oil deposits in the 1990s dramatically increased national income, though wealth distribution remains highly unequal among the population.":
      "Guinea Ecuatorial es el único país africano con el español como lengua oficial, herencia de su historia como territorio español. Está formada por una región continental llamada Río Muni y varias islas, entre ellas Bioko, donde está Malabo, que fue la capital hasta que el gobierno la trasladó en 2026 a Ciudad de la Paz, en el continente. El descubrimiento de grandes yacimientos de petróleo en el mar en la década de 1990 disparó la renta nacional, aunque la riqueza sigue muy desigualmente repartida entre la población.",
    // ER
    "Eritrea is a small nation on the Horn of Africa with a long Red Sea coastline, bordering Sudan, Ethiopia, and Djibouti. It gained independence from Ethiopia in 1993 following a 30-year independence war. The country has nine officially recognized ethnic groups and maintains a mandatory national service program. Its port city of Massawa and capital Asmara feature distinctive Italian colonial architecture, and Asmara's modernist buildings are a UNESCO World Heritage Site.":
      "Eritrea es un pequeño país del Cuerno de África con una larga costa en el mar Rojo, que limita con Sudán, Etiopía y Yibuti. Se independizó de Etiopía en 1993, tras una guerra de independencia de 30 años. El país tiene nueve grupos étnicos reconocidos oficialmente y mantiene un servicio nacional obligatorio. La ciudad portuaria de Massaua y la capital, Asmara, tienen una característica arquitectura colonial italiana, y los edificios modernistas de Asmara son Patrimonio de la Humanidad de la UNESCO.",
    // SZ
    "Eswatini (formerly Swaziland, renamed in 2018) is a small landlocked kingdom in Southern Africa almost entirely surrounded by South Africa. It is one of the world's last remaining absolute monarchies, ruled by King Mswati III. The country is known for its colorful cultural traditions, including the annual Umhlanga (Reed Dance) ceremony and the Incwala first fruits festival.":
      "Esuatini (antes Suazilandia, rebautizada en 2018) es un pequeño reino sin salida al mar del sur de África, rodeado casi por completo por Sudáfrica. Es una de las últimas monarquías absolutas del mundo, gobernada por el rey Mswati III. El país es conocido por sus coloridas tradiciones, como la ceremonia anual del Umhlanga (la danza de las cañas) y el Incwala, la fiesta de las primicias.",
    // ET
    "Ethiopia is one of the world's oldest nations and kept its independence through the European scramble for Africa, defeating Italy at the Battle of Adwa in 1896, though Italy occupied it from 1936 to 1941. It is the second most populous country in Africa and the most populous landlocked country in the world. Ethiopia is widely considered the birthplace of coffee and is home to some of humanity's earliest known fossil remains, including the famous 'Lucy' skeleton discovered in 1974.":
      "Etiopía es uno de los países más antiguos del mundo y conservó su independencia durante el reparto europeo de África al derrotar a Italia en la batalla de Adua en 1896, aunque Italia la ocupó de 1936 a 1941. Es el segundo país más poblado de África y el país sin salida al mar más poblado del mundo. Etiopía se considera la cuna del café, y allí se han hallado algunos de los fósiles humanos más antiguos que se conocen, como el famoso esqueleto de “Lucy”, descubierto en 1974.",
    // GA
    "Gabon is a Central African country on the Atlantic coast known for its exceptional tropical rainforest, which covers more than 85% of its territory and is home to forest elephants, gorillas, chimpanzees, and the world's largest population of mandrills. The country has significant offshore oil reserves and manganese deposits, making it one of the more prosperous nations in sub-Saharan Africa. Gabon has committed to protecting large portions of its territory in national parks.":
      "Gabón es un país del centro de África en la costa atlántica, conocido por su excepcional selva tropical, que cubre más del 85\u00a0% de su territorio y es el hogar de elefantes de bosque, gorilas, chimpancés y la mayor población de mandriles del mundo. El país tiene importantes reservas de petróleo en el mar y yacimientos de manganeso, que lo convierten en uno de los países más prósperos del África subsahariana. Gabón se ha comprometido a proteger grandes partes de su territorio en parques nacionales.",
    // GM
    "Gambia is the smallest country on mainland Africa, a narrow strip of land less than 50 kilometers wide that follows the Gambia River inland for more than 300 kilometers, almost entirely surrounded by Senegal. The Gambia River region was a significant area for the Atlantic slave trade. Today the country is known for its abundant birdlife, attracting birdwatchers from across Europe, and the Kunta Kinteh Island, a UNESCO World Heritage Site connected to the history of slavery.":
      "Gambia es el país más pequeño del África continental: una estrecha franja de tierra de menos de 50 kilómetros de ancho que sigue el río Gambia tierra adentro a lo largo de más de 300 kilómetros, rodeada casi por completo por Senegal. La región del río Gambia tuvo un papel importante en la trata atlántica de esclavos. Hoy el país es conocido por la abundancia de sus aves, que atrae a observadores de aves de toda Europa, y por la isla Kunta Kinteh, Patrimonio de la Humanidad de la UNESCO ligado a la historia de la esclavitud.",
    // GH
    "Ghana was the first sub-Saharan African country to gain independence from colonial rule, achieving it in 1957 under Kwame Nkrumah, inspiring independence movements across the continent. Known during the colonial era as the Gold Coast, the country chose the name Ghana after the ancient Ghana Empire. Ghana has developed into one of West Africa's most stable democracies and is a significant producer of gold, cocoa, and increasingly, oil.":
      "Ghana fue el primer país del África subsahariana en independizarse del dominio colonial, en 1957, bajo el liderazgo de Kwame Nkrumah, lo que inspiró movimientos de independencia en todo el continente. En la época colonial se llamaba Costa de Oro, y el país eligió el nombre de Ghana en recuerdo del antiguo Imperio de Ghana. Ghana se ha convertido en una de las democracias más estables de África occidental y es un gran productor de oro, cacao y, cada vez más, petróleo.",
    // GN
    "Guinea is a West African nation on the Atlantic coast, sometimes called Guinea-Conakry to distinguish it from Guinea-Bissau and Equatorial Guinea. It is one of the world's largest producers of bauxite, the ore from which aluminum is refined, and has significant iron ore, gold, and diamond deposits. Despite this mineral wealth, Guinea is one of the world's least developed countries, with most of its population depending on agriculture.":
      "Guinea es un país de África occidental en la costa atlántica, a veces llamado Guinea-Conakri para distinguirlo de Guinea-Bisáu y de Guinea Ecuatorial. Es uno de los mayores productores mundiales de bauxita, el mineral del que se obtiene el aluminio, y tiene importantes yacimientos de hierro, oro y diamantes. Pese a esa riqueza mineral, Guinea es uno de los países menos desarrollados del mundo, y la mayor parte de su población vive de la agricultura.",
    // GW
    "Guinea-Bissau is a small West African nation bordering Senegal and Guinea and is one of the world's least developed countries. The country includes the Bijagós Archipelago, a UNESCO biosphere reserve of extraordinary ecological richness, home to saltwater hippopotamuses and rare marine turtles. Guinea-Bissau declared independence from Portugal in 1973, which Portugal recognized in 1974, and has experienced significant political instability since.":
      "Guinea-Bisáu es un pequeño país de África occidental que limita con Senegal y Guinea, y uno de los países menos desarrollados del mundo. Incluye el archipiélago de las Bijagós, una reserva de la biosfera de la UNESCO de extraordinaria riqueza ecológica, hogar de hipopótamos que viven en agua salada y de raras tortugas marinas. Guinea-Bisáu declaró su independencia de Portugal en 1973, que Portugal reconoció en 1974, y desde entonces ha vivido una gran inestabilidad política.",
    // KE
    "Kenya is a country in East Africa straddling the equator, renowned worldwide for the Maasai Mara ecosystem and the spectacular annual Great Migration of wildebeest and zebra. Nairobi, the capital, is one of East Africa's largest cities and a major hub for international organizations and multinational companies. Kenya has long dominated international long-distance running, producing world record-holders and Olympic champions across distances from the 800 meters to the marathon.":
      "Kenia es un país de África oriental atravesado por el ecuador, famoso en todo el mundo por el ecosistema del Masái Mara y la espectacular Gran Migración anual de ñus y cebras. Nairobi, la capital, es una de las ciudades más grandes de África oriental y un importante centro de organismos internacionales y empresas multinacionales. Kenia domina desde hace mucho tiempo las carreras de fondo internacionales, con plusmarquistas mundiales y campeones olímpicos en distancias que van de los 800 metros al maratón.",
    // LS
    "Lesotho is a completely landlocked country entirely surrounded by South Africa, one of only three countries in the world with this geography. Known as the 'Kingdom in the Sky,' it is the only country in the world whose entire territory lies above 1,000 meters in elevation, giving it cool temperatures and spectacular mountain scenery. The Basotho people are known for their distinctive woven blankets and conical grass hats called mokorotlo.":
      "Lesoto es un país sin salida al mar rodeado por completo por Sudáfrica, uno de los tres únicos países del mundo con esta geografía. Conocido como el “Reino en el Cielo”, es el único país del mundo cuyo territorio está entero a más de 1000 metros de altitud, lo que le da temperaturas frescas y espectaculares paisajes de montaña. El pueblo basoto es conocido por sus característicos mantos tejidos y sus sombreros cónicos de paja llamados mokorotlo.",
    // LR
    "Liberia is Africa's oldest republic, founded in 1847 by free Black Americans and formerly enslaved people who returned from the United States with the support of the American Colonization Society. This unusual history means Liberia's capital Monrovia is named after US President James Monroe, and the country's flag closely resembles the American flag. Liberia experienced devastating civil wars from 1989 to 2003 but has since made significant progress in rebuilding its institutions.":
      "Liberia es la república más antigua de África, fundada en 1847 por afroamericanos libres y antiguos esclavos que volvieron de Estados Unidos con el apoyo de la Sociedad Americana de Colonización. Por esa historia tan particular, la capital, Monrovia, lleva el nombre del presidente estadounidense James Monroe, y la bandera del país se parece mucho a la de Estados Unidos. Liberia sufrió devastadoras guerras civiles de 1989 a 2003, pero desde entonces ha avanzado mucho en la reconstrucción de sus instituciones.",
    // LY
    "Libya is the fourth-largest country in Africa, situated in North Africa on the Mediterranean coast between Egypt and Tunisia. It has the continent's largest proven oil reserves, discovered in 1959, which transformed the country's economy. Libya was an Italian colonial territory from 1911 and gained independence in 1951. The ancient Roman cities of Leptis Magna and Sabratha on its Mediterranean coast are UNESCO World Heritage Sites of extraordinary grandeur.":
      "Libia es el cuarto país más grande de África, situado en el norte del continente, en la costa mediterránea, entre Egipto y Túnez. Tiene las mayores reservas probadas de petróleo de África, descubiertas en 1959, que transformaron la economía del país. Libia fue colonia italiana desde 1911 y se independizó en 1951. Las antiguas ciudades romanas de Leptis Magna y Sabratha, en su costa mediterránea, son sitios Patrimonio de la Humanidad de la UNESCO de una grandiosidad extraordinaria.",
    // MG
    "Madagascar is the world's fourth-largest island, located in the Indian Ocean off the southeastern coast of Africa. It is one of the world's most important biodiversity hotspots, with over 90% of its wildlife found nowhere else on Earth — including all of its lemur species, most of the world's chameleon species, and iconic baobab trees. Madagascar separated from the Indian subcontinent approximately 88 million years ago and was first settled by seafarers from Borneo around 2,000 years ago.":
      "Madagascar es la cuarta isla más grande del mundo, situada en el océano Índico, frente a la costa sureste de África. Es uno de los lugares con más biodiversidad del planeta: más del 90\u00a0% de su fauna no existe en ningún otro lugar de la Tierra, entre ella todas sus especies de lémures, la mayoría de las especies de camaleones del mundo y los emblemáticos baobabs. Madagascar se separó del subcontinente indio hace unos 88 millones de años, y sus primeros pobladores fueron navegantes llegados de Borneo hace unos 2000 años.",
    // MW
    "Malawi is a small landlocked country in southeastern Africa known as the 'Warm Heart of Africa' for the warmth and friendliness of its people. Lake Malawi, one of Africa's Great Rift Valley lakes, covers about a fifth of the country's area and contains more species of fish than any other lake on Earth. Despite this ecological richness, Malawi is one of the world's least developed nations with most of the population living in rural areas.":
      "Malaui es un pequeño país sin salida al mar del sureste de África, conocido como “el cálido corazón de África” por la calidez y la simpatía de su gente. El lago Malaui, uno de los lagos del Gran Valle del Rift, ocupa cerca de una quinta parte del país y tiene más especies de peces que cualquier otro lago de la Tierra. Pese a esa riqueza ecológica, Malaui es uno de los países menos desarrollados del mundo, y la mayor parte de su población vive en zonas rurales.",
    // ML
    "Mali is a large landlocked country in West Africa, much of which is covered by the Sahara Desert. It was home to three successive powerful empires — the Ghana, Mali, and Songhai Empires — which were major centers of trans-Saharan trade and Islamic scholarship from the 8th to the 16th centuries. Timbuktu, once one of the world's great centers of Islamic learning, is a UNESCO World Heritage Site in northern Mali.":
      "Malí es un gran país sin salida al mar de África occidental, cubierto en gran parte por el desierto del Sahara. Allí se sucedieron tres poderosos imperios (los de Ghana, Malí y Songhai), grandes centros del comercio transahariano y del saber islámico entre los siglos VIII y XVI. Tombuctú, que fue uno de los grandes centros del saber islámico del mundo, es Patrimonio de la Humanidad de la UNESCO, en el norte de Malí.",
    // MR
    "Mauritania is a large country in northwestern Africa, serving as a cultural and geographical bridge between the Arab Maghreb of North Africa and sub-Saharan West Africa. The Sahara Desert covers most of its territory, with most of the population concentrated in the south. Mauritania was the last country in the world to officially abolish slavery, doing so in 1981, though enforcement continues to be a challenge.":
      "Mauritania es un gran país del noroeste de África que sirve de puente cultural y geográfico entre el Magreb árabe del norte de África y el África occidental subsahariana. El desierto del Sahara cubre la mayor parte de su territorio, y la mayoría de la población se concentra en el sur. Mauritania fue el último país del mundo en abolir oficialmente la esclavitud, en 1981, aunque hacer cumplir esa ley sigue siendo un desafío.",
    // MU
    "Mauritius is a small island nation in the Indian Ocean, lying about 2,000 kilometers off the southeastern coast of Africa, with no indigenous human population before Portuguese sailors arrived in 1507. Mauritius was the only known habitat of the dodo, the large flightless bird that became extinct in the late 17th century after human arrival. Today it is known for its diverse culture, pristine beaches, and has developed into one of Africa's higher-income economies through tourism and financial services.":
      "Mauricio es un pequeño país insular del océano Índico, a unos 2000 kilómetros de la costa sureste de África, que no tenía población humana autóctona antes de que llegaran los navegantes portugueses en 1507. Mauricio era el único hábitat conocido del dodo, la gran ave no voladora que se extinguió a finales del siglo XVII, tras la llegada de los humanos. Hoy es conocido por su cultura diversa y sus playas vírgenes, y gracias al turismo y los servicios financieros se ha convertido en una de las economías de mayores ingresos de África.",
    // MA
    "Morocco is a country in northwestern Africa at the crossroads of the Arab, Berber, and Mediterranean worlds, separated from Spain by only 14 kilometers at the Strait of Gibraltar. It is home to four UNESCO-listed imperial cities — Fes, Marrakech, Meknès, and Rabat — each with a historic old city of extraordinary character. Morocco's Atlas Mountains, Sahara Desert, Atlantic and Mediterranean coasts make it one of Africa's most geographically and culturally diverse countries.":
      "Marruecos es un país del noroeste de África en el cruce de los mundos árabe, bereber y mediterráneo, separado de España por solo 14 kilómetros en el estrecho de Gibraltar. Tiene cuatro ciudades imperiales declaradas Patrimonio de la Humanidad por la UNESCO (Fez, Marrakech, Mequinez y Rabat), cada una con una medina histórica de un carácter extraordinario. Las montañas del Atlas, el desierto del Sahara y sus costas atlántica y mediterránea hacen de Marruecos uno de los países más diversos de África, en geografía y en cultura.",
    // MZ
    "Mozambique is a country in southeastern Africa with a long Indian Ocean coastline of 2,470 kilometers. It gained independence from Portugal in 1975 after a decade-long independence war, followed by a civil war lasting until 1992. Mozambique has significant natural gas reserves off its northern coast, attracting major international energy investment, and is known for its vibrant music, cuisine, and the historic island of Mozambique, a UNESCO World Heritage Site.":
      "Mozambique es un país del sureste de África con una larga costa de 2470 kilómetros en el océano Índico. Se independizó de Portugal en 1975, tras una guerra de independencia de una década, a la que siguió una guerra civil que duró hasta 1992. Mozambique tiene grandes reservas de gas natural frente a su costa norte, que atraen grandes inversiones energéticas internacionales, y es conocido por su música vibrante, su cocina y la histórica isla de Mozambique, Patrimonio de la Humanidad de la UNESCO.",
    // NA
    "Namibia is a southern African country known for the Namib Desert — one of the world's oldest deserts, having been arid for at least 55 million years — from which the country takes its name. It is one of Africa's most sparsely populated countries despite being larger than France. Namibia has spectacular wildlife experiences including the desert-adapted elephants and lions of Damaraland and the vast seal colonies of Cape Cross.":
      "Namibia es un país del sur de África conocido por el desierto del Namib, uno de los desiertos más antiguos del mundo, árido desde hace al menos 55 millones de años, del que el país toma su nombre. Es uno de los países menos densamente poblados de África, aunque es más grande que Francia. Namibia ofrece experiencias espectaculares con la fauna, como los elefantes y leones adaptados al desierto de Damaraland y las enormes colonias de focas del cabo Cross.",
    // NE
    "Niger is the largest country in West Africa by area, though the vast majority of its territory is covered by the Sahara Desert, with most of the population concentrated in a narrow fertile zone along its southern border. Named after the Niger River that passes through its southwestern corner, the country has significant uranium deposits making it one of the world's top uranium producers. Niger consistently ranks near the very bottom of global human development indices.":
      "Níger es el país más grande de África occidental por superficie, aunque el desierto del Sahara cubre la inmensa mayoría de su territorio, y la mayor parte de la población se concentra en una estrecha franja fértil junto a su frontera sur. Toma su nombre del río Níger, que atraviesa su esquina suroeste, y tiene importantes yacimientos de uranio que lo sitúan entre los mayores productores de uranio del mundo. Níger suele ocupar los últimos puestos de los índices mundiales de desarrollo humano.",
    // NG
    "Nigeria is Africa's most populous country, home to over 200 million people and more than 500 distinct languages and ethnic groups, making it one of the world's most diverse nations. It is one of Africa's largest economies and a significant oil exporter, with a vibrant creative culture including Nollywood (the world's second-largest film industry by volume) and Afrobeats music that has gained enormous global influence. Nigeria's celebrated writers include Chinua Achebe and Nobel Prize laureate Wole Soyinka.":
      "Nigeria es el país más poblado de África, con más de 200 millones de habitantes y más de 500 lenguas y grupos étnicos distintos, lo que la convierte en uno de los países más diversos del mundo. Es una de las mayores economías de África y un importante exportador de petróleo, con una cultura creativa vibrante que incluye Nollywood (la segunda industria cinematográfica del mundo por número de películas) y el afrobeats, una música con una enorme influencia mundial. Entre sus escritores más célebres están Chinua Achebe y el premio Nobel Wole Soyinka.",
    // RW
    "Rwanda is a small, densely populated landlocked country in Central Africa that has undergone an extraordinary transformation following the 1994 genocide, in which an estimated 500,000 to 800,000 people, most of them Tutsi, were killed in about 100 days — one of history's swiftest mass atrocities. In the decades since, Rwanda has achieved remarkable political stability, rapid economic growth, and progressive environmental policies. Kigali, the capital, is consistently rated one of Africa's cleanest, safest, and most organized cities.":
      "Ruanda es un país pequeño, densamente poblado y sin salida al mar del centro de África que ha vivido una transformación extraordinaria tras el genocidio de 1994, en el que se calcula que entre 500\u00a0000 y 800\u00a0000 personas, en su mayoría tutsis, fueron asesinadas en unos 100 días, una de las matanzas masivas más rápidas de la historia. En las décadas siguientes, Ruanda ha logrado una notable estabilidad política, un rápido crecimiento económico y políticas ambientales avanzadas. Kigali, la capital, figura con regularidad entre las ciudades más limpias, seguras y organizadas de África.",
    // ST
    "São Tomé and Príncipe is a small island nation in the Gulf of Guinea and was uninhabited until Portuguese settlement in the 15th century made it one of Africa's first colonial outposts. The islands became a major sugar-producing center using enslaved labor and were a crucial node in the Atlantic slave trade. Today São Tomé and Príncipe is known for its rich biodiversity, its peaceful transition to multiparty democracy in 1990, and the production of high-quality fine-flavor cacao.":
      "Santo Tomé y Príncipe es un pequeño país insular del golfo de Guinea que estuvo deshabitado hasta que los portugueses se asentaron allí en el siglo XV y lo convirtieron en uno de los primeros enclaves coloniales de África. Las islas se convirtieron en un gran centro productor de azúcar con mano de obra esclavizada y en un punto clave de la trata atlántica de esclavos. Hoy Santo Tomé y Príncipe es conocido por su rica biodiversidad, su transición pacífica a la democracia multipartidista en 1990 y su cacao fino de gran calidad.",
    // SN
    "Senegal is located on the westernmost tip of the African mainland and is one of West Africa's most stable and long-standing democracies. Known as the 'Gateway to Africa,' its capital Dakar was historically the administrative capital of French West Africa. Senegal's culture is celebrated for its traditional wrestling, its rich griot oral historian tradition, and internationally renowned artists like Youssou N'Dour.":
      "Senegal está en el extremo más occidental del continente africano y es una de las democracias más estables y antiguas de África occidental. Conocida como la “puerta de África”, su capital, Dakar, fue históricamente la capital administrativa del África Occidental Francesa. La cultura senegalesa es famosa por su lucha tradicional, su rica tradición de griots, historiadores orales, y artistas de fama internacional como Youssou N’Dour.",
    // SC
    "Seychelles is an archipelago of 115 islands in the Indian Ocean off East Africa, and is Africa's smallest sovereign country by both area and population. Long uninhabited, it was settled under French rule and later held by Britain before independence in 1976. Today it has the highest GDP per capita in Africa, driven by upmarket tourism and tuna fishing, and is celebrated for its biodiversity — including the giant Aldabra tortoise and the coco de mer palm, which produces the largest seed in the plant kingdom.":
      "Seychelles es un archipiélago de 115 islas del océano Índico, frente a África oriental, y el país soberano más pequeño de África tanto por superficie como por población. Deshabitado durante mucho tiempo, se pobló bajo dominio francés y luego pasó a manos británicas, hasta su independencia en 1976. Hoy tiene el PIB per cápita más alto de África, gracias al turismo de lujo y la pesca del atún, y es famoso por su biodiversidad, como la tortuga gigante de Aldabra y la palmera coco de mar, que produce la semilla más grande del reino vegetal.",
    // SL
    "Sierra Leone is a West African country with a history deeply intertwined with the transatlantic slave trade. Freetown, the capital, grew from a 1787 settlement for freed slaves from Britain and was founded in 1792 by Black settlers from Nova Scotia, and its name reflects that founding purpose. The country has extraordinary natural resources including diamonds, titanium, and bauxite, and was severely affected by a civil war from 1991 to 2002.":
      "Sierra Leona es un país de África occidental con una historia estrechamente ligada a la trata transatlántica de esclavos. Freetown, la capital, surgió de un asentamiento creado en 1787 para esclavos liberados procedentes de Gran Bretaña y fue fundada en 1792 por colonos negros llegados de Nueva Escocia; su nombre (“ciudad libre”) refleja ese propósito. El país tiene extraordinarios recursos naturales, como diamantes, titanio y bauxita, y sufrió duramente una guerra civil de 1991 a 2002.",
    // SO
    "Somalia occupies the Horn of Africa and has the longest coastline in mainland Africa, stretching more than 3,300 kilometers. Despite having a common language, culture, and religion shared across its population — unusual in a region of great ethnic diversity — Somalia was without a functioning central government from 1991 until 2012 and has experienced prolonged clan-based conflict. Somali culture has a rich tradition of poetry, and the country is sometimes called a 'nation of poets.'":
      "Somalia ocupa el Cuerno de África y tiene la costa más larga del África continental, de más de 3300 kilómetros. Aunque toda su población comparte lengua, cultura y religión, algo poco común en una región de gran diversidad étnica, Somalia estuvo sin un gobierno central que funcionara de 1991 a 2012 y ha sufrido largos conflictos entre clanes. La cultura somalí tiene una rica tradición poética, y a veces se llama al país “una nación de poetas”.",
    // ZA
    "South Africa is the southernmost country in Africa and one of the continent's most economically developed and culturally diverse nations. The country peacefully ended its apartheid system of racial segregation in 1994, holding its first fully democratic elections that year and electing Nelson Mandela as president. South Africa has extraordinary natural diversity spanning the Cape Floristic Region, Kruger National Park, and the Drakensberg Mountains, and is the only country to have built its own nuclear weapons and then voluntarily given them up.":
      "Sudáfrica es el país más austral de África y uno de los más desarrollados económicamente y diversos culturalmente del continente. En 1994 el país puso fin de forma pacífica al apartheid, su sistema de segregación racial, con sus primeras elecciones plenamente democráticas, en las que Nelson Mandela fue elegido presidente. Sudáfrica tiene una diversidad natural extraordinaria, de la región florística del Cabo al Parque Nacional Kruger y los montes Drakensberg, y es el único país que fabricó sus propias armas nucleares y luego renunció a ellas de forma voluntaria.",
    // SS
    "South Sudan is the world's newest internationally recognized country, gaining independence from Sudan in July 2011 following a 2005 peace agreement and a referendum in which 98.83% voted for independence. Despite significant oil reserves, it is one of the world's least developed nations and was quickly embroiled in a devastating civil war starting in 2013. Juba, the capital, sits on the Nile River and is a rapidly growing frontier city.":
      "Sudán del Sur es el país reconocido internacionalmente más joven del mundo: se independizó de Sudán en julio de 2011, tras un acuerdo de paz de 2005 y un referéndum en el que el 98,83\u00a0% votó a favor de la independencia. Pese a sus importantes reservas de petróleo, es uno de los países menos desarrollados del mundo y pronto se vio envuelto en una devastadora guerra civil que empezó en 2013. Yuba, la capital, está a orillas del Nilo y es una ciudad de frontera en rápido crecimiento.",
    // SD
    "Sudan is the third-largest country in Africa and was the continent's largest until South Sudan seceded in 2011. Located in northeastern Africa, Sudan is home to more ancient pyramids than Egypt — the Nubian kingdoms at Meroe, Nuri, and El-Kurru have hundreds of smaller, steeper pyramids scattered across the desert. Sudan gained independence from British-Egyptian rule in 1956 and the Nile flows through the country from south to north.":
      "Sudán es el tercer país más grande de África y fue el más grande del continente hasta que Sudán del Sur se separó en 2011. Situado en el noreste de África, Sudán tiene más pirámides antiguas que Egipto: los reinos nubios de Meroe, Nuri y El-Kurru dejaron cientos de pirámides más pequeñas y empinadas repartidas por el desierto. Sudán se independizó del dominio anglo-egipcio en 1956, y el Nilo atraviesa el país de sur a norte.",
    // TZ
    "Tanzania is one of East Africa's largest countries and home to some of the continent's most iconic landscapes and wildlife. Mount Kilimanjaro, Africa's highest peak, the Serengeti's annual wildebeest migration, and the Ngorongoro Crater are all within its borders. The semi-autonomous archipelago of Zanzibar, once a powerful independent sultanate and center of the Indian Ocean spice trade, merged with mainland Tanganyika to form Tanzania in 1964.":
      "Tanzania es uno de los países más grandes de África oriental y alberga algunos de los paisajes y animales más emblemáticos del continente. El Kilimanjaro, la montaña más alta de África, la migración anual de ñus del Serengueti y el cráter del Ngorongoro están dentro de sus fronteras. El archipiélago semiautónomo de Zanzíbar, que fue un poderoso sultanato independiente y un centro del comercio de especias del océano Índico, se unió en 1964 con Tanganica, en el continente, para formar Tanzania.",
    // TG
    "Togo is one of Africa's narrowest nations, stretching from the Gulf of Guinea in the south to Burkina Faso in the north. It was a German protectorate before being divided between France and Britain after World War I, with the French portion becoming independent Togo in 1960. Lomé, the capital, sits on the Atlantic coast and is known as one of West Africa's more pleasant and accessible cities.":
      "Togo es uno de los países más estrechos de África y se extiende desde el golfo de Guinea, al sur, hasta Burkina Faso, al norte. Fue un protectorado alemán antes de que Francia y Gran Bretaña se lo repartieran tras la Primera Guerra Mundial; la parte francesa se convirtió en 1960 en el Togo independiente. Lomé, la capital, está en la costa atlántica y es conocida como una de las ciudades más agradables y accesibles de África occidental.",
    // TN
    "Tunisia is the northernmost country in Africa, with only about 145 kilometers of sea separating it from the Italian island of Sicily. The ancient Carthaginian civilization, a rival of Rome, was centered near modern-day Tunis. Tunisia was the birthplace of the Arab Spring in late 2010, when protests sparked a wave of revolutionary movements that spread across the Arab world.":
      "Túnez es el país más septentrional de África: solo unos 145 kilómetros de mar lo separan de la isla italiana de Sicilia. La antigua civilización cartaginesa, rival de Roma, tenía su centro cerca de la actual ciudad de Túnez, la capital. Túnez fue la cuna de la Primavera Árabe a finales de 2010, cuando unas protestas desataron una ola de movimientos revolucionarios que se extendió por todo el mundo árabe.",
    // UG
    "Uganda is a landlocked East African country known as the 'Pearl of Africa' for its extraordinary natural beauty and biodiversity. The country is home to approximately half of the world's remaining mountain gorillas, and the source of the Nile River is at the northern end of Lake Victoria within Uganda. Kampala, the capital, is a rapidly growing city built across multiple hills and is one of East Africa's most dynamic urban centers.":
      "Uganda es un país sin salida al mar de África oriental conocido como “la perla de África” por su extraordinaria belleza natural y su biodiversidad. En el país vive aproximadamente la mitad de los gorilas de montaña que quedan en el mundo, y el nacimiento del río Nilo está en el extremo norte del lago Victoria, en territorio ugandés. Kampala, la capital, es una ciudad en rápido crecimiento construida sobre varias colinas y uno de los centros urbanos más dinámicos de África oriental.",
    // ZM
    "Zambia is a landlocked country in southern Africa, formerly known as Northern Rhodesia, which gained independence from Britain in 1964. It is named after the Zambezi River, one of Africa's great rivers and the site of Victoria Falls on the Zambia-Zimbabwe border — one of the world's most spectacular waterfalls. Zambia is a significant copper producer, and the Copperbelt region in the north was historically one of the world's richest copper deposits.":
      "Zambia es un país sin salida al mar del sur de África, antes llamado Rodesia del Norte, que se independizó del Reino Unido en 1964. Debe su nombre al río Zambeze, uno de los grandes ríos de África, donde están las cataratas Victoria, en la frontera entre Zambia y Zimbabue, unas de las cascadas más espectaculares del mundo. Zambia es un importante productor de cobre, y el Cinturón del Cobre, en el norte, fue históricamente uno de los yacimientos de cobre más ricos del mundo.",
    // ZW
    "Zimbabwe is a landlocked country in southern Africa home to the ruins of Great Zimbabwe, a medieval stone city that at its peak housed up to 18,000 people and gave the country its name. Victoria Falls, shared with Zambia and one of the Seven Natural Wonders of the World, lies on its northwestern border. Once the 'breadbasket of Africa' for its agricultural productivity, Zimbabwe experienced severe economic difficulties in the 2000s and has been in a period of recovery since.":
      "Zimbabue es un país sin salida al mar del sur de África donde están las ruinas del Gran Zimbabue, una ciudad medieval de piedra que en su apogeo llegó a albergar a 18\u00a0000 personas y que dio nombre al país. Las cataratas Victoria, compartidas con Zambia y una de las siete maravillas naturales del mundo, están en su frontera noroeste. Antes llamado “el granero de África” por su productividad agrícola, Zimbabue sufrió graves dificultades económicas en la década de 2000 y desde entonces vive un periodo de recuperación.",
    // AF
    "Afghanistan is a landlocked country at the crossroads of Central and South Asia, bordered by Pakistan, Iran, Turkmenistan, Uzbekistan, Tajikistan, and China. It has been at the center of geopolitical competition for centuries, often described as the 'Graveyard of Empires' for the many foreign powers who have attempted to subdue it. Afghanistan has extraordinary untapped mineral deposits, including lithium deposits that the Pentagon once compared to Bolivia's, along with significant iron, copper, gold, and rare earth minerals.":
      "Afganistán es un país sin salida al mar en el cruce entre Asia central y el sur de Asia, que limita con Pakistán, Irán, Turkmenistán, Uzbekistán, Tayikistán y China. Durante siglos ha estado en el centro de la competencia geopolítica, y a menudo se le llama “el cementerio de los imperios” por las muchas potencias extranjeras que intentaron dominarlo. Afganistán tiene extraordinarios yacimientos minerales sin explotar, entre ellos reservas de litio que el Pentágono llegó a comparar con las de Bolivia, además de importantes depósitos de hierro, cobre, oro y tierras raras.",
    // AM
    "Armenia is a small landlocked country in the South Caucasus with one of the world's oldest continuous civilizations, and was the first country in the world to adopt Christianity as its state religion, traditionally dated to 301 AD. The country is home to some of the world's earliest Christian churches and monasteries, including Etchmiadzin Cathedral, and has a 6,000-year winemaking tradition evidenced by archaeological finds. Armenia has a deep cultural identity shaped significantly by the Armenian Genocide of 1915.":
      "Armenia es un pequeño país sin salida al mar del Cáucaso Sur con una de las civilizaciones continuas más antiguas del mundo, y fue el primer país del mundo en adoptar el cristianismo como religión de Estado, según la tradición en el año 301. En el país están algunas de las iglesias y monasterios cristianos más antiguos del mundo, como la catedral de Echmiadzin, y los hallazgos arqueológicos muestran una tradición vinícola de 6000 años. Armenia tiene una profunda identidad cultural marcada en gran medida por el genocidio armenio de 1915.",
    // AZ
    "Azerbaijan is a South Caucasian country bordering the Caspian Sea, Georgia, Russia, Iran, and Armenia, and is one of the oldest oil-producing regions in the world, with records of oil collection dating to the 10th century. Baku, the capital, is known for its striking contrast of medieval walls and winding old city lanes alongside futuristic modern architecture including the flame-shaped Flame Towers. The country is also home to Yanar Dag ('Burning Mountain'), a natural gas fire that burns constantly on a hillside near Baku.":
      "Azerbaiyán es un país del Cáucaso Sur que limita con el mar Caspio, Georgia, Rusia, Irán y Armenia, y una de las regiones productoras de petróleo más antiguas del mundo, con registros de extracción de petróleo que se remontan al siglo X. Bakú, la capital, es conocida por el llamativo contraste entre sus murallas medievales y las callejuelas de su ciudad vieja y una arquitectura moderna futurista, como las Flame Towers, con forma de llamas. En el país está también el Yanar Dag (“montaña ardiente”), un fuego de gas natural que arde sin parar en una ladera cerca de Bakú.",
    // BD
    "Bangladesh is a South Asian country almost entirely surrounded by India, with a small border with Myanmar, and is one of the world's most densely populated countries, with more than 170 million people in an area only slightly larger than Greece. It achieved independence from Pakistan in 1971 following a liberation war. Bangladesh is the world's second-largest garment exporter and has made remarkable progress in poverty reduction, women's education, and reducing child mortality.":
      "Bangladés es un país del sur de Asia rodeado casi por completo por India, con una pequeña frontera con Myanmar, y uno de los países más densamente poblados del mundo, con más de 170 millones de habitantes en una superficie apenas mayor que la de Grecia. Se independizó de Pakistán en 1971, tras una guerra de liberación. Bangladés es el segundo exportador mundial de ropa y ha logrado avances notables en la reducción de la pobreza, la educación de las mujeres y la reducción de la mortalidad infantil.",
    // BT
    "Bhutan is a small Himalayan Buddhist kingdom between India and China, known for its unique philosophy of measuring national progress through 'Gross National Happiness' rather than purely economic indicators. It was one of the last countries in the world to introduce television and the internet, both in 1999. Bhutan is entirely carbon negative, absorbing far more carbon dioxide than it produces due to its vast protected forests, and conservation is central to national policy.":
      "Bután es un pequeño reino budista del Himalaya, entre India y China, conocido por su singular filosofía de medir el progreso del país con la “felicidad nacional bruta” y no solo con indicadores económicos. Fue uno de los últimos países del mundo en tener televisión e internet, ambos en 1999. Bután tiene un balance de carbono negativo: gracias a sus extensos bosques protegidos absorbe mucho más dióxido de carbono del que produce, y la conservación de la naturaleza es central en su política nacional.",
    // BN
    "Brunei is a small, wealthy sultanate on the island of Borneo in Southeast Asia, entirely surrounded by Malaysia except for its South China Sea coastline. It has one of the highest per-capita incomes in the world due to its substantial oil and natural gas reserves, and is governed by Sultan Hassanal Bolkiah, one of the world's longest-reigning monarchs. Brunei maintains Islamic law alongside civil law and is one of the few remaining absolute monarchies.":
      "Brunéi es un pequeño y rico sultanato de la isla de Borneo, en el sudeste asiático, rodeado por completo por Malasia salvo por su costa en el mar de la China Meridional. Tiene una de las rentas per cápita más altas del mundo gracias a sus grandes reservas de petróleo y gas natural, y lo gobierna el sultán Hassanal Bolkiah, uno de los monarcas que más tiempo llevan reinando en el mundo. Brunéi aplica la ley islámica junto con el derecho civil y es una de las pocas monarquías absolutas que quedan.",
    // KH
    "Cambodia is a Southeast Asian country home to Angkor Wat, the world's largest religious monument, a 12th-century Hindu temple complex later converted to Buddhism. The country suffered the devastating Khmer Rouge genocide from 1975 to 1979, during which an estimated 1.7 to 2.5 million people — roughly a quarter of the population — died from execution, starvation, disease, and forced labor. Cambodia has since rebuilt significantly and attracts millions of tourists to the magnificent temples of Angkor.":
      "Camboya es un país del sudeste asiático donde está Angkor Wat, el mayor monumento religioso del mundo, un complejo de templos hindúes del siglo XII que más tarde pasó a ser budista. El país sufrió el devastador genocidio de los jemeres rojos entre 1975 y 1979, en el que se calcula que murieron entre 1,7 y 2,5 millones de personas (cerca de una cuarta parte de la población) por ejecuciones, hambre, enfermedades y trabajos forzados. Desde entonces, Camboya se ha reconstruido en gran medida y atrae a millones de turistas a los magníficos templos de Angkor.",
    // CN
    "China is one of the world's two most populous countries and has the world's second-largest economy, home to one of history's longest continuous civilizations, with written records going back more than 3,000 years. The Great Wall, the Terracotta Army, the Forbidden City, and the Li River karst landscape are among its most iconic landmarks. China's 'Four Great Inventions' — paper, printing, gunpowder, and the compass — transformed human civilization worldwide, and the country has been a center of philosophical, scientific, and artistic achievement throughout recorded history.":
      "China es uno de los dos países más poblados del mundo y tiene la segunda economía del planeta; es la cuna de una de las civilizaciones continuas más largas de la historia, con registros escritos de hace más de 3000 años. La Gran Muralla, los Guerreros de Terracota, la Ciudad Prohibida y el paisaje kárstico del río Li están entre sus lugares más emblemáticos. Los “cuatro grandes inventos” de China (el papel, la imprenta, la pólvora y la brújula) transformaron la civilización humana en todo el mundo, y el país ha sido un centro de logros filosóficos, científicos y artísticos a lo largo de toda la historia escrita.",
    // GE
    "Georgia is a country at the crossroads of Eastern Europe and Western Asia in the South Caucasus, bordered by Russia, Turkey, Armenia, and Azerbaijan. It is one of the world's oldest winemaking regions, with an 8,000-year tradition of fermenting wine in clay vessels called qvevri buried underground. Georgia adopted Christianity as its state religion in the 4th century AD and has one of the world's oldest and most distinctive alphabets, the Georgian script, dating to at least the 5th century.":
      "Georgia es un país en el cruce entre Europa del Este y Asia occidental, en el Cáucaso Sur, que limita con Rusia, Turquía, Armenia y Azerbaiyán. Es una de las regiones vinícolas más antiguas del mundo, con una tradición de 8000 años de fermentar el vino en vasijas de barro enterradas llamadas qvevri. Georgia adoptó el cristianismo como religión de Estado en el siglo IV y tiene uno de los alfabetos más antiguos y singulares del mundo, la escritura georgiana, que data al menos del siglo V.",
    // IN
    "India is the world's most populous country, home to one of history's oldest civilizations and extraordinary diversity in language, religion, culture, and geography — it has 22 officially recognized languages and hundreds more spoken across the subcontinent. It is the birthplace of four major world religions: Hinduism, Buddhism, Jainism, and Sikhism. India has the world's largest film industry by number of productions and has made fundamental contributions to mathematics, astronomy, medicine, and philosophy throughout history.":
      "India es el país más poblado del mundo, cuna de una de las civilizaciones más antiguas de la historia y de una extraordinaria diversidad de lenguas, religiones, culturas y paisajes: tiene 22 lenguas reconocidas oficialmente y cientos más que se hablan en todo el subcontinente. Allí nacieron cuatro grandes religiones del mundo: el hinduismo, el budismo, el jainismo y el sijismo. India tiene la mayor industria cinematográfica del mundo por número de producciones y ha hecho aportes fundamentales a las matemáticas, la astronomía, la medicina y la filosofía a lo largo de la historia.",
    // ID
    "Indonesia is the world's largest archipelago nation, consisting of more than 17,000 islands and home to the world's fourth-largest population. It spans a vast area straddling the equator in Southeast Asia and has extraordinary biodiversity including orangutans, Komodo dragons, Sumatran tigers, and pygmy elephants. Indonesia has the world's largest Muslim population, though it is not an Islamic state and officially recognizes six religions, and is home to a remarkable diversity of more than 700 languages.":
      "Indonesia es el mayor país archipiélago del mundo, con más de 17\u00a0000 islas, y tiene la cuarta población más grande del planeta. Ocupa una vasta zona a ambos lados del ecuador, en el sudeste asiático, y tiene una biodiversidad extraordinaria, con orangutanes, dragones de Komodo, tigres de Sumatra y elefantes pigmeos. Indonesia tiene la mayor población musulmana del mundo, aunque no es un Estado islámico y reconoce oficialmente seis religiones, y en ella se hablan más de 700 lenguas, una diversidad notable.",
    // JP
    "Japan is an island nation in the Pacific Ocean comprising four main islands plus more than 14,000 smaller ones, home to a society that uniquely blends ancient traditions with cutting-edge modernity. The Japanese imperial dynasty traditionally traces its line back to 660 BC and is the world's oldest continuous hereditary monarchy. Japan is famous for its cherry blossom festivals, tea ceremony, manga and anime, sushi, precision engineering, and has made profound contributions to global culture, design, and technology.":
      "Japón es un país insular del océano Pacífico formado por cuatro islas principales y más de 14\u00a0000 islas más pequeñas, con una sociedad que combina de forma única tradiciones antiguas y una modernidad de vanguardia. Según la tradición, la dinastía imperial japonesa se remonta al año 660 a. C., y es la monarquía hereditaria continua más antigua del mundo. Japón es famoso por sus fiestas de los cerezos en flor, la ceremonia del té, el manga y el anime, el sushi y su ingeniería de precisión, y ha hecho aportes profundos a la cultura, el diseño y la tecnología del mundo.",
    // KZ
    "Kazakhstan is the world's largest landlocked country, a vast Central Asian nation spanning parts of both Europe and Asia, about the size of Western Europe. It was the last Soviet republic to declare independence in 1991 and has significant oil, natural gas, and mineral deposits that have driven rapid economic development. Astana, the capital since 1997, features striking futuristic architecture rising from the Kazakh steppe.":
      "Kazajistán es el país sin salida al mar más grande del mundo, una inmensa nación de Asia central que abarca partes de Europa y de Asia y tiene más o menos el tamaño de Europa occidental. Fue la última república soviética en declarar su independencia, en 1991, y tiene grandes yacimientos de petróleo, gas natural y minerales que han impulsado un rápido desarrollo económico. Astaná, la capital desde 1997, tiene una llamativa arquitectura futurista que se alza en medio de la estepa kazaja.",
    // KG
    "Kyrgyzstan is a small, mountainous Central Asian country where more than 90% of the territory lies above 1,500 meters in elevation. It is known for its spectacular alpine scenery, nomadic heritage, and one of the world's longest epic poems — the Manas — which runs to approximately 500,000 lines and is still recited by professional storytellers. Kyrgyzstan created the World Nomad Games, first held there in 2014, a celebration of traditional nomadic sports and culture from across Central Asia.":
      "Kirguistán es un pequeño país montañoso de Asia central donde más del 90\u00a0% del territorio está a más de 1500 metros de altitud. Es conocido por sus espectaculares paisajes alpinos, su herencia nómada y uno de los poemas épicos más largos del mundo, el Manas, que tiene unos 500\u00a0000 versos y que todavía recitan narradores profesionales. Kirguistán creó los Juegos Mundiales Nómadas, celebrados allí por primera vez en 2014, una fiesta de los deportes y la cultura nómadas tradicionales de toda Asia central.",
    // LA
    "Laos is the only landlocked country in Southeast Asia and one of the world's few remaining single-party communist states. During the Vietnam War era, Laos was the most heavily bombed country per capita in history, with over 2 million tonnes of ordnance dropped between 1964 and 1973. Despite this history, modern Laos is known for its Buddhist temple culture, the Mekong River, and the charming UNESCO-listed ancient capital Luang Prabang.":
      "Laos es el único país sin salida al mar del sudeste asiático y uno de los pocos Estados comunistas de partido único que quedan en el mundo. En la época de la guerra de Vietnam, Laos fue el país más bombardeado de la historia por habitante: entre 1964 y 1973 se le lanzaron más de 2 millones de toneladas de explosivos. Pese a esa historia, el Laos actual es conocido por su cultura de templos budistas, el río Mekong y la encantadora antigua capital de Luang Prabang, Patrimonio de la Humanidad de la UNESCO.",
    // MY
    "Malaysia is a Southeast Asian country consisting of two distinct regions separated by the South China Sea — Peninsular Malaysia (bordering Thailand) and Malaysian Borneo. It is a multicultural melting pot of Malay, Chinese, Indian, and indigenous cultures, reflected in its extraordinarily diverse food, festivals, and languages. The Petronas Twin Towers in Kuala Lumpur were the world's tallest buildings from 1998 to 2004 and remain iconic symbols of Malaysia's rapid development.":
      "Malasia es un país del sudeste asiático formado por dos regiones distintas separadas por el mar de la China Meridional: la Malasia peninsular (que limita con Tailandia) y la Malasia de Borneo. Es un crisol multicultural de culturas malaya, china, india e indígenas, que se refleja en su comida, sus fiestas y sus lenguas, extraordinariamente diversas. Las Torres Petronas de Kuala Lumpur fueron los edificios más altos del mundo de 1998 a 2004 y siguen siendo símbolos emblemáticos del rápido desarrollo de Malasia.",
    // MV
    "The Maldives is an archipelago nation in the Indian Ocean south of India, consisting of 26 coral atolls and more than 1,000 individual coral islands. It is the world's lowest-lying country, with an average ground elevation of just 1.5 meters above sea level, making it acutely vulnerable to rising sea levels caused by climate change. The Maldives has developed a successful tourism economy centered on its legendary overwater bungalows, crystal-clear lagoons, and exceptional marine biodiversity.":
      "Maldivas es un país archipiélago del océano Índico, al sur de India, formado por 26 atolones de coral y más de 1000 islas coralinas. Es el país más bajo del mundo, con una altitud media de apenas 1,5 metros sobre el nivel del mar, lo que lo hace muy vulnerable a la subida del nivel del mar causada por el cambio climático. Maldivas ha desarrollado una exitosa economía turística basada en sus legendarios bungalós sobre el agua, sus lagunas cristalinas y su excepcional biodiversidad marina.",
    // MN
    "Mongolia is a vast landlocked country in East Asia between Russia and China, and is the world's most sparsely populated sovereign state, with only about 3.5 million people spread across an area nearly three times the size of France. It was the center of the Mongol Empire under Genghis Khan in the 13th century, the largest contiguous land empire in history. A significant portion of Mongolia's population still maintains a semi-nomadic lifestyle, living seasonally in traditional portable dwellings called gers.":
      "Mongolia es un inmenso país sin salida al mar de Asia oriental, entre Rusia y China, y el Estado soberano menos densamente poblado del mundo, con solo unos 3,5 millones de habitantes repartidos en una superficie de casi tres veces la de Francia. Fue el centro del Imperio mongol de Gengis Kan en el siglo XIII, el mayor imperio terrestre continuo de la historia. Una parte importante de la población de Mongolia sigue llevando una vida seminómada y vive según la estación en las tradicionales viviendas desmontables llamadas ger.",
    // MM
    "Myanmar (also known as Burma) is a Southeast Asian country with remarkable ethnic and cultural diversity, home to more than 135 distinct ethnic groups. Its ancient city of Bagan has more than 2,000 surviving Buddhist temples and pagodas spread across a plain of about 100 square kilometers, one of Asia's most extraordinary archaeological landscapes. Myanmar has a deeply complex modern political history and is navigating significant internal challenges.":
      "Myanmar (también llamado Birmania) es un país del sudeste asiático con una notable diversidad étnica y cultural, con más de 135 grupos étnicos distintos. Su antigua ciudad de Bagan conserva más de 2000 templos y pagodas budistas repartidos por una llanura de unos 100 kilómetros cuadrados, uno de los paisajes arqueológicos más extraordinarios de Asia. Myanmar tiene una historia política moderna muy compleja y afronta importantes desafíos internos.",
    // NP
    "Nepal is a small Himalayan country between India and China, home to eight of the world's ten highest mountain peaks, including Mount Everest at 8,849 meters. It is the birthplace of Siddhartha Gautama, the historical Buddha, born in Lumbini, traditionally around 563 BCE. Despite being one of Asia's poorest nations, Nepal attracts hundreds of thousands of trekkers and mountaineers every year drawn by its extraordinary Himalayan landscapes and spiritual heritage.":
      "Nepal es un pequeño país del Himalaya, entre India y China, donde están ocho de las diez montañas más altas del mundo, entre ellas el Everest, de 8849 metros. Es la cuna de Siddhartha Gautama, el Buda histórico, nacido en Lumbini, según la tradición hacia el año 563 a. C. Aunque es uno de los países más pobres de Asia, Nepal atrae cada año a cientos de miles de senderistas y alpinistas, atraídos por sus extraordinarios paisajes del Himalaya y su legado espiritual.",
    // KP
    "North Korea (the Democratic People's Republic of Korea) occupies the northern half of the Korean Peninsula and operates as one of the world's most isolated and secretive states, governed by a single family dynasty — the Kim family — since its founding. The country declared itself a nuclear weapons state in 2005 and maintains one of the world's largest standing armies. Despite its isolation, North Korea has ancient Buddhist temples, the Paektu Mountain crater lake, and a highly developed domestic cultural tradition.":
      "Corea del Norte (la República Popular Democrática de Corea) ocupa la mitad norte de la península de Corea y es uno de los Estados más aislados y herméticos del mundo, gobernado por una sola dinastía familiar, la familia Kim, desde su fundación. El país se declaró potencia nuclear en 2005 y mantiene uno de los ejércitos permanentes más grandes del mundo. Pese a su aislamiento, Corea del Norte tiene antiguos templos budistas, el lago del cráter del monte Paektu y una tradición cultural propia muy desarrollada.",
    // PK
    "Pakistan is a South Asian country created from British India in 1947 as a homeland for South Asian Muslims during Partition. It is the world's second-most populous Muslim-majority country and has a complex ethnic tapestry including Punjabis, Pashtuns, Sindhis, and Baloch peoples. Pakistan is home to K2 (the world's second-highest mountain), the ancient Indus Valley city of Mohenjo-daro, and some of the most spectacular mountain scenery on Earth in the Karakoram and Hindu Kush ranges.":
      "Pakistán es un país del sur de Asia creado a partir de la India británica en 1947, durante la Partición, como patria para los musulmanes del sur de Asia. Es el segundo país de mayoría musulmana más poblado del mundo y tiene un complejo mosaico étnico, con pueblos como los panyabíes, los pastunes, los sindis y los baluchis. En Pakistán están el K2 (la segunda montaña más alta del mundo), Mohenjo-daro, antigua ciudad del valle del Indo, y algunos de los paisajes de montaña más espectaculares de la Tierra, en las cordilleras del Karakórum y el Hindú Kush.",
    // PH
    "The Philippines is a Southeast Asian archipelago of more than 7,600 islands, named after King Philip II of Spain, reflecting more than 300 years of Spanish colonial rule that ended in 1898. It is one of the world's largest English-speaking countries and has a culture uniquely blending indigenous, Malay, Spanish, and American influences. The Philippines has extraordinary marine biodiversity, with Palawan and the Tubbataha Reef sitting within the Coral Triangle, the global center of marine biodiversity.":
      "Filipinas es un archipiélago del sudeste asiático de más de 7600 islas cuyo nombre viene del rey Felipe II de España, reflejo de más de 300 años de dominio colonial español que terminó en 1898. Es uno de los mayores países de habla inglesa del mundo y tiene una cultura que mezcla de forma única influencias indígenas, malayas, españolas y estadounidenses. Filipinas tiene una biodiversidad marina extraordinaria: Palawan y el arrecife de Tubbataha están dentro del Triángulo de Coral, el centro mundial de la biodiversidad marina.",
    // SG
    "Singapore is a city-state and island nation at the southern tip of the Malay Peninsula, one of the world's most prosperous countries and a major global hub for finance, trade, aviation, and logistics. Despite having no natural resources, Singapore has built a remarkable economy through strategic port management, manufacturing, and financial services. It is the world's most densely populated country after Monaco, with more than 6 million people in about 740 square kilometers.":
      "Singapur es una ciudad-Estado y país insular en el extremo sur de la península malaya, uno de los países más prósperos del mundo y un gran centro mundial de finanzas, comercio, aviación y logística. Aunque no tiene recursos naturales, Singapur ha construido una economía notable gracias a la gestión estratégica de su puerto, la industria y los servicios financieros. Es el país más densamente poblado del mundo después de Mónaco, con más de 6 millones de habitantes en unos 740 kilómetros cuadrados.",
    // LK
    "Sri Lanka is a teardrop-shaped island nation in the Indian Ocean off the southern tip of India, known as the 'Pearl of the Indian Ocean.' It has one of the oldest documented histories in Asia, with a chronicle of rulers, the Mahavamsa, that traditionally begins in the 6th century BCE. Sri Lanka is one of the world's leading tea exporters, famous for Ceylon tea, and has a rich Buddhist heritage with ancient cities such as Anuradhapura and Polonnaruwa, both UNESCO World Heritage Sites.":
      "Sri Lanka es un país insular con forma de lágrima en el océano Índico, frente al extremo sur de India, conocido como “la perla del océano Índico”. Tiene una de las historias documentadas más antiguas de Asia, con una crónica de sus gobernantes, el Mahavamsa, que según la tradición comienza en el siglo VI a. C. Sri Lanka es uno de los principales exportadores de té del mundo, famoso por el té de Ceilán, y tiene un rico legado budista, con ciudades antiguas como Anuradhapura y Polonnaruwa, ambas Patrimonio de la Humanidad de la UNESCO.",
    // KR
    "South Korea occupies the southern portion of the Korean Peninsula and has achieved one of the most dramatic economic transformations in history, going from one of the world's poorest nations after the 1950-53 Korean War to a high-income, technologically advanced society in a single generation. It is home to globally recognized companies including Samsung, LG, Hyundai, and Kia. South Korean pop culture — K-pop, K-drama, and films such as the Oscar-winning Parasite — has achieved extraordinary global reach.":
      "Corea del Sur ocupa la parte sur de la península de Corea y ha vivido una de las transformaciones económicas más espectaculares de la historia: en una sola generación pasó de ser uno de los países más pobres del mundo, tras la guerra de Corea de 1950-1953, a una sociedad de altos ingresos y gran avance tecnológico. Allí nacieron empresas conocidas en todo el mundo, como Samsung, LG, Hyundai y Kia. La cultura pop surcoreana (el K-pop, los K-dramas y películas como Parásitos, ganadora del Óscar) ha logrado un alcance mundial extraordinario.",
    // TJ
    "Tajikistan is the smallest country in Central Asia by area, yet more than 90% of it is covered by mountains, including the Pamir range — often called the 'Roof of the World.' It is the poorest of the former Soviet Central Asian republics. Tajikistan is the only Persian-speaking former Soviet republic and has heritage closely tied to ancient Persian civilization; the Sogdian people, ancestors of modern Tajiks, played a major role on the Silk Road.":
      "Tayikistán es el país más pequeño de Asia central por superficie, pero más del 90\u00a0% de su territorio está cubierto de montañas, entre ellas la cordillera del Pamir, a menudo llamada “el techo del mundo”. Es la más pobre de las antiguas repúblicas soviéticas de Asia central. Tayikistán es la única antigua república soviética de habla persa y tiene un legado muy ligado a la antigua civilización persa; los sogdianos, antepasados de los tayikos actuales, tuvieron un papel importante en la Ruta de la Seda.",
    // TH
    "Thailand is a Southeast Asian country known as the 'Land of Smiles' and is the only country in mainland Southeast Asia never to have been colonized by a European power. Bangkok, the capital, is one of the world's most visited cities, known for its ornate temples, vibrant street food culture, and famous floating markets. Thailand is a constitutional monarchy where the king holds deep cultural reverence, and has a strong Theravada Buddhist tradition.":
      "Tailandia es un país del sudeste asiático conocido como “la tierra de las sonrisas” y el único país del sudeste asiático continental que nunca fue colonizado por una potencia europea. Bangkok, la capital, es una de las ciudades más visitadas del mundo, conocida por sus templos ornamentados, su animada cultura de comida callejera y sus famosos mercados flotantes. Tailandia es una monarquía constitucional en la que el rey es objeto de una profunda veneración cultural, y tiene una fuerte tradición budista theravada.",
    // TW
    "Taiwan, officially the Republic of China, is an island state off the southeast coast of mainland China. The ROC government relocated to Taiwan in 1949 after losing the Chinese Civil War, and the island has since grown into a prosperous, high-tech democracy. Its political status is disputed — the People's Republic of China claims it as a province — but it functions as a self-governing state with its own military, currency and elections. Taiwan is the world's leading producer of advanced semiconductors and is known for its night markets, dramatic mountain scenery and vibrant civil society.":
      "Taiwán, oficialmente la República de China, es un Estado insular frente a la costa sureste de China continental. El gobierno de la República de China se trasladó a Taiwán en 1949, tras perder la guerra civil china, y desde entonces la isla se ha convertido en una democracia próspera y de alta tecnología. Su estatus político está en disputa (la República Popular China la reclama como una provincia), pero funciona como un Estado autónomo con su propio ejército, su propia moneda y sus propias elecciones. Taiwán es el primer productor mundial de semiconductores avanzados y es conocida por sus mercados nocturnos, sus espectaculares paisajes de montaña y su vibrante sociedad civil.",
    // TL
    "Timor-Leste (East Timor) is one of the world's newest countries, gaining independence in 2002 after 24 years of Indonesian occupation following Portugal's withdrawal from its former colony. Located on the eastern half of the island of Timor in Southeast Asia, it is one of only two predominantly Roman Catholic nations in Asia. Timor-Leste has significant offshore oil and gas reserves and is home to remarkable coral reef systems in the Coral Triangle.":
      "Timor Oriental (Timor-Leste) es uno de los países más jóvenes del mundo: se independizó en 2002, tras 24 años de ocupación indonesia que siguieron a la retirada de Portugal de su antigua colonia. Situado en la mitad oriental de la isla de Timor, en el sudeste asiático, es uno de los dos únicos países de Asia de mayoría católica. Timor Oriental tiene importantes reservas de petróleo y gas en el mar y extraordinarios arrecifes de coral dentro del Triángulo de Coral.",
    // TM
    "Turkmenistan is a Central Asian country bordered by Kazakhstan, Uzbekistan, Afghanistan, Iran, and the Caspian Sea, and is one of the world's most isolated and authoritarian states. It holds the world's fourth-largest natural gas reserves and uses this wealth to provide heavily subsidized utilities and fuel to citizens. The country is home to the Darvaza gas crater — a natural gas field reportedly set alight in 1971 that still burns today, nicknamed the 'Door to Hell.'":
      "Turkmenistán es un país de Asia central que limita con Kazajistán, Uzbekistán, Afganistán, Irán y el mar Caspio, y uno de los Estados más aislados y autoritarios del mundo. Tiene las cuartas mayores reservas de gas natural del mundo y usa esa riqueza para ofrecer a sus ciudadanos servicios básicos y combustible muy subvencionados. En el país está el cráter de gas de Darvaza, un yacimiento de gas natural que, según se cuenta, se incendió en 1971 y sigue ardiendo hoy, apodado “la puerta del infierno”.",
    // UZ
    "Uzbekistan is a double-landlocked Central Asian country that was the heartland of the ancient Silk Road, the trade network connecting China to the Mediterranean world. Cities like Samarkand and Bukhara were among the medieval world's greatest centers of Islamic scholarship, architecture, and commerce, with breathtaking tilework that rivals anything on Earth. Uzbekistan is also the birthplace of medieval mathematician al-Khwarizmi, from whose name the word 'algorithm' is ultimately derived.":
      "Uzbekistán es un país de Asia central doblemente sin salida al mar que fue el corazón de la antigua Ruta de la Seda, la red comercial que unía China con el mundo mediterráneo. Ciudades como Samarcanda y Bujará estuvieron entre los mayores centros del saber islámico, la arquitectura y el comercio del mundo medieval, con unos azulejos impresionantes que no tienen nada que envidiar a los de ningún lugar de la Tierra. Uzbekistán es también la cuna del matemático medieval al-Juarismi, de cuyo nombre deriva en última instancia la palabra “algoritmo”.",
    // VN
    "Vietnam is a Southeast Asian country stretching 1,650 kilometers along the eastern Indochinese Peninsula with an extraordinarily long and varied coastline. Despite centuries of Chinese rule, French colonization, and a devastating war with American involvement that ended in 1975, Vietnam has maintained a strong and distinct cultural identity. Since the Doi Moi economic reforms of 1986, Vietnam has become one of Asia's fastest-growing economies, transforming from an agricultural society to a major manufacturing and export hub.":
      "Vietnam es un país del sudeste asiático que se extiende a lo largo de 1650 kilómetros por el este de la península de Indochina, con una costa extraordinariamente larga y variada. Pese a siglos de dominio chino, la colonización francesa y una guerra devastadora con participación estadounidense que terminó en 1975, Vietnam ha conservado una identidad cultural fuerte y propia. Desde las reformas económicas Doi Moi de 1986, Vietnam se ha convertido en una de las economías de más rápido crecimiento de Asia y ha pasado de ser una sociedad agrícola a un gran centro industrial y exportador.",
    // BH
    "Bahrain is a small island nation in the Persian Gulf and in 1932 made the first oil discovery in the Gulf outside Iran. It was the site of the ancient Dilmun civilization, one of the ancient world's great trading centers, and has been a regional hub for commerce and pearl diving for thousands of years. Bahrain is often considered one of the most socially liberal Gulf monarchies and has a cosmopolitan, diverse population.":
      "Baréin es un pequeño país insular del golfo Pérsico donde en 1932 se descubrió el primer petróleo del Golfo fuera de Irán. Allí floreció la antigua civilización de Dilmún, uno de los grandes centros comerciales del mundo antiguo, y desde hace miles de años es un centro regional del comercio y la pesca de perlas. Baréin suele considerarse una de las monarquías del Golfo más liberales en lo social y tiene una población cosmopolita y diversa.",
    // IR
    "Iran, historically known as Persia, is home to one of the world's oldest continuous civilizations with a history spanning more than 5,000 years, including some of antiquity's greatest empires such as the Achaemenid Empire under Cyrus the Great. It is the world's largest Shia Muslim-majority country and has about 30 UNESCO World Heritage Sites including Persepolis, the ceremonial capital of the ancient Persian Empire. Iran holds the world's second-largest natural gas reserves and some of its largest oil reserves.":
      "Irán, históricamente conocido como Persia, es la cuna de una de las civilizaciones continuas más antiguas del mundo, con una historia de más de 5000 años que incluye algunos de los mayores imperios de la Antigüedad, como el Imperio aqueménida de Ciro el Grande. Es el mayor país de mayoría musulmana chií del mundo y tiene unos 30 sitios Patrimonio de la Humanidad de la UNESCO, entre ellos Persépolis, la capital ceremonial del antiguo Imperio persa. Irán tiene las segundas mayores reservas de gas natural del mundo y algunas de las mayores reservas de petróleo.",
    // IQ
    "Iraq is located in the Fertile Crescent of western Asia, in the region of ancient Mesopotamia — the 'land between the rivers' of the Tigris and Euphrates — widely regarded as a cradle of civilization, where some of the earliest known writing, law codes and cities emerged. The ancient city of Babylon was one of the ancient world's most magnificent metropolises. Iraq holds the world's fifth-largest proven oil reserves and has extraordinary archaeological heritage including the ancient Sumerian city of Ur.":
      "Irak está en el Creciente Fértil de Asia occidental, en la región de la antigua Mesopotamia (la “tierra entre ríos”, el Tigris y el Éufrates), considerada una cuna de la civilización, donde surgieron algunas de las primeras escrituras, códigos de leyes y ciudades que se conocen. La antigua ciudad de Babilonia fue una de las metrópolis más espléndidas del mundo antiguo. Irak tiene las quintas mayores reservas probadas de petróleo del mundo y un patrimonio arqueológico extraordinario, como la antigua ciudad sumeria de Ur.",
    // IL
    "Israel is a small Middle Eastern country on the eastern shore of the Mediterranean Sea, established in 1948 as the world's only Jewish-majority state and the historical homeland of the Jewish people. Jerusalem, its proclaimed capital, is one of the world's oldest continuously inhabited cities and is sacred to Judaism, Christianity, and Islam. Israel has developed one of the world's most innovative technology sectors, often called 'Silicon Wadi,' with more startup companies per capita than almost any other nation.":
      "Israel es un pequeño país de Oriente Medio en la costa oriental del Mediterráneo, fundado en 1948 como el único Estado de mayoría judía del mundo y patria histórica del pueblo judío. Jerusalén, su capital proclamada, es una de las ciudades habitadas sin interrupción más antiguas del mundo y es sagrada para el judaísmo, el cristianismo y el islam. Israel ha desarrollado uno de los sectores tecnológicos más innovadores del mundo, a menudo llamado “Silicon Wadi”, con más empresas emergentes por habitante que casi cualquier otro país.",
    // JO
    "Jordan is a small Arab kingdom in the heart of the Middle East, home to Petra — the ancient Nabataean city carved into rose-red sandstone cliffs — one of the world's most spectacular archaeological sites and one of the New Seven Wonders of the World. The Dead Sea on Jordan's western border is the lowest land on Earth, about 440 meters below sea level and still falling, and its hypersaline waters allow bathers to float effortlessly. Jordan has been a relatively stable center in a volatile region and hosts millions of refugees.":
      "Jordania es un pequeño reino árabe en el corazón de Oriente Medio, donde está Petra, la antigua ciudad nabatea excavada en acantilados de arenisca de color rosa rojizo, uno de los yacimientos arqueológicos más espectaculares del mundo y una de las Nuevas Siete Maravillas del Mundo. El mar Muerto, en la frontera occidental de Jordania, es el punto de tierra más bajo del planeta, a unos 440 metros bajo el nivel del mar y sigue bajando, y en sus aguas hipersalinas los bañistas flotan sin esfuerzo. Jordania ha sido un centro relativamente estable en una región convulsa y acoge a millones de refugiados.",
    // KW
    "Kuwait is a small emirate in the northwestern Persian Gulf with some of the world's largest proven oil reserves. It was occupied by Iraq in 1990 and liberated by a US-led coalition in the 1991 Gulf War, an event that shaped modern Middle Eastern geopolitics. Kuwait has used its oil wealth to develop generous social services for its citizens, including free healthcare, education, and no personal income tax.":
      "Kuwait es un pequeño emirato del noroeste del golfo Pérsico con algunas de las mayores reservas probadas de petróleo del mundo. Irak lo ocupó en 1990, y una coalición liderada por Estados Unidos lo liberó en la guerra del Golfo de 1991, un hecho que marcó la geopolítica moderna de Oriente Medio. Kuwait ha usado su riqueza petrolera para ofrecer a sus ciudadanos generosos servicios sociales, como sanidad y educación gratuitas, y no cobra impuesto sobre la renta personal.",
    // LB
    "Lebanon is a small country on the eastern Mediterranean coast with an extraordinarily diverse cultural heritage shaped by Phoenician, Greek, Roman, Arab, Crusader, Ottoman, and French influences. Once called the 'Switzerland of the Middle East' for its banking sector and cosmopolitan lifestyle, Beirut was a major regional cultural and commercial center. Lebanon is home to the ancient cedars of Lebanon, celebrated in the Bible and depicted prominently on the national flag and coat of arms.":
      "El Líbano es un pequeño país de la costa oriental del Mediterráneo con un patrimonio cultural extraordinariamente diverso, marcado por influencias fenicias, griegas, romanas, árabes, cruzadas, otomanas y francesas. Al país lo llamaron “la Suiza de Oriente Medio” por su sector bancario y su estilo de vida cosmopolita, y Beirut fue un gran centro cultural y comercial de la región. En el Líbano están los antiguos cedros del Líbano, célebres en la Biblia, que ocupan un lugar destacado en la bandera y el escudo nacionales.",
    // OM
    "Oman is located on the southeastern corner of the Arabian Peninsula with coastlines on the Arabian Sea and Gulf of Oman, and is one of the oldest independent states in the Arab world with a seafaring and trading tradition stretching back 5,000 years. The Sultan of Oman has historically pursued a carefully balanced foreign policy, maintaining good relations across regional political divides. Oman is known for its beautiful wadis, ancient forts, and frankincense production from the southern Dhofar region.":
      "Omán está en el extremo sureste de la península arábiga, con costas en el mar Arábigo y el golfo de Omán, y es uno de los Estados independientes más antiguos del mundo árabe, con una tradición marinera y comercial de 5000 años. El sultán de Omán ha seguido históricamente una política exterior de equilibrio cuidadoso y mantiene buenas relaciones a ambos lados de las divisiones políticas de la región. Omán es conocido por sus bellos uadis, sus antiguos fuertes y el incienso que se produce en la región de Dhofar, en el sur.",
    // PS
    "Palestine refers to the Palestinian territories of the West Bank and the Gaza Strip, home to a population of around 5 million Palestinians. The region has deep historical and religious significance to Judaism, Christianity, and Islam — Jerusalem contains some of the most sacred sites for all three faiths. The Palestinian Authority, established following the 1993 Oslo Accords, exercises limited self-governance in parts of the West Bank.":
      "Palestina designa los territorios palestinos de Cisjordania y la Franja de Gaza, donde viven unos 5 millones de palestinos. La región tiene un profundo significado histórico y religioso para el judaísmo, el cristianismo y el islam: en Jerusalén están algunos de los lugares más sagrados de las tres religiones. La Autoridad Nacional Palestina, creada tras los Acuerdos de Oslo de 1993, ejerce un autogobierno limitado en partes de Cisjordania.",
    // QA
    "Qatar is a small peninsula in the Persian Gulf with one of the world's highest per-capita incomes, driven by its enormous natural gas reserves — the world's third-largest. It is home to Al Jazeera, one of the world's most widely watched international news networks, launched in 1996. Qatar hosted the 2022 FIFA World Cup, becoming the first Arab and Muslim-majority country to host the tournament, a milestone of major cultural significance.":
      "Catar es una pequeña península del golfo Pérsico con una de las rentas per cápita más altas del mundo, gracias a sus enormes reservas de gas natural, las terceras mayores del mundo. Allí tiene su sede Al Jazeera, una de las cadenas de noticias internacionales más vistas del mundo, que nació en 1996. Catar fue el anfitrión del Mundial de la FIFA de 2022 y se convirtió en el primer país árabe y de mayoría musulmana en organizar el torneo, un hito de gran importancia cultural.",
    // SA
    "Saudi Arabia is the largest country in the Middle East and the birthplace of Islam, home to its two holiest cities — Mecca and Medina — which together receive millions of Muslim pilgrims every year for the Hajj and Umrah. The country holds the world's second-largest proven oil reserves and is the world's largest oil exporter, making it a central player in global energy markets. Saudi Arabia is governed as an absolute monarchy by the Al Saud royal family and is undergoing significant social and economic reform.":
      "Arabia Saudita es el país más grande de Oriente Medio y la cuna del islam, con sus dos ciudades más sagradas, La Meca y Medina, que reciben cada año a millones de peregrinos musulmanes durante el hach y la umra. El país tiene las segundas mayores reservas probadas de petróleo del mundo y es el mayor exportador de petróleo del planeta, lo que lo convierte en un actor central de los mercados energéticos mundiales. Arabia Saudita es una monarquía absoluta gobernada por la familia real Al Saud y vive importantes reformas sociales y económicas.",
    // SY
    "Syria is one of the oldest inhabited regions in the world, home to some of humanity's earliest permanent settlements, and Damascus is often cited as the world's oldest continuously inhabited city. The country has extraordinary historical heritage, including the ancient cities of Aleppo, Palmyra, and Bosra, all UNESCO World Heritage Sites. Syria experienced a devastating civil war from 2011 until the fall of Bashar al-Assad in December 2024, which caused immense destruction to its people and to irreplaceable archaeological sites.":
      "Siria es una de las regiones habitadas más antiguas del mundo, con algunos de los primeros asentamientos permanentes de la humanidad, y a menudo se dice que Damasco es la ciudad habitada sin interrupción más antigua del mundo. El país tiene un patrimonio histórico extraordinario, con antiguas ciudades como Alepo, Palmira y Bosra, todas Patrimonio de la Humanidad de la UNESCO. Siria sufrió una devastadora guerra civil desde 2011 hasta la caída de Bashar al Asad en diciembre de 2024, que causó una destrucción inmensa a su población y a yacimientos arqueológicos irreemplazables.",
    // TR
    "Turkey is a transcontinental country bridging Europe and Asia, with most of its territory on the Anatolian Peninsula. Istanbul, its largest city, was historically known as Constantinople and served as the imperial capital of both the Byzantine and Ottoman Empires for over a millennium. Turkey is home to extraordinary natural and archaeological wonders including Cappadocia's surreal rock formations, the ancient Greek city of Ephesus, and the Hagia Sophia.":
      "Turquía es un país transcontinental que une Europa y Asia, con la mayor parte de su territorio en la península de Anatolia. Estambul, su ciudad más grande, antiguamente se llamaba Constantinopla y fue la capital imperial del Imperio bizantino y del otomano durante más de mil años. Turquía tiene maravillas naturales y arqueológicas extraordinarias, como las surrealistas formaciones rocosas de Capadocia, la antigua ciudad griega de Éfeso y Santa Sofía.",
    // AE
    "The United Arab Emirates is a federation of seven emirates on the southeastern Arabian Peninsula that has transformed from a collection of small fishing and pearl-diving communities into one of the world's wealthiest nations in barely five decades, driven by oil revenues and economic diversification. Dubai is home to the Burj Khalifa, the world's tallest building, and has become a global hub for aviation, finance, tourism, and international business. Abu Dhabi, the capital emirate, holds the majority of the federation's oil wealth.":
      "Los Emiratos Árabes Unidos son una federación de siete emiratos del sureste de la península arábiga que, en apenas cinco décadas, han pasado de ser un conjunto de pequeñas comunidades de pescadores y buscadores de perlas a uno de los países más ricos del mundo, gracias a los ingresos del petróleo y a la diversificación de su economía. En Dubái está el Burj Khalifa, el edificio más alto del mundo, y la ciudad se ha convertido en un centro mundial de la aviación, las finanzas, el turismo y los negocios internacionales. Abu Dabi, el emirato de la capital, tiene la mayor parte de la riqueza petrolera de la federación.",
    // YE
    "Yemen is located at the southern tip of the Arabian Peninsula where the Red Sea meets the Gulf of Aden, and is home to some of the Arabian Peninsula's oldest human settlements. The ancient city of Sana'a, the capital, features distinctive tower houses decorated with geometric plasterwork and is a UNESCO World Heritage Site. Yemen is one of the Arab world's poorest nations and the island of Socotra — part of Yemen — is sometimes called the 'Galápagos of the Indian Ocean' for its extraordinary endemic biodiversity.":
      "Yemen está en el extremo sur de la península arábiga, donde el mar Rojo se une con el golfo de Adén, y alberga algunos de los asentamientos humanos más antiguos de la península. La antigua ciudad de Saná, la capital, tiene características casas torre decoradas con yeserías geométricas y es Patrimonio de la Humanidad de la UNESCO. Yemen es uno de los países más pobres del mundo árabe, y la isla de Socotra, que forma parte de Yemen, a veces se llama “las Galápagos del océano Índico” por su extraordinaria biodiversidad endémica.",
    // AG
    "Antigua and Barbuda is a twin-island Caribbean nation said to have 365 beaches — one for each day of the year — and for hosting Antigua Sailing Week, one of the world's most celebrated regattas. The island of Antigua was a major British Royal Navy base in the 18th century, with English Harbour preserving the historic dockyard where Admiral Horatio Nelson was stationed. The country gained independence from Britain in 1981.":
      "Antigua y Barbuda es un país caribeño de dos islas del que se dice que tiene 365 playas, una para cada día del año, y que acoge la Antigua Sailing Week, una de las regatas más célebres del mundo. En el siglo XVIII, la isla de Antigua fue una importante base de la Marina Real británica, y en English Harbour se conserva el histórico astillero donde estuvo destinado el almirante Horatio Nelson. El país se independizó del Reino Unido en 1981.",
    // AR
    "Argentina is the second-largest country in South America, stretching from the subtropical north down to sub-Antarctic Patagonia and Tierra del Fuego. Buenos Aires, the capital, is a cosmopolitan city strongly influenced by European immigration and known for its tango music and dance, vibrant cultural scene, and world-class restaurants. Argentina has won the FIFA World Cup three times and produced celebrated writers including Jorge Luis Borges.":
      "Argentina es el segundo país más grande de América del Sur y se extiende desde el norte subtropical hasta la Patagonia subantártica y Tierra del Fuego. Buenos Aires, la capital, es una ciudad cosmopolita con una fuerte influencia de la inmigración europea, conocida por el tango (su música y su baile), su animada vida cultural y sus restaurantes de primer nivel. Argentina ha ganado tres veces la Copa Mundial de la FIFA y ha dado escritores célebres como Jorge Luis Borges.",
    // BS
    "The Bahamas is an archipelago of about 700 islands and 2,400 cays in the Atlantic Ocean north of Cuba, and is the site of Christopher Columbus's first landfall in the Americas on October 12, 1492. Today the Bahamas is one of the Caribbean's most prosperous nations, with tourism and offshore financial services as its main economic pillars. Its turquoise waters, coral reefs, and marine life make it a world-class scuba diving and sailing destination.":
      "Las Bahamas son un archipiélago de unas 700 islas y 2400 cayos en el océano Atlántico, al norte de Cuba, y allí tocó tierra por primera vez Cristóbal Colón en América, el 12 de octubre de 1492. Hoy son uno de los países más prósperos del Caribe, con el turismo y los servicios financieros extraterritoriales como principales pilares de su economía. Sus aguas turquesa, sus arrecifes de coral y su vida marina las convierten en un destino de primer nivel para el buceo y la navegación a vela.",
    // BB
    "Barbados is the easternmost island in the Caribbean and is widely credited as the birthplace of rum — production from molasses began on Barbadian sugar plantations in the 17th century. The island was continuously under British rule from 1625 until independence in 1966, making it one of the most stable British colonial territories. In 2021, Barbados transitioned from a constitutional monarchy to a republic, with Rihanna — its most famous daughter — named a National Hero.":
      "Barbados es la isla más oriental del Caribe y se la suele considerar la cuna del ron: su producción a partir de melaza empezó en las plantaciones de azúcar de la isla en el siglo XVII. La isla estuvo bajo dominio británico sin interrupción desde 1625 hasta su independencia en 1966, lo que la convierte en uno de los territorios coloniales británicos más estables. En 2021, Barbados pasó de ser una monarquía constitucional a una república, y Rihanna, su hija más famosa, fue nombrada Heroína Nacional.",
    // BZ
    "Belize is the only Central American country with English as its official language and has extraordinary natural and cultural heritage. The Mesoamerican Barrier Reef, the second-longest coral reef in the world, runs along its entire Caribbean coastline. Belize also contains a remarkable concentration of ancient Maya sites scattered throughout its jungles, including the great city of Caracol, and gained independence from Britain (as British Honduras) in 1981.":
      "Belice es el único país de América Central con el inglés como lengua oficial y tiene un extraordinario patrimonio natural y cultural. El Sistema Arrecifal Mesoamericano, el segundo arrecife de coral más largo del mundo, recorre toda su costa caribeña. Belice tiene además una notable concentración de antiguos sitios mayas repartidos por sus selvas, como la gran ciudad de Caracol, y se independizó del Reino Unido (con el nombre de Honduras Británica) en 1981.",
    // BO
    "Bolivia is a landlocked South American country with one of the world's highest and most isolated seats of government — La Paz, the administrative capital, sits at over 3,600 meters above sea level. The country has the world's largest salt flat, Salar de Uyuni (10,582 sq km), which becomes the world's largest natural mirror when flooded with a thin film of water. Bolivia also holds the world's largest known lithium resources, a metal critical for electric vehicle batteries.":
      "Bolivia es un país sin salida al mar de América del Sur con una de las sedes de gobierno más altas y aisladas del mundo: La Paz, la capital administrativa, está a más de 3600 metros sobre el nivel del mar. El país tiene el mayor salar del mundo, el salar de Uyuni (10\u00a0582 km²), que se convierte en el espejo natural más grande del mundo cuando lo cubre una fina capa de agua. Bolivia tiene también los mayores recursos de litio conocidos del mundo, un metal clave para las baterías de los vehículos eléctricos.",
    // BR
    "Brazil is the largest country in South America and the fifth-largest in the world, home to the Amazon Rainforest — the world's largest tropical rainforest — which contains roughly 10% of all species on Earth. Brazil has one of the world's most diverse populations, shaped by Indigenous, African, Portuguese, and subsequent immigrant heritage from around the world. It is renowned for its Carnival festival, passionate football culture, and the music genres of samba and bossa nova.":
      "Brasil es el país más grande de América del Sur y el quinto del mundo, y alberga la selva amazónica, la mayor selva tropical del mundo, con cerca del 10\u00a0% de todas las especies de la Tierra. Brasil tiene una de las poblaciones más diversas del mundo, marcada por la herencia indígena, africana y portuguesa y por inmigrantes llegados después de todo el mundo. Es famoso por su carnaval, su pasión por el fútbol y la samba y la bossa nova.",
    // CA
    "Canada is the second-largest country in the world by total area, spanning six time zones from the Atlantic to the Pacific to the Arctic Ocean. It is a bilingual nation with English and French as official languages, reflecting its complex colonial history and the distinct heritage of its Francophone population, particularly in Quebec. Canada is known for its vast and diverse natural landscapes, multicultural cities, and a universal healthcare system.":
      "Canadá es el segundo país más grande del mundo por superficie total y abarca seis husos horarios, del Atlántico al Pacífico y al océano Ártico. Es un país bilingüe, con el inglés y el francés como lenguas oficiales, reflejo de su compleja historia colonial y del legado propio de su población francófona, sobre todo en Quebec. Canadá es conocido por sus inmensos y variados paisajes naturales, sus ciudades multiculturales y un sistema de salud universal.",
    // CL
    "Chile is a long, narrow country stretching approximately 4,300 kilometers along South America's western coast, from the world's driest non-polar desert in the north to Patagonian glaciers and Cape Horn in the south. The Atacama Desert in northern Chile is so dry that in some areas no rainfall has ever been recorded. Easter Island (Rapa Nui), famous for its mysterious moai statues carved by the Rapa Nui people, is a Chilean Pacific territory.":
      "Chile es un país largo y estrecho que se extiende unos 4300 kilómetros por la costa occidental de América del Sur, desde el desierto no polar más seco del mundo, en el norte, hasta los glaciares de la Patagonia y el cabo de Hornos, en el sur. El desierto de Atacama, en el norte de Chile, es tan seco que en algunas zonas nunca se ha registrado lluvia. La isla de Pascua (Rapa Nui), famosa por los misteriosos moáis que talló el pueblo rapanui, es un territorio chileno en el Pacífico.",
    // CO
    "Colombia is the only South American country with coastlines on both the Caribbean Sea and the Pacific Ocean, situated in the continent's northwestern corner. It is the world's top producer of emeralds and also produces significant coal, oil, and the world-famous Colombian coffee. Colombia has more bird species (over 1,900) than any other country on Earth, making it a premier destination for birdwatchers.":
      "Colombia es el único país de América del Sur con costas en el mar Caribe y en el océano Pacífico, situado en el extremo noroeste del continente. Es el primer productor mundial de esmeraldas y produce también mucho carbón, petróleo y el café colombiano, famoso en todo el mundo. Colombia tiene más especies de aves (más de 1900) que cualquier otro país de la Tierra, lo que la convierte en un destino privilegiado para observar aves.",
    // CR
    "Costa Rica is a Central American country celebrated for its pioneering environmental policies and extraordinary biodiversity, protecting more than 25% of its territory in national parks, wildlife refuges, and biological reserves. It abolished its military in 1948 and has since channeled resources into education and healthcare. Costa Rica generates the vast majority of its electricity from renewable sources, primarily hydropower, wind, and geothermal energy from its chain of active volcanoes.":
      "Costa Rica es un país de América Central famoso por sus políticas ambientales pioneras y su extraordinaria biodiversidad: protege más del 25\u00a0% de su territorio en parques nacionales, refugios de vida silvestre y reservas biológicas. Abolió su ejército en 1948 y desde entonces ha dedicado esos recursos a la educación y la salud. Costa Rica genera la inmensa mayoría de su electricidad con fuentes renovables, sobre todo la hidráulica, la eólica y la geotérmica de su cadena de volcanes activos.",
    // CU
    "Cuba is the largest island in the Caribbean Sea, known internationally for its preserved classic American cars from the 1950s, hand-rolled cigars, rum, and vibrant music and dance traditions including salsa, son cubano, and mambo. The country has been governed by a communist government since the Cuban Revolution of 1959. Despite economic challenges, Cuba has an unusually high number of doctors per capita and has developed a significant pharmaceutical and medical biotechnology sector.":
      "Cuba es la isla más grande del mar Caribe, conocida en todo el mundo por sus automóviles clásicos estadounidenses de los años cincuenta, sus puros enrollados a mano, el ron y sus vibrantes tradiciones de música y baile, como la salsa, el son cubano y el mambo. El país tiene un gobierno comunista desde la Revolución cubana de 1959. Pese a sus dificultades económicas, Cuba tiene un número de médicos por habitante inusualmente alto y ha desarrollado un importante sector farmacéutico y de biotecnología médica.",
    // DM
    "Dominica is known as the 'Nature Isle of the Caribbean' for its lush, volcanic landscape, hot springs, and some of the last well-preserved primary rainforest in the Eastern Caribbean. Not to be confused with the Dominican Republic, Dominica is home to the Kalinago people — descendants of the island's pre-Columbian inhabitants — who maintain their own territory on the island's eastern coast. The island has a growing eco-tourism industry.":
      "Dominica es conocida como “la isla natural del Caribe” por su exuberante paisaje volcánico, sus aguas termales y algunas de las últimas selvas primarias bien conservadas del Caribe oriental. Dominica, que no hay que confundir con la República Dominicana, es el hogar del pueblo kalinago, descendiente de los habitantes precolombinos de la isla, que conserva su propio territorio en la costa este. La isla tiene una creciente industria de ecoturismo.",
    // DO
    "The Dominican Republic shares the island of Hispaniola with Haiti and its capital, Santo Domingo, founded by Bartholomew Columbus in 1496, is the oldest continuously inhabited European settlement in the Americas. It is the most visited country in the Caribbean, with large resort areas along its northern and eastern coasts. Santo Domingo is home to the Cathedral of Santa María la Menor (1512), the oldest cathedral in the Americas.":
      "La República Dominicana comparte la isla de La Española con Haití, y su capital, Santo Domingo, fundada por Bartolomé Colón en 1496, es el asentamiento europeo habitado sin interrupción más antiguo de América. Es el país más visitado del Caribe, con grandes zonas turísticas en sus costas norte y este. En Santo Domingo está la catedral de Santa María la Menor (1512), la catedral más antigua de América.",
    // EC
    "Ecuador is a small country on South America's northwestern coast named after the equator that runs through its territory. It is considered one of the world's most biodiverse countries by land area, and the Galápagos Islands — an Ecuadorian archipelago 1,000 kilometers offshore — are where Charles Darwin developed key insights that led to his theory of natural selection. Ecuador was the first country to enshrine the legal rights of nature in its national constitution, in 2008.":
      "Ecuador es un pequeño país de la costa noroeste de América del Sur que debe su nombre a la línea del ecuador, que atraviesa su territorio. Se considera uno de los países con más biodiversidad del mundo en relación con su superficie, y en las islas Galápagos, un archipiélago ecuatoriano a 1000 kilómetros de la costa, Charles Darwin tuvo ideas clave que lo llevaron a su teoría de la selección natural. En 2008, Ecuador fue el primer país en reconocer los derechos de la naturaleza en su Constitución.",
    // SV
    "El Salvador is the smallest and most densely populated country in Central America and the only one without a Caribbean coastline. It is known for its surf culture along the Pacific coast, the ancient Maya village of Joya de Cerén (preserved by volcanic ash and called the 'Pompeii of the Americas'), and its chain of active volcanoes. El Salvador became the first country in the world to adopt Bitcoin as legal tender in 2021, though it dropped that status in 2025.":
      "El Salvador es el país más pequeño y más densamente poblado de América Central, y el único sin costa en el Caribe. Es conocido por su cultura del surf en la costa del Pacífico, la antigua aldea maya de Joya de Cerén (conservada bajo ceniza volcánica y llamada “la Pompeya de América”) y su cadena de volcanes activos. En 2021, El Salvador fue el primer país del mundo en adoptar el bitcóin como moneda de curso legal, aunque le retiró ese estatus en 2025.",
    // GD
    "Grenada, the 'Spice Isle,' is famous for its nutmeg and mace, along with cinnamon, cloves, and ginger. This small Caribbean island gained independence from Britain in 1974. St George's, the capital, with its horseshoe-shaped harbor ringed by colorful colonial buildings and overlooked by a French fort, is widely considered one of the most beautiful harbor towns in the Caribbean.":
      "Granada, la “isla de las especias”, es famosa por su nuez moscada y su macis, además de la canela, el clavo y el jengibre. Esta pequeña isla caribeña se independizó del Reino Unido en 1974. Saint George’s, la capital, con su puerto en forma de herradura rodeado de coloridos edificios coloniales y dominado por un fuerte francés, se considera uno de los puertos más bonitos del Caribe.",
    // GT
    "Guatemala is the most populous country in Central America and was the heartland of the ancient Maya civilization, which built cities with sophisticated astronomical observatories and developed one of the few fully developed writing systems in the pre-Columbian Americas. The Maya Long Count calendar, whose great cycle ended in December 2012, attracted global attention that year. The colonial capital Antigua Guatemala is a UNESCO World Heritage Site.":
      "Guatemala es el país más poblado de América Central y fue el corazón de la antigua civilización maya, que construyó ciudades con observatorios astronómicos avanzados y desarrolló uno de los pocos sistemas de escritura completos de la América precolombina. El calendario maya de cuenta larga, cuyo gran ciclo terminó en diciembre de 2012, atrajo la atención de todo el mundo ese año. La capital colonial, Antigua Guatemala, es Patrimonio de la Humanidad de la UNESCO.",
    // GY
    "Guyana is the only English-speaking country in South America, sharing borders with Venezuela, Brazil, and Suriname, and was formerly British Guiana before independence in 1966. More than 80% of its territory is covered by tropical rainforest, among the most intact in South America. The discovery of major offshore oil reserves in 2015 has made Guyana one of the world's fastest-growing economies.":
      "Guyana es el único país de América del Sur de habla inglesa; limita con Venezuela, Brasil y Surinam, y se llamaba Guayana Británica antes de su independencia en 1966. Más del 80\u00a0% de su territorio está cubierto de selva tropical, una de las mejor conservadas de América del Sur. El descubrimiento de grandes reservas de petróleo en el mar en 2015 ha convertido a Guyana en una de las economías de más rápido crecimiento del mundo.",
    // HT
    "Haiti occupies the western third of Hispaniola in the Caribbean and in 1804 became the first Black republic in the world and the first nation established through a successful slave revolt — the Haitian Revolution inspired abolitionists worldwide. Haiti has a rich culture deeply connected to West African traditions, with Haitian Creole spoken nationwide and Vodou practiced alongside Roman Catholicism. Despite significant challenges, it has a vibrant artistic tradition including internationally recognized painting and sculpture.":
      "Haití ocupa el tercio occidental de La Española, en el Caribe, y en 1804 se convirtió en la primera república negra del mundo y en el primer país nacido de una rebelión de esclavos victoriosa: la Revolución haitiana inspiró a los abolicionistas de todo el mundo. Haití tiene una rica cultura muy ligada a las tradiciones de África occidental, con el criollo haitiano hablado en todo el país y el vudú practicado junto al catolicismo. Pese a sus grandes dificultades, tiene una vibrante tradición artística, con pintura y escultura reconocidas en todo el mundo.",
    // HN
    "Honduras is a Central American country with coastlines on the Caribbean Sea and the Pacific, home to Copán — one of the most important archaeological sites of the ancient Maya, known for its elaborately carved stelae and hieroglyphic stairway. The Bay Islands off the Caribbean coast are renowned for scuba diving due to their position on the Mesoamerican Barrier Reef. Honduras is one of Central America's most biodiverse countries.":
      "Honduras es un país de América Central con costas en el mar Caribe y en el Pacífico, donde está Copán, uno de los sitios arqueológicos más importantes de los antiguos mayas, conocido por sus estelas finamente talladas y su escalinata jeroglífica. Las islas de la Bahía, frente a la costa caribeña, son famosas para el buceo por estar sobre el Sistema Arrecifal Mesoamericano. Honduras es uno de los países con más biodiversidad de América Central.",
    // JM
    "Jamaica is a small Caribbean island that has had a cultural influence on the world far exceeding its size. It is the birthplace of reggae music, popularized globally by Bob Marley, and of Rastafarianism. Jamaica has produced some of history's greatest sprinters, including Usain Bolt who set world records at the 2009 World Championships, and gained independence from Britain in 1962. The island is known for its Blue Mountains, vibrant markets, and jerk cuisine.":
      "Jamaica es una pequeña isla del Caribe cuya influencia cultural en el mundo supera con creces su tamaño. Es la cuna del reggae, que Bob Marley hizo popular en todo el mundo, y del rastafarismo. Jamaica ha dado algunos de los mejores velocistas de la historia, como Usain Bolt, que batió récords mundiales en el Mundial de Atletismo de 2009, y se independizó del Reino Unido en 1962. La isla es conocida por sus Montañas Azules, sus animados mercados y su cocina jerk.",
    // MX
    "Mexico is one of the world's largest countries by area, located in southern North America, and Mexico City — built on the ancient Aztec capital Tenochtitlan — is one of the Western Hemisphere's largest and most historic cities. Mexico was the center of major pre-Columbian civilizations including the Aztec Empire and the Maya, and today is the world's largest silver producer. Its culinary tradition has been recognized by UNESCO as Intangible Cultural Heritage of Humanity.":
      "México es uno de los países más grandes del mundo por superficie, situado en el sur de América del Norte, y la Ciudad de México, construida sobre Tenochtitlan, la antigua capital azteca, es una de las ciudades más grandes e históricas del hemisferio occidental. México fue el centro de grandes civilizaciones precolombinas, como el Imperio azteca y los mayas, y hoy es el mayor productor de plata del mundo. Su tradición culinaria ha sido reconocida por la UNESCO como Patrimonio Cultural Inmaterial de la Humanidad.",
    // NI
    "Nicaragua is the largest country in Central America by area, known as the 'Land of Lakes and Volcanoes' for its dramatic landscape. Lake Nicaragua is famous for its bull sharks, which swim up the San Juan River from the Caribbean Sea, leaping its rapids like salmon. Nicaragua gained independence from Spain in 1821 and was the site of significant revolutionary conflict in the late 1970s and 1980s.":
      "Nicaragua es el país más grande de América Central por superficie, conocido como “la tierra de lagos y volcanes” por su espectacular paisaje. El lago de Nicaragua es famoso por sus tiburones toro, que suben desde el mar Caribe por el río San Juan y saltan sus rápidos como salmones. Nicaragua se independizó de España en 1821 y fue escenario de importantes conflictos revolucionarios a finales de la década de 1970 y en la de 1980.",
    // PA
    "Panama is located at the narrow isthmus connecting North and South America and is home to the Panama Canal, one of the world's most important engineering achievements, connecting the Pacific and Atlantic Oceans and handling around 5% of global trade. The canal was completed in 1914 and transferred to Panamanian sovereignty in 1999. Panama has extraordinary biodiversity, with more bird species than the continental United States and Canada combined.":
      "Panamá está en el estrecho istmo que une América del Norte y América del Sur, y allí se encuentra el canal de Panamá, una de las obras de ingeniería más importantes del mundo, que une los océanos Pacífico y Atlántico y por el que pasa cerca del 5\u00a0% del comercio mundial. El canal se terminó en 1914 y pasó a soberanía panameña en 1999. Panamá tiene una biodiversidad extraordinaria, con más especies de aves que Estados Unidos continental y Canadá juntos.",
    // PY
    "Paraguay is a landlocked South American country bordered by Argentina, Brazil, and Bolivia, and is one of only two landlocked countries on the continent. Despite its landlocked status, it is a major electricity exporter from the Itaipú Dam, one of the world's largest hydroelectric power plants. Paraguay is notable for being the only country in the Americas where most of the population speaks an indigenous language, Guaraní, which is official alongside Spanish.":
      "Paraguay es un país sin salida al mar de América del Sur que limita con Argentina, Brasil y Bolivia, y uno de los dos únicos países del continente sin costa. Pese a ello, es un gran exportador de electricidad gracias a la represa de Itaipú, una de las mayores centrales hidroeléctricas del mundo. Paraguay destaca por ser el único país de América donde la mayoría de la población habla una lengua indígena, el guaraní, que es oficial junto con el español.",
    // PE
    "Peru is located in western South America and was the center of the Inca Empire, the largest empire in pre-Columbian America, which at its peak stretched from present-day Colombia to Chile. Machu Picchu, the 15th-century Inca citadel perched at 2,430 meters in the Andes, is one of the world's most visited and photographed archaeological sites. Peru has extraordinary ecological diversity spanning the Andes mountains, the Amazon jungle (covering over 60% of the country), and a coastal desert.":
      "Perú está en el oeste de América del Sur y fue el centro del Imperio inca, el mayor imperio de la América precolombina, que en su apogeo se extendía desde la actual Colombia hasta Chile. Machu Picchu, la ciudadela inca del siglo XV situada a 2430 metros en los Andes, es uno de los sitios arqueológicos más visitados y fotografiados del mundo. Perú tiene una diversidad ecológica extraordinaria, con la cordillera de los Andes, la selva amazónica (que cubre más del 60\u00a0% del país) y un desierto costero.",
    // KN
    "Saint Kitts and Nevis is the smallest sovereign state in the Western Hemisphere by both area and population, a twin-island Caribbean nation in the Lesser Antilles. Saint Kitts was Britain's first Caribbean colony, established in 1623, and served as the base for subsequent colonization of other islands. The country gained independence in 1983 and Brimstone Hill Fortress — a UNESCO World Heritage Site — stands as an impressive reminder of the colonial era.":
      "San Cristóbal y Nieves es el Estado soberano más pequeño del hemisferio occidental, tanto por superficie como por población, un país caribeño de dos islas en las Antillas Menores. San Cristóbal fue la primera colonia británica en el Caribe, fundada en 1623, y sirvió de base para colonizar después otras islas. El país se independizó en 1983, y la fortaleza de Brimstone Hill, Patrimonio de la Humanidad de la UNESCO, es un imponente recuerdo de la época colonial.",
    // LC
    "Saint Lucia is a Caribbean island nation sometimes called 'Helen of the West Indies' because it was fought over so intensely that it changed hands between Britain and France fourteen times. The Pitons — two dramatic volcanic spires rising from the sea on the island's southwestern coast — are a UNESCO World Heritage Site. Saint Lucia is known for its rum production, jazz festival, and one of the highest densities of Nobel Prize winners per capita of any country in the world.":
      "Santa Lucía es un país insular del Caribe al que a veces llaman “la Helena de las Antillas” porque fue tan disputada que pasó catorce veces de manos británicas a francesas y viceversa. Los Pitons, dos espectaculares picos volcánicos que se alzan desde el mar en la costa suroeste de la isla, son Patrimonio de la Humanidad de la UNESCO. Santa Lucía es conocida por su ron, su festival de jazz y por tener una de las mayores proporciones de premios Nobel por habitante del mundo.",
    // VC
    "Saint Vincent and the Grenadines is a Caribbean island nation consisting of the main island of Saint Vincent and 32 smaller Grenadine islands and cays. The Grenadines — including Bequia and the Tobago Cays — are among the Caribbean's most sought-after sailing destinations. Saint Vincent is home to La Soufrière, an active volcano that erupted dramatically in 2021, and is one of the Caribbean's leading producers of arrowroot.":
      "San Vicente y las Granadinas es un país insular del Caribe formado por la isla principal de San Vicente y 32 islas y cayos más pequeños de las Granadinas. Las Granadinas, entre ellas Bequia y los cayos Tobago, están entre los destinos de navegación a vela más buscados del Caribe. En San Vicente está La Soufrière, un volcán activo que tuvo una espectacular erupción en 2021, y el país es uno de los principales productores de arrurruz del Caribe.",
    // SR
    "Suriname is the smallest sovereign country in South America by area and the only South American country where Dutch is the official language, a legacy of its colonial history as Dutch Guiana. More than 90% of its territory is covered by tropical rainforest, one of the most intact such ecosystems in the world. Paramaribo, the capital, has a historic inner city of Dutch colonial wooden architecture that is a UNESCO World Heritage Site.":
      "Surinam es el país soberano más pequeño de América del Sur por superficie y el único del continente con el neerlandés como lengua oficial, herencia de su historia colonial como Guayana Neerlandesa. Más del 90\u00a0% de su territorio está cubierto de selva tropical, uno de los ecosistemas de este tipo mejor conservados del mundo. Paramaribo, la capital, tiene un centro histórico de arquitectura colonial neerlandesa de madera que es Patrimonio de la Humanidad de la UNESCO.",
    // TT
    "Trinidad and Tobago is a twin-island Caribbean nation just off the northeastern coast of Venezuela and is the birthplace of two distinctive cultural contributions. Trinidad is the origin of the steelpan, the national instrument developed in the 1930s and 1940s from oil drums. It is also the birthplace of Caribbean Carnival as it developed, with Trinidad's annual Carnival renowned worldwide for its elaborate masquerade bands and calypso and soca music.":
      "Trinidad y Tobago es un país caribeño de dos islas, muy cerca de la costa noreste de Venezuela, y la cuna de dos aportes culturales muy característicos. Trinidad es el origen del steelpan, el instrumento nacional, creado en las décadas de 1930 y 1940 a partir de bidones de petróleo. Es también la cuna del carnaval caribeño tal como se desarrolló, y el carnaval anual de Trinidad es famoso en todo el mundo por sus elaboradas comparsas de disfraces y por el calipso y la soca.",
    // US
    "The United States of America is the world's third- or fourth-largest country by area, depending on how it is measured, and the third-most-populous, a federal republic of 50 states that declared independence from Britain in 1776. It has been the world's largest economy for over a century and has dominated global political, military, and cultural influence in the modern era. The United States has made profound contributions to global science, technology, literature, music, and film, and hosts the world's most prestigious universities and research institutions.":
      "Estados Unidos de América es el tercer o cuarto país más grande del mundo por superficie, según cómo se mida, y el tercero más poblado: una república federal de 50 estados que declaró su independencia de Gran Bretaña en 1776. Desde hace más de un siglo es la mayor economía del mundo y en la era moderna ha dominado la influencia política, militar y cultural en el planeta. Estados Unidos ha hecho aportes profundos a la ciencia, la tecnología, la literatura, la música y el cine del mundo, y en él están las universidades e instituciones de investigación más prestigiosas del mundo.",
    // UY
    "Uruguay is the second-smallest country in South America and is regularly ranked among Latin America's most democratic, transparent, and socially progressive nations. It legalized same-sex marriage in 2013, three years after Argentina, and was the first country in the world to fully legalize recreational cannabis (2013). Uruguay has a strong tradition of public education dating to the 19th century and a high level of human development relative to its regional neighbors.":
      "Uruguay es el segundo país más pequeño de América del Sur y figura con regularidad entre los países más democráticos, transparentes y socialmente avanzados de América Latina. Legalizó el matrimonio entre personas del mismo sexo en 2013, tres años después que Argentina, y fue el primer país del mundo en legalizar por completo el cannabis recreativo (2013). Uruguay tiene una fuerte tradición de educación pública que se remonta al siglo XIX y un alto nivel de desarrollo humano en comparación con sus vecinos.",
    // VE
    "Venezuela is located on the northern coast of South America and has the world's largest proven oil reserves, though managing this wealth has been a central challenge throughout its modern history. The country is home to Angel Falls (Salto Ángel), the world's highest uninterrupted waterfall at 979 meters, located in the Canaima National Park in the tepui highlands. Venezuela has an extraordinary ecological range encompassing the Andes, the Orinoco River delta, Caribbean beaches, and the unique table-top tepui mountains.":
      "Venezuela está en la costa norte de América del Sur y tiene las mayores reservas probadas de petróleo del mundo, aunque gestionar esa riqueza ha sido un desafío central a lo largo de su historia moderna. En el país está el Salto Ángel, la cascada ininterrumpida más alta del mundo, con 979 metros, situada en el Parque Nacional Canaima, en la región de los tepuyes. Venezuela tiene una variedad ecológica extraordinaria, con los Andes, el delta del Orinoco, playas caribeñas y los singulares tepuyes, montañas de cima plana.",
    // AU
    "Australia is the world's sixth-largest country by area and the only nation that covers a whole continental mainland, a vast land with ecological diversity from tropical rainforests to scorching deserts to temperate forests. It is home to unique wildlife such as kangaroos, koalas and wombats, and to the platypus and echidnas, the world's only egg-laying mammals. The Great Barrier Reef, stretching 2,300 kilometers along the Queensland coast, is the world's largest coral reef system.":
      "Australia es el sexto país más grande del mundo por superficie y el único que ocupa todo un continente, una tierra inmensa con una diversidad ecológica que va de las selvas tropicales a los desiertos abrasadores y los bosques templados. Allí viven animales únicos, como los canguros, los koalas y los wombats, además del ornitorrinco y los equidnas, los únicos mamíferos del mundo que ponen huevos. La Gran Barrera de Coral, que se extiende 2300 kilómetros a lo largo de la costa de Queensland, es el mayor sistema de arrecifes de coral del mundo.",
    // FJ
    "Fiji is a South Pacific archipelago of more than 330 islands, of which about 110 are permanently inhabited, located northeast of New Zealand. The country is known for its crystal-clear lagoons, vibrant coral reefs, and a culture of warm hospitality centered around the greeting 'bula' (life, health, and happiness). Fiji has a diverse population of indigenous Fijians and Indo-Fijians descended from laborers brought by British colonial authorities, and has been independent since 1970.":
      "Fiyi es un archipiélago del Pacífico Sur de más de 330 islas, de las que unas 110 están habitadas de forma permanente, situado al noreste de Nueva Zelanda. El país es conocido por sus lagunas cristalinas, sus coloridos arrecifes de coral y una cultura de cálida hospitalidad que gira en torno al saludo “bula” (vida, salud y felicidad). Fiyi tiene una población diversa de fiyianos indígenas e indofiyianos, descendientes de trabajadores traídos por las autoridades coloniales británicas, y es independiente desde 1970.",
    // KI
    "Kiribati (pronounced 'Kiribas') is a Pacific island nation spanning three island groups across the central Pacific and is the world's only country to straddle all four hemispheres — north, south, east, and west. Its 32 atolls and one raised coral island are spread across an ocean area larger than India. Kiribati faces an existential threat from rising sea levels, with most of its land just one to two meters above sea level.":
      "Kiribati (que se pronuncia “Kiribas”) es un país insular formado por tres grupos de islas repartidos por el Pacífico central, y el único país del mundo que está en los cuatro hemisferios: norte, sur, este y oeste. Sus 32 atolones y una isla de coral elevada están repartidos por una superficie de océano mayor que India. Kiribati está amenazado en su propia existencia por la subida del nivel del mar, ya que la mayor parte de su tierra está apenas a uno o dos metros sobre el nivel del mar.",
    // MH
    "The Marshall Islands is an archipelago of 1,156 islands and islets in the central Pacific and was the site of multiple US nuclear weapons tests from 1946 to 1958, including the Castle Bravo test in 1954 — the largest US nuclear test ever conducted, more than 1,000 times the power of the Hiroshima bomb. The nation gained independence from US administration in 1986. Like Kiribati, the Marshall Islands faces a severe existential threat from rising sea levels.":
      "Las Islas Marshall son un archipiélago de 1156 islas e islotes del Pacífico central donde Estados Unidos hizo numerosas pruebas de armas nucleares entre 1946 y 1958, entre ellas la prueba Castle Bravo de 1954, la mayor prueba nuclear estadounidense de la historia, más de 1000 veces más potente que la bomba de Hiroshima. El país se independizó de la administración estadounidense en 1986. Como Kiribati, las Islas Marshall están gravemente amenazadas en su propia existencia por la subida del nivel del mar.",
    // FM
    "The Federated States of Micronesia is an island group of 607 islands in the western Pacific, organized into four states: Yap, Chuuk, Pohnpei, and Kosrae. The islands were administered by the United States under a UN Trusteeship until independence in 1986. Micronesia is celebrated for its extraordinary marine biodiversity, particularly the Japanese WWII wrecks in Chuuk Lagoon, which attract scuba divers from around the world.":
      "Los Estados Federados de Micronesia son un grupo de 607 islas del Pacífico occidental, organizado en cuatro estados: Yap, Chuuk, Pohnpei y Kosrae. Las islas estuvieron administradas por Estados Unidos en régimen de fideicomiso de la ONU hasta su independencia en 1986. Micronesia es famosa por su extraordinaria biodiversidad marina, en especial los pecios japoneses de la Segunda Guerra Mundial en la laguna de Chuuk, que atraen a buceadores de todo el mundo.",
    // NR
    "Nauru is the world's smallest island nation, a single oval-shaped island of just 21 square kilometers in the central Pacific, roughly halfway between Hawaii and Australia. In the 1970s, Nauru briefly had one of the world's highest per-capita incomes from phosphate mining, before deposits were exhausted and the island's interior left as a barren, strip-mined landscape. Today Nauru faces significant economic and environmental challenges and has one of the world's highest rates of obesity.":
      "Nauru es el país insular más pequeño del mundo, una sola isla ovalada de apenas 21 kilómetros cuadrados en el Pacífico central, más o menos a medio camino entre Hawái y Australia. En la década de 1970, Nauru tuvo durante un tiempo una de las rentas per cápita más altas del mundo gracias a la minería de fosfato, hasta que los yacimientos se agotaron y el interior de la isla quedó convertido en un paisaje árido arrasado por las minas a cielo abierto. Hoy Nauru afronta graves problemas económicos y ambientales y tiene una de las tasas de obesidad más altas del mundo.",
    // NZ
    "New Zealand is an island country in the southwestern Pacific known for its dramatic and diverse landscapes of fjords, mountains, volcanoes, beaches, and geothermal areas — landscapes that served as the filming location for the Lord of the Rings trilogy. In 1893 New Zealand became the first self-governing country in the world where all women could vote in parliamentary elections. The indigenous Māori culture, with its haka, whakairo (carving), and te reo Māori language, has a deep and growing influence on national identity.":
      "Nueva Zelanda es un país insular del suroeste del Pacífico conocido por sus espectaculares y variados paisajes de fiordos, montañas, volcanes, playas y zonas geotérmicas, que sirvieron de escenario para la trilogía de El Señor de los Anillos. En 1893, Nueva Zelanda se convirtió en el primer país autogobernado del mundo en el que todas las mujeres podían votar en las elecciones parlamentarias. La cultura indígena maorí, con su haka, el whakairo (la talla en madera) y la lengua te reo maorí, tiene una influencia profunda y creciente en la identidad nacional.",
    // PW
    "Palau is an archipelago of about 340 islands in the western Pacific, home to some of the world's most pristine marine ecosystems. Jellyfish Lake, where millions of golden jellyfish, with no predators to fend off, evolved stings too mild for people to notice, is one of Palau's most famous attractions. Palau gained independence from US administration in 1994 and has established some of the Pacific's strictest marine protection zones.":
      "Palaos es un archipiélago de unas 340 islas del Pacífico occidental, con algunos de los ecosistemas marinos mejor conservados del mundo. El lago de las Medusas, donde millones de medusas doradas, sin depredadores de los que defenderse, desarrollaron picaduras tan suaves que las personas ni las notan, es una de las atracciones más famosas de Palaos. Palaos se independizó de la administración estadounidense en 1994 y ha creado algunas de las zonas de protección marina más estrictas del Pacífico.",
    // PG
    "Papua New Guinea occupies the eastern half of the island of New Guinea and is one of the world's most linguistically diverse countries, with over 800 languages spoken by a population of about 10 million — more languages than any other country on Earth. The country has extraordinary biodiversity with large areas of intact tropical rainforest and species found nowhere else. Papua New Guinea achieved independence from Australian administration in 1975.":
      "Papúa Nueva Guinea ocupa la mitad oriental de la isla de Nueva Guinea y es uno de los países con mayor diversidad lingüística del mundo: en él se hablan más de 800 lenguas, con una población de unos 10 millones de personas, más lenguas que en ningún otro país de la Tierra. El país tiene una biodiversidad extraordinaria, con grandes extensiones de selva tropical virgen y especies que no existen en ningún otro lugar. Papúa Nueva Guinea se independizó de la administración australiana en 1975.",
    // WS
    "Samoa is a Polynesian island nation in the South Pacific consisting of two main islands and several smaller ones. It was the first Pacific Island country to gain independence, in 1962. Samoan culture is deeply centered on fa'a Samoa (the Samoan way), which emphasizes community, family, and respect for elders. In 2011, Samoa shifted its position relative to the International Date Line to better align its trading week with Australia and New Zealand.":
      "Samoa es un país insular polinesio del Pacífico Sur formado por dos islas principales y varias más pequeñas. Fue el primer país de las islas del Pacífico en independizarse, en 1962. La cultura samoana gira en torno al fa’a Samoa (“el modo samoano”), que da gran importancia a la comunidad, la familia y el respeto a los mayores. En 2011, Samoa cambió su posición respecto a la línea internacional de cambio de fecha para que su semana comercial coincidiera mejor con la de Australia y Nueva Zelanda.",
    // SB
    "The Solomon Islands is an archipelago of nearly 1,000 islands in the southwestern Pacific and was the site of some of the Pacific War's most strategically significant battles during World War II, particularly the Guadalcanal campaign of 1942-43. The islands have extraordinary marine biodiversity with some of the healthiest coral reefs in the Pacific. The Solomon Islands gained independence from Britain in 1978.":
      "Las Islas Salomón son un archipiélago de casi 1000 islas del suroeste del Pacífico donde se libraron algunas de las batallas más importantes de la guerra del Pacífico en la Segunda Guerra Mundial, sobre todo la campaña de Guadalcanal de 1942-1943. Las islas tienen una biodiversidad marina extraordinaria, con algunos de los arrecifes de coral más sanos del Pacífico. Las Islas Salomón se independizaron del Reino Unido en 1978.",
    // TO
    "Tonga is an archipelago kingdom of 171 islands in the South Pacific and the only indigenous monarchy left in the Pacific islands. It is the only Pacific nation never to have been fully colonized by a European power, maintaining sovereignty throughout the 19th century under the Tupou dynasty. Tongan culture has a passionate sporting tradition, particularly in rugby union, with the national team competing regularly in Rugby World Cups despite a population of only about 100,000.":
      "Tonga es un reino archipiélago de 171 islas del Pacífico Sur y la única monarquía indígena que queda en las islas del Pacífico. Es el único país del Pacífico que nunca fue colonizado por completo por una potencia europea, ya que mantuvo su soberanía durante todo el siglo XIX bajo la dinastía Tupou. La cultura tongana vive el deporte con pasión, sobre todo el rugby, y su selección participa con regularidad en los Mundiales de Rugby pese a tener solo unos 100\u00a0000 habitantes.",
    // TV
    "Tuvalu is one of the world's smallest, most remote, and most threatened nations — a Polynesian island group in the central Pacific with a highest point of just 4.6 meters above sea level. The country faces an existential threat from rising sea levels caused by climate change, with much of its land at risk of flooding and saltwater intrusion. Tuvalu licenses its highly sought-after '.tv' internet domain extension for significant revenue, providing crucial income for this tiny nation.":
      "Tuvalu es uno de los países más pequeños, remotos y amenazados del mundo: un grupo de islas polinesias del Pacífico central cuyo punto más alto está a solo 4,6 metros sobre el nivel del mar. El país está amenazado en su propia existencia por la subida del nivel del mar causada por el cambio climático, y gran parte de su tierra corre el riesgo de inundarse y de que entre agua salada. Tuvalu cede bajo licencia su codiciado dominio de internet “.tv” a cambio de importantes ingresos, una fuente de dinero vital para este diminuto país.",
    // VU
    "Vanuatu is an archipelago of about 80 islands in the southwestern Pacific that gained independence from joint British-French colonial administration in 1980. It is notable for its extraordinary linguistic diversity — over 100 distinct local languages are spoken by a population of only about 300,000, giving it the world's highest concentration of languages per capita. Vanuatu is home to some of the world's most accessible active volcanoes, including Mount Yasur on Tanna island, where visitors can walk to the crater rim.":
      "Vanuatu es un archipiélago de unas 80 islas del suroeste del Pacífico que se independizó en 1980 de la administración colonial conjunta británica y francesa. Destaca por su extraordinaria diversidad lingüística: más de 100 lenguas locales distintas para una población de solo unos 300\u00a0000 habitantes, la mayor concentración de lenguas por habitante del mundo. En Vanuatu están algunos de los volcanes activos más accesibles del mundo, como el monte Yasur, en la isla de Tanna, donde los visitantes pueden caminar hasta el borde del cráter.",

    // ── World Cup 2026: the teams without a Codex overview (data/worldCup2026.ts WC_BLURB) ──
    // gb-eng
    "England is the largest nation of the United Kingdom and the birthplace of modern football, codifying the game's first laws in 1863. The Three Lions' sole World Cup triumph came on home soil in 1966, and they remain one of the sport's most-watched sides.":
      "Inglaterra es la nación más grande del Reino Unido y la cuna del fútbol moderno: allí se fijaron las primeras reglas del juego en 1863. El único Mundial de los Tres Leones llegó en casa, en 1966, y siguen siendo una de las selecciones más seguidas del mundo.",
    // gb-sct
    "Scotland, the northern nation of the United Kingdom, is famed for its highlands, lochs and tartan heritage. Its football team is one of the oldest in the world, having contested the very first international match in 1872 — and reaches the 2026 finals after a long absence.":
      "Escocia, la nación del norte del Reino Unido, es famosa por sus Tierras Altas, sus lagos (lochs) y su tradición del tartán. Su selección de fútbol es una de las más antiguas del mundo: jugó el primer partido internacional de la historia, en 1872, y llega a la fase final del Mundial 2026 tras una larga ausencia.",
    // CW
    "Curaçao is a Dutch Caribbean island off the coast of Venezuela, known for the pastel waterfront of UNESCO-listed Willemstad, its coral reefs and the namesake blue liqueur. The 2026 World Cup is its first ever — among the smallest nations by population to qualify.":
      "Curazao es una isla neerlandesa del Caribe frente a la costa de Venezuela, conocida por el paseo marítimo de tonos pastel de Willemstad, Patrimonio de la Humanidad de la UNESCO, por sus arrecifes de coral y por el licor azul que lleva su nombre. El Mundial 2026 es el primero de su historia: es uno de los países menos poblados que se han clasificado nunca.",

    // ── Flag News sources: the outlets' names stay as published; only our
    //    own words in a label are translated (its language, "the bill"). ──
    "AP (via WJLA)": "AP (vía WJLA)",
    "Alwihda Info (French)": "Alwihda Info (en francés)",
    "Banque des Territoires (French)": "Banque des Territoires (en francés)",
    "Constitutional Declaration, Article 6": "Declaración Constitucional, artículo 6",
    "El Heraldo (Spanish)": "El Heraldo",
    "El Heraldo: the September 2026 bill (Spanish)": "El Heraldo: el proyecto de ley de septiembre de 2026",
    "Estrategia y Negocios (Spanish)": "Estrategia y Negocios",
    "French Senate: the bill (French)": "Senado de Francia: el proyecto de ley (en francés)",
    "La Prensa (Spanish)": "La Prensa",
    "Le360 Afrique (French)": "Le360 Afrique (en francés)",

    // ── Flag News (data/flagNews.ts): headline, story, captions and alt texts ──
    // Spanish headline style: short, present tense. Alt texts include the ones
    // flagNews.ts builds ("Flag of <place>, <label>") when a story names none.
    // north-korea-2026
    "North Korea makes its flag shorter":
      "Corea del Norte acorta su bandera",
    "North Korea's flag is now 1 by 1.65 instead of 1 by 2, the first change to its shape since 1948. The new ratio is in Article 166 of North Korea's revised constitution, which came to light on November 13 when the state website Naenara published the text. The red star, the white disc and the stripes stay, though NK News noticed the white stripes are a little wider.":
      "La bandera de Corea del Norte mide ahora 1 por 1,65 en lugar de 1 por 2, el primer cambio en su forma desde 1948. La nueva proporción figura en el artículo 166 de la Constitución reformada de Corea del Norte, que salió a la luz el 13 de noviembre, cuando el sitio web estatal Naenara publicó el texto. La estrella roja, el disco blanco y las franjas se mantienen, aunque NK News notó que las franjas blancas son un poco más anchas.",
    "Before (1:2)":
      "Antes (1:2)",
    "Now (1:1.65)":
      "Ahora (1:1,65)",
    "North Korea's flag before 2026, twice as wide as it is tall":
      "Bandera de Corea del Norte antes de 2026, el doble de ancha que de alta",
    "North Korea's flag from 2026, 1.65 times as wide as it is tall":
      "Bandera de Corea del Norte desde 2026, 1,65 veces más ancha que alta",
    // new-caledonia-2026
    "No flag of its own for New Caledonia yet":
      "Nueva Caledonia sigue sin bandera propia",
    "France's National Assembly threw out the bill for a \"State of New Caledonia\" on April 2, 2026, by 190 votes to 107. The plan, from the Bougival agreement of July 2025, would have let New Caledonia's Congress choose its own identity signs, such as a flag. New Caledonia stays a French territory, not a country: the French tricolor is its only official flag, and most towns also fly the Kanak (FLNKS) flag beside it.":
      "La Asamblea Nacional de Francia rechazó el 2 de abril de 2026, por 190 votos contra 107, el proyecto de ley de un “Estado de Nueva Caledonia”. El plan, surgido del acuerdo de Bougival de julio de 2025, habría permitido al Congreso de Nueva Caledonia elegir sus propios signos de identidad, como una bandera. Nueva Caledonia sigue siendo un territorio francés, no un país: la tricolor francesa es su única bandera oficial, y la mayoría de los municipios izan también a su lado la bandera canaca (del FLNKS).",
    "Official flag":
      "Bandera oficial",
    "Flown beside it":
      "Ondea a su lado",
    "The French tricolor, New Caledonia's official flag":
      "La tricolor francesa, bandera oficial de Nueva Caledonia",
    "The Kanak (FLNKS) flag, flown beside the French flag in New Caledonia":
      "La bandera canaca (FLNKS), que ondea junto a la francesa en Nueva Caledonia",
    // honduras-2026
    "Honduras goes back to navy blue":
      "Honduras vuelve al azul marino",
    "Honduras's new Congress brought back the navy blue flag at its first session on January 25, 2026, ending four years of turquoise. The ruling National Party had promised the change. It isn't in the law yet: the 1949 decree that describes the flag still says turquoise, and a bill to make the darker blue official was filed in September 2026.":
      "El nuevo Congreso de Honduras recuperó la bandera azul marino en su primera sesión, el 25 de enero de 2026, y puso fin a cuatro años de turquesa. El Partido Nacional, en el poder, había prometido el cambio. Todavía no está en la ley: el decreto de 1949 que describe la bandera sigue diciendo turquesa, y en septiembre de 2026 se presentó un proyecto de ley para hacer oficial el azul más oscuro.",
    "Turquoise, 2022–2026":
      "Turquesa, 2022-2026",
    "Navy, from 2026":
      "Azul marino, desde 2026",
    "Flag of Honduras, turquoise, 2022–2026":
      "Bandera de Honduras en turquesa, 2022-2026",
    "Flag of Honduras, navy, from 2026":
      "Bandera de Honduras en azul marino, desde 2026",
    // syria-2025
    "Syria's three-star flag becomes official":
      "Siria oficializa su bandera de tres estrellas",
    "Syria's constitutional declaration of March 13, 2025, made the green, white and black flag with three red stars the national flag. Syrians had flown it since Bashar al-Assad's government fell on December 8, 2024, in place of the red, white and black flag with two green stars. It is the flag Syria used before 1963, which the 2011 uprising took up.":
      "La declaración constitucional de Siria del 13 de marzo de 2025 convirtió en bandera nacional la bandera verde, blanca y negra con tres estrellas rojas. Los sirios la ondeaban desde la caída del gobierno de Bashar al Asad, el 8 de diciembre de 2024, en lugar de la bandera roja, blanca y negra con dos estrellas verdes. Es la bandera que Siria usaba antes de 1963 y que adoptó el levantamiento de 2011.",
    "Flag of Syria, before":
      "Bandera de Siria, antes",
    "Flag of Syria, after":
      "Bandera de Siria, después",
    // illinois-2025
    "Illinois votes to keep its flag":
      "Illinois vota por mantener su bandera",
    "Illinois held a public vote on 13 designs for its state flag, and the current flag won with about 43% of nearly 385,000 votes, the Secretary of State announced on March 6, 2025. The vote only advised the state's Flag Commission: the General Assembly has the final say on any new flag.":
      "Illinois sometió a votación popular 13 diseños para su bandera estatal, y la bandera actual ganó con cerca del 43\u00a0% de casi 385\u00a0000 votos, según anunció el secretario de Estado el 6 de marzo de 2025. La votación era solo una recomendación para la Comisión de la Bandera del estado: la Asamblea General tiene la última palabra sobre cualquier bandera nueva.",
    "Kept":
      "Se mantiene",
    "Flag of Illinois, the state seal on white":
      "Bandera de Illinois: el sello del estado sobre fondo blanco",
    // sahel-states-2025
    "The Alliance of Sahel States gets a flag":
      "La Alianza de Estados del Sahel estrena bandera",
    "Mali, Burkina Faso and Niger launched a flag for their Alliance of Sahel States in Bamako on February 22, 2025. It is green, for hope and the region's natural resources, with the alliance's logo in the middle. Each country keeps its own national flag.":
      "Malí, Burkina Faso y Níger presentaron el 22 de febrero de 2025, en Bamako, una bandera para su Alianza de Estados del Sahel. Es verde, por la esperanza y los recursos naturales de la región, con el logotipo de la alianza en el centro. Cada país conserva su propia bandera nacional.",
    // maine-2024
    "Maine voters keep their state flag":
      "Los votantes de Maine conservan su bandera",
    "Maine voters turned down a new state flag on November 5, 2024, by about 56% to 44%. The proposal was a green pine tree and a blue star on a buff field, based on the state flag Maine flew from 1901 to 1909. The blue flag with the state coat of arms stays.":
      "Los votantes de Maine rechazaron una nueva bandera estatal el 5 de noviembre de 2024, por un 56\u00a0% frente a un 44\u00a0%, aproximadamente. La propuesta era un pino verde y una estrella azul sobre fondo beige, basada en la bandera estatal que Maine usó de 1901 a 1909. Se mantiene la bandera azul con el escudo del estado.",
    "Turned down":
      "Rechazada",
    "The proposed Maine flag: a pine tree and a blue star on a buff field":
      "La bandera propuesta para Maine: un pino y una estrella azul sobre fondo beige",
    "Flag of Maine, the state coat of arms on blue":
      "Bandera de Maine: el escudo del estado sobre fondo azul",
    // minnesota-2024
    "Minnesota raises its new flag":
      "Minnesota iza su nueva bandera",
    "Minnesota's new flag became official on May 11, 2024, Statehood Day. A dark blue shape of the state carries a white, eight-pointed North Star, beside a light blue field for the state's lakes and rivers. A state commission chose the design in December 2023, and it replaced the state seal on a blue field.":
      "La nueva bandera de Minnesota se hizo oficial el 11 de mayo de 2024, aniversario de su entrada en la Unión como estado. Una silueta del estado en azul oscuro lleva una estrella polar blanca de ocho puntas, junto a un campo azul claro que representa los lagos y ríos del estado. Una comisión estatal eligió el diseño en diciembre de 2023, y la nueva bandera sustituyó a la anterior, con el sello del estado sobre fondo azul.",
    "Flag of Minnesota, United States, before":
      "Bandera de Minnesota (Estados Unidos), antes",
    "Flag of Minnesota, United States, after":
      "Bandera de Minnesota (Estados Unidos), después",
    // utah-2024
    "Utah's beehive flag becomes official":
      "Utah oficializa su bandera de la colmena",
    "Utah's new flag became official on March 9, 2024, Utah State Flag Day, a year after Governor Spencer Cox signed it into law. A beehive in a gold-rimmed hexagon sits on bands of blue, white and red for the sky, the snowy mountains and the red-rock canyons. The old flag with the state seal is kept as the historic state flag.":
      "La nueva bandera de Utah se hizo oficial el 9 de marzo de 2024, Día de la Bandera de Utah, un año después de que el gobernador Spencer Cox la convirtiera en ley con su firma. Una colmena dentro de un hexágono con borde dorado descansa sobre franjas azul, blanca y roja, que representan el cielo, las montañas nevadas y los cañones de roca roja. La antigua bandera con el sello del estado se conserva como bandera histórica del estado.",
    "Flag of Utah, United States, before":
      "Bandera de Utah (Estados Unidos), antes",
    "Flag of Utah, United States, after":
      "Bandera de Utah (Estados Unidos), después",
    // kyrgyzstan-2023
    "Kyrgyzstan straightens its sun's rays":
      "Kirguistán endereza los rayos de su sol",
    "President Sadyr Japarov signed Kyrgyzstan's new flag law on December 22, 2023, two days after parliament passed it. The wavy rays of the yellow sun became straight. Lawmakers said the old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz.":
      "El presidente Sadyr Japarov firmó la nueva ley de la bandera de Kirguistán el 22 de diciembre de 2023, dos días después de que la aprobara el Parlamento. Los rayos ondulados del sol amarillo pasaron a ser rectos. Los legisladores dijeron que los rayos antiguos hacían que el sol pareciera un girasol, una palabra que en kirguís tiene un segundo significado poco halagador.",
    "Flag of Kyrgyzstan, before":
      "Bandera de Kirguistán, antes",
    "Flag of Kyrgyzstan, after":
      "Bandera de Kirguistán, después",
    // honduras-2022
    "Honduras switches to turquoise":
      "Honduras cambia al turquesa",
    "When Xiomara Castro became president on January 27, 2022, Honduras started flying its flag in turquoise instead of navy blue. Turquoise is the color a 1949 decree names for the stripes and stars, and the national university, UNAH, had recommended going back to it.":
      "Cuando Xiomara Castro asumió la presidencia, el 27 de enero de 2022, Honduras empezó a izar su bandera en turquesa en lugar de azul marino. El turquesa es el color que un decreto de 1949 fija para las franjas y las estrellas, y la universidad nacional, la UNAH, había recomendado volver a él.",
    "Flag of Honduras, before":
      "Bandera de Honduras, antes",
    "Flag of Honduras, after":
      "Bandera de Honduras, después",
    // afghanistan-2021
    "The Taliban's white flag returns to Afghanistan":
      "La bandera blanca de los talibanes vuelve a Afganistán",
    "After the Taliban took Kabul on August 15, 2021, their white flag with the Shahada, the Muslim declaration of faith, in black replaced the black, red and green tricolor on government buildings. They raised it over the presidential palace on September 11, 2021. The tricolor is still used at the United Nations and the Olympics.":
      "Después de que los talibanes tomaran Kabul el 15 de agosto de 2021, su bandera blanca, con la shahada (la profesión de fe musulmana) en negro, sustituyó en los edificios del gobierno a la tricolor negra, roja y verde. La izaron sobre el palacio presidencial el 11 de septiembre de 2021. La tricolor se sigue usando en las Naciones Unidas y en los Juegos Olímpicos.",
    "Before (still used at the UN)":
      "Antes (aún se usa en la ONU)",
    "Taliban flag":
      "Bandera talibán",
    "Flag of Afghanistan, before (still used at the UN)":
      "Bandera de Afganistán antes de 2021, aún en uso en la ONU",
    "Flag of Afghanistan, the Taliban flag":
      "La bandera de los talibanes en Afganistán",
    // mississippi-2021
    "Mississippi adopts the magnolia flag":
      "Misisipi adopta la bandera de la magnolia",
    "Mississippi's new flag became law on January 11, 2021, after voters approved the design in November 2020. A white magnolia sits in a ring of stars, with a gold star for the state's Native American peoples and the words \"In God We Trust\". It replaced the 1894 flag, the last US state flag with the Confederate battle emblem, which lawmakers retired in June 2020.":
      "La nueva bandera de Misisipi se convirtió en ley el 11 de enero de 2021, después de que los votantes aprobaran el diseño en noviembre de 2020. Muestra una magnolia blanca en un círculo de estrellas, con una estrella dorada por los pueblos indígenas del estado y el lema “In God We Trust” (“En Dios confiamos”). Sustituyó a la bandera de 1894, la última bandera estatal de Estados Unidos con el emblema de batalla confederado, que los legisladores retiraron en junio de 2020.",
    "The new flag":
      "La nueva bandera",
    "Flag of Mississippi: a white magnolia in a ring of stars on a blue band between red bands":
      "Bandera de Misisipi: una magnolia blanca en un círculo de estrellas sobre una franja azul entre franjas rojas",

    // ── Atlas: hints and clues (data/atlasWhen.ts STRINGS) ──
    "Look at North America and the names used for Australia.":
      "Fíjate en América del Norte y en los nombres que se usan para Australia.",
    "Australia is labeled New Holland. The British Admiralty adopted “Australia” in 1824, so this name favors a map before then, although older names could persist.":
      "Australia aparece como Nueva Holanda (New Holland). El Almirantazgo británico adoptó el nombre “Australia” en 1824, así que este nombre apunta a un mapa anterior a esa fecha, aunque los nombres antiguos podían mantenerse.",
    "The United States is already named, following its Declaration of Independence in 1776. Combined with New Holland, that suggests the late eighteenth or early nineteenth century.":
      "Estados Unidos ya aparece con su nombre, tras su Declaración de Independencia de 1776. Junto con Nueva Holanda, eso sugiere finales del siglo XVIII o principios del XIX.",
    "Spanish territories still dominate the Americas: Mexico’s independence in 1821 would substantially change that political picture.":
      "Los territorios españoles aún dominan América: la independencia de México en 1821 cambiaría mucho ese panorama político.",
    "Try the newly independent countries of the Americas.":
      "Fíjate en los países de América recién independizados.",
    "Colombia covers present-day Venezuela and Ecuador as well as Colombia. This is Gran Colombia, which existed from 1819 to 1831.":
      "Colombia abarca, además de Colombia, las actuales Venezuela y Ecuador. Es la Gran Colombia, que existió de 1819 a 1831.",
    "Mexico is already separate from Spain, following independence in 1821. Combine that with Gran Colombia to get a window of roughly 1821–31.":
      "México ya está separado de España, tras su independencia en 1821. Combínalo con la Gran Colombia y obtendrás un intervalo de aproximadamente 1821 a 1831.",
    "Alaska is still Russian America, before the 1867 transfer to the United States.":
      "Alaska es todavía la América rusa, antes de su traspaso a Estados Unidos en 1867.",
    "Look for the Soviet Union, and compare colonial territories with independent states.":
      "Busca la Unión Soviética y compara los territorios coloniales con los Estados independientes.",
    "Manchukuo is printed over northeast China. This Japanese-controlled state existed from 1932 to 1945, immediately narrowing the political geography to those years.":
      "Sobre el noreste de China aparece impreso Manchukuo. Este Estado controlado por Japón existió de 1932 a 1945, lo que reduce de inmediato la geografía política a esos años.",
    "The Soviet Union is already shown: it was established in 1922 and dissolved in 1991. Manchukuo provides the much tighter constraint.":
      "La Unión Soviética ya aparece: se fundó en 1922 y se disolvió en 1991. Manchukuo acota las fechas mucho más.",
    "Korea is shown under Japanese control, which lasted from 1910 until 1945. This agrees with the 1932–45 window.":
      "Corea aparece bajo control japonés, que duró de 1910 a 1945. Esto coincide con el intervalo de 1932 a 1945.",
    "Check country names and territorial borders in the Americas, Europe and Australia.":
      "Revisa los nombres de los países y las fronteras en América, Europa y Australia.",
    "The US–Mexico boundary changed after the 1848 treaty ending the Mexican–American War, then again with the Gadsden Purchase agreed in 1853. Compare the southwestern US border.":
      "La frontera entre Estados Unidos y México cambió tras el tratado de 1848 que puso fin a la guerra entre ambos países, y de nuevo con la Venta de La Mesilla (la compra de Gadsden), acordada en 1853. Compara la frontera suroeste de Estados Unidos.",
    "Van Diemen’s Land → Tasmania in 1856: the older island name favors the early 1850s or before.":
      "Tierra de Van Diemen → Tasmania en 1856: el nombre antiguo de la isla apunta a principios de la década de 1850 o antes.",
    "Alaska remained Russian until its transfer to the United States in 1867. “Russian America” gives another upper-bound check.":
      "Alaska siguió siendo rusa hasta su traspaso a Estados Unidos en 1867. “América rusa” sirve para comprobar otro límite superior.",
    "Congo Free State existed from 1885 until Belgian annexation in 1908. That exact name is much more useful than “colonial Africa” as a general impression.":
      "El Estado Libre del Congo existió desde 1885 hasta su anexión por Bélgica en 1908. Ese nombre exacto es mucho más útil que una impresión general de “África colonial”.",
    "German South West Africa was established in 1884; German rule ended during the First World War in 1915. Compare the label over present-day Namibia.":
      "El África del Sudoeste Alemana se creó en 1884; el dominio alemán terminó durante la Primera Guerra Mundial, en 1915. Compara el nombre que aparece sobre la actual Namibia.",
    "Austria-Hungary existed from 1867 to 1918. Its combined territory provides another upper-bound check.":
      "Austria-Hungría existió de 1867 a 1918. Su territorio conjunto sirve para comprobar otro límite superior.",
    "Compare the names and borders in central Europe and Africa.":
      "Compara los nombres y las fronteras de Europa central y de África.",
    "Zaire has become the Democratic Republic of the Congo: the name changed in May 1997, putting this after that change.":
      "Zaire se ha convertido en la República Democrática del Congo: el nombre cambió en mayo de 1997, así que el mapa es posterior a ese cambio.",
    "Yugoslavia still labels the Serbia–Montenegro federation. It was renamed Serbia and Montenegro on February 4, 2003, providing an upper bound.":
      "Yugoslavia aún da nombre a la federación de Serbia y Montenegro. Pasó a llamarse Serbia y Montenegro el 4 de febrero de 2003, lo que marca un límite superior.",
    "Eritrea is already separate from Ethiopia, following independence in 1993. Combining the Congo and Yugoslavia labels narrows the map to roughly 1997–2003.":
      "Eritrea ya está separada de Etiopía, tras su independencia en 1993. Si combinas los nombres del Congo y de Yugoslavia, el mapa queda acotado aproximadamente entre 1997 y 2003.",
    "The German Empire was proclaimed in 1871. Its appearance gives an important lower-bound check.":
      "El Imperio alemán se proclamó en 1871. Que aparezca permite comprobar un límite inferior importante.",
    "German South West Africa was established in 1884, in present-day Namibia. Check whether the German colonial label has appeared yet.":
      "El África del Sudoeste Alemana se creó en 1884, en la actual Namibia. Comprueba si ya aparece el nombre de la colonia alemana.",
    "Austria-Hungary was created in 1867 and dissolved in 1918. Its combined outline is another check on this period.":
      "Austria-Hungría se creó en 1867 y se disolvió en 1918. Su contorno conjunto es otra pista sobre este periodo.",
    "New Holland → Australia: the British Admiralty adopted “Australia” in 1824. “New Holland” favors an earlier map, although old names persisted on later editions.":
      "Nueva Holanda → Australia: el Almirantazgo británico adoptó “Australia” en 1824. “Nueva Holanda” apunta a un mapa anterior, aunque los nombres antiguos se mantuvieron en ediciones posteriores.",
    "Russian America → US Alaska: Russia transferred Alaska to the United States in 1867. Check its label and boundary with British North America.":
      "América rusa → Alaska estadounidense: Rusia traspasó Alaska a Estados Unidos en 1867. Revisa su nombre y su frontera con la Norteamérica británica.",
    "Mexico became independent from Spain in 1821. Spanish possession of mainland Mexico points earlier; an independent Mexico points later.":
      "México se independizó de España en 1821. Si el México continental es aún español, el mapa es anterior; si México es independiente, es posterior.",
    "Serbia and Montenegro are separate, a change dating from June 2006.":
      "Serbia y Montenegro están separados, un cambio que data de junio de 2006.",
    "Sudan is still a single country. South Sudan became independent on July 9, 2011, giving a useful upper bound. Together: roughly 2006 to mid-2011.":
      "Sudán es todavía un solo país. Sudán del Sur se independizó el 9 de julio de 2011, lo que da un límite superior útil. En conjunto: aproximadamente de 2006 a mediados de 2011.",
    "Swaziland had not yet become Eswatini; the change was announced in April 2018.":
      "Suazilandia aún no se había convertido en Esuatini; el cambio se anunció en abril de 2018.",
    "Van Diemen’s Land was formally renamed Tasmania in 1856. The newer name, when adopted on a map, helps set a lower bound.":
      "La Tierra de Van Diemen pasó a llamarse oficialmente Tasmania en 1856. Cuando un mapa ya usa el nombre nuevo, ayuda a fijar un límite inferior.",
    "The Kingdom of Italy was proclaimed in 1861. Separate Sardinian, Neapolitan and other Italian states favor a map before unification.":
      "El Reino de Italia se proclamó en 1861. Si Cerdeña, Nápoles y otros Estados italianos aparecen por separado, el mapa es probablemente anterior a la unificación.",
    "Russia controlled Alaska until 1867: look for Russian America rather than US Alaska.":
      "Rusia controló Alaska hasta 1867: busca la América rusa en lugar de la Alaska estadounidense.",
    "Serbia and Montenegro appear as one country under that name. Yugoslavia took this name on February 4, 2003; Montenegro declared independence on June 3, 2006. This is a particularly tight 2003–06 clue.":
      "Serbia y Montenegro aparece como un solo país con ese nombre. Yugoslavia adoptó este nombre el 4 de febrero de 2003; Montenegro declaró su independencia el 3 de junio de 2006. Es una pista especialmente precisa: entre 2003 y 2006.",
    "Sudan is still one country. South Sudan became independent on July 9, 2011, so this is before that boundary change.":
      "Sudán es todavía un solo país. Sudán del Sur se independizó el 9 de julio de 2011, así que el mapa es anterior a ese cambio de fronteras.",
    "Austria-Hungary dissolved in 1918. Separate Austria, Hungary and Czechoslovakia are clues to the post-First World War settlement.":
      "Austria-Hungría se disolvió en 1918. Austria, Hungría y Checoslovaquia por separado son pistas del nuevo orden tras la Primera Guerra Mundial.",
    "The Ottoman sultanate ended in 1922 and the Republic of Turkey was proclaimed in 1923. Check the country’s name and reduced borders.":
      "El sultanato otomano terminó en 1922 y la República de Turquía se proclamó en 1923. Revisa el nombre del país y sus fronteras, ya más reducidas.",
    "The Soviet Union was established in December 1922. A Soviet label, rather than the old Russian Empire, is another useful dating check.":
      "La Unión Soviética se fundó en diciembre de 1922. Un nombre soviético, en lugar del antiguo Imperio ruso, es otra pista útil para fechar el mapa.",
    "Texas was an independent republic from 1836 to 1845, when it joined the United States. Its status here can distinguish a pre-1836, 1836–45 or later map.":
      "Texas fue una república independiente de 1836 a 1845, cuando se unió a Estados Unidos. Su situación en el mapa permite distinguir un mapa anterior a 1836, uno de entre 1836 y 1845 o uno posterior.",
    "Gran Colombia broke up in 1830–31. Look for Venezuela and Ecuador separated from Colombia rather than a single large Colombia.":
      "La Gran Colombia se disolvió entre 1830 y 1831. Busca Venezuela y Ecuador separados de Colombia, en lugar de una sola Colombia grande.",
    "Van Diemen’s Land was renamed Tasmania in 1856. Check the small island immediately south of mainland Australia.":
      "La Tierra de Van Diemen pasó a llamarse Tasmania en 1856. Revisa la pequeña isla justo al sur de la Australia continental.",
    "Alaska transferred from Russia to the United States in 1867. US control favors 1867 or later.":
      "Alaska pasó de Rusia a Estados Unidos en 1867. El control estadounidense apunta a 1867 o después.",
    "The German Empire was proclaimed in 1871. A patchwork of German states rather than the new empire favors a date before 1871.":
      "El Imperio alemán se proclamó en 1871. Un mosaico de Estados alemanes, en lugar del nuevo imperio, apunta a una fecha anterior a 1871.",
    "Italy gained Rome in 1870. Check whether the Papal States still survive around Rome.":
      "Italia incorporó Roma en 1870. Comprueba si los Estados Pontificios siguen existiendo alrededor de Roma.",
    "Gran Colombia existed from 1819 to 1831. A Colombia that also includes present-day Venezuela and Ecuador is a particularly useful clue to the 1820s.":
      "La Gran Colombia existió de 1819 a 1831. Una Colombia que incluye también las actuales Venezuela y Ecuador es una pista especialmente útil para la década de 1820.",
    "Mexico became independent in 1821. Compare its status with the still-unbroken Gran Colombia to narrow the window.":
      "México se independizó en 1821. Compara su situación con la de la Gran Colombia, aún unida, para acotar el intervalo.",
    "Van Diemen’s Land → Tasmania: the island’s name formally changed in 1856. The old label is an additional early nineteenth-century clue.":
      "Tierra de Van Diemen → Tasmania: el nombre de la isla cambió oficialmente en 1856. El nombre antiguo es otra pista de principios del siglo XIX.",
    "Burkina Faso has replaced Upper Volta: that name changed in 1984, so the map is later than that change.":
      "Burkina Faso ha sustituido al Alto Volta: el nombre cambió en 1984, así que el mapa es posterior a ese cambio.",
    "North and South Yemen are separate here. They united in 1990, providing an upper bound.":
      "Yemen del Norte y Yemen del Sur aparecen separados. Se unificaron en 1990, lo que marca un límite superior.",
    "East and West Germany are still separate. Reunification took place on October 3, 1990. Together these clues favor the second half of the 1980s.":
      "Alemania Oriental y Alemania Occidental siguen separadas. La reunificación fue el 3 de octubre de 1990. En conjunto, estas pistas apuntan a la segunda mitad de la década de 1980.",
    "Congo Free State became Belgian Congo in 1908. The newer name favors a map from 1908 onward.":
      "El Estado Libre del Congo pasó a ser el Congo Belga en 1908. El nombre nuevo apunta a un mapa de 1908 en adelante.",
    "Austria-Hungary broke up in 1918. A surviving combined empire points before the postwar redrawing of central Europe.":
      "Austria-Hungría se desintegró en 1918. Si el imperio conjunto sigue existiendo, el mapa es anterior al nuevo trazado de Europa central tras la guerra.",
    "Korea was annexed by Japan in 1910 and remained under Japanese rule until 1945. Compare the map’s treatment of the peninsula.":
      "Corea fue anexionada por Japón en 1910 y siguió bajo dominio japonés hasta 1945. Fíjate en cómo muestra el mapa la península.",
    "Italy unified as a kingdom in 1861, but Venetia joined in 1866 and Rome in 1870. The exact Italian outline can distinguish stages of unification.":
      "Italia se unificó como reino en 1861, pero el Véneto se incorporó en 1866 y Roma en 1870. El contorno exacto de Italia permite distinguir las etapas de la unificación.",
    "Russian America became US Alaska in 1867. Russian control alongside a newly unified Italy would narrow the window to roughly 1861–67.":
      "La América rusa pasó a ser la Alaska estadounidense en 1867. El control ruso junto a una Italia recién unificada reduciría el intervalo a aproximadamente 1861-1867.",
    "Serbia and Montenegro are now separate countries: Montenegro declared independence on June 3, 2006, setting a lower bound.":
      "Serbia y Montenegro ya son países separados: Montenegro declaró su independencia el 3 de junio de 2006, lo que marca un límite inferior.",
    "Sudan is still united, before South Sudan’s independence on July 9, 2011. Together those borders suggest roughly 2006–11.":
      "Sudán sigue unido, antes de la independencia de Sudán del Sur el 9 de julio de 2011. En conjunto, esas fronteras sugieren aproximadamente 2006-2011.",
    "Swaziland still uses its old name; it became Eswatini in April 2018.":
      "Suazilandia aún usa su antiguo nombre; pasó a llamarse Esuatini en abril de 2018.",
    "Eritrea is separate from Ethiopia: it became independent in 1993, giving a lower bound.":
      "Eritrea está separada de Etiopía: se independizó en 1993, lo que marca un límite inferior.",
    "The Democratic Republic of the Congo is still named Zaire. That name was replaced in May 1997, giving an upper bound. Together: about 1993–97.":
      "La República Democrática del Congo aún se llama Zaire. Ese nombre se sustituyó en mayo de 1997, lo que marca un límite superior. En conjunto: aproximadamente 1993-1997.",
    "Czechoslovakia has split into the Czech Republic and Slovakia, which became separate states on January 1, 1993.":
      "Checoslovaquia se ha dividido en la República Checa y Eslovaquia, que pasaron a ser Estados separados el 1 de enero de 1993.",
    "Upper Volta is still labeled here. It became Burkina Faso on August 4, 1984, putting the political geography before that change.":
      "Aquí aún aparece el Alto Volta. Pasó a llamarse Burkina Faso el 4 de agosto de 1984, así que la geografía política del mapa es anterior a ese cambio.",
    "Zimbabwe is already labeled here. It became independent under that name in 1980, narrowing the combination to about 1980–84.":
      "Zimbabue ya aparece aquí. Se independizó con ese nombre en 1980, lo que acota la combinación a aproximadamente 1980-1984.",
    "Zaire was the name of today’s Democratic Republic of the Congo from 1971 to 1997. It confirms that wider interval.":
      "Zaire fue el nombre de la actual República Democrática del Congo de 1971 a 1997. Esto confirma ese intervalo más amplio.",
    "South Sudan is shown as a separate country. It became independent on July 9, 2011, setting a lower bound.":
      "Sudán del Sur aparece como país separado. Se independizó el 9 de julio de 2011, lo que marca un límite inferior.",
    "Swaziland is still labeled with its old name. It became Eswatini on April 19, 2018, setting an upper bound. Together those clues suggest roughly 2011–18.":
      "Suazilandia aún aparece con su antiguo nombre. Pasó a llamarse Esuatini el 19 de abril de 2018, lo que marca un límite superior. En conjunto, estas pistas sugieren aproximadamente 2011-2018.",
    "Macedonia has not yet become North Macedonia. The new name took effect in February 2019.":
      "Macedonia aún no se ha convertido en Macedonia del Norte. El nuevo nombre entró en vigor en febrero de 2019.",
    // ── Codex: what each former state was (data/stateLines.ts; CodexParts → stateLine) ──
    "Adriatic maritime republic": "República marítima del Adriático",
    "Afghan emirate": "Emirato afgano",
    "Afghan kingdom": "Reino afgano",
    "Afghan principality": "Principado afgano",
    "Albanian military alliance": "Alianza militar albanesa",
    "Alpine confederation": "Confederación alpina",
    "Alpine county": "Condado alpino",
    "Alpine duchy": "Ducado alpino",
    "Anarchist territory in Ukraine": "Territorio anarquista en Ucrania",
    "Andean Indigenous flag": "Bandera indígena andina",
    "Anglo-French condominium in the Pacific": "Condominio anglo-francés en el Pacífico",
    "Arab kingdom": "Reino árabe",
    "Arab socialist republic": "República socialista árabe",
    "Arabian emirate": "Emirato de Arabia",
    "Arabian kingdom": "Reino de Arabia",
    "Arabian sultanate": "Sultanato de Arabia",
    "Autonomous Ottoman island principality": "Principado insular otomano autónomo",
    "Autonomous Ottoman province": "Provincia otomana autónoma",
    "Autonomous island state": "Estado insular autónomo",
    "Autonomous state in Somalia": "Estado autónomo de Somalia",
    "Axis puppet state": "Estado títere del Eje",
    "Balinese kingdom": "Reino balinés",
    "Balkan kingdom": "Reino balcánico",
    "Balkan principality": "Principado balcánico",
    "Baltic duchy": "Ducado báltico",
    "Baltic territory detached from Germany": "Territorio báltico separado de Alemania",
    "Banner of Monaco's princely family": "Estandarte de la familia principesca de Mónaco",
    "Bashkir autonomous state": "Estado autónomo baskir",
    "Berber caliphate": "Califato bereber",
    "Berber republic in northern Morocco": "República bereber del norte de Marruecos",
    "Berber sultanate": "Sultanato bereber",
    "Boer republic": "República bóer",
    "Breakaway Balkan state": "Estado secesionista balcánico",
    "Breakaway Central American state": "Estado secesionista centroamericano",
    "Breakaway Serb state in Croatia": "Estado serbio secesionista en Croacia",
    "Breakaway confederacy in the United States": "Confederación secesionista en Estados Unidos",
    "Breakaway free cities on the Riviera": "Ciudades libres secesionistas en la Riviera",
    "Breakaway island republic in the Maldives": "República insular secesionista en Maldivas",
    "Breakaway island state in the Comoros": "Estado insular secesionista en las Comoras",
    "Breakaway republic in Brazil": "República secesionista en Brasil",
    "Breakaway republic in Mexico": "República secesionista en México",
    "Breakaway republic in Moldova": "República secesionista en Moldavia",
    "Breakaway republic in Nigeria": "República secesionista en Nigeria",
    "Breakaway republic in eastern Indonesia": "República secesionista en el este de Indonesia",
    "Breakaway republic in the North Caucasus": "República secesionista en el Cáucaso Norte",
    "Breakaway republic in the South Caucasus": "República secesionista en el Cáucaso Sur",
    "Breakaway state in Argentina": "Estado secesionista en Argentina",
    "Breakaway state in the Congo": "Estado secesionista en el Congo",
    "Breakaway state proclaimed in Angola": "Estado secesionista proclamado en Angola",
    "British Caribbean colony": "Colonia británica del Caribe",
    "British Caribbean federation": "Federación británica del Caribe",
    "British client kingdom on Corsica": "Reino cliente británico en Córcega",
    "British company-ruled territory": "Territorio gobernado por una compañía británica",
    "British dominion in North America": "Dominio británico en Norteamérica",
    "British dominion in southern Africa": "Dominio británico en el sur de África",
    "British federation in southern Africa": "Federación británica en el sur de África",
    "British protectorate federation in Arabia": "Federación bajo protectorado británico en Arabia",
    "British protectorate in the Horn of Africa": "Protectorado británico en el Cuerno de África",
    "British protectorate in the Ionian Sea": "Protectorado británico en el mar Jónico",
    "British-Egyptian condominium": "Condominio anglo-egipcio",
    "British-protected Arab emirate": "Emirato árabe bajo protección británica",
    "British-protected Gulf sheikhdom": "Jeicado del Golfo bajo protección británica",
    "British-protected Gulf sheikhdoms": "Jeicados del Golfo bajo protección británica",
    "Burmese dynasty": "Dinastía birmana",
    "Byzantine successor empire": "Imperio sucesor de Bizancio",
    "Cambodian republic": "República camboyana",
    "Caribbean republic": "República caribeña",
    "Caribbean state": "Estado caribeño",
    "Catholic order with sovereign status": "Orden católica con estatus soberano",
    "Central African empire": "Imperio de África central",
    "Central African kingdom": "Reino de África central",
    "Central African republic": "República de África central",
    "Central African state under Mobutu": "Estado de África central bajo Mobutu",
    "Central American federation": "Federación centroamericana",
    "Central Asian emirate": "Emirato de Asia central",
    "Central Asian empire": "Imperio de Asia central",
    "Central Asian khanate": "Kanato de Asia central",
    "Central European empire": "Imperio de Europa central",
    "Central European kingdom": "Reino de Europa central",
    "Central European republic": "República de Europa central",
    "Chinese republic on Borneo": "República china en Borneo",
    "Colombian federal state": "Estado federal colombiano",
    "Communist Central African state": "Estado comunista de África central",
    "Communist German state": "Estado alemán comunista",
    "Communist Hungarian state": "Estado húngaro comunista",
    "Communist Mongolian state": "Estado mongol comunista",
    "Communist Polish state": "Estado polaco comunista",
    "Communist West African state": "Estado comunista de África occidental",
    "Communist superpower": "Superpotencia comunista",
    "Cossack republic": "República cosaca",
    "Cossack state in Ukraine": "Estado cosaco en Ucrania",
    "Danish lands, ceded to Sweden": "Tierras danesas, cedidas a Suecia",
    "Danubian principality": "Principado del Danubio",
    "Deccan sultanate": "Sultanato del Decán",
    "Duchy between France and Germany": "Ducado entre Francia y Alemania",
    "Dutch city": "Ciudad neerlandesa",
    "Dutch colony in Brazil": "Colonia neerlandesa en Brasil",
    "Dutch republic": "República neerlandesa",
    "Dutch trading company": "Compañía comercial neerlandesa",
    "Early Chinese republic": "Primera república china",
    "Early flag of the United States": "Primera bandera de Estados Unidos",
    "East African coastal sultanate": "Sultanato costero de África oriental",
    "East African empire": "Imperio de África oriental",
    "East African island sultanate": "Sultanato insular de África oriental",
    "East African republic, joined Tanzania": "República de África oriental, unida a Tanzania",
    "Eastern European union": "Unión de Europa oriental",
    "Eastern Roman empire": "Imperio romano de Oriente",
    "Egyptian and Syrian sultanate": "Sultanato de Egipto y Siria",
    "Emirate in the Horn of Africa": "Emirato del Cuerno de África",
    "Empire in the Punjab": "Imperio en el Punyab",
    "Empire spanning three continents": "Imperio en tres continentes",
    "English republic": "República inglesa",
    "English-ruled lordship in Ireland": "Señorío inglés en Irlanda",
    "Eurasian empire": "Imperio euroasiático",
    "European kingdom": "Reino europeo",
    "Federal state in Indonesia": "Estado federado de Indonesia",
    "Fijian confederacy": "Confederación fiyiana",
    "Fijian kingdom": "Reino fiyiano",
    "First flag of Bolivia": "Primera bandera de Bolivia",
    "First flag of Tonga": "Primera bandera de Tonga",
    "Flag of an Indigenous people of Japan": "Bandera de un pueblo indígena de Japón",
    "Flag of the Spanish Empire": "Bandera del Imperio español",
    "Former flag of Chile": "Antigua bandera de Chile",
    "Former flag of Ghana": "Antigua bandera de Ghana",
    "Former flag of a U.S. state": "Antigua bandera de un estado de EE. UU.",
    "Former name of Thailand's kingdom": "Antiguo nombre del reino de Tailandia",
    "Free city under League of Nations protection": "Ciudad libre bajo protección de la Sociedad de Naciones",
    "Free city under joint protection": "Ciudad libre bajo protección conjunta",
    "Free territory under UN protection": "Territorio libre bajo protección de la ONU",
    "French island territory": "Territorio insular francés",
    "French protectorate in Germany": "Protectorado francés en Alemania",
    "Georgian principality": "Principado georgiano",
    "German client state in the Baltics": "Estado satélite alemán en el Báltico",
    "German duchy": "Ducado alemán",
    "German electorate": "Electorado alemán",
    "German empire": "Imperio alemán",
    "German free city": "Ciudad libre alemana",
    "German grand duchy": "Gran ducado alemán",
    "German kingdom": "Reino alemán",
    "German principality": "Principado alemán",
    "German republic": "República alemana",
    "Greek kingdom": "Reino griego",
    "Habsburg county": "Condado de los Habsburgo",
    "Habsburg crown land": "Tierra de la Corona de los Habsburgo",
    "Habsburg duchy": "Ducado de los Habsburgo",
    "Hanseatic city-state": "Ciudad-estado hanseática",
    "Hanseatic city-state, today a German state": "Ciudad-estado hanseática, hoy un estado alemán",
    "Himalayan kingdom": "Reino del Himalaya",
    "Himalayan kingdom, joined India": "Reino del Himalaya, unido a la India",
    "Himalayan state, de facto independent": "Estado del Himalaya, independiente de facto",
    "Horn of Africa sultanate": "Sultanato del Cuerno de África",
    "Iberian principality": "Principado ibérico",
    "Iberian union of kingdoms": "Unión ibérica de reinos",
    "Imperial Japanese state": "Estado imperial japonés",
    "Indian empire": "Imperio indio",
    "Indian kingdom": "Reino indio",
    "Indian sultanate": "Sultanato indio",
    "Indigenous breakaway state in Siberia": "Estado indígena secesionista en Siberia",
    "Indigenous confederacy in North America": "Confederación indígena de Norteamérica",
    "Ionian island republic": "República insular jónica",
    "Iranian monarchy": "Monarquía iraní",
    "Irish Catholic rebel government": "Gobierno rebelde católico irlandés",
    "Irish kingdom under the English crown": "Reino irlandés bajo la corona inglesa",
    "Islamic caliphate": "Califato islámico",
    "Islamic state in Sudan": "Estado islámico en Sudán",
    "Islamic state in the North Caucasus": "Estado islámico en el Cáucaso Norte",
    "Island kingdom, now part of Japan": "Reino insular, hoy parte de Japón",
    "Island republic in the Mediterranean": "República insular en el Mediterráneo",
    "Italian city-state": "Ciudad-estado italiana",
    "Italian duchy": "Ducado italiano",
    "Italian grand duchy": "Gran ducado italiano",
    "Italian kingdom": "Reino italiano",
    "Italian maritime republic": "República marítima italiana",
    "Italian marquisate": "Marquesado italiano",
    "Italian state ruled by the pope": "Estado italiano gobernado por el papa",
    "Japanese military government": "Gobierno militar japonés",
    "Japanese puppet state in Inner Mongolia": "Estado títere japonés en Mongolia Interior",
    "Japanese puppet state in Manchuria": "Estado títere japonés en Manchuria",
    "Japanese puppet state in Southeast Asia": "Estado títere japonés en el Sudeste Asiático",
    "Japanese-backed Indian government in exile": "Gobierno indio en el exilio apoyado por Japón",
    "Javanese empire": "Imperio javanés",
    "Javanese sultanate": "Sultanato javanés",
    "Khmer Rouge state": "Estado de los Jemeres Rojos",
    "Kingdom in Britain": "Reino de Gran Bretaña",
    "Kingdom in highland Madagascar": "Reino de las tierras altas de Madagascar",
    "Kingdom on Borneo ruled by British rajahs": "Reino en Borneo gobernado por rajás británicos",
    "Korean government in exile": "Gobierno coreano en el exilio",
    "Korean kingdom": "Reino coreano",
    "Lao kingdom": "Reino lao",
    "Last Korean monarchy": "Última monarquía coreana",
    "Last Muslim state in Iberia": "Último Estado musulmán de la península ibérica",
    "Last imperial dynasty of China": "Última dinastía imperial de China",
    "League of German states": "Liga de Estados alemanes",
    "Libyan state under Gaddafi": "Estado libio bajo Gadafi",
    "Malay sultanate": "Sultanato malayo",
    "Malay sultanate, now a state of Malaysia": "Sultanato malayo, hoy un estado de Malasia",
    "Medieval Breton duchy": "Ducado bretón medieval",
    "Medieval Celtic kingdom": "Reino celta medieval",
    "Medieval French county": "Condado francés medieval",
    "Medieval French duchy": "Ducado francés medieval",
    "Medieval Georgian kingdom": "Reino georgiano medieval",
    "Medieval Iberian kingdom": "Reino ibérico medieval",
    "Medieval Korean kingdom": "Reino coreano medieval",
    "Medieval Scandinavian kingdom": "Reino escandinavo medieval",
    "Medieval Serbian state": "Estado serbio medieval",
    "Medieval Welsh kingdom": "Reino galés medieval",
    "Medieval ecclesiastical state": "Estado eclesiástico medieval",
    "Medieval island kingdom": "Reino insular medieval",
    "Mexican federal republic": "República federal mexicana",
    "Mongol dynasty in China": "Dinastía mongola en China",
    "Mongol khanate": "Kanato mongol",
    "Mongolian theocratic monarchy": "Monarquía teocrática mongola",
    "Muslim rebel movement in Central Asia": "Movimiento rebelde musulmán en Asia central",
    "Napoleon's island principality": "Principado insular de Napoleón",
    "Napoleonic client republic": "República satélite napoleónica",
    "Napoleonic client republic in Italy": "República satélite napoleónica en Italia",
    "Napoleonic client state in Germany": "Estado satélite napoleónico en Alemania",
    "Napoleonic client state in Italy": "Estado satélite napoleónico en Italia",
    "Napoleonic client state in Poland": "Estado satélite napoleónico en Polonia",
    "Native American nation": "Nación nativa americana",
    "Native American state in Florida": "Estado nativo americano en Florida",
    "Nazi dictatorship": "Dictadura nazi",
    "Neutral territory in Europe": "Territorio neutral en Europa",
    "North African dynasty": "Dinastía norteafricana",
    "North African kingdom": "Reino norteafricano",
    "North African republic": "República norteafricana",
    "North African sultanate": "Sultanato norteafricano",
    "North American republic": "República norteamericana",
    "North American republic, joined the United States": "República norteamericana, unida a Estados Unidos",
    "Ottoman province": "Provincia otomana",
    "Ottoman vassal principality": "Principado vasallo otomano",
    "Ottoman vassal state": "Estado vasallo otomano",
    "Pacific island kingdom": "Reino insular del Pacífico",
    "Papal enclave in France": "Enclave papal en Francia",
    "Partisan republic in Ukraine": "República partisana en Ucrania",
    "Persian empire": "Imperio persa",
    "Peru under San Martín": "Perú bajo San Martín",
    "Philippine revolutionary society": "Sociedad revolucionaria filipina",
    "Philippine sultanate": "Sultanato filipino",
    "Polish client state": "Estado satélite polaco",
    "Polynesian island kingdom": "Reino insular polinesio",
    "Portuguese kingdom": "Reino portugués",
    "Princely state in India": "Estado principesco de la India",
    "Princely state in Pakistan": "Estado principesco de Pakistán",
    "Proposed Greek republic on the Black Sea": "Proyecto de república griega en el mar Negro",
    "Proposed U.S. state": "Proyecto de estado de EE. UU.",
    "Province of Portugal and then Brazil": "Provincia de Portugal y luego de Brasil",
    "Rebel Irish republic": "República rebelde irlandesa",
    "Rebel kingdom in China": "Reino rebelde en China",
    "Rebel movement in British North America": "Movimiento rebelde en la Norteamérica británica",
    "Rebel republic in British North America": "República rebelde en la Norteamérica británica",
    "Revolutionary society in British America": "Sociedad revolucionaria en la América británica",
    "Self-declared republic in the Horn of Africa": "República autoproclamada en el Cuerno de África",
    "Self-governing South African homeland": "Bantustán autónomo de Sudáfrica",
    "Self-governing microstate": "Microestado autónomo",
    "Self-governing state in French West Africa": "Estado autónomo del África Occidental Francesa",
    "Seljuk Turkish sultanate": "Sultanato selyúcida",
    "Separatist movement in southern Thailand": "Movimiento separatista del sur de Tailandia",
    "Short-lived Adriatic city-state": "Efímera ciudad-estado del Adriático",
    "Short-lived Afghan rebel emirate": "Efímero emirato rebelde afgano",
    "Short-lived Balkan principality": "Efímero principado balcánico",
    "Short-lived Caribbean empire": "Efímero imperio caribeño",
    "Short-lived Caribbean republic": "Efímera república caribeña",
    "Short-lived Central American union": "Efímera unión centroamericana",
    "Short-lived Chinese empire": "Efímero imperio chino",
    "Short-lived European republic": "Efímera república europea",
    "Short-lived Finnish kingdom": "Efímero reino finlandés",
    "Short-lived Ingrian Finnish state": "Efímero Estado de los finlandeses de Ingria",
    "Short-lived Japanese breakaway republic": "Efímera república secesionista japonesa",
    "Short-lived Karelian state": "Efímero Estado carelio",
    "Short-lived Kazakh government": "Efímero gobierno kazajo",
    "Short-lived Kurdish state": "Efímero Estado kurdo",
    "Short-lived Mexican empire": "Efímero imperio mexicano",
    "Short-lived Middle Eastern republic": "Efímera república de Oriente Medio",
    "Short-lived North African emirate": "Efímero emirato norteafricano",
    "Short-lived North American republic": "Efímera república norteamericana",
    "Short-lived Philippine republic": "Efímera república filipina",
    "Short-lived South American republic": "Efímera república sudamericana",
    "Short-lived Soviet government": "Efímero gobierno soviético",
    "Short-lived Soviet republic": "Efímera república soviética",
    "Short-lived West African federation": "Efímera federación de África occidental",
    "Short-lived anti-Bolshevik government": "Efímero gobierno antibolchevique",
    "Short-lived anti-Bolshevik state in Siberia": "Efímero Estado antibolchevique en Siberia",
    "Short-lived breakaway republic in Papua New Guinea": "Efímera república secesionista en Papúa Nueva Guinea",
    "Short-lived breakaway state in Mali": "Efímero Estado secesionista en Malí",
    "Short-lived breakaway state in Nigeria": "Efímero Estado secesionista en Nigeria",
    "Short-lived communist state": "Efímero Estado comunista",
    "Short-lived confederation in the Low Countries": "Efímera confederación en los Países Bajos",
    "Short-lived filibuster republic in Mexico": "Efímera república filibustera en México",
    "Short-lived island kingdom": "Efímero reino insular",
    "Short-lived island republic off Sardinia": "Efímera república insular frente a Cerdeña",
    "Short-lived island republic, joined Tanzania": "Efímera república insular, unida a Tanzania",
    "Short-lived island state in the South Atlantic": "Efímero Estado insular del Atlántico Sur",
    "Short-lived kingdom in Indochina": "Efímero reino en Indochina",
    "Short-lived republic on Taiwan": "Efímera república en Taiwán",
    "Short-lived self-governing commune in the Pacific": "Efímera comuna autónoma en el Pacífico",
    "Short-lived state in the Caucasus": "Efímero Estado del Cáucaso",
    "Short-lived union of Arab kingdoms": "Efímera unión de reinos árabes",
    "Short-lived unrecognized state in southern Africa": "Efímero Estado no reconocido en el sur de África",
    "Socialist Balkan federation": "Federación socialista balcánica",
    "Somali resistance state": "Estado de la resistencia somalí",
    "South Africa under apartheid": "Sudáfrica bajo el apartheid",
    "South African homeland, nominally independent": "Bantustán sudafricano, nominalmente independiente",
    "South American confederation": "Confederación sudamericana",
    "South American empire": "Imperio sudamericano",
    "South American independent state": "Estado independiente sudamericano",
    "South American republic": "República sudamericana",
    "Southeast Asian empire": "Imperio del Sudeste Asiático",
    "Southeast Asian republic": "República del Sudeste Asiático",
    "Southern Italian kingdom": "Reino del sur de Italia",
    "Soviet buffer state in the Russian Far East": "Estado tapón soviético en el Lejano Oriente ruso",
    "Soviet republic": "República soviética",
    "Soviet satellite state in Central Asia": "Estado satélite soviético en Asia central",
    "Spanish republic": "República española",
    "Spice Islands sultanate": "Sultanato de las islas de las Especias",
    "Sri Lankan kingdom": "Reino de Sri Lanka",
    "Sultanate in Sumatra": "Sultanato de Sumatra",
    "Sultanate on Borneo": "Sultanato de Borneo",
    "Sultanate on Sulawesi": "Sultanato de Célebes",
    "Swiss city-republic": "Ciudad-república suiza",
    "Tatar khanate": "Kanato tártaro",
    "Tiny island kingdom off Sardinia": "Diminuto reino insular frente a Cerdeña",
    "Traditional kingdom in Côte d'Ivoire": "Reino tradicional de Costa de Marfil",
    "Traditional kingdom in Uganda": "Reino tradicional de Uganda",
    "Turkoman tribal confederation": "Confederación tribal turcomana",
    "UN trust territory in the Pacific": "Territorio en fideicomiso de la ONU en el Pacífico",
    "Ukrainian settlement in the Russian Far East": "Asentamiento ucraniano en el Lejano Oriente ruso",
    "Union of Arab states": "Unión de Estados árabes",
    "Union of Egypt and Syria": "Unión de Egipto y Siria",
    "Union of Spain and Portugal": "Unión de España y Portugal",
    "Union of the Scandinavian kingdoms": "Unión de los reinos escandinavos",
    "Unrecognized kingdom in South America": "Reino no reconocido en Sudamérica",
    "Unrecognized micronation in the South Atlantic": "Micronación no reconocida en el Atlántico Sur",
    "Unrecognized republic in South America": "República no reconocida en Sudamérica",
    "Unrecognized state in southern Africa": "Estado no reconocido en el sur de África",
    "Uruguayan independence fighters": "Combatientes por la independencia uruguaya",
    "Uyghur republic in Central Asia": "República uigur en Asia central",
    "Venetian crusader duchy in the Aegean": "Ducado cruzado veneciano en el Egeo",
    "Village republic in Lithuania": "República aldeana en Lituania",
    "West African empire": "Imperio de África occidental",
    "West African kingdom": "Reino de África occidental",
    "West African republic": "República de África occidental",
    "West African republic, joined Liberia": "República de África occidental, unida a Liberia",

    // ── Codex: Flag Proposals, each proposal's line (data/flagProposals.ts; CodexScreen → ProposalDetail) ──
    "Proposed as a new flag for New Zealand before the 2015–2016 referendums":
      "Propuesta como nueva bandera de Nueva Zelanda antes de los referendos de 2015–2016",
    "On the longlist of 40 for New Zealand's 2015 flag referendum":
      "En la preselección de 40 diseños para el referéndum de la bandera de Nueva Zelanda de 2015",
    "Added to New Zealand's first flag referendum in 2015 after a petition":
      "Añadida al primer referéndum de la bandera de Nueva Zelanda en 2015 tras una petición",
    "A joke entry in New Zealand's 2015 flag search that became an internet favorite":
      "Una propuesta en broma en la búsqueda de bandera de Nueva Zelanda de 2015 que se volvió favorita en internet",
    "One of the five designs in New Zealand's first flag referendum, in 2015":
      "Uno de los cinco diseños del primer referéndum de la bandera de Nueva Zelanda, en 2015",
    "Won New Zealand's first flag referendum in 2015, then lost to the current flag in 2016, 43% to 57%":
      "Ganó el primer referéndum de la bandera de Nueva Zelanda en 2015 y perdió ante la bandera actual en 2016, con un 43 % frente al 57 %",
    "Proposed for Canada before the Maple Leaf flag was adopted in 1965":
      "Propuesta para Canadá antes de que se adoptara la bandera de la hoja de arce en 1965",
    "Won the newspaper La Presse's 1926 contest for a Canadian flag":
      "Ganó el concurso del periódico La Presse de 1926 para una bandera canadiense",
    "Won a 1963 flag contest run by the magazines Weekend and Canadian Art":
      "Ganó un concurso de banderas de 1963 de las revistas Weekend y Canadian Art",
    "Proposed during Canada's Great Flag Debate of 1964":
      "Propuesta durante el gran debate de la bandera de Canadá de 1964",
    "Prime Minister Lester B. Pearson's first choice in the Great Flag Debate of 1964":
      "La preferida del primer ministro Lester B. Pearson en el gran debate de la bandera de 1964",
    "A finalist of the parliamentary flag committee in 1964":
      "Finalista del comité parlamentario de la bandera en 1964",
    "Today's flag with blue bars added for French Canada":
      "La bandera actual con franjas azules añadidas por el Canadá francófono",
    "From the Melbourne Herald's flag contest of 1900, before Federation":
      "Del concurso de banderas del Melbourne Herald de 1900, antes de la Federación",
    "An entry in the 1901 Federal Flag Design Competition":
      "Una propuesta del concurso federal de diseño de bandera de 1901",
    "Proposed in Australia's debate over a flag without the Union Jack":
      "Propuesta en el debate australiano sobre una bandera sin la Union Jack",
    "A finalist in The Daily Telegraph's flag contest of 1982":
      "Finalista del concurso de banderas de The Daily Telegraph de 1982",
    "From The Advertiser's flag contest of 1992":
      "Del concurso de banderas de The Advertiser de 1992",
    "From A Current Affair's flag contest of 1993":
      "Del concurso de banderas del programa A Current Affair de 1993",
    "One of 23 designs shortlisted for a new Fijian flag in 2015; the change was dropped in 2016":
      "Uno de los 23 diseños preseleccionados para una nueva bandera de Fiyi en 2015; el cambio se abandonó en 2016",
    "Proposed in the dispute of 1925–1928 over South Africa's first national flag":
      "Propuesta en la disputa de 1925–1928 sobre la primera bandera nacional de Sudáfrica",
    "A 1965 design with a springbok and a protea":
      "Un diseño de 1965 con un springbok y una protea",
    "On the 1993 shortlist of the Commission on National Symbols":
      "En la lista final de 1993 de la Comisión de Símbolos Nacionales",
    "Rejected in February 1994, weeks before today's flag was chosen":
      "Rechazada en febrero de 1994, semanas antes de elegirse la bandera actual",
    "Put forward by the African National Congress in 1994":
      "Presentada por el Congreso Nacional Africano en 1994",
    "Unveiled for the new Iraq in 2004, then dropped after wide criticism":
      "Presentada para el nuevo Irak en 2004 y abandonada tras muchas críticas",
    "Proposed in 2008, when Iraq was replacing its flag":
      "Propuesta en 2008, cuando Irak sustituía su bandera",
    "One of the designs weighed in 1949, when South Korea fixed the form of its flag":
      "Uno de los diseños estudiados en 1949, cuando Corea del Sur fijó la forma de su bandera",
    "Sent to The Irish Times by an unnamed reader":
      "Enviada a The Irish Times por un lector anónimo",
    "Sent to Éamon de Valera, adding a cross for Ireland's Christian faith":
      "Enviada a Éamon de Valera, con una cruz por la fe cristiana de Irlanda",
    "Printed in The Drogheda Independent":
      "Publicada en The Drogheda Independent",
    "Designed for a communist Ireland":
      "Diseñada para una Irlanda comunista",
    "One of the designs drawn up in 1604 for a flag joining England and Scotland":
      "Uno de los diseños de 1604 para una bandera que uniera Inglaterra y Escocia",
    "Proposed in 1801 to bring Ireland into the Union Flag":
      "Propuesta en 1801 para incluir a Irlanda en la Union Jack",
    "A tricolour for a British republic":
      "Una tricolor para una república británica",
    "Proposed in 2007 to add the Welsh dragon to the Union Flag":
      "Propuesta en 2007 para añadir el dragón galés a la Union Jack",
    "Drawn up for a United Kingdom without Scotland, before the 2014 referendum":
      "Pensada para un Reino Unido sin Escocia, antes del referéndum de 2014",
    "Proposed during the Weimar Republic's dispute over the national flag":
      "Propuesta durante la disputa de la República de Weimar sobre la bandera nacional",
    "Josef Wirmer's design, put forward for West Germany in 1948":
      "El diseño de Josef Wirmer, presentado para Alemania Occidental en 1948",
    "Proposed in 1948 for the new West German state":
      "Propuesta en 1948 para el nuevo Estado de Alemania Occidental",
    "Theodor Herzl's flag, described in his book The Jewish State (1896)":
      "La bandera de Theodor Herzl, descrita en su libro El Estado judío (1896)",
    "Entered in the 1948 contest for Israel's flag":
      "Presentada al concurso de 1948 para la bandera de Israel",
    "Proposed in 1814–1815, as Norway sought a flag of its own":
      "Propuesta en 1814–1815, cuando Noruega buscaba una bandera propia",
    "Proposed to the Storting in 1821, when Norway chose its flag":
      "Presentada al Storting en 1821, cuando Noruega eligió su bandera",
    "A Norwegian flag without the Christian cross, proposed in 2014":
      "Una bandera noruega sin la cruz cristiana, propuesta en 2014",
    "Proposed before Iceland adopted its flag in 1915":
      "Propuesta antes de que Islandia adoptara su bandera en 1915",
    "Independent Jamaica's first design, dropped in 1962 for looking too like Tanganyika's flag":
      "El primer diseño de la Jamaica independiente, descartado en 1962 por parecerse demasiado a la bandera de Tanganica",
    "Proposed for Jamaica's independence in 1962":
      "Propuesta para la independencia de Jamaica en 1962",
    "One of the designs offered for Bosnia and Herzegovina in 1997":
      "Uno de los diseños presentados para Bosnia y Herzegovina en 1997",
    "Put forward by High Representative Carlos Westendorp in 1997":
      "Presentada por el alto representante Carlos Westendorp en 1997",
    "Entered in the 2008 contest for Kosovo's flag":
      "Presentada al concurso de 2008 para la bandera de Kosovo",
    "A proposed change to the Philippine flag, never made":
      "Un cambio propuesto a la bandera filipina que nunca se hizo",
    "Sent in by the public in 1991, after independence":
      "Enviada por el público en 1991, tras la independencia",
    "Lost the 1995 referendum to a design based on the Soviet-era flag":
      "Perdió el referéndum de 1995 frente a un diseño basado en la bandera de la época soviética",
    "The British colonial government's design for independent Cyprus, turned down in 1959":
      "El diseño del gobierno colonial británico para la Chipre independiente, rechazado en 1959",
    "For the United Cyprus Republic of the 2004 Annan Plan, which voters rejected":
      "Para la República Unida de Chipre del Plan Annan de 2004, que los votantes rechazaron",
    "Today's design with the gold and aquamarine swapped; the Bahamas kept its own":
      "El diseño actual con el oro y el aguamarina intercambiados; las Bahamas conservaron el suyo",
    "Lord Mountbatten's 1947 suggestion, with the Union Jack in the corner; India turned it down":
      "La sugerencia de lord Mountbatten de 1947, con la Union Jack en la esquina; la India la rechazó",
    "Mao Zedong's first choice in 1949, dropped after criticism of its yellow stripe":
      "La primera opción de Mao Zedong en 1949, descartada tras las críticas a su franja amarilla",
    "Zeng Liansong's design, the basis of China's flag":
      "El diseño de Zeng Liansong, base de la bandera de China",
    "International orange to stand out on the ice, with the emblem at the hoist so a wind-frayed flag keeps it":
      "Naranja internacional para destacar sobre el hielo, con el emblema junto al asta para que una bandera deshilachada por el viento lo conserve",
    "A white map of the continent on blue, inspired by the Antarctic Treaty emblem":
      "Un mapa blanco del continente sobre azul, inspirado en el emblema del Tratado Antártico",
    "Navy and white, with a white peak whose shadow forms a compass arrow pointing south":
      "Azul marino y blanco, con un pico blanco cuya sombra forma una flecha de brújula que apunta al sur",
    "Bartram's 2024 redesign: the continent in multicolored dots, for the microplastics in Antarctica":
      "El rediseño de Bartram de 2024: el continente con puntos de colores, por los microplásticos en la Antártida",
    // ── Codex: Greek Life, each organization's line, its flag in words or its colors (data/greekLife.ts; CodexScreen → GreekDetail) ──
    "Founded at the University of Alabama in 1856; the only national fraternity founded in the antebellum South":
      "Fundada en 1856 en la University of Alabama; la única fraternidad nacional fundada en el Sur antes de la guerra de Secesión",
    "Founded at Miami University in 1855 by members who split from Delta Kappa Epsilon":
      "Fundada en 1855 en la Miami University por miembros que se separaron de Delta Kappa Epsilon",
    "Founded at the University of Virginia in 1868; known as PIKE":
      "Fundada en 1868 en la University of Virginia; conocida como PIKE",
    "Founded at Richmond College, now the University of Richmond, in 1901; known as SigEp":
      "Fundada en 1901 en el Richmond College, hoy University of Richmond; conocida como SigEp",
    "Founded at the University of Virginia in 1869; one of the largest fraternities":
      "Fundada en 1869 en la University of Virginia; una de las fraternidades más grandes",
    "Founded at the Virginia Military Institute in 1865; part of the Lexington Triad":
      "Fundada en 1865 en el Virginia Military Institute; parte de la Lexington Triad",
    "Founded at the Virginia Military Institute in 1869; part of the Lexington Triad":
      "Fundada en 1869 en el Virginia Military Institute; parte de la Lexington Triad",
    "Founded at Boston University in 1909; the third-largest fraternity by members initiated":
      "Fundada en 1909 en la Boston University; la tercera fraternidad más grande por miembros iniciados",
    "Founded at Miami University in 1848; part of the Miami Triad":
      "Fundada en 1848 en la Miami University; parte de la Miami Triad",
    "Founded at Miami University in 1839; the oldest of the Miami Triad":
      "Fundada en 1839 en la Miami University; la más antigua de la Miami Triad",
    "Founded at Bethany College, then in Virginia, in 1858":
      "Fundada en 1858 en el Bethany College, entonces en Virginia",
    "Founded at Jefferson College, Pennsylvania, in 1848; known as FIJI":
      "Fundada en 1848 en el Jefferson College, Pensilvania; conocida como FIJI",
    "Founded at Norwich University, then in Norwich, Vermont, in 1856":
      "Fundada en 1856 en la Norwich University, entonces en Norwich, Vermont",
    "Founded at the College of Charleston in 1904":
      "Fundada en 1904 en el College of Charleston",
    "Founded at Washington College, now Washington and Lee University, in 1865":
      "Fundada en 1865 en el Washington College, hoy Washington and Lee University",
    "Founded at the City College of New York in 1899, open to men of every faith":
      "Fundada en 1899 en el City College of New York, abierta a hombres de todas las religiones",
    "Founded at Jefferson College, Pennsylvania, in 1852; half of the Jefferson Duo":
      "Fundada en 1852 en el Jefferson College, Pensilvania; una mitad del Jefferson Duo",
    "Founded at Yale in 1845; the tenth-oldest social fraternity in the United States":
      "Fundada en 1845 en Yale; la décima fraternidad social más antigua de Estados Unidos",
    "Founded at Illinois Wesleyan University in 1899; known as Teke":
      "Fundada en 1899 en la Illinois Wesleyan University; conocida como Teke",
    "Founded at the City College of New York in 1898; the first Jewish fraternity":
      "Fundada en 1898 en el City College of New York; la primera fraternidad judía",
    "Founded at New York University in 1913, on Jewish principles":
      "Fundada en 1913 en la New York University, sobre principios judíos",
    "Founded at Cornell University in 1890 as a fraternity for law students":
      "Fundada en 1890 en la Cornell University como fraternidad de estudiantes de Derecho",
    "Founded at Williams College in 1834; the sixth-oldest men's Greek-letter fraternity":
      "Fundada en 1834 en el Williams College; la sexta fraternidad masculina de letras griegas más antigua",
    "Founded at the University of Pennsylvania in 1850; its members are called Skulls":
      "Fundada en 1850 en la University of Pennsylvania; a sus miembros los llaman Skulls",
    "Founded at Massachusetts Agricultural College, now UMass Amherst, in 1873":
      "Fundada en 1873 en el Massachusetts Agricultural College, hoy UMass Amherst",
    "Founded at Vincennes University, Indiana, in 1897":
      "Fundada en 1897 en la Vincennes University, Indiana",
    "Founded at Rensselaer Polytechnic Institute in 1864; the only fraternity founded during the Civil War":
      "Fundada en 1864 en el Rensselaer Polytechnic Institute; la única fraternidad fundada durante la guerra de Secesión",
    "Founded at the University of Michigan in 1904 by undergraduate Freemasons":
      "Fundada en 1904 en la University of Michigan por estudiantes masones",
    "Founded at Ohio State University in 1904; a fraternity for agriculture":
      "Fundada en 1904 en la Ohio State University; una fraternidad dedicada a la agricultura",
    "Founded at Union College, New York, in 1841":
      "Fundada en 1841 en el Union College, Nueva York",
    "Founded at Yale in 1844; its flags have been to the North Pole and the Moon":
      "Fundada en 1844 en Yale; sus banderas han llegado al Polo Norte y a la Luna",
    "Founded at Union College, New York, in 1833":
      "Fundada en 1833 en el Union College, Nueva York",
    "Founded at the University of Central Missouri in 1920 by friends who had served in World War I":
      "Fundada en 1920 en la University of Central Missouri por amigos que habían servido en la Primera Guerra Mundial",
    "Founded at the University of Illinois in 1907, for students of engineering and the sciences":
      "Fundada en 1907 en la University of Illinois, para estudiantes de ingeniería y ciencias",
    "Founded at New York University in 1847; a founding member of the North American Interfraternity Conference":
      "Fundada en 1847 en la New York University; miembro fundador de la North American Interfraternity Conference",
    "Founded at the University of Missouri in 1905":
      "Fundada en 1905 en la University of Missouri",
    "Founded at Hamilton College, New York, in 1832 as a literary society":
      "Fundada en 1832 en el Hamilton College, Nueva York, como sociedad literaria",
    "Founded at the City College of New York in 1909; known as Sammy":
      "Fundada en 1909 en el City College of New York; conocida como Sammy",
    "Founded at Cornell University in 1906; the first intercollegiate Black fraternity":
      "Fundada en 1906 en la Cornell University; la primera fraternidad negra intercolegial",
    "Founded at Indiana University in 1911; a historically Black fraternity of the Divine Nine":
      "Fundada en 1911 en la Indiana University; una fraternidad históricamente negra de las Divine Nine",
    "Founded at Howard University in 1911; a founding member of the National Pan-Hellenic Council":
      "Fundada en 1911 en la Howard University; miembro fundador del National Pan-Hellenic Council",
    "Founded at Howard University in 1914; a historically Black fraternity of the Divine Nine":
      "Fundada en 1914 en la Howard University; una fraternidad históricamente negra de las Divine Nine",
    "Founded at Morgan State College, Baltimore, in 1963; the youngest of the Divine Nine":
      "Fundada en 1963 en el Morgan State College, Baltimore; la más joven de las Divine Nine",
    "Founded at UCLA in 1981; the largest Asian American interest fraternity":
      "Fundada en 1981 en la UCLA; la mayor fraternidad de interés asiático-estadounidense",
    "Founded at Kean College, New Jersey, in 1975; a Latino fraternity":
      "Fundada en 1975 en el Kean College, Nueva Jersey; una fraternidad latina",
    "Founded at the University of Iowa in 1986; a multicultural fraternity with Latino roots":
      "Fundada en 1986 en la University of Iowa; una fraternidad multicultural de raíces latinas",
    "Founded at Cornell University in 1982; known as La Unidad Latina":
      "Fundada en 1982 en la Cornell University; conocida como La Unidad Latina",
    "Drawn by Globalio from the organization’s flag":
      "Dibujada por Globalio a partir de la bandera de la organización",
    "Founded at Texas Tech University in 1987; a multicultural fraternity":
      "Fundada en 1987 en la Texas Tech University; una fraternidad multicultural",
    "Founded at Oklahoma A&M College, now Oklahoma State University, in 1919; the honorary fraternity for college band members":
      "Fundada en 1919 en el Oklahoma A&M College, hoy Oklahoma State University; la fraternidad honoraria de los miembros de bandas universitarias",
    "Founded at the University of Dayton in 1999; a fraternity for Eagle Scouts":
      "Fundada en 1999 en la Universidad de Dayton; una fraternidad para Eagle Scouts",
    "Founded at DePauw University, Indiana, in 1885":
      "Fundada en 1885 en la DePauw University, Indiana",
    "Founded at Wesleyan College, Georgia, in 1851; the oldest secret society for women":
      "Fundada en 1851 en el Wesleyan College, Georgia; la sociedad secreta femenina más antigua",
    "Founded at Barnard College in 1909 by seven Jewish students":
      "Fundada en 1909 en el Barnard College por siete estudiantes judías",
    "Founded at Syracuse University in 1904; the youngest of the Syracuse Triad":
      "Fundada en 1904 en la Syracuse University; la más joven de la Syracuse Triad",
    "Founded at Barnard College, New York, in 1897":
      "Fundada en 1897 en el Barnard College, Nueva York",
    "Founded at Syracuse University in 1872; the first women's fraternity in the Northeast":
      "Fundada en 1872 en la Syracuse University; la primera fraternidad femenina del noreste",
    "Founded at what is now Longwood University, Virginia, in 1901":
      "Fundada en 1901 en la actual Longwood University, Virginia",
    "Founded at Michigan State Normal College, now Eastern Michigan University, in 1899":
      "Fundada en 1899 en el Michigan State Normal College, hoy Eastern Michigan University",
    "Founded at Lombard College, Illinois, in 1893":
      "Fundada en 1893 en el Lombard College, Illinois",
    "Founded at the University of Arkansas in 1895; the largest women's fraternity":
      "Fundada en 1895 en la University of Arkansas; la mayor fraternidad femenina",
    "Founded at Boston University in 1888; known as Tri Delta":
      "Fundada en 1888 en la Boston University; conocida como Tri Delta",
    "Founded at the Lewis School in Oxford, Mississippi, in 1873":
      "Fundada en 1873 en la Lewis School de Oxford, Misisipi",
    "Founded at New York University Law School in 1917":
      "Fundada en 1917 en la Facultad de Derecho de la New York University",
    "Founded at Miami University in 1902":
      "Fundada en 1902 en la Miami University",
    "Founded at Syracuse University in 1874; the first to call itself a sorority":
      "Fundada en 1874 en la Syracuse University; la primera en llamarse sorority",
    "Founded at DePauw University in 1870; the first Greek-letter fraternity for women":
      "Fundada en 1870 en la DePauw University; la primera fraternidad de letras griegas para mujeres",
    "Founded at what is now Longwood University, Virginia, in 1897":
      "Fundada en 1897 en la actual Longwood University, Virginia",
    "Founded at Monmouth College, Illinois, in 1870":
      "Fundada en 1870 en el Monmouth College, Illinois",
    "Founded at Wesleyan College, Georgia, in 1852 as the Philomathean Society":
      "Fundada en 1852 en el Wesleyan College, Georgia, como Philomathean Society",
    "Founded at Hunter College in 1913; the first nonsectarian sorority":
      "Fundada en 1913 en el Hunter College; la primera sororidad no confesional",
    "Founded at Monmouth College, Illinois, in 1867 as I.C. Sorosis":
      "Fundada en 1867 en el Monmouth College, Illinois, como I.C. Sorosis",
    "Founded at Cornell University in 1917 by Jewish women":
      "Fundada en 1917 en la Cornell University por mujeres judías",
    "Founded at Colby College, Maine, in 1874":
      "Fundada en 1874 en el Colby College, Maine",
    "Founded at what is now Longwood University, Virginia, in 1898; known as Tri Sigma":
      "Fundada en 1898 en la actual Longwood University, Virginia; conocida como Tri Sigma",
    "Founded at the University of Michigan in 1912":
      "Fundada en 1912 en la University of Michigan",
    "Founded at what is now Longwood University, Virginia, in 1898":
      "Fundada en 1898 en la actual Longwood University, Virginia",
    "Founded at Howard University in 1908; a historically Black sorority of the Divine Nine":
      "Fundada en 1908 en la Howard University; una sororidad históricamente negra de las Divine Nine",
    "Founded at Howard University in 1913 by 22 women":
      "Fundada en 1913 en la Howard University por 22 mujeres",
    "Founded at Howard University in 1920; a historically Black sorority of the Divine Nine":
      "Fundada en 1920 en la Howard University; una sororidad históricamente negra de las Divine Nine",
    "Founded in Indianapolis in 1922 by seven teachers":
      "Fundada en 1922 en Indianápolis por siete maestras",
    "Founded at Kean College, New Jersey, in 1975; the first Latina sorority":
      "Fundada en 1975 en el Kean College, Nueva Jersey; la primera sororidad latina",
    "Founded at the University of Iowa in 1990; a multicultural sorority":
      "Fundada en 1990 en la University of Iowa; una sororidad multicultural",
    "Founded at the University of California, Berkeley, in 1990; an Asian American interest sorority":
      "Fundada en 1990 en la University of California, Berkeley; una sororidad de interés asiático-estadounidense",
    "Founded at Texas Tech University in 1987; a Latina service sorority":
      "Fundada en 1987 en la Texas Tech University; una sororidad latina de servicio",
    "Purple, with a red diagonal band edged in gold and a gold star on the band":
      "Morada, con una franja diagonal roja ribeteada en oro y una estrella dorada sobre ella",
    "Purple, with a gold cross and crescent bearing a green shield with ΛΧΑ in gold, inside a triangle of three gold stars":
      "Morada, con una cruz y una media luna doradas que llevan un escudo verde con ΛΧΑ en oro, dentro de un triángulo de tres estrellas doradas",
    "Three vertical stripes: blue with three white stars, white with ΦΔΘ in blue, and blue with three white stars":
      "Tres franjas verticales: azul con tres estrellas blancas, blanca con ΦΔΘ en azul y azul con tres estrellas blancas",
    "Three horizontal stripes of blue, white and blue, with three stars in a triangle around the Beta dragon":
      "Tres franjas horizontales azul, blanca y azul, con tres estrellas en triángulo alrededor del dragón de Beta",
    "A purple field with a gold center, and the letters ΔΤΔ in white, edged in purple, in the upper corner":
      "Un campo morado con el centro dorado y las letras ΔΤΔ en blanco, ribeteadas de morado, en la esquina superior",
    "Three equal horizontal stripes of black, white and gold, with a coiled gold serpent in the center":
      "Tres franjas horizontales iguales, negra, blanca y dorada, con una serpiente dorada enroscada en el centro",
    "A cherry-red field with a gray diagonal band bearing five cherry-red outlined triangles":
      "Un campo rojo cereza con una franja diagonal gris que lleva cinco triángulos huecos rojo cereza",
    "Light blue stripes at each side and a white center stripe with the letters ZBT in gold":
      "Franjas celestes a cada lado y una franja central blanca con las letras ZBT en oro",
    "Black, with the letters ΦΚΣ in the center and a skull and crossbones in the upper corner, both in gold":
      "Negra, con las letras ΦΚΣ en el centro y una calavera con dos tibias en la esquina superior, ambas en oro",
    "Three horizontal stripes of red, silver and red, with ΦΣΚ on the silver and the Tumbling T's in a triangle at the top left":
      "Tres franjas horizontales roja, plateada y roja, con ΦΣΚ en la plateada y las Tumbling T's en un triángulo arriba a la izquierda",
    "Three vertical stripes of gold, black and gold, with the coat of arms in the center and the name in gold above it":
      "Tres franjas verticales dorada, negra y dorada, con el escudo de armas en el centro y el nombre en oro encima",
    "Three stripes of blue, gold and crimson, with a rampant lion on the gold":
      "Tres franjas azul, dorada y carmesí, con un león rampante sobre la dorada",
    "A gray field with a yellow T, and the coat of arms on the T":
      "Un campo gris con una T amarilla y el escudo de armas sobre la T",
    "Three horizontal stripes: dark blue with ten gold stars, light blue with ΑΞΔ in gold, and dark blue with a gold quill":
      "Tres franjas horizontales: azul oscuro con diez estrellas doradas, celeste con ΑΞΔ en oro y azul oscuro con una pluma dorada",
    "A white pennant with the letters ΚΔ in olive green":
      "Un banderín blanco con las letras ΚΔ en verde oliva",
    "In turquoise blue and steel gray, with the coat of arms ringed by the words Zeta Tau Alpha":
      "En azul turquesa y gris acero, con el escudo de armas rodeado por las palabras Zeta Tau Alpha",
    "royal purple and old gold":
      "púrpura real y oro viejo",
    "garnet and old gold":
      "granate y oro viejo",
    "scarlet, white and emerald green":
      "escarlata, blanco y verde esmeralda",
    "nile green and carnation white":
      "verde Nilo y blanco clavel",
    "gold and blue":
      "dorado y azul",
    "azure blue and silver":
      "azul celeste y plata",
    "dark green and gold":
      "verde oscuro y dorado",
    "purple and gold":
      "morado y dorado",
    "garnet and gold":
      "granate y dorado",
    "azure blue and white":
      "azul celeste y blanco",
    "green, white and gold":
      "verde, blanco y dorado",
    "purple and white":
      "morado y blanco",
    "old gold and black":
      "oro viejo y negro",
    "crimson and cream":
      "carmesí y crema",
    "royal blue and white":
      "azul real y blanco",
    "charcoal brown and gilded gold":
      "marrón carbón y oro dorado",
    "brown and white":
      "marrón y blanco",
    "royal purple and white":
      "púrpura real y blanco",
    "brown, gold, white and red":
      "marrón, dorado, blanco y rojo",
    "scarlet, silver and black":
      "escarlata, plata y negro",
    "scarlet red and olive green":
      "rojo escarlata y verde oliva",
    "azure and white":
      "azur y blanco",
    "green and white":
      "verde y blanco",
    "red, buff and green":
      "rojo, beige y verde",
    "cardinal":
      "rojo cardenal",
    "bordeaux and silver":
      "burdeos y plata",
    "crimson, pearl white, palm green and gold":
      "carmesí, blanco perla, verde palma y dorado",
    "emerald green and gold":
      "verde esmeralda y dorado",
    "cardinal and straw":
      "rojo cardenal y pajizo",
    "silver, gold and cerulean blue":
      "plata, dorado y azul cerúleo",
    "bronze, pink and blue":
      "bronce, rosa y azul",
    "royal purple and pure gold":
      "púrpura real y oro puro",
    "rose and green":
      "rosa y verde",
    "pink and brown":
      "rosa y marrón",
    "black and gold":
      "negro y dorado",
    "dark blue and light blue":
      "azul oscuro y celeste",
    "rose and white":
      "rosa y blanco",
    "king blue and gold":
      "azul rey y dorado",
    "wine and silver blue":
      "vino y azul plateado",
    "café au lait and old blue":
      "café con leche y azul antiguo",
    "maroon and lavender":
      "granate y lavanda",
    "blue, gold and silver":
      "azul, dorado y plata",
    "salmon pink and apple green":
      "rosa salmón y verde manzana",
    "royal blue and gold":
      "azul real y dorado",
    "burgundy and gray":
      "burdeos y gris",
    "shocking pink and majestic purple":
      "rosa intenso y púrpura majestuoso",
    "pink and maroon":
      "rosa y granate",
    "Three vertical stripes of crimson, white and old gold, with an eight-pointed cross on the white":
      "Tres franjas verticales carmesí, blanca y oro viejo, con una cruz de ocho puntas sobre la blanca",
    "military red and white":
      "rojo militar y blanco",
    "red and buff":
      "rojo y beige",
  },
}

export default part
