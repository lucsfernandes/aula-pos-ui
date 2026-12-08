# Tasks

## 1. Dependências e contrato compartilhado

- [x] 1.1 Instalar `class-validator` e `class-transformer` (dependencies) e `supertest` + `@types/supertest` (devDependencies) na raiz do workspace. Verificar que aparecem no `package.json` e que `npm ls class-validator class-transformer supertest` não acusa erro.
- [x] 1.2 Criar `shared-types/src/lib/speaker.constraints.ts` com `SPEAKER_CONSTRAINTS` (`name` 2–100, `talkTitle` 5–150) e exportá-lo em `shared-types/src/index.ts`, sem alterar a interface `SpeakerDTO`. Verificar com `npx nx build shared-types` e com um teste em `shared-types` que confira os valores exportados (`npx nx test shared-types`).

## 2. API: endpoint `POST /api/speakers` com validação estrita (NestJS + Jest)

- [x] 2.1 Criar `api/src/app/validation.ts` com as opções estritas do `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`, `enableImplicitConversion: false`) e registrá-lo como `APP_PIPE` no `AppModule`. Verificar que `npx nx test api` continua verde (os specs existentes de `AppController`/`AppService`).
- [x] 2.2 Criar `api/src/app/speakers/dto/create-speaker.dto.ts` (`CreateSpeakerDto implements Omit<SpeakerDTO, 'id'>`), com `@Transform(trim)`, `@IsString`, `@IsNotEmpty`, `@Length` usando `SPEAKER_CONSTRAINTS`, `@IsEmail` e `@IsBoolean`. Verificar com `npx nx build api`: o `implements` precisa compilar contra `@org/shared-types`.
- [x] 2.3 Criar `SpeakersService` (array em memória, `id` via `crypto.randomUUID()`, `create(dto): SpeakerDTO`) e seu `speakers.service.spec.ts` (Jest), cobrindo o retorno com os campos enviados e ids distintos em chamadas sucessivas. Verificar com `npx nx test api`.
- [x] 2.4 Criar `SpeakersController` (`@Controller('speakers')`, `@Post()` recebendo `@Body() dto: CreateSpeakerDto`) e `SpeakersModule`, e importar o módulo no `AppModule`. Verificar manualmente com `npx nx serve api` + `curl -X POST localhost:3000/api/speakers -H 'Content-Type: application/json' -d '{...}'` retornando 201.
- [x] 2.5 Escrever `speakers.controller.spec.ts` (Jest + `supertest` sobre `Test.createTestingModule({ imports: [AppModule] })`) começando pelo caso feliz (201 com `id`), para confirmar que o setup HTTP roda no alvo `nx test api`.
- [x] 2.6 Completar o spec do controller com `it.each` cobrindo cada rejeição da spec com status **400**: corpo `{}`, `isGDE` ausente, `name` só com espaços, e-mail malformado, `isGDE: "true"`, `talkTitle` curto demais, `name` com 101 caracteres, `id` enviado pelo cliente e propriedade desconhecida. Incluir também o caso em que o corpo do 400 tem `statusCode: 400` e mensagens citando `name` e `email`. Verificar com `npx nx test api`: todos os casos passam.

## 3. Frontend: componente standalone de submissão (Angular + Signals + WAI-ARIA)

- [x] 3.1 Registrar `provideHttpClient(withFetch())` em `frontend/src/app/app.config.ts` e criar `cfp-submission/cfp.service.ts` (`submit(payload: Omit<SpeakerDTO,'id'>): Observable<SpeakerDTO>`, `POST /api/speakers`) com `cfp.service.spec.ts` usando `HttpTestingController` para conferir o método, a URL e o corpo. Verificar com `npx nx test frontend`.
- [x] 3.2 Criar `cfp-submission/cfp-submission.component.ts` standalone (OnPush) com os Signals `form`, `status` e `touched` e os `computed` `errors`, `isValid` e `canSubmit` baseados em `SPEAKER_CONSTRAINTS`, além do handler de submit (`idle → submitting → success|error`, com reset no sucesso e preservação dos dados no erro). Verificar com `npx nx build frontend` (strictTemplates).
- [x] 3.3 Criar o template e o CSS do componente com WAI-ARIA: `<form aria-labelledby>` + `aria-busy`, `<label for>` por campo, `aria-required`, `aria-invalid`/`aria-describedby` após o toque, checkbox "Sou GDE", botão `type="submit"` com `[disabled]="!canSubmit()"`, `role="status"` (sucesso) e `role="alert"` (erro). Verificar navegando só pelo teclado em `npx nx serve frontend` e conferindo os nomes acessíveis no painel de acessibilidade do navegador.
- [x] 3.4 Escrever `cfp-submission.component.spec.ts` (Vitest, API `describe`/`it`/`expect`) com os casos obrigatórios: **estado inicial dos Signals** (`form()` igual ao estado inicial, `status() === 'idle'`, `isValid()` e `canSubmit()` falsos), **botão desabilitado no estado inicial**, **botão habilitado com formulário válido** e **botão desabilitado + `aria-busy="true"` durante o envio** (serviço falso retornando um `Subject` pendente). Verificar com `npx nx test frontend`.
- [x] 3.5 Completar o spec do componente com os casos de feedback e acessibilidade: o sucesso exibe `role="status"` e reseta o formulário, o erro exibe `role="alert"` e preserva os valores, e o e-mail inválido tocado expõe `aria-invalid="true"` e `aria-describedby` apontando para a mensagem. Verificar com `npx nx test frontend`.
- [x] 3.6 Adicionar a rota `''` com `loadComponent` para o `CfpSubmissionComponent` em `app.routes.ts`, remover `NxWelcome` do `App` (`app.ts`, `app.html`) e apagar `nx-welcome.ts`. Atualizar `app.spec.ts` para verificar que o `App` cria e contém `router-outlet`. Verificar com `npx nx test frontend` e `npx nx build frontend`.

## 4. Integração ponta a ponta

- [ ] 4.1 Rodar `npx nx run-many -t lint test build -p shared-types api frontend` e verificar que todos os alvos passam sem erros.
- [ ] 4.2 Com `npx nx serve frontend` (que sobe a `api` como dependência), submeter pelo navegador um formulário válido e um rejeitado pelo servidor (ex.: e-mail aceito pelo cliente, mas recusado pelo `@IsEmail`). Verificar a mensagem de sucesso em `role="status"` no primeiro caso e o `role="alert"` com os dados preservados no segundo.

## Workflow follow-up

- Revisar o change e rodar `openspec validate add-cfp-feature --strict` antes de implementar.
- Após a implementação e revisão, arquivar o change (`/opsx:archive`) para promover `cfp-submission` a `openspec/specs/`.
