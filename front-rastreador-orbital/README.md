🛰️ Rastreador Orbital (MVP: ISS)

Status do Projeto: 🚧 Em Desenvolvimento

Uma aplicação web para rastreamento e previsão de trajetórias de satélites em tempo real. O projeto utiliza física orbital de alta precisão no backend para alimentar um "Centro de Controle" visual no frontend.

O foco inicial (MVP) é o rastreamento exclusivo da Estação Espacial Internacional (ISS).

🎯 Visão Geral

O objetivo é criar uma ferramenta educacional e técnica que vá além de simples APIs de "onde está a ISS". Este projeto calcula a propagação orbital internamente usando elementos TLE (Two-Line Elements) reais, permitindo prever posições futuras e visualizar a órbita terrestre.

Principais Funcionalidades (Planejadas)

Visualização em Tempo Real: Posição atual da ISS sobre um mapa-múndi interativo.

Cálculo de Trajetória: Projeção da rota para os próximos 90 minutos (uma órbita completa).

Física Orbital Real: Uso da biblioteca Orekit (Java) para propagação SGP4.

Automação: Coleta automática de dados TLE atualizados do CelesTrak.

Telemetria: Exibição de altitude, velocidade e lat/lon.

🏗️ Arquitetura e Tech Stack

O sistema é dividido em um monólito backend robusto e um frontend SPA desacoplado.

Backend

Responsável pelos cálculos físicos e exposição dos dados.

Linguagem: Java 21

Framework: Spring Boot 3+

Física Orbital: Orekit (Biblioteca oficial usada por agências espaciais)

Banco de Dados: H2 (Dev) / PostgreSQL (Prod)

Agendamento: Spring @Scheduled para atualização de TLEs.

Frontend (A "Visão")

Responsável pela interface do usuário e renderização cartográfica.

Core: React 18, TypeScript, Vite.

Mapas: Leaflet.js (via CDN/React-Leaflet).

Estilização: CSS Modules / Vanilla CSS (Design System "Dark Space").

Comunicação: Fetch API consumindo REST.

🗺️ Roadmap de Desenvolvimento

O projeto segue um cronograma de Sprints quinzenais.

Sprint

Foco

Status

Descrição

01

Backend PoC

✅ Concluído

Configuração do Orekit e propagação SGP4 básica em Java.

02

Frontend PoC

✅ Concluído

Mapa 2D, visualização estática e layout responsivo.

03

Integração

🚧 A Fazer

Conectar React ao Spring Boot (API REST).

04

Automação

📅 Futuro

Crawler automático de TLEs (CelesTrak).

05

UX/UI

📅 Futuro

Dados detalhados (Altitude/Velocidade) e polimento.

06

Escalabilidade

📅 Futuro

Suporte a múltiplos satélites (Starlink, Hubble).

🚀 Como Executar o Projeto

Como este é um projeto , você precisará rodar o Backend e o Frontend simultaneamente.

Pré-requisitos

Node.js 18+

Java JDK 17+

Maven

1. Backend (Spring Boot)

# Navegue até a pasta do servidor
cd backend

# Instale as dependências e rode
mvn spring-boot:run

O servidor iniciará (padrão) em http://localhost:8080.

2. Frontend (React)

# Navegue até a pasta da interface
cd frontend

# Instale as dependências
npm install

# Inicie o servidor de desenvolvimento
npm run dev


Acesse a aplicação em http://localhost:5173.

🔌 Documentação da API (Prévia)

O Backend expõe os seguintes endpoints REST (Sprint 3+):

Método

Endpoint

Descrição

GET

/api/iss/position

Retorna Lat/Lon atual da ISS.

GET

/api/iss/trajectory

Retorna lista de coordenadas para os próximos 90 min.

GET

/api/iss/details

Retorna metadados (Altitude, Velocidade, TLE epoch).

🤝 Contribuição

Este é um projeto de código aberto para fins educacionais. Sinta-se à vontade para abrir Issues ou Pull Requests.

Faça um Fork do projeto

Crie sua Feature Branch (git checkout -b feature/MinhaFeature)

Commit suas mudanças (git commit -m 'Adiciona MinhaFeature')

Push para a Branch (git push origin feature/MinhaFeature)

Abra um Pull Request

Licença: MIT