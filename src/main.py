from google_earth_engine.authentication import initialize_gee
from processing.region_filters import get_distrito_federal
from google_earth_engine.collections import get_temperature_collection

initialize_gee()

df = get_distrito_federal()

collection = get_temperature_collection(df)

print("Imagens encontradas:", collection.size().getInfo())
