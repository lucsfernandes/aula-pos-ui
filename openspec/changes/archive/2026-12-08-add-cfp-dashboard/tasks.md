# Tasks

## 1. API de leitura

- [x] 1.1 Adicionar `GET /api/speakers` ao controller e um método de leitura no serviço, retornando cópias de todos os `SpeakerDTO`; verificar com teste unitário os casos com registros e lista vazia.
- [x] 1.2 Adicionar o cenário de integração da rota GET ao teste e2e da API, verificando status `200`, formato do array e preservação dos dados submetidos; executar a suíte e2e da API.

## 2. Dashboard Angular

- [x] 2.1 Criar `CfpDashboardComponent` standalone com `WritableSignal<SpeakerDTO[]>`, sinais de carregamento/erro e consulta GET via `HttpClient`; verificar com testes unitários os estados de sucesso, vazio e falha.
- [x] 2.2 Criar o template semântico da listagem com tabela, cabeçalhos, caption, indicação de GDE e regiões acessíveis para carregamento, vazio e erro; verificar a renderização no teste do componente.
- [x] 2.3 Criar os estilos do dashboard reutilizando tokens, tipografia, cores, foco, superfícies e responsividade do `CfpSubmissionComponent`; verificar visualmente em viewport ampla e estreita sem introduzir uma identidade visual divergente.

## 3. Rotas e navegação

- [x] 3.1 Adicionar a rota lazy `dashboard` e os controles de navegação de ida e volta usando o router; verificar nos testes de rotas e componentes que a navegação não dispara o envio do formulário.
- [x] 3.2 Executar a suíte frontend e o fluxo e2e de navegação entre submissão e dashboard, confirmando carregamento dos dados da API e acessibilidade básica da tabela; corrigir apenas regressões relacionadas à mudança.

## 4. Validação integrada

- [x] 4.1 Executar lint, testes unitários e testes e2e dos projetos afetados com Node.js 24 e verificar que a nova funcionalidade e o fluxo de submissão existente continuam passando.