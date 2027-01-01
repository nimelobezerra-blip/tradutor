# Tradutor

Duas pessoas, um aparelho: cada uma fala no seu idioma, lê e ouve a tradução. Fala com a voz do dublador Leandro e tem botão **Ouvir** em cada texto e histórico guardado no aparelho.

A versão com ligações por telefone ficou guardada na branch `com-ligacao`, a com ligação pela internet, na `com-ligacao-internet`, a versão com outras vozes, na `com-outras-vozes`, e a com Dublagem, na `com-dublagem`.

## Publicar na Cloudflare
1. Em **Workers & Pages**, crie um projeto importando este repositório. Escolha Worker, não Pages, com o nome `tradutor` e o comando `npx wrangler deploy`.
2. Em **Settings > Variables and Secrets**, adicione com o tipo **Secret**:

| Nome | Para quê |
|---|---|
| `SENHA` | Obrigatória. Senha do app, 10 ou mais caracteres |
| `ELEVENLABS_API_KEY` | Voz do Leandro: chave com permissão de Texto para fala |
| `GOOGLE_TTS_KEY` | Opcional. Libera 30 vozes do Google |
| `ANTHROPIC_API_KEY` | Opcional. Tradução com a Claude em vez do Gemma 4, da Cloudflare |

Cada envio para a `main` publica de novo. **Nunca grave chaves nem áudios neste repositório: ele é público.**

## Dublador Leandro
Voz sintética criada com autorização da pessoa. Guarde essa autorização por escrito. São duas vozes, uma para inglês e outra para português e os demais idiomas, com os códigos em `VOZ_LEANDRO_EN` e `VOZ_LEANDRO_PT`, no `wrangler.jsonc`. Com a `ELEVENLABS_API_KEY` gravada, ela fala todas as traduções. No botão **Vozes** dá para trocar por uma voz do Google ou pela do aparelho, que é grátis. Se faltar algo, o botão **Vozes** diz o nome do que falta. Só aparece para quem entra com a `SENHA`; convidados usam a voz do próprio aparelho. Para retirá-la, apague as vozes no ElevenLabs e a chave.

## Áudio do WhatsApp
Identifica o idioma do áudio, transcreve e traduz para o idioma escolhido. Chega de três jeitos: pelo menu Compartilhar do Android, com o site instalado (`sw.js`); por um Atalho no iPhone, que envia o arquivo para `/audio/<código do convite>` e abre o endereço devolvido; ou pelo botão **Escolher áudio**. O áudio que vem do Atalho fica guardado até ser aberto, no máximo 10 minutos. Trocar a `SENHA` invalida os Atalhos já criados.

## Convidar outras pessoas
Entre com a sua senha e toque em **Convidar**. O link abre sem pedir senha. Para cancelar todos os convites, troque a `SENHA`.

## Limites
- `MAX_LETRAS_LEO_DIA` (Leandro), `MAX_LETRAS_DIA` (Google) e `MAX_TRADUCOES_DIA`, no `wrangler.jsonc`.
- Oito senhas erradas bloqueiam aquele endereço de internet por 15 minutos.
- Na Conversa, a fala é gravada em trechos e transcrita pelo Whisper, na Cloudflare, até `MAX_MINUTOS_OUVIR` por dia. O áudio não é guardado pelo app. Cada frase é traduzida na pausa, sem parar de ouvir. A voz só toca no botão **Ouvir**. Para sozinha após 3 segundos de pausa, ou quando a pessoa toca em Parar.
