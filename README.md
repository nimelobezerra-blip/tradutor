# Tradutor

Dois botões:
- **Conversa**: duas pessoas, um aparelho, com o catálogo completo de vozes do Google e botão para falar o texto.
- **Ligação**: liga para você e para a outra pessoa, com tradução na linha. Funciona em qualquer telefone.

Você pode publicar só a Conversa primeiro. O Twilio só é necessário para a Ligação.

## O que você precisa
- Conta **Cloudflare** (a que já usa nos seus sites).
- Chave da **Google Cloud Text-to-Speech** (passo 0).
- Só para a Ligação: conta **Twilio** paga, com um número que faça chamadas de voz. A conta de teste não serve para ligações reais a qualquer pessoa.
- Chave da **API da Claude** (console.anthropic.com), com créditos. Sem ela o app usa um tradutor mais simples da Cloudflare, de qualidade inferior.

## 0. Vozes do Google
1. Em console.cloud.google.com, crie um projeto e ative o faturamento. O Google pede um cartão mesmo para usar a cota grátis.
2. Ative a **Cloud Text-to-Speech API**.
3. Em APIs e serviços > Credenciais, crie uma **chave de API** e restrinja-a à Cloud Text-to-Speech API.
4. Crie um alerta de orçamento.

O app lê a lista direto do Google, então vozes novas aparecem sozinhas. `MAX_LETRAS_DIA` limita o uso a 30 mil letras por dia. As vozes Studio são bem mais caras que as outras depois da cota grátis.

## 1. Twilio (só para a Ligação)
1. Crie a conta, faça o upgrade e compre um número com **Voice**. Para ligar a celulares de Portugal, escolha um número de um país do Espaço Econômico Europeu: com número de fora, o minuto custa cerca de 10 vezes mais. O Twilio pode pedir documentos.
2. No Console, ative o **Conversation Relay** e aceite o termo "Predictive and Generative AI/ML Features Addendum".
3. Em Voice > Settings > **Geo permissions**, libere só os países para onde vai ligar.
4. Ative um **alerta de gastos** e deixe a recarga automática desligada no começo.
5. Copie o Account SID e o Auth Token.

## 2. Publicar pelo GitHub (sem terminal)
1. No painel da Cloudflare, abra **Workers & Pages**, crie um novo projeto e escolha importar um repositório do GitHub. Selecione `tradutor`.
2. Mantenha o nome do projeto como `tradutor` e o comando de deploy como `npx wrangler deploy`. Não crie como Pages: o site precisa do servidor em `src/`.
3. Depois do primeiro deploy, abra o projeto em **Settings > Variables and Secrets** e adicione, sempre com o tipo **Secret**:

| Nome | Para quê |
|---|---|
| `SENHA` | Senha do app, 10 ou mais caracteres |
| `ANTHROPIC_API_KEY` | Tradução com a Claude |
| `GOOGLE_TTS_KEY` | Catálogo de vozes do Google |
| `TWILIO_ACCOUNT_SID` | Só para a Ligação |
| `TWILIO_AUTH_TOKEN` | Só para a Ligação |
| `TWILIO_NUMBER` | Só para a Ligação: o número comprado, ex.: +48... |
| `MEU_NUMERO` | Só para receber chamadas: o seu celular |

**Nunca grave chaves neste repositório.** Ele é público.

Cada envio para a branch `main` publica de novo, e os segredos continuam gravados. Abra o endereço (termina em `workers.dev`) no celular e use "Adicionar à tela de início".

## 3. Receber ligações traduzidas (opcional)
No Twilio, abra o número e, em "A call comes in", ponha Webhook, POST:
`https://SEU-ENDERECO/twilio/entrada`
Quem ligar para o número virtual fala com você traduzido. Os idiomas dessas chamadas ficam em `IDIOMA_MEU` e `IDIOMA_OUTRO`, no `wrangler.jsonc`. Quem souber o número pode gastar o seu saldo, até o limite diário.

## Voz Leo (opcional)
Só use com autorização da pessoa, dada por ela, sabendo que é para este app. Guarde essa autorização por escrito.
1. No ElevenLabs (plano Starter ou superior), crie uma **Instant Voice Clone** chamada Leo com a amostra de áudio e confirme a autorização pedida.
2. Copie o **Voice ID**.
3. Na Cloudflare, adicione os Secrets `ELEVENLABS_API_KEY` e `VOZ_LEO_ID`.

Leo aparece como **dublador** no botão **Vozes**, só para quem entra com a `SENHA`. Antes de os dois Secrets existirem, ele aparece apagado, com o aviso "falta conectar a voz". Convidados não veem essa voz, e ela não é usada nas ligações por telefone. Para retirá-la, apague a voz no ElevenLabs e o Secret `VOZ_LEO_ID`. Nunca ponha os áudios neste repositório.

## Convidar outras pessoas
Entre com a sua senha e toque em **Convidar**. O link abre o tradutor sem pedir senha. Convidados usam a Conversa e a Ligação por alta-voz, mas não fazem ligações por telefone. O uso deles conta nos seus limites diários. Para cancelar todos os convites, troque a `SENHA`. Só a `SENHA` é obrigatória: sem as outras chaves, o app usa o tradutor da Cloudflare e as vozes do aparelho.

## Limites de segurança (wrangler.jsonc)
- `PREFIXOS`: países permitidos. `MAX_LIGACOES_DIA`: 20. `MAX_MINUTOS`: 30.
- Oito senhas erradas bloqueiam aquele endereço de internet por 15 minutos.
- A transcrição é apagada depois de 2 horas. O áudio não é gravado pelo app.
- O histórico (até 40 conversas) fica só no navegador de cada aparelho. Dá para desligar ou apagar no botão Histórico.

## Bom saber
- Na Conversa, a escuta usa o reconhecimento de voz do navegador: Chrome, Edge ou Safari. O Firefox não tem.
- Na Ligação há 8 vozes do Google por pessoa, as que o app usa através do Twilio.
- Na Ligação, cada um ouve só a voz traduzida, não a voz original, com uma pequena demora.
- As duas pessoas recebem ligação do número virtual, não do seu número.
- A outra pessoa ouve um aviso de tradução automática no início. Não retire esse aviso.
- Não use para emergências (112) nem para decisões médicas ou legais importantes.
- Teste primeiro entre dois telefones seus.
