import L from "leaflet";
import { updateHeatmap } from "./heatmap.js";

export async function addTimeline(map) {
  try {
    const response = await fetch("/catalogo_anos.json", { cache: "no-store" });
    const catalogo = await response.json();

    const controleTempo = L.control({ position: 'topright' });

    controleTempo.onAdd = function() {
      const div = L.DomUtil.create('div', 'timeline-control');

      div.style.backgroundColor = 'white';
      div.style.padding = '12px 15px';
      div.style.borderRadius = '8px';
      div.style.boxShadow = '0 4px 15px rgba(0,0,0,0.2)';
      div.style.fontFamily = 'Arial, sans-serif';
      div.style.display = 'flex';
      div.style.gap = '10px';
      div.style.alignItems = 'center';

      const containerAno = document.createElement('div');
      containerAno.innerHTML = '<strong style="display:block; font-size:12px; color:#555;">MÉDIA HISTÓRICA ANUAL</strong>';

      const selectAno = document.createElement('select');
      selectAno.style.padding = '5px';
      selectAno.style.fontWeight = 'bold';

      containerAno.appendChild(selectAno);

      const defaultOption = document.createElement('option');
      defaultOption.value = "";
      defaultOption.innerText = "-- Selecione o Ano --";
      selectAno.appendChild(defaultOption);

      const anos = Object.keys(catalogo).sort().reverse();
      anos.forEach(ano => {
        const option = document.createElement('option');
        option.value = catalogo[ano];
        option.innerText = ano;
        selectAno.appendChild(option);
      });

      selectAno.addEventListener('change', async (e) => {
        const url = e.target.value;

        if (!url) return;

        localStorage.setItem("anoSelecionado", url);
        console.log("🔥 Atualizando camada para:", url);
        await updateHeatmap(url);
      });

      div.appendChild(containerAno);
      L.DomEvent.disableClickPropagation(div);

      return div;
    };

    controleTempo.addTo(map);

    const anoSalvo = localStorage.getItem("anoSelecionado");

    if (anoSalvo) {
      console.log("♻️ Restaurando ano:", anoSalvo);
      await updateHeatmap(anoSalvo);
    }

  } catch (error) {
    console.error("❌ Erro ao carregar o catálogo:", error);
  }
}