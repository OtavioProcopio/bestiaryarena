# BestiaryBot NG

Mod para o [Bestiary Arena](https://bestiaryarena.com/) com a cara do antigo TibiaBot NG.
Antes de usar, leia [regras e risco para a conta](docs/regras-e-risco.md).

**[Tutorial com prints](docs/tutorial.md)**: cada tela, passo a passo, no computador e no celular.

![Tela inicial do BestiaryBot NG](docs/tutorial/inicio.jpg)

## O que faz

A janela pergunta uma coisa só: **batalhar para quê?**

| Objetivo | O que o bot faz |
| --- | --- |
| **Upar** | Leva no time o máximo de criaturas que ainda ganham XP e troca quem chega ao nível máximo |
| **Masterizar** | Leva uma criatura até o tier 4 no nível 50: treina, junta as cópias, sobe o tier e repete |
| **Farmar** | Busca uma criatura, um item, gold, poeira, poções de stamina, a task de caça ou o mapa boosted |
| **Zerar mapas** | Acha um time para cada fase que falta e luta nela |

Cada objetivo liga sozinho os automáticos de que precisa (poção, venda, subir tier, juntar pergaminhos, creche) e, no fim, devolve tudo ao que estava. Você pode desmarcar qualquer um antes de começar. Enquanto roda, a mesma janela mostra o que está fazendo, o que falta e o que gastou.

O que não é batalha fica nos menus **Criaturas**, **Itens** e **Bot**, e em quatro atalhos: Roteiro, Melhores, Automáticos e Histórico.

**STOP** interrompe o objetivo e pausa o autoplay. Ficam ligados só os automáticos que você já tinha ligado; outro STOP desliga tudo. Um pedido que já saiu e uma batalha já iniciada terminam sozinhos.

> **Confirmado no jogo real em 30/12/2026:** upar em grupo, treinar uma criatura, subir o tier, dados nas cópias, zerar fases, poções, venda, creche e pergaminhos. **Farmar por gold, poeira, item e poções e a caça a shiny** passaram apenas em testes com página e servidor falsos.

## Proteções

- Tudo começa desligado, inclusive depois de recarregar a página.
- **Venda:** nunca vende criatura travada, shiny, selada, despertada, equipada, treinada, no mapa, em time salvo ou na creche. Guarda a melhor de cada espécie. A venda manual mostra a lista antes; a automática só mexe em criaturas obtidas depois de ligada.
- **Genes altos:** com 90% ou mais (ajustável em Configurações), a criatura nunca é vendida nem consumida. Também nunca entra nas sobras uma com genes melhores que a principal.
- **Bestiário cheio:** o bot avisa, não usa pergaminhos e para de juntar cópias.
- **Antes de cada batalha** das tarefas automáticas, confere se o mapa e o time na tela são os que ele colocou. Se você mexeu, para sem gastar stamina.
- **Histórico:** tudo o que o bot gastou, vendeu, consumiu ou ganhou fica em Histórico.
- **Dois aparelhos:** antes de gastar criatura ou item, confere a conta no servidor e não toca no que mudou no outro aparelho. Use o bot num aparelho por vez.
- **Poções:** usa as menores primeiro, guarda 5 de cada, vai até o tier 3 e para em 10. A Supreme só é usada na quantidade que você liberar. Tudo ajustável.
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

## Suposições a confirmar no jogo real

- Entre os inimigos de um mapa, o jogo sorteia por igual qual cai. As chances de cópia dependem disso.
- Os pedidos de venda e fusão com o Hy'genie têm o formato usado hoje pelos mods da comunidade.
- `globalThis.state` traz inventário, creche e times salvos com os nomes documentados. A leitura de criaturas, equipamentos e mapas já foi confirmada no jogo real.
- Cada gene rolado por um dado sai de 1 a 20 com a mesma chance.
- Pausar o autoplay deixa a batalha atual terminar.
- A verificação humana é reconhecível na página.

## Como ele decide

- **Melhor time:** luta milhares de batalhas em memória com o motor do próprio jogo, com habilidades, itens e posição, sem gastar nada nem falar com o servidor. O resultado fica guardado e é conferido de novo antes de usar.
- **Upar:** cada criatura do time recebe a XP inteira. Vale o mapa com mais XP somada por stamina em que o time ainda vence. Quem está treinando continua até o nível máximo.
- **Masterizar:** treina primeiro, de preferência onde ela cai. No nível máximo do tier, caça o que faltar. Os dados ficam por último: só rolam quando as repetidas guardadas bastam para fechar a cor pedida e a conta média cabe no limite.
- **Farmar:** ordena os mapas pelo que rende mais por stamina e luta no primeiro em que um time vence. Gold e poeira são estimativas, que melhoram com o seu histórico.
- **Farmar poções:** as batalhas devolvem poção na proporção da stamina gasta, igual em qualquer mapa. Por isso ele prioriza as recompensas: task de caça, nível, concha e quests, e treina entre uma task e outra.
- **Zerar mapas:** pula as fases em que o time vence menos de 60% na simulação e tenta até 3 vezes. Raids e mapas de vários andares ficam de fora.
- **Contas guardadas:** o último mapa e time de cada treino ficam no navegador. O próximo clique começa na hora; se algo mudou, a conta é refeita com a batalha rodando.
- **Vagas:** com a venda ligada, mantém 5 livres. A ordem é subir o tier de quem está pronta, espremer amarelas sem uso e vender o que menos serve de cópia. A melhor de cada espécie nunca sai.
- **Roteiro:** olha a conta inteira (recompensas, quests, vagas, tiers, runas, itens, loja) e lista o que mais vale a pena, em ordem. Nunca usa Beast Coins nem desperta criaturas sozinho.

## Dados e shiny

**Histórico** guarda cada batalha que terminar com o bot aberto: XP e gold por stamina de cada mapa, genes que caíram contra o esperado, melhores drops e histórico. Fica só no seu navegador (últimas 2.000 batalhas) e dá para exportar em CSV. O treino usa esses números para escolher o mapa.

**Melhores** traz um ranking de força igual para qualquer conta e a ordem que mais rende na sua. A força é uma estimativa, simulada no motor do jogo no primeiro andar dos mapas normais; criatura de suporte sai mais baixa do que vale.

**Batalhar > Meus mapas** guarda a chance de vitória em cada mapa aberto. **O que falta** simula níveis, tiers, itens, criaturas novas e criaturas despertadas nos mapas em que você não vence. É uma busca curta: não achar time não prova que o mapa é impossível.

**Criaturas > Caça a shiny** usa pergaminhos Exceptional (amarelos) até sair um: 1 em 100 cada. É o único tipo em que o jogo mostra chance de shiny, então vale juntar os outros. Em batalha é 1 em 100 mil drops, e em raid 1 em 10 mil. Fontes: descrição do item e código do jogo, e [wiki](https://bestiaryarena.wiki.gg/wiki/Shiny).

## Teste no sandbox

**Testar no sandbox** luta 3 vezes com cada time sugerido para o mapa aberto, no sandbox do próprio jogo (precisa estar desbloqueado). Não gasta stamina nem itens, STOP interrompe, e o mapa volta como estava. Nos mapas de vários andares, testa só o primeiro.

Detalhes da estimativa em [otimizador/SUPOSICOES.md](otimizador/SUPOSICOES.md).

## Desenvolvimento

O código fica em `mod/src/`, um arquivo por assunto. `mod/bestiarybot-ng.js` é gerado e nunca deve ser editado à mão. A organização e as regras estão em [docs/arquitetura.md](docs/arquitetura.md), e o que mudou em cada versão, em [CHANGELOG.md](CHANGELOG.md).

```
npm install     # uma vez
npm run build   # gera mod/bestiarybot-ng.js
npm run prints  # refaz os prints do tutorial, com criaturas inventadas
npm test        # organização, arquivo gerado, otimizador e mod
```

## Deck exportado

`bestiary-deck.json` (formato `bestiary-deck/1`) traz criaturas, equipamentos, mapas e atributos-base. Não inclui nome do jogador nem dados da conta, e nada é enviado pela internet.

## Testes

`npm test` roda tudo, e o GitHub faz o mesmo a cada envio. `node test/rodar.js venda` roda só os testes com "venda" no nome. Eles usam uma página e um servidor falsos: não acessam o jogo real.

## Créditos

Funções adaptadas de mods de TheMegafuji, MathiasBynens e Muhamad, com licença MIT: [licenças de terceiros](THIRD_PARTY_LICENSES.md). Projeto sem ligação com o TibiaBot NG nem com o jogo.
