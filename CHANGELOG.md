# Versões

## 0.36.1
- **Melhor time não perde mais nada:** o **–** minimiza e a conta segue; a faixa do topo mostra a porcentagem, e um toque nela traz a janela de volta. Reabriu, está tudo lá: o andamento ou o time achado. Depois de recarregar a página, o mesmo cálculo responde na hora.
- **Fechar para de verdade:** o × encerra a conta e guarda o melhor time até ali. Há também o botão **Parar e ver o melhor até aqui**.
- **Mais curto:** a procura para sozinha quando já vence e faz tempo que nada melhora.
- **Meus mapas** e **Melhorar itens** ganharam o mesmo minimizar.
- **Celular:** a janela ocupa só o tamanho do que tem dentro, uma de cada vez, e a faixa do topo não corta mais o cabeçalho do jogo. A porcentagem é a mesma na faixa e na janela.

## 0.36.0
- **Última ação no topo:** saiu de cima do inventário e das quests. Agora é uma faixa no alto da tela, e o jogo desce para dar lugar a ela.
- **Porcentagem do nível no slot:** nas telas do próprio jogo, ao lado do nível da criatura, aparece quanto já andou para o próximo. Dá para desligar em Tamanho da tela.

## 0.35.0
- **Pular batalha:** em Caçar e na Fila, **Ritmo > Pular** usa o botão Pular do próprio jogo. Custa 2 de stamina a mais por batalha e o prêmio é o mesmo. Você diz quantas poções pode beber cada vez que começa; acabou, ele segue assistindo, sem beber mais. Vem desligado.
- **Próxima batalha adiantada:** enquanto uma batalha roda, o bot já calcula o próximo andar, a próxima fase ou o próximo passo da fila.
- **Tudo ao mesmo tempo:** vender sobra, subir de tier e abrir pergaminho não esperam mais os cálculos terminarem. Durante a batalha eles e a creche já funcionavam. Quem está lutando continua protegida.

## 0.34.0
- **Celular:** o bot fica encolhido numa abinha na lateral, que você arrasta para onde quiser. Um toque abre. Funciona também com o celular deitado.
- **Com a cara do jogo:** as janelas usam as texturas, as molduras e a letra do próprio jogo.
- **Última ação no canto:** uma linha só. Tocou, abre o registro, sem linha repetida nem detalhe técnico.
- **Porcentagem de verdade:** toda conta demorada diz o que está calculando e quanto falta, mesmo com o bot encolhido.
- **Janelas mais simples:** menos texto e um botão por ação. Configurações salva sozinha, sem Salvar nem Cancelar.
- **Tamanho da tela** (menu ⋯): três tamanhos de painel, e letra maior ou menor.
- **Para de recalcular:** o time que já venceu entra primeiro. O que foi testado, inclusive o que não passou, fica guardado mesmo depois do F5. A Fila volta direto ao último mapa e time enquanto os passos estiverem na mesma fase. Se o time perder 3 seguidas de verdade, as contas guardadas são descartadas.

## 0.33.0
- **Regras dentro de Configurações:** cada função tem sua parte, com as caixinhas do que o bot nunca faz e os ajustes juntos. A aba Regras saiu, e a engrenagem ⚙ no topo abre direto. Só vale depois de Salvar.
- **Ponha quem quiser no time da caçada:** uma ou várias, até as fracas. O bot acha a posição e os itens e completa as vagas, ou vai **só com estas**.
- **Você escolhe a principal de cada espécie:** em Criaturas, o bot avisa quando há outra amarela da mesma espécie com genes bem melhores. **Tornar principal** troca, e a fila acompanha. Dá para voltar atrás.
- **A antiga pode virar cópia:** só se você marcar **Pode gastar como cópia** nela, e ela é a última a sair. A de genes bem melhores nunca é gasta sozinha.
- **Criaturas** mostra quantas faltam na task daquela espécie.
- **Correção:** time salvo no mapa não entra mais no lugar do time que você montou.

