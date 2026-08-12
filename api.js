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
 *    meteorológicos atuais e a previsão diária dos próximos dias.
 * 4. Os dados são tratados e exibidos na interface.
 *
 * @file api.js
 * @author Thiago José Nascimento Versiani
 *
 * ==========================================================
 * AVISO DE LICENCIAMENTO — API Open-Meteo (ver NOTICE.md e
 * AUDITORIA_LICENCIAMENTO.md para detalhes completos)
 * ==========================================================
 * Os dados retornados pela Open-Meteo Weather Forecast API e pela
 * Open-Meteo Geocoding API são licenciados sob CC BY 4.0, o que exige
 * atribuição visível sempre que os dados forem exibidos (ver o rodapé
 * "Dados meteorológicos por Open-Meteo.com" em index.html).
 *
 * O endpoint público usado abaixo (sem chave de API) é liberado pela
 * Open-Meteo apenas para uso NÃO COMERCIAL, com limite de 10.000
 * chamadas/dia. Para uso comercial deste projeto, é obrigatório
 * contratar um plano pago e obter uma chave de API dedicada em
 * https://open-meteo.com/en/pricing antes de publicar a aplicação.
 * ==========================================================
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

/**
 * Quantidade de dias futuros exibidos na lista "Próximos Dias"
 * (não conta o dia de hoje).
 *
 * @constant {number}
 */
const DIAS_DE_PREVISAO = 5;


// ==========================================================
// Referências aos elementos do DOM
// ==========================================================

const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const errorMessage = document.getElementById('errorMessage');

const searchView = document.getElementById('searchView');
const resultView = document.getElementById('resultView');

const weatherIcon = document.getElementById('weatherIcon');
const tempMax = document.getElementById('tempMax');
const tempMin = document.getElementById('tempMin');
const cityName = document.getElementById('cityName');
const weatherDescription = document.getElementById('weatherDescription');
const dateTimeEl = document.getElementById('dateTime');
const forecastList = document.getElementById('forecastList');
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
  0: { description: 'Céu limpo', iconDay: 'wi-day-sunny', iconNight: 'wi-night-clear' },
  1: { description: 'Predominantemente limpo', iconDay: 'wi-day-sunny-overcast', iconNight: 'wi-night-alt-partly-cloudy' },
  2: { description: 'Parcialmente nublado', iconDay: 'wi-day-cloudy', iconNight: 'wi-night-alt-cloudy' },
  3: { description: 'Nublado', iconDay: 'wi-cloudy', iconNight: 'wi-cloudy' },
  45: { description: 'Neblina', iconDay: 'wi-day-fog', iconNight: 'wi-night-fog' },
  48: { description: 'Neblina com geada', iconDay: 'wi-day-fog', iconNight: 'wi-night-fog' },
  51: { description: 'Garoa leve', iconDay: 'wi-day-sprinkle', iconNight: 'wi-night-alt-sprinkle' },
  53: { description: 'Garoa moderada', iconDay: 'wi-day-sprinkle', iconNight: 'wi-night-alt-sprinkle' },
  55: { description: 'Garoa densa', iconDay: 'wi-day-sprinkle', iconNight: 'wi-night-alt-sprinkle' },
  56: { description: 'Garoa congelante leve', iconDay: 'wi-day-sleet', iconNight: 'wi-night-alt-sleet' },
  57: { description: 'Garoa congelante densa', iconDay: 'wi-day-sleet', iconNight: 'wi-night-alt-sleet' },
  61: { description: 'Chuva leve', iconDay: 'wi-day-rain', iconNight: 'wi-night-alt-rain' },
  63: { description: 'Chuva moderada', iconDay: 'wi-day-rain', iconNight: 'wi-night-alt-rain' },
  65: { description: 'Chuva forte', iconDay: 'wi-day-rain-wind', iconNight: 'wi-night-alt-rain-wind' },
  66: { description: 'Chuva congelante leve', iconDay: 'wi-day-rain-mix', iconNight: 'wi-night-alt-rain-mix' },
  67: { description: 'Chuva congelante forte', iconDay: 'wi-day-rain-mix', iconNight: 'wi-night-alt-rain-mix' },
  71: { description: 'Neve leve', iconDay: 'wi-day-snow', iconNight: 'wi-night-alt-snow' },
  73: { description: 'Neve moderada', iconDay: 'wi-day-snow', iconNight: 'wi-night-alt-snow' },
  75: { description: 'Neve forte', iconDay: 'wi-day-snow-wind', iconNight: 'wi-night-alt-snow-wind' },
  77: { description: 'Grãos de neve', iconDay: 'wi-day-snow', iconNight: 'wi-night-alt-snow' },
  80: { description: 'Pancadas de chuva leves', iconDay: 'wi-day-showers', iconNight: 'wi-night-alt-showers' },
  81: { description: 'Pancadas de chuva moderadas', iconDay: 'wi-day-showers', iconNight: 'wi-night-alt-showers' },
  82: { description: 'Pancadas de chuva fortes', iconDay: 'wi-day-storm-showers', iconNight: 'wi-night-alt-storm-showers' },
  85: { description: 'Pancadas de neve leves', iconDay: 'wi-day-snow', iconNight: 'wi-night-alt-snow' },
  86: { description: 'Pancadas de neve fortes', iconDay: 'wi-day-snow-wind', iconNight: 'wi-night-alt-snow-wind' },
  95: { description: 'Tempestade', iconDay: 'wi-day-thunderstorm', iconNight: 'wi-night-alt-thunderstorm' },
  96: { description: 'Tempestade com granizo leve', iconDay: 'wi-day-storm-showers', iconNight: 'wi-night-alt-storm-showers' },
  99: { description: 'Tempestade com granizo', iconDay: 'wi-day-hail', iconNight: 'wi-night-alt-hail' },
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
 * throw new WeatherAppError('Erro de rede. Tente novamente.');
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
 * console.log(local.latitude);
 */
