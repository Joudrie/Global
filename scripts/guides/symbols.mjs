// Flag guide: what the symbols on flags stand for. See scripts/flag-guides.mjs.
export default {
  slug: 'symbols-on-flags',
  title: 'Symbols on flags explained: stars, crescents, suns, crosses and more',
  crumb: 'Symbols on flags',
  description: 'What the stars, crescents, suns, crosses, eagles, lions, weapons, plants and maps on national flags stand for, and which meanings are official.',
  summary: 'Stars, crescents, suns, crosses, eagles, dragons, rifles, cedars and even maps: what the symbols on national flags stand for, flag by flag, with a clear line between the meanings set down in law and the popular readings that grow up around them.',
  published: '2026-12-06',
  practise: 'symbolhunt',
  related: ['BR', 'CN', 'TR', 'PK', 'AR', 'PH', 'GR', 'MX', 'AL', 'BT', 'LK', 'MZ', 'LB', 'CY', 'XK', 'KH'],
  body: ({ c, g, gd, flags }) => `
<p class="lead">By the count Globalio uses on its country pages, 104 of the 197 national flags carry a star, a crescent
or an emblem, and stars alone appear on 67. A symbol is the densest part of a flag. It is where a country says, in one image,
what it believes about itself, and it is often the quickest way to tell one flag from another.</p>

<h2>Official meanings and popular readings</h2>
<p>Before looking at the symbols themselves, it helps to separate two kinds of meaning. Some are official: written
into a constitution or a flag law, or set out by the people who designed the flag at the time. Others are popular:
explanations that grew up later, sometimes centuries later, and are repeated so often that they feel official.</p>
<p>Both are worth knowing, but they should not be confused. ${c('NP', 'Nepal\'s')} moon and sun officially
express the hope that the nation will last as long as they do; the idea that its two peaks stand for the
Himalayas, or for Hinduism and Buddhism, is a popular reading. ${c('GR', 'Greece\'s')} nine stripes are widely said
to match the nine syllables of the independence motto Eleftheria i Thanatos, Freedom or Death, but that is tradition
rather than law. ${c('CA', 'Canada\'s')} maple leaf has eleven points, a number chosen for the design rather than for
any meaning. Throughout this guide, a meaning is called official only where it is.</p>

<h2>Stars</h2>
${flags(['US', 'BR', 'CN', 'VN', 'GH'])}
<p>Stars are the commonest symbol on national flags, and they usually count something or stand for an ideal.</p>
<p>Counting stars are the easiest to read. The ${c('US', 'United States')} has fifty, one for each state, and
${c('HN', 'Honduras')} five, for the members of the old Central American federation. ${c('XK', 'Kosovo\'s')} six white
stars represent its main ethnic communities. ${c('BR', 'Brazil')} goes furthest: its 27 stars each stand for a state
or the Federal District, and they are drawn in the positions of real stars in the sky, including the Southern Cross,
Scorpius and Canis Major. The single star above the motto band, Spica, represents the state of Pará.</p>
<p>Ideal stars carry a political or moral meaning instead. On ${c('CN', 'China\'s')} flag the large star represents the
Communist Party and the four smaller ones the four social classes described by Mao Zedong; each small star is turned
to point at the large one. ${c('VN', 'Vietnam\'s')} single yellow star officially stands for the unity of workers,
peasants, intellectuals, youth and soldiers. ${c('GH', 'Ghana\'s')} black star, set out by its designer Theodosia Okoh,
stands for African freedom and unity, and recalls the Black Star Line, the shipping company of the activist Marcus
Garvey.</p>
<p>Some stars are constellations. The Southern Cross appears on the flags of ${c('AU', 'Australia')},
${c('NZ', 'New Zealand')}, ${c('PG', 'Papua New Guinea')} and ${c('WS', 'Samoa')}, a way of saying where in the world
these countries are.</p>

<h2>Crescents</h2>
${flags(['TR', 'PK', 'SG', 'MY', 'TN'])}
<p>The crescent, usually paired with a star, is widely seen as a symbol of Islam, and on many flags that reading is
intended. Its history on flags runs largely through the Ottoman Empire, which used the crescent and star for centuries
before ${c('TR', 'Turkey\'s')} flag was standardised. A well-known legend says the design came from the reflection of
the moon and a star in pools of blood after a battle, but different versions name different battles, and historians
treat it as legend.</p>
<p>${c('PK', 'Pakistan\'s')} meanings were set out when the flag was adopted: the crescent stands for progress and the
star for light and knowledge, while the green field represents the Muslim majority and the white band at the hoist
the religious minorities. ${c('SG', 'Singapore')} shows that a crescent does not always point to religion. Its crescent
officially stands for a young nation on the rise, and its five stars for the ideals of democracy, peace, progress,
justice and equality, chosen to speak to all of the country's communities.</p>

<h2>Suns</h2>
${flags(['JP', 'AR', 'PH', 'KZ', 'RW'])}
<p>The sun appears on flags across every continent, usually as a sign of a new beginning or of national
identity.</p>
<p>${c('JP', 'Japan\'s')} red disc is the sun itself, central to Japanese tradition, where the imperial family traces its
ancestry to the sun goddess Amaterasu. The Sun of May on the flags of ${c('AR', 'Argentina')} and ${c('UY', 'Uruguay')},
drawn with a face, recalls the sun said to have broken through the clouds on 25 May 1810, when the first independent
government was formed in Buenos Aires; it is also linked to Inti, the Inca sun god. The ${c('PH', 'Philippines')}
gives its sun eight rays, one for each of the first provinces that rose against Spain in 1896. ${c('KZ', 'Kazakhstan\'s')}
golden sun has 32 rays and stands for life and abundance, and ${c('RW', 'Rwanda\'s')} has 24, for enlightenment.</p>
<p>Rays are a good place to see the line between official and popular. ${c('MW', 'Malawi\'s')} rising sun is officially
the dawn of hope and freedom for Africa; the story that its 31 rays mark Malawi as the 31st African country to become
independent is a popular explanation, widely repeated but not part of the official definition.</p>

<h2>Crosses</h2>
${flags(['CH', 'GB', 'GR', 'GE', 'DO'])}
<p>Crosses on flags are almost always Christian in origin, even where the flag is now seen as purely national.</p>
<p>The ${c('GB', 'Union Flag')} is three crosses layered together: St George's for England, St Andrew's saltire for
Scotland and St Patrick's saltire for Ireland. ${c('GE', 'Georgia')} shows the large red cross of St George, its patron
saint, with four smaller Bolnisi crosses, an old Georgian Christian design; the idea that the four stand for the
Gospels is a popular reading. Greece's white cross represents Greek Orthodox Christianity, which played a central role
in Greek identity under Ottoman rule. ${c('DO', 'The Dominican Republic')} places a white cross across its flag and an
open Bible in its coat of arms.</p>
<p>The Nordic cross of ${c('DK', 'Denmark')}, ${c('SE', 'Sweden')}, ${c('NO', 'Norway')}, ${c('FI', 'Finland')} and
${c('IS', 'Iceland')} began as a Christian banner, though today it reads mainly as a sign of Nordic kinship. The
${gd('flag-colour-families', 'guide to colour families')} follows how it spread.</p>

<h2>Eagles, lions and dragons</h2>
${flags(['AL', 'MX', 'EG', 'LK', 'BT'])}
<p>Animals on flags usually come from heraldry or legend, and they tend to stand for strength, sovereignty or a
founding story.</p>
<p>The double-headed eagle, inherited from the Byzantine tradition, appears on the flags of ${c('AL', 'Albania')},
${c('RS', 'Serbia')} and ${c('ME', 'Montenegro')}. Albania's black eagle was used by Skanderbeg, the 15th-century leader
of resistance to the Ottomans; its two heads are often said to look east and west. ${c('MX', 'Mexico\'s')} eagle,
perched on a cactus with a snake in its beak, shows the sign by which, according to tradition, the Mexica knew where to
found Tenochtitlan, on the site of today's Mexico City. ${c('EG', 'Egypt\'s')} golden Eagle of Saladin is associated with
the 12th-century sultan and became a symbol of Arab nationalism. ${c('ZM', 'Zambia')} uses an African fish eagle, and
${c('KZ', 'Kazakhstan')} an eagle flying beneath its sun.</p>
<p>${c('LK', 'Sri Lanka\'s')} golden lion holds a sword, the kastane, and officially represents the Sinhalese people and the
strength of the nation; the four bo leaves around it stand for Buddhist virtues, and the green and orange stripes at the
hoist for the Muslim and Tamil communities. ${c('BT', 'Bhutan\'s')} white dragon, the Druk that gives the country its own
name, lies along the line between a yellow half for the king's secular authority and an orange half for the Buddhist
tradition, showing that the country rests on both.</p>
<p>Birds that are not eagles appear too: the grey crowned crane of ${c('UG', 'Uganda')}, the bird of paradise of
${c('PG', 'Papua New Guinea')}, the Sisserou parrot of ${c('DM', 'Dominica')} and the frigatebird of ${c('KI', 'Kiribati')}.
Each is a real local species, chosen to say something about the land or the people.</p>

<h2>Weapons</h2>
${flags(['MZ', 'KE', 'SZ', 'SA', 'OM'])}
<p>Weapons on flags generally stand for defence of the country or of its independence, and most belong to a specific
history.</p>
<p>${c('MZ', 'Mozambique\'s')} flag shows an AK-47 rifle with a bayonet crossed with a hoe on an open book. Officially the
book stands for education, the hoe for agriculture and the rifle for defence and vigilance; because of the rifle, the
flag is debated inside the country. ${c('KE', 'Kenya\'s')} Maasai shield and two crossed spears represent the defence of
freedom, and on the flag they stand for all Kenyans, not one group. ${c('SZ', 'Eswatini')} lays a Swazi warrior's
ox-hide shield across its flag, with two spears and a staff behind it. ${c('SA', 'Saudi Arabia\'s')} sword stands for
justice and the strength of the state, and ${c('OM', 'Oman\'s')} emblem of a curved khanjar dagger over two crossed swords
is the symbol of the ruling dynasty. ${c('AO', 'Angola')} combines a machete, for peasants and the armed struggle, with a
half cogwheel for industrial workers.</p>

<h2>Plants</h2>
${flags(['CA', 'LB', 'ER'])}
<p>Plants are rarer than animals, and they usually stand for the land itself or for peace.</p>
<p>The maple leaf had been a Canadian symbol for a century before it went on the flag in 1965, used by soldiers, sports
teams and on coins. ${c('LB', 'Lebanon\'s')} cedar is officially a symbol of holiness, eternity, peace and tolerance, and
recalls the cedar forests that once covered its mountains; it was chosen as a symbol all of the country's religious
communities could share. Olive branches mean peace almost everywhere they appear. ${c('ER', 'Eritrea\'s')} gold olive
emblem has thirty leaves, one for each year of its war of independence, which joins a hope for peace to a memorial of
the war. Mexico frames its eagle with branches of oak and laurel, for strength and victory.</p>

<h2>Maps and buildings</h2>
${flags(['CY', 'XK', 'KH'])}
<p>Only two national flags show a map. ${c('CY', 'Cyprus')} puts the island's outline in copper-orange above two olive
branches, and ${c('XK', 'Kosovo')} shows its territory in gold under an arc of six stars. Both maps were chosen for the
same reason: in places where communities disagree about national identity, the land itself is a symbol no group can
claim alone.</p>
<p>${c('KH', 'Cambodia')} is the best-known flag with a building, the temple of Angkor Wat, the greatest monument of the
Khmer Empire. The white temple stands for religion in the national motto Nation, Religion, King, with blue for the
monarchy and red for the nation.</p>

<h2>Reading a symbol you don't know</h2>
<p>Faced with an unfamiliar emblem, a few questions get you most of the way. Is it counting something? Stars and
stripes often are. Does it come from the coat of arms? Many central emblems are simplified arms, so the country's
heraldry explains them. Is it a local species, place or building? Then it probably says "this is our land". Is it a
weapon or a tool? Then it most likely refers to the struggle for independence or to the people's work.</p>
<p>Every country page on Globalio explains its flag's symbols and says which meanings are official and which are
popular. To practise, ${g('symbolhunt')} names a symbol, such as a sun, a bird or a crescent, and asks you to find every
flag in a grid that carries it, and ${g('flagdna')} and ${g('flagle')} both check your guesses against traits like stars,
crescents and emblems. If you are designing a flag of your own, the ${gd('flag-design-principles', 'guide to flag design')}
explains why one strong symbol usually works better than several.</p>
`,
}