## 0.32.0
- **Caçar direto num mapa** (aba nova, a primeira): escolha o mapa, a porcentagem, o tipo de time e quantas batalhas. **Ver a chance antes** testa sem gastar stamina.
- **A porcentagem que mais rende:** caçando, upando ou masterizando, o bot compara os andares em que o time vence e luta no melhor, em vez de ficar sempre em 100%. Não passa de 300% sozinho, porque dali para cima a criatura comum quase não cai. Dá para fixar outra.
- **Aba Regras:** para cada função, caixinhas do que o bot **nunca** faz. Vale mesmo com o bestiário cheio. De fábrica ele nunca vende roxa, amarela, criatura que nenhum mapa aberto dá, cópia útil nem a que passou do nível 10.
- **Correção na venda:** roxas e azuis de espécie no tier 4 saíam antes das cinzas das outras. Agora sai sempre a pior cor primeiro. **Espremer amarelas** volta desligado; se quiser, ligue em Regras.
- **A fila é só sua:** começa vazia e o bot não põe nada sozinho. **Sugerir um passo** põe um por vez, com Desfazer. Os passos que você tinha criado ou mudado ficam.
- **Criaturas:** uma lista só, com as shiny primeiro e o que falta para cada uma. Dali dá para upar, caçar cópias ou pôr na fila.
- **Tela:** letra maior, que acompanha o tamanho do monitor, com **Letra maior** e **Letra menor** no menu. No celular o painel ocupa metade da tela e recolhe sozinho quando começa a caçar.
- A janela Iniciar batalha saiu: é a aba Caçar.

## 0.31.0
- **Times melhores no mesmo tempo:** a procura sorteia mais quem tem nível alto e larga cedo quem vai mal. Vale para todos os mapas e ajuda mais nos andares altos.
- **Selada:** o andar 11 ganhou mais tempo de procura, e o melhor time achado fica guardado. Na próxima vez, a conta continua dele em vez de começar do zero.
- **Abrir o andar 11:** se o time vence às vezes (30% ou mais), mas não o bastante para repetir, o bot sobe até vencer esse andar uma vez e para.
- **O que falta:** quando o time não passa, ele diz até que andar chega e um conjunto de níveis, tiers e itens que bastaria na simulação.

## 0.30.0
- **Uma caçada que serve para tudo:** antes de lutar, o plano procura o mapa em que a mesma stamina adianta mais passos de uma vez (task, cópias, XP, item, subir a porcentagem) com um time que ainda vence. O passo da vez continua mandando. Se não houver combinação boa, ele roda sozinho, como antes.
- Na tela, os passos que vão juntos ficam com a borda verde tracejada e **Junto nesta caçada**.
- **Depois do tier máximo:** o plano sugere caçar a selada da criatura que está mais perto de despertar. Ele não desperta nem injeta nada sozinho.
- Quem já pode subir de tier passa na frente da fila.
- Selada que o time ainda não aguenta não é calculada de novo a toda hora.

## 0.29.0
- **Muito menos espera:** se a sala já tem uma formação que ganha, ela entra direto, sem calcular. Vale a que você salvou no jogo, a última que venceu ali e a que o bot já calculou. Upar e masterizar partem dela e só trocam quem não ganha XP.
- Subir a porcentagem usa o time que venceu o andar de baixo, em vez de procurar dois times por andar.
- Quando precisa procurar, para assim que o time deixa de melhorar. Mapa em que já se viu que não dá não é procurado de novo a toda hora.
- O treino não é mais interrompido para trocar por um time só um pouco diferente: a troca precisa render 15% a mais.
- **Creche com prioridade:** entra a de cor mais alta que ainda não está no nível máximo, e a shiny conta como amarela. Antes entrava a que faltava menos XP.
- **Espremer:** com o bestiário cheio, só vira poeira a amarela de espécie que já está no tier máximo. Todas as outras amarelas ficam guardadas. Dá para desligar em Configurações > O bot pode.


