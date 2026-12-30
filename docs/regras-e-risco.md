# Regras e risco para a conta

Pesquisa feita em 30/12/2026.

## Conclusão

Mods no navegador são um caminho consentido pelo criador do jogo, segundo os autores do mod loader. Não encontrei regra escrita que proíba nem que libere automação de forma geral. Avalio o risco de um mod deste tipo como **baixo a moderado**; é uma opinião, não uma garantia.

## O que sustenta isso

- O FAQ do mod loader, na [wiki](https://bestiaryarena.wiki.gg/wiki/Bestiary_Arena_Mod_Loader), responde à pergunta sobre banimento dizendo que ele foi feito com consentimento de Xandjiji, criador do jogo. O [repositório](https://github.com/TheMegafuji/bestiary-arena-mod-loader) fala em "express consent and approval". A afirmação é dos autores do loader; não achei declaração direta do criador.
- Esse loader inclui o mod "Bestiary Automator", que repõe stamina, coleta recompensas e cuida da creche.
- A [documentação do estado do jogo](https://github.com/TheMegafuji/bestiary-arena-mod-loader/blob/main/docs/game_state_api.md) credita contribuições do criador e diz que o jogo expõe o estado permitindo "customization, automation, and tooling".
- O [SuperMod Loader](https://bestiaryarena.wiki.gg/wiki/BestiaryArena_SuperMod_Loader), listado na wiki, automatiza muito mais coisas.

## O que pesa contra

- O jogo mostrou a verificação "Verify you are human" (Cloudflare) quando abri `/game` em um navegador automatizado. Isso indica que robôs externos não são bem-vindos. Por isso o projeto é um mod no seu navegador, e não um robô que abre o jogo sozinho.
- Existe um marcador `banned` nas contas, segundo a mesma documentação. Não encontrei os critérios de banimento.
- Não encontrei página de termos ou regras no site (`/terms`, `/tos` e `/rules` dão erro 404) nem na wiki.
- **Não verifiquei o Discord oficial**, onde pode haver regras.

## O que o bot faz na conta

- **Aperta botões do jogo:** Start e pausa. Também escolhe o mapa, põe o time e muda para o modo autoplay, que o jogo só libera com [Premium](https://bestiaryarena.wiki.gg/wiki/Autoplay).
- **Envia pedidos ao servidor do jogo**, usando a sessão já aberta no navegador: poções, pergaminhos, venda, tier, dados, creche, itens, runas, tasks, recompensas e compras na loja com gold. São os mesmos pedidos que o jogo faz quando você clica.
- **Relê a conta** antes de gastar criatura ou item, no máximo a cada 2 minutos.

Os pedidos expõem a conta **mais** do que apertar o Start. Por isso o bot espera pelo menos 1,5 segundo entre eles, nunca repete um que falhou e para se o jogo pedir para ir mais devagar.

O jogo vende recursos próprios parecidos, como o Stamina Refill para o autoplay. Automatizar poções por mod é prática do Bestiary Automator, mas não achei posição escrita do criador sobre isso.

## Para ter certeza

Pergunte no [Discord oficial](https://discord.gg/mvhRDV33hE): "Posso usar um mod próprio que escolhe times, luta no autoplay, usa poções, junta pergaminhos e vende criaturas automaticamente, como o Bestiary Automator e o Autoseller?"

## Limites deste projeto

- Não contornar nem responder à verificação humana.
- Não explorar falhas nem disfarçar a automação.
- Não liberar o que o jogo cobra: quem não é Premium continua sem autoplay.
- Não gastar Beast Coins.
- Não pedir senha ou credenciais.
