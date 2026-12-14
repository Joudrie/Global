# Portuguese glossary (Globalio em português)

Every game name, recurring term and style decision for Brazilian
Portuguese. The seven translators of the parts (`pt/games-a.ts` …
`games-e.ts`, `pt/facts.ts`, `pt/content.ts`) follow it exactly; add to it
whenever you name something new and tell the others. The strings themselves
live in `pt.ts` and `pt/*.ts`. German's and Spanish's decisions are in
`glossary-de.md` and `glossary-es.md`: every term decided there has its
Portuguese here.

## Style

- **Brazilian Portuguese.** Write what a player in São Paulo, Recife or
  Porto Alegre reads without noticing it was translated. Players in Portugal,
  Angola and Mozambique read Brazilian Portuguese every day (apps, games,
  video); a phrase only Portugal uses is the one thing to avoid.
- **você** for the player, always: casual and friendly, as in a game. Its
  forms all the way through: "seu", "sua", "para você", "com você". Never
  **tu** or its forms (tens, fazes, teu, tua, contigo), and no "te" next to
  "você": "{n} jogos esperam por você", not "te esperam".
- **Imperatives in the você form**, as Brazilian games and apps write them:
  "Toque", "Escolha", "Adivinhe", "Deslize", "Digite", "Arraste", "Jogue",
  "Veja", "Descubra", "Ache", "Monte". Never the tu imperative ("Toca",
  "Escolhe", "Adivinha") nor the formal "o senhor".
