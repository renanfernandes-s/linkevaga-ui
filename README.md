# Studio Agenda UI

Interface de protótipo para uma agenda de profissionais de beleza.
Atualmente o projeto apresenta duas perspectivas de interface:

- **Cliente:** perfil público, seleção de serviço, calendário e horários disponíveis.
- **Profissional:** painel da agenda, agendamentos do dia, horários livres e atalhos de compartilhamento.

Os dados são fictícios e toda a aplicação roda no navegador. Ainda não existe
backend, banco de dados, autenticação, API ou persistência de agendamentos.

## Tecnologias

- React 19
- React DOM 19
- TypeScript
- Vite 8
- Tailwind CSS 4
- Lucide React
- Oxlint

O código é escrito em TypeScript/TSX e processado pelo Vite. Os estilos são
definidos principalmente com classes utilitárias do Tailwind CSS.

## Funcionalidades atuais

### Visão do cliente

- Exibição do perfil fictício da profissional.
- Galeria com uma vitrine de trabalhos.
- Seleção de serviços, com preço e duração.
- Calendário fixo de dezembro de 2026.
- Seleção de horários disponíveis.
- Resumo da ação de agendamento em um aviso do navegador.

### Visão do profissional

- Agenda lateral responsiva.
- Calendário compartilhado para seleção da data.
- Lista fictícia de agendamentos do dia.
- Contagem de clientes agendados.
- Lista de horários livres calculada a partir dos agendamentos simulados.
- Links para conversar com clientes no WhatsApp.
- Copiar o link público da profissional para a área de transferência.

## Como executar

Pré-requisitos:

- Node.js compatível com Vite 8
- npm

Instalação:

```bash
npm install
```

Servidor de desenvolvimento:

```bash
npm run dev
```

Por padrão, o Vite disponibiliza o projeto em `http://localhost:5173`.

## Alternar as perspectivas

Em ambiente de desenvolvimento, use a barra **Modo de visualização** no topo:

- **Cliente:** `http://localhost:5173/`
- **Profissional:** `http://localhost:5173/professional-preview`
- Os botões **Cliente** e **Profissional** também alternam a tela imediatamente.

A troca de perspectiva é apenas um recurso de protótipo controlado por estado
local. A barra e a inicialização do modo profissional não são incluídas no
bundle de produção.

Importante: a visualização profissional não representa autenticação ou
autorização. Dados reais de clientes não devem ser exibidos dessa forma até que
o projeto tenha autenticação no servidor e regras de acesso no backend.

## Scripts disponíveis

```bash
npm run dev      # inicia o servidor de desenvolvimento
npm run build    # verifica o TypeScript e gera o build de produção
npm run preview  # serve localmente o build de produção
npm run lint     # executa o Oxlint
```

## Estrutura principal

```text
src/
├── App.tsx                    # telas do cliente e da profissional
├── main.tsx                   # ponto de entrada do React
├── index.css                  # estilos globais e configuração do Tailwind
├── components/
│   └── MonthCalendar.tsx      # calendário mensal fixo de dezembro de 2026
└── data/
    └── mockData.ts            # perfil, serviços e agendamentos simulados
```

## Estado atual do protótipo

- Os dados são provenientes de `src/data/mockData.ts`.
- A seleção de serviço, data e horário existe apenas em memória.
- Recarregar a página restaura os valores iniciais.
- Os botões de navegação dos meses são decorativos no estado atual.
- Os itens `Serviços`, `Bloqueios` e `Configurações` ainda não possuem telas.
- Confirmar um agendamento ainda exibe apenas uma mensagem de exemplo.
- Não há integração com WhatsApp para envio automático além dos links gerados.

## Build de produção

```bash
npm run build
npm run preview
```

O resultado do build fica na pasta `dist/`. No modo de produção, a interface
apresenta apenas o perfil público do cliente e não inclui os controles de troca
entre perspectivas.
