# Como o bot decide

- **Melhor time:** luta milhares de batalhas em memória com o motor do próprio jogo, com habilidades, itens e posição, sem gastar nada nem falar com o servidor. O resultado fica guardado e é conferido de novo antes de usar.
- **Porcentagem:** a stamina é a mesma em todo andar, então vale o que mais rende contando as derrotas. O jogo só diz que mais alto é melhor: no código dele, a chance de runa sobe 2 pontos por andar, mas **quanto a XP e o gold sobem não está escrito em lugar nenhum**. Por isso o bot mede nas suas batalhas: depois de 10 vitórias em andares altos, usa o ganho de verdade. Não passa de 300% sozinho, porque do andar 11 em diante a criatura comum quase não cai. Andar novo só abre vencendo o de baixo, então ele sobe um por vez, e desce um se perder três seguidas.
- **Fila:** roda sempre o primeiro passo que dá para fazer agora. Passo que não dá é pulado e tentado de novo depois de 30 batalhas ou quando a conta cresce. **Sugerir um passo** segue esta ordem: task de caça, mapas por zerar, quem já pode subir de tier, a selada de quem já está no máximo, até quatro criaturas para masterizar, as outras para upar e, por fim, a porcentagem dos mapas. A ordem entre as criaturas é a do ranking para a sua conta, descontando o que ainda custa. Só entram as amarelas (80% de genes ou mais; dá para mudar) e as shiny.
- **Caçada combinada:** para cada mapa aberto, o bot soma quanto uma stamina gasta ali adianta cada passo da fila, comparado com o melhor mapa daquele passo: mortes da task, chance da cópia ou do item, XP de quem está na fila. Testa os oito melhores, do maior para o menor, com um time que vença, e fica com o que rende mais. O passo da vez precisa render pelo menos metade do que renderia no melhor mapa dele. Se Subir a porcentagem está na fila e o time vence 85% no andar seguinte, luta nele, já que a stamina é a mesma; quem quer cópia fica abaixo do andar 11. A escolha é refeita quando algum passo muda de fase. Zerar mapas, selada, gold, poeira, poções e boosted rodam sozinhos.
- **Depois do tier máximo:** sugere a selada da criatura no tier 4 nível 50 que está mais perto de despertar, contando genes e runas. Despertar e injetar ficam sempre com você, em ⋯ > Despertar e seladas.
- **Cópia rara:** numa sugestão, depois de 40 batalhas seguidas atrás de cópias o bot adianta os outros passos e volta. Passo que você criou ou mudou vai até o fim.
- **Subir a porcentagem:** começa pelo mapa que está no andar mais baixo e sobe um andar de cada vez. Leva quem ganha XP se esse time vencer 85%; senão, o mais forte. Abaixo de 60% não luta. Mapa boosted fica para outro dia, porque nele o jogo não guarda o andar novo.
- **Upar:** cada criatura do time recebe a XP inteira. Vale o mapa com mais XP somada por stamina em que o time ainda vence. As vagas que sobram vão para outras que valem investir; as fracas só entram se a vaga ficaria vazia.
- **Masterizar:** treina primeiro, no mapa em que a stamina do treino somada à da caça das cópias dá menos. O boosted do dia usa a XP que você já viu nele. No nível máximo do tier, caça o que faltar. Os dados só saem se você ligar no passo, e por último: quando as repetidas guardadas bastam para fechar a cor pedida e a conta média cabe no limite.
- **Caçar e farmar:** ordena os mapas pelo que rende mais por stamina e luta no primeiro em que um time vence. Com o time de quem cai no mapa, leva o máximo dessas criaturas que ainda ganham XP, desde que vença 85%, e refaz o time quando uma chega ao nível máximo. Se não der, vai o mais forte. Gold e poeira são estimativas, que melhoram com o seu histórico.
- **Farmar poções:** as batalhas devolvem poção na proporção da stamina gasta, igual em qualquer mapa. Por isso ele prioriza as recompensas: task de caça, nível, concha e quests, e treina entre uma task e outra.
- **Zerar mapas:** pula as fases em que o time vence menos de 60% na simulação e tenta até 3 vezes. Raids e mapas de vários andares ficam de fora.
- **Formação pronta:** se a sala já tem um time que ganha, ele entra direto, sem procurar. A ordem é: a formação que você salvou no jogo, a última que venceu ali de verdade (com o bot ou com você jogando) e a que o bot já calculou. Antes de gastar stamina ele só confere se ela ainda vence com as criaturas de hoje, e não repete a conferência enquanto nada mudar. Para subir de andar, o time que venceu o andar de baixo segue subindo. Só procura outro quando nenhuma serve.
- **XP com a formação pronta:** para upar ou masterizar, ele parte dela e troca quem já está no máximo por quem ganha XP, enquanto continuar vencendo. A procura do zero só acontece se assim não der.
- **Contas guardadas:** o último mapa e time de cada treino ficam no navegador e o próximo clique começa na hora. Uma vez por dia o passo de upar procura algo melhor com a batalha rodando, e só troca se render pelo menos 15% a mais. **Esquecer os times calculados**, em Configurações > Melhor time, apaga tudo isso.
- **Creche:** entra primeiro a criatura de cor mais alta que ainda não está no nível máximo do tier dela; shiny conta como amarela. Entre as da mesma cor: as que não estão em nenhum time salvo, os genes maiores e a que falta menos XP. Quem está lutando agora ou venceu nas últimas 3 horas não vai. Se aparece uma de cor mais alta que a que está lá, a troca é feita logo depois de um nível confirmado, para não perder XP.
- **Shiny:** aparece em Criaturas mesmo quando você tem outra mais avançada da mesma espécie. Nunca é usada como cópia e nunca consome a que está mais avançada.
- **Vagas:** com espaço sobrando não vende nada. Passando de 90% ocupado, vende só as fracas sem uso, até voltar a esse ponto. Com menos de 5 vagas, primeiro sobe o tier de quem está pronta e depois vende **sempre da pior cor para a melhor**, seja qual for a espécie. Na mesma cor, sai antes a que não serve de cópia e a de genes menores. O que Configurações proíbe nunca entra na conta: se só sobrar isso, o bestiário fica cheio e ele avisa. A melhor de cada espécie, a shiny, a trancada, a selada, a equipada, a de um time salvo e a da creche nunca saem. Cinza de mapa fechado pode sair, porque não serve de cópia. Espremer amarelas vem desligado e, ligado, é a última saída.
- **Dicas:** lista o que a fila não faz sozinha (vagas, runas, itens, loja), em ordem. Nunca usa Beast Coins nem desperta criaturas sozinho.

