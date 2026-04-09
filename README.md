# HelpDesk Frontend

Interface web (SPA) para o sistema de gerenciamento de chamados de suporte. Construída com **HTML5**, **CSS3** e **JavaScript puro** (sem frameworks), com tema dark profissional e design responsivo.

---

## Tecnologias Utilizadas

| Tecnologia | Finalidade |
|------------|------------|
| **HTML5** | Estrutura da aplicação |
| **CSS3** | Estilização customizada (dark theme) |
| **JavaScript (Vanilla)** | Lógica da SPA, consumo da API |
| **Font Awesome 6** | Ícones |

---

## Pré-requisitos

- Um **navegador web** moderno (Chrome, Firefox, Edge ou Safari)
- A **HelpDesk API** deve estar rodando em `http://localhost:5000`

> Consulte o [README da API](../helpdesk-api/README.md) para instruções de instalação e inicialização do backend.

---

## Instruções de Instalação

### 1. Clonar o repositório

```bash
git clone https://github.com/ph-souzaa/helpdesk-frontend
cd helpdesk-frontend
```

### 2. Iniciar o backend (obrigatório)

Antes de abrir o frontend, o servidor da API precisa estar em execução.

**Windows (Prompt de Comando ou PowerShell):**
```bash
cd ..\helpdesk-api
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python app.py
```

**Linux / macOS / WSL:**
```bash
cd ../helpdesk-api
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python3 app.py
```

> Mantenha este terminal aberto enquanto usa a aplicação. A API roda em `http://localhost:5000`.

### 3. Abrir a aplicação

**Windows:**
- Navegue até a pasta `helpdesk-frontend` pelo **Explorador de Arquivos**
- **Clique duas vezes** no arquivo `index.html`

Ou pelo terminal:
```bash
start index.html
```

**Linux / WSL:**
```bash
xdg-open index.html
```

**macOS:**
```bash
open index.html
```

> Não é necessário servidor local (Live Server, http-server, etc.). A aplicação funciona diretamente ao abrir o arquivo no navegador.

---

## Funcionalidades

### Dashboard
- Cards com métricas em tempo real: **total de chamados**, **abertos**, **em andamento** e **resolvidos**
- Gráficos de barras por **status** e **prioridade**

### Chamados
- **Listagem** em tabela com filtros por status e prioridade
- **Busca** por texto no título e descrição
- **Paginação** automática (5 itens por página)
- **Criação** de chamados via modal com formulário completo
- **Detalhe** do chamado em modal com informações completas
- **SLA** — indicador visual do prazo (dentro, em risco, estourado)
- **Resolução** — ao resolver, é obrigatório descrever o que foi feito
- **Atualização de status** (Aberto → Em Andamento → Resolvido)
- **Exclusão** de chamados com confirmação

### Usuários
- **Listagem** de usuários cadastrados em cards
- **Cadastro** de novos usuários via modal

---

## Estrutura do Projeto

```
helpdesk-frontend/
├── index.html           # Página principal (SPA single-page)
├── css/
│   └── style.css        # Estilos customizados (dark theme, responsivo)
├── js/
│   ├── api.js           # Módulo de comunicação com a API REST
│   ├── dashboard.js     # Lógica do dashboard e gráficos
│   ├── chamados.js      # CRUD de chamados, SLA, paginação e busca
│   └── app.js           # Navegação SPA, modais, toasts e inicialização
└── README.md
```

---

## Configuração da API

Por padrão, o frontend se comunica com a API em `http://localhost:5000`. Caso precise alterar o endereço, edite a constante no arquivo `js/api.js`:

```javascript
const API_URL = 'http://localhost:5000';
```
