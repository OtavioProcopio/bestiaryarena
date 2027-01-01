# Tutorial do BestiaryBot NG

As criaturas e os números dos prints são inventados. Para instalar, veja o [README](../README.md#instalar).

## 1. Caçar

![Caçar](tutorial/cacar.jpg)

É a tela de todo dia. Escolha e clique no botão verde:

- **Mapa:** toque no nome para trocar. Dá para procurar pelo mapa ou pela criatura que cai nele. Embaixo aparece o que cai ali e o que falta de cada uma na sua conta.
- **Dificuldade:** **A que mais rende** compara os andares em que o seu time vence. Ou fixe uma porcentagem. A próxima abre quando você vence a anterior.
- **Time:** **Mais XP** leva quem ainda precisa upar, **Mais rápido** só quer vencer logo e **O que pus no mapa** usa o time que você montou no jogo. Dá para levar sempre uma criatura.
- **Parar:** sem parar ou depois de tantas batalhas.

**Ver a chance antes** testa tudo isso sem gastar stamina.

![Escolher o mapa](tutorial/mapas.jpg)

## 2. Criaturas

![Criaturas](tutorial/criaturas.jpg)

As que ainda evoluem, com as **shiny primeiro** e depois pela cor. Cada linha diz quanto falta de nível e de cópias; borda verde é quem já pode subir de tier. Toque numa para **Upar agora**, **Caçar cópias** ou pôr na fila.

## 3. Regras: o que o bot nunca faz

![Regras](tutorial/regras.jpg)

Cada função tem uma chave para ligar ou desligar e caixinhas do que ela **nunca** pode tocar. Marcou, já vale, **mesmo com o bestiário cheio**: nesse caso ele avisa e não vende.

De fábrica, ele nunca vende roxa, amarela, criatura que nenhum mapa aberto dá, cópia que serve para as suas melhores nem a que passou do nível 10. O que sobra sai sempre da pior cor para a melhor. Você também pode proibir uma espécie pelo nome ou um mapa.

O que você manda clicando passa pelas chaves. As caixinhas valem também para **⋯ > Vender criaturas**.

> Trave no jogo as criaturas que você não quer perder de jeito nenhum.

## 4. Fila

![Fila](tutorial/fila.jpg)

Serve para deixar várias coisas em ordem. Ela é só sua: começa vazia e o bot não põe nada sozinho.

| Para | Faça |
| --- | --- |
| Incluir um passo | **+ Pôr na fila** |
| Ver uma ideia do bot | **Sugerir um passo**. Não gostou, **Desfazer** |
| Mudar a ordem | Arraste pelos pontinhos da esquerda |
| Ajustar ou tirar | Toque no passo, ou no **✕** |

![Pôr na fila](tutorial/adicionar.jpg)

**Masterizar** é um ciclo: **Caçar** as cópias, **Upar** até o máximo do tier, **Subir** o tier e começar de novo, até o tier 4 no nível 50. A linha do passo mostra em que ponto está. Os **dados** só saem se você ligar naquele passo.

Quando uma caçada serve a mais de um passo, os outros aparecem com a borda verde tracejada e **Junto nesta caçada**. Com uma porcentagem fixa no passo, ele roda sozinho.

Passo pronto sai da lista. Passo que não dá agora é pulado, com o motivo em amarelo, e tentado de novo mais tarde. Em **Mais tipos** ficam caçar uma criatura, selada, item, gold, poeira, poções e boosted.

## 5. Enquanto roda

![Rodando](tutorial/rodando.jpg)

Em cima aparecem o que ele está fazendo e o que já rendeu. A linha de baixo mostra o último registro; clique nela para ver tudo.

**STOP** para e mantém os automáticos que você já tinha ligado. Outro **STOP** desliga tudo.

## 6. Automáticos

Caçando ou com a fila, o bot liga sozinho o que precisa e, no fim, devolve ao que estava. Para usar jogando por conta própria, ligue em **⋯ > Automáticos**:

![Automáticos](tutorial/automaticos.jpg)

## 7. O resto fica no menu ⋯

![Menu](tutorial/menu.jpg)

Letra pequena ou grande demais? **Letra maior** e **Letra menor**.

**Dicas** mostra o que vale fazer e a fila não faz sozinha, como compras e runas:

![Dicas](tutorial/dicas.jpg)

**Melhor time** calcula para o mapa aberto. **Usar este time** só coloca no mapa; **Lutar com este** leva à aba Caçar:

![Melhor time](tutorial/melhor-time.jpg)

**Despertar e seladas** diz o que falta para passar do nível 50. O bot não desperta nem injeta sozinho:

![Despertar e seladas](tutorial/despertar.jpg)

## No celular

| Caçar | Criaturas | Regras | Rodando |
| --- | --- | --- | --- |
| ![Caçar no celular](tutorial/celular-cacar.jpg) | ![Criaturas no celular](tutorial/celular-criaturas.jpg) | ![Regras no celular](tutorial/celular-regras.jpg) | ![Rodando no celular](tutorial/celular-rodando.jpg) |

O painel aberto ocupa a metade de baixo, e o jogo continua à vista em cima. Quando começa a caçar ele recolhe sozinho, com o STOP à mão: o **+** abre e o **–** recolhe. O registro fica em **⋯ > Registro**. O jogo precisa ficar aberto na tela.
