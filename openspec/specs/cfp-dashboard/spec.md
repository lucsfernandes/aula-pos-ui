# cfp-dashboard Specification

## Purpose

Permite consultar as palestras submetidas ao CFP em uma visão dedicada, com uma API de leitura e uma interface acessível que mantém a identidade visual da experiência de submissão.

## Requirements

### Requirement: Listagem de palestrantes submetidos
A API MUST expor `GET /api/speakers` e retornar `200 OK` com um array de `SpeakerDTO` contendo todas as palestras registradas até o momento.

#### Scenario: Consulta com submissões existentes
- **WHEN** um cliente envia `GET /api/speakers` após uma ou mais submissões válidas
- **THEN** a resposta tem status `200`
- **AND** o corpo é um array com os objetos `SpeakerDTO` registrados, incluindo `id`, `name`, `email`, `talkTitle` e `isGDE`

#### Scenario: Consulta sem submissões
- **WHEN** um cliente envia `GET /api/speakers` antes de qualquer submissão
- **THEN** a resposta tem status `200`
- **AND** o corpo é um array vazio

### Requirement: Carregamento do dashboard
O dashboard MUST buscar as submissões ao ser aberto e exibir cada resultado em uma estrutura HTML semântica, com nome, e-mail, título da palestra e indicação de GDE.

#### Scenario: Dashboard carregado com dados
- **WHEN** o usuário acessa `/dashboard` e a API responde com submissões
- **THEN** a interface exibe todas as submissões retornadas em uma tabela ou lista semântica
- **AND** cada item apresenta os quatro dados públicos da submissão

#### Scenario: Dashboard sem resultados
- **WHEN** o usuário acessa `/dashboard` e a API responde com um array vazio
- **THEN** a interface exibe uma mensagem informando que ainda não há palestras submetidas

### Requirement: Estados de carregamento e erro
O dashboard MUST informar enquanto a consulta está em andamento e quando a API não puder ser consultada, sem apresentar uma lista de dados parcialmente carregada como se estivesse completa.

#### Scenario: Consulta em andamento
- **WHEN** a requisição GET ainda não recebeu resposta
- **THEN** a interface exibe um estado de carregamento compreensível

#### Scenario: Falha na consulta
- **WHEN** a requisição GET falha ou retorna erro HTTP
- **THEN** a interface exibe uma mensagem de erro em uma região de alerta

### Requirement: Navegação entre submissão e dashboard
O formulário de submissão MUST oferecer um controle de navegação visualmente consistente que leve o usuário para `/dashboard`, e o dashboard MUST oferecer um caminho de retorno ao formulário.

#### Scenario: Abrir o dashboard pelo formulário
- **WHEN** o usuário ativa o controle de navegação no formulário
- **THEN** a aplicação navega para `/dashboard` sem reenviar o formulário

#### Scenario: Retornar ao formulário
- **WHEN** o usuário ativa o controle de retorno no dashboard
- **THEN** a aplicação navega para a página de submissão

### Requirement: Identidade visual e acessibilidade consistentes
O dashboard e seus controles de navegação MUST reutilizar os tokens de design, cores, tipografia, espaçamentos e padrões de foco do formulário de submissão, e a listagem MUST possuir nomes acessíveis.

#### Scenario: Interface consistente
- **WHEN** o usuário visualiza o dashboard em uma viewport suportada
- **THEN** a aparência usa a mesma identidade visual do formulário sem introduzir uma paleta ou estilo de componente independente

#### Scenario: Listagem operável por tecnologia assistiva
- **WHEN** a interface é inspecionada por tecnologia assistiva
- **THEN** a estrutura de tabela ou lista possui cabeçalhos, rótulos e estados anunciáveis suficientes para identificar os dados e ações de navegação