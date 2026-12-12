import { fp } from "./flagUrl"

export type HistoricalRegion = "Europe" | "Asia & Oceania" | "Americas" | "Africa & Middle East"

export interface HistoricalEntity {
  id: string
  name: string
  era: string
  region: HistoricalRegion
  flagUrl: string
  note: string
  /** ISO-2 code of the modern country this state is surfaced under in the Codex.
   *  Left undefined when the flag already appears in that country's flag-history
   *  timeline, to keep the Codex "related states" section purely additive. */
  relatedCode?: string
  /** Additional modern countries this state is surfaced under — successor
   *  states of multi-national empires/federations (e.g. Yugoslavia → Bosnia,
   *  Croatia…). Same additive rule as relatedCode. */
  relatedCodes?: string[]
  /** Other names the Codex search and the Mega Codex search also find
   *  ("Almohads", "Muwahhids"); the name itself is matched anywhere in it. */
  aka?: string[]
}

export const HISTORICAL_FLAGS: HistoricalEntity[] = [
  // ── Europe & the Mediterranean ──────────────────────────────────────────────
  {
    id: "austria-hungary", name: "Austria-Hungary", era: "1867–1918", region: "Europe",
    relatedCodes: ["BA", "HU", "CZ", "SK", "SI", "HR", "PL", "UA", "RO", "RS", "IT", "ME"],
    flagUrl: fp("Civil_ensign_of_Austria-Hungary_(1869-1918).svg"),
    note: "The civil ensign split 50/50, joining the Austrian red-white-red with Hungary's colors and both shields — the Dual Monarchy never agreed on a single flag for the whole empire.",
  },
  {
    id: "kingdom-yugoslavia", name: "Kingdom of Yugoslavia", era: "1918–1941", region: "Europe",
    flagUrl: fp("Flag_of_Yugoslavia_(1918–1941).svg"), relatedCode: "RS", relatedCodes: ["BA", "HR", "SI", "MK", "ME", "XK"],
    note: "The blue-white-red Pan-Slavic tricolor symbolized the union of Serbs, Croats, and Slovenes, flown by the Kingdom until the Axis invasion of 1941.",
  },
  {
    id: "sfr-yugoslavia", name: "Socialist Yugoslavia", era: "1945–1992", region: "Europe",
    flagUrl: fp("Flag_of_Yugoslavia_(1946-1992).svg"), relatedCode: "RS", relatedCodes: ["BA", "HR", "SI", "MK", "ME", "XK"],
    note: "Tito's Partisans added a red, gold-bordered star to the tricolor; it marked the country's communist character until the federation's violent breakup in the 1990s.",
  },
  {
    id: "czechoslovakia", name: "Czechoslovakia", era: "1920–1992", region: "Europe",
    flagUrl: fp("Flag_of_the_Czech_Republic.svg"), relatedCode: "CZ", relatedCodes: ["SK"],
    note: "Adopted in 1920 with a blue hoist wedge to tell it apart from Poland's flag. Czechia kept it after the 1993 split, despite a clause meant to bar successor states from reusing it.",
  },
  {
    id: "german-empire", name: "German Empire", era: "1871–1918", region: "Europe",
    flagUrl: fp("Flag_of_the_German_Empire.svg"), relatedCode: "DE",
    note: "The black-white-red tricolor combined Prussia's black-and-white with the Hanseatic red-and-white. It was officially adopted as the national flag only in 1892.",
  },
  {
    id: "weimar", name: "Weimar Republic", era: "1919–1933", region: "Europe",
    flagUrl: fp("Flag_of_Germany_(3-2_aspect_ratio).svg"), relatedCode: "DE",
    note: "The black-red-gold tricolor revived the colors of the 1848 liberal revolution, deliberately tying the new democracy to earlier anti-autocratic movements.",
  },
  {
    id: "nazi-germany", name: "Nazi Germany", era: "1935–1945", region: "Europe",
    flagUrl: fp("Flag_of_the_German_Reich_(1935–1945).svg"), relatedCode: "DE",
    note: "The swastika flag of the Nazi regime, which started the Second World War in Europe and carried out the Holocaust, became Germany's sole national flag in 1935. It was banned after the regime's defeat in 1945; its public display is banned in Germany outside education, art and research, and the country returned to the black-red-gold of the Weimar era.",
  },
  {
    id: "east-germany", name: "East Germany (GDR)", era: "1959–1990", region: "Europe",
    flagUrl: fp("Flag_of_East_Germany.svg"), relatedCode: "DE",
    note: "The hammer-and-compass-in-wheat emblem represented workers, intelligentsia, and farmers. Before 1959 East and West Germany flew the identical plain tricolor.",
  },
  {
    id: "prussia", name: "Kingdom of Prussia", era: "1701–1918", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Prussia_(1803-1892).svg"), relatedCode: "DE",
    note: "The black eagle on white was the arms of the Prussian kings, and the black-and-white colors go back to the Teutonic Knights' black cross on white. Prussia's black and white later supplied two of the three colors of the German Empire's flag.",
  },
  {
    id: "russian-empire", name: "Russian Empire", era: "1858–1896", region: "Europe",
    relatedCodes: ["FI", "UA", "BY"],
    flagUrl: fp("Flag_of_the_Russian_Empire_(black-yellow-white).svg"),
    note: "The black-yellow-white 'imperial colors', taken from the state coat of arms, were introduced under Alexander II in 1858. They flew until 1896, when Nicholas II confirmed the white-blue-red tricolor as the national flag.",
  },
  {
    id: "soviet-union", name: "Soviet Union", era: "1922–1991", region: "Europe",
    relatedCodes: ["UA", "BY", "MD", "GE", "AM", "AZ", "KZ", "KG", "TJ", "TM", "UZ", "LT", "LV", "EE"],
    flagUrl: fp("Flag_of_the_Soviet_Union.svg"),
    note: "The gold hammer and sickle beneath a red star stood for the worker-peasant alliance. The exact shade and proportions were fixed by Soviet law in 1955.",
  },
  {
    id: "byzantine", name: "Byzantine Empire", era: "1261–1453", region: "Europe",
    flagUrl: fp("Byzantine_imperial_flag,_14th_century.svg"), relatedCode: "GR", relatedCodes: ["TR"],
    note: "The four gold firesteels (often glossed 'King of Kings, Ruling over Kings') were the emblem of the Palaiologos dynasty, the last imperial house, which fell with Constantinople in 1453.",
  },
  {
    id: "holy-roman-empire", name: "Holy Roman Empire", era: "962–1806", region: "Europe",
    flagUrl: fp("Banner_of_the_Holy_Roman_Emperor_with_haloes_(1430-1806).svg"), relatedCode: "DE",
    note: "The black eagle on gold was the Emperor's banner. It became double-headed under Sigismund in the 1430s, while the single-headed eagle was kept for the King of the Romans.",
  },
  {
    id: "venice", name: "Republic of Venice", era: "697–1797", region: "Europe",
    flagUrl: fp("Flag_of_the_Republic_of_Venice.svg"), relatedCode: "IT",
    note: "The golden winged Lion of St Mark holds an open Gospel; by tradition the book was shown open in peacetime and the lion grasped a sword in war.",
  },
  {
    id: "two-sicilies", name: "Kingdom of the Two Sicilies", era: "1816–1861", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_the_Two_Sicilies_(1816).svg"), relatedCode: "IT",
    note: "The white Bourbon field carries an elaborate coat of arms of the many southern Italian domains the dynasty ruled, until Garibaldi's forces conquered it in 1860–61.",
  },
  {
    id: "papal-states", name: "Papal States", era: "1825–1870", region: "Europe",
    flagUrl: fp("Flag_of_the_Papal_States_(1825-1870).svg"), relatedCode: "VA",
    note: "The yellow-and-white vertical bicolor with the crossed keys of St Peter beneath the papal tiara is the direct ancestor of today's Vatican City flag.",
  },
  {
    id: "sardinia", name: "Kingdom of Sardinia", era: "1816–1848", region: "Europe",
    flagUrl: fp("Civil_Flag_and_Civil_Ensign_of_the_Kingdom_of_Sardinia_(1816-1848).svg"), relatedCode: "IT",
    note: "The civil flag and ensign of the Savoyard states: a blue field with the white-on-red cross of Savoy in the canton. In 1848 Sardinia switched to the tricolor with the Savoy shield, which became the basis of the Kingdom of Italy's flag.",
  },
  {
    id: "genoa", name: "Republic of Genoa", era: "1099–1797", region: "Europe",
    flagUrl: fp("Flag_of_Genoa.svg"), relatedCode: "IT",
    note: "The red cross of St George on white was Genoa's medieval ensign and is still the city's flag. By one account England paid Genoa in 1190 for the right to fly it for naval protection.",
  },
  {
    id: "danzig", name: "Free City of Danzig", era: "1920–1939", region: "Europe",
    flagUrl: fp("Flag_of_the_Free_City_of_Danzig.svg"), relatedCode: "PL",
    note: "Two white crosses and a gold crown on red, from the city's medieval arms. This League of Nations-administered free city was the flashpoint where World War II began.",
  },
  {
    id: "cisalpine", name: "Cisalpine Republic", era: "1797–1802", region: "Europe",
    flagUrl: fp("Flag_of_the_Repubblica_Cisalpina.svg"), relatedCode: "IT",
    note: "This Napoleonic sister republic in northern Italy flew a vertical green-white-red tricolor modeled on revolutionary France — a direct forerunner of the modern Italian flag.",
  },
  {
    id: "florence", name: "Republic of Florence", era: "1115–1532", region: "Europe",
    flagUrl: fp("Flag_of_Florence.svg"), relatedCode: "IT",
    note: "The red giglio, a stylized lily, on white was the emblem of the medieval commune and is still the city's flag. Florence reversed the earlier white-on-red Ghibelline lily to mark its Guelph allegiance.",
  },
  {
    id: "siena", name: "Republic of Siena", era: "1125–1555", region: "Europe",
    flagUrl: fp("Flag_of_Siena.svg"), relatedCode: "IT",
    note: "The black-and-white Balzana, still Siena's flag, is said to recall the white and black smoke that rose when the city's legendary founders Senius and Aschius made sacrifices on its hills.",
  },
  {
    id: "noli", name: "Republic of Noli", era: "1192–1797", region: "Europe",
    flagUrl: fp("Flag_of_the_Republic_of_Noli.svg"), relatedCode: "IT",
    note: "One of the smallest and least-known Italian maritime republics, this tiny Ligurian town governed itself for six centuries under the protection of allied Genoa.",
  },
  {
    id: "duchy-of-savoy", name: "Duchy of Savoy", era: "1416–1847", region: "Europe",
    flagUrl: fp("Flag_of_Savoie.svg"), relatedCode: "IT", relatedCodes: ["FR"],
    note: "The white cross on red of the House of Savoy, still the flag of Savoie in France. The dynasty ruled an Alpine state straddling France and Italy and became the royal house of a united Italy.",
  },
  {
    id: "duchy-of-modena", name: "Duchy of Modena and Reggio", era: "1452–1859", region: "Europe",
    flagUrl: fp("State_Flag_of_the_Duchy_of_Modena_and_Reggio_(1830-1859).svg"), relatedCode: "IT",
    note: "Ruled by the Este dynasty and later the Austrian Habsburg-Este line, whose crowned arms are on this 1830–1859 state flag, until the duchy was absorbed into unified Italy.",
  },
  {
    id: "duchy-of-mantua", name: "Duchy of Mantua", era: "1530–1708", region: "Europe",
    flagUrl: fp("Flag_of_the_Duchy_of_Mantua_(1575–1707).svg"), relatedCode: "IT",
    note: "The Gonzaga dynasty's duchy in the Po plain, a great Renaissance art and music center, flew a flag quartered with their eagles and lions before passing to Austria.",
  },
  {
    id: "duchy-of-ferrara", name: "Duchy of Ferrara", era: "1471–1598", region: "Europe",
    flagUrl: fp("Flag_of_Ferrara.svg"), relatedCode: "IT",
    note: "The Este capital and a brilliant Renaissance court; when the last legitimate Este duke died without heirs in 1597, the Pope reclaimed Ferrara for the Papal States.",
  },
  {
    id: "duchy-of-urbino", name: "Duchy of Urbino", era: "1443–1631", region: "Europe",
    flagUrl: fp("Flag_of_Duchy_of_Urbino.svg"), relatedCode: "IT",
    note: "The Montefeltro and later Della Rovere dukes made Urbino one of the foremost humanist courts of the Renaissance, birthplace of the painter Raphael.",
  },
  {
    id: "montferrat", name: "Marquisate of Montferrat", era: "961–1574", region: "Europe",
    flagUrl: fp("Flag_of_Montferrat.svg"), relatedCode: "IT",
    note: "A long-lived northern Italian march whose Aleramici marquises led crusades and even briefly held the throne of the Kingdom of Thessalonica.",
  },
  {
    id: "kingdom-naples", name: "Kingdom of Naples", era: "1282–1816", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Naples.svg"), relatedCode: "IT",
    note: "The southern kingdom ruled from Naples before its 1816 merger with Sicily; its white flag bore the arms of the successive Aragonese, Spanish, and Bourbon dynasties that held it.",
  },
  {
    id: "kingdom-naples-1811", name: "Kingdom of Naples (Napoleonic)", era: "1808–1815", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Naples_(1811).svg"), relatedCode: "IT",
    note: "Under Napoleon's marshal Joachim Murat, Naples adopted this flag in 1811, with arms showing the black horse of Naples and the three-legged emblem of Sicily. Murat was deposed and executed in 1815.",
  },
  {
    id: "transpadane", name: "Transpadane Republic", era: "1796–1797", region: "Europe",
    flagUrl: fp("Flag_of_the_Repubblica_Transpadana.svg"), relatedCode: "IT",
    note: "A short-lived Napoleonic sister republic around Milan that flew a vertical green-white-red tricolor, soon merged with the Cispadane Republic to form the Cisalpine Republic.",
  },
  {
    id: "roman-republic-1798", name: "Roman Republic (1798)", era: "1798–1799", region: "Europe",
    flagUrl: fp("Flag_of_the_Repubblica_Romana_(1798).svg"), relatedCode: "IT",
    note: "A Napoleonic republic proclaimed after French troops seized Rome and deposed Pope Pius VI; its black-white-red tricolor flew until Neapolitan and Austrian forces restored papal rule.",
  },
  {
    id: "regency-carnaro", name: "Italian Regency of Carnaro", era: "1919–1920", region: "Europe",
    flagUrl: fp("Ensign_of_the_Regency_of_Carnaro_(1920).svg"), relatedCode: "HR",
    note: "Poet Gabriele D'Annunzio's quasi-anarchic statelet at Fiume, whose flag bore the constellation of Ursa Major and the motto 'Quis contra nos?' — 'Who is against us?'.",
  },
  {
    id: "ossola", name: "Partisan Republic of Ossola", era: "1944", region: "Europe",
    flagUrl: fp("Flag_of_the_Italian_Partisan_Republic_of_Ossola.svg"), relatedCode: "IT",
    note: "A free zone liberated by anti-Fascist partisans in the Alps near the Swiss border, self-governing for forty days in 1944 before German and Fascist forces retook it.",
  },
  {
    id: "alba", name: "Republic of Alba (1796)", era: "1796", region: "Europe",
    flagUrl: fp("Flag_of_the_Republic_of_Alba.svg"), relatedCode: "IT",
    note: "A revolutionary republic proclaimed when French troops took the Piedmontese town of Alba on April 26, 1796. It lasted two days, until the Armistice of Cherasco handed Piedmont back to the King of Sardinia. Its flag was a red, blue and yellow vertical tricolor.",
  },
  {
    id: "italian-social-republic", name: "Italian Social Republic", era: "1943–1945", region: "Europe",
    flagUrl: fp("War_flag_of_the_Italian_Social_Republic.svg"), relatedCode: "IT",
    note: "Mussolini's German-backed rump state in northern Italy, often called the Republic of Salò; its war flag added a fasces-clutching eagle to the tricolor.",
  },
  {
    id: "smom", name: "Sovereign Military Order of Malta", era: "1113–present", region: "Europe",
    flagUrl: fp("Flag_of_the_Sovereign_Military_Order_of_Malta.svg"), relatedCode: "MT",
    note: "This plain white cross on red is the Order's state flag. Its other flag, for its charitable works, shows the white eight-pointed Maltese cross, whose points are traditionally said to stand for the eight Beatitudes.",
  },

  // ── Asia & Oceania ──────────────────────────────────────────────────────────
  {
    id: "qing", name: "Qing Dynasty", era: "1889–1912", region: "Asia & Oceania", relatedCode: "CN",
    flagUrl: fp("Flag_of_the_Qing_dynasty_(1889-1912).svg"),
    note: "The 'Yellow Dragon Flag' shows the Azure Dragon chasing a flaming pearl. It began as a triangular naval ensign in 1862 and became China's first true national flag in 1889.",
  },
  {
    id: "roc-fivecolor", name: "Republic of China (1912)", era: "1912–1928", region: "Asia & Oceania", relatedCode: "CN",
    flagUrl: fp("Flag_of_the_Republic_of_China_1912-1928.svg"),
    note: "The five stripes stood for the Han, Manchu, Mongol, Hui, and Tibetan peoples under the 'Five Races Under One Union' ideal, until the KMT's Blue Sky flag replaced it in 1928.",
  },
  {
    id: "manchukuo", name: "Manchukuo", era: "1932–1945", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Manchukuo.svg"), relatedCode: "CN",
    note: "The Japanese puppet state's yellow flag with a four-color canton. Its head of state was Puyi — the same man who had been the last Qing emperor as a child.",
  },
  {
    id: "tokugawa", name: "Tokugawa Shogunate", era: "1603–1868", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Tokugawa_Shogunate.svg"), relatedCode: "JP",
    note: "This white flag with a black vertical band, the nakaguro, marked the shogunate's own ships; Enomoto Takeaki's breakaway fleet still flew it in 1868–69. The shogunate ruled Japan from Edo for over two and a half centuries.",
  },
  {
    id: "empire-japan", name: "Empire of Japan", era: "1870–1945", region: "Asia & Oceania", relatedCode: "JP",
    flagUrl: fp("War_flag_of_the_Imperial_Japanese_Army.svg"),
    note: "The 16-rayed Rising Sun was adopted as the Imperial Japanese Army's war flag in 1870. The design lives on: Japan's Maritime Self-Defense Force flies the 16-ray naval version, with the sun set toward the hoist.",
  },
  {
    id: "hawaii", name: "Kingdom of Hawaii", era: "1845–1893", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Hawaii.svg"), relatedCode: "US",
    note: "Identical to the modern US state flag: a Union Jack canton (a nod to British friendship under Kamehameha I) over eight stripes for the eight main islands.",
  },
  {
    id: "ezo", name: "Republic of Ezo", era: "1869", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Republic_of_Ezo.svg"), relatedCode: "JP",
    note: "Founded by rebel Tokugawa naval officer Enomoto Takeaki on Hokkaido, it chose its leaders in a vote among its officers, often called the first election held in Japan. It lasted barely five months.",
  },
  {
    id: "empire-vietnam", name: "Empire of Vietnam", era: "1945", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Empire_of_Vietnam_(1945).svg"), relatedCode: "VN",
    note: "A yellow flag with a red 'li' trigram from the I Ching, symbolizing the south. It flew over the short-lived Japanese-sponsored Empire of Vietnam in 1945.",
  },
  {
    id: "south-vietnam", name: "South Vietnam", era: "1948–1975", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_South_Vietnam.svg"), relatedCode: "VN",
    note: "The 'Heritage Flag' — three red stripes on yellow for the three regions of Vietnam. It is still flown by Vietnamese diaspora communities worldwide.",
  },
  {
    id: "khmer-republic", name: "Khmer Republic", era: "1970–1975", region: "Asia & Oceania", relatedCode: "KH",
    flagUrl: fp("Flag_of_the_Khmer_Republic.svg"),
    note: "Lon Nol's republic replaced the royal flag; its three white stars stand for the nation, religion, and republic. Angkor Wat has appeared on almost every Cambodian national flag since the 1800s.",
  },
  {
    id: "sarawak", name: "Kingdom of Sarawak", era: "1870–1946", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Raj_of_Sarawak_(1870).svg"), relatedCode: "MY",
    note: "Sarawak was privately ruled by the Brooke family, English 'White Rajahs', for over a century. The split black-and-red cross is from the Brooke coat of arms.",
  },
  {
    id: "sulu", name: "Sultanate of Sulu", era: "1457–1915", region: "Asia & Oceania",
    flagUrl: fp("Late_19th_Century_Flag_of_Sulu.svg"), relatedCode: "PH",
    note: "The Sulu Sultanate controlled the seas between the southern Philippines and Borneo; its 1878 lease of North Borneo is the root of the still-active Sabah dispute.",
  },
  {
    id: "malacca", name: "Sultanate of Malacca", era: "1400–1511", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Malacca.svg"), relatedCode: "MY",
    note: "The 15th-century sultanate was a great Malay trading power. No authenticated banner of the period survives, so the modern Malacca state flag is shown.",
  },
  {
    id: "tibet", name: "Tibet", era: "1916–1951", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Tibet.svg"), relatedCode: "CN",
    note: "The 'Snow Lion Flag' shows two snow lions holding a jewel before a sun over a snow mountain. Introduced by the 13th Dalai Lama in 1916, it is banned in China but still flown by the Tibetan government-in-exile.",
  },
  {
    id: "siam", name: "Siam", era: "1855–1916", region: "Asia & Oceania", relatedCode: "TH",
    flagUrl: fp("Flag_of_Siam_(1855).svg"),
    note: "King Mongkut (Rama IV) placed a white royal elephant — a sacred symbol of royal power — on a plain red field after foreign traders couldn't distinguish Siam's earlier banner.",
  },

  // ── The Americas ────────────────────────────────────────────────────────────
  {
    id: "gran-colombia", name: "Gran Colombia", era: "1819–1831", region: "Americas",
    flagUrl: fp("Flag_of_the_Gran_Colombia.svg"), relatedCode: "CO", relatedCodes: ["VE", "EC", "PA"],
    note: "Bolívar's union of present-day Colombia, Venezuela, Ecuador, and Panama. Its yellow-blue-red tricolor is the direct ancestor of the flags of Colombia, Venezuela, and Ecuador.",
  },
  {
    id: "central-america", name: "Federal Republic of Central America", era: "1823–1841", region: "Americas",
    flagUrl: fp("Flag_of_the_Federal_Republic_of_Central_America.svg"), relatedCode: "GT", relatedCodes: ["SV", "HN", "NI", "CR"],
    note: "Its blue-white-blue stripes survive almost unchanged in the flags of Honduras, Nicaragua, El Salvador, and Guatemala. White stood for the land between the two oceans.",
  },
  {
    id: "empire-brazil", name: "Empire of Brazil", era: "1822–1889", region: "Americas", relatedCode: "BR",
    flagUrl: fp("Flag_of_Brazil_(1870–1889).svg"),
    note: "A green field with a yellow rhombus bearing the imperial arms ringed by 20 stars. The republican coup of 1889 swapped the crowned arms for the celestial globe and 'Ordem e Progresso'.",
  },
  {
    id: "texas-republic", name: "Republic of Texas", era: "1839–1845", region: "Americas",
    flagUrl: fp("Flag_of_Texas.svg"), relatedCode: "US",
    note: "The 1839 Lone Star flag became the US state flag of Texas unchanged. Its predecessor, the 'Burnet flag', was a plain gold star on blue.",
  },
  {
    id: "california-republic", name: "California Republic", era: "1846", region: "Americas",
    flagUrl: fp("First_Bear_Flag_of_California_(1846).svg"), relatedCode: "US",
    note: "The original hand-painted Bear Flag of the 25-day Bear Flag Revolt was so crude its grizzly was mocked as looking like a pig. The 1846 original burned in the 1906 San Francisco earthquake.",
  },
  {
    id: "confederate", name: "Confederate States", era: "1861–1865", region: "Americas",
    flagUrl: fp("Flag_of_the_Confederate_States_(1861–1863).svg"), relatedCode: "US",
    note: "The Confederate States were formed by eleven slave states that seceded from the United States in 1860–61 to preserve slavery. Their first national flag, the 'Stars and Bars', was so easily confused with the US flag in battle smoke that a separate square Battle Flag was created for the field.",
  },
  {
    id: "vermont-republic", name: "Vermont Republic", era: "1777–1791", region: "Americas",
    flagUrl: fp("Flag_of_the_Vermont_Republic.svg"), relatedCode: "US",
    note: "Vermont governed itself as an independent republic for 14 years before becoming the 14th US state, and its 1777 constitution abolished adult slavery. This green flag, traditionally linked to the Green Mountain Boys, is still carried by the Vermont National Guard.",
  },
  {
    id: "west-florida", name: "Republic of West Florida", era: "1810", region: "Americas",
    flagUrl: fp("Bonnie_Blue_flag.svg"), relatedCode: "US",
    note: "A single white star on blue, this 'Bonnie Blue Flag' is often called the first lone-star flag in US history; the lone star was later taken up by Texas and the Confederacy.",
  },
  {
    id: "new-granada", name: "Republic of New Granada", era: "1831–1858", region: "Americas",
    flagUrl: fp("Flag_of_New_Granada.svg"), relatedCode: "CO",
    note: "A vertical red-blue-yellow variant of the Gran Colombia colors, used after Venezuela and Ecuador split away. It later evolved into the horizontal flag of modern Colombia.",
  },
  {
    id: "rio-grande", name: "Republic of the Rio Grande", era: "1840", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_the_Rio_Grande_(historical).svg"), relatedCode: "MX",
    note: "A breakaway federalist republic of northern Mexico; its three stars stood for Coahuila, Nuevo León, and Tamaulipas. It was crushed by Mexican forces within a year.",
  },
  {
    id: "yucatan", name: "Republic of Yucatán", era: "1841–1848", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_Yucatan.svg"), relatedCode: "MX",
    note: "Red-white-red bands with a green hoist holding five white stars for its five departments. Yucatán declared independence from Mexico twice over centralist rule.",
  },
  {
    id: "first-mexican-empire", name: "First Mexican Empire", era: "1821–1823", region: "Americas", relatedCode: "MX",
    flagUrl: fp("First_flag_of_the_Mexican_Empire.svg"),
    note: "The Regency that governed Mexico in 1821, before Agustín de Iturbide was crowned, flew this diagonal white, green and red flag with stars, based on the Three Guarantees flag of the independence army. The empire then took the vertical tricolor with a crowned eagle, and the republic later removed the crown.",
  },
  {
    id: "inca-wiphala", name: "Inca / Wiphala", era: "1979–present", region: "Americas",
    flagUrl: fp("Wiphala.svg"), relatedCode: "BO",
    note: "The Wiphala is a square 7×7 rainbow patchwork; the color of its longest diagonal identifies the region. A modern Andean emblem — the Incas are not known to have used flags as such.",
  },
  {
    id: "iroquois", name: "Iroquois Confederacy", era: "1980s–present", region: "Americas",
    flagUrl: fp("Flag_of_the_Iroquois_Confederacy.svg"), relatedCode: "US",
    note: "A purple field bearing the white Hiawatha Belt: the Tree of Peace flanked by squares for the original Five Nations. Designed in the 1980s for the Haudenosaunee lacrosse team, it is the Confederacy's flag today.",
  },

  // ── Africa & the Middle East ────────────────────────────────────────────────
  {
    id: "ottoman", name: "Ottoman Empire", era: "1844–1922", region: "Africa & Middle East",
    relatedCodes: ["BA", "AL", "MK", "BG"],
    flagUrl: fp("Flag_of_the_Ottoman_Empire_(1844–1922).svg"),
    note: "The red field with white crescent and star was standardized in 1844; older Ottoman banners varied widely and often carried several crescents. The same design, with its proportions fixed in 1936, is Turkey's flag today.",
  },
  {
    id: "abbasid", name: "Abbasid Caliphate", era: "750–1258", region: "Africa & Middle East",
    flagUrl: fp("Black_flag.svg"), relatedCode: "IQ",
    note: "The Abbasids were nicknamed the 'Black Flags' — black was their dynastic color, recalling the banner of the Abbasid Revolution. They ruled a golden age from Baghdad.",
  },
  {
    id: "umayyad", name: "Umayyad Caliphate", era: "661–750", region: "Africa & Middle East",
    flagUrl: fp("White_flag_3_to_2.svg"), relatedCode: "SY",
    note: "White was the Umayyad dynastic color; the Abbasids who overthrew them in 750 took black. Ruled from Damascus, their caliphate was one of the largest empires the world had yet seen.",
  },
  {
    id: "fatimid", name: "Fatimid Caliphate", era: "909–1171", region: "Africa & Middle East",
    flagUrl: fp("Fatimid_Flag.svg"), relatedCode: "EG",
    note: "The Shia Ismaili Fatimids took white as their dynastic color, against the black of the Abbasids; this green banner is a modern illustration. They founded Cairo as their capital.",
  },
  {
    id: "ethiopian-empire", name: "Ethiopian Empire", era: "1897–1974", region: "Africa & Middle East", relatedCode: "ET",
    flagUrl: fp("Flag_of_Ethiopia_(1897-1936;_1941-1974).svg"),
    note: "The crowned Lion of Judah symbolized the Solomonic dynasty's claimed descent from King Solomon and the Queen of Sheba. Its green-yellow-red became the model for Pan-African colors.",
  },
  {
    id: "kingdom-egypt", name: "Kingdom of Egypt", era: "1922–1953", region: "Africa & Middle East",
    relatedCode: "EG",
    flagUrl: fp("Flag_of_Egypt_(1922-1958).svg"),
    note: "Adopted under King Fuad I in 1922; the green field's three stars are commonly said to represent Egypt, Nubia, and Sudan.",
  },
  {
    id: "uar", name: "United Arab Republic", era: "1958–1971", region: "Africa & Middle East",
    relatedCodes: ["SY"],
    flagUrl: fp("Flag_of_the_United_Arab_Republic_(1958–1971).svg"),
    note: "The two green stars stood for the two members of the brief Egypt–Syria union. Syria readopted the same flag in 1980 and flew it until the fall of the Assad government in December 2024.",
  },
  {
    id: "biafra", name: "Biafra", era: "1967–1970", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Biafra.svg"), relatedCode: "NG",
    note: "The rising sun flew over the short-lived secessionist republic during the Nigerian Civil War: black mourned the slain, red the blood, green prosperity.",
  },
  {
    id: "rhodesia", name: "Rhodesia", era: "1968–1979", region: "Africa & Middle East", relatedCode: "ZW",
    flagUrl: fp("Flag_of_Rhodesia_(1968–1979).svg"),
    note: "Adopted in 1968, after Ian Smith's white-minority government declared independence. The arms show a red lion and thistles from Cecil Rhodes's family arms, with the ancient Great Zimbabwe bird as the crest.",
  },
  {
    id: "apartheid-sa", name: "Apartheid South Africa", era: "1928–1994", region: "Africa & Middle East", relatedCode: "ZA",
    flagUrl: fp("Flag_of_South_Africa_(1928–1994).svg"),
    note: "Adopted in 1928, two decades before apartheid became law, and flown until 1994. Based on the Dutch Prinsenvlag, its white stripe carries three miniature flags, the Union Flag, the Orange Free State, and the Transvaal Vierkleur, for the territories of the Union.",
  },
  {
    id: "zanzibar", name: "Sultanate of Zanzibar", era: "1856–1964", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Sultanate_of_Zanzibar.svg"), relatedCode: "TZ",
    note: "This striped design with green crescents follows an old German armorial; the sultans' everyday flag was plain red, like Oman's. The Busaidi dynasty ruled Zanzibar until the 1964 revolution that led to union with Tanganyika as Tanzania.",
  },
  {
    id: "orange-free-state", name: "Orange Free State", era: "1854–1902", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Orange_Free_State.svg"), relatedCode: "ZA",
    note: "This Boer republic placed the Dutch tricolor in the canton over orange-and-white stripes. The flag was later embedded inside the apartheid-era South African flag.",
  },
  {
    id: "transvaal", name: "South African Republic (Transvaal)", era: "1857–1902", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Transvaal.svg"), relatedCode: "ZA",
    note: "The Boer 'Vierkleur' added a green vertical stripe to the Dutch red-white-blue. It flew over Paul Kruger's republic through the Anglo-Boer Wars.",
  },
  {
    id: "buganda", name: "Kingdom of Buganda", era: "1300s–present", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Buganda.svg"), relatedCode: "UG",
    note: "Blue-white-blue with a shield, crossed spears and a lion. Buganda, in present-day Uganda, is one of Africa's oldest kingdoms; abolished in 1966, it was restored in 1993 under the Kabaka.",
  },
  {
    id: "dervish", name: "Dervish State", era: "1896–1920", region: "Africa & Middle East",
    flagUrl: fp("Dervish_flag.svg"), relatedCode: "SO",
    note: "The banner of the Dervish movement led by Sayyid Mohammed Abdullah Hassan, who resisted British, Italian, and Ethiopian forces in the Somali interior for over two decades.",
  },
  {
    id: "ashanti", name: "Ashanti Empire", era: "1701–1902", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Ashanti.svg"), relatedCode: "GH",
    note: "The gold-black-green flag bears the Golden Stool, the sacred soul of the Asante nation. The empire fell to Britain in 1901–02, but the Asante kingdom survives within Ghana and still flies this flag.",
  },

  // ── Wave 2 & 3: deep cuts ───────────────────────────────────────────────────
  // Europe — kingdoms & duchies
  {
    id: "kingdom-greece", name: "Kingdom of Greece", era: "1822–1978", region: "Europe",
    flagUrl: fp("Flag_of_Greece_(1822-1978).svg"), relatedCode: "GR",
    note: "The plain blue field with a white cross was Greece's flag on land from 1822, under the kings and into the republic, until 1978 (except 1970–1974). The blue-and-white striped version began as the naval ensign.",
  },
  {
    id: "cross-of-burgundy", name: "Cross of Burgundy", era: "1506–1785", region: "Europe", relatedCode: "ES",
    flagUrl: fp("Flag_of_Cross_of_Burgundy.svg"),
    note: "The red saw-tooth saltire represents two crossed, roughly-pruned branches. It flew over Spanish armies and colonies across the Americas for nearly three centuries.",
  },
  {
    id: "second-spanish-republic", name: "Second Spanish Republic", era: "1931–1939", region: "Europe", relatedCode: "ES",
    flagUrl: fp("Flag_of_the_Second_Spanish_Republic.svg"),
    note: "The republican tricolor added a purple lower band popularly linked to Castile, replacing the red-yellow monarchist flag until Franco's victory in 1939.",
  },
  {
    id: "kingdom-italy", name: "Kingdom of Italy", era: "1861–1946", region: "Europe", relatedCode: "IT",
    flagUrl: fp("Flag_of_Italy_(1861-1946).svg"),
    note: "The green-white-red tricolor charged with the crowned shield of the House of Savoy, flown through both World Wars until the 1946 referendum abolished the monarchy.",
  },
  {
    id: "kingdom-france", name: "Kingdom of France", era: "987–1792", region: "Europe", relatedCode: "FR",
    flagUrl: fp("Pavillon_royal_de_France.svg"),
    note: "The white field strewn with golden fleurs-de-lis was the banner of the Bourbon monarchy. White, not a tricolor, symbolized the king before the Revolution.",
  },
  {
    id: "tuscany", name: "Grand Duchy of Tuscany", era: "1765–1860", region: "Europe",
    flagUrl: fp("Flag_of_the_Grand_Duchy_of_Tuscany_(1840).svg"), relatedCode: "IT",
    note: "The red-white-red triband charged with the grand-ducal crown was used by the Habsburg-Lorraine grand dukes who ruled Florence and Tuscany.",
  },
  {
    id: "baden", name: "Grand Duchy of Baden", era: "1855–1891", region: "Europe",
    flagUrl: fp("Flag_of_the_Grand_Duchy_of_Baden_(1855–1891).svg"), relatedCode: "DE",
    note: "The red-over-yellow bicolor was Baden's flag from 1855. The southwestern grand duchy was one of the states that unified into the German Empire in 1871.",
  },
  {
    id: "hanover", name: "Kingdom of Hanover", era: "1837–1866", region: "Europe",
    flagUrl: fp("Flag_of_Hanover_1837-1866.svg"), relatedCode: "DE",
    note: "King Ernst August introduced the yellow-over-white bicolor in 1837 when Hanover's personal union with Britain ended. Its emblem was the white Saxon horse.",
  },
  {
    id: "bavaria", name: "Kingdom of Bavaria", era: "1806–1918", region: "Europe",
    flagUrl: fp("Flag_of_Bavaria_(lozengy).svg"), relatedCode: "DE",
    note: "The white-and-blue lozenges come from the Wittelsbach dynasty's arms. The lozenge flag is still an official flag of Bavaria; by rule it shows at least 21 lozenges, with a white part-lozenge in the upper hoist corner.",
  },
  {
    id: "westphalia", name: "Kingdom of Westphalia", era: "1807–1813", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Westphalia.svg"), relatedCode: "DE",
    note: "This Napoleonic kingdom, ruled by Jérôme Bonaparte, flew a plain white-over-blue bicolor.",
  },
  // Europe — Russian Civil War & post-WWI micro-states
  {
    id: "kuban", name: "Kuban People's Republic", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_Kuban_People%27s_Republic.svg"), relatedCode: "RU",
    note: "An anti-Bolshevik Cossack state on the Kuban river; its blue, raspberry and green tricolor lives on, with arms added, in today's flag of Krasnodar Krai.",
  },
  {
    id: "don-republic", name: "Don Republic", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_Don_Cossacks.svg"), relatedCode: "RU",
    note: "The Don Cossack state's blue-yellow-red tricolor stood for the Don Cossacks, Kalmyks, and Russian non-Cossack residents during the Russian Civil War.",
  },
  {
    id: "mountainous-caucasus", name: "Mountainous Republic of the Northern Caucasus", era: "1917–1919", region: "Europe",
    flagUrl: fp("Flag_of_the_Mountain_Republic.svg"), relatedCode: "RU",
    note: "Green and white stripes with a blue canton bearing seven stars for the seven main highland peoples of the North Caucasus. The republic declared independence in 1918 and was overrun by Denikin's White army in 1919.",
  },
  {
    id: "central-lithuania", name: "Republic of Central Lithuania", era: "1920–1922", region: "Europe",
    flagUrl: fp("Flag_of_Central_Lithuania_1920.svg"), relatedCode: "LT",
    note: "A Polish client state around Vilnius; its red field bore the Polish White Eagle and the Lithuanian Vytis knight side by side, before annexation by Poland in 1922.",
  },
  {
    id: "lemko-rusyn", name: "Lemko-Rusyn Republic", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_the_Lemko_Republic.svg"), relatedCode: "PL",
    note: "A pro-Russian Rusyn republic centered on Florynka in the western Lemko region, flying a blue-yellow-green tricolor after the collapse of Austria-Hungary.",
  },
  {
    id: "gouda", name: "City of Gouda", era: "medieval–present", region: "Europe",
    flagUrl: fp("Flag_of_Gouda.svg"), relatedCode: "NL",
    note: "Red, white and red horizontal stripes, the civic flag of the Dutch cheese city of Gouda, of medieval origin.",
  },
  // Americas — breakaways & precursors
  {
    id: "newfoundland", name: "Dominion of Newfoundland", era: "1907–1949", region: "Americas",
    flagUrl: fp("Newfoundland_Tricolour.svg"), relatedCode: "CA",
    note: "The 'Pink, White and Green' began as the flag of a St. John's Catholic fishermen's society and was never official, but it is still flown in Newfoundland today. Newfoundland was a self-governing dominion until it joined Canada in 1949.",
  },
  {
    id: "republic-canada-1837", name: "Republic of Canada (1837)", era: "1837–1838", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_Canada.svg"), relatedCode: "CA",
    note: "Blue-white-blue with two white stars for Upper and Lower Canada: a modern recreation of the flag on the masthead of The Volunteer, the paper William Lyon Mackenzie published in exile after the 1837 Upper Canada Rebellion.",
  },
  {
    id: "deseret", name: "State of Deseret", era: "1849–1851", region: "Americas",
    flagUrl: fp("Flag_of_Deseret_(reconstructed).svg"), relatedCode: "US",
    note: "A reconstructed beehive flag of the provisional Mormon state that covered much of the future US Southwest before Congress created Utah Territory.",
  },
  {
    id: "artsakh", name: "Republic of Artsakh", era: "1991–2023", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Artsakh.svg"), relatedCode: "AM",
    note: "The Armenian red-blue-orange tricolor interrupted by a white stepped chevron, flown by the breakaway Nagorno-Karabakh republic until its dissolution in 2023.",
  },
  {
    id: "maine-republic", name: "Maine (1901 flag)", era: "1901–1909", region: "Americas",
    flagUrl: fp("Flag_of_Maine_(1901–1909).svg"), relatedCode: "US",
    note: "A buff field with a green pine tree and a blue North Star: the beloved 'pine tree' flag, Maine's first state flag. Voters turned down bringing it back in a 2024 referendum.",
  },
  {
    id: "spanish-haiti", name: "Republic of Spanish Haiti", era: "1821–1822", region: "Americas",
    flagUrl: fp("Flag_of_Spanish_Haiti.svg"), relatedCode: "DO",
    note: "A yellow-blue-red tricolor with silver stars, flown by the short-lived breakaway state of Santo Domingo before Haiti annexed it in 1822.",
  },
  {
    id: "peru-bolivian", name: "Peru-Bolivian Confederation", era: "1836–1839", region: "Americas",
    flagUrl: fp("Flag_of_the_Peru-Bolivian_Confederation.svg"), relatedCode: "PE", relatedCodes: ["BO"],
    note: "A red field bearing the combined arms of North Peru, South Peru, and Bolivia, under the brief union led by Andrés de Santa Cruz.",
  },
  {
    id: "south-peru", name: "Republic of South Peru", era: "1836–1839", region: "Americas",
    flagUrl: fp("Flag_of_South_Peru.svg"), relatedCode: "PE",
    note: "A green-white-red design with a gold sun and stars, one of the member states of the Peru-Bolivian Confederation.",
  },
  {
    id: "trinidad-principality", name: "Principality of Trinidad", era: "1893–1895", region: "Americas",
    flagUrl: fp("Flag_of_the_Principality_of_Trinidad.svg"), relatedCode: "BR",
    note: "The flag of the unrecognized micronation that adventurer James Harden-Hickey proclaimed in 1893 on the uninhabited Brazilian island of Trindade, complete with stamps, a coat of arms and an order of knighthood.",
  },
  {
    id: "counani", name: "Republic of Counani", era: "1887–1904", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_Independent_Guyana_(1887-1904).svg"), relatedCode: "BR",
    note: "A self-proclaimed republic in the disputed France–Brazil border zone of Guiana, promoted by French adventurers but never internationally recognized.",
  },
  {
    id: "araucania", name: "Kingdom of Araucanía and Patagonia", era: "1860–1862", region: "Americas",
    flagUrl: fp("Flag_of_the_Kingdom_of_Araucanía_and_Patagonia.svg"), relatedCode: "CL",
    note: "A blue-white-green tricolor for the unrecognized kingdom that French adventurer Orélie-Antoine de Tounens proclaimed over Mapuche territory in southern Chile.",
  },
  {
    id: "new-holland", name: "Dutch Brazil (New Holland)", era: "1630–1654", region: "Americas",
    flagUrl: fp("Flag_of_New_Holland.svg"), relatedCode: "BR",
    note: "A Dutch tricolor with the Dutch West India Company monogram, flown over the sugar colony the Dutch held in northeastern Brazil for a quarter-century.",
  },
  {
    id: "sons-of-liberty", name: "Sons of Liberty", era: "1765–1775", region: "Americas",
    flagUrl: fp("US_Sons_OfLiberty_9Stripes_Flag.svg"), relatedCode: "US",
    note: "Nine alternating vertical red and white stripes — the 'Rebellious Stripes' — representing the colonies at the 1765 Stamp Act Congress.",
  },
  {
    id: "grand-union", name: "Grand Union Flag", era: "1775–1777", region: "Americas",
    flagUrl: fp("Flag_of_the_United_States_(1776–1777).svg"), relatedCode: "US",
    note: "Thirteen red-white stripes with the British Union Jack in the canton — the de facto first US flag, flown before the stars replaced the Union Jack in 1777.",
  },
  // Europe — micro-states & revolutionary republics
  {
    id: "san-marco", name: "Republic of San Marco", era: "1848–1849", region: "Europe",
    flagUrl: fp("Flag_of_the_Republic_of_San_Marco.svg"), relatedCode: "IT",
    note: "Daniele Manin's revolutionary Venetian republic flew the Italian tricolor with the winged Lion of St Mark in the canton, until Austria retook Venice in 1849.",
  },
  {
    id: "cospaia", name: "Republic of Cospaia", era: "1440–1826", region: "Europe",
    flagUrl: fp("Flag_of_Cospaia.svg"), relatedCode: "IT",
    note: "A tiny accidental republic on the Tuscan–Papal border, created by a surveying error and famous for freely growing tobacco. Its flag is divided black and white diagonally.",
  },
  {
    id: "couto-misto", name: "Couto Misto", era: "medieval–1868", region: "Europe",
    flagUrl: fp("Flag_of_the_Couto_Misto.svg"), relatedCode: "ES",
    note: "A self-governing 'mixed county' of three villages on the Galicia–Portugal border with its own asylum rights, partitioned between Spain and Portugal in 1864.",
  },
  {
    id: "moresnet", name: "Neutral Moresnet", era: "1816–1920", region: "Europe",
    flagUrl: fp("Flag_of_Moresnet.svg"), relatedCode: "BE",
    note: "A neutral zinc-mining territory jointly administered by Prussia and the Netherlands (later Belgium) after the Congress of Vienna. Its flag is a black-white-blue tricolor.",
  },
  {
    id: "fiume", name: "Free State of Fiume", era: "1920–1924", region: "Europe",
    flagUrl: fp("Flag_of_the_Free_State_of_Fiume.svg"), relatedCode: "HR",
    note: "A short-lived independent city-state — modern Rijeka, Croatia — created by the Treaty of Rapallo and annexed by Italy in 1924. Its flag is a burgundy-yellow-blue tricolor.",
  },
  {
    id: "cretan-state", name: "Cretan State", era: "1898–1913", region: "Europe",
    flagUrl: fp("Flag_of_Cretan_State.svg"), relatedCode: "GR",
    note: "Autonomous Crete under Prince George of Greece; its blue flag with a white cross adds a red canton with a white star, symbolizing remaining Ottoman suzerainty.",
  },
  {
    id: "albania-1914", name: "Principality of Albania (1914)", era: "1914", region: "Europe",
    flagUrl: fp("Flag_of_the_Principality_of_Albania_(1914).svg"), relatedCode: "AL",
    note: "The brief principality under Prince Wilhelm of Wied: a deep-red field with a large black double-headed eagle, established just after Albanian independence.",
  },
  {
    id: "irish-republic-1916", name: "Irish Republic (1916)", era: "1916", region: "Europe",
    flagUrl: fp("Irish_Republic_Flag.svg"), relatedCode: "IE",
    note: "The green flag with gold lettering 'Irish Republic' flown over Dublin's General Post Office during the Easter Rising. The original captured banner survives in Dublin.",
  },
  {
    id: "batavian", name: "Batavian Republic", era: "1795–1806", region: "Europe",
    flagUrl: fp("Flag_of_the_navy_of_the_Batavian_Republic.svg"), relatedCode: "NL",
    note: "The Dutch revolutionary republic's flag placed a white canton on the tricolor enclosing a seated liberty maiden with a liberty-cap spear and the Dutch lion.",
  },
  {
    id: "north-caucasian-emirate", name: "North Caucasian Emirate", era: "1919–1920", region: "Europe",
    flagUrl: fp("Flag_of_North_Caucasian_Emirate.svg"), relatedCode: "RU",
    note: "A short-lived theocratic emirate under Uzun Hajji spanning Chechnya and Dagestan during the Russian Civil War; its green flag bears three white stars above a crescent.",
  },
  {
    id: "makhnovshchina", name: "Free Territory (Makhnovshchina)", era: "1918–1921", region: "Europe",
    flagUrl: fp("Махновское_знамя.svg"), relatedCode: "UA",
    note: "The Ukrainian anarchist movement under Nestor Makhno flew black banners with slogans such as 'Liberty or Death'. The popular skull-and-crossbones version is widely regarded as a later myth.",
  },
  {
    id: "rif", name: "Republic of the Rif", era: "1921–1926", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Republic_of_the_Rif.svg"), relatedCode: "MA",
    note: "Abd el-Krim's Berber state during the Rif War: a red field with a white diamond holding a green crescent and a six-pointed star.",
  },
  {
    id: "corsica-1736", name: "Kingdom of Corsica (1736)", era: "1736", region: "Europe",
    flagUrl: fp("Flag_of_Corsica_(before_1755).svg"), relatedCode: "FR",
    note: "The white Moor's-head flag of the brief kingdom created when German adventurer Theodore von Neuhoff was crowned King of Corsica for a few months in 1736.",
  },
  {
    id: "anglo-corsican", name: "Anglo-Corsican Kingdom", era: "1794–1796", region: "Europe",
    flagUrl: fp("Flag_of_the_Anglo-Corsican_Kingdom.svg"), relatedCode: "FR",
    note: "Combined the British Union Jack with the Corsican Moor's head during the brief union under George III in the French Revolutionary Wars.",
  },
  {
    id: "confederate-ireland", name: "Confederate Ireland", era: "1642–1652", region: "Europe",
    flagUrl: fp("Confederate_Ireland_battle_flag.svg"), relatedCode: "IE",
    note: "The Catholic Confederation based at Kilkenny fought in the Eleven Years' War in King Charles's name; this reconstruction of its battle flags shows a white cross in a red ring on green, with the motto 'Vivat Rex Carolus'.",
  },
  {
    id: "septinsular", name: "Septinsular Republic", era: "1800–1807", region: "Europe",
    flagUrl: fp("Flag_of_the_Septinsular_Republic.svg"), relatedCode: "GR",
    note: "A blue field with the golden Lion of St Mark holding seven arrows for the seven Ionian islands; the republic is often called the first autonomous Greek state of the modern era.",
  },
  {
    id: "pindus", name: "Principality of Pindus", era: "1941–1944", region: "Europe",
    flagUrl: fp("Flag_of_the_Principality_of_Pindus_and_Voivodship_of_Macedonia.svg"), relatedCode: "GR",
    note: "A green flag with a red saltire, tied to a WWII Axis-sponsored Aromanian (Vlach) state in the Pindus mountains, whose actual existence is disputed by historians.",
  },
  {
    id: "ancona", name: "Anconine Republic", era: "1797–1798", region: "Europe",
    flagUrl: fp("Flag_of_the_Repubblica_Anconitana.svg"), relatedCode: "IT",
    note: "A Napoleonic sister republic around the Adriatic port of Ancona, flying a light blue–yellow–red tricolor with the republic's name lettered across it.",
  },
  {
    id: "parthenopean", name: "Parthenopean Republic", era: "1799", region: "Europe",
    flagUrl: fp("Flag_of_Parthenopaean_Republic_(1799).svg"), relatedCode: "IT",
    note: "A short-lived Neapolitan sister republic that joined French blue with the yellow and red of Naples, crushed within months by a royalist peasant army.",
  },
  {
    id: "rhodanic", name: "Rhodanic Republic", era: "1802–1810", region: "Europe",
    flagUrl: fp("Flag_of_the_Rhodanic_Republic.svg"), relatedCode: "CH",
    note: "The Napoleonic-era republic of Valais flew a vertical red-and-white field with stars for its districts, before being absorbed directly into France.",
  },
  {
    id: "cispadane", name: "Cispadane Republic", era: "1796–1797", region: "Europe", relatedCode: "IT",
    flagUrl: fp("Flag_of_the_Repubblica_Cispadana.svg"),
    note: "The first Italian horizontal red-white-green tricolor, with a central quiver of four arrows. Adopted on January 7, 1797, it is commemorated as Italy's Tricolour Day.",
  },
  // Asia & Oceania — empires, sultanates & island kingdoms
  {
    id: "korean-empire", name: "Korean Empire", era: "1897–1910", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Korea_(1882–1910).svg"), relatedCode: "KR",
    note: "The Taegukgi — white field with a blue-red taegeuk and four black trigrams — was adopted in 1883 and flew over the Joseon kingdom and the Korean Empire until Japan annexed Korea in 1910.",
  },
  {
    id: "sikh-empire", name: "Sikh Empire", era: "1799–1849", region: "Asia & Oceania",
    flagUrl: fp("Sikh_Empire_flag.svg"), relatedCode: "IN",
    note: "A modern rendering of the saffron banners of Ranjit Singh's Punjab empire, which united the Sikh misls and pushed its frontier to the Khyber Pass against the Afghans.",
  },
  {
    id: "kandy", name: "Kingdom of Kandy", era: "1469–1815", region: "Asia & Oceania", relatedCode: "LK",
    flagUrl: fp("King_of_Kandy.svg"),
    note: "A maroon field bordered in gold with a golden lion holding a kastane sword. The royal standard of Sri Lanka's last independent kingdom became the basis of the modern flag.",
  },
  {
    id: "majapahit", name: "Majapahit Empire", era: "1293–1527", region: "Asia & Oceania",
    flagUrl: fp("Naval_flag_of_Majapahit_Kingdom.svg"), relatedCode: "ID",
    note: "Alternating red-and-white stripes flown by the great Javanese maritime empire — the ancestral colors that became modern Indonesia's flag.",
  },
  {
    id: "jaffna", name: "Jaffna Kingdom", era: "1215–1619", region: "Asia & Oceania",
    flagUrl: fp("Nandi_flag.png"), relatedCode: "LK",
    note: "The Aryacakravarti kings ruled northern Sri Lanka from Jaffna until the Portuguese conquest. No flag of the kingdom survives; this Nandi bull banner is a modern design based on the bull on its Setu coins.",
  },
  {
    id: "formosa", name: "Republic of Formosa", era: "1895", region: "Asia & Oceania", relatedCode: "TW",
    flagUrl: fp("Flag_of_the_Republic_of_Formosa_(1895).svg"),
    note: "The 'Blue Ground Yellow Tiger Flag' of a republic that lasted from May to October 1895, declared on Taiwan to resist the Japanese takeover after the First Sino-Japanese War.",
  },
  {
    id: "ryukyu", name: "Kingdom of Ryukyu", era: "1429–1879", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Ryukyu_Kingdom.svg"), relatedCode: "JP",
    note: "The Shō dynasty's three-comma mitsudomoe crest on white. This flag is a modern rendering, not attested in sources from the kingdom, which Japan annexed in 1879.",
  },
  {
    id: "aceh", name: "Sultanate of Aceh", era: "1496–1903", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Aceh_Sultanate.svg"), relatedCode: "ID",
    note: "The Alam Peudeueng or 'Sword Standard' — a dark-red field with a white crescent, star, and sword, the crescent reflecting the sultanate's Ottoman alliance against the Portuguese.",
  },
  {
    id: "mataram", name: "Mataram Sultanate", era: "1587–1755", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Mataram_Sultanate.svg"), relatedCode: "ID",
    note: "One of the great Islamic kingdoms of central Java, which fought the Dutch East India Company for decades before being split into the Yogyakarta and Surakarta courts in 1755.",
  },
  {
    id: "dutch-east-indies", name: "Dutch East India Company", era: "1602–1799", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Dutch_East_India_Company.svg"), relatedCode: "ID",
    note: "The red-white-blue tricolor with the 'VOC' monogram, flag of the company often called the world's first multinational corporation, which ruled much of the Indies before the Dutch state took over.",
  },
  {
    id: "state-of-burma", name: "State of Burma (1943)", era: "1943–1945", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_State_of_Burma_(1943–1945).svg"), relatedCode: "MM",
    note: "A yellow-green-red triband with a central peacock disk, flag of Ba Maw's Japanese-sponsored wartime state.",
  },
  {
    id: "nejd", name: "Sultanate of Nejd", era: "1921–1926", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Sultanate_of_Nejd.svg"), relatedCode: "SA",
    note: "A green flag with the shahada and a sword in white, flown by the Al Saud state in central Arabia before it conquered the Hejaz in 1925 and later united its lands as Saudi Arabia in 1932.",
  },
  {
    id: "bora-bora", name: "Kingdom of Bora Bora", era: "1837–1842", region: "Asia & Oceania", relatedCode: "FR",
    flagUrl: fp("Flag_of_the_Kingdom_of_Bora_Bora_(1837-1842).svg"),
    note: "Red-and-white stripes with a canton of white stars, flown by the 19th-century Polynesian island kingdom before French annexation.",
  },
  // Africa & Middle East — kingdoms, Boer republics & Libyan states
  {
    id: "merina", name: "Merina Kingdom (Madagascar)", era: "1810–1896", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Merina_Kingdom.svg"), relatedCode: "MG",
    note: "The Merina rulers of highland Madagascar flew white-and-red flags, the personal colors of King Radama I. These royal colors survive in Madagascar's modern flag.",
  },
  {
    id: "moheli", name: "Mohéli", era: "1997–1998", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Mohéli.svg"), relatedCode: "KM",
    note: "The small island declared independence from the Comoros in 1997; its yellow-and-red flag recalls the banner of 19th-century Queen Djoumbé Fatima.",
  },
  {
    id: "natalia", name: "Natalia Republic", era: "1839–1843", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Natalia_Republic.svg"), relatedCode: "ZA",
    note: "A short-lived Voortrekker republic in present-day KwaZulu-Natal, annexed by Britain in 1843. Its flag has red and blue halves with a white triangle reaching in from the fly.",
  },
  {
    id: "far", name: "Federation of Arab Republics", era: "1972–1977", region: "Africa & Middle East", relatedCode: "EG", relatedCodes: ["LY", "SY"],
    flagUrl: fp("Flag_of_Egypt_(1972–1984).svg"),
    note: "The red-white-black Arab Liberation tricolor with a golden Hawk of Quraish, flown by all three members, Egypt, Libya, and Syria, each with its own name beneath the hawk.",
  },
  {
    id: "kingdom-libya", name: "Kingdom of Libya", era: "1951–1969", region: "Africa & Middle East", relatedCode: "LY",
    flagUrl: fp("Flag_of_Libya_(1951–1969).svg"),
    note: "A red-black-green triband with a double-height black band bearing a white crescent and star. Designed under King Idris and triumphantly restored after Gaddafi fell in 2011.",
  },
  {
    id: "jamahiriya", name: "Libyan Arab Jamahiriya", era: "1977–2011", region: "Africa & Middle East", relatedCode: "LY",
    flagUrl: fp("Flag_of_Libya_(1977–2011).svg"),
    note: "A plain solid green field, the only national flag of its time with one color and no design. Gaddafi adopted it on November 19, 1977, the day Egypt's President Sadat flew to Israel, replacing the Federation of Arab Republics flag.",
  },
  {
    id: "upper-volta", name: "Republic of Upper Volta", era: "1958–1984", region: "Africa & Middle East", relatedCode: "BF",
    flagUrl: fp("Flag_of_Upper_Volta.svg"),
    note: "A black-white-red tricolor for the Black, White, and Red Volta rivers, flown until Thomas Sankara renamed the country Burkina Faso in 1984.",
  },
  {
    id: "dahomey-kingdom", name: "Kingdom of Dahomey", era: "1600–1904", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Ghezo_of_Dahomey.svg"), relatedCode: "BJ",
    note: "A white field with a wide red border and a crowned elephant, attributed to King Ghezo of the West African kingdom famed for its all-female Dahomey Amazon regiment.",
  },
  {
    id: "cyrenaica", name: "Emirate of Cyrenaica", era: "1949–1951", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Cyrenaica.svg"), relatedCode: "LY",
    note: "A solid black field with a white crescent and star, adopted by Emir Idris. With red and green stripes added, it became the basis of the Kingdom of Libya's flag.",
  },
  {
    id: "french-sudan", name: "French Sudan", era: "1958–1959", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_French_Sudan_(1958–1959).svg"), relatedCode: "ML",
    note: "The French tricolor with a black Kanaga, a Dogon stick figure, on the white stripe. The Mali Federation then took green-yellow-red with the Kanaga, which Mali dropped in 1961, leaving its present plain flag.",
  },

  // ── Wave 4: deep space ──────────────────────────────────────────────────────
  // Middle East kingdoms
  {
    id: "riyadh-emirate", name: "Emirate of Riyadh", era: "1824–1891", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_First_and_Second_Saudi_State_(1744-1891).svg"), relatedCode: "SA",
    note: "The green banner with the white Arabic shahada and a white band at the fly served both the First and Second Saudi States ruled from Diriyah and then Riyadh, the forerunners of modern Saudi Arabia.",
  },
  {
    id: "hejaz", name: "Kingdom of Hejaz", era: "1916–1925", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Hejaz_(1917).svg"), relatedCode: "SA",
    note: "Sharif Hussein's black-green-white tricolor with a red hoist triangle was the flag of the Arab Revolt and the template for many later pan-Arab flags.",
  },
  {
    id: "transjordan", name: "Emirate of Transjordan", era: "1921–1946", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Emirate_of_Transjordan.svg"), relatedCode: "JO",
    note: "Black-white-green bands with a red chevron and a white seven-pointed star for the seven verses of Al-Fatiha. Adopted in 1928, the same design is still the flag of Jordan.",
  },
  {
    id: "yemen-mutawakkilite", name: "Mutawakkilite Kingdom of Yemen", era: "1918–1962", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Mutawakkilite_Kingdom_of_Yemen.svg"), relatedCode: "YE",
    note: "A red field with the white sword of Ali flanked by five white stars, flown by the Zaydi imams who ruled North Yemen until a 1962 coup founded a republic.",
  },
  {
    id: "ottoman-egypt", name: "Ottoman Egypt (Eyalet)", era: "1844–1867", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Egypt_(1844–1867).svg"), relatedCode: "EG",
    note: "A red field with a white crescent and star like the Ottoman flag, flown under Muhammad Ali's dynasty while Egypt was an autonomous Ottoman province, before it became a khedivate in 1867.",
  },
  // Europe — deep space
  {
    id: "ragusa", name: "Republic of Ragusa", era: "1358–1808", region: "Europe",
    flagUrl: fp("St._Blaise_-_National_Flag_of_the_Ragusan_Republic.svg"), relatedCode: "HR",
    note: "The Adriatic merchant republic of Dubrovnik flew a white flag bearing St Blaise, its patron, holding a model of the walled city. Its motto was 'Libertas'.",
  },
  {
    id: "county-nice", name: "County of Nice", era: "1388–1860", region: "Europe",
    flagUrl: fp("Flag_of_the_County_of_Nice.svg"), relatedCode: "FR",
    note: "A red eagle perched on three green hills on white — the arms of Nice during its centuries under the House of Savoy, before France annexed it in 1860.",
  },
  {
    id: "styria", name: "Duchy of Styria", era: "1180–1918", region: "Europe",
    flagUrl: fp("Flag_of_Styria.svg"), relatedCode: "AT",
    note: "The white-over-green Landesfarben of the Habsburg duchy; its arms bear a white fire-breathing panther. Styria is now split between Austria and Slovenia.",
  },
  {
    id: "carinthia", name: "Duchy of Carinthia", era: "976–1918", region: "Europe",
    flagUrl: fp("Flag_of_Carinthia_until_1946.svg"), relatedCode: "AT",
    note: "One of the oldest duchies of the Holy Roman Empire, ruled by the Habsburgs from 1335; its arms show three black lions on gold beside the Austrian red-white-red. Carinthia used this red-and-white flag until 1946.",
  },
  {
    id: "gorizia", name: "County of Gorizia (Görz)", era: "1500–1918", region: "Europe",
    flagUrl: fp("Flag_of_Görz_und_Gradisca.svg"), relatedCode: "SI",
    note: "A white-and-red bicolor for the Habsburg princely county on the Adriatic frontier, whose arms feature a gold lion. Its land is now split between Italy and Slovenia.",
  },
  {
    id: "lordship-ireland", name: "Lordship of Ireland", era: "1171–1541", region: "Europe",
    flagUrl: fp("Banner_of_the_Lordship_of_Ireland.svg"), relatedCode: "IE",
    note: "Three gold crowns on light blue with a white border, the banner of the medieval English lordship before the gold-harp arms replaced it under Henry VIII.",
  },
  {
    id: "kingdom-mann", name: "Kingdom of Mann", era: "1079–1265", region: "Europe",
    flagUrl: fp("Flag_of_the_Isle_of_Man.svg"), relatedCode: "GB",
    note: "The three-legged triskelion on red, still the Isle of Man's flag, was the emblem of the later kings of Mann and the Isles, a Norse-Gaelic realm that once ruled the Irish Sea from the island.",
  },
  {
    id: "mingrelia", name: "Principality of Mingrelia", era: "1557–1867", region: "Europe",
    flagUrl: fp("Flag_of_the_Principality_of_Mingrelia.svg"), relatedCode: "GE",
    note: "A white flag with a St George crest, flown by the Dadiani princes of western Georgia until the principality was absorbed by the Russian Empire.",
  },
  {
    id: "samos", name: "Principality of Samos", era: "1834–1912", region: "Europe",
    flagUrl: fp("Flag_of_the_Principality_of_Samos_(1834–1912).svg"), relatedCode: "GR",
    note: "A cross flag with two red and two blue quarters, the red marking Ottoman suzerainty over this autonomous Greek island principality, which united with Greece in 1912.",
  },
  {
    id: "monaco-lozenge", name: "Monaco (Grimaldi lozenge banner)", era: "1339–1881", region: "Europe",
    flagUrl: fp("Lozenge_flag_of_Monaco.svg"), relatedCode: "MC",
    note: "The Grimaldi armorial banner of red-and-white lozenges, the dynasty's historic flag before Monaco adopted its plain red-over-white bicolor in 1881.",
  },
  // Asia & Oceania — Indonesian sultanates & Indian states
  {
    id: "gowa", name: "Sultanate of Gowa", era: "1300–1946", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Sultanate_of_Gowa.svg"), relatedCode: "ID",
    note: "The dominant Makassarese power of South Sulawesi until the Makassar War of 1666–69 made it a Dutch vassal; it was finally absorbed into Indonesia. The black-and-yellow flag shown is a modern reconstruction.",
  },
  {
    id: "ternate", name: "Sultanate of Ternate", era: "1257–1914", region: "Asia & Oceania",
    flagUrl: fp("Bendera_Ternate_-_Almulk_Buldan_Ternate.svg"), relatedCode: "ID",
    note: "A yellow flag with a black ring reading 'the realm of Ternate'. This Moluccan clove kingdom was one of the original Spice Islands powers fought over by Europe.",
  },
  {
    id: "tidore", name: "Sultanate of Tidore", era: "1081–1967", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Sultanate_of_Tidore.png"), relatedCode: "ID",
    note: "Ternate's great spice-trade rival in Maluku, whose flag carried Arabic inscriptions. At its height Tidore claimed influence as far as western New Guinea.",
  },
  {
    id: "banten", name: "Sultanate of Banten", era: "1527–1813", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Sultanate_of_Banten.svg"), relatedCode: "ID",
    note: "A white field with two crossed golden swords, flown by the wealthy pepper-trading Islamic sultanate of western Java until the Dutch abolished it.",
  },
  {
    id: "hyderabad", name: "Hyderabad State", era: "1724–1948", region: "Asia & Oceania",
    flagUrl: fp("Asafia_flag_of_Hyderabad_State.svg"), relatedCode: "IN",
    note: "The yellow 'Asafia' flag of the fabulously wealthy Nizams, rulers of the most populous princely state of British India, annexed by India in 1948.",
  },
  {
    id: "jammu-kashmir", name: "Princely State of Jammu and Kashmir", era: "1846–1947", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Princely_State_of_Jammu_and_Kashmir_(1836-1936).svg"), relatedCode: "IN",
    note: "A plain red swallow-tailed flag of the Dogra maharajas, whose 1947 accession to India sparked the still-unresolved Kashmir dispute.",
  },
  {
    id: "travancore", name: "Princely State of Travancore", era: "1729–1949", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Kingdom_of_Travancore.svg"), relatedCode: "IN",
    note: "A red field with a white conch shell, the sankha of Vishnu and the dynastic emblem of the south Indian kingdom famed for its temples and backwaters.",
  },
  {
    id: "maratha", name: "Maratha Empire", era: "1674–1818", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Maratha_Empire.svg"), relatedCode: "IN",
    note: "The saffron swallow-tailed 'Bhagwa Dhwaj' of Shivaji's empire, which at its peak ruled much of the Indian subcontinent before the British.",
  },
  // Americas — deep space
  {
    id: "madawaska", name: "Republic of Madawaska", era: "1827", region: "Americas",
    flagUrl: fp("Flag_of_Madawaska.svg"), relatedCode: "CA",
    note: "A white field with an eagle and a ring of red stars, emblem of the self-declared 'republic' in the disputed Maine–New Brunswick borderland. The design is a later commemorative one, still flown in Edmundston, New Brunswick.",
  },
  {
    id: "muskogee", name: "State of Muskogee", era: "1799–1803", region: "Americas",
    flagUrl: fp("State_of_Muskogee_(Florida,_1799-1803).svg"), relatedCode: "US",
    note: "A red field with a white-edged blue cross and a sun with a face in the upper hoist, flown by the Creek–Seminole state that adventurer William Augustus Bowles tried to build in Spanish Florida.",
  },
  {
    id: "lower-california", name: "Republic of Lower California", era: "1853–1854", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_Lower_California.svg"), relatedCode: "MX",
    note: "The filibuster republic American mercenary William Walker declared in Baja California; its two stars stood for Baja California and Sonora.",
  },
  {
    id: "sonora-republic", name: "Republic of Sonora", era: "1854", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_Sonora.svg"), relatedCode: "MX",
    note: "Walker's renamed two-state mercenary republic. He was driven out of Mexico within months — and was later executed in Honduras after a similar scheme.",
  },
  {
    id: "piratini", name: "Riograndense Republic", era: "1836–1845", region: "Americas",
    flagUrl: fp("Flag_of_Piratini_Republic.svg"), relatedCode: "BR",
    note: "The breakaway republic of the decade-long Farroupilha (Ragamuffin) War in southern Brazil — three diagonal stripes of green, red, and yellow.",
  },
  {
    id: "juliana", name: "Republic of Juliana", era: "1839", region: "Americas",
    flagUrl: fp("Flag_of_República_Juliana_(1839).svg"), relatedCode: "BR",
    note: "A short-lived republic proclaimed at Laguna in Santa Catarina during the Ragamuffin War, allied with the Riograndense rebels. The Italian revolutionary Giuseppe Garibaldi fought for it.",
  },
  {
    id: "equator-confederation", name: "Confederation of the Equator", era: "1824", region: "Americas",
    flagUrl: fp("Bandeira_da_Confedereção_do_Equador.svg"), relatedCode: "BR",
    note: "A short-lived secessionist confederation of northeastern Brazilian provinces, led from Pernambuco, that revolted against the new emperor in 1824; its flag was a sky-blue field with a shield reading 'Confederação'.",
  },
  {
    id: "lares", name: "Republic of Puerto Rico (Lares)", era: "1868", region: "Americas", relatedCode: "US",
    flagUrl: fp("Flag_of_Lares.svg"),
    note: "The Grito de Lares revolutionary flag, a white cross dividing blue and red quarters with a white star, raised in the brief 1868 uprising against Spanish rule. It is now the flag of the municipality of Lares.",
  },
  {
    id: "acre", name: "Republic of Acre", era: "1899–1903", region: "Americas",
    flagUrl: fp("Bandeira_do_Acre.svg"), relatedCode: "BR",
    note: "Rubber-tappers in the Bolivia–Brazil borderland declared an independent republic over the lucrative Acre territory; its diagonal yellow-green flag survives as the Brazilian state flag.",
  },
  {
    id: "buenos-aires-state", name: "State of Buenos Aires", era: "1852–1861", region: "Americas",
    flagUrl: fp("Flag_of_the_State_of_Buenos_Aires.svg"), relatedCode: "AR",
    note: "Blue-white-blue with the state's coat of arms, flown while Buenos Aires seceded from the rest of the Argentine Confederation for nearly a decade.",
  },
  {
    id: "entre-rios", name: "Republic of Entre Ríos", era: "1820–1821", region: "Americas",
    flagUrl: fp("Flag_of_Artigas.svg"), relatedCode: "AR", relatedCodes: ["UY"],
    note: "Warlord Francisco Ramírez's federalist republic flew the blue-white-blue flag of Artigas, crossed by a red diagonal bar for the federal cause. It is still one of Uruguay's three official flags.",
  },
  // Oceania — Polynesian & Pacific kingdoms
  {
    id: "rarotonga", name: "Kingdom of Rarotonga", era: "1858–1888", region: "Asia & Oceania", relatedCode: "NZ",
    flagUrl: fp("Flag_of_Rarotonga_1858-1888.svg"),
    note: "Red-white-red with three blue stars, flown by the Cook Islands kingdom before it became a British protectorate, then part of New Zealand.",
  },
  {
    id: "raiatea", name: "Kingdom of Raiatea", era: "1880–1888", region: "Asia & Oceania", relatedCode: "FR",
    flagUrl: fp("Flag_of_the_Kingdom_of_Raiatea_(1880-1888).svg"),
    note: "A red-and-white striped flag with a small French tricolor canton, from the Leeward Islands kingdom that resisted French annexation for years.",
  },
  {
    id: "tavolara", name: "Kingdom of Tavolara", era: "1836–1934", region: "Europe",
    flagUrl: fp("Flag_of_Tavolara.svg"), relatedCode: "IT",
    note: "A tiny island kingdom off Sardinia ruled by the Bertoleoni family, sometimes called the smallest kingdom in the world. Its flag bears a gold star beneath a crown.",
  },
  {
    id: "mangareva", name: "Kingdom of Mangareva", era: "1832–1844", region: "Asia & Oceania", relatedCode: "FR",
    flagUrl: fp("Flag_of_the_Gambier_Islands.svg"),
    note: "The Gambier Islands kingdom's flag, white with a light-blue band and stars for the islands, was created around 1832 by the trader Captain Mauruc with King Maputeoa's approval. It is still the islands' flag today.",
  },
  {
    id: "north-solomons", name: "Republic of the North Solomons", era: "1975", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Bougainville.svg"), relatedCode: "PG",
    note: "Bougainville's secessionists raised this blue flag with an 'upe' headdress and kapkap disc in 1975, two weeks before Papua New Guinea's independence. It is now the flag of the Autonomous Region of Bougainville.",
  },
  {
    id: "kingdom-fiji", name: "Kingdom of Fiji", era: "1871–1874", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kingdom_of_Fiji_(1871-1874).svg"), relatedCode: "FJ",
    note: "King Cakobau's united Kingdom of Fiji flew a blue-and-white flag with a crowned shield, until he ceded the islands to Britain in 1874.",
  },
  {
    id: "ainu", name: "Ainu", era: "1973–present", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Ainu.svg"), relatedCode: "JP",
    note: "The flag of the indigenous Ainu of Hokkaido, designed in 1973: a blue field for sky and sea, a white wave for snow, and a red arrow for the aconite hunting poison.",
  },
  // Asia — empires, sultanates & revolutionary states
  {
    id: "maguindanao", name: "Sultanate of Maguindanao", era: "1520–1888", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Maguindanao.svg"), relatedCode: "PH",
    note: "A powerful Muslim sultanate of Mindanao that resisted Spanish conquest for centuries, flying a plain yellow banner — the royal color.",
  },
  {
    id: "taiping", name: "Taiping Heavenly Kingdom", era: "1851–1864", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Taiping_Heavenly_Kingdom.jpg"), relatedCode: "CN",
    note: "The vast quasi-Christian rebel kingdom whose civil war against the Qing killed an estimated 20 million people. It flew many ornate banners rather than one fixed flag; the one shown is a modern design.",
  },
  {
    id: "lanfang", name: "Lanfang Republic", era: "1777–1884", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Lanfang_Republic.svg"), relatedCode: "ID",
    note: "A Hakka Chinese mining state on Borneo, sometimes called one of Asia's first republics, with elected leaders — until the Dutch absorbed it.",
  },
  {
    id: "sedang", name: "Kingdom of Sedang", era: "1888–1890", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Sedang.svg"), relatedCode: "VN",
    note: "A blue flag with a white cross and red star, decreed by the French adventurer Charles-Marie David de Mayréna, who crowned himself King Marie I in the Vietnamese highlands.",
  },
  {
    id: "biak-na-bato", name: "Republic of Biak-na-Bato", era: "1897", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Biak-na-Bato.svg"), relatedCode: "PH",
    note: "Emilio Aguinaldo's short-lived 1897 republic in a mountain stronghold, flying a red flag with a white sun, a step toward Philippine independence.",
  },
  {
    id: "katipunan", name: "Katipunan", era: "1896–1897", region: "Asia & Oceania",
    flagUrl: fp("Philippine_revolution_flag_kkk1.svg"), relatedCode: "PH",
    note: "The red banner with three white K's of the secret revolutionary society that launched the 1896 Philippine Revolution against Spain.",
  },
  {
    id: "azad-hind", name: "Azad Hind (Free India)", era: "1943–1945", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Indian_Legion.svg"), relatedCode: "IN",
    note: "Subhas Chandra Bose's Japanese-allied Provisional Government of Free India. The saffron-white-green tricolor with a springing tiger shown was made in Germany for Bose's Indian Legion.",
  },
  {
    id: "patani-pulo", name: "Patani (PULO)", era: "1968–1989", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Pattani_United_Liberation_Organisation_(1968-1989).svg"), relatedCode: "TH",
    note: "The banner of the movement seeking independence for the historically Malay-Muslim Patani region of southern Thailand: red-white stripes with a crescent and star.",
  },
  {
    id: "champasak", name: "Kingdom of Champasak", era: "1713–1904", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kingdom_of_Champasak_(1713-1947).svg"), relatedCode: "LA",
    note: "A blue flag with a white multi-tiered parasol, flown by one of the three Lao kingdoms, which Siam ceded to French Laos in 1904.",
  },
  {
    id: "luang-prabang", name: "Kingdom of Luang Prabang", era: "1707–1893", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kingdom_of_Luang_Phrabang_(1707-1893).svg"), relatedCode: "LA",
    note: "The royal Lao kingdom flew a red flag with the three-headed white elephant Erawan beneath a parasol — the same elephant later used by the Kingdom of Laos.",
  },
  {
    id: "delhi-sultanate", name: "Delhi Sultanate", era: "1206–1526", region: "Asia & Oceania",
    flagUrl: fp("Delhi_Sultanate_Flag.svg"), relatedCode: "IN",
    note: "The series of Muslim dynasties that ruled much of medieval India from Delhi, repelling the Mongols, before the Mughals supplanted them.",
  },
  {
    id: "goryeo", name: "Goryeo Dynasty", era: "918–1392", region: "Asia & Oceania",
    flagUrl: fp("Royal_flag_of_Goryeo_(Bong-gi).svg"), relatedCode: "KR",
    note: "The medieval Korean dynasty that gave the country its English name. This reconstructed royal phoenix banner stands in for an era that used no national flag.",
  },
  // Europe — Napoleonic, Baltic & Russian Civil War states
  {
    id: "courland", name: "Duchy of Courland and Semigallia", era: "1561–1795", region: "Europe",
    flagUrl: fp("Flag_of_Courland_(state).svg"), relatedCode: "LV",
    note: "A Polish-Lithuanian vassal duchy in modern Latvia that — astonishingly — founded colonies on Tobago in the Caribbean and an island in the Gambia in the 1650s.",
  },
  {
    id: "cossack-hetmanate", name: "Cossack Hetmanate", era: "1649–1764", region: "Europe",
    flagUrl: fp("Flag_of_the_Cossack_Hetmanat.svg"), relatedCode: "UA",
    note: "The Cossack state of central Ukraine, founded by Bohdan Khmelnytsky's uprising. This blue flag of arms, with a yellow border, shows a Cossack bearing a musket.",
  },
  {
    id: "far-eastern-republic", name: "Far Eastern Republic", era: "1920–1922", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Far_Eastern_Republic.svg"), relatedCode: "RU",
    note: "A nominally independent buffer state the Bolsheviks set up across Siberia to avoid war with Japan; once the Japanese withdrew, it was absorbed into Soviet Russia.",
  },
  {
    id: "donets-krivoy-rog", name: "Donets–Krivoy Rog Soviet Republic", era: "1918", region: "Europe",
    flagUrl: fp("Flag_of_the_Donets-Krivoy_Rog_Soviet_Republic.svg"), relatedCode: "UA",
    note: "A short-lived Bolshevik republic in the Donbas industrial basin that tried to stay part of Soviet Russia rather than join Ukraine — dissolved within months.",
  },
  {
    id: "abkhazia-ssr", name: "SSR of Abkhazia", era: "1921–1931", region: "Europe",
    flagUrl: fp("Flag_of_the_SSR_Abkhazia.svg"), relatedCode: "GE",
    note: "For a decade Abkhazia was a Soviet socialist republic of its own, linked to Georgia by treaty, with a hammer-and-sickle flag, before Stalin downgraded it to an autonomous republic within Georgia in 1931.",
  },
  {
    id: "kingdom-finland", name: "Kingdom of Finland", era: "1918", region: "Europe",
    flagUrl: fp("Flag_of_Finland_1918-1920_(State).svg"), relatedCode: "FI",
    note: "This state flag, the blue cross with the lion arms at its center, served Finland in 1918–1920. In autumn 1918 Finland elected a German prince as king, but Germany's defeat in WWI ended the monarchy before he ever arrived.",
  },
  {
    id: "elba", name: "Principality of Elba", era: "1814–1815", region: "Europe",
    flagUrl: fp("Flag_of_the_Princedom_of_Elba.svg"), relatedCode: "IT",
    note: "The tiny Mediterranean island Napoleon was given to rule during his first exile; he designed its white flag with a red bar and three gold bees before escaping to retake France.",
  },
  {
    id: "etruria", name: "Kingdom of Etruria", era: "1801–1807", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Etruria.svg"), relatedCode: "IT",
    note: "A short-lived Napoleonic client kingdom in Tuscany under the Bourbon-Parma dynasty, before Napoleon annexed it directly into France.",
  },
  // Africa — kingdoms & Boer micro-republics
  {
    id: "adal", name: "Sultanate of Adal", era: "1415–1577", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Adal_Sultanate.svg"), relatedCode: "SO",
    note: "A powerful medieval Muslim sultanate of the Horn of Africa that waged a devastating 16th-century war against the Christian Ethiopian Empire.",
  },
  {
    id: "stellaland", name: "Stellaland", era: "1882–1885", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Stellaland.svg"), relatedCode: "ZA",
    note: "A Boer republic — its name means 'star land' for a comet seen at its founding — with a green flag and a single white star, soon annexed into British Bechuanaland.",
  },
  {
    id: "goshen", name: "State of Goshen", era: "1882–1883", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Republic_of_Goshen.svg"), relatedCode: "ZA",
    note: "A tiny Boer republic near the Transvaal border, which briefly merged with neighboring Stellaland before Britain absorbed both.",
  },
  {
    id: "nieuwe-republiek", name: "Nieuwe Republiek", era: "1884–1888", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Nieuwe_Republiek.svg"), relatedCode: "ZA",
    note: "A Boer 'New Republic' around Vryheid, carved out of Zulu land as a reward for backing a claimant to the Zulu throne, before joining the Transvaal.",
  },
  {
    id: "sanwi", name: "Kingdom of Sanwi", era: "1740–present", region: "Africa & Middle East",
    flagUrl: fp("Kingdom_of_Sanwi_flag.svg"), relatedCode: "CI",
    note: "A traditional Akan kingdom in southeastern Côte d'Ivoire that has twice attempted to secede from the modern republic.",
  },
  {
    id: "mahdist", name: "Mahdist State", era: "1885–1899", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Mahdi_movement_in_Sudan.svg"), relatedCode: "SD",
    note: "The Islamic state founded by the self-proclaimed Mahdi after his forces stormed Khartoum and killed General Gordon; its banners were covered in Arabic calligraphy.",
  },
  {
    id: "loango", name: "Kingdom of Loango", era: "1550–1883", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Kingdom_of_Loango.svg"), relatedCode: "CG",
    note: "A coastal trading kingdom north of the Congo River, famed for its cloth and ivory, before it fell under French control.",
  },
  {
    id: "harar", name: "Emirate of Harar", era: "1647–1887", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Emirate_of_Harar.svg"), relatedCode: "ET",
    note: "An independent walled city-state in eastern Ethiopia, a revered center of Islamic learning, until Emperor Menelik II conquered it in 1887. The flag shown is a modern illustration.",
  },
  // Wave 7+: Indonesian sultanates, Balinese & Indian princely states
  {
    id: "siak", name: "Sultanate of Siak Sri Indrapura", era: "1723–1945", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Sultanate_of_Siak_Sri_Indrapura.svg"), relatedCode: "ID",
    note: "A Malay sultanate on Sumatra's east coast that grew rich on trade, flying black, yellow and green bands, until it joined the new Indonesian republic in 1945.",
  },
  {
    id: "pontianak", name: "Sultanate of Pontianak", era: "1771–1950", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Pontianak_Sultanate.svg"), relatedCode: "ID",
    note: "A Borneo sultanate founded at the mouth of the Kapuas River by an Arab sayyid, flying a yellow flag with a green crescent and star.",
  },
  {
    id: "bulungan", name: "Sultanate of Bulungan", era: "1731–1959", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Bulungan_Sultanate.svg"), relatedCode: "ID",
    note: "A North Kalimantan coastal sultanate with a simple yellow-over-blue flag, dissolved after a violent 1950s clash with the Indonesian republic.",
  },
  {
    id: "karangasem", name: "Kingdom of Karangasem", era: "1660–1908", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kingdom_of_Karangasem.svg"), relatedCode: "ID",
    note: "A Balinese kingdom in the island's east that once ruled neighboring Lombok, before falling to the Dutch in the early 1900s.",
  },
  {
    id: "buton", name: "Sultanate of Buton", era: "1332–1960", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Lordship_of_Butung_(Buton).svg"), relatedCode: "ID",
    note: "A long-lived island sultanate off southeast Sulawesi, strategically placed on the spice routes, with a distinctive constitution limiting the sultan's power.",
  },
  {
    id: "baroda", name: "Princely State of Baroda", era: "1721–1949", region: "Asia & Oceania",
    flagUrl: fp("Baroda_flag.svg"), relatedCode: "IN",
    note: "One of the wealthiest princely states of British India, ruled by the Maratha Gaekwad dynasty and famed for a pearl carpet and the gem-studded Star of the South diamond.",
  },
  {
    id: "gwalior", name: "Princely State of Gwalior", era: "1731–1948", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Gwalior_(State).svg"), relatedCode: "IN",
    note: "The Scindia dynasty's powerful Maratha state in central India, which flew a plain saffron-yellow swallow-tailed flag; its great hilltop fort guarded the route to the Deccan.",
  },
  {
    id: "indore", name: "Princely State of Indore", era: "1731–1948", region: "Asia & Oceania",
    flagUrl: fp("Indore_Flag.svg"), relatedCode: "IN",
    note: "The Holkar dynasty's Maratha state, founded by Malhar Rao Holkar and made famous by his daughter-in-law, Queen Ahilyabai Holkar, who built temples and rest-houses across India.",
  },
  // Wave 7+: Balkan, Soviet-era, Italian & Pacific states
  {
    id: "suvadiva", name: "United Suvadive Republic", era: "1959–1963", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_United_Suvadive_Republic.svg"), relatedCode: "MV",
    note: "The three southern atolls of the Maldives broke away under Abdullah Afeef for four years; their blue-green-red flag carried a crescent and three stars before the rebellion collapsed.",
  },
  {
    id: "huahine", name: "Kingdom of Huahine", era: "1846–1895", region: "Asia & Oceania", relatedCode: "FR",
    flagUrl: fp("Flag_of_Huahine.svg"),
    note: "A Society Islands kingdom that resisted France longer than its neighbors; its white-red-white flag dates from the years of an uneasy protectorate before annexation.",
  },
  {
    id: "naxos", name: "Duchy of the Archipelago", era: "1207–1579", region: "Europe",
    flagUrl: fp("Coat_of_Arms_of_the_House_of_Sanudo.svg"), relatedCode: "GR",
    note: "A Venetian crusader state ruling the Cyclades from Naxos, under the Sanudo dynasty, whose coat of arms is shown.",
  },
  {
    id: "illyria", name: "Kingdom of Illyria", era: "1816–1849", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Illyria.svg"), relatedCode: "SI",
    note: "An Austrian crown land carved from former Napoleonic territory along the Adriatic, covering parts of modern Slovenia, Croatia, and Austria.",
  },
  {
    id: "central-albania", name: "Republic of Central Albania", era: "1913–1914", region: "Europe",
    flagUrl: fp("Essad_Pasha%27s_flag.svg"), relatedCode: "AL",
    note: "Warlord Essad Pasha Toptani's short-lived statelet around Durrës during Albania's chaotic birth, flying a red flag with a white star.",
  },
  {
    id: "pontus", name: "Republic of Pontus", era: "1917–1922", region: "Europe",
    flagUrl: fp("Flag_of_Pontus.svg"), relatedCode: "GR",
    note: "A proposed homeland for the Pontic Greeks of the Black Sea coast, never realized. The flag shown, a black eagle recalling the medieval Empire of Trebizond, is the modern flag of Pontic Greek communities.",
  },
  {
    id: "crimean-pr", name: "Crimean People's Republic", era: "1917–1918", region: "Europe",
    flagUrl: fp("Flag_of_Crimean_People%27s_Republic_1917.svg"), relatedCode: "UA",
    note: "One of the first secular Muslim-led republics, flying the sky-blue Kök Bayraq with a golden Tatar tamga, before the Bolsheviks crushed it within months. The same flag is the Crimean Tatar national flag today.",
  },
  {
    id: "parma", name: "Duchy of Parma", era: "1545–1859", region: "Europe",
    flagUrl: fp("Flag_of_the_Duchy_of_Parma.svg"), relatedCode: "IT",
    note: "A northern Italian duchy long ruled by the Farnese and later Bourbon-Parma dynasties, its yellow flag bearing a blue fleur-de-lis shield, absorbed into unified Italy.",
  },
  {
    id: "lucca-piombino", name: "Principality of Lucca and Piombino", era: "1805–1814", region: "Europe",
    flagUrl: fp("Flag_of_the_Principality_of_Lucca_(1805-1809).svg"), relatedCode: "IT",
    note: "A Napoleonic state given to the emperor's sister Elisa Bonaparte, the only one of his sisters to hold real political power. This flag was used until 1809.",
  },
  {
    id: "east-florida", name: "Republic of East Florida", era: "1812", region: "Americas",
    flagUrl: fp("East_Florida_Patriot_Flag.svg"), relatedCode: "US",
    note: "American 'Patriots' raised this flag of a charging soldier in a covert 1812 bid to seize Spanish East Florida — a filibuster the US government quietly encouraged, then disavowed.",
  },
  // Wave 7+: Congo secessions, Biafra proxy & Trucial emirates
  {
    id: "katanga", name: "State of Katanga", era: "1960–1963", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Katanga.svg"), relatedCode: "CD",
    note: "Moïse Tshombe's mineral-rich province seceded days after Congo's independence, triggering a UN war; its flag's three red croisettes are traditional Katangese copper crosses.",
  },
  {
    id: "south-kasai", name: "South Kasai", era: "1960–1962", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_South_Kasai.svg"), relatedCode: "CD",
    note: "A diamond-rich Congolese region that broke away alongside Katanga, flying a red-and-green flag with a gold 'V' for victory before the central government reconquered it.",
  },
  {
    id: "benin-1967", name: "Republic of Benin (1967)", era: "1967", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Republic_of_Benin.svg"), relatedCode: "NG",
    note: "One of the shortest-lived states in history — declared in Benin City as a Biafran ally during the Nigerian Civil War, it existed for a single day before federal troops retook the city.",
  },
  {
    id: "dubai-trucial", name: "Emirate of Dubai (Trucial)", era: "1833–1971", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Dubai.svg"), relatedCode: "AE",
    note: "Before the UAE formed in 1971, Dubai flew this red flag with a white hoist band, a pattern set for the Gulf sheikhdoms' ships by the 1820 treaty with Britain. Dubai and Ajman still fly it today.",
  },
  {
    id: "abu-dhabi-trucial", name: "Emirate of Abu Dhabi (Trucial)", era: "1820–1971", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Abu_Dhabi.svg"), relatedCode: "AE",
    note: "The largest of the Trucial emirates flew this red flag with a white canton before joining the United Arab Emirates in 1971, and still does.",
  },
  // ── Americas: former states (List of former sovereign states) ──
  {
    id: "confederate-stainless", name: "Confederate States (Stainless Banner)", era: "1863–1865", region: "Americas",
    flagUrl: fp("Flag_of_the_Confederate_States_(1863–1865).svg"), relatedCode: "US",
    note: "The Confederacy's second national flag placed the square Battle Flag canton on a white field; its designer openly described the white as standing for white supremacy. Critics warned that when hanging limp it could be mistaken for a flag of surrender.",
  },
  {
    id: "confederate-bloodstained", name: "Confederate States (Blood-Stained Banner)", era: "1865", region: "Americas",
    flagUrl: fp("Flag_of_the_Confederate_States_(1865).svg"), relatedCode: "US",
    note: "The third and final Confederate national flag added a vertical red bar to the white 'Stainless Banner' to fix its surrender-flag problem — adopted barely a month before the war ended.",
  },
  {
    id: "confederate-battle", name: "Confederate Battle Flag", era: "1861–1865", region: "Americas",
    flagUrl: fp("Battle_flag_of_the_Confederate_States_of_America_(1-1).svg"), relatedCode: "US",
    note: "The square blue Saint Andrew's cross with thirteen stars was carried by the Army of Northern Virginia. Never an official national flag, it later became the basis of the rectangular 'rebel flag', which segregationists took up in the 20th century to oppose civil rights; it is widely seen today as a symbol of racism.",
  },
  {
    id: "second-mexican-empire", name: "Second Mexican Empire", era: "1864–1867", region: "Americas",
    flagUrl: fp("Flag_of_the_Second_Mexican_Empire.svg"), relatedCode: "MX",
    note: "The empire of the Habsburg archduke Maximilian I, installed by Napoleon III. Its green-white-red tricolor bore a crowned eagle and four more eagles in the corners before he was executed in 1867.",
  },
  {
    id: "maximilian-standard", name: "Imperial Standard of Mexico (Maximilian)", era: "1864–1867", region: "Americas",
    flagUrl: fp("Imperial_Standard_of_Mexico_(1864-1867).svg"), relatedCode: "MX",
    note: "The personal standard of Emperor Maximilian I framed the imperial eagle with the motto 'Equidad en la Justicia' and golden corner eagles, used until the empire collapsed in 1867.",
  },
  {
    id: "first-mexican-republic", name: "First Mexican Republic", era: "1823–1864", region: "Americas",
    flagUrl: fp("Flag_of_Mexico_(1823-1864,_1867-1893).svg"), relatedCode: "MX",
    note: "After the First Empire fell, the federal republic stripped the crown from the eagle and added a snake, oak, and laurel. This flag served the First Republic and the governments that followed until 1864, and, restored in 1867, defined the Mexican flag for decades.",
  },
  {
    id: "united-provinces-central-america", name: "United Provinces of Central America", era: "1823–1824", region: "Americas",
    flagUrl: fp("Flag_of_the_United_Provinces_of_Central_America.svg"), relatedCode: "GT", relatedCodes: ["SV", "HN", "NI", "CR"],
    note: "The first union of the Central American provinces after independence from Mexico, flying the blue-white-blue bands that preceded the Federal Republic and survive in five modern flags.",
  },
  {
    id: "greater-republic-central-america", name: "Greater Republic of Central America", era: "1896–1898", region: "Americas",
    flagUrl: fp("Flag_of_the_Greater_Republic_of_Central_America_(1898).svg"), relatedCode: "NI", relatedCodes: ["HN", "SV"],
    note: "A short-lived attempt to reunify Nicaragua, Honduras, and El Salvador; its blue-white-blue flag carried five volcanoes and stars before the union dissolved within two years.",
  },
  {
    id: "first-empire-haiti", name: "First Empire of Haiti", era: "1804–1806", region: "Americas",
    flagUrl: fp("Flag_of_the_First_Empire_of_Haiti.svg"), relatedCode: "HT",
    note: "Jean-Jacques Dessalines, who declared Haiti's independence, crowned himself Emperor Jacques I. His black-and-red vertical bicolor symbolized the union of black and mixed-race Haitians against France.",
  },
  {
    id: "state-of-haiti", name: "State of Haiti", era: "1806–1811", region: "Americas",
    flagUrl: fp("Flag_of_Haiti_(1806–1811).svg"), relatedCode: "HT",
    note: "Henri Christophe's northern state before he proclaimed himself king in 1811, flying a blue-and-red bicolor in the colors Haiti still uses.",
  },
  {
    id: "first-dominican-republic", name: "First Dominican Republic", era: "1844", region: "Americas",
    flagUrl: fp("Flag_of_the_Dominican_Republic_(1844).svg"), relatedCode: "DO",
    note: "The flag raised when the Dominican Republic won independence from Haiti in 1844: a white cross with both blue quarters at the top and both red below. After 1865 the fly-side quarters were swapped and the arms added, giving today's flag.",
  },
  {
    id: "state-of-cartagena", name: "State of Cartagena", era: "1811–1815", region: "Americas",
    flagUrl: fp("Flag_of_Cartagena.svg"), relatedCode: "CO",
    note: "Cartagena was the first province of New Granada to declare absolute independence from Spain, in 1811; its red, yellow and green flag with a white eight-pointed star is still flown by the city today.",
  },
  {
    id: "state-of-bolivar", name: "Sovereign State of Bolívar", era: "1857–1886", region: "Americas",
    flagUrl: fp("Flag_of_Bolívar_(Colombia).svg"), relatedCode: "CO",
    note: "One of the sovereign states of the federal United States of Colombia, centered on Cartagena, before the 1886 constitution abolished the states. The yellow-green-red flag shown is that of today's Bolívar Department.",
  },
  {
    id: "united-provinces-rio-plata", name: "United Provinces of the Río de la Plata", era: "1810–1831", region: "Americas",
    flagUrl: fp("Flag_of_Argentina_(1818).svg"), relatedCode: "AR", relatedCodes: ["UY", "BO"],
    note: "The state born of the 1810 May Revolution, which declared independence at Tucumán in 1816 and is the direct forerunner of Argentina; its sky-blue-white flag gained the golden Sun of May in 1818, as Argentina's flag still has.",
  },
  {
    id: "republic-tucuman", name: "Republic of Tucumán", era: "1820–1821", region: "Americas",
    flagUrl: fp("Flag_of_the_Republic_of_Tucuman.svg"), relatedCode: "AR",
    note: "A short-lived independent province-state during the anarchy that followed the collapse of central authority in the Río de la Plata, before rejoining the Argentine confederation.",
  },
  {
    id: "treinta-y-tres", name: "Thirty-Three Orientals", era: "1825", region: "Americas",
    flagUrl: fp("Flag_of_the_Treinta_y_Tres.svg"), relatedCode: "UY",
    note: "The blue-white-red banner of the '33 Orientals' led by Lavalleja, whose 1825 landing began Uruguay's war of independence; its motto 'Libertad o Muerte' means 'Liberty or Death'. It is still one of Uruguay's three official flags.",
  },
  {
    id: "cisplatina", name: "Cisplatine Province", era: "1821–1828", region: "Americas",
    flagUrl: fp("Flag_of_the_Provincia_Cisplatina.svg"), relatedCode: "UY", relatedCodes: ["BR"],
    note: "The name given to present-day Uruguay while it was annexed first to Portugal and then to the Empire of Brazil, until the 1828 war secured its independence.",
  },
  {
    id: "protectorate-peru", name: "Protectorate of Peru", era: "1822–1825", region: "Americas",
    flagUrl: fp("Flag_of_Peru_(1822–1825).svg"), relatedCode: "PE",
    note: "The third flag of independent Peru, adopted in 1822 under San Martín's Protectorate and used until 1825, while San Martín and then Bolívar fought to expel the Spanish royalists; the red-and-white colors were soon fixed in the modern arrangement.",
  },
  {
    id: "free-province-guayaquil", name: "Free Province of Guayaquil", era: "1820–1822", region: "Americas",
    flagUrl: fp("Bandera_de_la_Provincia_Libre_de_Guayaquil.svg"), relatedCode: "EC",
    note: "The Pacific port declared itself an independent province in 1820; this white flag with a light-blue canton and a white star is one of its flags, before Bolívar incorporated it into Gran Colombia in 1822.",
  },
  {
    id: "bolivia-1825", name: "Bolivia (first flag, 1825)", era: "1825–1826", region: "Americas",
    flagUrl: fp("Civil_flag_of_Bolivia_(1825-1826).svg"), relatedCode: "BO",
    note: "The very first flag of newly independent Bolivia: red with green bands at each side and a gold star in a wreath, used briefly before the red-yellow-green tricolor took its place.",
  },
  {
    id: "patria-vieja-chile", name: "Chile (transition flag, 1817)", era: "1817–1818", region: "Americas",
    flagUrl: fp("Flag_of_Chile_of_the_transition_(1817).svg"), relatedCode: "CL",
    note: "A transitional blue-white-red tricolor flown in 1817–1818, at the start of the Patria Nueva, before the definitive 1818 flag, as San Martín's army crossed the Andes to liberate Chile.",
  },
  {
    id: "patriotes-lower-canada", name: "Patriote Movement (Lower Canada)", era: "1837–1838", region: "Americas",
    flagUrl: fp("Drapeau_des_Patriotes_(avec_Patriote).svg"), relatedCode: "CA",
    note: "The green-white-red flag of the Patriotes who rose against British rule in the 1837–38 Lower Canada Rebellion. This version adds the figure of the Old Patriote of '37; the flag remains a symbol of Quebec nationalism today.",
  },
  {
    id: "cherokee-nation", name: "Cherokee Nation", era: "1839–present", region: "Americas",
    flagUrl: fp("Flag_of_the_Cherokee_Nation.svg"), relatedCode: "US",
    note: "The seven-pointed star and ring of stars honor the seven clans and the Trail of Tears; one black star commemorates those who died on the forced removal to Indian Territory.",
  },
  // ── Asia & Oceania: former states (List of former sovereign states) ──
  {
    id: "kingdom-tahiti", name: "Kingdom of Tahiti", era: "1788–1880", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kingdom_of_Tahiti.svg"), relatedCode: "FR",
    note: "The Pōmare dynasty's red-white-red flag flew over the Society Islands kingdom; France made Tahiti a protectorate in 1842 and annexed it in 1880, ending nearly a century of Pōmare rule. French Polynesia's flag still uses the red-white-red.",
  },
  {
    id: "kingdom-tonga-1862", name: "Kingdom of Tonga (1862)", era: "1862–1866", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Tonga_(1862-1866).svg"), relatedCode: "TO",
    note: "Tonga's first national flag was a plain white field with a red cross, but it was too close to the new Red Cross emblem, so King George Tupou I moved the cross into a white canton on a red field, the flag Tonga still flies.",
  },
  {
    id: "qing-triangular", name: "Qing Dynasty (Triangular Dragon)", era: "1862–1889", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_China_(1862–1889).svg"), relatedCode: "CN",
    note: "China's first national ensign was a triangular 'Yellow Dragon Flag' adopted for the imperial navy in 1862, before the familiar rectangular version replaced it in 1889.",
  },
  {
    id: "empire-china-1915", name: "Empire of China (1915–1916)", era: "1915–1916", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Empire_of_China_(1915–1916).svg"), relatedCode: "CN",
    note: "When president Yuan Shikai declared himself emperor in 1915, he adopted a five-color flag crossed by a red saltire for his short-lived monarchy, which collapsed amid revolts within 83 days.",
  },
  {
    id: "roc-twelve-symbols", name: "Republic of China (Twelve Symbols)", era: "1913–1928", region: "Asia & Oceania",
    flagUrl: fp("Twelve_Symbols_national_emblem_of_China.svg"), relatedCode: "CN",
    note: "The early Republic's ornate state emblem, designed with input from the writer Lu Xun, combined the ancient Twelve Ornaments of imperial robes into a single republican coat of arms.",
  },
  {
    id: "mengjiang", name: "Mengjiang (Mengkukuo)", era: "1939–1945", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Mengjiang.svg"), relatedCode: "CN",
    note: "The Japanese-backed Mongol puppet state in Inner Mongolia flew seven stripes in four colors: yellow for the Han, blue for the Mongols, white for the Hui Muslims and red, at the center, for Japan.",
  },
  {
    id: "first-east-turkestan", name: "First East Turkestan Republic", era: "1933–1934", region: "Asia & Oceania",
    flagUrl: fp("Kokbayraq_flag.svg"), relatedCode: "CN",
    note: "A short-lived Islamic republic proclaimed at Kashgar in Xinjiang, flying the sky-blue Kökbayraq with a white crescent and star, crushed within months by Chinese and Soviet-backed forces. The Kökbayraq is still the flag of the Uyghur independence movement.",
  },
  {
    id: "second-east-turkestan", name: "Second East Turkestan Republic", era: "1944–1949", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_East_Turkestan_Republic_(Seypidin).png"), relatedCode: "CN",
    note: "A Soviet-supported Uyghur and Kazakh republic in northern Xinjiang. Its green star-and-crescent flag, shown here as reconstructed from a description, gave way when the republic was absorbed into the People's Republic of China in 1949 after its leaders died in a mysterious plane crash.",
  },
  {
    id: "bogd-khanate", name: "Bogd Khanate of Mongolia", era: "1921–1924", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Mongolia_(1921–1924).svg"), relatedCode: "MN",
    note: "After breaking from China in 1911, Mongolia was ruled by the Bogd Khan, a Buddhist theocrat. This red soyombo flag was raised by the revolutionary government of 1921, which kept him as a figurehead until the communist People's Republic was proclaimed on his death in 1924.",
  },
  {
    id: "mongolian-pr-1924", name: "Mongolian People's Republic (1924)", era: "1924–1930", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Mongolia_(1924–1940).svg"), relatedCode: "MN",
    note: "Often called the world's second communist state, after the USSR, the republic flew this red flag bearing the national soyombo symbol, a fire-and-yin-yang emblem that still anchors the modern Mongolian flag.",
  },
  {
    id: "tannu-tuva", name: "Tuvan People's Republic", era: "1921–1944", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Tannu_Tuva_(1921-1926).svg"), relatedCode: "RU",
    note: "A tiny Soviet-aligned republic in southern Siberia, recognized only by the USSR and Mongolia; its famous triangular stamps were prized by collectors before the USSR annexed it in 1944.",
  },
  {
    id: "empire-japan-naval", name: "Empire of Japan (Naval Ensign)", era: "1889–1945", region: "Asia & Oceania",
    flagUrl: fp("Naval_ensign_of_Japan_(1889–1945).svg"), relatedCode: "JP",
    note: "The 16-rayed Rising Sun naval ensign, with the disc offset toward the hoist, flew over the Imperial Japanese Navy and is still used by the Maritime Self-Defense Force today.",
  },
  {
    id: "korean-provisional-gov", name: "Provisional Government of Korea", era: "1919–1948", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Provisional_Government_of_the_Republic_of_Korea.svg"), relatedCode: "KR",
    note: "Exiled in Shanghai, and later Chongqing, after Japan's annexation, Korea's provisional government flew an early Taegukgi as it lobbied for independence; its legacy is claimed by the modern Republic of Korea.",
  },
  {
    id: "safavid", name: "Safavid Empire", era: "1501–1736", region: "Asia & Oceania",
    flagUrl: fp("Safavid_Flag.svg"), relatedCode: "IR",
    note: "The Persian empire that made Twelver Shia Islam the state religion flew a green banner bearing a golden lion and sun, the Lion and Sun motif that would symbolize Iran for centuries.",
  },
  {
    id: "afsharid", name: "Afsharid Dynasty", era: "1736–1796", region: "Asia & Oceania",
    flagUrl: fp("Afsharid_Imperial_Standard.svg"), relatedCode: "IR",
    note: "The empire of the conqueror Nader Shah, who sacked Delhi and seized the Peacock Throne; his imperial standard was striped red, blue, white and yellow.",
  },
  {
    id: "qajar-persia", name: "Qajar Persia", era: "1789–1925", region: "Asia & Oceania",
    flagUrl: fp("State_flag_of_Persia_(1907–1933).svg"), relatedCode: "IR",
    note: "The Lion and Sun on a green-white-red tricolor became Persia's flag under the Qajar shahs; this state flag was fixed in 1907. The emblem endured until the 1979 revolution removed it.",
  },
  {
    id: "pahlavi-iran", name: "Imperial State of Iran (Pahlavi)", era: "1964–1979", region: "Asia & Oceania",
    flagUrl: fp("State_flag_of_Iran_(1964–1980).svg"), relatedCode: "IR",
    note: "Under the Pahlavi shahs the green-white-red flag bore the Lion and Sun, an emblem removed after the 1979 Islamic Revolution overthrew the monarchy.",
  },
  {
    id: "afghanistan-1880", name: "Emirate of Afghanistan (1880)", era: "1880–1901", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Afghanistan_(1880–1901).svg"), relatedCode: "AF",
    note: "A plain black banner flown under Emir Abdur Rahman Khan, the 'Iron Amir', who consolidated the modern borders of Afghanistan as a buffer between the British and Russian empires.",
  },
  {
    id: "afghanistan-1919", name: "Emirate of Afghanistan (1919)", era: "1919–1921", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Afghanistan_(1919–1921).svg"), relatedCode: "AF",
    note: "The black flag with a central mosque-and-mihrab emblem flew when Afghanistan won full independence from Britain in 1919 under the reformist Amanullah Khan, then emir and later king.",
  },
  {
    id: "afghanistan-1929", name: "Emirate of Afghanistan (1929)", era: "1929", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Afghanistan_(1929).svg"), relatedCode: "AF",
    note: "The brief flag of the Tajik rebel Habibullah Kalakani, who seized Kabul for nine months in 1929 during the civil war that toppled King Amanullah's modernizing reforms.",
  },
  {
    id: "kingdom-afghanistan", name: "Kingdom of Afghanistan", era: "1931–1973", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Afghanistan_(1931–1973).svg"), relatedCode: "AF",
    note: "The black-red-green triband with a mosque emblem flew over the long reign of King Zahir Shah, until his cousin Daoud Khan abolished the monarchy in a 1973 coup.",
  },
  {
    id: "herat", name: "Principality of Herat", era: "1793–1863", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Herat_until_1842.svg"), relatedCode: "AF",
    note: "A semi-independent Afghan principality fought over by Persia and Britain in the 'Great Game', whose siege in 1837–38 helped trigger the First Anglo-Afghan War.",
  },
  {
    id: "trebizond", name: "Empire of Trebizond", era: "1204–1461", region: "Asia & Oceania",
    flagUrl: fp("Banner_of_the_Empire_of_Trebizond.svg"), relatedCode: "TR",
    note: "A Byzantine Greek successor state on the Black Sea coast of Anatolia, one of the last fragments of the Roman world, which outlasted Constantinople by eight years before falling to the Ottomans.",
  },
  {
    id: "asir-emirate", name: "Idrisid Emirate of Asir", era: "1906–1934", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Emirate_of_Asir.svg"), relatedCode: "SA",
    note: "A small emirate in the mountains of southwestern Arabia between the Hejaz and Yemen, independent for a generation before Saudi Arabia absorbed it after the 1934 Saudi-Yemeni war.",
  },
  {
    id: "state-of-aden", name: "State of Aden", era: "1963–1967", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_State_of_Aden.svg"), relatedCode: "YE",
    note: "The British colony of Aden joined the Federation of South Arabia as a constituent state, flying a green-and-blue flag, just before independence as South Yemen in 1967.",
  },
  {
    id: "federation-south-arabia", name: "Federation of South Arabia", era: "1962–1967", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Federation_of_South_Arabia.svg"), relatedCode: "YE",
    note: "A British-sponsored union of Aden and surrounding sultanates and emirates; its black, green and light-blue flag with thin yellow stripes and a white crescent and star flew until the federation collapsed into independent South Yemen in 1967.",
  },
  {
    id: "south-yemen", name: "South Yemen (PDRY)", era: "1967–1990", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_South_Yemen.svg"), relatedCode: "YE",
    note: "The Arab world's only Marxist state added a sky-blue triangle with a red star to the pan-Arab tricolor, until it merged with North Yemen to form the Republic of Yemen in 1990.",
  },
  {
    id: "lahej", name: "Sultanate of Lahej", era: "1728–1967", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Sultanate_of_Lahej.svg"), relatedCode: "YE",
    note: "An Abdali sultanate north of Aden, one of the many South Arabian princely states, flying a green flag with a white border before being absorbed into independent South Yemen.",
  },
  {
    id: "mahra", name: "Mahra Sultanate", era: "1432–1967", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Mahra_Sultanate.svg"), relatedCode: "YE",
    note: "A long-lived sultanate of the Mahra people in far eastern South Arabia, which also ruled the island of Socotra, abolished when South Yemen became independent in 1967.",
  },
  {
    id: "muscat", name: "Sultanate of Muscat", era: "1820–1970", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Muscat.svg"), relatedCode: "OM",
    note: "A plain red banner flew over the coastal Sultanate of Muscat, distinct from the inland Imamate of Oman, until Sultan Qaboos united the country and modernized its flag in 1970.",
  },
  {
    id: "trucial-states", name: "Trucial States", era: "1968–1971", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Trucial_States_(1968–1971).svg"), relatedCode: "AE",
    note: "The collective flag of the British-protected sheikhdoms of the lower Gulf, red-white-red stripes with a green seven-pointed star for the seven emirates, flown briefly before they federated as the United Arab Emirates.",
  },
  {
    id: "arab-federation", name: "Arab Federation", era: "1958", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Arab_Federation.svg"), relatedCode: "IQ", relatedCodes: ["JO"],
    note: "A short-lived union of the Hashemite kingdoms of Iraq and Jordan, formed as a counterweight to the Egypt-Syria union and dissolved within months when a coup overthrew Iraq's monarchy.",
  },
  {
    id: "kingdom-iraq", name: "Kingdom of Iraq", era: "1924–1959", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Iraq_(1924–1959).svg"), relatedCode: "IQ",
    note: "The Hashemite kingdom's black-white-green flag with a red trapezoid and two white stars derived from the Arab Revolt. The 1958 coup ended the monarchy, and the flag was replaced in 1959.",
  },
  {
    id: "hatay", name: "Hatay State", era: "1938–1939", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Hatay.svg"), relatedCode: "TR",
    note: "A short-lived republic around Alexandretta, carved from French-mandate Syria with a flag nearly identical to Turkey's, before it voted to join Turkey in 1939.",
  },
  {
    id: "kingdom-mysore", name: "Kingdom of Mysore", era: "1399–1950", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Mysore.svg"), relatedCode: "IN",
    note: "Ruled by the Wadiyar dynasty, the south Indian kingdom flew a red-over-brown flag with its arms, which bear the mythical two-headed Gandaberunda, still the state emblem of Karnataka. The image shown leaves out the arms.",
  },
  {
    id: "cochin", name: "Kingdom of Cochin", era: "1102–1949", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kingdom_of_Cochin.svg"), relatedCode: "IN",
    note: "An ancient kingdom on India's Malabar coast, an early ally of the Portuguese and Dutch, whose spice ports made it one of the wealthiest of the southern Indian states.",
  },
  {
    id: "sikkim", name: "Kingdom of Sikkim", era: "1642–1975", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Sikkim_(1967-1975).svg"), relatedCode: "IN",
    note: "The Himalayan kingdom of the Namgyal dynasty flew a flag bearing a Buddhist gankyil and prayer wheel, until a 1975 referendum made it India's 22nd state.",
  },
  {
    id: "kingdom-nepal", name: "Kingdom of Nepal", era: "1768–2008", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Nepal_(1743–1962).svg"), relatedCode: "NP",
    note: "This double pennon of two stacked triangles with a moon and sun was Nepal's flag until 1962, when it was redrawn to exact rules. The redrawn flag, still the world's only non-rectangular national flag, outlived the Shah monarchy, which ended in 2008.",
  },
  {
    id: "bahawalpur", name: "Princely State of Bahawalpur", era: "1802–1955", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Bahawalpur.svg"), relatedCode: "PK",
    note: "A wealthy princely state in the Punjab desert ruled by the Abbasi Nawabs, whose ruler was among the first to accede to the new nation of Pakistan in 1947.",
  },
  {
    id: "khiva", name: "Khanate of Khiva", era: "1511–1920", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Khanate_of_Khiva.svg"), relatedCode: "UZ",
    note: "A Central Asian khanate on the oasis of Khwarezm, a major Silk Road and slave-trade center, which became a Russian protectorate before the Bolsheviks toppled its khan in 1920.",
  },
  {
    id: "kokand", name: "Khanate of Kokand", era: "1709–1876", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Khanate_of_Kokand.svg"), relatedCode: "UZ",
    note: "A khanate in the fertile Fergana Valley, one of the three great Uzbek states, conquered and annexed by the Russian Empire in 1876. The flag shown is a modern reconstruction.",
  },
  {
    id: "bukhara-emirate", name: "Emirate of Bukhara", era: "1785–1920", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Emirate_of_Bukhara.svg"), relatedCode: "UZ",
    note: "The last emir of this ancient Central Asian state, a Russian protectorate, fled when the Red Army stormed Bukhara in 1920, ending centuries of Uzbek dynastic rule.",
  },
  {
    id: "bukharan-psr", name: "Bukharan People's Soviet Republic", era: "1920–1925", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Bukharan_People's_Soviet_Republic.svg"), relatedCode: "UZ",
    note: "The Soviet-aligned republic that replaced the Emirate of Bukhara, flying a red flag with Arabic-script and a crescent, before being partitioned into the Uzbek and Turkmen SSRs.",
  },
  {
    id: "alash-autonomy", name: "Alash Autonomy", era: "1917–1920", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Alash_Autonomy.svg"), relatedCode: "KZ",
    note: "A short-lived Kazakh national government formed amid the Russian Civil War by the Alash Orda intelligentsia, suppressed by the Bolsheviks who then built the Kazakh SSR.",
  },
  {
    id: "deli", name: "Sultanate of Deli", era: "1632–1946", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Sultanate_of_Deli.svg"), relatedCode: "ID",
    note: "A Malay sultanate on Sumatra's east coast that grew immensely rich from Dutch tobacco plantations around Medan, before the 1946 social revolution swept away the Sumatran sultanates.",
  },
  {
    id: "johor", name: "Sultanate of Johor", era: "1855–1865", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Johor_(1855–1865).svg"), relatedCode: "MY",
    note: "Successor to the Malacca sultanate, Johor was a major Malay power on the peninsula's tip. This black-and-white flag was used from 1855 to 1865; the sultanate itself continues as a state of Malaysia under a later flag.",
  },
  {
    id: "riau-lingga", name: "Sultanate of Riau-Lingga", era: "1824–1911", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Riau-Lingga_Sultanate.svg"), relatedCode: "ID",
    note: "A Malay maritime sultanate of the islands between Sumatra and Borneo, formed when the British and Dutch split the old Johor realm, dissolved by the Dutch in 1911. The flag shown is a modern reconstruction.",
  },
  {
    id: "north-borneo", name: "North Borneo (Chartered Company)", era: "1882–1946", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_North_Borneo_(1882–1902).svg"), relatedCode: "MY",
    note: "Modern Sabah was ruled for over sixty years by the British North Borneo Chartered Company, one of the last territories administered by a private trading company.",
  },
  {
    id: "first-philippine-republic", name: "First Philippine Republic", era: "1899–1901", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Philippines_(1898–1901).svg"), relatedCode: "PH",
    note: "Often called Asia's first constitutional republic, declared under Emilio Aguinaldo; its sun-and-stars flag, still the basis of the Philippine flag, flew in war against Spain and then the United States.",
  },
  {
    id: "republic-zamboanga", name: "Republic of Zamboanga", era: "1899–1903", region: "Asia & Oceania",
    flagUrl: fp("Purported_flag_of_the_Republic_of_Zamboanga.svg"), relatedCode: "PH",
    note: "A short-lived republic on the Zamboanga Peninsula of Mindanao that declared independence amid the collapse of Spanish rule, before American forces incorporated it into the Philippines.",
  },
  {
    id: "democratic-kampuchea", name: "Democratic Kampuchea", era: "1975–1979", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Democratic_Kampuchea.svg"), relatedCode: "KH",
    note: "The Khmer Rouge state flew a red flag with a yellow three-towered Angkor Wat; its brutal four-year rule under Pol Pot killed an estimated quarter of Cambodia's population.",
  },
  {
    id: "kingdom-laos", name: "Kingdom of Laos", era: "1947–1975", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Laos_(1952–1975).svg"), relatedCode: "LA",
    note: "The royal kingdom flew a red flag with a white three-headed elephant beneath a parasol, the sacred Erawan, until the communist Pathet Lao abolished the monarchy in 1975.",
  },
  {
    id: "state-east-indonesia", name: "State of East Indonesia", era: "1946–1950", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_State_of_East_Indonesia.svg"), relatedCode: "ID",
    note: "A Dutch-sponsored federal state covering Sulawesi and the eastern islands during the Indonesian National Revolution, dissolved into the unitary Republic of Indonesia in 1950.",
  },
  {
    id: "pasundan", name: "State of Pasundan", era: "1948–1950", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Pasundan.svg"), relatedCode: "ID",
    note: "A Dutch-backed Sundanese federal state in West Java set up during the revolution, one of several puppet states that were quickly absorbed into the unitary Indonesian republic.",
  },
  {
    id: "south-maluku", name: "Republic of South Maluku", era: "1950", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_South_Moluccas.svg"), relatedCode: "ID",
    note: "Largely Christian Ambonese proclaimed an independent republic in the Moluccas in 1950; its blue-white-green-red flag is still flown by its government-in-exile in the Netherlands.",
  },
  // ── Africa & Middle East: former states (List of former sovereign states) ──
  {
    id: "union-south-africa", name: "Union of South Africa (1910–1912 ensign)", era: "1910–1928", region: "Africa & Middle East",
    flagUrl: fp("Red_Ensign_of_South_Africa_(1910–1912).svg"), relatedCode: "ZA",
    note: "Before the 1928 'oranje-blanje-blou' was designed, the new Union flew the British Red Ensign defaced with a South African shield — a stopgap that lingered as a de facto national flag for years.",
  },
  {
    id: "transkei", name: "Transkei", era: "1976–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Transkei.svg"), relatedCode: "ZA",
    note: "The first of the nominally independent apartheid 'homelands', its ocher-white-green flag was recognized by no country but South Africa. Its Xhosa-majority population were stripped of South African citizenship.",
  },
  {
    id: "bophuthatswana", name: "Bophuthatswana", era: "1977–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Bophuthatswana_(1972–1994).svg"), relatedCode: "ZA",
    note: "A Tswana bantustan scattered across seven non-contiguous enclaves; its blue flag with an orange stripe bore a leopard's head in a white disc. Its casino resort of Sun City became a way for foreigners to sidestep the cultural boycott of South Africa.",
  },
  {
    id: "venda", name: "Venda", era: "1979–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Venda_(1973–1994).svg"), relatedCode: "ZA",
    note: "A small Venda-speaking homeland in the far north, one of the four bantustans that accepted nominal 'independence' from apartheid South Africa before all were reabsorbed in 1994.",
  },
  {
    id: "ciskei", name: "Ciskei", era: "1981–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Ciskei.svg"), relatedCode: "ZA",
    note: "A Xhosa homeland on the west bank of the Great Kei River; its light-blue flag with a white diagonal stripe and a crane did little to disguise a state propped up entirely by Pretoria, the scene of the 1992 Bisho massacre.",
  },
  {
    id: "kwazulu", name: "KwaZulu", era: "1977–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_KwaZulu_(1985–1994).svg"), relatedCode: "ZA",
    note: "The Zulu homeland under Chief Mangosuthu Buthelezi never took the 'independence' offered by apartheid, but flew its own lion-and-shield flag as a self-governing territory until 1994.",
  },
  {
    id: "gazankulu", name: "Gazankulu", era: "1973–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Gazankulu.svg"), relatedCode: "ZA",
    note: "A Tsonga-Shangaan self-governing homeland in the northeast Transvaal; unlike the TBVC states it declined nominal independence.",
  },
  {
    id: "lebowa", name: "Lebowa", era: "1972–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Lebowa.svg"), relatedCode: "ZA",
    note: "A self-governing homeland for the Northern Sotho (Pedi) people, before South Africa's homelands were dissolved in 1994.",
  },
  {
    id: "qwaqwa", name: "QwaQwa", era: "1974–1994", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_QwaQwa_(1975–1994).svg"), relatedCode: "ZA",
    note: "The smallest of the homelands, a tiny mountainous enclave for Southern Sotho speakers wedged against Lesotho; its name means 'whiter than white' for the sandstone cliffs above it.",
  },
  {
    id: "libyan-arab-republic", name: "Libyan Arab Republic", era: "1969–1972", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Libya_(1969–1972).svg"), relatedCode: "LY",
    note: "After Gaddafi's 1969 coup toppled the monarchy, Libya flew the plain red-white-black Arab Liberation tricolor, before joining Egypt and Syria's Federation of Arab Republics flag in 1972.",
  },
  {
    id: "cabinda", name: "Republic of Cabinda", era: "1975–present", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Cabinda_(FLEC_propose).svg"), relatedCode: "AO",
    note: "An oil-rich exclave separated from the rest of Angola by a strip of DR Congo; its separatist movement FLEC has flown this blue-yellow-red flag with a star in a long, low-level independence struggle.",
  },
  {
    id: "jubaland", name: "Jubaland", era: "1998–present", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Jubaland_(Somalia).svg"), relatedCode: "SO",
    note: "A self-declared then federal region of southern Somalia around the Jubba River, whose blue, green and white flag with a white star has flown amid years of conflict over the port of Kismayo.",
  },
  {
    id: "puntland", name: "Puntland", era: "1998–present", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Puntland.svg"), relatedCode: "SO",
    note: "Named for the ancient 'Land of Punt', this northeastern Somali state declared autonomy in 1998 — seeking a federal Somalia rather than full independence like neighboring Somaliland.",
  },
  {
    id: "galmudug", name: "Galmudug", era: "2006–present", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Galmudug.svg"), relatedCode: "SO",
    note: "A central Somali state whose name blends the Galguduud and Mudug regions it straddles, formed during the fragmentation of Somalia's central government in the mid-2000s.",
  },
  {
    id: "somaliland", name: "Somaliland", era: "1991–present", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Somaliland.svg"), relatedCode: "SO",
    note: "The former British Somaliland reasserted independence in 1991 with a green-white-red flag bearing the Islamic shahada. In December 2025 Israel became the first UN member state to recognize it.",
  },
  {
    id: "british-somaliland", name: "British Somaliland", era: "1903–1950", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_British_Somaliland_(1903–1950).svg"), relatedCode: "SO",
    note: "The British protectorate on the Gulf of Aden flew a blue ensign with a kudu antelope badge. It briefly became independent in 1960 before uniting with Italian Somalia to form Somalia.",
  },
  {
    id: "witu", name: "Sultanate of Witu", era: "1858–1923", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Witu_Protectorate_(1893-1920).svg"), relatedCode: "KE",
    note: "A small Swahili sultanate on the Kenyan coast that played Germany against Britain; a German protectorate in the 1880s, it passed to Britain, and this protectorate flag puts the Union Jack on a red field.",
  },
  {
    id: "maryland-liberia", name: "Republic of Maryland", era: "1854–1857", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Republic_of_Maryland.svg"), relatedCode: "LR",
    note: "An independent state of freed American slaves founded by the Maryland State Colonization Society at Cape Palmas, with a US-style flag, before it merged into neighboring Liberia.",
  },
  {
    id: "wassoulou", name: "Wassoulou Empire", era: "1878–1898", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Wassoulou_Empire_(Improved).svg"), relatedCode: "ML", relatedCodes: ["GN", "CI"],
    note: "The West African empire built by Samori Ture, a brilliant military strategist who resisted French conquest for nearly two decades before his capture in 1898. Its flag, captured by the French, has dark blue, light blue and white bands with a red triangle at the hoist.",
  },
  {
    id: "mali-federation", name: "Mali Federation", era: "1959–1960", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Mali_(1959–1961).svg"), relatedCode: "ML", relatedCodes: ["SN"],
    note: "A brief union of Senegal and French Sudan, its green-yellow-red flag bore a black 'kanaga' human figure. After Senegal withdrew in months, French Sudan kept the name Mali and dropped the figure.",
  },
  {
    id: "bornu-empire", name: "Bornu Empire", era: "1380s–1893", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Bornu_Empire.svg"), relatedCode: "NG",
    note: "The long-lived successor to the Kanem Empire around Lake Chad, a center of Islamic scholarship and trans-Saharan trade for centuries, until the warlord Rabih az-Zubayr overran it in the 1890s.",
  },
  {
    id: "morocco-alaouite", name: "Morocco (Alaouite Sultanate)", era: "1666–1915", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Morocco_(1666–1915).svg"), relatedCode: "MA",
    note: "For two and a half centuries the Sharifian sultanate flew a plain red banner; the green Seal of Solomon was added in 1915 under the French protectorate, producing the modern Moroccan flag.",
  },
  {
    id: "kingdom-burundi", name: "Kingdom of Burundi", era: "1962–1966", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Burundi_(1962–1966).svg"), relatedCode: "BI",
    note: "At independence Burundi was a kingdom under the mwami (king); its flag added a royal drum and a sorghum plant to the saltire design, until a 1966 coup abolished the monarchy.",
  },
  {
    id: "comoros-1963", name: "Comoros (autonomous)", era: "1963–1975", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Comoros_(1963–1975).svg"), relatedCode: "KM",
    note: "The green flag with a white crescent and four stars for the four islands was flown while the Comoros was an autonomous French territory, before its unilateral declaration of independence in 1975.",
  },
  {
    id: "pr-congo", name: "People's Republic of the Congo", era: "1970–1991", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_People's_Republic_of_the_Congo.svg"), relatedCode: "CG",
    note: "Congo-Brazzaville's Marxist–Leninist state flew a red flag with a crossed hoe and hammer beneath a star; founded in 1969, it was Africa's first declared Marxist–Leninist state.",
  },
  {
    id: "congo-leopoldville", name: "Republic of the Congo (Léopoldville)", era: "1960–1963", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Republic_of_the_Congo_(Léopoldville)_(1960–1963).svg"), relatedCode: "CD",
    note: "The newly independent Congo flew a blue flag with a large yellow star and six small stars for its provinces, through the chaotic Congo Crisis that followed Belgian withdrawal in 1960.",
  },
  {
    id: "zaire", name: "Zaire", era: "1971–1997", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Zaire_(1971–1997).svg"), relatedCode: "CD",
    note: "Under Mobutu Sese Seko's 'authenticity' campaign, the country was renamed Zaire and flew a green flag with a hand bearing a flaming torch, until his overthrow restored the name Congo.",
  },
  {
    id: "pr-benin", name: "People's Republic of Benin", era: "1975–1990", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Benin_(1975–1990).svg"), relatedCode: "BJ",
    note: "After Mathieu Kérékou's Marxist coup, Dahomey was renamed Benin and flew a plain green flag with a red star, until multi-party reform in 1990 restored the older yellow-green-red colors.",
  },
  {
    id: "ghana-1964", name: "Ghana (1964–1966)", era: "1964–1966", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Ghana_(1964–1966).svg"), relatedCode: "GH",
    note: "Under Kwame Nkrumah's one-party state the gold stripe of the national flag was changed to white, before the 1966 coup that ousted him restored the original red-gold-green with the black star.",
  },
  {
    id: "tanganyika", name: "Tanganyika", era: "1961–1964", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Tanganyika_(1961–1964).svg"), relatedCode: "TZ",
    note: "Newly independent Tanganyika flew a green-black-green flag before merging with Zanzibar in 1964; the union's name, Tanzania, fused 'Tan-' from Tanganyika with 'Zan-' from Zanzibar.",
  },
  {
    id: "egypt-republic-1953", name: "Republic of Egypt (1953–1958)", era: "1953–1958", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Egypt_(1953-1958).svg"), relatedCode: "EG",
    note: "After the Free Officers abolished the monarchy, Egypt flew a red-white-black 'Liberation' flag with a golden Eagle of Saladin, until the 1958 union with Syria as the United Arab Republic.",
  },
  {
    id: "khedivate-egypt", name: "Khedivate of Egypt", era: "1882–1922", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Egypt_(1882–1922).svg"), relatedCode: "EG",
    note: "A red field with three white crescents, each with a white star, flown from 1882, under British occupation, through the khedivate and the British-protected Sultanate of Egypt (1914–1922), until the Kingdom of Egypt adopted a new flag.",
  },
  {
    id: "anglo-egyptian-sudan", name: "Anglo-Egyptian Sudan", era: "1899–1956", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Anglo-Egyptian_Sudan.svg"), relatedCode: "SD",
    note: "Sudan was jointly ruled as a condominium of Britain and Egypt, flying the British and Egyptian flags together, until full independence in 1956.",
  },
  {
    id: "azawad", name: "Azawad", era: "2012", region: "Africa & Middle East",
    flagUrl: fp("MNLA_flag.svg"), relatedCode: "ML",
    note: "Tuareg rebels of the MNLA declared an independent state of Azawad across northern Mali in 2012, flying this green-red-black flag with a yellow triangle, before Islamist allies pushed them aside.",
  },
  {
    id: "kingdom-rwanda", name: "Kingdom of Rwanda", era: "1961", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Rwanda_(January_–_September_1961).svg"), relatedCode: "RW",
    note: "On the eve of independence Rwanda was briefly a monarchy under the mwami; this red-yellow-green tricolor, identical to Guinea's flag, flew for months in 1961 before a referendum abolished the monarchy.",
  },
  {
    id: "beylik-tunis", name: "Beylik of Tunis", era: "1705–1881", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Bey_of_Tunis.svg"), relatedCode: "TN",
    note: "The Husainid beys ruled Tunis as an autonomous Ottoman province, flying an early ensign with horizontal bands and a crescent, before the French protectorate of 1881.",
  },
  {
    id: "hafsid", name: "Hafsid Dynasty", era: "1229–1574", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Hafsid_Dynasty_(1229_-_1574).svg"), relatedCode: "TN",
    note: "The Berber dynasty that ruled Ifriqiya (modern Tunisia) from Tunis for over three centuries, a major Mediterranean trading power, until it fell to the Ottomans.",
  },
  {
    id: "ayyubid", name: "Ayyubid Dynasty", era: "1171–1260", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_Ayyubid_Dynasty.svg"), relatedCode: "EG",
    note: "Founded by Saladin, the Kurdish-origin dynasty ruled Egypt and Syria and recaptured Jerusalem from the Crusaders. Yellow is traditionally linked with the dynasty; this plain yellow banner is a modern illustration.",
  },
  {
    id: "mamluk", name: "Mamluk Sultanate", era: "1250–1517", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Mamluk_Sultanate_(Alexandria).svg"), relatedCode: "EG",
    note: "A state ruled by a self-perpetuating caste of slave-soldiers from Cairo, which halted the Mongols at Ain Jalut and dominated Egypt and the Levant until the Ottoman conquest.",
  },
  // ── Europe: former states (List of former sovereign states) ──
  {
    id: "kingdom-saxony", name: "Kingdom of Saxony", era: "1806–1918", region: "Europe",
    flagUrl: fp("Flag_of_Saxony.svg"), relatedCode: "DE",
    note: "The white-over-green bicolor of the Wettin kings, who ruled from Dresden and joined the German Empire in 1871 while keeping their own monarch until 1918.",
  },
  {
    id: "kingdom-wurttemberg", name: "Kingdom of Württemberg", era: "1806–1918", region: "Europe",
    flagUrl: fp("Flagge_Königreich_Württemberg.svg"), relatedCode: "DE",
    note: "Napoleon elevated the duchy of Württemberg to a kingdom in 1806; its black-over-red bicolor flew over Stuttgart until the monarchy fell at the end of World War I.",
  },
  {
    id: "grand-duchy-hesse", name: "Grand Duchy of Hesse", era: "1806–1918", region: "Europe",
    flagUrl: fp("Flagge_Großherzogtum_Hessen_ohne_Wappen.svg"), relatedCode: "DE",
    note: "A red-white-red flag, shown without its arms, for the Hesse-Darmstadt grand dukes, whose dynasty married into Europe's thrones: the last Tsarina of Russia was a Hessian princess.",
  },
  {
    id: "electorate-hesse", name: "Electorate of Hesse", era: "1803–1866", region: "Europe",
    flagUrl: fp("Flag_of_Hesse.svg"), relatedCode: "DE",
    note: "The Hesse-Kassel state, the only German principality to keep the title 'Elector' after the Holy Roman Empire dissolved, until Prussia annexed it in 1866. Its red-over-white flag is today the flag of the German state of Hesse.",
  },
  {
    id: "grand-duchy-mecklenburg", name: "Grand Duchies of Mecklenburg", era: "1815–1918", region: "Europe",
    flagUrl: fp("Flagge_Großherzogtümer_Mecklenburg.svg"), relatedCode: "DE",
    note: "The blue-yellow-red tricolor shared by the two Mecklenburg grand duchies (Schwerin and Strelitz) on the Baltic coast, ruled by branches of the same Obotrite dynasty.",
  },
  {
    id: "duchy-oldenburg", name: "Grand Duchy of Oldenburg", era: "1815–1918", region: "Europe",
    flagUrl: fp("Flagge_Herzogtum_Oldenburg.svg"), relatedCode: "DE",
    note: "A blue flag with a red Nordic cross for the northwest German grand duchy, whose ruling House of Oldenburg also gave kings to Denmark, Norway, Sweden and Greece and emperors to Russia.",
  },
  {
    id: "duchy-brunswick", name: "Duchy of Brunswick", era: "1815–1918", region: "Europe",
    flagUrl: fp("Flagge_Herzogtum_Braunschweig.svg"), relatedCode: "DE",
    note: "The blue-over-yellow bicolor of the Welf dukes; its 'Black Duke' Frederick William raised a famous corps of black-clad hussars to fight Napoleon and died at Quatre Bras.",
  },
  {
    id: "duchy-nassau", name: "Duchy of Nassau", era: "1806–1866", region: "Europe",
    flagUrl: fp("Flagge_Herzogtum_Nassau_(1806-1866).svg"), relatedCode: "DE",
    note: "An orange-blue-orange flag for the duchy on the Rhine and Lahn. Its rulers later became grand dukes of Luxembourg, and a cousin line, Orange-Nassau, gave the Netherlands its royal house.",
  },
  {
    id: "duchy-saxe-weimar-eisenach", name: "Grand Duchy of Saxe-Weimar-Eisenach", era: "1809–1918", region: "Europe",
    flagUrl: fp("Flagge_Großherzogtum_Sachsen-Weimar-Eisenach_(1813-1897).svg"), relatedCode: "DE",
    note: "The black-yellow-green flag of the Thuringian grand duchy whose Weimar court, under Goethe and Schiller, became the cultural heart of German classicism.",
  },
  {
    id: "duchy-saxe-coburg-gotha", name: "Duchy of Saxe-Coburg and Gotha", era: "1826–1918", region: "Europe",
    flagUrl: fp("Flagge_Herzogtum_Sachsen-Coburg-Gotha_(1826-1911).svg"), relatedCode: "DE",
    note: "A green-white bicolor for the small Thuringian duchy that became the 'stud farm of Europe' — its princes married into the British, Belgian, Portuguese, and Bulgarian thrones.",
  },
  {
    id: "principality-reuss", name: "Principalities of Reuss", era: "1778–1918", region: "Europe",
    flagUrl: fp("Flagge_Fürstentum_Reuß_ältere_Linie.svg"), relatedCode: "DE",
    note: "The tiny Thuringian principalities famous for naming every male ruler Heinrich and numbering them in sequence; the younger line's princes reached Heinrich LXVII.",
  },
  {
    id: "principality-schwarzburg", name: "Principalities of Schwarzburg", era: "1816–1918", region: "Europe",
    flagUrl: fp("Flagge_Fürstentümer_Schwarzburg.svg"), relatedCode: "DE",
    note: "A blue-white bicolor for the two small Thuringian principalities of Rudolstadt and Sondershausen, ruled by one of Germany's oldest comital dynasties.",
  },
  {
    id: "principality-lippe", name: "Principality of Lippe", era: "1789–1918", region: "Europe",
    flagUrl: fp("Flagge_Fürstentum_Lippe.svg"), relatedCode: "DE",
    note: "A yellow-red bicolor for the small principality around Detmold in the Teutoburg Forest, which gave its name to the AD 9 battle in which Germanic tribes destroyed three Roman legions.",
  },
  {
    id: "principality-schaumburg-lippe", name: "Principality of Schaumburg-Lippe", era: "1807–1918", region: "Europe",
    flagUrl: fp("Flagge_Fürstentum_Schaumburg-Lippe.svg"), relatedCode: "DE",
    note: "One of the smallest German states, a white-red-blue tricolor principality of barely 50,000 people that nonetheless survived as a sovereign state until 1918.",
  },
  {
    id: "duchy-anhalt", name: "Duchy of Anhalt", era: "1863–1918", region: "Europe",
    flagUrl: fp("Flagge_Herzogtum_Anhalt.svg"), relatedCode: "DE",
    note: "A red-green-white tricolor for the central German duchy, ancestral home of the Ascanian dynasty; Catherine the Great of Russia was born a princess of Anhalt-Zerbst.",
  },
  {
    id: "free-city-hamburg", name: "Free City of Hamburg", era: "1819–1919", region: "Europe",
    flagUrl: fp("Flag_of_Hamburg.svg"), relatedCode: "DE",
    note: "The white castle on red is the Hanseatic city-state's medieval emblem, and the flag is still Hamburg's today.",
  },
  {
    id: "free-city-bremen", name: "Free City of Bremen", era: "1813–1919", region: "Europe",
    flagUrl: fp("Flag_of_Bremen.svg"), relatedCode: "DE",
    note: "The red-and-white 'Speckflagge' (bacon flag) of checkered stripes flew over the Hanseatic port-republic, one of the founding member states of the German Empire.",
  },
  {
    id: "free-city-lubeck", name: "Free City of Lübeck", era: "1226–1937", region: "Europe",
    flagUrl: fp("Flagge_der_Hansestadt_Lübeck.svg"), relatedCode: "DE",
    note: "The white-over-red bicolor of the 'Queen of the Hanseatic League', the city that led the medieval Baltic trade network before the Nazis stripped its statehood in 1937.",
  },
  {
    id: "free-city-frankfurt", name: "Free City of Frankfurt", era: "1815–1866", region: "Europe",
    flagUrl: fp("Flag_of_Frankfurt_am_Main.svg"), relatedCode: "DE",
    note: "The white-over-red city republic that hosted the German Confederation's parliament, until Prussia annexed it for siding against it in the 1866 war.",
  },
  {
    id: "german-confederation", name: "German Confederation", era: "1815–1866", region: "Europe",
    flagUrl: fp("Flag_of_the_German_Confederation_(war).svg"), relatedCode: "DE",
    note: "The loose league of German states formed after Napoleon's defeat took black-red-gold as its colors in 1848; this war ensign with the double-headed eagle flew over the short-lived German fleet of 1848–52. The same colors were later adopted by the Weimar Republic and today's Germany.",
  },
  {
    id: "saar-protectorate", name: "Saar Protectorate", era: "1947–1956", region: "Europe",
    flagUrl: fp("Flag_of_Saar_(1947–1956).svg"), relatedCode: "DE",
    note: "A French-administered, semi-autonomous state after WWII, its flag a Nordic cross in French blue and red. A 1955 referendum returned the coal-rich Saar to West Germany.",
  },
  {
    id: "grand-duchy-berg", name: "Grand Duchy of Berg", era: "1806–1813", region: "Europe",
    flagUrl: fp("Flag_of_the_Grand_Duchy_of_Berg_(1806-1808).svg"), relatedCode: "DE",
    note: "A Napoleonic client state on the Rhine, first ruled by Marshal Murat, which flew a white-over-red bicolor before it was dissolved after Napoleon's defeat.",
  },
  {
    id: "duchy-burgundy", name: "Duchy of Burgundy", era: "1032–1477", region: "Europe",
    flagUrl: fp("Ancient_Flag_of_Burgundy.svg"), relatedCode: "FR",
    note: "The Valois dukes of Burgundy built one of the richest states in late-medieval Europe, rivaling the French crown, until Duke Charles the Bold fell at the Battle of Nancy in 1477.",
  },
  {
    id: "duchy-brittany", name: "Duchy of Brittany", era: "939–1547", region: "Europe",
    flagUrl: fp("Flag_of_Brittany.svg"), relatedCode: "FR",
    note: "The independent Breton duchy on France's Atlantic peninsula; its modern black-and-white 'Gwenn ha du' flag recalls the duchy, which passed to France through royal marriages and was formally united with it in 1532.",
  },
  {
    id: "duchy-lorraine", name: "Duchy of Lorraine", era: "959–1766", region: "Europe",
    flagUrl: fp("Flag_of_Lorraine.svg"), relatedCode: "FR",
    note: "A gold flag with a red diagonal band and three white eaglets, still the flag of Lorraine. Its duke Francis Stephen gave the duchy up in 1737 and later became Holy Roman Emperor; it passed to France in 1766.",
  },
  {
    id: "comtat-venaissin", name: "Comtat Venaissin", era: "1274–1791", region: "Europe",
    flagUrl: fp("Flag_of_Comtat_Venaissin.svg"), relatedCode: "FR",
    note: "A papal enclave around Avignon ruled directly by the Popes for over five centuries — even surrounding the Avignon papacy — until France annexed it during the Revolution.",
  },
  {
    id: "county-provence", name: "County of Provence", era: "972–1481", region: "Europe",
    flagUrl: fp("Flag_of_Provence.svg"), relatedCode: "FR",
    note: "The gold-and-red striped banner of the medieval county, ruled by the House of Barcelona and then Anjou, before it was bequeathed to the French crown in 1481.",
  },
  {
    id: "county-foix", name: "County of Foix", era: "1011–1607", region: "Europe",
    flagUrl: fp("Arms_of_Foix-Béarn.svg"), relatedCode: "FR",
    note: "A Pyrenean county whose arms joined the gold-and-red pales of Foix with the cows of Béarn; its counts became kings of Navarre, and one, Henry, became King of France.",
  },
  {
    id: "kingdom-galicia", name: "Kingdom of Galicia", era: "910–1833", region: "Europe",
    flagUrl: fp("Flag_of_Galicia.svg"), relatedCode: "ES",
    note: "One of medieval Europe's oldest kingdoms, in Spain's far northwest; its modern white flag with a blue diagonal recalls the realm home to the pilgrim shrine of Santiago de Compostela.",
  },
  {
    id: "kingdom-navarre", name: "Kingdom of Navarre", era: "824–1620", region: "Europe",
    flagUrl: fp("Flag_of_Navarre.svg"), relatedCode: "ES",
    note: "The Basque Pyrenean kingdom whose red flag bears golden chains, said to commemorate Navarrese knights breaking the chains around the Almohad caliph's tent in 1212.",
  },
  {
    id: "crown-aragon", name: "Crown of Aragon", era: "1162–1716", region: "Europe",
    flagUrl: fp("Flag_of_Aragon.svg"), relatedCode: "ES",
    note: "The four red bars on gold, the Senyera, flew over a Mediterranean empire that ruled Catalonia, Valencia, the Balearics, Sardinia, Sicily, and at times Naples and Athens. The flag shown is today's flag of Aragon, which adds its arms.",
  },
  {
    id: "principality-catalonia", name: "Principality of Catalonia", era: "1162–1714", region: "Europe",
    flagUrl: fp("Flag_of_Catalonia.svg"), relatedCode: "ES",
    note: "The Senyera of four red bars on gold flew over the Catalan lands within the Crown of Aragon; Barcelona's fall in 1714 ended its self-government, an event still marked each September 11.",
  },
  {
    id: "kingdom-leon", name: "Kingdom of León", era: "910–1230", region: "Europe",
    flagUrl: fp("Bandera_de_León.svg"), relatedCode: "ES",
    note: "The purple lion on white of the early medieval Christian kingdom that drove the Reconquista; its parliament of 1188 is often called the oldest in Europe.",
  },
  {
    id: "kingdom-asturias", name: "Kingdom of Asturias", era: "718–924", region: "Europe",
    flagUrl: fp("Flag_of_Asturias.svg"), relatedCode: "ES",
    note: "The blue flag with the gold Victory Cross marks the first Christian kingdom of the Reconquista, founded by Pelagius after his victory at Covadonga against the Moors.",
  },
  {
    id: "kingdom-majorca", name: "Kingdom of Majorca", era: "1231–1715", region: "Europe",
    flagUrl: fp("Flag_of_Mallorca.svg"), relatedCode: "ES",
    note: "A Balearic kingdom carved out by James I of Aragon for a younger son, independent from 1276 to 1344 and ruling the islands plus Roussillon and Montpellier on the mainland; it then stayed a realm of the Crown of Aragon. The flag shown is Mallorca's today.",
  },
  {
    id: "kingdom-valencia", name: "Kingdom of Valencia", era: "1238–1707", region: "Europe",
    flagUrl: fp("Senyera_valenciana.svg"), relatedCode: "ES",
    note: "A realm of the Crown of Aragon whose Senyera added a crowned blue stripe at the hoist; it was abolished by the Bourbons after backing the losing side in the War of Spanish Succession.",
  },
  {
    id: "kingdom-portugal", name: "Kingdom of Portugal", era: "1139–1910", region: "Europe",
    flagUrl: fp("Flag_of_Portugal_(1750).svg"), relatedCode: "PT",
    note: "The white royal flag with the crowned shield of five 'quinas' flew over the seafaring kingdom that launched the Age of Discovery; the kingdom later used a blue-and-white flag until the 1910 republican revolution.",
  },
  {
    id: "iberian-union", name: "Iberian Union", era: "1580–1640", region: "Europe",
    flagUrl: fp("Cross_of_Burgundy.svg"), relatedCodes: ["ES", "PT"],
    note: "For sixty years the Spanish and Portuguese crowns were joined under one Habsburg king, briefly creating a single empire spanning the globe, until Portugal revolted in 1640.",
  },
  {
    id: "duchy-warsaw", name: "Duchy of Warsaw", era: "1807–1815", region: "Europe",
    flagUrl: fp("Flag_of_the_Duchy_of_Warsaw.svg"), relatedCode: "PL",
    note: "Napoleon's Polish client state, a brief restoration of statehood after the Partitions; its white-and-crimson flag preceded the modern Polish flag by a century.",
  },
  {
    id: "polish-lithuanian-commonwealth", name: "Polish–Lithuanian Commonwealth", era: "1569–1795", region: "Europe",
    flagUrl: fp("Chorągiew_królewska_króla_Zygmunta_III_Wazy.svg"), relatedCodes: ["PL", "LT", "UA", "BY", "LV"],
    note: "One of the largest states in Europe, an elective monarchy with an early constitution and a 'noble democracy', partitioned out of existence by Russia, Prussia, and Austria. Shown is the royal banner of its Vasa kings.",
  },
  {
    id: "free-city-krakow", name: "Free City of Kraków", era: "1815–1846", region: "Europe",
    flagUrl: fp("Flag_of_Kraków.svg"), relatedCode: "PL",
    note: "A tiny independent city-republic created at the Congress of Vienna, the last fragment of sovereign Poland, until Austria annexed it after a failed 1846 uprising.",
  },
  {
    id: "polish-peoples-republic", name: "Polish People's Republic", era: "1947–1989", region: "Europe",
    flagUrl: fp("Flag_of_Poland_(1928–1980).svg"), relatedCode: "PL",
    note: "The Soviet-aligned communist state flew the same white-and-red bicolor as the republic before and after it; the eagle on its arms lost its royal crown, which returned in 1990.",
  },
  {
    id: "ukrainian-ssr", name: "Ukrainian SSR", era: "1949–1991", region: "Europe",
    flagUrl: fp("Flag_of_the_Ukrainian_Soviet_Socialist_Republic_(1949–1991).svg"), relatedCode: "UA",
    note: "A red flag with a lower azure band and a gold hammer, sickle and star, flown by Soviet Ukraine — which, unusually, held its own seat at the United Nations.",
  },
  {
    id: "byelorussian-ssr", name: "Byelorussian SSR", era: "1951–1991", region: "Europe",
    flagUrl: fp("Flag_of_the_Byelorussian_Soviet_Socialist_Republic_(1951–1991).svg"), relatedCode: "BY",
    note: "Red over a green band with a white folk-ornament stripe at the hoist; modern Belarus readopted a near-identical design in 1995, dropping the hammer, sickle and star.",
  },
  {
    id: "lithuanian-ssr", name: "Lithuanian SSR", era: "1953–1990", region: "Europe",
    flagUrl: fp("Flag_of_the_Lithuanian_Soviet_Socialist_Republic_(1953–1988).svg"), relatedCode: "LT",
    note: "A red flag with white and green lower bands, flown over Soviet Lithuania until the republic became the first to declare independence from the USSR in 1990.",
  },
  {
    id: "latvian-ssr", name: "Latvian SSR", era: "1953–1990", region: "Europe",
    flagUrl: fp("Flag_of_the_Latvian_Soviet_Socialist_Republic_(1953–1990).svg"), relatedCode: "LV",
    note: "A red flag whose lower edge bore stylized white waves of the Baltic Sea beneath the hammer, sickle and star, used until Latvia restored its independence.",
  },
  {
    id: "estonian-ssr", name: "Estonian SSR", era: "1953–1990", region: "Europe",
    flagUrl: fp("Flag_of_the_Estonian_Soviet_Socialist_Republic_(1953–1990).svg"), relatedCode: "EE",
    note: "A red flag with a wavy blue-and-white Baltic band at the base, the Soviet flag of Estonia, replaced when the blue-black-white national tricolor was restored in 1990.",
  },
  {
    id: "moldavian-ssr", name: "Moldavian SSR", era: "1952–1990", region: "Europe",
    flagUrl: fp("Flag_of_the_Moldavian_Soviet_Socialist_Republic_(1952–1990).svg"), relatedCode: "MD",
    note: "A red flag with a central green stripe and the hammer, sickle and star, flown by Soviet Moldova before the country adopted a Romanian-style tricolor in 1990.",
  },
  {
    id: "russian-sfsr", name: "Russian SFSR", era: "1954–1991", region: "Europe",
    flagUrl: fp("Flag_of_the_Russian_Soviet_Federative_Socialist_Republic.svg"), relatedCode: "RU",
    note: "The largest Soviet republic flew a red flag with a thin blue stripe down the hoist; the RSFSR was the core of the USSR and became the Russian Federation in 1991.",
  },
  {
    id: "kazakh-ssr", name: "Kazakh SSR", era: "1936–1991", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kazakh_Soviet_Socialist_Republic.svg"), relatedCode: "KZ",
    note: "A red Soviet flag with a turquoise lower band and the hammer, sickle and star, flown over Soviet Kazakhstan until its independence in 1991.",
  },
  {
    id: "kirghiz-ssr", name: "Kirghiz SSR", era: "1936–1991", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Kirghiz_Soviet_Socialist_Republic.svg"), relatedCode: "KG",
    note: "The red flag of Soviet Kyrgyzstan, crossed at its center by blue-and-white stripes, used until the republic became independent Kyrgyzstan.",
  },
  {
    id: "tajik-ssr", name: "Tajik SSR", era: "1929–1991", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Tajik_Soviet_Socialist_Republic.svg"), relatedCode: "TJ",
    note: "A red flag with white and green horizontal bands beneath the hammer, sickle and star — the Soviet flag of Tajikistan, carved out of the Uzbek SSR in 1929.",
  },
  {
    id: "turkmen-ssr", name: "Turkmen SSR", era: "1925–1991", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Turkmen_Soviet_Socialist_Republic.svg"), relatedCode: "TM",
    note: "A red Soviet flag crossed by two blue stripes, flown over Soviet Turkmenistan; the modern country adopted its green national flag in 1992.",
  },
  {
    id: "uzbek-ssr", name: "Uzbek SSR", era: "1925–1991", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Uzbek_Soviet_Socialist_Republic.svg"), relatedCode: "UZ",
    note: "A red flag with a central blue band edged in white above and below the hammer, sickle and star — the Soviet flag of Uzbekistan until independence.",
  },
  {
    id: "azerbaijan-ssr", name: "Azerbaijan SSR", era: "1920–1991", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Azerbaijan_Soviet_Socialist_Republic.svg"), relatedCode: "AZ",
    note: "The red Soviet flag of Azerbaijan with a blue lower band and the hammer, sickle and star, used until the republic restored its independence in 1991.",
  },
  {
    id: "kazan-khanate", name: "Kazan Khanate", era: "1438–1552", region: "Europe",
    flagUrl: fp("Banner_of_Kazan.svg"), relatedCode: "RU",
    note: "A Tatar successor state of the Golden Horde on the Volga, conquered by Ivan the Terrible in 1552 — a turning point in Russia's eastward expansion.",
  },
  {
    id: "sultanate-of-rum", name: "Sultanate of Rum", era: "1077–1308", region: "Africa & Middle East",
    flagUrl: fp("Double-headed_eagle_of_the_Sultanate_of_Rum.svg"), relatedCode: "TR",
    note: "The Seljuk Turkish sultanate that ruled much of Anatolia after the Battle of Manzikert, flying a double-headed eagle; its collapse opened the way for the rise of the Ottomans.",
  },
  {
    id: "jabal-shammar", name: "Emirate of Jabal Shammar", era: "1836–1921", region: "Africa & Middle East",
    flagUrl: fp("Flag_of_the_Emirate_of_Ha'il.svg"), relatedCode: "SA",
    note: "The Rashidi emirate centered on Ha'il in northern Arabia, the great rival of the House of Saud until Ibn Saud conquered it in 1921 and folded it into what became Saudi Arabia.",
  },
  {
    id: "us-ionian-islands", name: "United States of the Ionian Islands", era: "1815–1864", region: "Europe",
    flagUrl: fp("Flag_of_the_United_States_of_the_Ionian_Islands.svg"), relatedCode: "GR",
    note: "A British protectorate over the Ionian Islands, flying the Lion of St Mark on a Union-Jack-cantoned flag, until the islands were ceded to Greece in 1864.",
  },
  {
    id: "new-hebrides", name: "New Hebrides Condominium", era: "1906–1980", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_New_Hebrides.svg"), relatedCode: "VU",
    note: "The Anglo-French condominium that jointly governed the islands of modern Vanuatu from 1906 until independence in 1980 — famously run by two parallel colonial administrations at once.",
  },
  {
    id: "ttpi", name: "Trust Territory of the Pacific Islands", era: "1947–1994", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Trust_Territory_of_the_Pacific_Islands.svg"), relatedCodes: ["FM", "MH", "PW"],
    note: "A US-administered UN trust territory across Micronesia after the Second World War, which split into the modern Federated States of Micronesia, Marshall Islands, Palau and the Northern Marianas.",
  },
  {
    id: "mughal-empire", name: "Mughal Empire", era: "1526–1857", region: "Asia & Oceania",
    flagUrl: fp("Alam_of_the_Mughal_Empire.svg"), relatedCodes: ["IN", "PK", "BD"],
    note: "One of history's great empires, ruling most of the Indian subcontinent at its height; its green 'Alam' banner bore a lion and rising sun. Builders of the Taj Mahal, the Mughals were finally deposed by the British after the 1857 rebellion.",
  },
  {
    id: "konbaung", name: "Konbaung Dynasty", era: "1752–1885", region: "Asia & Oceania",
    flagUrl: fp("National_flag_of_Third_Burmese_Empire_(Konbaung_Dynasty).svg"), relatedCode: "MM",
    note: "The last dynasty of Burmese kings — the 'Third Burmese Empire' — whose peacock banner flew until the British annexed Burma after three Anglo-Burmese Wars.",
  },
  {
    id: "belarusian-pr", name: "Belarusian People's Republic", era: "1918–1919", region: "Europe",
    flagUrl: fp("Flag_of_Belarus_(1918,_1991–1995).svg"), relatedCode: "BY",
    note: "The white-red-white flag of the short-lived republic declared during WWI; suppressed by the Bolsheviks, it returned as independent Belarus's flag from 1991 to 1995.",
  },
  {
    id: "grand-duchy-lithuania", name: "Grand Duchy of Lithuania", era: "1236–1795", region: "Europe",
    flagUrl: fp("Flag_of_Lithuania_(state).svg"), relatedCode: "LT",
    note: "The red banner with the white Vytis — an armored knight on a charging horse — flew over a realm that at its height stretched from the Baltic to the Black Sea.",
  },
  {
    id: "crimean-khanate", name: "Crimean Khanate", era: "1441–1783", region: "Europe",
    flagUrl: fp("Flag_of_the_Crimean_Khanate_(15th_century).svg"), relatedCode: "UA",
    note: "A blue flag bearing the tamga of the Giray dynasty, as reconstructed for the 15th century. The longest-lived successor of the Golden Horde, the khanate dominated the northern Black Sea steppe until Catherine the Great annexed it.",
  },
  {
    id: "khanate-sibir", name: "Khanate of Sibir", era: "1490–1598", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Khanate_of_Sibir.svg"), relatedCode: "RU",
    note: "The Turco-Mongol khanate beyond the Urals that gave Siberia its name; its conquest by the Cossack Yermak opened Russia's vast eastward expansion across Asia. The flag shown is a modern design.",
  },
  {
    id: "golden-horde", name: "Golden Horde", era: "1242–1502", region: "Europe",
    flagUrl: fp("Golden_Horde_flag_1339.svg"), relatedCode: "RU",
    note: "The Mongol khanate that held the Russian principalities under the 'Tatar Yoke' for over two centuries; this white banner with a crescent appears on Angelino Dulcert's 1339 portolan chart.",
  },
  {
    id: "idel-ural", name: "Idel-Ural State", era: "1918", region: "Europe",
    flagUrl: fp("Flag_of_Idel-Ural_State.svg"), relatedCode: "RU",
    note: "A short-lived Tatar-Bashkir republic on the Volga proclaimed amid the Russian Revolution, crushed by the Bolsheviks within weeks of its declaration.",
  },
  {
    id: "green-ukraine", name: "Green Ukraine", era: "1918–1922", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Green_Ukraine.svg"), relatedCode: "RU",
    note: "An attempt by Ukrainian settlers in the Russian Far East to form an autonomous state around the Amur and Pacific coast, suppressed by the Bolsheviks.",
  },
  // Russian Civil War: the rest of Wikipedia's "Pro-independence movements in
  // the Russian Civil War" that flew a flag of their own (checked 2026-12).
  {
    id: "united-baltic-duchy", name: "United Baltic Duchy", era: "1918", region: "Europe",
    flagUrl: fp("United_Baltic_Duchy_flag.svg"), relatedCode: "LV", relatedCodes: ["EE"],
    note: "A client state of the German Empire, proclaimed in Riga in November 1918 by Baltic German leaders to unite Courland, Livonia and Estonia. Germany lost the war days later, and its regency council was dissolved before the month was out.",
  },
  {
    id: "estonian-workers-commune", name: "Estonian Workers' Commune", era: "1918–1919", region: "Europe",
    flagUrl: fp("Flag_of_the_Estonian_Workers'_Commune_(1918-1919).svg"), relatedCode: "EE",
    note: "A Bolshevik government that claimed Estonia during its War of Independence. Only Soviet Russia recognized it, and it collapsed as the Estonian army drove the Red Army out in 1919.",
  },
  {
    id: "iskolat", name: "Iskolat", era: "1917–1918", region: "Europe",
    flagUrl: fp("Iskolata_karogs.svg"), relatedCode: "LV",
    note: "The executive committee of Latvia's soviets of workers, soldiers and the landless, which governed the part of Latvia held by the pro-Communist Red Latvian Riflemen until the German advance of 1918.",
  },
  {
    id: "latvian-socialist-soviet-republic", name: "Latvian Socialist Soviet Republic", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_the_Latvian_Socialist_Soviet_Republic_(1918–1920).svg"), relatedCode: "LV",
    note: "Proclaimed in December 1918 with Lenin's backing and led by Pēteris Stučka. It lost Riga in May 1919 and held on in eastern Latvia until January 1920.",
  },
  {
    id: "perloja", name: "Republic of Perloja", era: "1918–1923", region: "Europe",
    flagUrl: fp("Flag_of_the_Republic_of_Perloja.svg"), relatedCode: "LT",
    note: "An unrecognized village republic in southern Lithuania that ran its own affairs, with its own militia, while Poland and Lithuania fought over the region. Its flag shows a bison.",
  },
  {
    id: "kholodny-yar", name: "Kholodny Yar Republic", era: "1919–1922", region: "Europe",
    flagUrl: fp("ХолоднийЯр_прапор.svg"), relatedCode: "UA",
    note: "A partisan republic in the Kholodny Yar forest of central Ukraine, whose peasant army fought for the Ukrainian People's Republic against Whites and Bolsheviks. Its black flag reads \"Freedom for Ukraine or death\".",
  },
  {
    id: "ukrainian-pr-soviets", name: "Ukrainian People's Republic of Soviets", era: "1917–1918", region: "Europe",
    flagUrl: fp("Flag_of_Ukrainian_People's_Republic_of_the_Soviets.svg"), relatedCode: "UA",
    note: "A Soviet republic proclaimed in Kharkiv in December 1917 as a rival to the Ukrainian People's Republic in Kyiv. It was merged into the Ukrainian Soviet Republic in 1918.",
  },
  {
    id: "crimean-regional-government", name: "Crimean Regional Government", era: "1918–1919", region: "Europe",
    flagUrl: fp("Flag_of_the_Crimean_Regional_Government.svg"), relatedCode: "UA",
    note: "Two short-lived governments of Crimea: the first under German occupation in 1918, the second backed by the Allies until the Red Army took the peninsula in April 1919.",
  },
  {
    id: "bashkurdistan", name: "Bashkurdistan", era: "1917–1919", region: "Europe",
    flagUrl: fp("Flag_of_Bashkortostan_(1918).svg"), relatedCode: "RU",
    note: "An autonomous Bashkir state in the southern Urals that sided with the anti-Bolshevik forces. Attacked by Soviet Russia, it collapsed in 1919 and was followed by the Bashkir Autonomous Soviet Socialist Republic.",
  },
  {
    id: "urals-government", name: "Provisional Regional Government of the Urals", era: "1918", region: "Europe",
    flagUrl: fp("Flag_of_the_Provisional_Regional_Government_of_the_Urals.svg"), relatedCode: "RU",
    note: "An anti-Bolshevik government set up in Yekaterinburg in August 1918, ruling the Perm region and parts of its neighbors. It was abolished that October.",
  },
  {
    id: "north-ingria", name: "Republic of North Ingria", era: "1919–1920", region: "Europe",
    flagUrl: fp("Ingrian_people.svg"), relatedCode: "RU",
    note: "A small unrecognized state of Ingrian Finns on the Karelian Isthmus, backed by Finland and returned to Soviet Russia under the 1920 Treaty of Tartu. Its flag is still the flag of the Ingrian Finns.",
  },
  {
    id: "uhtua", name: "Republic of Uhtua", era: "1919–1920", region: "Europe",
    flagUrl: fp("Flag_of_the_White_Sea_Karelia.svg"), relatedCode: "RU",
    note: "An unrecognized state of White Sea Karelia, formed in 1919 from five districts around the village of Uhtua (today Kalevala) and hoping to join Finland. In 1920 it merged into the Karelian United Government.",
  },
  {
    id: "olonets-government", name: "Olonets Government", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_Karel.svg"), relatedCode: "RU",
    note: "A Finnish-backed government of southern Karelia, set up in 1918 during Finland's war with Soviet Russia. It went into exile in Finland in 1919 and merged into the Karelian United Government in 1920.",
  },
  {
    id: "karelian-united-government", name: "Karelian United Government", era: "1920–1923", region: "Europe",
    flagUrl: fp("Flag_of_Karel.svg"), relatedCode: "RU",
    note: "The merger of the Republic of Uhtua and the Olonets Government, under the green flag with a black, red-edged cross still flown as the Karelian national flag.",
  },
  {
    id: "republic-of-aras", name: "Republic of Aras", era: "1918–1919", region: "Europe",
    flagUrl: fp("Flag_of_the_Republic_of_Aras.svg"), relatedCode: "AZ",
    note: "An unrecognized state roughly matching today's Nakhchivan, declared in December 1918 with Azerbaijani and Ottoman support to keep the area from Armenia. Armenian troops ended it in June 1919.",
  },
  {
    id: "baku-commune", name: "Baku Commune", era: "1918", region: "Europe",
    flagUrl: fp("Baku_Commune.svg"), relatedCode: "AZ",
    note: "The Bolshevik-led government of Baku under Stepan Shahumyan, overthrown in July 1918. Its leaders, the 26 Baku Commissars, were shot that September.",
  },
  {
    id: "centrocaspian-dictatorship", name: "Centrocaspian Dictatorship", era: "1918", region: "Europe",
    flagUrl: fp("Flag_of_the_Centrocaspian_Dictatorship.svg"), relatedCode: "AZ",
    note: "The anti-Soviet government that replaced the Baku Commune in July 1918 and called in British troops against the advancing Ottoman army. Baku fell to Ottoman and Azerbaijani forces that September.",
  },
  {
    id: "tungus-republic", name: "Tungus Republic", era: "1924–1925", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Tungus_Republic.svg"), relatedCode: "RU",
    note: "An unrecognized state set up by an Evenk (Tungus) uprising against Soviet rule around Okhotsk and eastern Yakutia. It lasted from July 1924 to May 1925.",
  },
  {
    id: "basmachi", name: "Basmachi movement", era: "1916–1934", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Turkestan.svg"), relatedCode: "UZ",
    note: "An uprising against Russian and then Soviet rule in Central Asia, rooted in the revolt against the draft of 1916. Never one organization, it was the main armed opposition to Soviet rule in the region.",
  },
  {
    id: "hungarian-soviet-republic", name: "Hungarian Soviet Republic", era: "1919", region: "Europe",
    flagUrl: fp("Flag_of_Hungary_(1919).svg"), relatedCode: "HU",
    note: "Béla Kun's plain red communist state, often called the second Soviet republic after Russia, which lasted just 133 days before Romanian troops toppled it.",
  },
  {
    id: "hungarian-peoples-republic", name: "Hungarian People's Republic", era: "1949–1989", region: "Europe",
    flagUrl: fp("Flag_of_Hungary_(1949-1956).svg"), relatedCode: "HU",
    note: "The communist 'Rákosi coat of arms' on the tricolor was so hated that 1956 revolutionaries cut it out, leaving a hole-in-the-flag that became the uprising's emblem.",
  },
  {
    id: "principality-transylvania", name: "Principality of Transylvania", era: "1570–1711", region: "Europe",
    flagUrl: fp("Flag_of_Transylvania_before_1918.svg"), relatedCode: "RO",
    note: "A largely autonomous Ottoman vassal principality and Protestant stronghold. The blue-red-yellow tricolor shown was used by the Habsburg Grand Principality of Transylvania in the 19th century, until 1918.",
  },
  {
    id: "kingdom-bohemia", name: "Kingdom of Bohemia", era: "1198–1918", region: "Europe",
    flagUrl: fp("Flag_of_Bohemia.svg"), relatedCode: "CZ",
    note: "The white-over-red bicolor of the Czech lands ruled from Prague; its kings were prince-electors of the Holy Roman Empire, and one, Charles IV, became Emperor himself.",
  },
  {
    id: "margraviate-moravia", name: "Margraviate of Moravia", era: "1182–1918", region: "Europe",
    flagUrl: fp("Flag_of_Moravia.svg"), relatedCode: "CZ",
    note: "The eastern Czech land, a margraviate within the Bohemian crown; the yellow and red of its checkered eagle make up the Moravian flag still flown today.",
  },
  {
    id: "first-slovak-republic", name: "First Slovak Republic", era: "1939–1945", region: "Europe",
    flagUrl: fp("Flag_of_Slovakia_(1939–1945).svg"), relatedCode: "SK",
    note: "A clerical-nationalist client state of Nazi Germany under Jozef Tiso, the first time Slovakia existed as a separate state. Its plain white-blue-red tricolor, used again by Slovakia in 1990–1992, looks exactly like Russia's flag.",
  },
  {
    id: "kingdom-serbia", name: "Kingdom of Serbia", era: "1882–1918", region: "Europe",
    flagUrl: fp("Flag_of_Serbia_(1882–1918).svg"), relatedCode: "RS",
    note: "The red-blue-white tricolor with the royal arms flew over the independent Serbian kingdom whose alliances and crisis with Austria-Hungary helped ignite World War I.",
  },
  {
    id: "principality-serbia", name: "Principality of Serbia", era: "1835–1882", region: "Europe",
    flagUrl: fp("Flag_of_Serbia_(1835).svg"), relatedCode: "RS",
    note: "An autonomous principality that won self-rule from the Ottomans under the rival Obrenović and Karađorđević dynasties before being raised to a kingdom in 1882.",
  },
  {
    id: "kingdom-montenegro", name: "Kingdom of Montenegro", era: "1910–1918", region: "Europe",
    flagUrl: fp("Flag_of_Montenegro_(1905–1918).svg"), relatedCode: "ME",
    note: "A red-blue-white tricolor with the crowned double-headed eagle, flown under Nikola I, prince from 1860 and king from 1910, whose small Balkan kingdom merged into Yugoslavia after World War I.",
  },
  {
    id: "kingdom-bulgaria", name: "Kingdom of Bulgaria", era: "1908–1946", region: "Europe",
    flagUrl: fp("Flag_of_Bulgaria.svg"), relatedCode: "BG",
    note: "The white-green-red tricolor of the 'Third Bulgarian State', a kingdom under the Saxe-Coburg-Gotha tsars, abolished by referendum in favor of a communist republic in 1946.",
  },
  {
    id: "kingdom-romania", name: "Kingdom of Romania", era: "1881–1947", region: "Europe",
    flagUrl: fp("Flag_of_Romania.svg"), relatedCode: "RO",
    note: "The blue-yellow-red tricolor of the Hohenzollern-Sigmaringen kings, who doubled the country's size after World War I before the communists forced King Michael to abdicate.",
  },
  {
    id: "principality-wallachia", name: "Principality of Wallachia", era: "1330–1859", region: "Europe",
    flagUrl: fp("Flag_of_Wallachia.svg"), relatedCode: "RO",
    note: "A Danubian principality long under Ottoman suzerainty, ruled by voivodes including Vlad the Impaler; it united with Moldavia in 1859 to form modern Romania.",
  },
  {
    id: "principality-moldavia", name: "Principality of Moldavia", era: "1346–1859", region: "Europe",
    flagUrl: fp("Flag_of_Moldavia.svg"), relatedCode: "RO",
    note: "The eastern Romanian principality of Stephen the Great, who held off the Ottomans for decades; its union with Wallachia created the United Principalities of Romania.",
  },
  {
    id: "serbian-despotate", name: "Serbian Despotate", era: "1402–1459", region: "Europe",
    flagUrl: fp("Flag_of_the_Serbian_Despotate.svg"), relatedCode: "RS",
    note: "The last independent medieval Serbian state, a despotate that briefly flourished at Smederevo before the Ottomans conquered it, ending Serbian statehood for centuries.",
  },
  {
    id: "kingdom-dalmatia", name: "Kingdom of Dalmatia", era: "1815–1918", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Dalmatia.svg"), relatedCode: "HR",
    note: "A blue-and-yellow flag for the Habsburg crown land along the Adriatic coast, governed from Zadar, whose territory is now part of Croatia.",
  },
  {
    id: "eastern-rumelia", name: "Eastern Rumelia", era: "1878–1885", region: "Europe",
    flagUrl: fp("Flag_of_Eastern_Rumelia.svg"), relatedCode: "BG",
    note: "An autonomous Ottoman province created by the Congress of Berlin in 1878, flying a red, white and blue horizontal tricolor; it unilaterally united with Bulgaria after a bloodless 1885 coup.",
  },
  {
    id: "independent-state-croatia", name: "Independent State of Croatia", era: "1941–1945", region: "Europe",
    flagUrl: fp("Flag_of_Croatia_(1941–1945).svg"), relatedCode: "HR",
    note: "The Axis puppet state run by the fascist Ustaše, responsible for atrocities against Serbs, Jews, and Roma; its flag added the Ustaše's 'U' badge to the Croatian checkerboard.",
  },
  {
    id: "first-republic-armenia", name: "First Republic of Armenia", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_Armenia.svg"), relatedCode: "AM",
    note: "The brief independent republic born from the collapse of the Russian and Ottoman empires; its red-blue-orange tricolor was readopted when Armenia regained independence in 1991.",
  },
  {
    id: "azerbaijan-democratic-republic", name: "Azerbaijan Democratic Republic", era: "1918–1920", region: "Europe",
    flagUrl: fp("Flag_of_Azerbaijan.svg"), relatedCode: "AZ",
    note: "Often called the first secular democratic republic in the Muslim world, it gave women the vote before many Western states; its blue-red-green flag flies over independent Azerbaijan again today.",
  },
  {
    id: "georgian-ssr", name: "Georgian SSR", era: "1951–1990", region: "Europe",
    flagUrl: fp("Flag_of_the_Georgian_Soviet_Socialist_Republic_(1951–1990).svg"), relatedCode: "GE",
    note: "A red flag with a sunburst-and-hammer roundel in a blue canton; Soviet Georgia was the birthplace of Joseph Stalin, in the town of Gori.",
  },
  {
    id: "armenian-ssr", name: "Armenian SSR", era: "1952–1990", region: "Europe",
    flagUrl: fp("Flag_of_the_Armenian_Soviet_Socialist_Republic_(1952–1990).svg"), relatedCode: "AM",
    note: "A red flag with a horizontal blue stripe and the hammer, sickle and star, flown over Soviet Armenia until the national tricolor was restored in 1990.",
  },
  {
    id: "transcaucasian-sfsr", name: "Transcaucasian SFSR", era: "1922–1936", region: "Europe",
    flagUrl: fp("Flag_of_the_Transcaucasian_SFSR.svg"), relatedCodes: ["GE", "AM", "AZ"],
    note: "For 14 years Georgia, Armenia, and Azerbaijan were fused into a single Soviet republic — one of the four founding members of the USSR — before Stalin split them apart.",
  },
  {
    id: "democratic-republic-georgia", name: "Democratic Republic of Georgia", era: "1918–1921", region: "Europe",
    flagUrl: fp("Flag_of_Georgia_(1990–2004).svg"), relatedCode: "GE",
    note: "A Menshevik-led social-democratic republic with a wine-red flag, conquered by the Red Army in 1921; its flag flew again over independent Georgia from 1990 to 2004.",
  },
  {
    id: "kingdom-georgia", name: "Kingdom of Georgia", era: "1008–1490", region: "Europe",
    flagUrl: fp("Flag_of_the_Kingdom_of_Georgia.svg"), relatedCode: "GE",
    note: "The medieval Christian kingdom that reached its 'Golden Age' under Queen Tamar, ruling much of the Caucasus before Mongol invasions fractured it into rival realms.",
  },
  {
    id: "kalmar-union", name: "Kalmar Union", era: "1397–1523", region: "Europe",
    flagUrl: fp("Flag_of_the_Kalmar_Union.svg"), relatedCodes: ["DK", "SE", "NO", "FI", "IS"],
    note: "The dynastic union that joined Denmark, Sweden, and Norway under a single monarch for over a century, until Gustav Vasa led Sweden to break away in 1523. The flag shown is a recreation; no union flag survives.",
  },
  {
    id: "scania", name: "Scanian Lands", era: "medieval–1658", region: "Europe",
    flagUrl: fp("Flag_of_Skåne.svg"), relatedCode: "SE",
    note: "The red-and-yellow Nordic-cross flag of Skåne, still flown in the region, for the southern provinces that were Danish for centuries before Sweden took them in 1658, a frontier fought over for generations.",
  },
  {
    id: "kingdom-england", name: "Kingdom of England", era: "927–1707", region: "Europe",
    flagUrl: fp("Flag_of_England.svg"), relatedCode: "GB",
    note: "The red St George's Cross on white became England's flag in the late Middle Ages; the kingdom merged with Scotland in 1707 to form Great Britain.",
  },
  {
    id: "kingdom-scotland", name: "Kingdom of Scotland", era: "843–1707", region: "Europe",
    flagUrl: fp("Flag_of_Scotland.svg"), relatedCode: "GB",
    note: "The white Saltire of St Andrew on blue, one of the oldest national flags in the world, flew over independent Scotland until the union with England in 1707.",
  },
  {
    id: "kingdom-great-britain", name: "Kingdom of Great Britain", era: "1707–1800", region: "Europe",
    flagUrl: fp("Flag_of_Great_Britain_(1707–1800).svg"), relatedCode: "GB",
    note: "The first Union Flag, combining the crosses of St George and St Andrew, flew over the merged kingdom until Ireland's 1801 union added St Patrick's saltire to make the modern flag.",
  },
  {
    id: "commonwealth-england", name: "Commonwealth of England", era: "1649–1660", region: "Europe",
    flagUrl: fp("Flag_of_the_Commonwealth_(1658–1660).svg"), relatedCode: "GB",
    note: "England's brief republic after the execution of Charles I, from 1653 ruled by Oliver Cromwell as Lord Protector; this flag of 1658–1660 joins the crosses of England and Scotland with the harp of Ireland.",
  },
  {
    id: "kingdom-ireland", name: "Kingdom of Ireland", era: "1542–1801", region: "Europe",
    flagUrl: fp("Saint_Patrick's_Saltire.svg"), relatedCode: "IE",
    note: "The red saltire of St Patrick on white came to stand for Ireland after 1783, when it was adopted for the Order of St Patrick; the kingdom's own royal banner was a gold harp on blue. The saltire survives in the Union Flag.",
  },
  {
    id: "dutch-republic", name: "Dutch Republic", era: "1581–1795", region: "Europe",
    flagUrl: fp("Statenvlag.svg"), relatedCode: "NL",
    note: "The red-white-blue 'Statenvlag' of the Seven United Provinces, a merchant republic that became a 17th-century global trading and naval superpower in its Golden Age.",
  },
  {
    id: "united-belgian-states", name: "United Belgian States", era: "1790", region: "Europe",
    flagUrl: fp("Flag_of_the_United_States_of_Belgium.svg"), relatedCode: "BE",
    note: "A short-lived confederation born of the Brabant Revolution against Austrian rule. The rebels' red, yellow and black colors were the forerunner of the modern Belgian flag; the lion banner shown is a modern illustration.",
  },
  {
    id: "republic-geneva", name: "Republic of Geneva", era: "1541–1798", region: "Europe",
    flagUrl: fp("Flag_of_Canton_of_Geneva.svg"), relatedCode: "CH",
    note: "An independent Calvinist city-republic — the 'Protestant Rome' — until France annexed it; it later joined the Swiss Confederation as a canton in 1815.",
  },
  {
    id: "old-swiss-confederacy", name: "Old Swiss Confederacy", era: "1300–1798", region: "Europe",
    flagUrl: fp("Flag_of_Switzerland_(Pantone).svg"), relatedCode: "CH",
    note: "The loose alliance of cantons that grew from the legendary 1291 oath; the white cross on red, a Confederate field sign from the 14th century, became the modern Swiss flag.",
  },
  {
    id: "memel-territory", name: "Memel Territory", era: "1920–1939", region: "Europe",
    flagUrl: fp("Flag_of_the_Klaipėda_Region.svg"), relatedCode: "LT",
    note: "A strip of East Prussia around the Baltic port of Klaipėda, detached from Germany in 1920 and run by France for the Allies until Lithuania seized it in 1923. Nazi Germany forced its cession in 1939, one of the last crises before WWII.",
  },
  // Caliphates, sultanates and dynasties (checked 2026-12 against each state's
  // English Wikipedia article and the Commons file page). Only flags the
  // article shows or describes from sources; banners and reconstructions say so.
  {
    id: "almohad-caliphate", name: "Almohad Caliphate", era: "1121–1269", region: "Africa & Middle East",
    flagUrl: fp("White_flag_3_to_2.svg"), relatedCode: "MA", relatedCodes: ["DZ", "TN", "ES"],
    aka: ["Almohads", "Almohad dynasty", "Almohad Empire", "Muwahhids"],
    note: "A Berber reform movement from the Atlas Mountains that ruled the Maghreb and al-Andalus from Marrakesh. Its banners were white, for its 'purity of purpose', and bore verses from the Quran; shown here as a plain white field. The red flag with a black-and-white checkerboard often shown for the Almohads online is really a 14th-century atlas's flag for Marrakesh.",
  },
  {
    id: "marinid-sultanate", name: "Marinid Sultanate", era: "1244–1465", region: "Africa & Middle East",
    flagUrl: fp("Marinid_banner_1339-1340_Abu_al-Hasan_Fes_(Toledo_cathedral_collection).png"), relatedCode: "MA",
    aka: ["Marinids", "Marinid dynasty", "Banu Marin"],
    note: "A Berber dynasty that took Morocco from the Almohads and ruled from Fez. Shown is a real banner, woven in Fez for Sultan Abu al-Hasan in 1339–40 and taken by Castile at the Battle of Río Salado in 1340; it is kept in Toledo Cathedral.",
  },
  {
    id: "saadi-sultanate", name: "Saadi Sultanate", era: "1510–1659", region: "Africa & Middle East",
    flagUrl: fp("Banner_of_the_Zaydanids.svg"), relatedCode: "MA",
    aka: ["Saadians", "Saadian dynasty", "Saadi dynasty", "Zaydanids"],
    note: "A dynasty of sharifs from the Draa valley that took back much of Morocco's coast from Portugal and crushed a Portuguese invasion at the Battle of the Three Kings in 1578. The white banner with gold verses is a reconstruction, after Nabil Mouline's Drapeaux du Maroc.",
  },
  {
    id: "ahmadnagar-sultanate", name: "Ahmadnagar Sultanate", era: "1490–1636", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_the_Ahmadnagar_Sultanate.svg"), relatedCode: "IN",
    aka: ["Nizam Shahi dynasty", "Nizam Shahis"],
    note: "One of the five Deccan sultanates, ruled by the Nizam Shahi dynasty until the Mughals annexed it. Chronicles and miniature paintings show its banners as green; this swallowtail is drawn after them.",
  },
  {
    id: "aq-qoyunlu", name: "Aq Qoyunlu", era: "1348–1503", region: "Asia & Oceania",
    flagUrl: fp("راية_اوزون_حسن.svg"), relatedCode: "TR", relatedCodes: ["IR", "IQ", "AZ"],
    aka: ["Ak Koyunlu", "Ag Qoyunlu", "White Sheep Turkomans", "White Sheep confederacy"],
    note: "The 'White Sheep' Turkoman confederation, which under Uzun Hasan ruled eastern Anatolia, Iraq and Iran from Tabriz. The flag is Uzun Hasan's own banner, edged with Quranic verses, redrawn from a scholarly study.",
  },
  {
    id: "timurid-empire", name: "Timurid Empire", era: "1370–1507", region: "Asia & Oceania",
    flagUrl: fp("Banner_of_Timur_Khan.svg"), relatedCode: "UZ", relatedCodes: ["IR", "AF"],
    aka: ["Timurids", "Timurid dynasty", "Empire of Timur", "Tamerlane"],
    note: "The empire of the conqueror Timur (Tamerlane), ruled from Samarkand and later Herat. Little is certain about its flag: this is the kind of banner Timur carried on campaign, after the historian Pierre Lux-Wurm.",
  },
  {
    id: "yuan-dynasty", name: "Yuan dynasty", era: "1271–1368", region: "Asia & Oceania",
    flagUrl: fp("Catalan_Atlas,_Flag_of_Cathay.svg"), relatedCode: "CN", relatedCodes: ["MN"],
    aka: ["Great Yuan", "Yuan China", "Empire of the Great Khan"],
    note: "The Mongol dynasty Kublai Khan founded to rule China. The flag with three red crescents is the one the Catalan Atlas, a world map made in Majorca in 1375, draws across the Great Khan's lands: how Europeans pictured it.",
  },
  {
    id: "caucasian-imamate", name: "Caucasian Imamate", era: "1828–1859", region: "Europe",
    flagUrl: fp("Caucasian_Imamate.svg"), relatedCode: "RU",
    aka: ["North Caucasian Imamate", "Imamate of Shamil"],
    note: "The state of the Muslim highlanders of Dagestan and Chechnya, who fought the Russian Empire for three decades under imams such as Shamil, until his surrender in 1859. The green flag with inscriptions is from 1831–34.",
  },
  {
    id: "yettishar", name: "Yettishar", era: "1864–1877", region: "Asia & Oceania",
    flagUrl: fp("Flag_of_Yettishar_(1865-1873).svg"), relatedCode: "CN",
    aka: ["Kashgaria", "Yettishahr", "Yettesheher"],
    note: "The state Yakub Beg carved out of the Tarim Basin during a Muslim revolt against the Qing. The Ottomans recognized him as emir in 1873; the Qing took the region back in 1877. This red flag flew from 1865 to 1873.",
  },
  {
    id: "sasanian-empire", name: "Sasanian Empire", era: "224–651", region: "Asia & Oceania",
    flagUrl: fp("Derafsh_kaviani.svg"), relatedCode: "IR",
    aka: ["Sassanid Empire", "Sasanid Empire", "Sassanian Empire", "Sasanians", "Neo-Persian Empire"],
    note: "The last Persian empire before the Arab conquest, Rome's great rival for four centuries. Its standard was the Derafsh Kaviani, the legendary banner of the blacksmith Kaveh; the design shown is a modern reconstruction.",
  },
]

