# Design

## Context

Motivação e escopo estão em `proposal.md`. Os requisitos observáveis estão em `specs/cfp-submission/spec.md`.

Estado atual do workspace Nx (`modulo-03/aula-pratica`):

- **`api/`**: NestJS 12.6, com `AppModule`, `AppController` e `AppService` de exemplo. `main.ts` aplica o prefixo global `api` e não registra nenhum pipe. Testes com Jest + `ts-jest` (`api/jest.config.cts`, preset `jest.preset.js`). Não há `class-validator`, `class-transformer` nem `supertest` instalados.
- **`frontend/`**: Angular 22.2.7, só com componentes standalone (o `App` não declara NgModule) e `strict`/`strictTemplates` ativos. O `App` renderiza `NxWelcome` + `router-outlet`, e `appRoutes` está vazio. `app.config.ts` não registra `HttpClient`. O alvo `test` usa `@angular/build:unit-test` (Vitest com `vitest/globals`), e `app.spec.ts` verifica o texto "Welcome frontend". `proxy.conf.json` já encaminha `/api` para `localhost:3000`.
- **`shared-types/`**: exporta `SpeakerDTO` (interface com `id`, `name`, `email`, `talkTitle`, `isGDE`), consumida pelo path alias `@org/shared-types` (`tsconfig.base.json`).
- **Restrições do pedido**: componentes standalone, Signals para estado, WAI-ARIA, `@Body()` com `class-validator` e o contrato `SpeakerDTO` compartilhado. Os testes unitários são obrigatórios (400 na API; estado inicial dos Signals e bloqueio do botão no frontend).

## Goals / Non-Goals

**Goals:**
- Uma única definição do contrato (`SpeakerDTO` + limites dos campos) usada pela API e pelo frontend. Divergência de tipo deve quebrar a compilação.
- Validação no servidor estrita por padrão: nada de propriedades extras nem coerção de tipos.
- Testes da API que exercitem o pipeline HTTP real (pipe → controller), não só o método do controller.
- Estado do formulário 100% em Signals, com a regra "pode enviar?" derivada num `computed` testável.

**Non-Goals:**
- Persistência durável (o armazenamento é um array em memória, perdido ao reiniciar a API).
- Usar Signal Forms (`@angular/forms/signals`) ou Reactive Forms. O estado usa só `signal`/`computed` (ver decisão D5).
- Migrar os testes do frontend para Jest (decisão do usuário: manter Vitest).
- Mover os projetos para `apps/`.

## Decisions

### D1. Contrato: `SpeakerDTO` como fonte única, com `Omit<SpeakerDTO, 'id'>` na entrada
- **Entrada** (`POST /api/speakers`): `Omit<SpeakerDTO, 'id'>`. **Saída**: `SpeakerDTO`.
- Na API, a classe `CreateSpeakerDto implements Omit<SpeakerDTO, 'id'>` carrega os decorators do `class-validator`. Se o contrato mudar, o `implements` faz a compilação falhar.
- No frontend, o serviço HTTP tipa o corpo como `Omit<SpeakerDTO, 'id'>` e a resposta como `SpeakerDTO`.
- Em `shared-types/src/lib/speaker.constraints.ts` ficam os limites de campo (`SPEAKER_CONSTRAINTS = { name: { min: 2, max: 100 }, talkTitle: { min: 5, max: 150 } }`), exportados pelo `index.ts`. Os decorators da API e os `computed` de validação do frontend usam os mesmos números.
- *Alternativas*: (a) transformar `SpeakerDTO` em classe decorada dentro de `shared-types`. Isso foi rejeitado porque levaria `class-validator` e decorators para o bundle do Angular. (b) Duplicar os limites em cada ponta, o que foi rejeitado por permitir divergência silenciosa.