## 0.28.0
- **O plano é seu.** A tela inicial agora é uma lista de passos. Dá para arrastar, tirar, incluir, trocar a criatura, o mapa e onde parar, com Desfazer, mesmo com o bot rodando. Na primeira vez ela já vem montada, e quando acaba o bot segue com o que mais rende.
- **Masterizar é um passo só, em ciclo:** caçar, upar, subir o tier e repetir. A linha do passo mostra em que ponto está.
- **Venda:** cópia que ainda serve para subir uma amarela, uma shiny ou uma do plano não é mais vendida. Saem só as que não servem.
- **Dados** só são usados no passo de masterizar em que você ligar, e só com a criatura dele. A evolução automática nunca usa.
- Aba **Criaturas**: a coleção com retrato, filtros, busca e ordem. Escolha uma ou várias e mande para o plano. **Que faltam** mostra onde cai cada uma que você não tem.
- As telas Upar, Masterizar, Farmar, Zerar, Evoluir a conta, Melhores e O que não pode saíram: tudo isso virou passo do plano ou um Sim ou Não em **Configurações > O bot pode**.
- Visual novo, com o resto das funções num menu só (**⋯**).
- Caçada longa de uma cópia rara, quando é sugestão do bot, dá a vez aos outros passos e volta.
- Quem chega ao nível pedido dá a vaga para outra sem calcular o time de novo.
- Correção: no plano, o autoplay não para mais a cada 20 batalhas.

## 0.27.0
- **Evoluir a conta** (botão novo no início): o bot segue uma sequência sozinho e troca de mapa quando precisa. Pega recompensas, faz a task, sobe o tier de quem está pronta, upa, zera mapas, junta cópias e, por fim, sobe a porcentagem dos mapas. Investe só nas amarelas e nas shiny; dá para incluir roxas, azuis ou verdes. Dados vêm proibidos.
- Zerar mapas > **Subir a porcentagem**: um andar por vez, de sala em sala, até onde o seu time vence. Simula antes e não gasta stamina no andar que não dá. Precisa da melhoria Andares.
- **Task de criatura já masterizada**: as batalhas aproveitam para subir a porcentagem do mapa.
- Farmar ficou com quatro abas (Criatura, Item, Recurso e Do dia). Dá para escolher o **mapa**, que mostra quem mais cai nele, e o **time**: com as criaturas que caem ali e ainda ganham XP, ou o mais forte. **Testar sem gastar stamina** diz antes se dá.
- Melhor time: cada time mostrado tem **Usar este time** e **Lutar com este**.
- Venda: repetida verde ou melhor que nenhum mapa aberto dá não é mais vendida antes de a espécie chegar ao tier 4. As das 20 espécies mais fortes do ranking são as últimas a sair. As cinzas continuam saindo.
- Roteiro: avisa quando uma criatura forte ou rara que você vendeu ainda pode ser recomprada no Caldeirão Monstruoso.
- Correção: logo depois do STOP em Masterizar, com a evolução automática ligada, ela ainda podia usar dados com outra criatura por um instante.
- Time que perde alguém no meio do farm é refeito, em vez de parar com erro.

## 0.26.0
- **O que não pode** (menu Bot, e na tela de cada objetivo): uma lista de proibições para Batalha normal, Upar, Masterizar, Farmar e Zerar mapas, com caixas para dados, consumir cópias, vender, espremer, poção, abrir e juntar pergaminhos e creche. A trava é conferida antes de cada pedido ao jogo, então vale para o objetivo e para os automáticos, e muda na hora.
- De fábrica, **dados só rolam em Masterizar**. Antes, a evolução automática podia gastar dados com qualquer criatura que caísse, em qualquer batalha, e a tela só falava em consumir cópias.
- Zerar mapas não consome cópias, nem com a evolução ligada.
- O que você manda clicando continua funcionando. Loja, runas, pedras, forja e desencantar só saem com clique.
- O log diz, ao começar, o que não será feito, e avisa antes de a evolução automática usar dados.
- O que você tinha desmarcado nos objetivos virou proibição em todos eles.
- Trocar de versão durante um passo do Roteiro não deixa mais ligados os automáticos que eram só daquele passo.
- Janela que cresce depois de aberta não deixa mais o botão Começar fora da tela.

## 0.25.0
- Farmar > **Selada**: escolha a espécie. O bot simula seu time do andar 11 (320%) ao 15 (400%), escolhe o mapa e o andar que custam menos stamina, sobe um andar por vez e repete até cair. Se o time não aguenta, diz até que andar ele chega e não gasta stamina. Precisa da melhoria Andares.
- Despertar e seladas: o que falta na conta e em cada criatura, quantas seladas você tem, onde cai a que falta e, nas já despertadas, a melhor injeção e o custo em gold. O bot não desperta nem injeta sozinho.
- Gazer nunca é vendido nem consumido, mesmo sem trava. Selada e despertada já eram protegidas.
- Os outros objetivos voltam ao primeiro andar antes de lutar. Antes, lutavam no último andar que você tinha usado no mapa.
- Histórico: cada andar aparece separado, com a XP e o gold dele.

