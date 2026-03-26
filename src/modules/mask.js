import L from "leaflet";

export async function addDFMask(map) {
  try {
    // 1. Puxa a malha (fronteira) do DF direto da API oficial do IBGE
    const url = "https://servicodados.ibge.gov.br/api/v3/malhas/estados/53?formato=application/vnd.geo+json";
    const response = await fetch(url);
    const data = await response.json();

    // 2. Extrai as coordenadas da borda do DF
    const coordenadasDF = data.features[0].geometry.coordinates[0].map(coord => [coord[1], coord[0]]);

    // 3. Cria as coordenadas para um polígono gigante (do tamanho do mundo)
    const mundo = [
      [-90, -180], // Canto inferior esquerdo
      [90, -180],  // Canto superior esquerdo
      [90, 180],   // Canto superior direito
      [-90, 180]   // Canto inferior direito
    ];

    // 4. Cria o polígono invertido: O mundo é a forma, o DF é o "buraco"
    const mascara = L.polygon([mundo, coordenadasDF], {
      color: '#919191',      // Cor da linha da fronteira do DF (um cinza escuro)
      weight: 2,             // Espessura da linha da fronteira
      fillColor: '#f4f6f8',  // A cor que vai cobrir o mundo (cinza clarinho, igual sua barra lateral)
      fillOpacity: 0.85,     // Nível de transparência do cinza (0 a 1)
      interactive: false     
    });

    // 5. Adiciona a máscara ao mapa
    mascara.addTo(map);

  } catch (error) {
    console.error("Erro ao aplicar a máscara do DF:", error);
  }
}