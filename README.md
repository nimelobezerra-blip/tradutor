# Tradutor

Duas pessoas, um aparelho: cada uma fala no seu idioma, lê e ouve a tradução. Tem escolha de vozes, botão **Ouvir** em cada texto e histórico guardado no aparelho.

A versão com ligações por telefone ficou guardada na branch `com-ligacao`.

## Publicar na Cloudflare
1. Em **Workers & Pages**, crie um projeto importando este repositório. Escolha Worker, não Pages, com o nome `tradutor` e o comando `npx wrangler deploy`.
2. Em **Settings > Variables and Secrets**, adicione com o tipo **Secret**:

| Nome | Para quê |
|---|---|
| `SENHA` | Obrigatória. Senha do app, 10 ou mais caracteres |
| `ELEVENLABS_API_KEY` | Voz do Leandro: chave com permissão de Texto para fala |
| `VOZ_LEO_ID` | Voz do Leandro: o Voice ID no ElevenLabs |
| `GOOGLE_TTS_KEY` | Opcional. Catálogo de vozes do Google |
| `ANTHROPIC_API_KEY` | Opcional. Tradução com a Claude, melhor que a padrão |

Cada envio para a `main` publica de novo. **Nunca grave chaves nem áudios neste repositório: ele é público.**

## Dublador Leandro
Voz sintética criada com autorização da pessoa. Guarde essa autorização por escrito. Com os dois Secrets gravados, ela vira a voz automática. Se faltar algo, o botão **Vozes** diz o nome do que falta. Só aparece para quem entra com a `SENHA`; convidados não a veem. Para retirá-la, apague a voz no ElevenLabs e os dois Secrets.

## Convidar outras pessoas
Entre com a sua senha e toque em **Convidar**. O link abre sem pedir senha. Para cancelar todos os convites, troque a `SENHA`.

## Limites
- `MAX_LETRAS_DIA`, `MAX_LETRAS_LEO_DIA` e `MAX_TRADUCOES_DIA`, no `wrangler.jsonc`.
- Oito senhas erradas bloqueiam aquele endereço de internet por 15 minutos.
- A escuta usa o navegador: Chrome, Edge ou Safari.