### D2. Validação: `ValidationPipe` global via `APP_PIPE`, com opções estritas
- Opções: `whitelist: true`, `forbidNonWhitelisted: true`, `transform: true` e `transformOptions: { enableImplicitConversion: false }`. A última faz `"true"` não virar `true`. `forbidUnknownValues` fica no padrão (true).
- O pipe é registrado como provider `APP_PIPE` no `AppModule`, com as opções numa constante exportada (`api/src/app/validation.ts`). Assim, qualquer `TestingModule` que importe o `AppModule` ganha a mesma validação de produção, sem depender do `main.ts`.
- O controller recebe `@Body() dto: CreateSpeakerDto`, sem pipe inline, como pede a regra do `@Body()`.
- Regras do DTO: `name` e `talkTitle` usam `@Transform(trim)` + `@IsString()` + `@IsNotEmpty()` + `@Length(min, max)`. `email` usa `@IsEmail()`. `isGDE` usa `@IsBoolean()`. O `trim` antes do `@IsNotEmpty` cobre o cenário "só espaços".
- *Alternativas*: (a) `app.useGlobalPipes` no `main.ts`. Rejeitado porque testes com `Test.createTestingModule` não passam pelo `main.ts` e o pipe teria de ser repetido no teste, podendo divergir. (b) `@Body(new ValidationPipe(...))` em cada rota. Rejeitado por repetir a configuração a cada endpoint novo.

### D3. Estrutura da API: módulo de feature `speakers`
- `api/src/app/speakers/` contém `speakers.module.ts`, `speakers.controller.ts` (`@Controller('speakers')`, `@Post()` com `@HttpCode(201)` implícito), `speakers.service.ts` (array em memória + `crypto.randomUUID()`) e `dto/create-speaker.dto.ts`.
- `AppModule` importa `SpeakersModule`. O `AppController` de exemplo permanece.

### D4. Testes da API: Jest no nível HTTP com `supertest`
- `speakers.controller.spec.ts` cria `Test.createTestingModule({ imports: [AppModule] })`, chama `createNestApplication()` + `init()` e faz requisições com `supertest`. Esse é o único jeito de provar o `400`, porque chamar o método do controller direto não executa pipes.
- Os casos de teste são tabelados (`it.each`): um caso por cenário de rejeição da spec (corpo vazio, campo ausente, nome em branco, e-mail inválido, `isGDE` string, tamanhos fora do limite, `id` enviado, propriedade desconhecida), mais o caso feliz (`201` + `id`) e a checagem de que o corpo do 400 lista os campos.
- `speakers.service.spec.ts` é um teste unitário puro da geração de `id` e do armazenamento.
- Novas dependências de dev: `supertest` e `@types/supertest`.
- *Alternativa*: instanciar `ValidationPipe` e chamar `pipe.transform()` direto no teste. É mais leve, mas não prova o código de status HTTP pedido.

### D5. Estado do frontend: Signals puros num componente standalone
- `frontend/src/app/cfp-submission/cfp-submission.component.ts` (standalone, `ChangeDetectionStrategy.OnPush`):
  - `form = signal<Omit<SpeakerDTO,'id'>>(INITIAL_FORM)`, com `INITIAL_FORM = { name: '', email: '', talkTitle: '', isGDE: false }`.
  - `status = signal<'idle' | 'submitting' | 'success' | 'error'>('idle')`.
  - `touched = signal<Partial<Record<keyof Omit<SpeakerDTO,'id'|'isGDE'>, boolean>>>({})`.
  - `errors = computed(...)` (erro por campo, usando `SPEAKER_CONSTRAINTS` e uma checagem simples de e-mail), `isValid = computed(...)` e `canSubmit = computed(() => isValid() && status() !== 'submitting')`.
  - Os inputs usam `[value]` + `(input)` → `form.update(...)`. Não há `FormsModule` nem `ReactiveFormsModule`.
- `cfp-submission/cfp.service.ts` (`providedIn: 'root'`) faz `submit(payload): Observable<SpeakerDTO>` via `HttpClient` em `/api/speakers`.
- No envio, o componente põe `status` em `submitting` e, conforme o resultado, em `success` (resetando `form` e `touched`) ou `error` (mantendo `form`).
- `app.config.ts` ganha `provideHttpClient(withFetch())`. `appRoutes` ganha `{ path: '', loadComponent: () => import('./cfp-submission/cfp-submission.component') }`. O `App` deixa de importar `NxWelcome`, e `nx-welcome.ts` é removido.
- *Alternativas*: (a) Signal Forms (`@angular/forms/signals`), que é mais conciso mas ainda carrega marcação de API experimental e acoplaria o exercício a ela. (b) Reactive Forms, que é estado em `FormControl`/RxJS, não em Signals, e por isso violaria a regra.

