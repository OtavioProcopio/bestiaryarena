# O que é fato e o que é suposição

## Vem da wiki

| Regra | Página | Conferência |
|---|---|---|
| Atributo por nível e gene (`scaleStat`) | Creature Value | Reproduz os 448 pares de valores do Module:CreatureData/Data (parênteses = nível 99, genes 20) e o Rat de 39 de ataque da página Armor |
| Dano = ataque × 100 / (100 + defesa), arredondado para baixo | Armor, Magic Resist | Testada com a tabela da página |
| 16 ticks por segundo | Ticks | Não conferida no jogo |
| Pontos de rank | Rank points | Testada com o exemplo da página |
| Nível a partir da XP | Experience Formula | Testada com 5 linhas da tabela da página Experience |
| XP = soma dos níveis × 562,5, com sorteio de cerca de ±10% | Experience Formula | Não conferida no jogo |
| Bônus de equipamento por tier | Module:EquipmentData/data | Não conferida no jogo |

O tamanho máximo do time é deduzido: a maior pontuação possível é `2 × time − 1`, então `time = (pontuação máxima + 1) / 2`.

## Conferido com a exportação do jogo (30/12/2026)

- Os atributos-base batem com a wiki em todas as criaturas comparadas.
- Os inimigos e níveis de 98 dos 101 mapas comparados batem. A wiki está desatualizada em Ab'Dendriel Hive (Wasp nível 55, e não 50) e A Secluded Herb (Giant Spider nível 255, e não 250), e incompleta em Orshabaal Raid.
- O tamanho do time deduzido da pontuação bate em todos os mapas em que foi deduzido, e a stamina bate em todos.
- `hitboxes: true` parece significar casa bloqueada: nenhum dos 410 inimigos está numa delas.
- O jogo não informa os genes dos inimigos por essa via, então S7 continua.

## Suposições do modelo

| Código | Suposição | Como conferir no jogo |
|---|---|---|
| S1 | **Habilidades não entram na conta.** A wiki dá valores numéricos de só 16 das 147 criaturas. É a maior fonte de erro, para os dois lados: subestima as suas criaturas de suporte e também os inimigos com magia. | Ler os textos das habilidades no jogo, com os valores |
| S2 | Não sabemos se o poder de habilidade soma ao golpe comum de quem tem a marca "auto" ou "both". Os cenários testam os dois casos. | Um golpe de Troll no Analytics |
| S3 | Intervalo entre golpes = 16 / ataques por segundo, arredondado. Nível e genes não mudam a velocidade de ataque. | Contar ticks entre golpes no Sandbox |
| S4 | Alvo dos inimigos: testamos a frente, espalhado e o mais fraco. Os aliados atacam sempre o primeiro vivo. | Observar uma batalha de Goblin Bridge |
| S5 | **A simulação não usa o tabuleiro**, mesmo quando o jogo o informa. Em corredores, onde só uma criatura alcança o inimigo, o resultado é otimista e o relatório avisa. "Frente → trás" é só a ordem em que o time recebe golpes, e não uma casa. O tempo de caminhada é trocado por um atraso de 0 ou 16 ticks. | Extrair o mapa do estado do jogo |
| S6 | O bônus do item soma depois do cálculo de nível e genes. | Comparar o atributo com e sem item |
| S7 | Inimigos têm 100% de genes, a menos que o arquivo do jogo informe outros. Só o ataque do Rat de Sewers confirma isso. | Inspecionar um inimigo |
| S8 | A batalha é perdida depois de 4 minutos. O número é nosso; a wiki só diz que existe um limite. | Ver o limite no jogo |
| S9 | Atalho de busca: só as 12 melhores criaturas sozinhas entram nos times. Até 3 criaturas, testa todas as ordens; de 4 em diante, amplia só os 8 melhores times menores. Pode perder o melhor time. | Aumentar `filtro` e `feixe` em `src/otimizador.js` |
| S12 | Entram 9 efeitos de item que a wiki descreve com números: Fire Axe, Ice Rapier, Giant Sword, Ratana, Amulet of Loss, White Skull, Twin Axe, Amazon Helmet e Glass of Goo. Supomos que o valor é igual em todos os tiers quando a página não diz o contrário, que Glass of Goo dobra só o bônus do próprio item e que Amulet of Loss conta a criatura como viva se a batalha acabar antes dos 5 s. Os outros itens dão só o bônus de atributo. | Testar cada item no Sandbox |
| S13 | Várias cópias da mesma criatura do deck podem entrar no mesmo time. A wiki só proíbe isso no Team Fight. | Tentar colocar duas iguais |
| S14 | Casas sugeridas: o tabuleiro tem 15 colunas e 11 linhas, numerado linha a linha. O time cerca o inimigo mais isolado, com corpo a corpo encostado e atiradores a 3 passos (o único alcance que sabemos é o do Orc Spearman). A simulação não usa essas casas, e não sabemos se o jogo limita onde colocar aliados. | Testar no Sandbox |
| S11 | Itens dos inimigos são ignorados: a wiki diz qual é o item, mas não o tier nem o atributo. | Inspecionar o inimigo |
| S10 | "70% de genes" vira 14 pontos em cada um dos 5 atributos. | Usar os genes reais no arquivo de elenco |

## Calibração: onde o modelo já errou

- **Orc Spearman inicial (nível 25, 70%) contra Sewers.** A wiki diz que ele vence com facilidade. O modelo só vence em metade dos cenários.
- **Recorde de Sewers com Orc Spearman.** A wiki mostra menos de 140 ticks. O modelo dá 224, mesmo com nível 50 e item de tier 5.

O Orc Spearman é uma criatura cuja habilidade faz diferença, e S1 a ignora. **Os ticks servem para comparar times, não para prever tempo.** Criaturas de suporte, cura e controle ficam subestimadas.

## Mapas

- 59 dos 111 mapas são avaliados, com a composição e os níveis da página de cada mapa. Os outros 52 aparecem no relatório com o motivo da recusa.
- **Confiança baixa** quer dizer que os inimigos têm habilidade com dano escalável ou itens, e o modelo ignora os dois. Isso vale para quase todos os mapas. Neles, a vitória estimada pode ser falsa.
- The Behemoth Quest tem 16 andares, e só o primeiro é avaliado.
