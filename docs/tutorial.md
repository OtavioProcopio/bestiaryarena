# Tutorial do BestiaryBot NG

As criaturas e os números dos prints são inventados. Para instalar, veja o [README](../README.md#instalar).

## 1. Escolha para que batalhar

![Tela inicial](tutorial/inicio.jpg)

Tudo começa desligado. Os cinco botões grandes são os objetivos. Embaixo ficam o que fazer agora (**Roteiro**), a ordem das criaturas (**Melhores**), os **Automáticos** e o **Histórico**.

A linha de baixo mostra stamina, vagas no bestiário, pergaminhos, poções, gold e o mapa aberto.

## 2. Evoluir a conta: o bot segue sozinho

![Evoluir a conta](tutorial/conta.jpg)

A tela mostra a sequência de agora. Ao **Começar**, o bot faz o primeiro passo, olha a conta de novo e segue, trocando de mapa quando precisa.

Em **Investir em**, escolha a cor mínima dos genes. De fábrica são **só amarelas**, e as shiny entram sempre. Ele consome cópias para subir o tier delas, mas não usa dados, a menos que você libere em **Proibir**. O limite de batalhas fica em **Mais opções**.

## 3. Upar: XP para quem você escolher

![Upar](tutorial/upar.jpg)

A lista mostra quem ainda ganha XP. **Marque uma ou mais** para upar só elas até o nível máximo do tier: as vagas que sobram no time vão para outras que também ganham XP. Nesse modo ele não gasta dados nem consome cópias. Se você já tinha ligado a evolução em Automáticos, ela continua consumindo cópias, a menos que você proíba.

Sem marcar ninguém, é só clicar em **Começar**: o bot escolhe o mapa e o time, e troca quem chega ao máximo. Da segunda vez em diante, ele começa pelo último treino, sem calcular tudo de novo.

Em **Mapa** você pode mandar lutar em um mapa só, ou em **Boosted de hoje**, que muda junto com o jogo.

## 4. Masterizar: uma criatura até o máximo

![Masterizar](tutorial/masterizar.jpg)

1. Escolha a criatura. As quatro de cima são as mais perto de evoluir. Em **Qual** também dá para pedir todas, uma depois da outra.
2. O quadro mostra o caminho tier por tier: XP que falta e cópias de cada cor.
3. Escolha **Com dados** ou **Sem dados**. Cada opção diz quanto deve custar.
4. **Começar.** O bot treina, caça as cópias e sobe o tier. Os dados só entram no fim de cada tier, para fechar as cópias da cor pedida.

### Escolher o mapa

![Masterizar em um mapa escolhido](tutorial/masterizar-mapa.jpg)

Em **Mapa**, escolha onde treinar ou deixe **O bot escolhe**. A criatura fica fixa no time e as outras vagas vão para quem também ganha XP. Se as cópias que faltam não caem nesse mapa, só para elas o bot vai a outro.

**Testar sem gastar stamina** luta em memória e diz a chance de vencer, quantas ganham XP e quantas vitórias faltam.

> As cópias são consumidas sem perguntar de novo. Trave no jogo as que você não quer perder.

## 5. Farmar

![Farmar](tutorial/farmar.jpg)

Escolha a aba e o **Tipo**: criatura comum ou selada, item, gold, poeira, poções, task ou boosted. Para criatura e item, diga quantos: o bot para sozinho quando conseguir. O quadro mostra o melhor mapa e a stamina média.

Em **Mapa**, cada opção mostra quem mais cai ali. Em **Time**, **Com quem cai no mapa** leva as suas dessas espécies que ainda ganham XP, então elas upam enquanto as cópias caem. **Testar sem gastar stamina** diz antes a chance de vencer e quem ganha XP. Se não der com elas, o bot vai com o time mais forte.

Na **task** de uma criatura que você já masterizou, as batalhas aproveitam para subir a porcentagem do mapa.

### Poções de stamina

![Farmar poções](tutorial/pocoes.jpg)

Todo mapa devolve em poções a mesma parte da stamina gasta, então não existe mapa melhor para isso. O que rende a mais são as recompensas. Em **Poções**, o bot:

1. pega o que está pronto: nível, concha diária e quests;
2. caça a sua task, entrega e já pega a próxima. A poção da entrega melhora com o número de tasks: Mini, Strong (3), Great (8), Ultimate (16) e **Supreme a partir de 29**. Vem uma task nova a cada 6 horas;
3. enquanto a próxima não chega, treina em grupo, para a stamina virar XP em vez de ficar parada no máximo.

A poção Supreme nunca é usada sem você liberar. Em **Mais opções**, **Supreme que ainda posso usar** diz quantas; cada uso desconta uma, e no zero ele para de usar.

### Selada: para passar do nível 50

![Farmar selada](tutorial/selada.jpg)

Para despertar uma criatura você precisa de uma **selada** da mesma espécie, ou de um Gazer. Shiny não entra nisso. Selada só cai do andar 11 (320%) para cima, então antes compre a melhoria **Andares** na loja.

Escolha a espécie e clique em **Testar sem gastar stamina**: o bot diz se o seu time aguenta, em que mapa e andar, e quanto custa em média. Em **Começar**, ele sobe um andar por vez e fica no melhor até cair. Se o time não aguenta, ele diz até que andar chega e não luta.

O que falta para cada criatura fica em **Criaturas > Despertar e seladas**. O bot não desperta nem injeta sozinho.

![Despertar e seladas](tutorial/despertar.jpg)

## 6. Zerar mapas

![Zerar mapas](tutorial/zerar.jpg)

O bot acha um time para cada fase aberta que falta e luta. As que ele não consegue vencer são puladas sem gastar stamina. Em **Batalhar > Meus mapas**, **O que falta** diz o que melhorar para vencer.

### Subir a porcentagem

![Subir a porcentagem](tutorial/subir.jpg)

Nos mapas que você já venceu, o bot sobe um andar por vez, de sala em sala, começando pelos mais baixos. Cada andar soma 20%: o 11 é 320% e o último, o 15, é 400%. Antes de cada um ele simula, e se o time não vence passa para o próximo mapa sem gastar stamina. Precisa da melhoria **Andares**, da loja.

Andar mais alto dá um pouco mais de chance de shiny, mas ela continua muito rara. Do 11 em diante caem as seladas.

## 7. O que ele liga sozinho

Cada objetivo liga os automáticos de que precisa (poção, venda, subir tier, pergaminhos e creche) e, no fim, tudo volta ao que estava. Para ele não ligar nada, mude em **Configurações > Batalha**.

### O que cada função não pode

![O que não pode](tutorial/proibir.jpg)

Em **Proibir**, na tela do objetivo, marque o que ele não deve fazer. A lista completa fica em **Bot > O que não pode**, com uma aba por função. **Batalha normal** vale quando nenhum objetivo está rodando.

O que está marcado não acontece enquanto aquela função roda, nem com o automático ligado, e a mudança vale na hora. O que você mesmo manda clicando continua funcionando. De fábrica, **dados só rolam em Masterizar**, e Zerar mapas não consome cópias.

Limites, chances mínimas e o botão **Recalcular os times do zero** ficam em **Mais opções**. Os times calculados ficam guardados, então você só precisa do botão se quiser uma procura nova:

![Mais opções](tutorial/mais-opcoes.jpg)

## 8. Enquanto roda

![Andamento](tutorial/rodando.jpg)

A janela mostra o que está fazendo, o que falta e o que já gastou. O texto embaixo conta cada batalha, venda e cópia consumida.

**STOP** para o objetivo e mantém o que você já tinha ligado antes. Outro **STOP** desliga tudo.

## 9. Automáticos por conta própria

![Automáticos](tutorial/automaticos.jpg)

Servem para quando você joga por conta própria. O botão ao lado de cada um abre os ajustes dele. Se a função que está rodando proíbe algum, aparece em vermelho.

## 10. Roteiro

![Roteiro](tutorial/roteiro.jpg)

O que mais vale a pena na conta agora, em ordem. O que gasta algo sem volta mostra antes o que será gasto.

## 11. Melhores

![Melhores criaturas](tutorial/melhores.jpg)

A ordem que mais rende na sua conta. **Upar** e **Masterizar** abrem a tela do objetivo com a criatura já escolhida, e nada começa antes de você clicar em **Começar**. **Caçar** aparece nas que você ainda não tem e já começa a lutar.

## 12. Melhor time

![Melhor time](tutorial/melhor-time.jpg)

Em **Batalhar > Melhor time**, clique em **Mapa atual**. Cada time tem dois botões: **Usar este time** só coloca no mapa, e **Lutar com este** abre a tela para começar.

## No celular

| Início | Masterizar | Rodando |
| --- | --- | --- |
| ![Início no celular](tutorial/celular-inicio.jpg) | ![Masterizar no celular](tutorial/celular-masterizar.jpg) | ![Rodando no celular](tutorial/celular-rodando.jpg) |

O bot começa recolhido embaixo: o **+** abre e o **–** recolhe, sempre com o STOP à mão. O jogo precisa ficar aberto na tela.
