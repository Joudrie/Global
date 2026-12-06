// Flag guide: how and why national flags change. See scripts/flag-guides.mjs.
export default {
  slug: 'why-flags-change',
  title: 'Flags that changed: how and why national flags change',
  crumb: 'Why flags change',
  description: 'Independence, revolution, reconciliation, unification: how national flags change, told through Libya, Rwanda, South Africa, Myanmar, Syria and other cases.',
  summary: 'National flags change rarely, and almost always at a turning point. This guide sorts the changes of the last century into their causes, from independence and revolution to reconciliation, new constitutions, unions and break-ups, with the stories of Libya, South Africa, Rwanda, Myanmar, Afghanistan, Syria and others.',
  published: '2026-12-06',
  practise: 'timeline',
  related: ['LY', 'ZA', 'RW', 'MM', 'AF', 'SY', 'IQ', 'DE', 'YE', 'CZ', 'KG', 'GH'],
  body: ({ c, g, gd, hist, news, flags }) => `
<p class="lead">Most national flags outlive the people who designed them. When one does change, it is rarely a
matter of taste. A new flag usually marks a break: a country becoming independent, a government falling, a war
ending, two states joining or one splitting apart. Reading a country's flag history is a short way of reading its
political history.</p>

<p>This guide groups the changes of roughly the last hundred years by their causes, with well-documented cases for
each. The full sequence of flags for every country is on its page in Globalio's archive, and the states that no
longer exist at all are in the ${'<a href="/historical/">historical flags archive</a>'}.</p>

<h2>Independence</h2>
${flags([{ code: 'GH', year: 1877, label: 'Gold Coast, 1877–1957' }, { code: 'GH', year: 1957, label: 'Ghana, 1957–1964' }, { code: 'MM', year: 1948, label: 'Burma, 1948–1974' }])}
<p>The commonest reason for a new national flag in the 20th century was the end of empire. Colonies generally flew
the flag of the ruling power, or a version of it: British colonies often used a blue ensign with the Union Jack in
the corner and a colonial badge on the fly. Independence called for something that belonged to the new state.</p>
<p>When the Gold Coast became ${c('GH', 'Ghana')} on 6 March 1957, its blue ensign gave way to red, gold and green with
a black star, designed by Theodosia Okoh. Burma, today ${c('MM', 'Myanmar')}, became independent on 4 January 1948
with a red flag carrying a blue canton and white stars. Around 1960 dozens of African countries raised their first
flags within a few years of each other, many of them in the Pan-African colours, so a single decade produced a
large share of the flags in use today.</p>
<p>Independence flags often carry a story about the struggle that won it. Kenya's flag places a Maasai shield and
spears at its centre for the defence of freedom; Mozambique's still shows a rifle, a choice that some
Mozambicans now question.</p>

<h2>Revolution and regime change</h2>
${flags([{ code: 'LY', year: 1951, label: 'Libya, 1951–1969' }, { code: 'LY', year: 1977, label: 'Libya, 1977–2011' }, 'LY'])}
<p>A government that takes power by force often wants a flag that breaks with the old order, and a government that
falls often takes its flag with it.</p>
<p>${c('LY', 'Libya')} shows a full cycle. At independence in 1951 the kingdom of Idris I adopted red, black and green
bands with a white crescent and star, drawn from the banner of the Senussi order. After Muammar Gaddafi overthrew the
monarchy in 1969, Libya went through several flags, including one with a golden hawk, and from 1977 used a plain
green field, the only national flag of a single colour. During the uprising of 2011 the opposition raised the
independence flag again, first in Benghazi, and after Gaddafi's fall it became the national flag once more.</p>
<p>${c('RU', 'Russia')} followed a similar arc. Its white, blue and red tricolour gave way after the revolution of 1917
to the ${hist('soviet-union', 'red flag of the Soviet Union')}, then returned in August 1991, after a failed coup
attempt against the Soviet government. ${c('GH', 'Ghana')} offers a smaller example: between 1964 and 1966 its middle
band was white, the colour of Kwame Nkrumah's ruling party, and the gold returned after he was overthrown.</p>
<p>${c('IQ', 'Iraq')} changed its flag in steps rather than all at once. It adopted red, white and black with three
green stars in 1963, added the words Allahu Akbar in 1991, and removed the stars in 2008, a change meant to separate
the flag from the Ba'ath Party, which had ruled under Saddam Hussein.</p>

<h2>When two flags are in use</h2>
${flags([{ code: 'AF', year: 2004, label: 'Afghanistan, 2004–2021 tricolour' }, { code: 'AF', year: 2021, label: 'Afghanistan, Taliban flag since 2021' }, { code: 'SY', year: 1980, label: 'Syria, 1980–2024' }, 'SY'])}
<p>Sometimes a change is not accepted by everyone, and two flags are flown at once. ${c('AF', 'Afghanistan')} changed its
flag with almost every change of government in the 20th century, under the monarchy, the republic of 1973, the
communist governments after 1978, the mujahideen government of the 1990s and the first Taliban government. From
2004 the black, red and green tricolour with a white emblem was the flag of the Islamic Republic. Since the Taliban
returned to power in August 2021, their white flag with the Shahada written in black has flown inside the country.
The tricolour is still widely flown by Afghans abroad, and it is still used at the United Nations and at the
Olympic Games. Globalio shows both, because both are in use.</p>
<p>${c('SY', 'Syria')} went through a similar division and then a resolution. From 1980 its flag was red, white and black
with two green stars. When the uprising began in 2011, the opposition revived the green, white and black flag with
three red stars that Syria had used at independence. After the government of Bashar al-Assad fell on
8 December 2024, that flag came into general use, and a constitutional declaration on 13 March 2025 made it the
national flag (${news('syria-2025', 'the details are in Flag News')}).</p>

<h2>A fresh start after conflict</h2>
${flags([{ code: 'RW', year: 1961, label: 'Rwanda, 1961–2001' }, 'RW', 'ZA'])}
<p>A few flags have been changed not because a regime fell but because a society decided its old symbol could no
longer represent everyone.</p>
<p>From 1928 to 1994 ${c('ZA', 'South Africa')} flew an orange, white and blue flag with three small flags in the centre,
associated with the apartheid era. As the country prepared for its first democratic elections, a public competition
failed to produce a suitable design, and the State Herald, Frederick Brownell, designed a new flag in a few weeks. It
was first raised on 27 April 1994, the day of the elections, now marked as Freedom Day. It was intended as an interim
flag, but it proved popular and became permanent under the constitution of 1996.</p>
<p>${c('RW', 'Rwanda')} became independent in 1962 with a red, yellow and green tricolour marked with a black R, which
told it apart from Guinea's. After the genocide against the Tutsi in 1994, the government decided that the flag of
the regime that had carried out the killings could no longer serve as a national symbol. A new flag, designed by
Alphonse Kirimobenecyo, was adopted on 25 October 2001, along with a new anthem and coat of arms. It deliberately
avoids red, which many associated with bloodshed, and uses sky blue, yellow and green with a golden sun.</p>

<h2>A new constitution</h2>
${flags([{ code: 'MM', year: 1974, label: 'Burma, 1974–2010' }, 'MM'])}
<p>Some changes come with a rewrite of the state's basic law. ${c('MM', 'Myanmar')}'s first flag was redesigned in 1974,
under the socialist government of Ne Win, with a cogwheel and rice in the canton surrounded by fourteen stars. The
constitution approved in 2008, drawn up under the then military government, provided for a new flag. The yellow,
green and red tricolour with a large white star was raised on 21 October 2010, shortly before elections, and the
old flags were lowered and retired. It has remained the official flag through the civilian-led government that
followed the 2015 elections and the military's seizure of power in 2021.</p>

<h2>Unions and break-ups</h2>
${flags([{ code: 'DE', year: 1949, label: 'West Germany, 1949–1990' }, { hist: 'east-germany', label: 'East Germany, 1959–1990' }, { code: 'YE', year: 1962, label: 'North Yemen, 1962–1990' }, 'YE'])}
<p>When states merge, they need a flag that does not look like a takeover. When ${c('DE', 'Germany')} reunified in 1990,
it kept the plain black, red and gold of West Germany; ${hist('east-germany', 'East Germany')}'s flag had the same
bands with a hammer and compass emblem, which disappeared with the state. ${c('YE', 'Yemen')} took the opposite
approach at its unification in 1990: North Yemen had used red, white and black with a green star, South Yemen the
same colours with a blue triangle and a red star, and the united republic dropped both emblems and kept only the
shared bands. The ${hist('uar', 'United Arab Republic')} of Egypt and Syria, from 1958 to 1961, gave both countries
a flag with two green stars, one for each partner.</p>
<p>Break-ups can be quieter. When ${hist('czechoslovakia', 'Czechoslovakia')} divided at the start of 1993, the
${c('CZ', 'Czech Republic')} kept the Czechoslovak flag with its blue triangle, while ${c('SK', 'Slovakia')} adopted its own
white, blue and red tricolour with its coat of arms. The end of the Soviet Union in 1991 left fifteen independent
states, each needing a flag of its own. Several new states, including ${c('EE', 'Estonia')}, ${c('LV', 'Latvia')} and ${c('LT', 'Lithuania')},
brought back the flags they had flown between the world wars, before Soviet rule.</p>

<h2>Small changes</h2>
${flags([{ code: 'KG', year: 1992, label: 'Kyrgyzstan, 1992–2023' }, 'KG'])}
<p>Not every change is a revolution. Flags are also adjusted, sometimes for practical reasons and sometimes for
symbolic ones, and these smaller changes are easy to miss.</p>
<ul>
<li>In December 2023 ${c('KG', 'Kyrgyzstan')} straightened the wavy rays of the sun on its flag, after lawmakers said the
old rays made the sun look like a sunflower, a word with an unflattering second meaning in Kyrgyz
(${news('kyrgyzstan-2023', 'Flag News has the story')}).</li>
<li>${c('HN', 'Honduras')} switched its blue to turquoise in 2022 and back to navy in 2026, following a change of
government each time.</li>
<li>In 2006 ${c('VE', 'Venezuela')} added an eighth star and arranged the stars in an arc, a change that was
controversial at the time.</li>
<li>In 2026 ${c('KP', 'North Korea')}'s revised constitution made its flag shorter, the first change to its shape since
1948 (${news('north-korea-2026', 'reported in Flag News')}).</li>
</ul>
<p>Proposed changes do not always succeed. ${c('NZ', 'New Zealand')} held two referendums in 2015 and 2016 and voted to keep
its flag, and several American states have weighed redesigns with different results, as the
${gd('flag-design-principles', 'guide to flag design')} describes.</p>

<h2>What stays the same</h2>
<p>Looking across all these cases, it is striking how often a new flag reaches back rather than forward. Libya and
Syria restored their independence flags; Russia restored the tricolour; the Baltic states revived their interwar
flags; Ghana returned to its original gold. A flag that has been banned or replaced can become the symbol of
opposition, ready to return when the government that dropped it falls. Colours also tend to survive even when the
design changes: Afghanistan's black, red and green have run through most of its flags since the late 1920s, and
Iraq kept its colours through every change after 1963.</p>
<p>That continuity is one reason historical flags are worth learning. A flag you recognise from a photograph can
date it, sometimes to within a few years.</p>

<h2>Exploring flag history on Globalio</h2>
<p>Every country page ends with that country's full flag history, newest first, with a note on each flag, and links
to the historical states that once covered its land. ${news('afghanistan-2021', 'Flag News')} records recent changes as
they happen, with sources. Several games are built on flag history: ${g('timeline')} asks you to put a country's flags
in order, ${g('lineage')} shows an old flag and asks which modern country it led to, ${g('deadoralive')} asks whether a
flag is still flown or has vanished, and ${g('historical')} tests you on the flags of states that no longer exist.</p>
`,
}
