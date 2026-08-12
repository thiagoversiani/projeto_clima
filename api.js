/**
 * api.js
 *
 * Lógica principal da aplicação de previsão do tempo,
 * desenvolvida em JavaScript puro, sem bibliotecas externas.
 *
 * Fluxo da aplicação:
 * 1. O usuário informa o nome de uma cidade.
 * 2. O nome é convertido em coordenadas (latitude/longitude)
 *    utilizando a API de geocodificação do Open-Meteo.
 * 3. As coordenadas são utilizadas para consultar os dados
 *    meteorológicos atuais.
 * 4. Os dados são tratados e exibidos na interface.
 *
 * @file api.js
 * @author Thiago José Nascimento Versiani
 */

// ==========================================================
// URLs das APIs
// ==========================================================

/**
 * URL base da API de geocodificação do Open-Meteo.
 *
 * @constant {string}
 */
const GEOCODING_URL =
  'https://geocoding-api.open-meteo.com/v1/search';

/**
 * URL base da API de previsão do tempo do Open-Meteo.
 *
 * @constant {string}
 */
const FORECAST_URL =
  'https://api.open-meteo.com/v1/forecast';


// ==========================================================
// Referências aos elementos do DOM
// ==========================================================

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


// ==========================================================
// Códigos meteorológicos
// ==========================================================

/**
 * Mapa dos códigos meteorológicos WMO retornados pelo Open-Meteo.
 *
 * Cada código possui uma descrição em português e os respectivos
 * ícones para período diurno e noturno.
 *
 * @constant {Object<number, Object>}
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

  3: {
    description: 'Nublado',
    iconDay: 'wi-cloudy',
    iconNight: 'wi-cloudy',
  },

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


// ==========================================================
// Valores padrão
// ==========================================================

/**
 * Descrição utilizada quando o código meteorológico
 * recebido não está presente no mapa WEATHER_CODES.
 *
 * @constant {string}
 */
const DESCRICAO_PADRAO = 'Condição desconhecida';

/**
 * Ícone utilizado quando o código meteorológico
 * recebido não está presente no mapa WEATHER_CODES.
 *
 * @constant {string}
 */
const ICONE_PADRAO = 'wi-na';


// ==========================================================
// Classe de erro personalizada
// ==========================================================

/**
 * Representa um erro específico da aplicação de previsão do tempo.
 *
 * Permite diferenciar erros esperados, como falhas de rede,
 * erros das APIs externas e indisponibilidade de dados,
 * de erros inesperados da aplicação.
 *
 * @class WeatherAppError
 * @extends Error
 *
 * @param {string} message - Mensagem que descreve o erro ocorrido.
 *
 * @example
 * throw new WeatherAppError(
 *   'Erro de rede. Tente novamente.'
 * );
 */
class WeatherAppError extends Error {
  constructor(message) {
    super(message);
    this.name = 'WeatherAppError';
  }
}


// ==========================================================
// Comunicação com a API
// ==========================================================

/**
 * Busca as coordenadas geográficas de uma cidade utilizando
 * a API de geocodificação do Open-Meteo.
 *
 * @async
 * @function buscarCoordenadas
 *
 * @param {string} city
 * Nome da cidade que será pesquisada.
 *
 * @returns {Promise<Object|null>}
 * Retorna um objeto contendo os dados da localização encontrada
 * ou null quando nenhuma cidade correspondente é encontrada.
 *
 * @throws {WeatherAppError}
 * Lançada quando ocorre uma falha de rede ou quando a API
 * de geocodificação retorna um erro HTTP.
 *
 * @example
 * const local = await buscarCoordenadas('São Paulo');
 *
 * console.log(local.latitude);
 * console.log(local.longitude);
 */