## Histórico, ranking e shiny

**Histórico** guarda cada batalha que terminar com o bot aberto: XP e gold por stamina de cada mapa, genes que caíram contra o esperado, melhores drops e histórico. Fica só no seu navegador (últimas 2.000 batalhas) e dá para exportar em CSV. O treino usa esses números para escolher o mapa.

**Sugerir um passo** usa um ranking de força igual para qualquer conta e a ordem que mais rende na sua. A força é uma estimativa, simulada no motor do jogo no primeiro andar dos mapas normais; criatura de suporte sai mais baixa do que vale.

**⋯ > Meus mapas** guarda a chance de vitória em cada mapa aberto. **O que falta** simula níveis, tiers, itens, criaturas novas e criaturas despertadas nos mapas em que você não vence. É uma busca curta: não achar time não prova que o mapa é impossível.

**⋯ > Caça a shiny** usa pergaminhos Exceptional (amarelos) até sair um: 1 em 100 cada. É o único tipo em que o jogo mostra chance de shiny, então vale juntar os outros. Em batalha é 1 em 100 mil drops até o andar 5. Daí em diante sobe um pouco por andar, até cerca de 1 em 28.600 no andar 15 (400%). Em raid é 1 em 10 mil. Fontes: descrição do item e código do jogo, e [wiki](https://bestiaryarena.wiki.gg/wiki/Shiny).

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

**Seladas:** por vitória, a chance é de 2% no andar 11 e sobe 2 pontos por andar, até 10% no 15 (mais 5 pontos no boosted), dividida entre as criaturas do mapa. A stamina é a mesma em todos os andares. Os inimigos ganham 4 em cada gene por andar e vêm despertados do 11 em diante. Regras lidas no código do jogo em 31/12/2026. Para repetir um andar vale o mínimo das cópias (60%). Para abrir um andar novo basta vencer uma vez, então 30% já serve, com até 12 batalhas por andar. Se nem isso dá, o bot imagina suas criaturas e seus itens melhores e tira o que não faz falta: o que sobra é uma saída possível, não a única. A procura tem sorteio, então a sugestão pode mudar de uma vez para outra.
