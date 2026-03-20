import { LeafletLayer } from 'deck.gl-leaflet';
import { BitmapLayer } from '@deck.gl/layers';

let deckLayer = null;

export function initDeck(map) {
  deckLayer = new LeafletLayer({
    layers: [] // Começa vazio
  });

  // Adiciona a camada do Deck.gl nativamente ao Leaflet
  map.addLayer(deckLayer);
}

export function updateLayer(image, bounds) {
  if (!deckLayer) return;

  const layer = new BitmapLayer({
    id: 'camada-temperatura-df', 
    image: image,
    bounds: bounds
  });

  // Atualiza as propriedades da camada nativamente
  deckLayer.setProps({
    layers: [layer]
  });
}