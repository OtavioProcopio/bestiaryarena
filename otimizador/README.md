# Otimizador de times do Bestiary Arena

Sugere times por mapa com base nos dados da [wiki](https://bestiaryarena.wiki.gg/). Sem dependências, só Node 20 ou mais novo.

```sh
cd otimizador
node src/cli.js                                  # todos os mapas, com detalhes
node src/cli.js --resumo                         # uma linha por mapa
node src/cli.js --mapa "Goblin Bridge" --criterio velocidade
node src/cli.js --nivel 50 --genes 20 --tier 5   # elenco hipotético
node src/cli.js --deck deck.json                 # as suas criaturas e itens
npm test
```

**Leia [SUPOSICOES.md](SUPOSICOES.md) antes de confiar num resultado.** O modelo não tem tabuleiro nem habilidades. Use a lista para escolher o que testar no Sandbox do jogo.

## Seu deck

`--deck` lê um arquivo no formato `bestiary-deck/1`, que o bot gera no menu **Bot > Exportar deck**. `dados/deck-exemplo.json` mostra o formato com dados inventados. O programa calcula o nível pela XP, usa os genes reais e distribui os itens sem repetir nenhum. Quando o arquivo traz os mapas completos, eles substituem os da wiki, com genes, itens e posições reais dos inimigos (as posições ainda não entram na simulação). Um asterisco marca item cujo efeito especial não entra na conta.

## Critério

O padrão é `rank`, nesta ordem: vencer em todos os 12 cenários de suposições, ter mais pontos de rank no pior caso, ter mais folga (quantos níveis os inimigos podem subir) e gastar menos ticks. Foi escolhido porque a pontuação de rank é a única recompensa que depende do time e tem fórmula publicada. A XP por batalha depende só dos inimigos.

Também existem `velocidade`, `seguranca` e `xpPorMinuto`. Para criar outro, acrescente uma entrada em `src/criterios.js`.

## Arquivos

- `src/formulas.js`: só fórmulas publicadas na wiki.
- `src/deck.js`: leitura do deck exportado.
- `src/itens.js`: efeitos de item simulados.
- `src/simulador.js`: o combate, com as suposições marcadas.
- `src/criterios.js`: os critérios.
- `src/otimizador.js`: a busca.
- `src/dados.js`: a única parte que conhece o formato da base.
- `src/importar.js`: atualiza `dados/base.json` a partir da base do projeto (`node src/importar.js ../dados`).
- `resultados/`: saídas geradas por `src/cli.js`.

Os dados vêm da wiki, sob a licença [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Cada criatura e cada mapa em `dados/base.json` traz a página de origem.
