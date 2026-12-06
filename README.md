# BancaTCC — Sistema de Agendamento de Banca de TCC e Postagem do PDF

Projeto acadêmico desenvolvido em **React + TypeScript + Bootstrap 5 + React Router + JSON Server**, a partir da atividade **N2 — BancaTCC**. A estrutura separa componentes, modelos, páginas e serviços. As interfaces foram inspiradas nas telas de referência fornecidas na atividade.

## Integrantes

- Ludmila Lima

## Pré-requisitos

- Node.js 20.19+ (ou 22.12+)
- npm

## Como instalar e executar

```bash
npm install
```

No **primeiro terminal**, inicie a API simulada:

```bash
npm run api
```

A API estará em http://localhost:3001. Em um **segundo terminal**, execute a interface:

```bash
npm run dev
```

Abra o endereço indicado pelo Vite (em geral http://localhost:5173). Para conferir a tipagem e gerar os arquivos finais:

```bash
npm run build
npm run test:rules
```

> A configuração do Vite encaminha as requisições `/api` à porta 3001. O `db.json` é modificado pelo JSON Server durante o uso. Para restaurar o cenário inicial, execute `python build_seed.py` (Python 3) ou substitua `db.json` pela cópia original do ZIP.

## Usuários de demonstração

A senha para **todas as contas** é `123`.

| Perfil | E-mail | Recursos principais |
|---|---|---|
| Aluno | `mariana@univ.edu.br` | Cadastrar TCC, enviar PDF, solicitar banca |
| Aluno | `bruno@univ.edu.br` | Visualizar TCC e banca confirmada |
| Professor | `carlos@univ.edu.br` | Revisar PDF pendente, avaliar bancas |
| Professor | `marta@univ.edu.br` | Avaliação e disponibilidade |
| Professor | `rafael@univ.edu.br` | Avaliações e disponibilidade |
| Professor | `paula@univ.edu.br` | Avaliações e disponibilidade |
| Coordenador | `helena@univ.edu.br` | Gerenciar salas, períodos, professores e bancas |

## Requisitos funcionais

| Código | Implementação | Estado |
|---|---|---|
| RF01 | Login com perfil e rotas protegidas | Implementado (simulado) |
| RF02 | CRUD de salas | Implementado |
| RF03 | CRUD de períodos letivos | Implementado |
| RF04 | CRUD de professores, com conta de usuário | Implementado |
| RF05 | Cadastro e edição de TCC | Implementado |
| RF06 | Envio de metadados de PDF com versionamento | Implementado conforme simplificação permitida |
| RF07 | Validação de arquivo PDF com limite de 20 MB | Implementado |
| RF08 | Histórico com status das versões | Implementado |
| RF09 | Aprovação/rejeição do PDF pelo orientador, alterando TCC para APTO_BANCA | Implementado |
| RF10 | Solicitação de banca com membros, data, sala e modalidade | Implementado |
| RF11 | Bloqueio de sala ocupada por horários sobrepostos | Implementado |
| RF12 | Agenda com confirmar, reagendar e cancelar | Implementado |
| RF13 | Nota entre 0–10 e parecer por membro titular | Implementado |
| RF14 | Média dos titulares e resultado automático | Implementado |
| RF15 | Cadastro de disponibilidades e sugestão de horários em comum | Implementado em caráter demonstrativo |
| RF16 | Ata da banca em formato imprimível / salvar como PDF do navegador | Implementado (imprimível) |
| RF17 | Histórico de notificações e marcação de lidas | Implementado |
| RF18 | Painel com indicadores por perfil e próximas ações | Implementado |

**Extra:** CRUD de cursos; mensagens de carregamento, erros e sucesso; layout responsivo.

### Fluxo sugerido para demonstrar

1. Entrar como **Mariana** e visualizar os TCCs e as versões de PDF já cadastradas.
2. Entrar como **Carlos**, abrir **Revisar PDFs** e aprovar o arquivo pendente do TCC “Detecção de fraudes...”.
3. Entrar novamente como **Mariana** e solicitar uma banca para esse TCC, escolhendo três membros distintos, data e sala livre.
4. Entrar como **Helena** e confirmar a banca na **Agenda de bancas**.
5. Entrar como cada um dos três **professores titulares**, registrar notas e pareceres. A última avaliação calcula a média e o resultado.
6. Na tela de avaliação, abrir a **Ata** e usar **Imprimir / salvar em PDF**.

### Regra de cálculo

A média considera `PRESIDENTE` e `AVALIADOR`. `SUPLENTE` não entra no cálculo. O resultado é `REPROVADO` para média menor que 6,0; `APROVADO_COM_RESSALVAS` para média maior ou igual a 6,0 com pelo menos uma exigência de correções; ou `APROVADO` nos demais casos.

### Dados e limitações da simulação

- O JSON Server **não armazena o binário do PDF**. São persistidos somente o nome, o tamanho, a versão, o tipo, a data e o status; o arquivo não poderá ser reaberto posteriormente.
- Não há autenticação real, criptografia de senha ou autorização no servidor. A checagem de perfis é feita no cliente, conforme simplificação permitida na atividade. **Não utilize dados pessoais reais nem publique a API em produção.**
- As mudanças em múltiplas coleções são solicitações REST separadas, portanto não são transações de banco de dados.
- A verificação de disponibilidade (RF15) sugere horários cadastrados em comum. Sem cadastros de disponibilidade para os três titulares, o usuário ainda pode solicitar manualmente, desde que não haja conflito de sala.
- A ata (RF16) é uma página otimizada para impressão; não cria nem persiste um arquivo PDF no JSON Server.

## Organização das pastas

```text
src/
  components/      Componentes genéricos e reutilizáveis do Bootstrap
  context/         Estado da sessão simulada
  models/          Interfaces e enums das entidades do MER
  pages/           Páginas do React Router
  services/        Comunicação REST com JSON Server (fetch)
  utils/           Regras de negócio, notificações e hooks
  App.tsx          Rotas e proteção por perfil
  main.tsx         Bootstrap e inicialização
```

## GitHub e histórico de commits

O enunciado pede entrega do **ZIP e do link de um repositório** com **commits frequentes e descritivos**. Não é possível comprovar um histórico de desenvolvimento anterior apenas importando o ZIP. Ao continuar o trabalho, faça commits reais, por exemplo após validações, correções e melhorias, em vez de criar commits fictícios.

O repositório do professor usado como **referência de organização de CRUD e componentes** foi [`danielcs-prof/crud-react`](https://github.com/danielcs-prof/crud-react). O BancaTCC é uma implementação independente adaptada às exigências da N2.
