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
 * 4. Os dados são tratados (temperatura, descrição, ícone, data/hora,
 *    dia ou noite) e exibidos na tela de resultado.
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
const weatherIcon = document.getElementById('weatherIcon');
const cityName = document.getElementById('cityName');
const weatherDescription = document.getElementById('weatherDescription');
const dateTimeEl = document.getElementById('dateTime');
const homeBtn = document.getElementById('homeBtn');

/**
 * Mapa dos "weather codes" (WMO) retornados pelo Open-Meteo para
 * descrição em português e ícone da biblioteca Weather Icons.
 * Referência dos códigos: https://open-meteo.com/en/docs
 */
const WEATHER_CODES = {
  0: {
    description: 'Céu limpo',
    iconDay: 'wi-day-sunny',
    iconNight: 'wi-night-clear',
  },
  1: {
    description: 'Predominantemente limpo',
    iconDay: 'wi-day-sunny-overcast',
    iconNight: 'wi-night-alt-partly-cloudy',
  },
  2: {
    description: 'Parcialmente nublado',
    iconDay: 'wi-day-cloudy',
    iconNight: 'wi-night-alt-cloudy',
  },
  3: { description: 'Nublado', iconDay: 'wi-cloudy', iconNight: 'wi-cloudy' },
  45: {
    description: 'Neblina',
    iconDay: 'wi-day-fog',
    iconNight: 'wi-night-fog',
  },
  48: {
    description: 'Neblina com geada',
    iconDay: 'wi-day-fog',
    iconNight: 'wi-night-fog',
  },
  51: {
    description: 'Garoa leve',
    iconDay: 'wi-day-sprinkle',
    iconNight: 'wi-night-alt-sprinkle',
  },
  53: {
    description: 'Garoa moderada',
    iconDay: 'wi-day-sprinkle',
    iconNight: 'wi-night-alt-sprinkle',
  },
  55: {
    description: 'Garoa densa',
    iconDay: 'wi-day-sprinkle',
    iconNight: 'wi-night-alt-sprinkle',
  },
  56: {
    description: 'Garoa congelante leve',
    iconDay: 'wi-day-sleet',
    iconNight: 'wi-night-alt-sleet',
  },
  57: {
    description: 'Garoa congelante densa',
    iconDay: 'wi-day-sleet',
    iconNight: 'wi-night-alt-sleet',
  },
  61: {
    description: 'Chuva leve',
    iconDay: 'wi-day-rain',
    iconNight: 'wi-night-alt-rain',
  },
  63: {
    description: 'Chuva moderada',
    iconDay: 'wi-day-rain',
    iconNight: 'wi-night-alt-rain',
  },
  65: {
    description: 'Chuva forte',
    iconDay: 'wi-day-rain-wind',
    iconNight: 'wi-night-alt-rain-wind',
  },
  66: {
    description: 'Chuva congelante leve',
    iconDay: 'wi-day-rain-mix',
    iconNight: 'wi-night-alt-rain-mix',
  },
  67: {
    description: 'Chuva congelante forte',
    iconDay: 'wi-day-rain-mix',
    iconNight: 'wi-night-alt-rain-mix',
  },
  71: {
    description: 'Neve leve',
    iconDay: 'wi-day-snow',
    iconNight: 'wi-night-alt-snow',
  },
  73: {
    description: 'Neve moderada',
    iconDay: 'wi-day-snow',
    iconNight: 'wi-night-alt-snow',
  },
  75: {
    description: 'Neve forte',
    iconDay: 'wi-day-snow-wind',
    iconNight: 'wi-night-alt-snow-wind',
  },
  77: {
    description: 'Grãos de neve',
    iconDay: 'wi-day-snow',
    iconNight: 'wi-night-alt-snow',
  },
  80: {
    description: 'Pancadas de chuva leves',
    iconDay: 'wi-day-showers',
    iconNight: 'wi-night-alt-showers',
  },
  81: {
    description: 'Pancadas de chuva moderadas',
    iconDay: 'wi-day-showers',
    iconNight: 'wi-night-alt-showers',
  },
  82: {
    description: 'Pancadas de chuva fortes',
    iconDay: 'wi-day-storm-showers',
    iconNight: 'wi-night-alt-storm-showers',
  },
  85: {
    description: 'Pancadas de neve leves',
    iconDay: 'wi-day-snow',
    iconNight: 'wi-night-alt-snow',
  },
  86: {
    description: 'Pancadas de neve fortes',
    iconDay: 'wi-day-snow-wind',
    iconNight: 'wi-night-alt-snow-wind',
  },
  95: {
    description: 'Trovoada',
    iconDay: 'wi-day-thunderstorm',
    iconNight: 'wi-night-alt-thunderstorm',
  },
  96: {
    description: 'Trovoada com granizo leve',
    iconDay: 'wi-day-storm-showers',
    iconNight: 'wi-night-alt-storm-showers',
  },
  99: {
    description: 'Trovoada com granizo forte',
    iconDay: 'wi-day-hail',
    iconNight: 'wi-night-alt-hail',
  },
};

const DESCRICAO_PADRAO = 'Condição desconhecida';
const ICONE_PADRAO = 'wi-na';

/**
 * Erro customizado para diferenciar os tipos de falha tratados
 * (cidade inválida, falha da API, erro de rede).
 */
class WeatherAppError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WeatherAppError';
  }
}

