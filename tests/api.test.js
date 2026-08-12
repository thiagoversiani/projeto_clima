/**
 * Testes unitários da aplicação de previsão do tempo
 * utilizando Jest.
 */

// Cria o HTML necessário antes de carregar o api.js
document.body.innerHTML = `
  <main class="app">
    <div class="card">

      <section id="searchView" class="view">
        <h1 class="title">Previsão do Tempo</h1>

        <form id="weatherForm" class="search-form">
          <input
            type="text"
            id="cityInput"
            name="city"
          >

          <button
            type="submit"
            id="searchBtn"
          >
            Buscar
          </button>
        </form>

        <p
          id="errorMessage"
          class="error-message hidden"
        ></p>
      </section>

      <section id="resultView" class="view hidden">
        <div class="temp-box">
          <i
            id="weatherIcon"
            class="wi weather-icon"
          ></i>

          <span id="tempValue">--°</span>
        </div>

        <p id="cityName"></p>
        <p id="weatherDescription"></p>
        <p id="dateTime"></p>

        <button
          id="homeBtn"
          type="button"
        >
          Voltar
        </button>
      </section>

    </div>
  </main>
`;

// Importa o api.js somente depois que o DOM foi criado
const {
  buscarCoordenadas,
  buscarClimaAtual,
  nomeDeCidadeValido,
  handleSubmit
} = require('../api.js');


afterEach(() => {
  jest.clearAllMocks();

  // Limpa o campo e a mensagem de erro entre os testes
  document.getElementById('cityInput').value = '';

  const errorMessage = document.getElementById('errorMessage');

  errorMessage.textContent = '';
  errorMessage.classList.add('hidden');
});


describe('API de previsão do tempo', () => {

  // ==========================================================
  // 1. Nome de cidade válido retorna dados meteorológicos
  // ==========================================================

  test('Nome de cidade válido retorna dados meteorológicos', async () => {

    global.fetch = jest.fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          results: [
            {
              name: 'São Paulo',
              latitude: -23.5505,
              longitude: -46.6333,
              country: 'Brasil'
            }
          ]
        })
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          current_weather: {
            temperature: 25,
            weathercode: 0,
            is_day: 1,
            time: '2026-08-12T12:00'
          }
        })
      });

    const local = await buscarCoordenadas('São Paulo');

    expect(local).not.toBeNull();
    expect(local.name).toBe('São Paulo');
    expect(local.latitude).toBe(-23.5505);
    expect(local.longitude).toBe(-46.6333);

    const clima = await buscarClimaAtual(
      local.latitude,
      local.longitude
    );

    expect(clima).toEqual({
      temperature: 25,
      weathercode: 0,
      is_day: 1,
      time: '2026-08-12T12:00'
    });

    expect(fetch).toHaveBeenCalledTimes(2);
  });


  // ==========================================================
  // 2. Nome de cidade inexistente
  // ==========================================================

  test('Nome de cidade inexistente retorna erro tratado', async () => {

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        results: []
      })
    });

    const resultado = await buscarCoordenadas(
      'CidadeQueNaoExiste123456'
    );

    expect(resultado).toBeNull();
  });


  // ==========================================================
  // 3. Entrada vazia retorna erro de validação
  // ==========================================================

  test('Entrada vazia retorna erro de validação', async () => {

    const cityInput = document.getElementById('cityInput');
    const errorMessage = document.getElementById('errorMessage');

    cityInput.value = '';

    const event = {
      preventDefault: jest.fn()
    };

    await handleSubmit(event);

    expect(event.preventDefault).toHaveBeenCalled();

    expect(errorMessage.textContent)
      .toBe('Digite o nome de uma cidade.');

    expect(errorMessage.classList.contains('hidden'))
      .toBe(false);
  });


  // ==========================================================
  // 4. Falha da API / timeout
  // ==========================================================

  test('Falha de rede gera erro tratado', async () => {

    global.fetch = jest.fn().mockRejectedValueOnce(
      new Error('Network timeout')
    );

    await expect(
      buscarCoordenadas('São Paulo')
    ).rejects.toThrow(
      'Erro de rede. Verifique sua conexão com a internet e tente novamente.'
    );
  });


  // ==========================================================
  // 4.1 Erro HTTP da API
  // ==========================================================

  test('Erro HTTP da API gera erro tratado', async () => {

    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 500
    });

    await expect(
      buscarCoordenadas('São Paulo')
    ).rejects.toThrow(
      'Falha ao consultar o serviço de geocodificação. Tente novamente mais tarde.'
    );
  });


  // ==========================================================
  // Testes adicionais de validação
  // ==========================================================

  test('Nome de cidade com letras e acentos é válido', () => {

    expect(nomeDeCidadeValido('São Paulo')).toBe(true);
    expect(nomeDeCidadeValido('Belo Horizonte')).toBe(true);
    expect(nomeDeCidadeValido('Rio de Janeiro')).toBe(true);
    expect(nomeDeCidadeValido('Porto Alegre')).toBe(true);

  });


  test('Nome de cidade com números ou caracteres inválidos é rejeitado', () => {

    expect(nomeDeCidadeValido('São Paulo123')).toBe(false);
    expect(nomeDeCidadeValido('12345')).toBe(false);
    expect(nomeDeCidadeValido('São Paulo@')).toBe(false);

  });

});