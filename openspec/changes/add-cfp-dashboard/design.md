# Design

## Context

O backend já mantém as submissões em memória no `SpeakersService` e expõe o POST por `SpeakersController`. O frontend usa componentes standalone, rotas lazy e Signals; o formulário define localmente os tokens visuais, a tipografia, os estados de feedback e os padrões de foco que o dashboard deve seguir.

## Goals / Non-Goals

**Goals:**

- Expor uma leitura simples e tipada das submissões existentes.
- Criar uma tela standalone carregada pela rota `dashboard`, com estado de dados representado por `WritableSignal<SpeakerDTO[]>`.
- Garantir estados explícitos de carregamento, vazio e erro.
- Reutilizar a linguagem visual do formulário e oferecer navegação de ida e volta acessível.
- Cobrir controller/service, componente, rota e fluxo de navegação com testes próximos às implementações.

**Non-Goals:**

- Persistência em banco de dados ou alteração do modelo `SpeakerDTO`.
- Edição, exclusão, ordenação, paginação, busca ou filtros de submissões.
- Autenticação ou autorização do dashboard.

## Decisions

### Endpoint de leitura no mesmo recurso

Adicionar `@Get()` ao controller de speakers e um método de leitura no serviço que retorna cópias do array interno. Isso mantém o endpoint alinhado ao POST existente e evita expor a referência mutável do armazenamento em memória. Uma rota separada ou um novo módulo não agregaria comportamento neste estágio.

### HttpClient e Signals no componente

O `CfpDashboardComponent` injeta `HttpClient`, declara um `WritableSignal<SpeakerDTO[]>` para os dados e sinais auxiliares para carregamento e erro, e dispara a consulta durante a inicialização. O componente não deve transformar a resposta em estado imperativo fora dos Signals. Essa escolha atende ao contrato solicitado e mantém a renderização reativa com `OnPush`; centralizar o GET no serviço seria possível, mas deslocaria a responsabilidade explicitamente pedida para outra camada.

### Tabela semântica responsiva

Usar uma `<table>` com `caption`, `<thead>` e cabeçalhos associados aos dados. Em telas estreitas, a tabela poderá rolar horizontalmente dentro de um contêiner, preservando a estrutura semântica. Uma lista de cards seria válida, mas a tabela facilita a comparação dos campos entre várias submissões.

### Identidade visual local compatível

O novo CSS reutilizará os mesmos valores de tokens, fonte, bordas, raios, estados de foco e superfícies do formulário. Como os estilos atuais são encapsulados por componente, os tokens necessários serão declarados no host do dashboard com os mesmos valores, sem criar uma nova paleta global ou alterar a aparência já existente.

### Navegação por RouterLink

Adicionar controles com `routerLink` no formulário e no dashboard. Isso evita handlers imperativos para navegação, não submete o formulário por engano e mantém os links operáveis por teclado. A rota raiz existente continuará apontando para a submissão, enquanto `dashboard` carregará o novo componente de forma lazy.

## Risks / Trade-offs

- [Risco] As submissões em memória desaparecem ao reiniciar a API -> [Mitigação] Manter o escopo explícito como leitura do armazenamento atual e não prometer persistência no dashboard.
- [Risco] Muitas colunas podem exigir rolagem em telas pequenas -> [Mitigação] Usar contêiner responsivo com rolagem horizontal e cabeçalhos claros, sem degradar a semântica da tabela.
- [Risco] O endpoint expõe e-mails a qualquer cliente que consiga acessar a API -> [Mitigação] Registrar a limitação no escopo atual; autenticação e autorização ficam fora desta mudança e devem ser avaliadas antes de um ambiente público.

## Migration Plan

1. Adicionar o método GET e seus testes sem alterar o comportamento do POST.
2. Adicionar o componente, a rota e os controles de navegação; validar testes unitários e e2e.
3. Em caso de rollback, remover a rota frontend e os controles, mantendo ou removendo o GET de acordo com os consumidores implantados; não há migração de dados.