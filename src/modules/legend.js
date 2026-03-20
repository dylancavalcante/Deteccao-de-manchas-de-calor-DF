import L from "leaflet";

export function addLegend(map) {
  const legenda = L.control({ position: 'bottomright' });

  legenda.onAdd = function () {
    const div = L.DomUtil.create('div', 'info legenda');

    div.style.backgroundColor = 'white';
    div.style.padding = '10px 15px';
    div.style.borderRadius = '5px';
    div.style.boxShadow = '0 0 15px rgba(0,0,0,0.2)';
    div.style.fontFamily = 'Arial, sans-serif';
    div.style.color = '#333';
    div.style.width = '200px';

    let conteudoHtml = '<strong>Temperatura (°C)</strong><br><hr style="margin: 5px 0; border: 0; border-top: 1px solid #ccc;">';

    conteudoHtml += '<div style="background: linear-gradient(to right, hsl(240, 100%, 50%), hsl(180, 100%, 50%), hsl(120, 100%, 50%), hsl(60, 100%, 50%), hsl(0, 100%, 50%)); width: 100%; height: 15px; border-radius: 3px; margin-bottom: 5px;"></div>';
    
    conteudoHtml += '<div style="display: flex; justify-content: space-between; font-size: 12px; font-weight: bold;">';
    conteudoHtml += '<span>24°</span><span>29°</span><span>36°+</span>';
    conteudoHtml += '</div>';

    div.innerHTML = conteudoHtml;
    return div;
  };

  legenda.addTo(map);
}