## 0.24.0
- Upar: dá para marcar uma ou mais criaturas. Elas têm prioridade no time e o treino para quando todas chegam ao nível máximo do tier. Nesse modo ele não liga a evolução, então não consome cópias nem dados. Sem marcar ninguém, o bot escolhe, como antes.
- Quem você escolher em Upar ou Masterizar sai da creche para lutar.
- Melhores criaturas: cada uma tem os botões **Upar** e **Masterizar**, que abrem a tela com ela já escolhida. O botão Treinar antigo fazia o ciclo inteiro, com cópias, e não avisava no nome. O Ranking geral também ganhou botões.
- Caçar uma criatura que falta: tenta os outros mapas quando o primeiro é difícil demais.
- Começar um objetivo com outro rodando: o bot pergunta, espera a batalha terminar e troca.

## 0.23.0
- Venda automática: não vende mais com espaço sobrando. Começa quando o bestiário passa de 90% ocupado (configurável), tira as piores primeiro, inclusive as antigas, e para ao voltar a esse ponto.
- Creche: não leva mais quem está nos últimos treinos guardados. Isso obrigava o bot a calcular o time de novo.
- Item que foi para a forja ou virou poeira não descarta mais o time guardado: entra outro igual.
- Dados: enquanto masteriza uma criatura, a evolução automática não gasta dados com outras.
- Masterizar: escolhe o mapa pela stamina total, de treino mais cópias. Antes ficava em mapa de pouca XP só porque a criatura caía nele.
- A XP e o gold do boosted agora entram na conta do mapa do dia. Quando o boosted muda, o Upar refaz a conta com a batalha rodando.
- Task de caça: se o primeiro mapa é difícil demais, tenta os outros que têm a criatura.
- Forja: gasta primeiro o par que nenhum time do bot usa.

## 0.22.1
- Vagas: vende primeiro as criaturas que não servem de cópia e só depois espreme amarelas sem uso. Antes, uma amarela de espécie já no tier 4 saía na frente de criaturas piores.
- Repetidas que só virariam cópia com dados não ficam mais guardadas enquanto a principal ainda precisa de XP, a não ser a que você está treinando.
- Configurações de venda: opção para nunca espremer sozinho.

## 0.22.0
- Masterizar e Upar: dá para escolher o mapa, inclusive **Boosted de hoje**, que acompanha o mapa do dia. Em Masterizar, a criatura fica fixa no time e as outras vagas vão para quem também ganha XP.
- Botão Testar sem gastar stamina: diz a chance de vencer naquele mapa, o time, quantas ganham XP e quantas vitórias faltam.
- Iniciar batalha e Melhor time: novo critério **Mais XP para todas as criaturas**, que leva o máximo de criaturas que ganham XP e ainda vence.

## 0.21.3
- Masterizar e Upar mostram também as criaturas shiny quando você tem outra mais avançada da mesma espécie. As cópias da espécie ficam guardadas enquanto a shiny não chegar ao tier 4.
- Times calculados ficam guardados de verdade. Antes, um item que caía, um nível que subia ou o boosted do dia jogavam a conta fora. Agora só se procura de novo ao abrir um mapa, ou quando o time guardado para de vencer.
- Upar: quem chega ao nível máximo dá a vaga para a próxima da fila, sem procurar mapa e time de novo. Uma vez por dia a conta é refeita com a batalha rodando.
- Farmar, Zerar mapas e Iniciar batalha não procuram de novo num mapa já calculado até a conta ficar mais forte.
- Mais opções: botão Recalcular os times do zero.

## 0.21.2
- Instalação pelo Tampermonkey também no computador. As atualizações agora vêm da branch padrão do repositório; quem já instalou recebe a mudança sozinho.
- Entrou a base de dados do jogo extraída da wiki, em `dados/`.
- README refeito, com instalação, limites, o que já foi testado no jogo real e licenças. As contas do bot foram para `docs/como-decide.md`.

## 0.21.1
- Loja de melhorias: Stamina máxima +1, com o ganho pelas Supreme que você tem e quantas é preciso usar para o gold voltar.