async function buscarCoordenadas(city) {
  const url =
    `${GEOCODING_URL}?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`;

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
 * Busca o clima atual e a previsão diária (máxima/mínima e código
 * meteorológico) para os próximos dias, para uma dada localização.
 *
 * @async
 * @function buscarPrevisao
 *
 * @param {number} latitude
 * Latitude geográfica da localização.
 *
 * @param {number} longitude
 * Longitude geográfica da localização.
 *
 * @returns {Promise<{current: Object, daily: Object}>}
 * Retorna um objeto com os dados meteorológicos atuais (`current`)
 * e os dados diários (`daily`) fornecidos pela API.
 *
 * @throws {WeatherAppError}
 * Lançada quando ocorre uma falha de rede, quando a API retorna
 * um erro HTTP ou quando os dados meteorológicos não estão disponíveis.
 *
 * @example
 * const previsao = await buscarPrevisao(-23.5505, -46.6333);
 * console.log(previsao.current.temperature);
 * console.log(previsao.daily.temperature_2m_max);
 */
async function buscarPrevisao(latitude, longitude) {
  const diasNaAPI = DIAS_DE_PREVISAO + 1; // hoje + próximos dias

  const url =
    `${FORECAST_URL}?latitude=${latitude}&longitude=${longitude}` +
    `&current_weather=true` +
    `&daily=weathercode,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&forecast_days=${diasNaAPI}`;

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

  if (!data.current_weather || !data.daily) {
    throw new WeatherAppError(
      'Dados climáticos indisponíveis para esta localização.',
    );
  }

  return { current: data.current_weather, daily: data.daily };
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
 *
 * @example
 * obterInfoClima(0, true);
 * // { description: 'Céu limpo', icon: 'wi-day-sunny' }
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
 * Converte uma string de data no formato "AAAA-MM-DD" (sem horário,
 * como retornado em daily.time) em um objeto Date local, evitando
 * o problema de fuso horário causado pela interpretação em UTC.
 *
 * @function parseDataLocal
 *
 * @param {string} dateStr
 * Data no formato "AAAA-MM-DD".
 *
 * @returns {Date}
 *
 * @example
 * parseDataLocal('2025-11-03');
 * // Date correspondente a 3 de novembro de 2025, no fuso local
 */
function parseDataLocal(dateStr) {
  const [ano, mes, dia] = dateStr.split('-').map(Number);
  return new Date(ano, mes - 1, dia);
}


/**
 * Formata uma data e hora no padrão de localização brasileira,
 * contendo dia da semana, dia, mês e ano.
 *
 * @function formatarDataHora
 *
 * @param {string} isoString
 * Data e hora no formato ISO 8601.
 *
 * @returns {string}
 *
 * @example
 * formatarDataHora('2026-08-12T12:00');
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

  return formatado.charAt(0).toUpperCase() + formatado.slice(1);
}


/**
 * Formata o nome do dia da semana de uma data (ex.: "Segunda-feira").
 *
 * @function formatarDiaDaSemana
 *
 * @param {Date} data
 *
 * @returns {string}
 *
 * @example
 * formatarDiaDaSemana(new Date(2025, 10, 3));
 * // "Segunda-feira"
 */
function formatarDiaDaSemana(data) {
  const formatado = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
  }).format(data);

  return formatado.charAt(0).toUpperCase() + formatado.slice(1);
}


