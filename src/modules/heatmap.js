import parseGeoraster from "georaster";
import { updateLayer } from "./webglMap.js";

// Função auxiliar para conversão HSL para RGB ( ImageData usa RGB)
function hslToRgb(h, s, l) {
    s /= 100;
    l /= 100;
    let k = n => (n + h / 30) % 12;
    let a = s * Math.min(l, 1 - l);
    let f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return [255 * f(0), 255 * f(8), 255 * f(4)];
}

export async function updateHeatmap(url) {
  const response = await fetch(url);
  const buffer = await response.arrayBuffer();
  const georaster = await parseGeoraster(buffer);

  const { width, height, values } = georaster;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  const imageData = ctx.createImageData(width, height);

  // Espionando 
  const yCentro = Math.floor(height / 2);
  const xCentro = Math.floor(width / 2);
  console.log("Temperatura bruta no centro do DF:", values[0][yCentro][xCentro]);

  // Loop duplo para navegar na matriz [linha][coluna]
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      
      // Lendo do GeoRaster: Banda 0 (Temperatura), Linha Y, Coluna X
      const temp = values[0][y][x];

      let r = 0, g = 0, b = 0, a = 0;

      // Se NÃO for NoData (0) e for um número válido
      if (temp !== 0 && temp > -100 && !isNaN(temp)) {
        
        // Rampa de temperatura do usuário
        let minT = 24; 
        let maxT = 36; 

        // Clampar a temperatura na rampa
        let t = Math.max(minT, Math.min(maxT, temp));
        let pct = (t - minT) / (maxT - minT); // 0.0 (frio) a 1.0 (quente)

        // Gerar a cor HSL baseada na rampa (Invertido: pct=0 (24°C) -> h=240 (Azul), pct=1 (36°C+) -> h=0 (Vermelho))
        const h = 240 * (1 - pct); 
        const s = 100;
        const l = 50;
        
        const [rgbR, rgbG, rgbB] = hslToRgb(h, s, l);
        r = rgbR;
        g = rgbG;
        b = rgbB;
        // OPACIDADE DA CAMADA
        a = 170; 
      }

      const idx = (y * width + x) * 4;
      imageData.data[idx] = r;
      imageData.data[idx + 1] = g;
      imageData.data[idx + 2] = b;
      imageData.data[idx + 3] = a;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  const imageBase64 = canvas.toDataURL();
  const bounds = [
  georaster.xmin,
  georaster.ymin,
  georaster.xmax,
  georaster.ymax
];
  
  updateLayer(imageBase64, bounds); 
}