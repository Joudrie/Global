// Flag guide: a study plan for learning every flag. See scripts/flag-guides.mjs.
// Game behaviour described here comes from scripts/game-guides.mjs and the
// game code: keep it in step if a game changes.
export default {
  slug: 'learn-every-flag',
  title: 'How to learn every flag in the world: a study plan',
  crumb: 'Learn every flag',
  description: 'A practical plan for learning all 197 national flags: start small, learn families and lookalike pairs, practise recall, space your reviews, and test yourself.',
  summary: 'Learning all 197 national flags is less daunting than it looks. This plan breaks it into stages, from a first small region to colour families, lookalike pairs, drawing flags from memory and a final one-life test, with short daily sessions spaced so the flags stay learned, and the Globalio games that train each step.',
  published: '2026-12-06',
  practise: 'flashcards',
  related: [],
  body: ({ c, g, gd, flags }) => `
<p class="lead">Two hundred flags sounds like a lot to memorise. In practice it is less than it looks. Most flags
belong to a dozen or so families that share colours or layouts, a few dozen are tricky lookalikes, and the rest are
distinctive enough to stick after a handful of sightings. With ten or fifteen minutes a day and a sensible order, all
197 national flags are well within reach, and they can stay learned for good.</p>

<p>This guide sets out a plan in stages, explains the learning habits that make it work, and points to the Globalio
games that train each part. You can follow it in order or dip into the stage you need.</p>

<h2>Three habits that do most of the work</h2>
<p>Memory research has found a few habits that help with almost anything you want to remember, and they suit flags
especially well.</p>
<ul>
<li><b>Test yourself rather than rereading.</b> Trying to recall a name, even when you get it wrong, fixes it in memory
far better than looking at a list. Every quiz is a study session, not just a check.</li>
<li><b>Space it out.</b> A flag you review today, again in a couple of days, then after a week, then after a month,
lasts much longer than one you drill twenty times in an evening. Short daily sessions beat a weekend marathon.</li>
<li><b>Attach a reason.</b> A flag with a story is easier to hold than a pattern of colours. Knowing that
${c('HN', 'Honduras')} has five stars for the five members of the old Central American federation, or that
${c('CY', 'Cyprus')} shows the island in the colour of the copper it was famous for, gives your memory something to
grip.</li>
</ul>

<h2>Stage 1: finish something small</h2>
${flags(['AU', 'FJ', 'PG', 'KI', 'TO'])}
<p>Start with a region you can complete in a sitting or two. In Globalio's ${g('flags')}, the study mode that works
through every national flag, the six regions are Europe with 46 flags, Africa with 54, Asia with 33, the Americas
with 35, Oceania with 14 and the Middle East with 15. Oceania or the Middle East is the natural first step.</p>
<p>Look before you test. ${g('flashcards')} lets you pick a region and turn the cards one at a time, with no score and no
timer; the back of each card gives the country's name, a fact and a note on how to recognise it. Say the answer
before you turn the card. When most of them feel easy, switch to Flag Sets. Each flag comes up with four names to
choose from, and a wrong answer shows a note on how to tell the flag from the one you picked. A flag counts as
learned the first time you name it correctly, and learning every flag in a set earns its crown.</p>
<p>Finishing a region early matters more than it seems. It shows you the method works, and it gives you a base of
flags to compare new ones against.</p>

<h2>Stage 2: learn families, not lists</h2>
${flags(['DK', 'NO', 'GH', 'SN', 'JO', 'KW'])}
<p>Once you have a region, stop thinking in regions for a while and think in families. The five Nordic crosses are one
idea with five colourings. The Pan-Arab flags are variations on roughly two templates: black, white and green with red at the
hoist, and red, white and black with an emblem in the middle. The Pan-African flags mostly mix red, gold and green,
and the red, black and green of Kenya and Malawi form a second set. The flags of Central America share one blue and
white pattern, and Venezuela, Colombia and Ecuador another in yellow, blue and red.</p>
<p>Learning a family means learning its shared pattern once and then only the differences. The
${gd('flag-colour-families', 'guide to colour families')} explains where each one comes from, which gives you those
reasons to attach. ${g('flagfamilies')} turns it into a game: each round deals flags from two families, such as Nordic
crosses and Pan-African colours, without naming them, and you sort them into two groups. Working out the rule yourself
is exactly the kind of effort that makes it stick.</p>

<h2>Stage 3: master the lookalike pairs</h2>
${flags(['TD', 'RO', 'ID', 'MC', 'IE', 'CI'])}
<p>A few dozen flags cause most of the mistakes. Learn them as pairs and groups rather than one at a time: Chad and
Romania, Indonesia and Monaco, Ireland and Côte d'Ivoire, the Netherlands and Luxembourg, Slovakia and Slovenia,
Australia and New Zealand, Norway and Iceland, Senegal, Mali and Guinea, Qatar and Bahrain.</p>
<p>For each pair, fix one reference flag and learn the other as a difference from it. If you know the Dutch blue is
dark, the lighter one is Luxembourg. If you know Mali is plain, the one with a star is Senegal. If you know Ireland
starts with green at the pole, the one that starts with orange is Côte d'Ivoire. The
${gd('flags-that-look-alike', 'guide to lookalike flags')} goes through every common group and its deciding detail.</p>
<p>${g('lookalikes')} is the game for this stage: you are given a country's name and four flags that look almost the
same, and every wrong option is a real lookalike of the answer. The ${g('reversequiz')} shows a name and four flags
too, filling its wrong options with lookalikes and neighbours where it can. Both make you look at the deciding detail
rather than the overall impression.</p>

<h2>Stage 4: from recognising to remembering</h2>
<p>Choosing a flag from four options is recognition. Being able to picture it with nothing in front of you is recall,
and it is a stronger kind of knowing. Once the multiple-choice quizzes feel comfortable, add some recall practice.</p>
<p>In ${g('buildflag')} you get a country's name and a blank flag in its layout, and you paint each band from a palette
that includes decoy colours. It is a sharp test of band order: was Lithuania yellow, green and red, or the other way
round? ${g('sketchflag')} hands you a blank canvas and a country, and you draw its flag from memory before the real
one is laid over your sketch with a score. ${g('describeit')} works the other way, giving written clues one at a time,
starting with the colours, and asking you to name the flag in your head. ${g('geopaint')} narrows the focus to colour:
one part of a real flag is left blank, and you mix its shade with sliders.</p>
<p>These games are slower than the quizzes, and that is the point. A few rounds a week shows you which flags you only
recognise and which you truly know.</p>

<h2>Stage 5: test under pressure</h2>
<p>The last stage is a test that leaves nowhere to hide. ${g('gauntlet')} asks you to name every flag in a region, or
all 197, one after another from four choices, with one life: a single mistake ends the run. It keeps your best run for
each region and records the date you first clear one without a mistake. Because its wrong options are drawn from each
flag's most confusable partners, it finds exactly the flags you have not yet pinned down.</p>
<p>Use it as a check rather than as practice. Crown a region in Flag Sets, wait a few days, then try its Gauntlet. If
you fail, note the flag that stopped you, go back to it in Flashcards or Lookalikes, and try again another day. A
first pass of the Oceania or Middle East Gauntlet is a good milestone; the world run is long, and a calm pace serves
better than a fast one.</p>
<p>For speed, ${g('continentsort')} gives you sixty seconds to place as many flags as you can in their regions. For
deduction, ${g('flagle')} and ${g('flagdna')} hide a mystery flag and check each guess against its traits, such as
colours, stripes and symbols, which trains you to think about flags as combinations of features.</p>

<h2>Spacing your reviews</h2>
<p>Spaced repetition simply means coming back to each flag at growing intervals. Flag Sets records a flag as learned
the first time you name it and keeps it that way, so a crown tells you what you have learned, not what you still
remember. The reviews are up to you, and they need not be complicated.</p>
<ol>
<li>Keep a short list of the flags you miss, on paper or in your phone's notes.</li>
<li>The next day, start with that list: look each flag up in Flashcards or on its country page, then test yourself on
it.</li>
<li>Bring each one back after about three days, then after a week. When a flag survives a week, take it off the list.</li>
<li>Every couple of weeks, run a Gauntlet on a region you finished earlier, and add anything it catches back to the
list.</li>
</ol>
<p>The Daily Expedition on Globalio's Today screen fits neatly into this routine. It is a quiz of ten flags that counts
once a day and keeps a streak going, so it gives you a reason to come back daily, and any flag you miss there goes
on your list.</p>

<h2>A sample week</h2>
<p>Here is what the plan might look like in a week where you are working on Europe and revising Oceania, at about
fifteen minutes a day.</p>
<ul>
<li><b>Monday.</b> Flashcards for ten new European flags, then Flag Sets on Europe until those ten are learned.</li>
<li><b>Tuesday.</b> Yesterday's misses first, then the Daily Expedition, then ten more European flags.</li>
<li><b>Wednesday.</b> A round of Flag Families, then Lookalikes, paying attention to the tricolours of central Europe.</li>
<li><b>Thursday.</b> Build the Flag or Sketch the Flag for the European flags learned this week.</li>
<li><b>Friday.</b> The miss list, then ten more new flags.</li>
<li><b>Saturday.</b> The Oceania Gauntlet as a check on last week's work.</li>
<li><b>Sunday.</b> A day off, or a game just for fun.</li>
</ul>

<h2>Beyond the 197</h2>
<p>Once the national flags are solid, there is plenty further to go. ${g('challenge')} works through the flags of
states, provinces and regions country by country, and ${g('substumper')} and ${g('provinceroulette')} quiz you on them
from different angles. ${g('historical')} covers the flags of states that no longer exist, and ${g('identity')} pride,
ethnic, separatist and micronation flags. The same method applies to all of them: start small, group by family, learn
the lookalikes as pairs, and space your reviews.</p>
<p>Whatever you are learning, the country pages and the ${gd('symbols-on-flags', 'guide to symbols on flags')} are good
places to find the stories that make each flag memorable. A flag you understand is one you are unlikely to forget.</p>
`,
}
