# Atribuições e Créditos de Terceiros

Este projeto ("Previsão do Tempo") é distribuído sob a Licença MIT (ver `LICENSE`).
Ele utiliza, porém, as seguintes bibliotecas, fontes, APIs e serviços de
terceiros, cada um regido por sua própria licença. Nenhuma das licenças abaixo
é modificada, substituída ou sobreposta pela licença MIT deste projeto.

## Fontes

- **Quicksand** por Andrew Paglinawan (distribuída via Google Fonts)
  - Licença: SIL Open Font License 1.1
  - URL: https://fonts.google.com/specimen/Quicksand
  - Uso no projeto: fonte principal da interface, carregada via
    `fonts.googleapis.com` em `index.html`.
  - Obrigações: a fonte pode ser usada, modificada e embutida livremente,
    inclusive em produtos comerciais; não pode ser vendida isoladamente.

## Ícones

- **Weather Icons** v2.0.12 por Erik Flowers
  - Licença: SIL OFL 1.1 (arquivos de fonte) + MIT License (CSS)
  - URL: https://github.com/erikflowers/weather-icons
  - Uso no projeto: ícones de condições climáticas (`wi wi-day-sunny`,
    `wi-cloudy`, etc.), carregados via CDN cdnjs em `index.html`.
  - Obrigações: uso comercial permitido; recomenda-se manter o aviso de
    copyright original caso o código-fonte da biblioteca seja redistribuído.

## APIs e Dados

- **Open-Meteo Weather Forecast API** e **Open-Meteo Geocoding API**
  - Licença dos dados: Creative Commons Attribution 4.0 International (CC BY 4.0)
  - Licença do código-servidor (não utilizado neste projeto, apenas referência):
    GNU Affero General Public License v3 (AGPLv3)
  - URL: https://open-meteo.com/
  - Uso no projeto: `fetch()` para geocodificação de cidades
    (`geocoding-api.open-meteo.com`) e para clima atual/previsão diária
    (`api.open-meteo.com`), em `api.js`.
  - Atribuição exigida pela CC BY 4.0:
    > Dados meteorológicos fornecidos por Open-Meteo.com
    (exibida no rodapé da aplicação, com link para https://open-meteo.com/)
  - **Restrição de uso comercial**: o endpoint gratuito da API é liberado
    apenas para uso **não comercial**, com limite de 10.000 chamadas/dia.
    Para uso comercial (produto pago, aplicação monetizada, uso corporativo
    interno em larga escala, etc.), é necessário contratar um plano pago e
    obter uma chave de API dedicada junto à Open-Meteo. Ver
    `AUDITORIA_LICENCIAMENTO.md` para detalhes.

## Infraestrutura

- **cdnjs (Cloudflare)** — CDN pública para entrega dos arquivos estáticos
  do Weather Icons.
  - URL: https://cdnjs.cloudflare.com/
  - Não possui licença própria de software; sujeita aos termos de uso do
    serviço da Cloudflare.

- **Google Fonts (fonts.googleapis.com / fonts.gstatic.com)** — CDN pública
  para entrega da fonte Quicksand.
  - URL: https://fonts.google.com/
  - Sujeita aos Termos de Serviço da API do Google. Ao carregar fontes por
    este CDN, o endereço IP do visitante é enviado aos servidores do Google
    (ver considerações de privacidade/LGPD em `AUDITORIA_LICENCIAMENTO.md`).

## Ferramentas de Desenvolvimento (não distribuídas com a aplicação)

- **Jest** e **jest-environment-jsdom**
  - Licença: MIT License
  - URL: https://jestjs.io/
  - Uso no projeto: dependências de desenvolvimento (`devDependencies` no
    `package.json`), utilizadas exclusivamente para os testes automatizados
    em `tests/api.test.js`. Não são incluídas nem carregadas na aplicação
    final entregue ao usuário.

---

Última atualização: 2026 — Thiago Versiani.