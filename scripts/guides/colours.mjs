// Flag guide: red, white and blue, and the colour families. See scripts/flag-guides.mjs.
export default {
  slug: 'flag-colour-families',
  title: 'Why so many flags are red, white and blue, and the other colour families',
  crumb: 'Colour families',
  description: 'How the Dutch, British, American and French flags spread red, white and blue, and where the Pan-African, Pan-Arab, Pan-Slavic and Nordic families came from.',
  summary: 'Red, white and blue is the commonest colour scheme among national flags, and it did not get there by chance. This guide traces it back to four old flags, then follows the other great families, Pan-African, Pan-Arab, Pan-Slavic and Nordic, and the colours Gran Colombia and the Central American federation left behind.',
  published: '2026-12-06',
  practise: 'flagfamilies',
  related: ['FR', 'NL', 'US', 'GB', 'ET', 'GH', 'JO', 'EG', 'DK', 'SE', 'RS', 'VE', 'HN'],
  body: ({ c, g, gd, hist, news, flags }) => `
<p class="lead">Count the colours on the world's national flags and a pattern jumps out. By the count Globalio uses
on its country pages, 31 of the 197 flags use red, white and blue as their main colours, more than any other
combination, and 153 contain some red. Behind those numbers are a few old flags that others copied on purpose,
and several waves in which groups of countries chose shared colours to show they belonged together.</p>

<p>This guide follows those waves in roughly the order they happened. Knowing them turns a list of 197 designs
into a dozen or so families, which is a large part of what makes flags learnable.</p>

<h2>Why red, white and blue?</h2>
<p>Part of the answer is practical. Red, white and blue are among the standard colours of European heraldry,
the system of coats of arms from which many flags grew, and they contrast strongly: a red stripe next to a white
one, or a white cross on blue, reads clearly at a distance. But practicality only explains why the colours were
available. Their spread comes from four flags in particular.</p>

<h3>The Netherlands</h3>
<p>The Dutch rebels who fought Spanish rule from the 1570s flew the Prince's flag, orange, white and blue, after
the livery of William of Orange, the revolt's leader. During the 17th century the orange gave way to red, especially
at sea; a common explanation is that orange dye faded quickly, though historians also point to politics. The red,
white and blue that resulted became one of the most familiar flags on the world's sea lanes. ${c('NL', 'Today\'s Dutch flag')}
still carries those colours, and orange survives as the national colour that fans wear.</p>
<p>${c('RU', 'Russia\'s')} white, blue and red tricolour appeared on its merchant ships in the late 17th century. A popular
story says Peter the Great based it on the Dutch flag after studying shipbuilding in the Netherlands; the link is
often repeated but hard to prove.</p>

<h3>Britain</h3>
<p>The Union Flag combines the red cross of St George for England, the white saltire of St Andrew on blue for
Scotland and the red saltire of St Patrick for Ireland, which was added in 1801. Through the British Empire it
went into the corner of dozens of colonial flags, and it is still in the canton of ${c('AU', 'Australia\'s')},
${c('NZ', 'New Zealand\'s')}, ${c('FJ', 'Fiji\'s')} and ${c('TV', 'Tuvalu\'s')}.</p>

<h3>The United States</h3>
<p>The Continental Congress adopted a flag of thirteen red and white stripes with white stars on blue in 1777.
Stars and stripes became a model for new republics. ${c('LR', 'Liberia')}, founded as a settlement for freed African Americans,
copied the layout with eleven stripes and one star, and ${c('MY', 'Malaysia')} uses fourteen stripes with a crescent
and star. ${c('UY', 'Uruguay\'s')} nine blue and white stripes are often said to owe something to the American flag too.</p>

<h3>France</h3>
<p>The most influential of the four was the French tricolour. Its blue and red were the colours of Paris, worn by
the city's militia in 1789, and white was the colour associated with the monarchy; the officially accepted
explanation reads the combination as the king joined with the people. The tricolour became the emblem of the
revolution and then of the republic, and the three vertical bands themselves came to stand for liberty.</p>
${flags(['FR', 'IT', 'IE', 'BE', 'RO'])}
<p>That idea travelled. ${c('IT', 'Italy\'s')} green, white and red became a state flag in 1797, when the Cispadane Republic,
one of the states set up in northern Italy in the wake of Napoleon's armies, adopted it; the
${hist('cisalpine', 'Cisalpine Republic')} that followed kept it. In 1848, a year of revolutions across Europe,
Thomas Francis Meagher presented ${c('IE', 'Ireland\'s')} tricolour, inspired by France, with green for the
Gaelic and Catholic tradition, orange for the Protestant supporters of William of Orange and white for peace
between them. ${c('BE', 'Belgium')} took the colours of the Duchy of Brabant and set them out vertically after the
revolution of 1830, and ${c('RO', 'Romania')} adopted its vertical tricolour in 1866. Even ${c('CR', 'Costa Rica')}
felt it: in 1848 it added a red stripe to its blue and white, a change traditionally credited to the inspiration
of that year's revolution in France.</p>
<p>A century later, many of France's former colonies in Africa chose vertical tricolours of their own at
independence, though usually in very different colours. The layout, more than the palette, was the French
export.</p>

<h2>The Pan-Slavic colours</h2>
${flags(['RU', 'SK', 'SI', 'RS', 'HR', 'CZ'])}
<p>In 1848 a Slavic Congress met in Prague, and white, blue and red, the colours of the Russian tricolour, were
taken up as Pan-Slavic colours, a sign of kinship among Slavic peoples. Slovak patriots flew a white, blue and red
tricolour in the revolutions of 1848 and 1849, and Croatian patriots had used red, white and blue since the 1840s.</p>
<p>Today the family includes ${c('SK', 'Slovakia')} and ${c('SI', 'Slovenia')}, both in Russia's order with a coat of
arms added, ${c('RS', 'Serbia')}, with the colours reversed, and ${c('HR', 'Croatia')}, with red on top. The
${c('CZ', 'Czech flag')} belongs here too: its blue triangle, added in 1920, completed the set of white, red and blue
while separating it from Poland's white and red. The ${hist('sfr-yugoslavia', 'flag of socialist Yugoslavia')}
was blue, white and red with a red star.</p>
<p>The family has clear limits. Being Slavic does not mean using these colours: ${c('PL', 'Poland')} is white and red,
${c('UA', 'Ukraine')} blue and yellow, ${c('BG', 'Bulgaria')} white, green and red, and ${c('BY', 'Belarus')} red and
green. The Pan-Slavic colours describe a movement that some nations joined, not an ethnic rule.</p>

<h2>The Pan-African colours</h2>
${flags(['ET', 'GH', 'GN', 'SN', 'KE', 'MW'])}
<p>Africa has two colour families, and both carry a political message about independence.</p>
<p>The first is green, yellow and red. These had been ${c('ET', 'Ethiopia\'s')} colours since the reign of Emperor
Menelik II in the late 19th century. Ethiopia defeated an Italian invasion at Adwa in 1896 and stayed independent
through the colonial era, apart from the Italian occupation of 1936 to 1941, which made it a symbol of African
freedom. When ${c('GH', 'Ghana')} became independent in 1957, its flag, designed by the teacher and artist Theodosia
Okoh, used red, gold and green with a black star, and the colours spread quickly as more countries followed:
${c('GN', 'Guinea')} in 1958, then ${c('ML', 'Mali')}, ${c('SN', 'Senegal')}, ${c('CM', 'Cameroon')},
${c('TG', 'Togo')}, ${c('BJ', 'Benin')} and others. ${c('BF', 'Burkina Faso')} joined the family later, replacing
the black, white and red of ${hist('upper-volta', 'Upper Volta')} when it changed its name in 1984.</p>
<p>The second family is red, black and green, the colours of the flag that Marcus Garvey's Universal Negro
Improvement Association adopted in 1920. Ghana's black star also points back to Garvey, whose shipping company
was called the Black Star Line. Red, black and green appear on the flags of ${c('KE', 'Kenya')},
${c('MW', 'Malawi')} and ${c('SS', 'South Sudan')}, each of which links them to the wider Pan-African movement
while giving them national meanings of its own.</p>

<h2>The Pan-Arab colours</h2>
${flags(['JO', 'PS', 'KW', 'AE', 'SD', 'EG', 'IQ', 'YE', 'SY'])}
<p>The Arab world also has two layers, a generation apart.</p>
<p>The older layer is black, white, green and red, the colours of the flag of the Arab Revolt against Ottoman rule,
which began in 1916 under Sharif Hussein of Mecca. Its bands are commonly linked to great dynasties of Arab history,
black to the Abbasids, white to the Umayyads and green to the Fatimids, with red for the Hashemite family that led
the revolt, though historians note these associations are partly traditional. ${c('JO', 'Jordan')} and
${c('PS', 'Palestine')} keep the revolt flag's layout most closely, Jordan adding a seven-pointed white star.
${c('KW', 'Kuwait')} explains the same four colours through a medieval poem, the ${c('AE', 'United Arab Emirates')}
puts a red band at the hoist, and ${c('SD', 'Sudan')} uses a green triangle.</p>
<p>The newer layer is red, white and black, the Arab Liberation Flag of Egypt's revolution of 1952. ${c('EG', 'Egypt')}
places the Eagle of Saladin on it, ${c('IQ', 'Iraq')} the words Allahu Akbar in green, and ${c('YE', 'Yemen')} keeps
it plain, a choice made at unification in 1990 so that neither North nor South Yemen's symbols were favoured. The
short-lived ${hist('uar', 'United Arab Republic')} of Egypt and Syria flew it with two green stars, and
${c('SY', 'Syria')} kept a two-star version from 1980 until 2024. After the fall of the Assad government, Syria
returned to its green, white and black independence flag with three red stars, made official in March 2025
(${news('syria-2025', 'see Flag News')}), so it now sits with the older family.</p>

<h2>The Nordic cross</h2>
${flags(['DK', 'SE', 'NO', 'FI', 'IS'])}
<p>The Nordic family is defined by layout rather than colour: a cross that runs to the edges, with its upright
moved towards the hoist. It starts with ${c('DK', 'Denmark\'s')} Dannebrog, a white cross on red. Legend says it
fell from the sky during a battle in 1219; the earliest clear evidence of it comes from the 14th century, and the
design has barely changed since.</p>
<p>Its neighbours borrowed the shape. ${c('SE', 'Sweden\'s')} yellow cross on blue is shown as a Swedish flag from the
16th century. ${c('NO', 'Norway')} adopted its design in 1821, putting a blue cross inside Denmark's white one; red,
white and blue were then seen as colours of liberty, linked with France, the United States and Britain.
${c('FI', 'Finland')} chose a blue cross on white in 1918, after independence, and ${c('IS', 'Iceland\'s')} red cross on
blue was approved in 1915 and became the national flag in 1918. The Faroe Islands, Åland and many regional and
community flags around the Baltic use the same off-centre cross, which makes it one of the most recognisable
signals in vexillology: you know a flag is Nordic before you know whose it is.</p>

<h2>Gran Colombia's yellow, blue and red</h2>
${flags([{ hist: 'gran-colombia' }, 'VE', 'CO', 'EC'])}
<p>The Venezuelan revolutionary Francisco de Miranda raised a yellow, blue and red flag in 1806, and Simón Bolívar's
armies carried the colours through the wars of independence. They became the flag of
${hist('gran-colombia', 'Gran Colombia')}, the republic that joined today's Venezuela, Colombia, Ecuador and Panama
from 1819 until it broke apart around 1830.</p>
<p>All three main successors kept the colours. ${c('CO', 'Colombia')} and ${c('EC', 'Ecuador')} use a yellow band
twice the height of the blue and red, Ecuador adding its coat of arms, and ${c('VE', 'Venezuela')} uses equal bands
with an arc of eight stars. A popular reading makes yellow the land's wealth, blue the ocean between the Americas
and Spain, and red the blood of independence, but no single official meaning goes back to Miranda.</p>

<h2>The blue and white of Central America</h2>
${flags([{ hist: 'central-america' }, 'GT', 'SV', 'HN', 'NI', 'CR'])}
<p>After independence from Spain, Guatemala, El Salvador, Honduras, Nicaragua and Costa Rica formed the
${hist('central-america', 'Federal Republic of Central America')}, which lasted from 1823 until its collapse around 1840. Its flag
had horizontal bands of blue, white and blue, usually read as two oceans with the land between them.</p>
<p>When the federation dissolved, its members kept the colours, and they still read almost as a set.
${c('HN', 'Honduras')} added five stars, one for each former member state. ${c('SV', 'El Salvador')} and
${c('NI', 'Nicaragua')} kept a triangle with five volcanoes in their coats of arms, another nod to the five.
${c('GT', 'Guatemala')} turned its bands vertical, and ${c('CR', 'Costa Rica')} added its red stripe. Few groups of
flags tell their shared history as plainly.</p>

<h2>Families are clues, not rules</h2>
<p>Colour families are useful because they are mostly deliberate, but they are not the whole story. Some
resemblances are coincidences: ${c('TD', 'Chad')} and ${c('RO', 'Romania')} arrived at the same design for
unrelated reasons, a problem the ${gd('flags-that-look-alike', 'guide to lookalike flags')} takes apart. Some
flags sit in two families at once, and some colours carry more than one meaning on the same flag. Kenya's green,
for instance, is officially the land, while also linking it to the Pan-African colours.</p>
<p>Still, the families are the fastest way into the subject. Learn the five Nordic crosses as one idea, the
Pan-Arab flags as variations on two templates and the Pan-African flags as a wave that began in 1957, and the
details inside each group become easier to hold.</p>
<p>${g('flagfamilies')} is built around this idea: each round mixes flags from two families, among them Nordic
crosses, Pan-African colours, Pan-Arab colours and red, white and blue, and you sort them without being told which
families are in play. ${g('higherlower')} asks which of two traits, such as flags with red or flags from Africa,
covers more countries, which is a quick way to get a feel for how common each colour is. And each country page
ends with a list of the other national flags that use exactly the same main colours, so you can see any family
from the inside.</p>
`,
}
