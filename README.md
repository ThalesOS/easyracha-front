# EasyRacha Front-end (React + Vite)

Interface web mobile-first e responsiva do **EasyRacha**, conectada à API Spring Boot (`easyracha-api`) via JWT para organização de rachas de futebol, check-in de jogadores, controle de pagamento, sorteio de times e acompanhamento financeiro em tempo real.

## 🌐 Aplicação Implantada
- **Front-end (Vercel):** https://easyracha-front.vercel.app
- **API Back-end (Render):** https://easyracha-api.onrender.com
- **Repositório Back-end:** https://github.com/ThalesOS/easyracha-api

## Tecnologias
- **React 18** + **Vite 4**
- **Axios** (com interceptors para token JWT `Bearer` e tratamento global de `401`)
- **Lucide React** (ícones)
- **CSS Modules** (tema escuro `#121212` com destaque `#FF6B00`)

## Funcionalidades
- **Login e Cadastro (`AuthPage`):** autenticação via `/api/auth/login` e `/api/auth/register` com perfis `PLAYER` e `ADMIN`.
- **Lista de Rachas (`MatchList`):** exibição de vagas, status (`Aberto`, `Lotado`, `Encerrado`), criação de novo racha (`ADMIN`), encerramento/exclusão (`ADMIN`) e cancelamento de presença.
- **Check-in (`CheckIn`):** máscara de telefone `(XX) XXXXX-XXXX` e envio para `/api/attendances/{playerId}/{matchId}`.
- **Rateio e Sorteio (`Rateio`):** gráfico de rosca arrecadado vs. restante, cópia da chave PIX, confirmação de pagamento (`ADMIN`), lista de confirmados/pendentes, sorteio de Time A x Time B e compartilhamento.
- **Perfil (`ProfilePage`) e Analytics (`AnalyticsPage`):** dados do jogador logado e métricas gerais das partidas.

## Configuração e Execução Local

1. Instale as dependências:
```bash
npm install
```

2. Configure a variável de ambiente (opcional localmente; padrão `http://localhost:8080/api`):
```bash
cp .env.example .env
# VITE_API_URL=http://localhost:8080/api
```

3. Inicie o servidor de desenvolvimento:
```bash
npm run dev
```

4. Gerar build de produção:
```bash
npm run build
```