/**
 * Formata uma data curta no padrão "3 de novembro".
 *
 * @function formatarDataCurta
 *
 * @param {Date} data
 *
 * @returns {string}
 *
 * @example
 * formatarDataCurta(new Date(2025, 10, 3));
 * // "3 de novembro"
 */
function formatarDataCurta(data) {
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
  }).format(data);
}


/**
 * Monta a lista dos próximos dias de previsão a partir dos dados
 * diários retornados pela API, ignorando o dia de hoje (índice 0).
 *
 * @function obterProximosDias
 *
 * @param {Object} daily
 * Objeto "daily" retornado pela API do Open-Meteo, contendo os
 * arrays time, weathercode, temperature_2m_max e temperature_2m_min.
 *
 * @returns {Array<{weekday: string, date: string, description: string, icon: string, max: number, min: number}>}
 *
 * @example
 * const dias = obterProximosDias(daily);
 * console.log(dias[0].weekday); // "Segunda-feira"
 */
function obterProximosDias(daily) {
  const dias = [];

  for (let i = 1; i <= DIAS_DE_PREVISAO; i += 1) {
    if (!daily.time[i]) break;

    const data = parseDataLocal(daily.time[i]);
    const { description, icon } = obterInfoClima(daily.weathercode[i], true);

    dias.push({
      weekday: formatarDiaDaSemana(data),
      date: formatarDataCurta(data),
      description,
      icon,
      max: Math.round(daily.temperature_2m_max[i]),
      min: Math.round(daily.temperature_2m_min[i]),
    });
  }

  return dias;
}


// ==========================================================
// Controle do tema
// ==========================================================

/**
 * Aplica o tema visual correspondente ao período do dia.
 *
 * @function aplicarTema
 *
 * @param {number} isDay
 * Indicador retornado pela API: 1 representa dia e 0 representa noite.
 *
 * @returns {void}
 */
function aplicarTema(isDay) {
  document.body.classList.toggle('theme-night', isDay === 0);
}


/**
 * Remove o tema noturno e restaura o tema visual padrão.
 *
 * @function restaurarTemaPadrao
 *
 * @returns {void}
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
 */
function mostrarTelaBusca() {
  resultView.classList.add('hidden');
  searchView.classList.remove('hidden');
}


/**
 * Cria o elemento DOM correspondente a um item da lista de
 * "Próximos Dias".
 *
 * @function criarItemForecast
 *
 * @param {{weekday: string, date: string, description: string, icon: string, max: number, min: number}} dia
 *
 * @returns {HTMLElement}
 */
function criarItemForecast(dia) {
  const item = document.createElement('div');
  item.className = 'forecast-item';

  item.innerHTML = `
    <div class="forecast-day">
      <span class="forecast-weekday">${dia.weekday}</span>
      <span class="forecast-date">${dia.date}</span>
    </div>
    <div class="forecast-icon-wrap">
      <i class="wi forecast-icon ${dia.icon}" aria-hidden="true"></i>
      <span class="forecast-condition">${dia.description}</span>
    </div>
    <div class="forecast-temps">
      <span class="forecast-temp-max"><span class="forecast-arrow">▲</span>${dia.max}°</span>
      <span class="forecast-temp-min"><span class="forecast-arrow">▼</span>${dia.min}°</span>
    </div>
  `;

  return item;
}


