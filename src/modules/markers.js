import L from "leaflet";

let marcadoresLayer = L.layerGroup();
let dadosCacheados = null;

const iconeIDH = L.icon({
  iconUrl: '/icones/icone_idh.png', 
  iconSize: [32, 32],         
  iconAnchor: [16, 32],       
  popupAnchor: [0, -32],      
});

export function initMarkersLayer(map) {
  // Adiciona a camada ao mapa
  marcadoresLayer.addTo(map);

  // Cria o botão de liga/desliga (Toggle)
  const baseLayers = {};
  const overlays = {
    "📍 Indicadores Demográficos": marcadoresLayer
  };
  
  L.control.layers(baseLayers, overlays, { position: 'topleft' }).addTo(map);
}

export async function updateMarkers(ano) {
  // Baixa o JSON apenas na primeira vez
  if (!dadosCacheados) {
    const response = await fetch("/dados_regioes.json");
    dadosCacheados = await response.json();
  }

  // Limpa os marcadores do ano anterior
  marcadoresLayer.clearLayers(); 

  const dadosDoAno = dadosCacheados[ano];
  if (!dadosDoAno) return;


  dadosDoAno.forEach(regiao => {
  const marker = L.marker([regiao.lat, regiao.lng], { 
    icon: iconeIDH
  });

    marker.bindPopup(`
      <div style="font-family: Arial;">
        <strong style="font-size: 14px;">${regiao.nome}</strong><hr style="margin: 5px 0;">
        <b>Ano:</b> ${ano}<br>
        <b>População:</b> ${regiao.populacao.toLocaleString('pt-BR')}<br>
        <b>IDH:</b> ${regiao.idh.toFixed(2)}
      </div>
    `);

    marcadoresLayer.addLayer(marker);
  });
}