- **vocês** for more than one person ("Quando a pessoa aceitar, vocês vão
  poder ver…"). Never **vós**.
- **Pronouns where Brazilians put them**: before the verb in a sentence
  ("Você se cadastra", "Ela se chama…"); a short casual phrase may start with
  one ("Me surpreenda", "Me localizando"). In a full sentence that starts
  with the verb, attach it ("Guarde-o em um lugar seguro") or rephrase.
- **Brazilian words, not Portugal's**: tela (not ecrã), celular (telemóvel),
  usuário (utilizador), compartilhar (partilhar), baixar (descarregar),
  arquivo (ficheiro), salvar (gravar, guardar in the sense of save), time or
  seleção (equipa), registro (registo), contato (contacto), fato (facto),
  ótimo (óptimo), selecionar (seleccionar), mouse (rato), tocar (carregar
  em), clicar, ônibus, trem, gol, legal (fixe). A device is "dispositivo";
  "celular" or "computador" only where that very thing is meant ("no
  celular, no tablet e no computador").
- **Loanwords Brazilians use**: e-mail, link, login, backup, app, site,
  quiz (quizzes), design (designs), bio, print (a screenshot: "tire um
  print"), ranking, slide, beta. Not "online/offline" in sentences: "sem
  conexão".
- Short and natural over literal. Portuguese runs about 20–30% longer than
  English; buttons, tabs and tile subtitles have little room. Prefer the short
  natural phrase ("Jogar", "Próximo", "Pronto", "Jogar de novo") and check at
  320px.
- **Sentence case** everywhere, as Portuguese writes it: only the first word
  and proper names take a capital ("Bandeiras históricas", "Mapa de
  fronteiras", "Jogo diário"). Never English Title Case.
- **Gender**: the generic masculine for people ("jogador", "amigo",
  "explorador", "apoiador"), no "@", "x" or "e" endings. Where a neutral
  phrase is just as short, use it ("Boas-vindas ao Globalio", "Pediu sua
  amizade", "a pessoa", "qualquer pessoa"). A flag is feminine: "a
  bandeira", so "rara", "falsificada", "sua campeã", "a intrusa",
  "desbloqueada". An achievement is "a conquista" (feminine too).
- **Globalio and the games are masculine** ("o Globalio", "no Flagle", "do
  Connections", "o Codex"), as a game ("o jogo") is. A heading or a name on
  its own takes no article ("Globalio em português").

## Typography

- **Quotes: “…”** (curly double quotes), with ‘…’ inside them. Never
  straight "…" in shown text, and not «…» (Portugal's).
- **Ellipsis with no space**: "Carregando…", "Busque um jogo…".
- **Percent with no space**, as Brazil writes it and `Intl` (pt) formats it:
  "39%" (`"{pct}%"`).
- **Points with a non-breaking space**: "1.240 pts" (`"{n} pts"`), so a
  line never breaks between the number and its unit.
- **Numbers come from `num()`**, never typed into a translation: pt-BR
  writes "5.000" and "3,5" (pt-PT "5000"). A round number fixed in the text
  is written in words where Brazilians would: "mais de 5 mil bandeiras",
  "2 milhões"; otherwise as Brazil writes it ("1.500").
- **Dates come from `localDate()`** and the like: "1 de dezembro de 2026",
  "30 de nov. de 2026". Months and weekdays are lower case.
- **Abbreviations**: "EUA" (os Estados Unidos), "ex.:" (por exemplo),
  "D.C.", "min" (minutos), "h" (horas: "às 14h"), "US$ 2" (with a space),
  "nº".
- A colon before a list or an explanation, a dash only for a real aside:
  the English "—" usually becomes a colon or a comma ("Feito por hoje: volte
  amanhã").
- Language names, demonyms, months and weekdays are lower case: "alemão",
  "português", "os franceses", "dezembro", "segunda-feira".
- **estado, país, rei, papa** are lower case in running text ("os estados
  do Brasil", "estados desaparecidos"), as the Acordo Ortográfico allows; a
  proper name keeps its capitals ("Estados Unidos", "Reino Unido", "Cidade
  do Vaticano").
- **Spelling: the Acordo Ortográfico de 1990, as Brazil applies it** (VOLP
  of the Academia Brasileira de Letras): "ideia", "heroico", "voo",
  "Coreia", "Eritreia"; "frequente" (no trema); Brazil's accents where they
  differ from Portugal's ("Antônio", "econômico", "Polônia", "Mônaco",
  "fenômeno", "gênero", "Irã", "Quênia").

## Names: translate or keep?

Rule (as in German and Spanish): names that describe what something is are
translated; coined brand names and names of puzzle formats are kept. Brand
names still get an entry (mapping to themselves) so every decision is visible
in the dictionary.

### Kept (brand names)

| English | Portuguese |
| --- | --- |
| Globalio | Globalio ("o Globalio") |
| Flagle | Flagle ("o Flagle") |
| WordUp | WordUp |
| Crown & Succession | Crown & Succession |
| GeoPaint | GeoPaint |
| Connections | Connections (the puzzle format's own name; "o Connections") |
| Codex | Codex ("o Codex"; "códice" would read as a manuscript) |
| Mega Codex | Mega Codex |
| Atlas | Atlas |
| Silhouette | Silhouette |

### Translated

| English | Portuguese | Note |
| --- | --- | --- |
| Today / Play / Codex / You (tabs) | Hoje / Jogar / Codex / Perfil | "Você" reads oddly as a tab name |
| Settings | Configurações | |
| Flag of the Day | Bandeira do dia | |
| Daily Expedition | Expedição diária | |
| Daily Dig | Escavação diária | dig = cavar (the noun: escavação), fuel = combustível, Drill (the button) = Perfurar, leaderboard = ranking, Inner Core Club = Clube do Núcleo Interno (a club's name, so capitalised), Japan's prefectures = prefeituras; layers: terra, argila, arenito, rocha-mãe, manto, núcleo externo / interno |
| Daily Game (the daily quiz) | Jogo diário | |
| Quick Play | Partida rápida | |
| The Arcade | O fliperama | the Brazilian word for an arcade |
| The Vault | O cofre | |
| Daily rituals | Rituais diários | |
| Flag Studio | Estúdio de bandeiras | "o Estúdio de bandeiras" in a sentence |
| Flag Gacha | Gacha de bandeiras | "gacha" kept as the loanword it is; "o gacha" |
| Flag Sets | Conjuntos de bandeiras | one set: conjunto |
| Flashcards | Cartões de estudo | one card: cartão |
| Historical Flags | Bandeiras históricas | |
| Identity Flags | Bandeiras de identidade | |
| Province Roulette | Roleta de províncias | |
| Subdivision Stumper | Enigma das regiões | "subdivision" = região in player-facing text |
| Fun Fact | Curiosidade | the card's label "Did you know?" → “Você sabia?” |
| World Cup 2026 | Copa do Mundo 2026 | "a Copa"; team = seleção; host nation = país-sede |
| Flag News | Notícias de bandeiras | |
| Flag Fusion | Fusão de bandeiras | |
| The Crop | O recorte | |
| The Peel | Raspadinha | a scratch card; scratching = raspar |
| Tile Flipper | Mosaico | a tile = peça |
| Flag Identifier | Identificador de bandeiras | |
| Flag Map | Mapa de bandeiras | Modes: Fill = “Preencher”, Label = “Nomes”; views: Map = “Mapa”, Globe = “Globo”; county and town names stay as the Census writes them |
| Explore flags (Explore) | Explorar bandeiras | refer to it as “Explorar bandeiras” |
| Build the Flag | Monte a bandeira | |
| Sketch the Flag | Desenhe a bandeira | |
| Flag Outline | Contornos | |
| Frankenflag | Frankenbandeira | the pun works in Portuguese |
| Flag Bracket | Mata-mata de bandeiras | a knockout bracket, as Brazilian football says it; a round of it = fase |
| Tier List Maker | Ranking de bandeiras | tiers S–F keep their letters; a tier = nível |
| Odd One Out | O intruso | the odd flag: a intrusa |
| Lookalikes | Parecidas | |
| Flag DNA | DNA das bandeiras | |
| Flag Grid | Grade de bandeiras | a square = casa |
| Symbol Hunt | Caça aos símbolos | |
| Flag Families | Famílias de bandeiras | |
| Spot the Error | Ache o erro | a mistake found: encontrado |
| Flag Forgery | Falsificações | |
| Geography | Geografia | |
| Border Map | Mapa de fronteiras | |
| Border Path | Rota de fronteiras | |
| Continent Sort | Separe por continente | |
| Flag ID Challenge | Reconheça a bandeira | |
| Capital Cities | Capitais | |
| Abroad | Nomes estrangeiros | takes Portuguese answers: “Allemagne → Alemanha” (English still counts) |
| Countries Abroad / Cities Abroad | Países / Cidades (its switch) | |
| Native Names | Nomes originais | takes Portuguese answers: “Suomi → Finlândia” |
| Demonyms | Gentílicos | keeps the English words: it asks for the English demonym (“em inglês”), so its subtitle “Neapolitan or Nepalese?” stays English |
| Stat Clash | Duelo de números | |
| Pride Roulette | Roleta do Orgulho | Pride = Orgulho (capitalised, as the movement) |
| US City Flags | Bandeiras de cidades dos EUA | |
| Guess the Language | Adivinhe o idioma | "idioma", not "língua", in titles and buttons |
| Spoken Here | Fala-se aqui | |
| Whose Arms? | De quem é o brasão? | |
| Real or Bot | Real ou bot? | |
| Two Truths | Duas verdades | |
| Dead or Alive | Vivo ou morto | |
| Lineage | Linhagem | |
| Flag Timeline | Linha do tempo | |
| Gauntlet | Prova de fogo | |
| Challenge Mode | Modo especialista | |
| Capital Match | Pares de capitais | |
| Higher / Lower | Mais ou menos? | |
| Odd Border Out | Não é vizinho | |
| Describe-It | Ficha | |
| Atlas | Atlas | |
| Progress Map | Mapa de progresso | |
| Subdivision Stats | Estatísticas das regiões | |
| Quest log | Diário de missões | a quest = missão |
| Achievements | Conquistas | one: a conquista (feminine); the first one is “Primeira expedição” (shell) |
| badge | insígnia | "Insígnias fixadas" |
| streak | sequência; "{n}-day streak" → “{n} dias seguidos” | |
| pull (gacha) | giro / girar | "bonus pulls" → “giros extras”; "Pull now" → “Girar agora” |
| Back up / Restore | Fazer backup / Restaurar | the thing: o backup |
| Patch notes | Notas da versão | its tile's subtitle "What changed lately" → “O que mudou” (one line) |
| Supporter | Apoiador | |
| username | nome de usuário | |
| profile card | cartão de perfil | |
| design (Flag Studio) | design (o design, os designs) | "Choose from your designs" → “Escolher entre seus designs” |
| Daily Design Brief / brief | desafio de design | "Today's flag brief" → “Desafio de design de hoje” |
| publish | publicar | |
| Add friend (the button) | Adicionar amigo | the shell refers to it by this name |
| Report a translation | Relatar erro de tradução | |
| Report a flag mistake | Relatar erro em uma bandeira | |

Shelves on Play: Learn the World → Aprenda o mundo; One Glance → De
relance; Spot It → Olho vivo; Cartographer → Cartografia; Sharp Recall →
Memória afiada; Loremaster → Para especialistas; Challenge → Desafio; Beta
Sandbox → Área beta; Collection → Coleção; Daily Rituals → Rituais diários.

Explorer ranks (profile): Atlas Incarnate → Atlas em pessoa; Master
Cartographer → Mestre cartógrafo; Seasoned Navigator → Navegador experiente;
Wayfinder → Desbravador; Apprentice Cartographer → Aprendiz de cartógrafo;
Armchair Traveler → Viajante de sofá. The default name, Explorer →
Explorador.

Regions: Europe → Europa; Africa → África; Asia → Ásia; Americas →
Américas; Middle East → Oriente Médio (short: O. Médio); Oceania → Oceania;
World → Mundo. "the Middle East" as a heading → Oriente Médio, with no
article; in a sentence "no Oriente Médio", "nas Américas", "na Europa", "na
Oceania".

## Flag terms (vexillology)

| English | Portuguese | Note |
| --- | --- | --- |
| flag | bandeira | "pavilhão" only for a ship's flag |
| canton | cantão | the upper corner at the hoist |
| hoist (the side) | o lado do mastro; in a sentence "junto ao mastro" | "tralha" only in vexillological text |
| fly (the side) | a ponta livre ("o batente" only in vexillological text) | |
| field | campo; "pano" for the whole cloth | |
| charge | figura (heraldic); plain: símbolo, desenho | |
| emblem | emblema; brasão when it is one | |
| coat of arms | brasão (de armas) | “brasão ou emblema” when it may be either |
| national emblem, state emblem | brasão nacional | Brazil's own is "as Armas Nacionais"; say brasão |
| seal / Great Seal | selo / Grande Selo | |
| crest | timbre (heraldic); plain: brasão | |
| tricolour | tricolor ("uma bandeira tricolor"; "a tricolor") | |
| bicolour | bicolor | |
| stripe / band | faixa | horizontal or vertical; "listra" only for many thin ones ("as listras dos EUA") |
| horizontal / vertical | horizontal / vertical | "faixas horizontais" |
| Nordic cross | cruz nórdica | |
| saltire, diagonal cross | cruz de Santo André | always this, a cross in X whoever it belongs to (Escócia, Jamaica, Alabama); never "aspa" (in Brazil, a quotation mark) nor "cruz diagonal" |
| diagonal band | faixa diagonal | |
| diagonal split | dividida na diagonal | |
| star / crescent | estrela / crescente | "lua crescente" where the moon must be named |
| disc | disco | |
| triangle at the hoist, hoist triangle | triângulo junto ao mastro | |
| fimbriation | borda (fimbriação) | |
| swallowtail | rabo de andorinha | |
| pennant | flâmula | |
| ensign | bandeira, pavilhão | |
| ratio (proportions) | proporção | "2:3" stays |
| Union Jack | Union Jack | |
| vexillology / vexillologist | vexilologia / vexilologista | |
| subdivision | região (player-facing); subdivisão when precise | |
| subdivision flag | bandeira regional | |
| Subdivisions (a tab) | Regiões | |
| territory | território | |
| micronation | micronação | |
| pride flag | bandeira do Orgulho | |

Colours, lower case: vermelho, branco, azul, verde, amarelo, preto, laranja,
roxo, rosa, marrom, cinza, azul-claro (light blue), bordô (maroon), dourado
(gold), prateado (silver). A sentence names a colour as a masculine noun ("o
vermelho", "em vermelho", "de vermelho") or with "a cor" and the adjective
agreeing with it ("a cor vermelha"): "should have the color red" →
“deveria ter a cor vermelha”. A colour after a noun agrees with it ("faixas
vermelhas", "estrela amarela", "fundo azul"); compound colours don't
("faixas azul-claro", "camisas verde-oliva"). Combinations: "vermelho,
branco e azul".

## Game terms

The same English is the same Portuguese everywhere; `scripts/i18n.test.mjs`
checks that no two files translate one key differently. Reuse these:

| English | Portuguese | Note |
| --- | --- | --- |
| Filters (Mega Codex) | Filtros |  |
| Era (a filter group) | Época |  |
| Theme (a filter group) | Tema |  |
| Design (a filter group) | Design | Its parts: Composição, Símbolos, Cores |
| Tricolor | Tricolor |  |
| Best (a best score) | recorde | "Best {n}" → “Recorde: {n}”; "New best" → “Novo recorde!” |
| Best streak | Melhor sequência | |
| Best scores | Melhores resultados | |
| streak | sequência | "{n}-day streak" → “{n} dias seguidos” |
| Score | Pontos | "pontuação" only where a word for the score itself is needed |
| points / pts | pontos / pts | "{n} pts" with a non-breaking space |
| Results | Resultado | "See results" → “Ver resultado” |
| round | rodada | not "ronda" (Portugal's) |
| Easy / Medium / Hard / Extreme | Fácil / Médio / Difícil / Extremo | |
| Type it / 4 choices | Digitar / 4 opções | |
| Give up / Skip | Desistir / Pular | not "saltar" |
| Next → | Próximo → | "Próxima bandeira" where the noun is there |
| Continue | Continuar | |
| Done | Pronto | as a status: concluído / concluída |
| Play again | Jogar de novo | |
| How to play | Como jogar | |
| mistake; strike (three strikes) | erro | "Three strikes" → “Três erros” |
| guess (the noun; a budget of them) | tentativa | "{n} guesses left" → “Restam {n} tentativas” |
| wrong guess | tentativa errada | |
| lives | vidas | |
| hint | dica | "Hint used" → “Dica usada” |
| clue (Describe-It, Atlas) | pista | a hint helps; a clue is evidence |
| reveal | revelar | The Peel's scratching: raspar |
| Correct / Right; Wrong (a verdict) | Certo / Errado; an answer: certa / errada | "✓ Correct — {name}" → “✓ Certo: {name}” |
| "The answer was {name}" | “Resposta certa: {name}” | |
| mystery flag | bandeira misteriosa | |
| "Names of" (a heading) | Procuramos | |
| solution line | Resposta | “Resposta: {country}” |
| "Flag of {country}" | “Bandeira: {country}” | the name stands alone (see below) |
| People (a demonym's label) | Habitantes | |
| Complete (a set, a stage) | Concluído / Completo | |
| Coming soon | Em breve | |
| "{region} Gauntlet" | “Prova de fogo: {region}” | |
| Survival mode | Modo sobrevivência | |
| deck | baralho | "Codex deck" → “baralho do Codex” |
| card (in a deck, the Gacha, a swipe) | carta | a profile or result card: cartão; a flashcard: cartão de estudo |
| Fun Facts | Curiosidades | the card's label "Did you know?" → “Você sabia?” |
| host nation | país-sede | |
| spare (a Gacha duplicate) | repetida | as with the World Cup sticker album ("figurinha repetida") |
| rarity: Common / Rare / Legendary | Comum / Rara / Lendária | agrees with bandeira |
| collection, album | coleção, álbum | |
| doctored | falsificada | |
| spotted (a forgery, a lie) | descoberta | a mistake found in Spot the Error: encontrado |
| pie (chart) | gráfico de pizza | |
| Codex: Flag Proposals; a proposal | Propostas de bandeira; proposta | a numbered one: "Proposta 4"; Antarctica → Antártica |
| Codex: Greek Life; fraternity; sorority | Fraternidades e sororidades; fraternidade; sororidade | names and Greek letters stay as they are |
| Codex: Predecessor & Related States | Estados anteriores | also the galleries' "Predecessor & former states" |
| Codex: Territories & Dependencies | Territórios dependentes | |
| Codex: Constituent Nations | Nações constituintes | |
| Connections' tile colours: ocher, sage, slate, plum | ocre, sálvia, ardósia, ameixa | |
| My champion (Flag Bracket) | Minha campeã; "Your champion" → “Sua campeã” | the flag is feminine |
| Level | Nível | |
| Share result | Compartilhar | one line on a result card at 320px; "Copied to clipboard" → “Texto copiado” |
| sign in / sign out | entrar / sair | "Signing in…" → “Entrando…”; "Signed in" → “Conectado”; the screen: login |
| account | conta | |
| email | e-mail | |
| friend request | pedido de amizade | add a friend: adicionar |
| favourites | favoritos | |
| loading | Carregando… | |
| tap / click | tocar (em) / clicar (em) | "Toque na estrela" |
| swipe | deslizar | |
| download / downloads | baixar / downloads | |
| clipboard | área de transferência | |
| Check (a typed answer) | Conferir | everywhere |
| Go again | Jogar de novo | like "Play again" |
| Guess (the button) | Chutar | "Make my guess →" → “Chutar →”; a typed guess of a year: palpite (“Seu palpite: {guess}”) |
| Hits (a count of right answers) | Acertos | Province Roulette's stat and Flag Outline's counter |
| Solved (a verdict) | Resolvido | Connections, Flag DNA |
| Right / Wrong (a verdict) | Certo / Errado | Lineage, Whose Arms? |
| Restart? / Start over | Recomeçar? / Recomeçar | |
| Reset (colours, a shape) | Redefinir | "Reset colors" → “Redefinir as cores” |
| Revealed (all of it) | Tudo revelado | no gender to agree with |
| Every one (all right) | Gabaritou! | as a Brazilian student says it |
| Codex entry | verbete (do Codex) | |
| gift pull (Gacha) | giro de presente | |
| Matches (Flag Identifier's last tab) | Lista | "Resultados" doesn't fit beside the other four tabs |
| "Daily · {date}" (Flag Grid) | “{date}” | the day alone, so it fits at 320px |
| vs | x | “Você x {name}”, “Brasil x Argentina”, as Brazilian sport writes it |
| wrong guesses left | erros | “Pode errar mais {n} vezes” |
| tile (Tile Flipper) / square (Flag Grid) / piece (Frankenflag) | peça / casa / pedaço | |
| quarter (of a flag) | quadrante | |
| tier (Tier List) | nível | |
| Flag Bracket | mata-mata; the bracket: chaveamento; a round: fase | |
| Southern Cross | Cruzeiro do Sul | |
| Diamond / Crescent / Ring (star patterns, shapes) | Losango / Crescente / Anel | "Ring of {n} stars" → “Anel de {n} estrelas”; "Flags with a crescent" → “Bandeiras com crescente” |
| screenshot | print ("tire um print") | |

### Flag Studio

| English | Portuguese |
| --- | --- |
| Templates / Symbols / Emblems / Edit / Layers / Export / My flags | Modelos / Símbolos / Emblemas / Editar / Camadas / Exportar / Minhas bandeiras |
| Random / Shuffle / Ideas / Reroll / Mirror | Sortear / Misturar / Ideias / Sortear / Espelhar (the three toolbar buttons fit one row at 320px; "Roll again" → “Sortear de novo”) |
| layout (a blank one) / piece (of a flag) | layout / peça |
| New {country} (a design's name) | Projeto {country} ("Novo/Nova" would have to agree with each country) |
| like / post (Explore) | curtir, curtidas / postar, a postagem; "Reported" (the owner's tab) → Denúncias |
| Sticker (an export) | Figurinha, as WhatsApp's are in Brazil |
| Wave it / Wave your flag | Ao vento / Hastear sua bandeira |
| Design check | Avaliação do design |
| Undo / Redo | Desfazer / Refazer |
| Lock / Unlock / Show / Hide | Bloquear / Desbloquear / Mostrar / Ocultar |
| design / layer / template | design / camada / modelo |
| Layouts: Plain field, Bicolour, Horizontal / Vertical tricolour | Lisa, Bicolor, Tricolor horizontal / vertical |
| Saltire, Canton, Hoist triangle, Quartered, Disc, Bordered | Cruz de Santo André, Cantão, Triângulo junto ao mastro, Esquartelada, Disco, Com borda |
| Nordic cross, Diagonal split | Cruz nórdica, Dividida na diagonal |

### Poster Maker (test site only)

Its strings are in `pt/posters.ts`. The message for a flag we don't print is Sean's own: keep its tone (plain, no hedging) and its apology.

| English | Portuguese |
| --- | --- |
| Poster Maker (the tool) | Criador de pôsteres |
| poster | pôster (m.) |
| tile (a flag's box on the poster) | espaço |
| True proportions / All 3:2 | Proporções reais / Todas 3:2 |
| Cropped / Whole flag | Recortada / Bandeira inteira |
| Portrait / Landscape | Retrato / Paisagem |
| Image credits | Créditos das imagens |
| We don't print this flag … | Não imprimimos esta bandeira … (“Desculpe o transtorno”) |

## Sentences with a country in them

Unlike Spanish, most Portuguese country names take an article, and it's
part of the sentence: "o Brasil", "a França", "o Japão", "a Índia", "os
Estados Unidos", "os Países Baixos", "o Reino Unido", "as Filipinas". Some
take none: Portugal, Angola, Moçambique, Cabo Verde, São Tomé e Príncipe,
Timor-Leste, Cuba, Israel, Honduras, El Salvador, Singapura, Madagascar,
Mônaco, Malta, Andorra, Luxemburgo, Taiwan and the others marked "" in
`countryCase.ts → PT`, which lists every country with its decision (from the
Brazilian Senate's style guide; checked by the test). After de, em, a and
por the article contracts: "do Brasil", "no Brasil", "ao Brasil", "pelo
Brasil"; "da França", "na França", "à França"; "dos Estados Unidos", "nos
Estados Unidos"; "de Portugal", "em Portugal".

Two ways to write a sentence with a country in it:

- **Let the name stand alone** (the default, as in German and Spanish):
  “Bandeira: {country}”, “Resposta: {country}”, “{country}: a bandeira
  tem…”. A placeholder filled by `nameOf()` gets the bare name ("Brasil",
  "Portugal"), so never write "de {country}", "do {country}" or "em
  {country}" for those: "a bandeira de Brasil" and "a bandeira do Portugal"
  are both wrong, and no single wording is right for every country.
- **Where the code uses `nameIn()` / `caseOf()`** (`countryCase.ts`; the
  German comment beside the key names a case, e.g. `// dative`), the
  placeholder gets the name with its article when it takes one ("o Brasil")
  and the bare name otherwise ("Portugal"). Write the preposition alone and
  let `t()` contract it (`grammar.ts`): “Faz fronteira com {country}”, “É
  maior que {country}”, “Não há fronteira entre {a} e {b}”, “o gráfico de
  {twin}”, “Mora em {country}”. Never "do {country}", "da {country}", "no
  {country}" yourself. Where the code passes `start` (the German comment
  says "sentence start"), begin the sentence with that placeholder: its
  article is capitalised ("O Brasil e a Argentina…").
- **Never make one country the subject of a verb or an adjective on its
  own.** Plural names change the verb (os Estados Unidos são, as Filipinas
  ficam), and a name without an article has no gender a sentence can lean
  on (Portugal? Honduras?). “{a} e {b} são vizinhos” is fine, “{a} faz
  fronteira com {b}” and “{country} é pequeno” are not; “O país é pequeno”
  is.
- The same goes for names written into your text (facts, tips, overviews):
  give each its article as `countryCase.ts → PT` has it ("a bandeira do
  Chade", "como a de Mônaco", "o vizinho Marrocos").

## Plurals

Give plural keys `one` and `other`: `{ one: "{n} bandeira", other: "{n}
bandeiras" }`. In Portuguese `one` is 1 only: a count of zero takes the
plural ("0 bandeiras", "0 dias seguidos"), which `t()` makes sure of
(`grammar.ts → PLURAL_OF_ZERO`; Intl's own rule would say "0 bandeira"). A
`one` form may leave out `{n}` ("Último dia"). Fractions follow `num()`
("3,5"), and a number in words before "milhão"/"bilhão" stays singular
below 2 ("1,5 milhão").

## The shared result

What a player shares (utils/resultShare.ts) is Portuguese too: “🌍 Globalio
· Jogo diário · 30 de nov. de 2026”, “7/10 · 1.240 pts” (the number as the
player's region writes it) and the game's details. The link stays as it is.

## Country names

From the browser's `Intl.DisplayNames("pt")` (which is Brazil's: Irã,
Quênia, Vietnã, Polônia, Moldávia), with overrides in `pt/places.ts` (each
with its reason). The rule: the name Brazilian news, the Senate's style
guide and Itamaraty use; Portugal's spelling and the official or older forms
are still accepted when typed. Typed answers ignore case, accents, ç and the
tilde (França = Franca, Japão = Japao, Irã = Ira); the English name always
counts.

| Code | Shown | Why not the browser's |
| --- | --- | --- |
| CD, CG | República Democrática do Congo, República do Congo | browser: "Congo - Kinshasa"; pt-PT: "Congo-Brazzaville" (both accepted when typed) |
| CI | Costa do Marfim | pt-PT: "Côte d’Ivoire (Costa do Marfim)" |
| MM | Mianmar | browser: "Mianmar (Birmânia)", too long; Myanmar and Birmânia accepted |
| PS | Palestina | browser: "Territórios palestinos" |
| XK | Kosovo | not ISO: some browsers have none |
| CZ, MK, SZ, BY, TR | Tchéquia, Macedônia do Norte, Essuatíni, Bielorrússia, Turquia | pinned: older browsers show other names (República Tcheca, Macedônia, Suazilândia; accepted when typed) |

Kept from the browser: Reino Unido (Grã-Bretanha, Inglaterra accepted),
Estados Unidos (EUA, USA accepted), Países Baixos (Holanda accepted),
Emirados Árabes Unidos (EAU accepted), Irã (Irão accepted), Vietnã
(Vietname accepted), Singapura (Cingapura accepted), Barein (Bahrein
accepted), Cabo Verde, Timor-Leste, São Cristóvão e Névis, Quiribati,
Djibuti, Essuatíni.

Places: Inglaterra, Escócia, País de Gales, Irlanda do Norte; Ilhas Malvinas
(the name Brazil uses), Groenlândia, Ilhas Faroé, Porto Rico, Martinica,
Guadalupe, Reunião, Nova Caledônia, Ilha do Natal and the others in
`pt/places.ts`.

Capitals with a Portuguese name, in Brazil's form: Londres, Paris, Berlim,
Roma, Viena, Moscou, Praga, Varsóvia, Atenas, Bruxelas, Copenhague,
Estocolmo, Helsinque, Amsterdã, Madri, Lisboa, Berna, Kiev, Pequim, Tóquio,
Nova Délhi, Seul, Teerã, Bagdá, Riad, Damasco, Jerusalém, Cairo, Argel,
Cartum, Adis Abeba, Cidade do México, Havana, Cidade da Guatemala, Cidade do
Panamá, Porto Príncipe, Assunção, Montevidéu, Brasília, Camberra and the
others in `pt/places.ts`; Bangcoc and Ierevan as Itamaraty and the press
write them (Portugal: Banguecoque, Erevan); Cidade da Paz, Equatorial
Guinea's new capital, in Portuguese; Washington, D.C., Phnom Penh,
Pyongyang and Tashkent as their countries write them.

Subdivisions and cities: a state or city with a standard Portuguese name
gets it (Baviera, Renânia do Norte-Vestfália, Nova York, Havaí,
Pensilvânia, Flórida, Geórgia, Colúmbia Britânica, Nova Escócia, Hamburgo,
Sarre, Brandemburgo, Munique, Colônia, Turim, Gênova, Joanesburgo…);
others stay as written locally (Ontário takes its accent; Stuttgart,
Utrecht, Kharkiv, Avignon, Rouen, Bordeaux stay as Brazil writes them).
They reach the screen through `regionName()` and `cityName()`
(`places.ts`), and the test lets Portuguese add a key German doesn't have
when it is such a name from the data (German writes Berlin, New York as
English does). Patterns:

- Russia's oblasts and krais: “Oblast de Moscou”, “Krai de Krasnodar” (o
  oblast, o krai); the republics by their Portuguese names (Daguestão,
  Tartaristão). Ukraine's and Belarus's regions by their centres' names; the
  one that shares its centre's name is “Região de Kiev” / “Região de Minsk”.
- Directions in a region's name: "North X" → “X do Norte”, "South X" → “X
  do Sul” (Carolina do Norte, Kivu do Sul, Sumatra do Norte), "West X" → “X
  Ocidental”, "East X" → “X Oriental” (Java Ocidental, Bengala Ocidental,
  Cazaquistão Oriental), "Central X" → “X Central”; England's regions as
  “Nordeste da Inglaterra”, “Midlands Orientais”. On their own: Norte, Sul,
  Leste, Oeste, Nordeste, Noroeste, Sudeste, Sudoeste, Centro-Norte,
  Extremo Norte.
- -stan names in -stão where Portuguese has the form: Curdistão,
  Baluchistão, Turquestão, Nuristão, Caracalpaquistão, Cuzistão.
- Portuguese history's own names: Damão e Diu, Dadrá e Nagar Aveli,
  Socotorá, Ano-Bom, Rio do Ouro (Dakhla-Rio do Ouro), Zambézia.
- A region and a city of one English name: "Valencia (region)" →
  “Comunidade Valenciana” while the city is Valência; "Hue (city)" → “Huế”
  (not Flag Studio's colour, Matiz); "Hanover (city)" → “Hannover” while
  Jamaica's parish keeps Hanover; "Savannah (region)" → “Savana” (Ghana)
  while the US city keeps Savannah.
- A subdivision named like a capital takes the capital's name (Berlim, Riad,
  Bangcoc) from `places.ts`, with no key of its own.
- Abroad's cities answer in Brazil's names (Nova York, Colônia, Nova
  Orleans, Nova Délhi, Ierevan, Cidade de Ho Chi Minh), never Portugal's
  Wikidata forms: `utils/citiesAbroad.ts → NOT_OURS` leaves out Estugarda,
  Utreque, Carcóvia, Avinhão and Ruão, so the city's own name stands. Rounds
  that show a Portuguese name, Brazil's or Portugal's, or one a letter off
  it, never come up.
- Language names start a label, so they're capitalised there (Mandarim,
  Híndi, Tailandês, Suaíli, Tâmil, Iorubá, Tagalo, Maori, Hauçá, Sânscrito,
  Marati, Quiniaruanda, Guzerate, Quíchua, Aimará); in running text they're
  lower case (“o híndi”). Angola's, Mozambique's, Guinea-Bissau's and
  Timor-Leste's languages as those countries write them in Portuguese
  (Quimbundo, Umbundo, Quicongo, Nhaneca, Cuanhama, Macua, Manjaco, Crioulo
  guineense, Tétum, Macassai). Families agree with "língua" (Banto and Mandê
  stay as they are).

## Content decisions

- Burquina Faso: “terra das pessoas íntegras” (the usual rendering of the
  name's meaning).
- Utah's flag day: “Dia da Bandeira de Utah”.
- The Nobel Prizes are awarded in Stockholm, the Peace Prize in Oslo; of
  Giza's pyramids, the Great Pyramid is the surviving wonder; Guinea-Bissau
  declared independence in 1973, recognised by Portugal in 1974; Bolivia has
  the largest lithium resources (not reserves). The English says the same.
- Challenge Mode's units lines say what a country really has: “26 estados +
  Distrito Federal” (Brazil), “31 estados + Cidade do México”, “31
  províncias + Distrito Nacional” (the Dominican Republic), “23 províncias +
  Cidade de Buenos Aires” (Argentina, apart from Ecuador's 24 províncias).
- Spot the Error names the right colour as a noun, so it fits every part:
  “A faixa de cima deveria estar em vermelho, não em verde.”
- Flag Fusion's boxes are lower case mid-sentence: “Cada uma tem a
  estrutura de um país, o emblema de um segundo e as cores de um terceiro.”
- Pride flags as Brazilian LGBTQIA+ communities name them: “bandeira
  demigaroto”, “bandeira gray-assexual”, “bandeira lésbica com lábris”.
- Places Brazil writes its own way: Zaporíjia, Galícia (Portugal: Galiza),
  Iucatã (“Da Baixa Califórnia a Iucatã”), Scotland's council areas →
  “áreas de conselho”, Puerto Rico's and the Northern Marianas' status →
  “Estado livre associado (território não incorporado)”.
- Achievements in Brazil's own idiom: Regular → “Assíduo”, Down Under →
  “Terra dos cangurus”, Grand tour of Europe → “Mochilão pela Europa”.
- The Roma in a census note: “ciganos”, the word Brazil's own census and
  laws use (“povos ciganos”).
- A decade in an era range (Dead or Alive): "1380s–1893" → “c. 1380–1893”.

## For the seven translators

- Your part must end with **exactly the keys of its German counterpart**
  (the test lists what's missing or extra) and the same `screens`. Copy the
  German file's keys in their order and comments, then translate from the
  English, using the German and Spanish only to see how a tricky line was
  solved.
- Never touch `pt.ts` (the shell): a key there is already translated, and a
  part may not repeat it. If your part needs a shell key, it's already
  shared.
- A key in two parts must read the same in both: check the other parts'
  files before translating a shared one ("Next →", "See results", "Best
  {n}", "Easy").
- Keep every placeholder (`{n}`, `{country}`) and every plural form's set.
- For every `{country}`, `{a}`, `{b}`, `{target}`: look at the call. Filled
  by `nameOf()` → it stands alone. Filled by `nameIn()`/`caseOf()` → write
  "de/em/a/por {country}" and let `t()` contract it (see above).
- Facts must stay true: numbers, dates and names as in the English;
  Portuguese country and capital names from `pt/places.ts`, their articles
  from `countryCase.ts → PT`.
- Check your screens at 320px with `?lang=pt` (or a Portuguese browser).

## Open questions

- **Kiev or Kyiv.** Brazilian news still mostly writes Kiev; some outlets
  now write Kyiv. We show Kiev (and “Região de Kiev”); Kyiv (the English) is
  accepted when typed.
- **o Marrocos.** The Senate's list gives Marrocos without an article (as
  Portugal says it); Brazilian usage (Itamaraty, FUNAG, the news) says "o
  Marrocos", which we follow. **o Chipre** follows the Senate, though "em
  Chipre" is common too.
- **Bielorrússia or Belarus, Tchéquia or República Tcheca, Mianmar or
  Myanmar.** Itamaraty and the Senate say Belarus (no article) and República
  Tcheca; most Brazilian readers know Bielorrússia, and the browser says
  Tchéquia. We show Bielorrússia, Tchéquia and Mianmar and accept the others.
- **Zero in the plural.** `t()` reads 0 as plural in Portuguese. If a line
  reads better as "nenhum" ("Nenhuma conquista"), that's a different key
  in English; ask before adding one.
- **Gendered words.** "Explorador", "Mestre cartógrafo", "jogador",
  "Apoiador" are generic masculine, as German's and Spanish's are. Decide
  together before more ranks or roles are added.
- **Age for an account.** The Portuguese says "pelo menos 13 anos", as the
  English does. Brazil's LGPD (art. 14) and its newer rules for children's
  and teenagers' online accounts may ask for more; check whether the sign-in
  rule should differ for players in Brazil.
