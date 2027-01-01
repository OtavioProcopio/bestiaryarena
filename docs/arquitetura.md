# Arquitetura

O navegador carrega um arquivo só, `mod/bestiarybot-ng.js`. Ele é montado pelo esbuild a partir de `mod/src/`, começando por `inicio.js`. `mod/bestiarybot-ng.user.js` é o mesmo código com o cabeçalho do Tampermonkey, e se atualiza pela branch padrão do repositório: o que entra nela chega a quem instalou assim que a versão sobe.

## Pastas

| Pasta | O que tem |
| --- | --- |
| `nucleo/` | Leitura do jogo, pedidos ao servidor, fila de tarefas, configurações, estado comum e log |
| `nucleo/conta.js` | Toda conta demorada passa por `counting()`, que diz o que é e quanto falta |
| `historico/` | Batalhas guardadas, chances de drop e exportação |
| `batalha/` | Caçada num mapa (`cacada.js`), o andar que mais rende (`melhor-andar.js`), Start e pausa, motor do jogo em memória, procura de time, o que já foi calculado (`notas.js`), a conta da próxima feita durante a batalha (`adiantar.js`), pular batalha (`pular.js`), sandbox e fases |
| `inventario/` | Poções, pergaminhos, venda, creche, dados de stats, itens e evolução |
| `roteiro/` | Dicas: recompensas, tasks de caça, loja, runas e despertar |
| `treino/` | O que falta para evoluir, treino de uma criatura e em grupo |
| `objetivos/` | Como se faz cada trabalho (task, seladas, poções, subir andares), o que gastou e de quais automáticos precisa |
| `plano/` | A fila: os passos (`plano.js`), os tipos de passo (`tipos.js`), as sugestões (`sugerir.js`) e quem roda (`rodar.js`) |
| `janelas/` | Tudo o que aparece na tela, uma janela por arquivo. `pele.js` lê as texturas do próprio jogo |
| `automaticos.js` | Liga, desliga e roda os automáticos |
| `inicio.js` | Liga o bot, bate o relógio de 1 segundo e desliga |

## Regras

`npm run lint` recusa o código que quebrar uma das três primeiras.

1. `nucleo/` não importa de nenhuma outra pasta.
2. As pastas de regras (`nucleo`, `historico`, `batalha`, `inventario`, `treino`) não importam janelas. Quando algo muda, elas avisam por `nucleo/avisos.js`, e `inicio.js` liga o aviso à janela.
3. Nenhum módulo depende de outro em círculo.
4. Pedido ao servidor do jogo só sai por `nucleo/servidor.js`, que espaça os pedidos, nunca repete e para na verificação humana.
5. Todo pedido que gasta algo tem uma ação em `nucleo/regras.js`, que confere se você deixou. Pedido sem ação só sai com clique. Há um teste para isso.
6. O que o bot nunca faz fica em `nucleo/proibicoes.js`, com a chave, o texto e o valor de fábrica. Configurações se monta a partir dali. Função nova que gasta algo ganha uma linha lá e consulta `banned()`.
7. O que muda durante o uso e serve a mais de um módulo fica em `nucleo/estado.js`.
8. Toda ação que consome ou vende confere as criaturas de novo logo antes do pedido.

## Como adicionar uma função

1. A regra vai na pasta do assunto, e a janela em `janelas/`.
2. Um tipo de passo novo entra em `plano/tipos.js`: ícone, nome, campos, em que ponto está (`view`) e como roda (`run`). A tela se monta sozinha a partir disso. O item de menu vai em `janelas/principal.js`; um campo de configuração, em `nucleo/config.js`.
3. O teste vai em `test/casos/`, no arquivo do assunto. As situações prontas estão em `test/ajuda/`.
4. Se alguma tela mudou, rode `npm run prints` e ajuste `docs/tutorial.md`.
5. Suba a versão em `package.json`, anote em `CHANGELOG.md` e rode `npm run build` e `npm test`.
