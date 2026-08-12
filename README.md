# 🌤️ Projeto Clima — Previsão do Tempo

Aplicação web de previsão do tempo desenvolvida com **HTML, CSS e JavaScript**, utilizando a API do **Open-Meteo** para consultar informações meteorológicas em tempo real.

O usuário informa o nome de uma cidade e a aplicação realiza a busca da localização, consulta as condições meteorológicas atuais e apresenta os dados de forma simples e responsiva.

---

## 📋 Sobre o projeto

O projeto foi desenvolvido com o objetivo de praticar conceitos de desenvolvimento web, consumo de APIs REST, manipulação do DOM, programação assíncrona com `async/await`, tratamento de erros e testes unitários utilizando Jest.

A aplicação possui duas telas principais:

- Tela de pesquisa da cidade;
- Tela de apresentação dos dados meteorológicos.

A aplicação também identifica automaticamente se é dia ou noite na localização pesquisada e altera o tema visual da interface.

---

## 🚀 Funcionalidades

- 🔎 Pesquisa de cidades pelo nome;
- 🌎 Geocodificação da cidade para obtenção de latitude e longitude;
- 🌡️ Consulta da temperatura atual;
- ☁️ Identificação das condições climáticas;
- 🌞 Ícones diferentes para dia e noite;
- 🌙 Tema noturno baseado no horário local da cidade;
- 📅 Exibição da data da consulta;
- ❌ Tratamento de cidade inexistente;
- ⚠️ Validação do nome da cidade;
- 📡 Tratamento de erros de rede;
- 🚨 Tratamento de erros da API;
- 📱 Interface responsiva;
- 🧪 Testes unitários utilizando Jest.

---

## 🛠️ Tecnologias utilizadas

### Front-end

- HTML5
- CSS3
- JavaScript
- DOM API
- Fetch API
- Async/Await

### APIs

- Open-Meteo Geocoding API
- Open-Meteo Weather API

### Testes

- Jest
- Jest Environment JSDOM

### Bibliotecas

- Weather Icons
- Google Fonts — Quicksand

---

## 📂 Estrutura do projeto

```text
projeto_clima/
│
├── index.html
├── style.css
├── api.js
├── package.json
├── package-lock.json
│
├── tests/
│   └── api.test.js
│
└── README.md