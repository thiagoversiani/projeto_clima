# 🌤️ Projeto Clima — Previsão do Tempo

Aplicação web de previsão do tempo desenvolvida com **HTML5, CSS3 e JavaScript**, utilizando as APIs do **Open-Meteo** para consultar informações meteorológicas em tempo real. 

O usuário informa o nome de uma cidade e a aplicação realiza a geocodificação da localização, consulta as condições meteorológicas atuais e apresenta também a previsão para os próximos dias, com uma interface simples, responsiva e intuitiva.

---

## 📋 Sobre o projeto

O projeto foi desenvolvido com o objetivo de praticar conceitos fundamentais de desenvolvimento web, integração com APIs REST, programação assíncrona, manipulação do DOM, tratamento de erros e testes automatizados.

A aplicação utiliza a **Open-Meteo Geocoding API** para transformar o nome da cidade informado pelo usuário em coordenadas geográficas e, posteriormente, utiliza a **Open-Meteo Weather API** para obter os dados meteorológicos.

Entre os principais conceitos aplicados no projeto estão:

- Consumo de APIs REST;
- Requisições HTTP utilizando `fetch()`;
- Programação assíncrona com `async/await`;
- Manipulação do DOM;
- Validação de entradas;
- Tratamento de exceções;
- Criação de classes de erro personalizadas;
- Formatação de datas;
- Alteração dinâmica de classes CSS;
- Responsividade;
- Testes unitários com Jest;
- Simulação de ambiente DOM utilizando JSDOM.

A aplicação possui uma tela de pesquisa e uma tela de resultados, apresentando tanto as condições meteorológicas atuais quanto a previsão para os próximos dias.

---

## 🚀 Funcionalidades

### 🔎 Pesquisa de cidades

- Pesquisa de cidades pelo nome;
- Validação da entrada do usuário;
- Suporte a letras, espaços, acentos e hífens;
- Tratamento de cidades inexistentes;
- Conversão do nome da cidade em latitude e longitude por meio da API de geocodificação.

### 🌡️ Condições meteorológicas atuais

- Exibição da temperatura atual;
- Identificação da condição climática;
- Descrição da condição meteorológica em português;
- Ícones correspondentes às condições climáticas;
- Ícones diferentes para períodos diurnos e noturnos;
- Exibição da data da consulta;
- Identificação automática de dia ou noite de acordo com a localização pesquisada.

### 📅 Previsão para vários dias

A aplicação também permite consultar a previsão meteorológica para os **próximos 5 dias**.

Para cada dia são apresentados:

- 📅 Dia da semana e data;
- 🌦️ Condição meteorológica;
- 🔺 Temperatura máxima;
- 🔻 Temperatura mínima;
- ☁️ Ícone representativo da condição climática.

### 🎨 Interface

- Interface responsiva;
- Design simples e intuitivo;
- Tema visual adaptado entre dia e noite;
- Ícones meteorológicos;
- Layout otimizado para diferentes tamanhos de tela.

### ⚠️ Tratamento de erros

A aplicação possui tratamento para diferentes situações, incluindo:

- Entrada vazia;
- Nome de cidade inválido;
- Cidade não encontrada;
- Falha de conexão com a internet;
- Erro HTTP da API;
- Dados meteorológicos indisponíveis;
- Erros inesperados durante a consulta.

---

## 🛠️ Tecnologias utilizadas

### Front-end

- **HTML5**
- **CSS3**
- **JavaScript**
- **DOM API**
- **Fetch API**
- **Async/Await**
- **Intl.DateTimeFormat**

### APIs

- **Open-Meteo Geocoding API**
- **Open-Meteo Weather API**

A Open-Meteo é utilizada para:

1. Localizar a cidade informada pelo usuário;
2. Obter latitude e longitude;
3. Consultar as condições meteorológicas atuais;
4. Obter a previsão meteorológica diária para os próximos dias.

### Testes

- **Jest**
- **jest-environment-jsdom**

Os testes automatizados verificam diferentes cenários da aplicação, incluindo:

- Pesquisa de cidade válida;
- Cidade inexistente;
- Entrada vazia;
- Falha de rede;
- Erro HTTP da API;
- Validação de nomes de cidades;
- Nomes contendo acentos;
- Entradas com números ou caracteres inválidos.

### Bibliotecas e recursos externos

- **Weather Icons** — ícones meteorológicos;
- **Google Fonts — Quicksand** — fonte utilizada na interface.

---

## 📂 Estrutura do projeto

```text
projeto_clima/
│
├── index.html
├── style.css
├── api.js
│
├── package.json
├── package-lock.json
│
├── LICENSE
├── NOTICE.md
│
├── tests/
│   └── api.test.js
│
└── README.md
