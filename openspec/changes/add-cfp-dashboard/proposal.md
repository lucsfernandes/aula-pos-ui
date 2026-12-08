# Proposal

## Why

As palestras submetidas atualmente podem ser registradas, mas não há uma visão para consultá-las depois. Um dashboard acessível a partir do formulário permitirá acompanhar todas as submissões usando o mesmo contrato de dados e a mesma identidade visual da experiência de CFP.

## What Changes

- Adicionar uma rota GET de palestrantes na API, retornando as submissões registradas como um array de `SpeakerDTO`.
- Criar o `CfpDashboardComponent` no frontend Angular para buscar e exibir as palestras submetidas.
- Gerenciar a lista carregada com um `WritableSignal<SpeakerDTO[]>` e consumir a API via `HttpClient`.
- Adicionar a rota frontend `dashboard` apontando para o novo componente.
- Adicionar ao formulário um botão de navegação para o dashboard, preservando os tokens, estilos e padrões de acessibilidade existentes.
- Exibir os dados com HTML semântico e estados adequados para carregamento, lista vazia e erro.

## Capabilities

### New Capabilities

- `cfp-dashboard`: Consultar e apresentar a lista de palestras submetidas por meio de uma API e de uma tela de dashboard.

### Modified Capabilities

Nenhuma. A navegação adicionada ao formulário faz parte do fluxo de acesso do novo dashboard e será coberta por sua especificação.

## Impact

- Backend NestJS: `SpeakersController` e `SpeakersService`, além dos testes da API.
- Frontend Angular: novo componente, serviço de CFP, configuração de rotas, template e estilos do formulário.
- Contrato compartilhado: reutilização de `SpeakerDTO`, sem alteração de seus campos.
- Testes unitários e e2e relacionados à API e ao frontend.