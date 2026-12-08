# Proposal

## Why

A plataforma ainda não tem como receber submissões de palestras: o `frontend` mostra só a tela de boas-vindas do Nx e a `api` expõe apenas o `GET /api` de exemplo. O módulo de Call for Papers (CFP) é a primeira funcionalidade de negócio. Ele dá ao palestrante um formulário acessível e garante que a API só aceite payloads válidos e tipados pelo contrato compartilhado `SpeakerDTO`.

## What Changes

- **API (NestJS, `api/`)**: novo endpoint `POST /api/speakers` que recebe a submissão via `@Body()`. Validação estrita com `class-validator`/`class-transformer` por um `ValidationPipe` global (`whitelist`, `forbidNonWhitelisted`, sem conversão implícita de tipos). Payload inválido retorna `400 Bad Request`. Payload válido retorna `201 Created` com o `SpeakerDTO` criado (com `id` gerado no servidor). A persistência fica em memória.
- **Frontend (Angular, `frontend/`)**: novo componente standalone `CfpSubmissionComponent`, com rota própria, cujo estado (campos do formulário, status de envio, validade) é gerido só com Signals (`signal`/`computed`). O formulário segue WAI-ARIA: labels associados, `aria-required`, `aria-invalid`, `aria-describedby` para erros, região viva para o resultado e `aria-busy` durante o envio. O botão de envio fica bloqueado enquanto o formulário estiver inválido ou houver um envio em andamento.
- **Shared (`shared-types/`)**: `SpeakerDTO` continua sendo o contrato único. A API e o frontend tipam o payload de entrada como `Omit<SpeakerDTO, 'id'>` e a resposta como `SpeakerDTO`. A lib passa a exportar também as constantes de limite dos campos (tamanhos mínimo e máximo), consumidas pelas duas pontas.
- **Testes unitários (obrigatórios)**:
  - API, com Jest (runner atual do projeto `api`): testes no nível HTTP provando que payloads inválidos são rejeitados com `400 Bad Request` e que um payload válido é aceito.
  - Frontend, com o runner atual do projeto (Vitest via `@angular/build:unit-test`, API compatível com Jest: `describe`/`it`/`expect`): testes do estado inicial dos Signals e do bloqueio do botão de envio.
- A tela de boas-vindas do Nx (`NxWelcome`) sai do `App`, que passa a renderizar o CFP pelo `router-outlet`. O teste `app.spec.ts` é atualizado junto.

## Capabilities

### New Capabilities
- `cfp-submission`: submissão de palestras por palestrantes (nome, e-mail, título da palestra, indicação de GDE). Cobre o contrato de entrada e saída, as regras de validação e rejeição (400), o comportamento do formulário (estado inicial, bloqueio do envio, feedback) e os requisitos de acessibilidade.

### Modified Capabilities
<!-- Nenhuma: openspec/specs/ ainda não tem capabilities. -->

## Impact

- **Código**: `api/src/main.ts`, `api/src/app/app.module.ts`, o novo módulo `api/src/app/speakers/`, `frontend/src/app/app.{ts,html,spec.ts}`, `app.config.ts`, `app.routes.ts`, a nova pasta `frontend/src/app/cfp-submission/` e `shared-types/src/`.
- **API HTTP**: novo `POST /api/speakers`. O proxy do dev-server (`frontend/proxy.conf.json`) já encaminha `/api` para `localhost:3000`.
- **Dependências novas**: `class-validator` e `class-transformer` (runtime, API). `supertest` e `@types/supertest` (dev, testes HTTP da API).
- **Desvios registrados em relação ao pedido original**:
  - Os caminhos `apps/frontend` e `apps/api` correspondem a `frontend/` e `api/` na raiz do workspace. As pastas não são movidas.
  - O pedido cita "Angular 21". O plano usa a versão instalada (`@angular/core` 22.2.x), em que standalone e Signals funcionam igual.
  - O frontend mantém Vitest como runner, por decisão do usuário. A API usa Jest.
- **Fora de escopo**: banco de dados e persistência durável, autenticação, edição e listagem de submissões, deduplicação por e-mail e testes E2E (Playwright).
