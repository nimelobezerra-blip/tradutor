# Tradutor

Duas pessoas, um aparelho: cada uma fala no seu idioma, lê e ouve a tradução. Fala com a voz do dublador Leandro e tem botão **Ouvir** em cada texto e histórico guardado no aparelho.

A versão com ligações por telefone ficou guardada na branch `com-ligacao`, e a versão com outras vozes, na `com-outras-vozes`.

## Publicar na Cloudflare
1. Em **Workers & Pages**, crie um projeto importando este repositório. Escolha Worker, não Pages, com o nome `tradutor` e o comando `npx wrangler deploy`.
2. Em **Settings > Variables and Secrets**, adicione com o tipo **Secret**:

| Nome | Para quê |
|---|---|
| `SENHA` | Obrigatória. Senha do app, 10 ou mais caracteres |
| `ELEVENLABS_API_KEY` | Voz do Leandro: chave com permissão de Texto para fala |
| `ANTHROPIC_API_KEY` | Opcional. Tradução com a Claude, melhor que a padrão |

Cada envio para a `main` publica de novo. **Nunca grave chaves nem áudios neste repositório: ele é público.**

## Dublador Leandro
Voz sintética criada com autorização da pessoa. Guarde essa autorização por escrito. São duas vozes, uma para inglês e outra para português e os demais idiomas, com os códigos em `VOZ_LEANDRO_EN` e `VOZ_LEANDRO_PT`, no `wrangler.jsonc`. Com a `ELEVENLABS_API_KEY` gravada, ela fala todas as traduções. É a única voz do app. Se faltar algo, o botão **Vozes** diz o nome do que falta. Só aparece para quem entra com a `SENHA`; convidados usam o tradutor só com texto. Para retirá-la, apague as vozes no ElevenLabs e a chave.

## Dublagem
Escreva até 1000 letras, escolha o idioma e o Leandro fala. Se os idiomas forem diferentes, o texto é traduzido antes. Só para quem entra com a `SENHA`.

## Convidar outras pessoas
Entre com a sua senha e toque em **Convidar**. O link abre sem pedir senha. Para cancelar todos os convites, troque a `SENHA`.

## Limites
- `MAX_LETRAS_LEO_DIA` e `MAX_TRADUCOES_DIA`, no `wrangler.jsonc`.
- Oito senhas erradas bloqueiam aquele endereço de internet por 15 minutos.
- A escuta usa o navegador: Chrome, Edge ou Safari.
