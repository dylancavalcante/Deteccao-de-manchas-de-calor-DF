import './style.css'; 
import { initMap } from './modules/map.js';
import { addLegend } from './modules/legend.js';
import { addTimeline } from './modules/timeline.js';
import { initDeck } from "./modules/webglMap.js";

// 1. Inicia o mapa de ruas (Leaflet)
const map = initMap();

// 2. Inicia o Deck.gl acoplado diretamente ao mapa Leaflet
// 🔥 CORREÇÃO: Passamos o map para dentro do deck!
initDeck(map);

// 3. Adiciona a legenda de cores no cantinho
addLegend(map);

// 4. Inicia a Linha do Tempo (Ela mesma já cuida de puxar o heatmap!)
addTimeline(map);