# Operador para Bestiary Arena (protótipo)

Mod que mostra o estado do jogo e aperta o botão **Start/Iniciar** por você, com botão **PARAR**.
Antes de usar, leia [regras e risco para a conta](docs/regras-e-risco.md).

> **Ainda não foi testado no jogo real.** Passou apenas em testes com uma página falsa.

## O que faz

- Mostra jogador, gold, dust, stamina, custo, mapa, andar, modo e situação da batalha.
- **Executar** faz uma contagem de 3 segundos e clica uma vez no Start do jogo, no modo que você já escolheu:
  - *sandbox* ou *manual*: uma batalha;
  - *autoplay* (recurso Premium do próprio jogo): inicia a sessão e a pausa no máximo de batalhas ou na reserva de stamina.
- **PARAR** cancela a contagem ou aperta a pausa do autoplay. Uma batalha já iniciada termina sozinha.

O mod não troca de modo, não usa poções, não vende criaturas, não chama o servidor diretamente e não interage com a verificação "Verify you are human". Se ela aparecer, resolva você mesmo.

## Instalar

### Teste rápido, sem instalar nada

1. Abra <https://bestiaryarena.com/game> no computador e espere carregar.
2. Aperte F12, abra a aba **Console** e cole o conteúdo de [`mod/operador.js`](mod/operador.js). O Chrome pode pedir que você digite uma frase para permitir colar.
3. O painel aparece no canto inferior esquerdo. Recarregar a página remove o mod.

### Uso contínuo, com o mod loader

1. Instale o SuperMod Loader, feito pela comunidade: [Chrome](https://chromewebstore.google.com/detail/bestiaryarena-supermod-lo/hloidpjbdbbhhkihgeeddnofmpgbffjd) ou [Firefox](https://addons.mozilla.org/en-US/firefox/addon/bestiaryarena-supermod-loader/).
2. Crie um [Gist](https://gist.github.com/) com um único arquivo, o conteúdo de `mod/operador.js`.
3. No popup da extensão, abra **Add Script**, cole o endereço do Gist, ative o mod e recarregue o jogo.

## Primeiro teste

1. Escolha o modo **sandbox**, que não gasta stamina nem dá recompensa, e coloque uma criatura no mapa.
2. Confira se os valores do painel batem com os do jogo. Um `?` indica leitura que falhou.
3. Aperte **Executar** e depois **PARAR** durante a contagem. Nada deve iniciar.
4. Aperte **Executar** e deixe a batalha terminar.
5. Só então teste *manual* e, se tiver Premium, *autoplay* com máximo de 2 batalhas.

## Suposições a confirmar no jogo real

| Suposição | Se estiver errada |
| --- | --- |
| `globalThis.state` existe depois da verificação humana | O painel fica em "Aguardando o estado do jogo" e nada é clicado |
| A stamina está no elemento com título "Stamina" | Aparece `?`, e uma reserva maior que zero impede o início |
| O botão se chama "Start" ou "Iniciar" | O mod avisa que não o encontrou |
| O botão de pausa usa o ícone `lucide-pause` | O mod avisa em vermelho; pause pelo jogo |
| Pausar deixa a batalha atual terminar | A sessão pode acabar com uma batalha a menos que o máximo |
| A verificação humana é reconhecida na página | O mod pode não perceber que ela apareceu |

Os nomes vêm da [documentação do estado do jogo](https://github.com/styrserver/BestiaryArena-SuperMod-Loader/blob/main/docs/game_state.md) e do código do SuperMod Loader.

## Testes

Com Node e o pacote `playwright` instalados: `node test/simulado.test.js`
