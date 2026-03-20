import ee
import os
import requests
import json
import time
from tqdm import tqdm
from dotenv import load_dotenv

load_dotenv()

def download_sentinel_images(collection, df):
    regiao_download = df.geometry().bounds().getInfo()
    base_public = os.getenv("CAMINHO_PUBLIC")

    if not base_public:
        print("❌ ERRO: Variável CAMINHO_PUBLIC não encontrada no .env")
        return

    os.makedirs(base_public, exist_ok=True)
    anos = list(range(1984, 2027))
    catalogo = {}

    print("\nIniciando Máquina do Tempo (1984 a 2026)...")
    barra_de_progresso = tqdm(anos, desc="Gerando Anos", unit="ano")

    for ano in barra_de_progresso:
        # Nome novo para burlar qualquer cache teimoso
        nome_arquivo = f"Landsat_Mediana_{ano}.tif"
        caminho_completo_arquivo = os.path.join(base_public, nome_arquivo)
        caminho_relativo = f"/{nome_arquivo}"

        colecao_ano = collection.filterDate(f"{ano}-01-01", f"{ano}-12-31")

        qtd_imagens = colecao_ano.size().getInfo()
        if qtd_imagens == 0:
            tqdm.write(f"Sem dados limpos para {ano}, pulando.")
            continue

        catalogo[str(ano)] = caminho_relativo

        mosaico_anual = colecao_ano.median().clip(df.geometry()).unmask(-9999)

        try:
            url = mosaico_anual.getDownloadURL({
                'scale': 60,
                'region': regiao_download,
                'format': 'GEO_TIFF',
                'crs': 'EPSG:4326'
            })
            
            response = requests.get(url)
            if response.status_code == 200:
                with open(caminho_completo_arquivo, 'wb') as fd:
                    fd.write(response.content)
                time.sleep(1) 
            else:
                tqdm.write(f"❌ Erro do Google no ano {ano}: {response.status_code}")
        except Exception as e:
            tqdm.write(f"❌ Erro fatal no ano {ano}: {e}")

    caminho_json_catalogo = os.path.join(base_public, "catalogo_anos.json")
    with open(caminho_json_catalogo, 'w') as f:
        json.dump(catalogo, f, indent=4)

    print("\nHistória térmica do DF gerada com sucesso.")