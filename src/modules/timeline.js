import L from "leaflet";
import { updateHeatmap } from "./heatmap.js";
import { updateMarkers } from "./markers.js";

export async function addTimeline(map) {
  try {
    // 1. Busca os dados que já existiam
    const response = await fetch("/catalogo_anos.json", { cache: "no-store" });
    const catalogo = await response.json();

    // 2. NOVO: Busca o arquivo JSON com os resumos em texto
    let textosResumo = {};
    try {
      const responseResumos = await fetch("/resumos.json");
      textosResumo = await responseResumos.json();
    } catch (err) {
      console.warn("⚠️ Arquivo resumos.json não encontrado ou vazio.", err);
    }

    // 3. NOVO: Seleciona os elementos da barra dinâmica lá do HTML
    const resumoSidebar = document.getElementById('resumo-sidebar');
    const resumoConteudo = document.getElementById('resumo-conteudo');
    const btnFechar = document.getElementById('fechar-resumo');

    // 4. NOVO: Evento para fechar a barra quando clicar no 'X'
    if (btnFechar && resumoSidebar) {
      btnFechar.addEventListener('click', () => {
        resumoSidebar.classList.add('escondido');
      });
    }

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
        option.value = catalogo[ano]; // Mantém a URL do calor
        option.dataset.anoText = ano; // Guarda o número do ano para os marcadores
        option.innerText = ano;
        selectAno.appendChild(option);
      });

      selectAno.addEventListener('change', async (e) => {
        const url = e.target.value;
        const optionSelecionada = e.target.options[e.target.selectedIndex];
        const anoSelecionado = optionSelecionada.dataset.anoText;

        if (!url) return;

        localStorage.setItem("anoSelecionado", url);
        localStorage.setItem("anoTexto", anoSelecionado);

        console.log("🔥 Atualizando camada para:", url);
        await updateHeatmap(url);
        await updateMarkers(anoSelecionado);

        // 5. NOVO: Atualiza o texto da barra direita e faz ela aparecer
        if (resumoSidebar && resumoConteudo) {
          if (textosResumo[anoSelecionado]) {
            resumoConteudo.innerHTML = textosResumo[anoSelecionado];
          } else {
            resumoConteudo.innerHTML = "<p style='color:#777;'>Nenhum resumo histórico registrado para este ano.</p>";
          }
          // Remove a classe 'escondido' para a barra deslizar para dentro da tela
          resumoSidebar.classList.remove('escondido'); 
        }
      });

      div.appendChild(containerAno);
      L.DomEvent.disableClickPropagation(div);

      return div;
    };

    controleTempo.addTo(map);

    const anoSalvo = localStorage.getItem("anoSelecionado");
    const anoTextoSalvo = localStorage.getItem("anoTexto");

    if (anoSalvo) {
      console.log("♻️ Restaurando ano:", anoSalvo);
      await updateHeatmap(anoSalvo);
      // Opcional: Descomente a linha abaixo se quiser que as bolinhas (marcadores) voltem automaticamente ao recarregar a página
      // if (anoTextoSalvo) await updateMarkers(anoTextoSalvo);
    }

  } catch (error) {
    console.error("❌ Erro ao carregar o catálogo ou timeline:", error);
  }
}