## 0.21.0
- Farmar > Poções: pega as recompensas prontas, caça e entrega a task (que dá poção Ultimate e, a partir de 29 entregues, Supreme), pega a próxima e treina em grupo enquanto ela não chega.
- A tela mostra quanto da stamina gasta volta em poções no seu histórico, e o andamento conta as que caíram.
- Supreme: novo limite "Supreme que ainda posso usar". Sai só quando não há poção menor, desconta a cada uso e nunca se renova sozinho. "Usar poções até o tipo" agora vai até a Ultimate.

## 0.20.0
- Nova organização: "Batalhar para..." com quatro objetivos, Upar, Masterizar, Farmar e Zerar mapas. Cada um abre uma tela com pouca coisa para escolher e o resto em "Mais opções", que vale na hora.
- Cada objetivo liga sozinho os automáticos de que precisa e devolve como estava no fim ou no STOP.
- Farmar é novo: criatura ou item na quantidade que você quiser, gold, poeira, task de caça e boosted. A venda não leva as criaturas que você mandou farmar.
- Enquanto roda, a janela vira o quadro de andamento: o que está fazendo, o que falta e o que gastou.
- Automáticos ganharam janela própria, com um interruptor para cada. Os menus agora são Batalhar, Criaturas, Itens e Bot.
- Tutorial com prints em docs/tutorial.md. `npm run prints` refaz todos com criaturas inventadas.

## 0.19.0
- Masterizar criatura: o caminho inteiro até o tier 4, tier por tier, e a escolha entre com dados e sem dados, com o custo médio de cada uma.
- Focar nela (era "Até o máximo"): a escolhida tem vaga fixa enquanto ganha XP, e as outras vagas treinam quem precisa, se o time continuar vencendo com folga.
- Quando o limite de dados acaba no meio, o bot segue só com as cópias que caem na cor certa.
- Treino em grupo: 10 criaturas disputam as vagas por vez, na ordem da sequência das melhores, e quem está treinando continua até o nível máximo. O log diz por que cada uma entrou ou saiu.
- Treinos guardados: o mapa e o time de cada treino ficam no navegador, também depois de recarregar. O próximo clique confere o time em um segundo e já começa. Se algo mudou, a conta é refeita com a batalha rodando, e o time só é trocado se aparecer um melhor.
- Farmar e zerar fases usam primeiro o time já calculado do mapa.
- Log: criatura que acabou de cair não aparece mais como nível 99.

## 0.18.1
- Masterizar não gasta mais dados logo que a criatura sobe de tier. A ordem agora é treinar no mapa onde ela cai, caçar o que faltar e só então rolar, com o nível no máximo do tier e repetidas que bastem para fechar as cópias da cor pedida.

## 0.18.0
- Log e histórico dizem o que aconteceu com cada coisa: criatura, tier, nível, genes, valor e motivo de cada venda, o que foi consumido e para quem, cada dado, pergaminho, poção, item, runa, compra e recompensa. Cada batalha também ganha uma linha com o que caiu.
- Dados > Histórico: filtro por tipo e resumo do dia. Guarda os últimos 1.000 registros.
- Celular: janelas na largura da tela, botões maiores com nome, e o bot começa recolhido embaixo. Versão para gerenciador de scripts em `mod/bestiarybot-ng.user.js`, que se atualiza sozinha.
- Conta aberta em dois aparelhos: antes de vender, consumir, rodar dados ou desmanchar, o bot relê a conta (no máximo a cada 2 minutos) e não gasta nada que tenha mudado no outro aparelho.

## 0.17.0
- Melhores criaturas: ranking geral de força, medido no motor do jogo e igual para qualquer conta, e a sequência que rende mais na conta aberta.
- Roteiro: o passo de evoluir segue essa sequência. Se você ainda não tem a criatura, ele manda caçar a primeira.
- Masterizar em fila segue a mesma ordem.

## 0.16.0
- Roteiro: criatura com 100% de genes, ou a que a trilha do despertar pede, ganha um passo próprio para farmar as cópias ou treinar, com o mapa, as vitórias e a stamina esperadas.
- Juntando cópias, o time leva junto quem ainda precisa de XP, se continuar vencendo com folga.
- Vagas: com a evolução automática ligada, primeiro consome as cópias que já sobem alguém de tier; só depois vende sobra.
- Enquanto farma uma espécie, a venda automática não leva as repetidas que ainda viram cópia com dados.
- Masterizar: genes completos passam na frente da lista e da fila.

