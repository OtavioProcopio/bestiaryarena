# BestiaryBot NG

Mod para o [Bestiary Arena](https://bestiaryarena.com/) com a cara do antigo TibiaBot NG.
Antes de usar, leia [regras e risco para a conta](docs/regras-e-risco.md).

> **Confirmado no jogo real em 30/12/2026:** status, melhor time, teste no sandbox, juntar e usar pergaminhos (sem Hy'genie), autoplay no mapa boosted, treinar uma criatura, subir o tier, zerar fases e poções. **Venda, caça a shiny com pergaminhos, "Até o máximo" e "Todas em fila"** passaram apenas em testes com página e servidor falsos.

![Janela do BestiaryBot NG com menus em cascata](docs/interface.png)

## O que faz

| Menu | Função |
| --- | --- |
| **Main** | Dados, status, exportar deck, limpar log, restaurar padrões, sair |
| **Options** | Liga e desliga poção automática, junção de pergaminhos, venda, creche, evolução e abertura de pergaminhos automáticas; configurações |
| **Tools** | Melhor time, masterizar criatura, treinar em grupo, rodar stats (dados), melhorar itens, caça a shiny, iniciar batalha, beber uma poção, juntar pergaminhos, usar pergaminhos, vender criaturas |
| **Map** | Ir para o mapa boosted do dia; farmar o boosted com o melhor time; zerar fases |

A barra de ícones embaixo do menu tem as mesmas funções a um clique; os seis primeiros são os automáticos e ficam verdes quando ligados. O último abre as **Configurações**, com uma aba para cada parte.

**STOP** desliga tudo, interrompe a tarefa atual e pausa o autoplay. Um pedido que já saiu e uma batalha já iniciada terminam sozinhos.

## Proteções

- Tudo começa desligado, inclusive depois de recarregar a página.
- **Venda:** nunca vende criatura travada, shiny, selada, despertada, equipada, treinada, no mapa, em time salvo ou na creche. Guarda a melhor de cada espécie. A venda manual mostra a lista antes; a automática só mexe em criaturas obtidas depois de ligada.
- **Genes altos:** com 90% ou mais (ajustável em Venda), a criatura nunca é vendida nem consumida. Também nunca entra nas sobras uma com genes melhores que a principal.
- **Bestiário cheio:** o bot avisa, não usa pergaminhos e para de juntar cópias.
- **Antes de cada batalha** das tarefas automáticas, confere se o mapa e o time na tela são os que ele colocou. Se você mexeu, para sem gastar stamina.
- **Histórico:** tudo o que o bot gastou, vendeu, consumiu ou ganhou fica em Main > Dados > Histórico.
- **Dois aparelhos:** antes de gastar criatura ou item, confere a conta no servidor e não toca no que mudou no outro aparelho. Use o bot num aparelho por vez.
- **Poções:** usa as menores primeiro, guarda 5 de cada, vai até o tier 3 e para em 10. Tudo ajustável.
- **Dados de stats:** o jogo sempre fica com os genes novos, mesmo piores. Sozinho, o bot só rola repetidas fracas; a principal, só se você escolher e confirmar. Travada, shiny e equipada ficam de fora.
- **Pergaminhos:** juntar não pode ser desfeito. Sem o Hy'genie funciona igual, só que uma fusão por vez, como no inventário. O uso para se sair um shiny.
- Qualquer erro ou aviso de excesso de pedidos desliga a função. Nenhum pedido é repetido.
- Se a verificação humana aparecer e for reconhecida, tudo é desligado. O mod nunca responde a ela.

## Instalar

### Teste rápido

1. Abra <https://bestiaryarena.com/game> no computador e espere carregar.
2. Aperte F12, abra a aba **Console** e cole o conteúdo de [`mod/bestiarybot-ng.js`](mod/bestiarybot-ng.js). O Chrome pode pedir que você digite uma frase para permitir colar.
3. Recarregar a página remove o mod.

### No celular (Android)

1. Instale o [Firefox](https://play.google.com/store/apps/details?id=org.mozilla.firefox) e, nele, a extensão [Tampermonkey](https://addons.mozilla.org/android/addon/tampermonkey/).
2. Ainda no Firefox, abra [`mod/bestiarybot-ng.user.js`](https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/refs/heads/claude/project-thread-fepf1v/mod/bestiarybot-ng.user.js) e toque em **Instalar**.
3. Entre no jogo pelo Firefox. O bot aparece recolhido embaixo; o **+** abre. As atualizações chegam sozinhas pelo Tampermonkey.

O jogo precisa ficar aberto na tela: o Android congela a página com a tela apagada ou em outro aplicativo. Configurações, histórico e times guardados são de cada aparelho. Ainda não testado num celular de verdade.

### Uso contínuo

1. Instale o SuperMod Loader, feito pela comunidade: [Chrome](https://chromewebstore.google.com/detail/bestiaryarena-supermod-lo/hloidpjbdbbhhkihgeeddnofmpgbffjd) ou [Firefox](https://addons.mozilla.org/en-US/firefox/addon/bestiaryarena-supermod-loader/).
2. Crie um [Gist](https://gist.github.com/) com um único arquivo, o conteúdo de `mod/bestiarybot-ng.js`.
3. No popup da extensão, abra **Add Script**, cole o endereço do Gist, ative o mod e recarregue o jogo.

Não ligue a mesma função em dois mods, como a venda aqui e no Autoseller.

## Primeiro teste

1. **Main > Status:** confira stamina, poções e pergaminhos com os do jogo.
2. **Main > Exportar deck:** confira se o arquivo baixa.
3. **Tools > Beber uma poção:** confira se gastou só uma.
4. **Tools > Vender criaturas:** leia a lista e, antes de confirmar, ponha o máximo em 1 em Options > Configurar > Venda.
5. Só depois ligue os automáticos.

## Suposições a confirmar no jogo real

- Entre os inimigos de um mapa, o jogo sorteia por igual qual cai. As chances de cópia dependem disso.
- Os pedidos de venda e fusão com o Hy'genie têm o formato usado hoje pelos mods da comunidade.
- `globalThis.state` traz inventário, creche e times salvos com os nomes documentados. A leitura de criaturas, equipamentos e mapas já foi confirmada no jogo real.
- Cada gene rolado por um dado sai de 1 a 20 com a mesma chance.
- Pausar o autoplay deixa a batalha atual terminar.
- A verificação humana é reconhecível na página.

## Melhor time

**Tools > Melhor time > Mapa atual** lê suas criaturas e itens e luta milhares de batalhas em memória com o motor do próprio jogo, com habilidades, itens e posição. Leva 40 segundos (ajuste em Options > Configurar > Melhor time) e não gasta nada nem fala com o servidor. Os finalistas lutam 20 batalhas novas, e o bot lembra os melhores de cada mapa para partir deles na próxima vez. A busca é por tentativa, então rodar de novo pode achar um time melhor.

**Todos os mapas** ainda usa a estimativa antiga, sem habilidades nem posição, e erra em mapas difíceis. **Usar o 1º** põe o time no mapa.

**Map > Farmar o boosted com o melhor time** procura o time, só segue se ele vencer pelo menos 90% das batalhas simuladas e então liga o autoplay do jogo. Gasta stamina e respeita o limite de batalhas e a reserva em Options > Configurar > Batalha.

**Map > Zerar fases** pega as fases abertas que você ainda não venceu, acha um time para cada uma e luta de verdade no modo manual. Pula as que vencem menos de 60% na simulação, tenta até 3 vezes e segue para as que forem abrindo. Raids e mapas de vários andares ficam de fora. Para quando falta stamina, a menos que a Poção automática esteja ligada.

**Tools > Masterizar criatura** mostra quais criaturas estão mais perto de subir de tier e o que falta em cada uma. **Treinar** procura o mapa que dá mais XP por stamina com ela no time (ou onde as cópias caem) e liga o autoplay até a meta. **Subir tier** mostra as cópias que serão consumidas e pede confirmação, porque não dá para desfazer. Cópia travada, shiny, equipada, treinada, em time salvo ou na creche nunca entra. A janela também mostra a chance de cair a cópia que falta, em qual mapa e quanta stamina deve custar.

- **Focar nela** repete treino, cópias e subida de tier na criatura escolhida até o tier 4 no nível 50. Ela tem vaga fixa enquanto ganha XP; as outras vagas treinam quem precisa. Pergunta uma vez, no começo.
- **Com dados ou sem dados** escolhe como juntar as cópias e mostra o custo médio de cada jeito.
- **Todas em fila** faz o mesmo sempre com a criatura mais perto de evoluir, e pula as que não têm como avançar.
- **Vender sobras** lista as repetidas fracas demais para o próximo tier.

## Treino em grupo, creche, dados de stats e itens

**Tools > Roteiro** olha a conta inteira (recompensas, quests, task de caça, vagas, tiers, runas, pedras, itens, loja, evento) e lista o que mais vale a pena fazer, em ordem. Cada passo tem um botão; o que gasta algo sem volta mostra antes o que vai ser gasto. **Loja de melhorias** compra com gold e nunca usa Beast Coins. O bot não desperta criaturas sozinho.

Com a **venda automática** ligada, o bot mantém vagas livres no bestiário (padrão: 5) antes e durante a caça. A ordem é: subir o tier de quem está pronto, espremer amarelas sem uso (+10 de poeira) e vender o que menos serve de cópia. A melhor de cada espécie nunca sai.

**Tools > Treinar em grupo** leva o máximo de criaturas que ainda ganham XP. No jogo, cada uma do time recebe a XP inteira. O bot procura o mapa com mais XP somada por stamina em que o time ainda vence, e troca quem chega ao nível máximo. Só entra a melhor de cada espécie.

**Options > Creche automática** confirma cada nível, porque a creche para de dar XP até alguém confirmar. Quem chega ao máximo do tier sai e entra a próxima que não esteja num time (dá para desligar a troca). Funciona junto com as batalhas, mas a troca espera a tarefa atual acabar.

**Tools > Rodar stats** usa os Dice Manipulators de dois jeitos: rola repetidas fracas até ficarem na cor que falta para subir o tier, ou sobe os genes de uma criatura até um valor. Masterizar já usa o primeiro antes de gastar stamina.

**Tools > Melhorar itens** repete suas batalhas em memória com cada item um tier acima e ordena pelo que mais ajuda. Mostra o par que falta, a poeira e onde o item cai. Juntar pede confirmação.

**Options > Evolução automática** cuida do inventário enquanto o autoplay roda: quem chegou ao nível máximo do tier sobe sozinho assim que tiver as cópias, e os dados completam as que faltam com as repetidas, só quando elas bastam para fechar o tier e a conta média cabe no limite de dados. Consome cópias sem perguntar, então vem desligada. 

**Options > Abrir pergaminhos** abre sozinho os Exceptional (amarelos; o tipo mínimo é ajustável). Com Juntar pergaminhos ligado, os menores viram amarelos e são abertos. Se o bestiário encher, espera vaga.

A **venda automática** guarda as cópias úteis de quem ainda não está no tier 4 e vende as novas de quem já está (dá para desligar em Venda).

**Tools > Vender criaturas** também lista as sobras de espécies que já chegaram ao tier 4, e deixa de fora as cópias úteis das outras.

Subir tier, juntar itens, rodar dados, vender e usar pergaminhos funcionam na hora, mesmo com um treino rodando. Os automáticos também, menos entre escolher o time e começar a luta.

## Dados e shiny

**Main > Dados** guarda cada batalha que terminar com o bot aberto: XP e gold por stamina de cada mapa, genes que caíram contra o esperado, melhores drops e histórico. Fica só no seu navegador (últimas 2.000 batalhas) e dá para exportar em CSV. O treino usa esses números para escolher o mapa.

**Tools > Melhores criaturas** traz um ranking de força igual para qualquer conta e a ordem que mais rende na sua. A força é uma estimativa, simulada no motor do jogo no primeiro andar dos mapas normais; criatura de suporte sai mais baixa do que vale.

**Map > Meus mapas** guarda a chance de vitória em cada mapa aberto. **O que falta** simula níveis, tiers, itens, criaturas novas e criaturas despertadas nos mapas em que você não vence. É uma busca curta: não achar time não prova que o mapa é impossível.

**Tools > Caça a shiny** usa pergaminhos Exceptional (amarelos) até sair um: 1 em 100 cada. É o único tipo em que o jogo mostra chance de shiny, então vale juntar os outros. Em batalha é 1 em 100 mil drops, e em raid 1 em 10 mil. Fontes: descrição do item e código do jogo, e [wiki](https://bestiaryarena.wiki.gg/wiki/Shiny).

## Teste no sandbox

**Testar no sandbox** luta 3 vezes com cada time sugerido para o mapa aberto, no sandbox do próprio jogo (precisa estar desbloqueado). Não gasta stamina nem itens, STOP interrompe, e o mapa volta como estava. Nos mapas de vários andares, testa só o primeiro.

Detalhes da estimativa em [otimizador/SUPOSICOES.md](otimizador/SUPOSICOES.md).

## Desenvolvimento

O código fica em `mod/src/`, um arquivo por assunto. `mod/bestiarybot-ng.js` é gerado e nunca deve ser editado à mão. A organização e as regras estão em [docs/arquitetura.md](docs/arquitetura.md), e o que mudou em cada versão, em [CHANGELOG.md](CHANGELOG.md).

```
npm install     # uma vez
npm run build   # gera mod/bestiarybot-ng.js
npm test        # organização, arquivo gerado, otimizador e mod
```

## Deck exportado

`bestiary-deck.json` (formato `bestiary-deck/1`) traz criaturas, equipamentos, mapas e atributos-base. Não inclui nome do jogador nem dados da conta, e nada é enviado pela internet.

## Testes

`npm test` roda tudo, e o GitHub faz o mesmo a cada envio. `node test/rodar.js venda` roda só os testes com "venda" no nome. Eles usam uma página e um servidor falsos: não acessam o jogo real.

## Créditos

Funções adaptadas de mods de TheMegafuji, MathiasBynens e Muhamad, com licença MIT: [licenças de terceiros](THIRD_PARTY_LICENSES.md). Projeto sem ligação com o TibiaBot NG nem com o jogo.
