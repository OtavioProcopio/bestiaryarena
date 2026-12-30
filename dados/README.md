# Base de dados do Bestiary Arena

Extraída da [Bestiary Arena Wiki](https://bestiaryarena.wiki.gg/) em 30/12/2026. Os textos estão em inglês, como na wiki. Cada registro traz em `fontes` a página, o endereço e a data da última edição.

**Licença:** o conteúdo é dos autores da wiki, sob [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Ele foi reestruturado em JSON, e estes arquivos seguem a mesma licença.

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| `criaturas.json` | Atributos nos níveis 50 e 99 com 100% de genes, papéis, velocidade, habilidade |
| `equipamentos.json` | Valores e custo por tier, efeito, onde cada item cai |
| `mapas.json` | Região, stamina, pontos, inimigos com nível e equipamento |
| `regioes.json` | Ordem, desbloqueio, runa, raids e eventos |
| `mecanicas.json` | Regras, recompensas, taxas de drop, fazenda e progressão: texto e tabelas por página |
| `formulas.json` | Dano por armadura e resistência mágica, pontos, escala de atributos, experiência e tabela de experiência das criaturas (níveis 5 a 50) |

`null` significa que a wiki não informa ou que o valor não pôde ser lido do texto com segurança.

## Lacunas

- **Posição dos inimigos e casas bloqueadas:** só existem em imagens. `posicoes` e `casas_bloqueadas` são sempre `null`.
- **Inimigos:** faltam genes e o tier e o atributo do equipamento.
- **Habilidades:** 4 criaturas (Healer, Orshabaal, Rostein, Shooter) não têm descrição. Nas outras, muitos números não são publicados: `valores` existe em 16, `recarga_s` em 11 e `alcance` em 4. Leia sempre `texto`.
- **Criaturas não obteníveis:** a wiki dá um valor único, sem dizer o nível (`valor`).
- **5 equipamentos** (Depth Calcei, Dreaded Cleaver, Elvish Bow, Sanguine Bow, Vampire Silk Slippers) têm efeito, mas não local de obtenção.
- **Contagem de mapas:** a página de dados das regiões diverge da lista de mapas em Kazordoon, Venore e Edron. `mapas.json` segue a lista de mapas.

## Contradições na própria wiki

- **Bloody Edge:** a página do item (abril de 2026) diz +25% de lifesteal; a página Heal diz 15%. A base mantém os dois textos.
- **Nível máximo:** a página Experience diz 50; a página Awaken diz que criaturas despertadas chegam a 100.

## Suposições

- `limite_time` é derivado: a pontuação máxima é `2 × limite − 1`, pela fórmula da página Rank points. Fica `null` nos 6 mapas sem pontuação. Nos mapas de 16 andares vale só para o andar 1.
- O guia inicial diz que cada inimigo custa 3 de stamina, mas isso não confere em 31 dos 111 mapas. Use o campo `stamina`.
- Dois nomes com erro de grafia na wiki foram corrigidos nas formações: "Posion Spider" e "Dwarfs".

## Como atualizar

O robots.txt da wiki proíbe a API (`/api.php`) a todos os robôs. Os scripts leem só páginas `/wiki/`, uma a cada 2 segundos, com cache.

```sh
cd ferramentas/wiki            # precisa de Python 3 e beautifulsoup4
export WIKI_CACHE=/tmp/cache-wiki
python3 modulos.py && python3 crawl.py && python3 crawl2.py
python3 build.py "$WIKI_CACHE" ../../dados
python3 validar.py ../../dados
```

Apague o cache para buscar versões novas. A data `coletado_em` está fixa em `build.py`.
