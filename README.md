# BestiaryBot NG

Bot para o [Bestiary Arena](https://bestiaryarena.com/) que joga por objetivo, com a cara do antigo TibiaBot NG. Ele roda dentro da página do jogo, no computador ou no celular Android, usando a sua conta já aberta. Nunca pede senha.

![Tela inicial do BestiaryBot NG](docs/tutorial/inicio.jpg)

- **[Instalar](#instalar)** no computador e no Android
- **[Tutorial com prints](docs/tutorial.md)**: cada tela, passo a passo
- **[Regras e risco para a conta](docs/regras-e-risco.md)**: leia antes de usar
- **[Como o bot decide](docs/como-decide.md)**: as contas por trás de cada objetivo
- **[Versões](CHANGELOG.md)**: o que mudou em cada uma

## O que faz

A janela pergunta uma coisa só: **batalhar para quê?**

| Objetivo | O que o bot faz |
| --- | --- |
| **Evoluir a conta** | Segue uma sequência sozinho, trocando de mapa: recompensas, task, tier, XP, mapas, cópias e porcentagem dos mapas. Investe nas amarelas e nas shiny |
| **Upar** | Upa as criaturas que você marcar. Sem marcar, leva no time o máximo de criaturas que ainda ganham XP e troca quem chega ao nível máximo. O mapa pode ser o seu ou o boosted do dia |
| **Masterizar** | Leva uma criatura até o tier 4 no nível 50: treina, junta as cópias, sobe o tier e repete. Também aceita um mapa escolhido |
| **Farmar** | Busca uma criatura, uma selada (para despertar), um item, gold, poeira, poções de stamina, a task de caça ou o mapa boosted. O time pode levar as próprias criaturas que caem no mapa, para upar junto |
| **Zerar mapas** | Acha um time para cada fase que falta e luta nela, ou sobe a porcentagem dos mapas já vencidos, um andar por vez |

Cada objetivo liga sozinho os automáticos de que precisa (poção, venda, subir tier, juntar pergaminhos, creche) e, no fim, devolve tudo ao que estava. Você pode desmarcar qualquer um antes de começar. Enquanto roda, a mesma janela mostra o que está fazendo, o que falta e o que gastou.

O que não é batalha fica nos menus **Criaturas**, **Itens** e **Bot**, e em quatro atalhos: Roteiro, Melhores, Automáticos e Histórico.

**STOP** interrompe o objetivo e pausa o autoplay. Ficam ligados só os automáticos que você já tinha ligado; outro STOP desliga tudo. Um pedido que já saiu e uma batalha já iniciada terminam sozinhos.

## Instalar

### No computador (Chrome, Edge ou Firefox)

1. Instale a extensão [Tampermonkey](https://www.tampermonkey.net/). No Chrome e no Edge, ela pode pedir que você permita scripts do usuário nas configurações da extensão.
2. Abra [bestiarybot-ng.user.js](https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/HEAD/mod/bestiarybot-ng.user.js) e clique em **Instalar**.
3. Entre em <https://bestiaryarena.com/game>. O bot aparece sozinho, com tudo desligado.

### No celular (Android)

1. Instale o [Firefox](https://play.google.com/store/apps/details?id=org.mozilla.firefox) e, nele, a extensão [Tampermonkey](https://addons.mozilla.org/android/addon/tampermonkey/).
2. Ainda no Firefox, abra [bestiarybot-ng.user.js](https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/HEAD/mod/bestiarybot-ng.user.js) e toque em **Instalar**.
3. Entre no jogo pelo Firefox. O bot aparece recolhido embaixo; o **+** abre.

O jogo precisa ficar aberto na tela: o Android congela a página com a tela apagada ou em outro aplicativo.

### Atualizar e remover

O Tampermonkey busca as versões novas sozinho. Para atualizar na hora, abra o mesmo endereço e instale de novo. Para remover, apague o script no painel do Tampermonkey.

### Só para testar, sem instalar

Com o jogo aberto no computador, aperte F12, abra a aba **Console** e cole o conteúdo de [`mod/bestiarybot-ng.js`](mod/bestiarybot-ng.js). Recarregar a página remove o bot. Quem usa o [SuperMod Loader](https://github.com/styrserver/BestiaryArena-SuperMod-Loader) pode carregar esse mesmo arquivo por um Gist.

## Primeiro uso

1. Escolha **Upar**, confira o que será ligado e clique em **Começar**.
2. Trave no jogo as criaturas que você não quer perder.
3. **STOP** para tudo quando você quiser.

Depois, abra o **Roteiro**: ele olha a conta inteira e diz o que mais vale a pena agora.

## Limites

- O jogo só tem **autoplay** para quem é Premium. Evoluir a conta, Upar, Masterizar, Farmar e Subir a porcentagem usam o autoplay; vencer as fases que faltam luta uma batalha por vez.
- Use o bot em **um aparelho por vez**. Configurações, histórico e times guardados são de cada aparelho.
- Raids, King of the Hill automático e mapas de vários andares ficam de fora dos objetivos.
- O bot não gasta Beast Coins, não desperta criaturas e não responde à verificação humana.
- Uma atualização do jogo pode quebrar alguma função. Nesse caso ele para e mostra o erro.
- Não ligue a mesma função em dois mods, como a venda aqui e no Autoseller.

## O que já foi testado no jogo real

| Situação | O quê |
| --- | --- |
| Funcionou no jogo, em 30/12/2026 | Upar em grupo, treinar uma criatura, subir tier, dados nas cópias, zerar fases, poções, venda, creche e pergaminhos |
| Começou no jogo, sem ver até o fim | Farmar poções: caçou a task, mas ainda não vi a entrega |
| Só em página e servidor falsos | Evoluir a conta, subir a porcentagem, farmar com quem cai no mapa, Masterizar pela tela nova, mapa escolhido, time com mais XP, Farmar por criatura, item, gold, poeira e boosted, caça a shiny, compra de stamina máxima, uso em celular de verdade e em dois aparelhos |

## Proteções

- Tudo começa desligado, inclusive depois de recarregar a página.
- **Venda:** nunca vende criatura travada, shiny, selada, despertada, equipada, treinada, no mapa, em time salvo ou na creche. Guarda a melhor de cada espécie. A venda manual mostra a lista antes; a automática não vende com espaço sobrando: começa quando o bestiário passa de 90% (você muda o número) e tira as piores primeiro.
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

## O que tem neste repositório

| Pasta | Conteúdo |
| --- | --- |
| `mod/` | O bot. O código fica em `mod/src/`; os dois arquivos prontos são gerados |
| `docs/` | Tutorial, regras e risco, como o bot decide e arquitetura |
| `dados/` | [Base de dados do jogo](dados/README.md), extraída da wiki: criaturas, itens, mapas, fórmulas e mecânicas |
| `otimizador/` | [Otimizador de times](otimizador/README.md) que roda fora do jogo e faz a primeira estimativa dentro do bot |
| `ferramentas/` | Montagem do bot, prints do tutorial e coleta da wiki |
| `test/` | Testes do bot, com página e servidor falsos |

## Desenvolvimento

```
npm install     # uma vez
npm run build   # gera os arquivos de mod/
npm run prints  # refaz os prints do tutorial, com criaturas inventadas
npm test        # organização, arquivos gerados, otimizador e bot
```

`node test/rodar.js venda` roda só os testes com "venda" no nome. Nenhum teste acessa o jogo real. A organização e as regras do código estão em [docs/arquitetura.md](docs/arquitetura.md).

## Créditos e licenças

- **Mods da comunidade, licença MIT:** funções adaptadas de TheMegafuji, MathiasBynens, Muhamad e Orw.
- **[Bestiary Arena Wiki](https://bestiaryarena.wiki.gg/), licença CC BY-SA 4.0:** tudo o que está em `dados/`, em `otimizador/dados/base.json` e em `otimizador/resultados/`.

Os textos completos estão em [THIRD_PARTY_LICENSES.md](THIRD_PARTY_LICENSES.md). Projeto de fã, sem ligação com o TibiaBot NG nem com os donos do jogo.
