# O que é fato e o que é suposição

## Vem da wiki

| Regra | Página | Conferência |
|---|---|---|
| Atributo por nível e gene (`scaleStat`) | Creature Value | Reproduz os 448 pares de valores do Module:CreatureData/Data (parênteses = nível 99, genes 20) e o Rat de 39 de ataque da página Armor |
| Dano = ataque × 100 / (100 + defesa), arredondado para baixo | Armor, Magic Resist | Testada com a tabela da página |
| 16 ticks por segundo | Ticks | Não conferida no jogo |
| Pontos de rank | Rank points | Testada com o exemplo da página |
| XP = soma dos níveis × 562,5, com sorteio de cerca de ±10% | Experience Formula | Não conferida no jogo |
| Bônus de equipamento por tier | Module:EquipmentData/data | Não conferida no jogo |

O tamanho máximo do time é deduzido: a maior pontuação possível é `2 × time − 1`, então `time = (pontuação máxima + 1) / 2`.

## Suposições do modelo

| Código | Suposição | Como conferir no jogo |
|---|---|---|
| S1 | **Habilidades e efeitos de item não entram na conta.** A wiki descreve quase todos sem números. É a maior fonte de erro. | Ler os textos das habilidades no jogo, com os valores |
| S2 | Não sabemos se o poder de habilidade soma ao golpe comum de quem tem a marca "auto" ou "both". Os cenários testam os dois casos. | Um golpe de Troll no Analytics |
| S3 | Intervalo entre golpes = 16 / ataques por segundo, arredondado. Nível e genes não mudam a velocidade de ataque. | Contar ticks entre golpes no Sandbox |
| S4 | Alvo dos inimigos: testamos a frente, espalhado e o mais fraco. Os aliados atacam sempre o primeiro vivo. | Observar uma batalha de Goblin Bridge |
| S5 | **Não há tabuleiro.** A wiki não publica em texto as casas, as posições dos inimigos nem o alcance. "Frente → trás" é só a ordem em que o time recebe golpes, e não uma casa. O tempo de caminhada é trocado por um atraso de 0 ou 16 ticks. | Extrair o mapa do estado do jogo |
| S6 | O bônus do item soma depois do cálculo de nível e genes. | Comparar o atributo com e sem item |
| S7 | Inimigos têm 100% de genes. Só o ataque do Rat de Sewers confirma isso. | Inspecionar um inimigo |
| S8 | A batalha é perdida depois de 4 minutos. O número é nosso; a wiki só diz que existe um limite. | Ver o limite no jogo |
| S9 | Atalho de busca: só as 14 melhores criaturas sozinhas entram nos times, e o time vai até 3. | Aumentar `filtro` no código |
| S10 | "70% de genes" vira 14 pontos em cada um dos 5 atributos. | Usar os genes reais no arquivo de elenco |

## Calibração: onde o modelo já errou

- **Orc Spearman inicial (nível 25, 70%) contra Sewers.** A wiki diz que ele vence com facilidade. O modelo só vence em metade dos cenários.
- **Recorde de Sewers com Orc Spearman.** A wiki mostra menos de 140 ticks. O modelo dá 224, mesmo com nível 50 e item de tier 5.

O Orc Spearman é uma criatura cuja habilidade faz diferença, e S1 a ignora. **Os ticks servem para comparar times, não para prever tempo.** Criaturas de suporte, cura e controle ficam subestimadas.

## Mapas

- Sewers e Goblin Bridge: composição e níveis vêm da página do mapa.
- Wheat Field e Wolf's Den: a quantidade vem da regra de 3 de stamina por inimigo; o nível não foi encontrado, então a tabela mostra até que nível o time vence.
- Poacher Cave (Bear): sem sugestão, porque o dano do Bear depende só da habilidade.