/**
 * Renderiza a lista de previsão dos próximos dias dentro do
 * elemento #forecastList.
 *
 * @function renderizarProximosDias
 *
 * @param {Object} daily
 * Objeto "daily" retornado pela API do Open-Meteo.
 *
 * @returns {void}
 */
function renderizarProximosDias(daily) {
  forecastList.innerHTML = '';

  const dias = obterProximosDias(daily);
  const fragmento = document.createDocumentFragment();

  dias.forEach((dia) => {
    fragmento.appendChild(criarItemForecast(dia));
  });

  forecastList.appendChild(fragmento);
}


/**
 * Exibe os dados meteorológicos na tela de resultados: temperatura
 * atual (máxima/mínima de hoje), cidade, descrição, data/hora e a
 * lista de previsão dos próximos dias.
 *
 * @function mostrarTelaResultado
 *
 * @param {string} nomeLocal
 * Nome da cidade e país que serão exibidos.
 *
 * @param {{current: Object, daily: Object}} previsao
 * Dados retornados por buscarPrevisao.
 *
 * @returns {void}
 */
function mostrarTelaResultado(nomeLocal, previsao) {
  const { current, daily } = previsao;

  const { description, icon } = obterInfoClima(
    current.weathercode,
    current.is_day === 1,
  );

  weatherIcon.className = `wi weather-icon ${icon}`;
  tempMax.textContent = `${Math.round(daily.temperature_2m_max[0])}°`;
  tempMin.textContent = `${Math.round(daily.temperature_2m_min[0])}°`;

  cityName.textContent = nomeLocal;
  weatherDescription.textContent = description;
  dateTimeEl.textContent = formatarDataHora(current.time);

  renderizarProximosDias(daily);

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
 *
 * @returns {void}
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
 */
function esconderErro() {
  errorMessage.classList.add('hidden');
  errorMessage.textContent = '';
}


/**
 * Controla o estado de carregamento do botão de busca.
 *
 * @function definirCarregando
 *
 * @param {boolean} carregando
 *
 * @returns {void}
 */
function definirCarregando(carregando) {
  searchBtn.disabled = carregando;
  searchBtn.textContent = carregando ? 'Buscando...' : 'Buscar';
}


// ==========================================================
// Formatação e validação
// ==========================================================

/**
 * Formata os dados de localização retornados pela API em um texto
 * contendo o nome da cidade e o país ou região.
 *
 * @function formatarNomeLocal
 *
 * @param {Object} local
 * @param {string} local.name
 * @param {string} [local.country]
 * @param {string} [local.admin1]
 *
 * @returns {string}
 *
 * @example
 * formatarNomeLocal({ name: 'São Paulo', country: 'Brasil' });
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
 *
 * @returns {boolean}
 *
 * @example
 * nomeDeCidadeValido('São Paulo'); // true
 * nomeDeCidadeValido('São Paulo123'); // false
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
 * busca os dados meteorológicos (atuais e dos próximos dias) e
 * atualiza a interface.
 *
 * @async
 * @function handleSubmit
 *
 * @param {SubmitEvent} event
 *
 * @returns {Promise<void>}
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

    const previsao = await buscarPrevisao(local.latitude, local.longitude);

    mostrarTelaResultado(formatarNomeLocal(local), previsao);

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
 * @function handleVoltar
 *
 * @returns {void}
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
 * necessários estão disponíveis no DOM (também permite que o
 * arquivo seja importado corretamente durante os testes com Jest).
 */
if (weatherForm && homeBtn) {
  weatherForm.addEventListener('submit', handleSubmit);
  homeBtn.addEventListener('click', handleVoltar);
}


// ==========================================================
// Exportação para testes
// ==========================================================

/**
 * Exporta as principais funções da aplicação para utilização
 * nos testes unitários com Jest.
 */
if (typeof module !== 'undefined') {
  module.exports = {
    buscarCoordenadas,
    buscarPrevisao,
    nomeDeCidadeValido,
    handleSubmit,
    WeatherAppError,
    obterInfoClima,
    formatarDataHora,
    formatarDiaDaSemana,
    formatarDataCurta,
    parseDataLocal,
    obterProximosDias,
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