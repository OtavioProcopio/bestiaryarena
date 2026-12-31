# Como o bot decide

- **Melhor time:** luta milhares de batalhas em memória com o motor do próprio jogo, com habilidades, itens e posição, sem gastar nada nem falar com o servidor. O resultado fica guardado e é conferido de novo antes de usar.
- **Evoluir a conta:** olha a conta de novo a cada passo, de no máximo 40 batalhas. A ordem é: recompensas prontas, task de caça, tier de quem está pronta, XP, mapas por zerar, cópias e porcentagem dos mapas. Só investe na principal de cada espécie que tenha a cor escolhida (de fábrica, amarela: 80% de genes ou mais) e nas shiny. As outras só entram para completar vaga do time. Passo que não dá é pulado e tentado de novo depois.
- **Subir a porcentagem:** começa pelo mapa que está no andar mais baixo e sobe um andar de cada vez. Leva quem ganha XP se esse time vencer 85%; senão, o mais forte. Abaixo de 60% não luta. Mapa boosted fica para outro dia, porque nele o jogo não guarda o andar novo.
- **Upar:** cada criatura do time recebe a XP inteira. Vale o mapa com mais XP somada por stamina em que o time ainda vence. Quem está treinando continua até o nível máximo.
- **Masterizar:** treina primeiro, no mapa em que a stamina do treino somada à da caça das cópias dá menos. O boosted do dia usa a XP que você já viu nele. No nível máximo do tier, caça o que faltar. Os dados ficam por último: só rolam quando as repetidas guardadas bastam para fechar a cor pedida e a conta média cabe no limite.
- **Farmar:** ordena os mapas pelo que rende mais por stamina e luta no primeiro em que um time vence. Com o time de quem cai no mapa, leva o máximo dessas criaturas que ainda ganham XP, desde que vença 85%, e refaz o time quando uma chega ao nível máximo. Se não der, vai o mais forte. Gold e poeira são estimativas, que melhoram com o seu histórico.
- **Farmar poções:** as batalhas devolvem poção na proporção da stamina gasta, igual em qualquer mapa. Por isso ele prioriza as recompensas: task de caça, nível, concha e quests, e treina entre uma task e outra.
- **Zerar mapas:** pula as fases em que o time vence menos de 60% na simulação e tenta até 3 vezes. Raids e mapas de vários andares ficam de fora.
- **Contas guardadas:** o último mapa e time de cada treino ficam no navegador. O próximo clique começa na hora, sem procurar de novo. A conta só é refeita ao abrir um mapa, quando o time guardado para de vencer, uma vez por dia no Upar (com a batalha rodando) ou no botão **Recalcular os times do zero**, em Mais opções.
- **Shiny:** aparece em Masterizar e Upar mesmo quando você tem outra mais avançada da mesma espécie. Nunca é usada como cópia e nunca consome a que está mais avançada.
- **Vagas:** com espaço sobrando não vende nada. Passando de 90% ocupado, vende só as fracas sem uso, até voltar a esse ponto. Com menos de 5 vagas, a ordem é subir o tier de quem está pronta, vender as que não servem de cópia, da pior para a melhor, espremer amarelas sem uso e, só se ainda faltar vaga, vender cópias guardadas. Dá para desligar o espremedor nas configurações de venda. A melhor de cada espécie nunca sai. Repetida verde ou melhor que nenhum mapa aberto dá também fica, até a espécie chegar ao tier 4, e as das 20 espécies mais fortes do ranking são as últimas da fila.
- **Roteiro:** olha a conta inteira (recompensas, quests, vagas, tiers, runas, itens, loja) e lista o que mais vale a pena, em ordem. Nunca usa Beast Coins nem desperta criaturas sozinho.

## Histórico, ranking e shiny

**Histórico** guarda cada batalha que terminar com o bot aberto: XP e gold por stamina de cada mapa, genes que caíram contra o esperado, melhores drops e histórico. Fica só no seu navegador (últimas 2.000 batalhas) e dá para exportar em CSV. O treino usa esses números para escolher o mapa.

**Melhores** traz um ranking de força igual para qualquer conta e a ordem que mais rende na sua. A força é uma estimativa, simulada no motor do jogo no primeiro andar dos mapas normais; criatura de suporte sai mais baixa do que vale.

**Batalhar > Meus mapas** guarda a chance de vitória em cada mapa aberto. **O que falta** simula níveis, tiers, itens, criaturas novas e criaturas despertadas nos mapas em que você não vence. É uma busca curta: não achar time não prova que o mapa é impossível.

**Criaturas > Caça a shiny** usa pergaminhos Exceptional (amarelos) até sair um: 1 em 100 cada. É o único tipo em que o jogo mostra chance de shiny, então vale juntar os outros. Em batalha é 1 em 100 mil drops até o andar 5. Daí em diante sobe um pouco por andar, até cerca de 1 em 28.600 no andar 15 (400%). Em raid é 1 em 10 mil. Fontes: descrição do item e código do jogo, e [wiki](https://bestiaryarena.wiki.gg/wiki/Shiny).

## Teste no sandbox

**Testar no sandbox** luta 3 vezes com cada time sugerido para o mapa aberto, no sandbox do próprio jogo (precisa estar desbloqueado). Não gasta stamina nem itens, STOP interrompe, e o mapa volta como estava. Nos mapas de vários andares, testa só o primeiro.

Detalhes da estimativa em [otimizador/SUPOSICOES.md](../otimizador/SUPOSICOES.md).

## Deck exportado

`bestiary-deck.json` (formato `bestiary-deck/1`) traz criaturas, equipamentos, mapas e atributos-base. Não inclui nome do jogador nem dados da conta, e nada é enviado pela internet.

## Suposições a confirmar no jogo real

- Entre os inimigos de um mapa, o jogo sorteia por igual qual cai. As chances de cópia dependem disso.
- Os pedidos de venda e fusão com o Hy'genie têm o formato usado hoje pelos mods da comunidade.
- `globalThis.state` traz inventário, creche e times salvos com os nomes documentados. A leitura de criaturas, equipamentos e mapas já foi confirmada no jogo real.
- Cada gene rolado por um dado sai de 1 a 20 com a mesma chance.
- Pausar o autoplay deixa a batalha atual terminar.
- A verificação humana é reconhecível na página.

**Seladas:** por vitória, a chance é de 2% no andar 11 e sobe 2 pontos por andar, até 10% no 15 (mais 5 pontos no boosted), dividida entre as criaturas do mapa. A stamina é a mesma em todos os andares. Os inimigos ganham 4 em cada gene por andar e vêm despertados do 11 em diante. Regras lidas no código do jogo em 31/12/2026.