/**
 * Busca as coordenadas geográficas de uma cidade pelo nome.
 * @param {string} city - Nome da cidade informado pelo usuário.
 * @returns {Promise<Object|null>} Dados do local encontrado ou null.
 */
async function buscarCoordenadas(city) {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

  let response;
  try {
    response = await fetch(url, { method: 'GET' });
  } catch (erroDeRede) {
    throw new WeatherAppError(
      'Erro de rede. Verifique sua conexão com a internet e tente novamente.',
    );
  }

  if (!response.ok) {
    throw new WeatherAppError(
      'Falha ao consultar o serviço de geocodificação. Tente novamente mais tarde.',
    );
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
  const url = `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`;

  let response;
  try {
    response = await fetch(url, { method: 'GET' });
  } catch (erroDeRede) {
    throw new WeatherAppError(
      'Erro de rede. Verifique sua conexão com a internet e tente novamente.',
    );
  }

  if (!response.ok) {
    throw new WeatherAppError(
      'Falha ao consultar o serviço de previsão do tempo. Tente novamente mais tarde.',
    );
  }

  const data = await response.json();

  if (!data.current_weather) {
    throw new WeatherAppError(
      'Dados climáticos indisponíveis para esta localização.',
    );
  }

  return data.current_weather;
}

/**
 * Retorna a descrição e o ícone correspondentes a um weathercode.
 * @param {number} code - Código de clima (WMO) retornado pela API.
 * @param {boolean} isDay - Se a consulta ocorre durante o dia no local.
 */
function obterInfoClima(code, isDay) {
  const info = WEATHER_CODES[code];

  if (!info) {
    return { description: DESCRICAO_PADRAO, icon: ICONE_PADRAO };
  }

  return {
    description: info.description,
    icon: isDay ? info.iconDay : info.iconNight,
  };
}

/**
 * Formata uma data/hora ISO (hora local da cidade consultada) no
 * padrão "segunda-feira, 13 de outubro de 2025".
 * @param {string} isoString - Ex.: "2025-10-13T14:30"
 */
function formatarDataHora(isoString) {
  const data = new Date(isoString);

  const formatado = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(data);

  // Deixa a primeira letra maiúscula, mantendo o restante como o Intl retorna
  return formatado.charAt(0).toUpperCase() + formatado.slice(1);
}

/**
 * Aplica o tema (dia/noite) ao fundo da aplicação com base em is_day.
 * @param {number} isDay - 1 para dia, 0 para noite (retornado pela API).
 */
function aplicarTema(isDay) {
  document.body.classList.toggle('theme-night', isDay === 0);
}

/** Restaura o tema padrão (claro) da tela de busca. */
function restaurarTemaPadrao() {
  document.body.classList.remove('theme-night');
}

/** Exibe a tela de busca (inicial). */
function mostrarTelaBusca() {
  resultView.classList.add('hidden');
  searchView.classList.remove('hidden');
}

/** Exibe a tela de resultado com os dados do clima. */
function mostrarTelaResultado(nomeLocal, current) {
  const { description, icon } = obterInfoClima(
    current.weathercode,
    current.is_day === 1,
  );

  tempValue.textContent = `${Math.round(current.temperature)}°`;
  weatherIcon.className = `wi weather-icon ${icon}`;
  cityName.textContent = nomeLocal;
  weatherDescription.textContent = description;
  dateTimeEl.textContent = formatarDataHora(current.time);

  aplicarTema(current.is_day);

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

/**
 * Valida, em um nível básico, se o texto informado pode ser um nome
 * de cidade válido (letras, espaços, acentos e hífen).
 * @param {string} city
 */
function nomeDeCidadeValido(city) {
  const padrao = /^[\p{L}\s'-]+$/u;
  return padrao.test(city);
}

/** Manipula o envio do formulário de busca. */
async function handleSubmit(event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    mostrarErro('Digite o nome de uma cidade.');
    return;
  }

  esconderErro();

  if (!nomeDeCidadeValido(city)) {
    mostrarErro('Nome de cidade inválido. Use apenas letras.');
    return;
  }

  definirCarregando(true);

  try {
    const local = await buscarCoordenadas(city);

    if (!local) {
      mostrarErro('Cidade não encontrada. Tente novamente.');
      return;
    }

    const clima = await buscarClimaAtual(local.latitude, local.longitude);

    mostrarTelaResultado(formatarNomeLocal(local), clima);
  } catch (erro) {
    console.error(erro);
    const mensagem =
      erro instanceof WeatherAppError
        ? erro.message
        : 'Ocorreu um erro inesperado. Tente novamente.';
    mostrarErro(mensagem);
  } finally {
    definirCarregando(false);
  }
}

/** Volta para a tela de busca e limpa o campo. */
function handleVoltar() {
  cityInput.value = '';
  esconderErro();
  restaurarTemaPadrao();
  mostrarTelaBusca();
  cityInput.focus();
}

// Event listeners
if (weatherForm && homeBtn) {
  weatherForm.addEventListener('submit', handleSubmit);
  homeBtn.addEventListener('click', handleVoltar);
}

if (typeof module !== 'undefined') {
  module.exports = {
    buscarCoordenadas,
    buscarClimaAtual,
    nomeDeCidadeValido,
    handleSubmit,
    WeatherAppError,
    obterInfoClima,
    formatarNomeLocal,
  };
}
