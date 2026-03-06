import ee
import os
import certifi

os.environ['SSL_CERT_FILE'] = certifi.where()

ee.Initialize()

# Distrito Federal
br_states = ee.FeatureCollection("FAO/GAUL/2015/level1")
df = br_states.filter(ee.Filter.eq("ADM1_NAME", "Distrito Federal"))

# Coleção MODIS temperatura
collection = (ee.ImageCollection("MODIS/061/MOD11A2")
              .filterDate("2000-01-01", "2025-01-01")
              .filterBounds(df))

print("Total de imagens:", collection.size().getInfo())