import L from "leaflet";
window.L = L; // Hack para plugins antigos do Leaflet
import "leaflet-draw";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet.heat"; // O gerador de manchas de calor
import * as turf from "@turf/turf"; // Biblioteca de matemática espacial

export async function initSimulador(map) {
  const simulacoesLayer = new L.FeatureGroup();
  map.addLayer(simulacoesLayer);

  // Forçamos o Leaflet a reconhecer o tamanho do container antes de iniciar o calor
  // Isso evita o erro 'IndexSizeError' causado pelo display:none no CSS
  map.invalidateSize();

  // ==========================================
  // 1. BUSCAR TEMPERATURA REAL E CRIAR O CALOR
  // ==========================================
  let tempBase = 25; 
  try {
    const res = await fetch("https://api.open-meteo.com/v1/forecast?latitude=-15.78&longitude=-47.93&current_weather=true");
    const data = await res.json();
    tempBase = data.current_weather.temperature;
    console.log(`🌡️ Temperatura real agora: ${tempBase}°C`);
  } catch (e) {
    console.warn("Usando temperatura base de fallback.");
  }

  let pontosCalor = [
    [-15.84, -48.10, tempBase + 3.5], // Ceilândia
    [-15.83, -48.05, tempBase + 2.8], // Taguatinga
    [-15.86, -48.08, tempBase + 3.0], // Samambaia
    [-15.78, -47.93, tempBase + 1.5], // Plano Piloto
    [-15.87, -47.84, tempBase - 1.0], // Jardim Botânico
    [-15.83, -47.87, tempBase - 1.5], // Lago Sul
    [-15.65, -47.79, tempBase + 1.0], // Sobradinho
    [-15.61, -47.65, tempBase + 1.2], // Planaltina
    [-16.02, -48.06, tempBase + 2.0], // Gama
  ];

  let gridDinamico = [];
  pontosCalor.forEach(centro => {
    for(let i=0; i < 30; i++) {
      let latBlur = centro[0] + (Math.random() - 0.5) * 0.08;
      let lngBlur = centro[1] + (Math.random() - 0.5) * 0.08;
      gridDinamico.push([latBlur, lngBlur, centro[2]]);
    }
  });

  // Encapsulamos a criação da camada em um timeout curto para garantir renderização
  setTimeout(() => {
    const heatLayer = L.heatLayer(gridDinamico, {
      radius: 35,
      blur: 25,
      maxZoom: 12,
      max: tempBase + 4,
      gradient: {
        0.4: 'blue', 
        0.6: 'cyan', 
        0.7: 'lime', 
        0.8: 'yellow', 
        1.0: 'red'
      }
    }).addTo(map);

    // ==========================================
    // 2. CONTROLES DE DESENHO
    // ==========================================
    const drawControl = new L.Control.Draw({
      position: 'topleft',
      draw: {
        polygon: { allowIntersection: false, shapeOptions: { color: '#3388ff' } },
        polyline: false, circle: false, rectangle: false, marker: false, circlemarker: false
      },
      edit: { featureGroup: simulacoesLayer, remove: true }
    });
    map.addControl(drawControl);

    // ==========================================
    // 3. INTERAÇÃO E MUDANÇA DE COR
    // ==========================================
    map.on(L.Draw.Event.CREATED, function (e) {
      const layer = e.layer;
      
      const acao = prompt(
        "SIMULADOR DE CENÁRIO URBANO:\n" +
        "1 -> Plantar Árvores (Arrefecer)\n" +
        "2 -> Asfaltar (Aquecer)"
      );

      if (acao === '1' || acao === '2') {
        let mudancaTemp = acao === '1' ? -4.0 : 4.0;
        const desenhoGeoJSON = layer.toGeoJSON();
        
        gridDinamico = gridDinamico.map(ponto => {
          const pt = turf.point([ponto[1], ponto[0]]);
          if (turf.booleanPointInPolygon(pt, desenhoGeoJSON)) {
            return [ponto[0], ponto[1], ponto[2] + mudancaTemp];
          }
          return ponto;
        });

        heatLayer.setLatLngs(gridDinamico);

        if (acao === '1') {
          layer.setStyle({ color: '#2ecc71', fillColor: '#2ecc71', fillOpacity: 0.4 });
          layer.bindPopup("<b>🌿 Parque Implementado</b><br>Temperatura local reduzida.");
        } else {
          layer.setStyle({ color: '#e74c3c', fillColor: '#e74c3c', fillOpacity: 0.4 });
          layer.bindPopup("<b>🔥 Área Impermeabilizada</b><br>Ilha de calor expandida.");
        }
        
        simulacoesLayer.addLayer(layer);
        layer.openPopup();
      }
    });
  }, 50); // Delay de 50ms para garantir que o container do mapa tenha dimensões
}