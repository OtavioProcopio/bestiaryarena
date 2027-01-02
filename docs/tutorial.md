# Tutorial do BestiaryBot NG

As criaturas e os números dos prints são inventados. Para instalar, veja o [README](../README.md#instalar).

## 1. Caçar

![Caçar](tutorial/cacar.jpg)

É a tela de todo dia. Escolha e clique no botão verde:

- **Mapa:** toque no nome para trocar. Dá para procurar pelo mapa ou pela criatura que cai nele. Embaixo aparece o que cai ali e o que falta de cada uma na sua conta.
- **Dificuldade:** **A que mais rende** compara os andares em que o seu time vence. Ou fixe uma porcentagem. A próxima abre quando você vence a anterior.
- **Time:** **Mais XP** leva quem ainda precisa upar, **Mais rápido** só quer vencer logo e **O que pus no mapa** usa o time que você montou no jogo.
- **Quem vai:** em **+ Pôr**, escolha uma ou várias criaturas, até as fracas. O bot acha a posição e os itens e completa as vagas. Com **Só estas** marcado, vão só elas.
- **Parar:** sem parar ou depois de tantas batalhas.
- **Ritmo:** **Assistir** usa o autoplay. **Pular** aperta o botão Pular do jogo em cada batalha.

![Pular batalha](tutorial/pular.jpg)

**Pular** serve para gastar poção e andar rápido. Cada batalha custa 2 de stamina a mais, com o mesmo prêmio. Num mapa de 15 isso é pouco (13%); num de 3, é 67%. Diga quantas poções ele pode beber cada vez que você começa. Acabou o limite, ele segue assistindo, sem beber mais. Vale também para a Fila, e as poções que você mandou guardar continuam guardadas.

**Ver a chance antes** testa tudo isso sem gastar stamina.

![Escolher quem vai](tutorial/escolher.jpg)

![Escolher o mapa](tutorial/mapas.jpg)

## 2. Criaturas

![Criaturas](tutorial/criaturas.jpg)

As que ainda evoluem, com as **shiny primeiro** e depois pela cor. Cada linha diz quanto falta de nível e de cópias; borda verde é quem já pode subir de tier. Toque numa para **Upar agora**, **Caçar cópias** ou pôr na fila.

**Duas da mesma espécie?** A principal é a que o bot upa e masteriza, e ele avisa quando há outra amarela com genes bem melhores. Toque na linha e em **Tornar principal** para trocar. A fila acompanha, e dá para desfazer.

A que deixou de ser principal fica guardada: o bot não vende nem gasta. Se quiser usá-la para subir a nova, marque **Pode gastar como cópia**. Ela some, com nível e tudo, e só serve para o tier que pede a cor dela: amarela, só do tier 3 para o 4. O bot usa antes as outras cópias.

## 3. Configurações: o que o bot pode e nunca faz

![Configurações](tutorial/configuracoes.jpg)

A engrenagem ⚙ no topo abre esta tela. Cada função tem uma chave para ligar ou desligar, caixinhas do que ela **nunca** pode tocar e os ajustes dela. O que você muda **salva sozinho**, e vale **mesmo com o bestiário cheio**: nesse caso ele avisa e não vende. **Voltar ao padrão** desfaz só a parte aberta.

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

Em cima aparecem o que ele está fazendo e o que já rendeu. Numa faixa no topo da tela fica a **última ação**, em uma linha. O jogo desce um pouco para dar lugar a ela, então ela não cobre nenhum botão. Quando ele faz uma conta demorada, a linha diz qual é e a **porcentagem** dela. Clique na linha para abrir o registro inteiro, do mais novo para o mais antigo.

Nos slots do próprio jogo, ao lado do nível, aparece a **porcentagem** já feita para o próximo nível. Quem está no nível máximo do tier fica sem número. Para desligar: Configurações, Tamanho da tela.

O time que já venceu num mapa volta direto, mesmo depois de recarregar a página. O bot só procura outro quando ele deixa de vencer ou a sua conta fica bem mais forte.

**STOP** para e mantém os automáticos que você já tinha ligado. Outro **STOP** desliga tudo.

Enquanto luta, ele cuida do resto: confirma a creche, sobe de tier, vende sobra, pega recompensa e já calcula a próxima batalha. Quem está lutando não é vendida nem gasta.

## 6. Automáticos

Caçando ou com a fila, o bot liga sozinho o que precisa e, no fim, devolve ao que estava. Para usar jogando por conta própria, ligue em **⋯ > Automáticos**:

![Automáticos](tutorial/automaticos.jpg)

## 7. O resto fica no menu ⋯

![Menu](tutorial/menu.jpg)

Letra ou painel pequenos demais? **Tamanho da tela** tem três tamanhos de painel e a letra maior ou menor.

**Dicas** mostra o que vale fazer e a fila não faz sozinha, como compras e runas:

![Dicas](tutorial/dicas.jpg)

**Melhor time** calcula para o mapa aberto. **Usar este time** só coloca no mapa; **Lutar com este** leva à aba Caçar:

![Melhor time](tutorial/melhor-time.jpg)

Não precisa esperar com a janela aberta. O **–** minimiza e a conta segue: a faixa do topo mostra a porcentagem, e um toque nela traz a janela de volta. O **×** para a conta e guarda o melhor time até ali. Reabriu, está tudo lá. **Mapa atual** outra vez procura mais.

| ![Procurando](tutorial/celular-melhor-time.jpg) | ![Minimizado](tutorial/celular-minimizado.jpg) | ![Achou](tutorial/celular-achou.jpg) |
|---|---|---|

**Despertar e seladas** diz o que falta para passar do nível 50. O bot não desperta nem injeta sozinho:

![Despertar e seladas](tutorial/despertar.jpg)

## No celular

O bot começa **encolhido** numa abinha na lateral, e o jogo fica livre. Um toque abre; o **–** encolhe de novo. Arraste a abinha para onde não atrapalhe, dos dois lados. Com ele trabalhando, ela mostra as vitórias e ganha o **STOP**; calculando, mostra a porcentagem.

| Encolhido | Aberto | Registro |
| --- | --- | --- |
| ![Encolhido](tutorial/celular-encolhido.jpg) | ![Rodando no celular](tutorial/celular-rodando.jpg) | ![Registro no celular](tutorial/celular-registro.jpg) |

| Caçar | Criaturas | Configurações |
| --- | --- | --- |
| ![Caçar no celular](tutorial/celular-cacar.jpg) | ![Criaturas no celular](tutorial/celular-criaturas.jpg) | ![Configurações no celular](tutorial/celular-configuracoes.jpg) |

Deitado também funciona:

![Celular deitado](tutorial/celular-deitado.jpg)

O jogo precisa ficar aberto na tela. A caixinha **Confirme** dos prints é a verificação do próprio jogo: quem responde é você, nunca o bot.
