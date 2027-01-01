# BestiaryBot NG

Bot para o [Bestiary Arena](https://bestiaryarena.com/) inspirado no antigo TibiaBot NG. Você escolhe onde caçar e ele monta o time, luta, upa e cuida do inventário dentro das suas regras. Ele roda dentro da página do jogo, no computador ou no celular Android, usando a sua conta já aberta. Nunca pede senha.

![Tela inicial do BestiaryBot NG](docs/tutorial/cacar.jpg)

- **[Instalar](#instalar)** no computador e no Android
- **[Tutorial com prints](docs/tutorial.md)**: cada tela, passo a passo
- **[Regras e risco para a conta](docs/regras-e-risco.md)**: leia antes de usar
- **[Como o bot decide](docs/como-decide.md)**: as contas por trás de cada passo
- **[Versões](CHANGELOG.md)**: o que mudou em cada uma

## O que faz

- **Caçar:** escolha o mapa, a porcentagem, o tipo de time e quantas batalhas. Ou deixe a porcentagem que mais rende.
- **Criaturas:** as que ainda evoluem, shiny primeiro, com o que falta para cada uma.
- **Fila:** várias coisas em ordem. Só tem o que você põe.
- **Regras:** caixinhas do que o bot nunca faz, como vender amarela, mesmo com o bestiário cheio.

O que dá para pôr na fila:

| Passo | O que o bot faz |
| --- | --- |
| **Masterizar** | Caça as cópias, upa e sobe o tier, em ciclo, até o tier 4 no nível 50 |
| **Upar** | Só XP, com várias criaturas no mesmo time, até o nível que você pedir |
| **Caçar num mapa** | O mapa, a porcentagem e quantas batalhas |
| **Caçar** | Uma espécie sua ou que falta, uma selada ou um item, na quantidade que você disser |
| **Task de caça** | Faz, entrega e pega a próxima |
| **Mapas** | Zera os que faltam ou sobe a porcentagem dos já vencidos |
| **Farmar** | Gold, poeira, poções de stamina ou o mapa boosted |

O resto fica no menu **⋯**.

Ao começar, o bot liga os automáticos de que precisa (poção, venda, subir tier, juntar pergaminhos, creche) e, no fim, devolve tudo ao que estava. O que ele pode e o que nunca pode fazer você decide em **Configurações**.

**STOP** interrompe a caçada e pausa o autoplay. Ficam ligados só os automáticos que você já tinha ligado; outro STOP desliga tudo. Um pedido que já saiu e uma batalha já iniciada terminam sozinhos.

## Instalar

### No computador (Chrome, Edge ou Firefox)

1. Instale a extensão [Tampermonkey](https://www.tampermonkey.net/). No Chrome e no Edge, ela pode pedir que você permita scripts do usuário nas configurações da extensão.
2. Abra [bestiarybot-ng.user.js](https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/HEAD/mod/bestiarybot-ng.user.js) e clique em **Instalar**.
3. Entre em <https://bestiaryarena.com/game>. O bot aparece sozinho, com tudo desligado.

### No celular (Android)

1. Instale o [Firefox](https://play.google.com/store/apps/details?id=org.mozilla.firefox) e, nele, a extensão [Tampermonkey](https://addons.mozilla.org/android/addon/tampermonkey/).
2. Ainda no Firefox, abra [bestiarybot-ng.user.js](https://raw.githubusercontent.com/OtavioProcopio/bestiaryarena/HEAD/mod/bestiarybot-ng.user.js) e toque em **Instalar**.
3. Entre no jogo pelo Firefox. O bot aparece numa abinha na lateral; um toque abre.

O jogo precisa ficar aberto na tela: o Android congela a página com a tela apagada ou em outro aplicativo.

### Atualizar e remover

O Tampermonkey busca as versões novas sozinho. Para atualizar na hora, abra o mesmo endereço e instale de novo. Para remover, apague o script no painel do Tampermonkey.

### Só para testar, sem instalar

Com o jogo aberto no computador, aperte F12, abra a aba **Console** e cole o conteúdo de [`mod/bestiarybot-ng.js`](mod/bestiarybot-ng.js). Recarregar a página remove o bot. Quem usa o [SuperMod Loader](https://github.com/styrserver/BestiaryArena-SuperMod-Loader) pode carregar esse mesmo arquivo por um Gist.

## Primeiro uso

1. Trave no jogo as criaturas que você não quer perder.
2. Abra **Configurações** (⚙) e marque o que ele nunca pode fazer.
3. Na aba **Caçar**, escolha o mapa e clique no botão verde.
4. **STOP** para tudo quando você quiser.

## Limites

- O jogo só tem **autoplay** para quem é Premium. Quase todos os passos usam o autoplay; vencer as fases que faltam luta uma batalha por vez.
- Use o bot em **um aparelho por vez**. Configurações, histórico e times guardados são de cada aparelho.
- Raids, King of the Hill automático e mapas de vários andares ficam de fora.
- O bot não gasta Beast Coins, não desperta criaturas e não responde à verificação humana.
- Uma atualização do jogo pode quebrar alguma função. Nesse caso ele para e mostra o erro.
- Não ligue a mesma função em dois mods, como a venda aqui e no Autoseller.

## O que já foi testado no jogo real

| Situação | O quê |
| --- | --- |
| Funcionou no jogo, em 30/12/2026 | Upar em grupo, treinar uma criatura, subir tier, dados nas cópias, zerar fases, poções, venda, creche e pergaminhos |
| Começou no jogo, sem ver até o fim | Farmar poções: caçou a task, mas ainda não vi a entrega |
| Só em página e servidor falsos | As telas Caçar, Criaturas, Fila e Configurações, escolher quem vai no time e a principal da espécie, a escolha da porcentagem que mais rende, a venda nova por cor, subir a porcentagem, caçar com quem cai no mapa, mapa escolhido, item, gold, poeira e boosted, caça a shiny, compra de stamina máxima, uso em celular de verdade e em dois aparelhos |

## Proteções

- Tudo começa desligado, inclusive depois de recarregar a página.
- **Venda:** nunca vende criatura travada, shiny, selada, despertada, equipada, treinada, no mapa, em time salvo ou na creche. Guarda a melhor de cada espécie e as cópias que ainda servem para subir quem vale investir. A venda manual mostra a lista antes; a automática não vende com espaço sobrando: começa quando o bestiário passa de 90% (você muda o número) e tira as piores primeiro.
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
