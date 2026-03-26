import './style.css'; 
import { initMap } from './modules/map.js';
import { addLegend } from './modules/legend.js';
import { addTimeline } from './modules/timeline.js';
import { initDeck } from "./modules/webglMap.js";
import { initMarkersLayer, updateMarkers } from './modules/markers.js';
import { addDFMask } from './modules/mask.js';
import { initMenu } from './modules/initMenu.js';
import { initSimulador } from './modules/initSimulador.js'; 

// 1. PRIMEIRO: Inicie o mapa (ele precisa existir no DOM com tamanho real)
const map = initMap();

// 2. AGORA: Inicie o Menu passando o mapa como referência
// Isso permite que o menu use map.invalidateSize() ao trocar de aba
initMenu(map);

// 3. Adicione a Máscara (recorte do DF)
addDFMask(map);

// 4. Inicie o Simulador (Camada de Calor)
// Com o mapa já iniciado e visível, o erro de "height is 0" deve sumir
initSimulador(map);

// 5. Inicia e atualiza os marcadores
initMarkersLayer(map);
const anoTextoSalvo = localStorage.getItem("anoTexto");
if (anoTextoSalvo) {
  updateMarkers(anoTextoSalvo);
}

// 6. Inicia o Deck.gl (Landsat/Contexto)
initDeck(map);

// 7. Adiciona a legenda e Timeline
addLegend(map);
addTimeline(map);