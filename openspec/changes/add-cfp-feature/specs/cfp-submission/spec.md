# Spec Delta

## Purpose

Permite que palestrantes submetam palestras ao Call for Papers com seus dados (nome, e-mail, título da palestra, indicação de GDE). A API só aceita submissões que respeitam o contrato compartilhado `SpeakerDTO`, e o formulário web é acessível.

## ADDED Requirements

### Requirement: Endpoint de submissão de palestra
A API MUST expor `POST /api/speakers`, que recebe um corpo JSON com exatamente os campos `name`, `email`, `talkTitle` e `isGDE` (o `SpeakerDTO` sem `id`). Uma submissão válida MUST ser registrada e respondida com `201 Created` e o `SpeakerDTO` completo, com um `id` único gerado pelo servidor.

#### Scenario: Submissão válida é aceita
- **WHEN** o cliente envia `POST /api/speakers` com `{"name":"Ada Lovelace","email":"ada@example.com","talkTitle":"Signals na prática","isGDE":true}`
- **THEN** a resposta tem status `201`
- **AND** o corpo contém `name`, `email`, `talkTitle` e `isGDE` iguais aos enviados e um `id` string não vazio

#### Scenario: Cada submissão recebe um id distinto
- **WHEN** duas submissões válidas são enviadas em sequência
- **THEN** os `id` retornados são diferentes

### Requirement: Rejeição de campos obrigatórios ausentes ou vazios
A API MUST responder `400 Bad Request` quando qualquer um dos campos `name`, `email`, `talkTitle` ou `isGDE` estiver ausente, ou quando `name` ou `talkTitle` estiverem vazios ou contiverem só espaços. Nenhuma submissão MUST ser registrada nesse caso.

#### Scenario: Corpo vazio
- **WHEN** o cliente envia `POST /api/speakers` com `{}`
- **THEN** a resposta tem status `400`

#### Scenario: Nome em branco
- **WHEN** o cliente envia um payload válido exceto por `"name": "   "`
- **THEN** a resposta tem status `400`

#### Scenario: Campo isGDE ausente
- **WHEN** o cliente envia um payload válido sem a propriedade `isGDE`
- **THEN** a resposta tem status `400`

### Requirement: Rejeição de formato e tipo inválidos
A API MUST responder `400 Bad Request` quando `email` não for um endereço de e-mail válido, quando `isGDE` não for um booleano JSON (strings como `"true"` não são convertidas), quando `name` ou `talkTitle` não forem strings, ou quando os tamanhos violarem os limites do contrato: `name` entre 2 e 100 caracteres e `talkTitle` entre 5 e 150 caracteres.

#### Scenario: E-mail malformado
- **WHEN** o cliente envia um payload válido exceto por `"email": "ada-at-example"`
- **THEN** a resposta tem status `400`

#### Scenario: isGDE como string
- **WHEN** o cliente envia um payload válido exceto por `"isGDE": "true"`
- **THEN** a resposta tem status `400`

#### Scenario: Título curto demais
- **WHEN** o cliente envia um payload válido exceto por `"talkTitle": "Oi"`
- **THEN** a resposta tem status `400`

#### Scenario: Nome longo demais
- **WHEN** o cliente envia um payload válido com `name` de 101 caracteres
- **THEN** a resposta tem status `400`

### Requirement: Rejeição de propriedades não previstas no contrato
A API MUST responder `400 Bad Request` quando o corpo contiver qualquer propriedade fora de `name`, `email`, `talkTitle` e `isGDE`, incluindo `id`, que é sempre gerado pelo servidor.

#### Scenario: Cliente tenta definir o id
- **WHEN** o cliente envia um payload válido acrescido de `"id": "abc"`
- **THEN** a resposta tem status `400`

#### Scenario: Propriedade desconhecida
- **WHEN** o cliente envia um payload válido acrescido de `"role": "admin"`
- **THEN** a resposta tem status `400`

### Requirement: Erros de validação descrevem os campos inválidos
Toda resposta `400` de validação MUST ter corpo JSON com `statusCode: 400` e uma lista de mensagens que identifique cada campo rejeitado, sem expor stack traces nem detalhes internos.

#### Scenario: Mensagens por campo
- **WHEN** o cliente envia `{"name":"","email":"x","talkTitle":"Título válido","isGDE":false}`
- **THEN** a resposta tem status `400`
- **AND** o corpo lista mensagens que mencionam `name` e `email`

### Requirement: Estado inicial do formulário de submissão
Ao abrir a página de CFP, o formulário MUST começar com `name`, `email` e `talkTitle` vazios, `isGDE` desmarcado, status de envio ocioso (`idle`) e nenhuma mensagem de sucesso ou erro visível.

#### Scenario: Primeira renderização
- **WHEN** o usuário abre a página de submissão de palestra
- **THEN** os campos de texto estão vazios, o checkbox de GDE está desmarcado e não há mensagem de resultado

### Requirement: Bloqueio do botão de envio
O botão de envio MUST ficar desabilitado enquanto algum campo violar as regras de validação do contrato e enquanto houver um envio em andamento. Ele MUST ficar habilitado só quando o formulário estiver válido e nenhum envio estiver em andamento.

#### Scenario: Formulário vazio bloqueia o envio
- **WHEN** a página é aberta e nada foi preenchido
- **THEN** o botão de envio está desabilitado

#### Scenario: Formulário válido libera o envio
- **WHEN** o usuário preenche nome, e-mail e título válidos
- **THEN** o botão de envio está habilitado

#### Scenario: Envio em andamento bloqueia novo envio
- **WHEN** o usuário envia um formulário válido e a resposta da API ainda não chegou
- **THEN** o botão de envio está desabilitado e o formulário é anunciado como ocupado (`aria-busy="true"`)

### Requirement: Feedback do resultado da submissão
Após o envio, a interface MUST informar o resultado. No sucesso, MUST exibir uma confirmação numa região viva educada (`role="status"`) e limpar o formulário. Na falha (erro de rede ou resposta 4xx/5xx), MUST exibir uma mensagem de erro numa região de alerta (`role="alert"`) e preservar os dados digitados.

#### Scenario: Submissão bem-sucedida
- **WHEN** a API responde `201` a uma submissão
- **THEN** uma mensagem de confirmação aparece numa região com `role="status"` e os campos voltam ao estado inicial

#### Scenario: Submissão rejeitada
- **WHEN** a API responde `400` ou a requisição falha
- **THEN** uma mensagem de erro aparece numa região com `role="alert"` e os valores digitados continuam nos campos

### Requirement: Acessibilidade do formulário
Cada campo do formulário MUST ter um rótulo visível associado programaticamente. Campos obrigatórios MUST declarar `aria-required="true"`. Um campo inválido já tocado pelo usuário MUST declarar `aria-invalid="true"` e referenciar sua mensagem de erro via `aria-describedby`. Todo o formulário MUST ser operável só pelo teclado.

#### Scenario: Campo inválido anunciado ao leitor de tela
- **WHEN** o usuário digita `ada-at-example` no e-mail e sai do campo
- **THEN** o campo de e-mail tem `aria-invalid="true"` e `aria-describedby` aponta para o elemento com a mensagem de erro do e-mail

#### Scenario: Rótulos associados
- **WHEN** a página é inspecionada por tecnologia assistiva
- **THEN** os campos nome, e-mail, título da palestra e "Sou GDE" têm cada um um nome acessível vindo do seu rótulo
