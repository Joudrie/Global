// Flag guide: telling apart the flags that look alike. See scripts/flag-guides.mjs.
export default {
  slug: 'flags-that-look-alike',
  title: 'How to tell apart flags that look alike',
  crumb: 'Flags that look alike',
  description: 'Chad or Romania? Indonesia or Monaco? The details that separate the world\'s most confusing flags: band order, emblems, proportions and shades.',
  summary: 'Chad and Romania, Indonesia and Monaco, Australia and New Zealand, Qatar and Bahrain: the families of flags that trip people up most, and the one or two details that settle each case, from the colour next to the pole to the number of points on a serrated edge.',
  published: '2026-12-06',
  practise: 'lookalikes',
  related: ['TD', 'RO', 'AD', 'MD', 'ID', 'MC', 'PL', 'IE', 'CI', 'IT', 'NL', 'LU', 'RU', 'PY', 'HR', 'AU', 'NZ', 'SN', 'ML', 'GN', 'CM',
    'NO', 'IS', 'SK', 'SI', 'VE', 'CO', 'EC', 'QA', 'BH', 'HN', 'NI', 'SV', 'GT', 'CR'],
  body: ({ c, g, gd, news, flags }) => `
<p class="lead">Most flags are easy to name once you have seen them a few times. The hard ones come in families:
two, three or five flags built from the same colours in the same layout, usually for good historical reasons.
This guide works through the families that cause the most mix-ups and gives, for each one, the detail that
settles it.</p>

<p>None of these flags is a copy. Chad and Romania reached almost the same design independently, decades apart;
Gran Colombia left three countries its yellow, blue and red. Once you know why a family exists, the differences
inside it look deliberate, and they are easier to remember.</p>

<h2>Four questions, in order</h2>
<p>When two flags look identical, check their features in a fixed order, from the most reliable clue to the least.</p>
<ol>
<li><b>Which way do the bands run, and what colour is next to the pole?</b> Orientation and order are part of the
design and never vary between makers. The edge nearest the pole is called the hoist, and the far edge the fly.</li>
<li><b>Is there an emblem, and where does it sit?</b> A coat of arms, a star or a disc is the commonest difference
inside a family, and its position counts as much as its shape.</li>
<li><b>What shape is the whole flag?</b> Proportions are written as height to width, so 1:2 is twice as long as it
is tall. Shape is dependable on government buildings and in printed references, less so on souvenirs.</li>
<li><b>What shade is each colour?</b> This is the weakest clue. Official shades exist, but flags are made by many
manufacturers, faded by the sun and photographed under every kind of light. Rely on shade only when everything
else is equal.</li>
</ol>
<p>Most families below are solved at the first or second question. The famous pairs are the few that reach the third or fourth.</p>

<h2>Blue, yellow and red: Chad, Romania, Andorra and Moldova</h2>
${flags(['TD', 'RO', 'AD', 'MD'])}
<p>All four have vertical bands with blue at the hoist, yellow in the middle and red at the fly. The emblem
question splits them in two straight away.</p>
<p>Andorra and Moldova put a coat of arms on the yellow band. Andorra's is a shield in four quarters, including a
bishop's mitre, red and yellow stripes and two cows, with a ribbon carrying the motto below. Moldova's is a golden
eagle holding a cross in its beak, with a red and blue shield on its breast. Shape helps too: Andorra's flag is
7:10, with a middle band slightly wider than the outer two to make room for the shield, while Moldova's is a long
1:2.</p>
<p>${c('TD', 'Chad')} and ${c('RO', 'Romania')} are the hardest pair in the world. Both are plain, both are 2:3
and both have bands of equal width. The single official difference is the blue: Chad specifies a deep indigo,
Romania a lighter blue. The near-match is recent. Romania's tricolour carried a communist coat of arms until the
revolution of 1989, when crowds cut the emblem out of their flags, and the plain tricolour has been the national
flag ever since. Chad's flag dates from 1959.</p>
<p>In practice, context does more than colour. At an African Union summit the plain tricolour is Chad's; at a
European football match it is Romania's. When the two hang side by side, the darker blue is Chad. And if the
first band is black rather than blue, you are looking at ${c('BE', 'Belgium')}.</p>

<h2>Red over white: Indonesia, Monaco and Poland</h2>
${flags(['ID', 'MC', 'PL', 'SG'])}
<p>Two horizontal halves, one red and one white. The first question decides ${c('PL', 'Poland')}: its white
half is on top. The ${c('CZ', 'Czech flag')} starts from the same white over red and adds a blue triangle at the hoist.</p>
<p>${c('ID', 'Indonesia')} and ${c('MC', 'Monaco')} both put red over white with no emblem at all, so this pair
goes to the third question. Indonesia's flag is 2:3. Monaco's is 4:5, close to square, and next to Indonesia's it
looks noticeably taller. That is the whole difference. Monaco's red and white come from the colours of the
Grimaldi family, its ruling house; Indonesia's flag, known at home simply as Merah Putih, red and white, was
raised when the country declared independence in 1945.</p>
<p>With shape the only clue, a cropped photo or a square icon makes the two impossible to separate. ${c('SG', 'Singapore')}
is easier: red over white again, with a white crescent and five stars in the upper hoist.</p>

<h2>Green, white and orange: Ireland, Côte d'Ivoire and Italy</h2>
${flags(['IE', 'CI', 'IT'])}
<p>${c('IE', 'Ireland')} and ${c('CI', 'Côte d\'Ivoire')} are mirror images: vertical green, white and orange,
in opposite orders. Ireland has green at the hoist, Côte d'Ivoire orange. Ireland's flag is also longer, at 1:2
against 2:3.</p>
<p>Mirror pairs carry a trap. Every flag has a back, and seen from behind, a flag's bands run the other way. The
reverse of an Irish flag on a pole looks exactly like the front of an Ivorian one. So before trusting the order,
find the pole. On a wall or a printed page with no pole, the convention is that the hoist is on the viewer's left.</p>
<p>${c('IT', 'Italy')} is the same layout with red instead of orange, green at the hoist and a 2:3 shape. A faded
Italian flag can pass for Irish at a glance; the ratio settles it. ${c('MX', 'Mexico')} has Italy's colours in the
same order but adds its eagle on a cactus and a longer 4:7 shape.</p>

<h2>Red, white and blue stripes: the Netherlands, Luxembourg, Russia, Paraguay and Croatia</h2>
${flags(['NL', 'LU', 'PY', 'HR', 'RU'])}
<p>Three horizontal bands of red, white and blue, in that order from the top, belong to the
${c('NL', 'Netherlands')}, ${c('LU', 'Luxembourg')}, ${c('PY', 'Paraguay')} and ${c('HR', 'Croatia')}.
${c('RU', 'Russia')} uses the same colours but starts with white, so the first question removes it.</p>
<p>Paraguay and Croatia have emblems. Paraguay's is a round badge centred in the white band, and Paraguay is one of
very few countries whose flag differs on its two sides: the national arms appear on the front and the treasury
seal, with a lion, on the back. Croatia's emblem is the red and white checkerboard shield under a crown of five
small shields, large enough to overlap the red and blue bands.</p>
<p>That leaves the plain pair. The Dutch flag is 2:3 with a bright red and a darker cobalt blue. Luxembourg's law
allows 1:2 or 3:5, so its flag is usually longer, and its blue is a light sky blue. When you see a pale blue
bottom band, think Luxembourg.</p>

<h2>White, blue and red with a shield: Slovakia, Slovenia and Russia</h2>
${flags(['SK', 'SI', 'RU', 'RS'])}
<p>White over blue over red is the order of the Russian tricolour, and ${c('SK', 'Slovakia')} and
${c('SI', 'Slovenia')} use it too. All three belong to the Pan-Slavic colour family. ${c('RU', 'Russia')} is the
plain one, so the emblem question is enough to find it.</p>
<p>Slovakia and Slovenia are separated by where their shields sit. Slovakia's is large and placed in the hoist
half, centred from top to bottom, so it overlaps all three bands; it shows a white double cross standing on three
blue hills. Slovenia's is smaller and sits up in the corner by the pole, across the white and blue bands; it
shows the white peak of Triglav, two wavy blue lines for water and three gold stars. A short way to remember it:
Slovakia's shield is big and low, Slovenia's small and high. Their shapes differ as well, 2:3 for Slovakia and
1:2 for Slovenia.</p>
<p>${c('RS', 'Serbia')} turns the order upside down, red, blue and white, and adds a white double-headed eagle on a
red shield.</p>

<h2>The Union Jack and the Southern Cross: Australia and New Zealand</h2>
${flags(['AU', 'NZ'])}
<p>Both flags are dark blue at 1:2, with the Union Jack in the upper hoist and the Southern Cross on the fly. They
come from the same British tradition of blue ensigns, and at a distance they are easy to mix up.</p>
<p>Look under the Union Jack. ${c('AU', 'Australia')} has a large white seven-pointed star there, the Commonwealth
Star, with one point for each of the six states and one for the territories. ${c('NZ', 'New Zealand')} has nothing
there. Then look at the stars on the fly. Australia's are white, and its Southern Cross has five of them, four
large seven-pointed stars and one small five-pointed one. New Zealand shows four stars only, each red with a white
border and five points.</p>
<p>${c('FJ', 'Fiji')} and ${c('TV', 'Tuvalu')} also carry the Union Jack, but on a light blue field, which takes
them out of this pair at once.</p>

<h2>Green, yellow and red: Senegal, Mali, Guinea and Cameroon</h2>
${flags(['SN', 'ML', 'GN', 'CM'])}
<p>These four West and Central African flags are vertical tricolours in the Pan-African colours, all at 2:3,
adopted by former French territories around the time of independence.</p>
<p>Say the colours aloud from the pole. Green, yellow, red is ${c('ML', 'Mali')} or ${c('SN', 'Senegal')}, and the
emblem question settles it: Senegal has a green star in the middle of the yellow band, Mali has nothing.
Red, yellow, green is ${c('GN', 'Guinea')}, Mali's colours in the opposite order. Green, red, yellow is
${c('CM', 'Cameroon')}, the only one of the four with red in the middle, carrying a yellow star.</p>
<p>Mali and Guinea are a mirror pair, so the warning about Ireland applies: from behind, Mali's flag reads
red, yellow, green.</p>

<h2>One cross, two colourings: Norway and Iceland</h2>
${flags(['NO', 'IS', 'DK', 'SE', 'FI'])}
<p>The Nordic cross, with its upright set towards the hoist, is shared by five countries. Three are easy:
${c('DK', 'Denmark')} is a white cross on red with no blue at all, ${c('SE', 'Sweden')} a yellow cross on blue, and
${c('FI', 'Finland')} a blue cross on white.</p>
<p>${c('NO', 'Norway')} and ${c('IS', 'Iceland')} use the same three colours in swapped places. Norway's field is
red, with a blue cross edged in white. Iceland's field is blue, with a red cross edged in white. Their proportions,
8:11 and 18:25, are too close to help. The only question that matters is the colour of the field: red means
Norway, blue means Iceland.</p>

<h2>Yellow, blue and red: Venezuela, Colombia and Ecuador</h2>
${flags(['VE', 'CO', 'EC'])}
<p>All three keep the yellow, blue and red of Gran Colombia, the republic they formed together after independence
from Spain. The useful question here is not orientation or emblem but proportion of the bands.</p>
<p>${c('VE', 'Venezuela')} has three bands of equal height and an arc of eight white stars in the blue. It had seven
stars until 2006, so older photos and souvenirs show seven. ${c('CO', 'Colombia')} and ${c('EC', 'Ecuador')} give
yellow the top half of the flag, with blue and red a quarter each. Colombia's civil flag stops there. Ecuador
places its coat of arms in the centre, an oval showing Mount Chimborazo and a river with a steamship, topped by a
condor with spread wings.</p>
<p>So: equal bands mean Venezuela; a broad yellow band means Colombia or Ecuador; a condor means Ecuador.</p>

<h2>Serrated edges: Qatar and Bahrain</h2>
${flags(['QA', 'BH'])}
<p>Both have a white band at the hoist meeting a coloured field along a zigzag edge. They differ in three ways.</p>
<p>Count the points. ${c('BH', 'Bahrain')} has five white triangles pointing into the field; ${c('QA', 'Qatar')}
has nine. Check the colour: Bahrain is a bright scarlet, Qatar a dark maroon. Check the shape: Bahrain's flag is
3:5, while Qatar's is 11:28, longer than any other national flag. Counting is the safest, since maroon can look red in sunlight.</p>

<h2>Blue and white bands: Central America</h2>
${flags(['HN', 'NI', 'SV', 'GT', 'CR'])}
<p>Five countries keep the blue and white of the Federal Republic of Central America, the union they formed after
independence from Spain. Two questions take most of them apart.</p>
<p>First, orientation. ${c('GT', 'Guatemala')} is the only one with vertical bands, sky blue, white and sky blue,
and a quetzal, the national bird, on its coat of arms. ${c('CR', 'Costa Rica')} is set apart by colour: it added
a broad red stripe across the middle in 1848, so it reads blue, white, red, white, blue.</p>
<p>The other three have horizontal bands of blue, white and blue. ${c('HN', 'Honduras')} has five blue stars in an
X across the white band, one for each member of the old federation. ${c('NI', 'Nicaragua')} and
${c('SV', 'El Salvador')} both carry a coat of arms built around a triangle containing five volcanoes, which is
the hardest detail in this region. Look at what surrounds the triangle. Nicaragua's sits inside a ring of gold
lettering; El Salvador's is framed by national flags and a laurel wreath. El
Salvador's civil flag replaces the arms with its motto in gold, which is easier still. Nicaragua's flag is 3:5
and Honduras's 1:2.</p>
<p>Shades in this family move with politics. Honduras flew its flag in turquoise from 2022 and went back to navy
blue in January 2026 (${news('honduras-2026', 'the story is in Flag News')}), so both versions appear in
photos from the last few years.</p>

<h2>Six more pairs in brief</h2>
<ul>
<li><b>${c('BE', 'Belgium')} and ${c('DE', 'Germany')}.</b> Both use black, red and gold, but Belgium's bands are
vertical with yellow in the middle, while Germany's are horizontal with red in the middle.</li>
<li><b>${c('AT', 'Austria')} and ${c('LV', 'Latvia')}.</b> Red, white, red in horizontal bands. Austria's bands are
equal and its red bright; Latvia's white band is half the height of each red one, and its red is a dark carmine.</li>
<li><b>${c('TR', 'Turkey')} and ${c('TN', 'Tunisia')}.</b> A crescent and star on red. On Turkey's flag they are
white and sit on the field, shifted towards the pole; on Tunisia's they are red, inside a white disc in the centre.</li>
<li><b>${c('JP', 'Japan')}, ${c('BD', 'Bangladesh')} and ${c('PW', 'Palau')}.</b> A disc on a plain field: red on
white for Japan, red on green for Bangladesh, yellow on light blue for Palau. Japan's disc is centred; the other
two are set slightly towards the hoist.</li>
<li><b>The ${c('US', 'United States')}, ${c('LR', 'Liberia')} and ${c('MY', 'Malaysia')}.</b> Count the stripes:
thirteen, eleven and fourteen. Liberia has a single white star in its canton, and Malaysia a yellow crescent and
fourteen-pointed star.</li>
<li><b>${c('LT', 'Lithuania')}, ${c('BO', 'Bolivia')} and ${c('GH', 'Ghana')}.</b> Horizontal yellow, green and red
from the top is Lithuania; red, yellow, green is Bolivia; red, gold, green with a black star is Ghana.</li>
</ul>

<h2>Making it stick</h2>
<p>Recognition comes from seeing lookalikes side by side many times, and a few of Globalio's games are built for it. In ${g('lookalikes')} you get a country's name and four flags, and every wrong option is a real lookalike of the
answer, so each round comes down to a band order, a star or a shade. The ${g('reversequiz')} works the same way
over ten questions, filling its wrong options with lookalikes and neighbours where it can. ${g('flags')}, the
main study mode, draws its wrong answers from each flag's most confusable partners and shows a note on how to tell
them apart whenever you slip. For the smallest details, ${g('spoterror')} and ${g('forgery')} doctor real flags
and ask you to catch the change.</p>
<p>Every country page also has an "Easily confused with" section. If you are working through every flag in the world rather than just the tricky ones,
${gd('learn-every-flag', 'the study plan in our guide to learning every flag')} puts these families at the right
point in the process.</p>
`,
}
