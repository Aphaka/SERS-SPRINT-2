# ⚡ EcoCharge Smart Grid

> Plataforma inteligente de gerenciamento de eletropostos com foco em eficiência energética e sustentabilidade.

[![FIAP](https://img.shields.io/badge/FIAP-Global%20Solution%202026-red?style=flat-square)](https://www.fiap.com.br)
[![Status](https://img.shields.io/badge/status-protótipo%20funcional-brightgreen?style=flat-square)]()
[![Energia Solar](https://img.shields.io/badge/fonte-solar%20%2B%20rede-yellow?style=flat-square)]()

-----

## 👥 Integrantes

|Nome             |RM      |
|-----------------|--------|
|Arthur           |RM XXXXX|
|Conrado Gracie   |RM XXXXX|
|Renato Sandreschi|RM XXXXX|

-----

## 🎯 Sobre o Projeto

O crescimento acelerado dos veículos elétricos expõe deficiências críticas na infraestrutura atual de eletropostos: desperdício energético, sobrecarga da rede, filas por falta de visibilidade e baixíssima integração com fontes renováveis.

O **EcoCharge Smart Grid** é uma plataforma de gerenciamento inteligente de eletropostos integrada ao ecossistema **GoodWe**, que resolve esses problemas priorizando energia solar fotovoltaica, otimizando a distribuição de carga e fornecendo dados operacionais em tempo real para gestores e usuários.

-----

## 🗂 Estrutura do Repositório

```
ecocharge-smart-grid/
├── prototype/
│   └── ecocharge-prototype.jsx   # Protótipo funcional interativo (React)
├── docs/
│   └── architecture-diagram.md   # Diagrama de arquitetura
├── README.md
└── entrega.txt                    # Arquivo de entrega oficial
```

-----

## 🏗 Arquitetura do Sistema

```
┌─────────────────────────────────────────────────────────┐
│                   CAMADA DE GERAÇÃO                     │
│   ☀️ Painéis Solares (GoodWe)   🔌 Rede Elétrica       │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│              CONTROLADOR INTELIGENTE                    │
│  • Algoritmo de priorização solar                       │
│  • Previsão de pico de demanda                          │
│  • Redistribuição dinâmica de carga                     │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│               ELETROPOSTOS (5 pontos)                   │
│  A1 · A2 · B1 · B2 · C1                                │
│  Status: Carregando / Disponível / Manutenção           │
└────────────────────┬────────────────────────────────────┘
                     │
┌────────────────────▼────────────────────────────────────┐
│               PAINEL DE MONITORAMENTO                   │
│  Dashboard · Carregadores · Sustentabilidade            │
│  (interface web — este protótipo)                       │
└─────────────────────────────────────────────────────────┘
```

**Fluxo de decisão energética:**

1. O controlador verifica a geração solar atual (via API GoodWe).
1. Se geração solar ≥ demanda dos carregadores ativos → 100% solar.
1. Se geração solar < demanda → complemento da rede elétrica.
1. Em horários de pico da rede → redistribuição de carga entre carregadores.
1. Dados são enviados em tempo real ao painel de monitoramento.

-----

## 🔧 Funcionalidades do Protótipo

### Dashboard Principal

- **Geração solar em tempo real** — curva senoidal simulando o arco solar ao longo do dia
- **Demanda da rede elétrica** — calculada como complemento da geração solar
- **Mix energético** — barra visual mostrando percentual solar vs rede
- **Sparklines históricos** — evolução dos últimos 30 ticks de dados

### Monitoramento de Carregadores

- **5 pontos de recarga** com status individual (Carregando / Disponível / Manutenção)
- **SoC (State of Charge)** — barra de progresso da carga de cada veículo
- **Potência instantânea** — kW consumidos por carregador
- **Fonte de energia** — indicação se o carregador está usando solar ☀️ ou rede 🔌

### Painel de Sustentabilidade

- **CO₂ evitado acumulado** — calculado em kg com base na energia solar utilizada
- **Princípios aplicados** — energia solar fotovoltaica, eficiência energética, redução de desperdício, mobilidade sustentável

### Sistema de Alertas

- Alerta automático quando demanda da rede ultrapassa limiar configurado
- Alerta quando geração solar está baixa (ex.: período noturno ou nublado)
- Notificação de carregadores em manutenção

-----

## 🌱 Sustentabilidade e Energias Renováveis

A sustentabilidade não é um recurso adicional do EcoCharge — é o seu fundamento.

|Princípio                     |Como se aplica no EcoCharge                                                          |
|------------------------------|-------------------------------------------------------------------------------------|
|**Energia solar fotovoltaica**|Integração com painéis via GoodWe; prioridade para energia solar no carregamento     |
|**Eficiência energética**     |Algoritmos distribuem a carga nos períodos de menor demanda e maior oferta renovável |
|**Redução de desperdício**    |Monitoramento contínuo identifica perdas e ineficiências em tempo real               |
|**Mobilidade sustentável**    |Suporte à expansão da frota elétrica com infraestrutura confiável e limpa            |
|**Redução de emissões de CO₂**|Menos uso de energia de fontes fósseis graças à gestão inteligente e integração solar|

O sistema é projetado para que, à medida que a capacidade de geração renovável cresce, o impacto ambiental dos eletropostos diminua proporcionalmente — criando um ciclo virtuoso entre tecnologia e meio ambiente.

### Cálculo de CO₂ evitado

```
CO₂ evitado (kg) = Energia Solar Usada (kWh) × 0,0817 kg CO₂/kWh
```

> Fator de emissão médio da matriz elétrica brasileira (EPE, 2023).

-----

## 🚀 Como Executar o Protótipo

### Pré-requisitos

- Node.js 18+
- Uma plataforma que suporte React + JSX (ex.: [StackBlitz](https://stackblitz.com), [CodeSandbox](https://codesandbox.io) ou projeto Vite local)

### Opção 1 — StackBlitz (mais rápido)

1. Acesse [stackblitz.com/new/react](https://stackblitz.com/new/react)
1. Substitua o conteúdo de `App.jsx` pelo arquivo `ecocharge-prototype.jsx`
1. O protótipo inicia automaticamente

### Opção 2 — Local com Vite

```bash
npm create vite@latest ecocharge -- --template react
cd ecocharge
npm install
# Substitua src/App.jsx pelo conteúdo do protótipo
npm run dev
```

### Navegação

|Aba               |O que mostra                                   |
|------------------|-----------------------------------------------|
|📊 Dashboard       |KPIs gerais, gauges, mix energético, sparklines|
|🔌 Carregadores    |Status individual dos 5 pontos de recarga      |
|🌱 Sustentabilidade|CO₂ evitado, princípios, ciclo virtuoso        |

O botão **⏸ Pausar / ▶ Retomar** controla a simulação em tempo real.

-----

## 📊 Dados Gerados pelo Sistema

Todos os dados são simulados com base em modelos técnicos:

|Variável               |Modelo                                     |Faixa    |
|-----------------------|-------------------------------------------|---------|
|Geração solar          |Curva senoidal + ruído gaussiano           |0 – 30 kW|
|Potência por carregador|Variação aleatória em torno da média       |4 – 22 kW|
|SoC do veículo         |Incremento por tick com saturação em 100%  |0 – 100% |
|CO₂ evitado            |Energia solar × fator de emissão (EPE 2023)|Acumulado|

A simulação reproduz o comportamento esperado de um sistema real: geração solar baixa à noite, pico ao meio-dia, redistribuição de carga em horários críticos.

-----

## 🔮 Próximos Passos (Sprints futuras)

- Integração real com API GoodWe (SEMS Portal)
- Backend em Python/FastAPI para persistência dos dados
- Algoritmo de previsão de pico com séries temporais (Prophet / LSTM)
- App mobile para usuários finais (disponibilidade de carregadores em tempo real)
- Dashboard administrativo com relatórios de sustentabilidade exportáveis

-----

## 🎬 Vídeo de Demonstração

🔗 [Assista no YouTube](https://www.youtube.com/watch?v=SEU_LINK_AQUI)

-----

## 📌 Impactos Esperados

|Dimensão     |Impacto                                                                       |
|-------------|------------------------------------------------------------------------------|
|💰 Econômico  |Redução de custos operacionais com energia e manutenção                       |
|🌍 Ambiental  |Menor emissão de carbono; maior uso de energia renovável                      |
|⚡ Operacional|Melhor distribuição de energia e maior disponibilidade dos carregadores       |
|👤 Usuário    |Experiência mais fluida, sem filas e com transparência sobre impacto ambiental|
|🏙️ Urbano     |Apoio à expansão da mobilidade elétrica em cidades e empresas                 |

-----

## 🛠 Tecnologias Utilizadas

- **React** — interface do protótipo
- **SVG nativo** — gauges e sparklines sem dependências externas
- **GoodWe SEMS API** *(integração planejada)* — dados de geração solar
- **Python / FastAPI** *(planejado)* — backend de monitoramento

-----

*FIAP Global Solution 2026 — Energias Renováveis e Sustentabilidade*