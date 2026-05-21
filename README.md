<div align="center">

# 🟠📱 EasyRacha Front-End - React & Vite

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

O front-end do **EasyRacha** é um aplicativo web mobile-first desenvolvido em **React** e **Vite**, projetado para proporcionar uma experiência de aplicativo nativo diretamente no navegador de celulares e computadores. Ele se integra à API RESTful para gerenciar confirmações de presença e calcular rateios financeiros de rachas em tempo real.

</div>

---

### ✍🏻 Autor

<div align="center">
  <img src="https://avatars.githubusercontent.com/u/174385896?v=4" width="200" style="border-radius:50%" alt="Foto de Thales Oliveira"/>
</div>

<div align="center">

👋 Olá, sou **Thales Oliveira**  

📍 Campina Grande, Paraíba  
🎓 ADS - UniFacisa (2° Semestre)  
💼 [LinkedIn](https://www.linkedin.com/in/thalesoliveiras)  

</div>

---

### ✨ Funcionalidades

✔️ **Layout Mobile-First**: Interface responsiva e fluida com visual moderno e transições otimizadas para smartphones  
✔️ **Autenticação Integrada**: Telas de login e cadastro integradas via Axios e persistidas de forma reativa  
✔️ **Estado Global Reativo**: Controle de sessões e autorizações (`ADMIN`/`PLAYER`) gerenciado via **React Context API** nativo  
✔️ **Check-in Dinâmico**: Formulário inteligente com validação de dados para confirmação de presença exigindo telefone/WhatsApp  
✔️ **Gráfico Financeiro**: Gráfico estilo Donut em CSS reativo mostrando a arrecadação e o status do racha  
✔️ **Privacidade de Contatos**: Ocultação automática de telefones de outros jogadores para perfis normais, exibindo-os apenas para administradores  
✔️ **Estatísticas de Perfil**: Tela de perfil do usuário contendo contagem de presença e histórico de gastos  

---

### 🛠️ Tecnologias

| Tecnologia            | Finalidade                                                 |
| --------------------- | ---------------------------------------------------------- |
| **React 18**          | Biblioteca principal para interfaces baseadas em componentes|
| **Vite**              | Bundler de desenvolvimento extremamente rápido              |
| **Context API**       | Gerenciamento nativo de estado global de login e token JWT |
| **Axios**             | Cliente HTTP para consumo de endpoints REST                |
| **Vanilla CSS**       | Estilização responsiva personalizada sem frameworks externos|

---

### 📂 Estrutura de Pastas

```text
src/
├── components/          # Componentes visuais reutilizáveis
│   ├── BackButton.jsx   # Botão de voltar padronizado com ícone SVG
│   ├── BottomNav.jsx    # Barra de navegação inferior estilo Mobile App
│   └── NovaPartidaModal # Modal para criação de novas partidas (exclusivo do ADMIN)
├── context/             # Gerenciamento de estado global
│   └── AuthContext.jsx  # Contexto de autenticação, JWT e dados do usuário
├── pages/               # Telas principais da aplicação
│   ├── MatchesPage.jsx  # Tela de listagem de rachas
│   ├── CheckinPage.jsx  # Fluxo de confirmação de presença (Check-in)
│   ├── RateioPage.jsx   # Tela financeira com cálculo de rateio e gráfico
│   ├── PerfilPage.jsx   # Página de perfil e estatísticas pessoais
│   └── LoginPage.jsx    # Tela unificada de Login e Cadastro
├── services/            # Integração com o Back-end
│   └── api.js           # Configurações do Axios, rotas HTTP e injeção do JWT
└── utils/               # Utilitários de formatação
    └── format.js        # Formatação de R$ (BRL) e datas
```

---

### ⚙️ Como Executar o Projeto

#### 1. Instalação
Certifique-se de ter o [Node.js](https://nodejs.org/) instalado. Na raiz do projeto, instale as dependências:
```bash
npm install
```

#### 2. Executando Localmente
Inicie o servidor de desenvolvimento:
```bash
npm run dev
```
O Vite iniciará o app em `http://localhost:3000`.

#### 3. Testando no Celular (WLAN)
Para testar a responsividade diretamente no seu celular físico:
```bash
npm run dev -- --host
```
Conecte seu celular na mesma rede Wi-Fi do seu computador e acesse o endereço fornecido no terminal (ex: `http://192.168.1.15:3000`).

---

### 📡 Comunicação com a API
A API do backend deve estar rodando em `http://localhost:8080`. As requisições são enviadas pelo cliente Axios configurado em `src/services/api.js`.
