# Regras e risco para a conta

Pesquisa feita em 30/12/2026.

## Conclusão

Mods no navegador são um caminho consentido pelo criador do jogo, segundo os autores do mod loader. Não encontrei regra escrita que proíba nem que libere automação de forma geral. Avalio o risco de um mod deste tipo como **baixo, mas não zero**; é uma opinião, não uma garantia.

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

## Para ter certeza

Pergunte no [Discord oficial](https://discord.gg/mvhRDV33hE): "Posso usar um mod próprio que aperta Start e pausa o autoplay ao atingir um limite de batalhas ou de stamina?"

## Limites deste projeto

- Não contornar nem responder à verificação humana.
- Não explorar falhas nem chamar o servidor diretamente.
- Não liberar recursos pagos: o autoplay exige [Premium](https://bestiaryarena.wiki.gg/wiki/Autoplay), e o mod não ativa esse modo.
- Não pedir senha ou credenciais.
