from gee_authentication.authentication import initialize_gee
from processing.region_filters import get_distrito_federal
from gee_authentication.collections import get_temperature_collection
from processing.download_image import download_sentinel_images

initialize_gee()

# 1. Pega o molde do DF
df = get_distrito_federal()

# 2. Pega a coleção de imagens filtradas (O Landsat 8 com as máscaras)
collection = get_temperature_collection(df)

print("Imagens prontas para baixar:", collection.size().getInfo())

# 3. Manda a coleção e o DF para a nossa função que tem a barra de progresso
download_sentinel_images(collection, df)