async function buscarCoordenadas(city) {
  const url =
    `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

  let response;

  try {
    response = await fetch(url, {
      method: 'GET',
    });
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
 * Busca os dados meteorológicos atuais para uma localização
 * utilizando latitude e longitude.
 *
 * @async
 * @function buscarClimaAtual
 *
 * @param {number} latitude
 * Latitude geográfica da localização.
 *
 * @param {number} longitude
 * Longitude geográfica da localização.
 *
 * @returns {Promise<Object>}
 * Retorna os dados meteorológicos atuais fornecidos pela API.
 *
 * @throws {WeatherAppError}
 * Lançada quando ocorre uma falha de rede, quando a API retorna
 * um erro HTTP ou quando os dados meteorológicos não estão disponíveis.
 *
 * @example
 * const clima = await buscarClimaAtual(-23.5505, -46.6333);
 *
 * console.log(clima.temperature);
 * console.log(clima.weathercode);
 */
async function buscarClimaAtual(latitude, longitude) {
  const url =
    `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}&current_weather=true&timezone=auto`;

  let response;

  try {
    response = await fetch(url, {
      method: 'GET',
    });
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


// ==========================================================
// Tratamento dos dados meteorológicos
// ==========================================================

/**
 * Obtém a descrição textual e o ícone correspondente ao código
 * meteorológico retornado pela API do Open-Meteo.
 *
 * @function obterInfoClima
 *
 * @param {number} code
 * Código meteorológico WMO retornado pela API.
 *
 * @param {boolean} isDay
 * Indica se é dia na localização consultada.
 *
 * @returns {{description: string, icon: string}}
 * Retorna um objeto contendo a descrição do clima e a classe
 * CSS do ícone correspondente.
 *
 * @example
 * const info = obterInfoClima(0, true);
 *
 * console.log(info.description);
 * // "Céu limpo"
 *
 * console.log(info.icon);
 * // "wi-day-sunny"
 */
function obterInfoClima(code, isDay) {
  const info = WEATHER_CODES[code];

  if (!info) {
    return {
      description: DESCRICAO_PADRAO,
      icon: ICONE_PADRAO,
    };
  }

  return {
    description: info.description,
    icon: isDay ? info.iconDay : info.iconNight,
  };
}


/**
 * Formata uma data e hora no padrão de localização brasileira.
 *
 * @function formatarDataHora
 *
 * @param {string} isoString
 * Data e hora no formato ISO 8601.
 *
 * @returns {string}
 * Retorna a data formatada em português do Brasil,
 * contendo dia da semana, dia, mês e ano.
 *
 * @example
 * const data = formatarDataHora('2026-08-12T12:00');
 *
 * console.log(data);
 * // "Quarta-feira, 12 de agosto de 2026"
 */
function formatarDataHora(isoString) {
  const data = new Date(isoString);

  const formatado = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(data);

  return (
    formatado.charAt(0).toUpperCase() +
    formatado.slice(1)
  );
}


// ==========================================================
// Controle do tema
// ==========================================================

/**
 * Aplica o tema visual correspondente ao período do dia.
 *
 * Adiciona a classe "theme-night" ao elemento body quando
 * o valor de isDay indica período noturno.
 *
 * @function aplicarTema
 *
 * @param {number} isDay
 * Indicador retornado pela API:
 * 1 representa dia e 0 representa noite.
 *
 * @returns {void}
 *
 * @example
 * aplicarTema(1); // Tema claro
 * aplicarTema(0); // Tema noturno
 */
function aplicarTema(isDay) {
  document.body.classList.toggle(
    'theme-night',
    isDay === 0,
  );
}


/**
 * Remove o tema noturno e restaura o tema visual padrão.
 *
 * @function restaurarTemaPadrao
 *
 * @returns {void}
 *
 * @example
 * restaurarTemaPadrao();
 */
function restaurarTemaPadrao() {
  document.body.classList.remove('theme-night');
}


// ==========================================================
// Controle das telas
// ==========================================================

/**
 * Exibe a tela inicial de busca e oculta a tela de resultados.
 *
 * @function mostrarTelaBusca
 *
 * @returns {void}
 *
 * @example
 * mostrarTelaBusca();
 */
function mostrarTelaBusca() {
  resultView.classList.add('hidden');
  searchView.classList.remove('hidden');
}


/**
 * Exibe os dados meteorológicos na tela de resultados.
 *
 * Atualiza a temperatura, o ícone, o nome da cidade,
 * a descrição do clima e a data da consulta.
 *
 * @function mostrarTelaResultado
 *
 * @param {string} nomeLocal
 * Nome da cidade e país que serão exibidos.
 *
 * @param {Object} current
 * Dados meteorológicos atuais retornados pela API.
 *
 * @returns {void}
 *
 * @example
 * mostrarTelaResultado('São Paulo, Brasil', {
 *   temperature: 25,
 *   weathercode: 0,
 *   is_day: 1,
 *   time: '2026-08-12T12:00'
 * });
 */
function mostrarTelaResultado(nomeLocal, current) {
  const { description, icon } = obterInfoClima(
    current.weathercode,
    current.is_day === 1,
  );

  tempValue.textContent =
    `${Math.round(current.temperature)}°`;

  weatherIcon.className =
    `wi weather-icon ${icon}`;

  cityName.textContent = nomeLocal;

  weatherDescription.textContent =
    description;

  dateTimeEl.textContent =
    formatarDataHora(current.time);

  aplicarTema(current.is_day);

  searchView.classList.add('hidden');
  resultView.classList.remove('hidden');
}


// ==========================================================
// Mensagens e estado da interface
// ==========================================================

/**
 * Exibe uma mensagem de erro na tela de busca.
 *
 * @function mostrarErro
 *
 * @param {string} mensagem
 * Mensagem de erro que será exibida ao usuário.
 *
 * @returns {void}
 *
 * @example
 * mostrarErro('Cidade não encontrada. Tente novamente.');
 */
function mostrarErro(mensagem) {
  errorMessage.textContent = mensagem;
  errorMessage.classList.remove('hidden');
}


/**
 * Oculta e limpa a mensagem de erro exibida na tela.
 *
 * @function esconderErro
 *
 * @returns {void}
 *
 * @example
 * esconderErro();
 */
function esconderErro() {
  errorMessage.classList.add('hidden');
  errorMessage.textContent = '';
}


/**
 * Controla o estado de carregamento do botão de busca.
 *
 * Quando carregando é true, o botão é desabilitado e seu texto
 * é alterado para "Buscando...".
 *
 * @function definirCarregando
 *
 * @param {boolean} carregando
 * Indica se uma consulta está em andamento.
 *
 * @returns {void}
 *
 * @example
 * definirCarregando(true);
 * // Botão desabilitado e texto "Buscando..."
 *
 * definirCarregando(false);
 * // Botão habilitado e texto "Buscar"
 */
function definirCarregando(carregando) {
  searchBtn.disabled = carregando;
  searchBtn.textContent =
    carregando ? 'Buscando...' : 'Buscar';
}


// ==========================================================
// Formatação e validação
// ==========================================================

/**
 * Formata os dados de localização retornados pela API
 * em um texto contendo o nome da cidade e o país ou região.
 *
 * @function formatarNomeLocal
 *
 * @param {Object} local
 * Objeto contendo os dados da localização.
 *
 * @param {string} local.name
 * Nome da cidade.
 *
 * @param {string} [local.country]
 * Nome do país.
 *
 * @param {string} [local.admin1]
 * Região administrativa.
 *
 * @returns {string}
 * Retorna o nome formatado da localização.
 *
 * @example
 * const local = {
 *   name: 'São Paulo',
 *   country: 'Brasil',
 * };
 *
 * const nome = formatarNomeLocal(local);
 *
 * console.log(nome);
 * // "São Paulo, Brasil"
 */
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
 * Valida se uma string pode ser utilizada como nome de cidade.
 *
 * São permitidos caracteres alfabéticos, incluindo letras acentuadas,
 * espaços, hífen e apóstrofo.
 *
 * @function nomeDeCidadeValido
 *
 * @param {string} city
 * Nome da cidade que será validado.
 *
 * @returns {boolean}
 * Retorna true quando o nome é válido e false quando contém
 * caracteres não permitidos.
 *
 * @example
 * nomeDeCidadeValido('São Paulo');
 * // true
 *
 * nomeDeCidadeValido('Rio de Janeiro');
 * // true
 *
 * nomeDeCidadeValido('São Paulo123');
 * // false
 */
function nomeDeCidadeValido(city) {
  const padrao = /^[\p{L}\s'-]+$/u;

  return padrao.test(city);
}


// ==========================================================
// Eventos da aplicação
// ==========================================================

/**
 * Manipula o envio do formulário de pesquisa de cidade.
 *
 * Valida a entrada do usuário, consulta as coordenadas da cidade,
 * busca os dados meteorológicos atuais e atualiza a interface.
 *
 * @async
 * @function handleSubmit
 *
 * @param {SubmitEvent} event
 * Evento de envio do formulário.
 *
 * @returns {Promise<void>}
 * Não retorna nenhum valor.
 *
 * @example
 * weatherForm.addEventListener('submit', handleSubmit);
 */
async function handleSubmit(event) {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    mostrarErro('Digite o nome de uma cidade.');
    return;
  }

  esconderErro();

  if (!nomeDeCidadeValido(city)) {
    mostrarErro(
      'Nome de cidade inválido. Use apenas letras.',
    );
    return;
  }

  definirCarregando(true);

  try {
    const local = await buscarCoordenadas(city);

    if (!local) {
      mostrarErro(
        'Cidade não encontrada. Tente novamente.',
      );
      return;
    }

    const clima = await buscarClimaAtual(
      local.latitude,
      local.longitude,
    );

    mostrarTelaResultado(
      formatarNomeLocal(local),
      clima,
    );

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


/**
 * Retorna a aplicação para a tela inicial de busca.
 *
 * Limpa o campo de cidade, remove mensagens de erro,
 * restaura o tema padrão e posiciona o foco no campo de pesquisa.
 *
 * @function handleVoltar
 *
 * @returns {void}
 *
 * @example
 * homeBtn.addEventListener('click', handleVoltar);
 */
function handleVoltar() {
  cityInput.value = '';

  esconderErro();

  restaurarTemaPadrao();

  mostrarTelaBusca();

  cityInput.focus();
}


// ==========================================================
// Event listeners
// ==========================================================

/**
 * Registra os eventos da aplicação somente quando os elementos
 * necessários estão disponíveis no DOM.
 *
 * A verificação também permite que o arquivo seja carregado
 * corretamente durante os testes unitários com Jest.
 */
if (weatherForm && homeBtn) {
  weatherForm.addEventListener(
    'submit',
    handleSubmit,
  );

  homeBtn.addEventListener(
    'click',
    handleVoltar,
  );
}


// ==========================================================
// Exportação para testes
// ==========================================================

/**
 * Exporta as principais funções da aplicação para utilização
 * nos testes unitários com Jest.
 *
 * A verificação de "module" garante que a exportação só seja
 * realizada em ambientes que suportam CommonJS.
 */
if (typeof module !== 'undefined') {
  module.exports = {
    buscarCoordenadas,
    buscarClimaAtual,
    nomeDeCidadeValido,
    handleSubmit,
    WeatherAppError,
    obterInfoClima,
    formatarDataHora,
    aplicarTema,
    restaurarTemaPadrao,
    mostrarTelaBusca,
    mostrarTelaResultado,
    mostrarErro,
    esconderErro,
    definirCarregando,
    formatarNomeLocal,
    handleVoltar,
  };
}