/** Entries whose flags look the same at quiz size (some are one design flown by
 *  two states), so the historical flags quiz never offers one as the wrong
 *  answer for another. An id belongs to one group at most. */
export const SAME_LOOK: string[][] = [
  ["duchy-warsaw", "polish-peoples-republic", "kingdom-bohemia", "gorizia", "grand-duchy-berg", "free-city-lubeck"],
  ["courland", "carinthia", "electorate-hesse", "montferrat"],
  ["grand-duchy-hesse", "kingdom-tahiti", "gouda"],
  ["morocco-alaouite", "hungarian-soviet-republic", "muscat"],
  ["abbasid", "afghanistan-1880"],
  ["umayyad", "almohad-caliphate"],
  ["cross-of-burgundy", "iberian-union"],
  ["dutch-republic", "eastern-rumelia"],
  ["korean-empire", "korean-provisional-gov"],
  ["empire-japan", "empire-japan-naval"],
  ["second-mexican-empire", "maximilian-standard"],
  ["central-america", "united-provinces-central-america", "greater-republic-central-america"],
  ["kingdom-england", "kingdom-georgia", "genoa"],
  ["ottoman", "hatay", "ottoman-egypt", "republic-of-aras", "yettishar"],
  ["luang-prabang", "kingdom-laos"],
  ["duchy-of-savoy", "smom"],
  ["principality-catalonia", "county-provence"],
  ["qajar-persia", "pahlavi-iran"],
  ["transvaal", "nieuwe-republiek"],
  ["bogd-khanate", "mongolian-pr-1924"],
  ["olonets-government", "karelian-united-government"],
]

const LOOK_GROUP = new Map<string, number>()
SAME_LOOK.forEach((group, i) => group.forEach(id => LOOK_GROUP.set(id, i)))

/** True when two entries' flags are in the same SAME_LOOK group. */
export function sameLook(a: string, b: string): boolean {
  const g = LOOK_GROUP.get(a)
  return g !== undefined && g === LOOK_GROUP.get(b)
}

/** Historical entities tied to a given modern country code, for the Codex. */
export function historicalFor(code: string): HistoricalEntity[] {
  return HISTORICAL_FLAGS.filter(h => h.relatedCode === code || h.relatedCodes?.includes(code))
}
