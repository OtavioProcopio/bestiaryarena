# BestiaryBot NG

Mod para o [Bestiary Arena](https://bestiaryarena.com/) com a cara do antigo TibiaBot NG.
Antes de usar, leia [regras e risco para a conta](docs/regras-e-risco.md).

> **Confirmado no jogo real em 30/12/2026:** status, melhor time, teste no sandbox, juntar e usar pergaminhos (sem Hy'genie), autoplay no mapa boosted, treinar uma criatura e subir o tier. **Poções e venda** passaram apenas em testes com página e servidor falsos.

![Janela do BestiaryBot NG com menus em cascata](docs/interface.png)

## O que faz

| Menu | Função |
| --- | --- |
| **Main** | Status, exportar deck, limpar log, restaurar padrões, sair |
| **Options** | Liga e desliga poção automática, junção de pergaminhos e venda automática; configurações |
| **Tools** | Melhor time, masterizar criatura, iniciar batalha, beber uma poção, juntar pergaminhos, usar pergaminhos, vender criaturas |
| **Map** | Ir para o mapa boosted do dia; farmar o boosted com o melhor time; zerar fases |

**STOP** desliga tudo, interrompe a tarefa atual e pausa o autoplay. Um pedido que já saiu e uma batalha já iniciada terminam sozinhos.

## Proteções

- Tudo começa desligado, inclusive depois de recarregar a página.
- **Venda:** nunca vende criatura travada, shiny, selada, despertada, equipada, treinada, no mapa, em time salvo ou na creche. Guarda a melhor de cada espécie. A venda manual mostra a lista antes; a automática só mexe em criaturas obtidas depois de ligada.
- **Poções:** usa as menores primeiro, guarda 5 de cada, vai até o tier 3 e para em 10. Tudo ajustável.
- **Pergaminhos:** juntar não pode ser desfeito. Sem o Hy'genie funciona igual, só que uma fusão por vez, como no inventário. O uso para se sair um shiny.
- Qualquer erro ou aviso de excesso de pedidos desliga a função. Nenhum pedido é repetido.
- Se a verificação humana aparecer e for reconhecida, tudo é desligado. O mod nunca responde a ela.

## Instalar

### Teste rápido

1. Abra <https://bestiaryarena.com/game> no computador e espere carregar.
2. Aperte F12, abra a aba **Console** e cole o conteúdo de [`mod/bestiarybot-ng.js`](mod/bestiarybot-ng.js). O Chrome pode pedir que você digite uma frase para permitir colar.
3. Recarregar a página remove o mod.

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

- Os pedidos de poção, venda e fusão com o Hy'genie têm o formato usado hoje pelos mods da comunidade.
- `globalThis.state` traz inventário, creche e times salvos com os nomes documentados. A leitura de criaturas, equipamentos e mapas já foi confirmada no jogo real.
- Pausar o autoplay deixa a batalha atual terminar.
- A verificação humana é reconhecível na página.

## Melhor time

**Tools > Melhor time > Mapa atual** lê suas criaturas e itens e luta milhares de batalhas em memória com o motor do próprio jogo, com habilidades, itens e posição. Leva 40 segundos (ajuste em Options > Configurar > Melhor time) e não gasta nada nem fala com o servidor. Os finalistas lutam 20 batalhas novas, e o bot lembra os melhores de cada mapa para partir deles na próxima vez. A busca é por tentativa, então rodar de novo pode achar um time melhor.

**Todos os mapas** ainda usa a estimativa antiga, sem habilidades nem posição, e erra em mapas difíceis. **Usar o 1º** põe o time no mapa.

**Map > Farmar o boosted com o melhor time** procura o time, só segue se ele vencer pelo menos 90% das batalhas simuladas e então liga o autoplay do jogo. Gasta stamina e respeita o limite de batalhas e a reserva em Options > Configurar > Batalha.

**Map > Zerar fases** pega as fases abertas que você ainda não venceu, acha um time para cada uma e luta de verdade no modo manual. Pula as que vencem menos de 60% na simulação, tenta até 3 vezes e segue para as que forem abrindo. Raids e mapas de vários andares ficam de fora. Para quando falta stamina, a menos que a Poção automática esteja ligada.

**Tools > Masterizar criatura** mostra quais criaturas estão mais perto de subir de tier e o que falta em cada uma. **Treinar** procura o mapa que dá mais XP por stamina com ela no time (ou onde as cópias caem) e liga o autoplay até a meta. **Subir tier** mostra as cópias que serão consumidas e pede confirmação, porque não dá para desfazer. Cópia travada, shiny, equipada, treinada, em time salvo ou na creche nunca entra.

**Testar no sandbox** luta 3 vezes com cada time sugerido para o mapa aberto, no sandbox do próprio jogo (precisa estar desbloqueado). Não gasta stamina nem itens, STOP interrompe, e o mapa volta como estava. Nos mapas de vários andares, testa só o primeiro.

Detalhes da estimativa em [otimizador/SUPOSICOES.md](otimizador/SUPOSICOES.md).

## Desenvolvimento

`mod/bestiarybot-ng.js` é gerado. Edite `mod/src/` ou `otimizador/src/` e rode `node ferramentas/empacotar.mjs`.

## Deck exportado

`bestiary-deck.json` (formato `bestiary-deck/1`) traz criaturas, equipamentos, mapas e atributos-base. Não inclui nome do jogador nem dados da conta, e nada é enviado pela internet.

## Testes

Com Node e o pacote `playwright` instalados: `node test/simulado.test.js`

## Créditos

Funções adaptadas de mods de TheMegafuji, MathiasBynens e Muhamad, com licença MIT: [licenças de terceiros](THIRD_PARTY_LICENSES.md). Projeto sem ligação com o TibiaBot NG nem com o jogo.
