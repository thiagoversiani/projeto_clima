/**
 * api.js
 * Lógica "backend" da aplicação — em JavaScript puro, sem bibliotecas.
 *
 * Fluxo:
 * 1. O usuário digita o nome de uma cidade e envia o formulário.
 * 2. Convertemos o nome da cidade em coordenadas (latitude/longitude)
 *    usando a API de geocodificação do Open-Meteo.
 * 3. Com as coordenadas, consultamos a API de previsão do tempo do
 *    Open-Meteo (current_weather=true) via fetch (GET).
 * 4. Os dados são tratados e exibidos na tela de resultado.
 */

// URLs base das APIs (gratuitas, sem necessidade de autenticação)
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

// Referências aos elementos do DOM
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const errorMessage = document.getElementById('errorMessage');

const searchView = document.getElementById('searchView');
const resultView = document.getElementById('resultView');

const tempValue = document.getElementById('tempValue');
const cityName = document.getElementById('cityName');
const homeBtn = document.getElementById('homeBtn');

/**
 * Busca as coordenadas geográficas de uma cidade pelo nome.
 * @param {string} city - Nome da cidade informado pelo usuário.
 * @returns {Promise<Object|null>} Dados do local encontrado ou null.
 */
async function buscarCoordenadas(city) {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

  const response = await fetch(url, { method: 'GET' });

  if (!response.ok) {
    throw new Error('Falha ao consultar o serviço de geocodificação.');
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    return null;
  }

  return data.results[0];
}

/**
 * Busca os dados climáticos atuais para as coordenadas informadas.
 * @param {number} latitude
 * @param {number} longitude
 * @returns {Promise<Object>} Objeto current_weather retornado pela API.
 */
async function buscarClimaAtual(latitude, longitude) {
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true`;

  const response = await fetch(url, { method: 'GET' });

  if (!response.ok) {
    throw new Error('Falha ao consultar o serviço de previsão do tempo.');
  }

  const data = await response.json();

  if (!data.current_weather) {
    throw new Error('Dados climáticos indisponíveis para esta localização.');
  }

  return data.current_weather;
}

/** Exibe a tela de busca (inicial). */
function mostrarTelaBusca() {
  resultView.classList.add('hidden');
  searchView.classList.remove('hidden');
}

/** Exibe a tela de resultado com os dados do clima. */
function mostrarTelaResultado(nomeLocal, temperatura) {
  tempValue.textContent = `${Math.round(temperatura)}°`;
  cityName.textContent = nomeLocal;

  searchView.classList.add('hidden');
  resultView.classList.remove('hidden');
}

/** Exibe uma mensagem de erro na tela de busca. */
function mostrarErro(mensagem) {
  errorMessage.textContent = mensagem;
  errorMessage.classList.remove('hidden');
}

/** Esconde a mensagem de erro. */
function esconderErro() {
  errorMessage.classList.add('hidden');
  errorMessage.textContent = '';
}

/** Alterna o estado de carregamento do botão de busca. */
function definirCarregando(carregando) {
  searchBtn.disabled = carregando;
  searchBtn.textContent = carregando ? 'Buscando...' : 'Buscar';
}

/** Monta o texto "Cidade, País" a partir do resultado da geocodificação. */
function formatarNomeLocal(local) {
  const partes = [local.name];

  if (local.country) {
    partes.push(local.country);
  } else if (local.admin1) {
    partes.push(local.admin1);
  }

  return partes.join(', ');
}

/** Manipula o envio do formulário de busca. */
async function handleSubmit(event) {
  event.preventDefault();

  const city = cityInput.value.trim();
  if (!city) return;

  esconderErro();
  definirCarregando(true);

  try {
    const local = await buscarCoordenadas(city);

    if (!local) {
      mostrarErro('Cidade não encontrada. Tente novamente.');
      return;
    }

    const clima = await buscarClimaAtual(local.latitude, local.longitude);

    mostrarTelaResultado(formatarNomeLocal(local), clima.temperature);
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível buscar a previsão. Tente novamente.');
  } finally {
    definirCarregando(false);
  }
}

/** Volta para a tela de busca e limpa o campo. */
function handleVoltar() {
  cityInput.value = '';
  esconderErro();
  mostrarTelaBusca();
  cityInput.focus();
}

// Event listeners
weatherForm.addEventListener('submit', handleSubmit);
homeBtn.addEventListener('click', handleVoltar);