## 0.15.0
- Rodar stats refeito: os 5 genes com barra e valor, quantos genes cada dado roda, quais vão rodar (clique para trocar) e o resultado de cada dado. A janela continua na mesma criatura.
- Novo botão "Rodar 1 dado", que só confirma na primeira vez de cada criatura, e "Parar" no meio de uma sequência.
- Cópias para o tier: mostra o resultado de cada cópia sem fechar a janela.
- A venda automática não toca em criatura que você rolou à mão.

## 0.14.1
- O que falta: também simula suas criaturas despertadas (nível 50, genes em 20), quando mais nada resolve.

## 0.14.0
- Janela Meus mapas: a chance de vitória em cada mapa aberto, guardada entre sessões, e um botão para calcular os que faltam.
- O que falta: nos mapas em que você não vence, o bot simula níveis, tiers, itens e criaturas novas, e mostra só o que muda o resultado. O roteiro também avisa dos mapas travados.
- Iniciar batalha usa na hora o time guardado do mapa se ele ainda vencer 90% ou mais.
- A procura mede o dano somado, então um chefe que se cura no meio da luta não parece mais intocado.

## 0.13.2
- O roteiro não sugere mais pedra do saber para criatura que está na creche, que o jogo recusa. Se ela estiver lutando, o bot avisa em vez de tentar.

## 0.13.1
- Caça a shiny usa só pergaminho Exceptional, o único que pode dar shiny. As versões anteriores gastavam os tipos baixos, com base numa leitura errada da wiki.

## 0.13.0
- Iniciar batalha abre uma janela com as escolhas: melhor time ou o time do mapa, autoplay ou uma batalha só, objetivo e limite de batalhas. Elas ficam guardadas.
- Com o melhor time, só luta se a chance passar do mínimo (60%, em Configurar, Batalha). Em mapa já calculado, a procura leva 10 segundos.
- Visual: botões grandes para Iniciar, Roteiro e Melhor time; ícones separados por grupo; luz de ligado; gold e mapa no rodapé; hora apagada no log.
- As janelas recolhem (botão ou dois cliques na barra), com o STOP sempre à mão, e a que você clica vem para a frente.

## 0.12.3
- Melhor time funciona no King of the Hill, contra o time do rei atual.

## 0.12.2
- Tokens de Natal das invasões só aparecem para quem tem o passe VIP, como o jogo exige.

## 0.12.1
- Uma recompensa recusada pelo jogo (já pega em outro aparelho) não trava as outras. Janela do roteiro maior.

## 0.12.0
- **Roteiro**: analisa a conta e põe em ordem o que mais vale a pena fazer, com um botão em cada passo.
- **Quests automáticas**: recompensas prontas (nível, concha diária, quests, tokens de Natal), entrega e troca da task de caça. A task também pode ser caçada pelo bot.
- **Loja de melhorias**: o que falta, para que serve, preço e ordem sugerida. Compra só com gold e com confirmação.
- **Vagas no bestiário**: com a venda automática ligada, o bot deixa vagas livres antes e durante a caça. Evolui primeiro, espreme amarelas sem uso por poeira e vende o que menos faz falta.
- **Runas, pedras do saber e despertar**: qual criatura está mais perto, o que falta, e uso das runas com confirmação.
- Itens parados viram poeira, com confirmação.
- O treino em grupo dá preferência a quem já tem as cópias para subir de tier.
- Correção: despertar consome uma criatura selada, não uma amarela. A venda não guarda mais amarela para isso.

## 0.11.0
- Código dividido em módulos, montado com esbuild, com regras de organização conferidas a cada envio. Nada muda no uso.
- A venda guarda uma amarela de quem está no tier 4, para despertar. (Regra errada, corrigida na 0.12.0.)

## 0.10
- Evolução automática e abertura de pergaminhos amarelos, com o autoplay rodando.
- Venda de sobras de espécies no tier 4. O treino espera a stamina quando as poções acabam.

## 0.9
- Treino em grupo, creche automática, dados de stats e melhoria de itens.
- Subir tier, itens e dados funcionam durante o treino. A XP conta inimigo só até o nível 50.

## 0.8
- Masterizar até o máximo e em fila, caça a shiny, dados de batalha e configurações numa janela só.
