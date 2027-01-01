# Tutorial do BestiaryBot NG

As criaturas e os números dos prints são inventados. Para instalar, veja o [README](../README.md#instalar).

## 1. O plano

![Plano](tutorial/plano.jpg)

O bot faz uma lista de passos, **de cima para baixo**. Na primeira vez ela já vem montada com o que faz a sua conta evoluir mais rápido. Nada roda antes de você clicar em **Começar**.

A lista é sua:

| Para | Faça |
| --- | --- |
| Mudar a ordem | Arraste pelos pontinhos da esquerda |
| Tirar um passo | **✕**. Se errou, **Desfazer** aparece embaixo |
| Ajustar um passo | Clique nele |
| Incluir outro | **+ Adicionar ao plano** |
| Refazer as sugestões | **Montar de novo**. O que você criou ou mudou fica |

Quando uma caçada serve a mais de um passo, os outros aparecem com a borda verde tracejada e **Junto nesta caçada**. O bot procura sozinho o mapa que junta mais coisas, para gastar menos stamina.

Dá para mexer com o bot rodando: ele termina a batalha e segue a lista nova. O plano fica guardado no navegador.

Passo pronto sai da lista. Passo que não dá agora é pulado, com o motivo em amarelo, e tentado de novo mais tarde.

## 2. Masterizar é um ciclo

Masterizar é um passo só, e a linha embaixo dele mostra onde está: **Caçar** as cópias, **Upar** até o nível máximo do tier, **Subir** o tier e começar de novo, até o tier 4 no nível 50. As cópias que caem enquanto ela upa já contam.

Clique no passo para ajustar:

![Ajustar um passo](tutorial/passo.jpg)

- **Criatura:** troque por outra.
- **Mapa:** deixe com o bot, escolha um ou use o boosted do dia. **Testar o time** diz antes, sem gastar stamina, se dá para vencer.
- **Parar no:** até o fim ou só até um tier.
- **Dados:** de fábrica não usa. Se você ligar, só saem neste passo, no fim de cada tier e quando as repetidas guardadas bastam.
- A conta embaixo diz quanto falta até o fim, com e sem dados.

> As cópias são consumidas sem perguntar de novo. Trave no jogo as que você não quer perder.

## 3. O que dá para colocar no plano

![Adicionar ao plano](tutorial/adicionar.jpg)

- **Upar** aceita várias criaturas no mesmo passo e um nível para parar. Não consome cópias.
- **Caçar criatura** serve também para as que você ainda não tem. Você diz quantas.
- **Caçar selada** é para despertar. Só cai do andar 11 (320%) para cima e precisa da melhoria **Andares**, da loja. Se o time só vence o 11 de vez em quando, o bot abre esse andar uma vez e para. Se não vence, **Testar o time** mostra até onde ele chega e o que melhorar.
- **Task de caça** fica no plano: quando há task ele faz, entrega e pega a próxima; quando não há, os outros passos andam.
- **Subir a porcentagem** sobe um andar por vez, de sala em sala.
- **Farmar poções** alterna task e treino, que é o que mais devolve stamina.

## 4. Suas criaturas

![Criaturas](tutorial/criaturas.jpg)

**Vale investir** mostra as amarelas, as shiny e as que estão no plano. Toque em uma ou mais e escolha **Upar**, **Masterizar** ou **Caçar mais**: elas entram no fim do plano. O ✓ verde marca quem já está nele, e o ▲ quem já pode subir de tier.

**Que faltam** traz as que você ainda não tem, da mais forte para a mais fraca, e onde cada uma cai:

![As que faltam](tutorial/faltam.jpg)

## 5. Enquanto roda

![Rodando](tutorial/rodando.jpg)

O passo atual fica verde. Em cima aparecem o que ele está fazendo e o que já rendeu. A linha de baixo mostra o último registro; clique nela para ver tudo.

**STOP** para o plano e mantém os automáticos que você já tinha ligado. Outro **STOP** desliga tudo. Ao começar de novo, ele continua de onde parou.

## 6. O que ele pode fazer sozinho

![O bot pode](tutorial/pode.jpg)

Em **⋯ > Configurações > O bot pode**, diga **Sim** ou **Não** para vender, consumir cópias, beber poção e o resto. Vale para tudo. O que você manda clicando funciona sempre.

**Venda:** cópia que ainda serve para subir uma criatura que vale investir não é vendida. Saem só as que não servem, e só quando o bestiário enche.

O plano liga sozinho o que precisa e, no fim, devolve ao que estava. Para usar jogando por conta própria, ligue em **⋯ > Automáticos**:

![Automáticos](tutorial/automaticos.jpg)

## 7. O resto fica no menu ⋯

![Menu](tutorial/menu.jpg)

**Dicas** mostra o que vale fazer e o plano não faz sozinho, como compras e runas:

![Dicas](tutorial/dicas.jpg)

**Melhor time** calcula para o mapa aberto. **Usar este time** só coloca no mapa; **Lutar com este** abre a tela para começar:

![Melhor time](tutorial/melhor-time.jpg)

**Despertar e seladas** diz o que falta para passar do nível 50. O bot não desperta nem injeta sozinho:

![Despertar e seladas](tutorial/despertar.jpg)

## No celular

| Plano | Criaturas | Rodando |
| --- | --- | --- |
| ![Plano no celular](tutorial/celular-plano.jpg) | ![Criaturas no celular](tutorial/celular-criaturas.jpg) | ![Rodando no celular](tutorial/celular-rodando.jpg) |

O bot começa recolhido embaixo: o **+** abre e o **–** recolhe, sempre com o botão de começar ou parar à mão. O jogo precisa ficar aberto na tela.
