# Otimizador de times do Bestiary Arena

Sugere times por mapa com base nos dados da [wiki](https://bestiaryarena.wiki.gg/). Sem dependências, só Node 20 ou mais novo.

```sh
cd otimizador
node src/cli.js                                  # todos os mapas cadastrados
node src/cli.js --mapa "Goblin Bridge" --criterio velocidade
node src/cli.js --nivel 50 --genes 20 --tier 5   # elenco hipotético
node src/cli.js --elenco dados/elenco-exemplo.json   # as suas criaturas
npm test
```

**Leia [SUPOSICOES.md](SUPOSICOES.md) antes de confiar num resultado.** O modelo não tem tabuleiro nem habilidades. Use a lista para escolher o que testar no Sandbox do jogo.

## Critério

O padrão é `rank`, nesta ordem: vencer em todos os 12 cenários de suposições, ter mais pontos de rank no pior caso, ter mais folga (quantos níveis os inimigos podem subir) e gastar menos ticks. Foi escolhido porque a pontuação de rank é a única recompensa que depende do time e tem fórmula publicada. A XP por batalha depende só dos inimigos.

Também existem `velocidade`, `seguranca` e `xpPorMinuto`. Para criar outro, acrescente uma entrada em `src/criterios.js`.

## Arquivos

- `src/formulas.js`: só fórmulas publicadas na wiki.
- `src/simulador.js`: o combate, com as suposições marcadas.
- `src/criterios.js`: os critérios.
- `src/otimizador.js`: a busca.
- `src/dados.js`: a única parte que conhece o formato da base.
- `dados/confrontos.json`: inimigos de cada mapa. Acrescente mapas aqui.
- `resultados/`: saídas geradas por `src/cli.js`.

Os dados em `dados/` vêm da wiki. A página e a revisão de origem estão em cada arquivo.