### D6. Acessibilidade (WAI-ARIA)
- Usar `<form>` com `aria-labelledby` apontando para o `<h1>` da página e `[attr.aria-busy]="status() === 'submitting'"`.
- Cada campo tem um `<label for>` visível, `required` + `aria-required="true"`, `[attr.aria-invalid]` (só depois do `touched`) e `[attr.aria-describedby]` para um `<p id="…-error">` de erro. O checkbox "Sou GDE" fica num `<label>` próprio.
- O botão é `type="submit"` com `[disabled]="!canSubmit()"`. Foi escolhido o `disabled` nativo, que bloqueia clique e Enter e é o que o teste verifica.
- Os resultados usam regiões vivas: `<div role="status" aria-live="polite">` para sucesso e `<div role="alert">` para erro, renderizadas com `@if`.
- Elementos nativos garantem a operação por teclado. Não há `tabindex` positivo nem div clicável.

### D7. Testes do frontend: Vitest (API compatível com Jest)
- `cfp-submission.component.spec.ts` usa `TestBed` com `provideHttpClient()` + `provideHttpClientTesting()`, ou um `CfpService` falso com `vi.fn()`.
- Casos obrigatórios:
  1. **Estado inicial dos Signals**: `form()` igual a `INITIAL_FORM`, `status()` igual a `'idle'`, `isValid()` falso e `canSubmit()` falso.
  2. **Botão bloqueado no estado inicial**: `button[type=submit]` com `disabled === true`.
  3. **Botão liberado com formulário válido**: depois de preencher via `form.set(...)` + `fixture.detectChanges()`, `disabled === false`.
  4. **Botão bloqueado durante o envio**: com o serviço retornando um `Subject` ainda não emitido, depois do submit `status()` é `'submitting'`, o botão fica desabilitado e `aria-busy="true"`.
- Casos complementares: o sucesso mostra `role="status"` e reseta o formulário, o erro mostra `role="alert"` e preserva os dados, e um campo tocado e inválido expõe `aria-invalid`/`aria-describedby`.
- O `app.spec.ts` deixa de esperar "Welcome frontend" e passa a verificar só que o `App` cria e contém `router-outlet`.
- `cfp.service.spec.ts` usa `HttpTestingController` para conferir o método `POST`, a URL `/api/speakers` e o corpo.

## Risks / Trade-offs

- [Pedido diz "Jest" para todo o projeto, mas o frontend usa Vitest] → Decisão explícita do usuário. Os testes usam só `describe`/`it`/`expect`/`it.each`, comuns aos dois runners. Onde for preciso, `vi.fn()` aparece isolado num helper, o que facilita migrar depois.
- [A validação do cliente diverge da do servidor] → Os limites vêm de `SPEAKER_CONSTRAINTS`. A regex de e-mail do cliente é mais permissiva que `@IsEmail`, e por isso o servidor continua sendo a autoridade: um e-mail aceito no cliente e rejeitado no servidor cai no caminho `role="alert"`.
- [`forbidNonWhitelisted` quebra clientes que mandem campos extras] → É o comportamento desejado pela spec. Fica documentado na resposta 400.
- [Armazenamento em memória] → Aceito para o escopo. O `SpeakersService` fica isolado para trocar por repositório depois.
- [`supertest` + `NODE_OPTIONS=--experimental-vm-modules` no alvo `test` da API] → O primeiro task de testes confirma que o `nx test api` roda o spec HTTP antes de escrever todos os casos.
- [Remover `NxWelcome` quebra o `app.spec.ts` atual] → A atualização do spec está prevista no mesmo grupo de tarefas.

## Migration Plan

Não há dados nem consumidores existentes. O deploy é só o build normal dos dois projetos. Para rollback, basta reverter o commit: o endpoint e a rota são aditivos, e a única remoção é a tela de boas-vindas do Nx.
