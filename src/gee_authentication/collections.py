import ee
import time

def get_temperature_collection(region):
    
    # Filtro de nuvens padrão da Collection 2
    def mask_landsat_sr(image):
        qa = image.select('QA_PIXEL')
        mask = qa.bitwiseAnd(1 << 1).eq(0) \
                 .And(qa.bitwiseAnd(1 << 2).eq(0)) \
                 .And(qa.bitwiseAnd(1 << 3).eq(0)) \
                 .And(qa.bitwiseAnd(1 << 4).eq(0))
        return image.updateMask(mask)

    # Motor do Landsat 5 (Banda térmica é a ST_B6)
    def process_l5(image):
        termal = image.select('ST_B6')
        celsius = termal.multiply(0.00341802).add(149.0).subtract(273.15)
        celsius = celsius.rename('Temperatura') # Padroniza o nome
        return ee.Image(celsius.copyProperties(image, ['system:time_start']))

    # Motor do Landsat 8 (Banda térmica é a ST_B10)
    def process_l8(image):
        termal = image.select('ST_B10')
        celsius = termal.multiply(0.00341802).add(149.0).subtract(273.15)
        celsius = celsius.rename('Temperatura') # Padroniza o nome
        return ee.Image(celsius.copyProperties(image, ['system:time_start']))

    data_final = ee.Date(time.time() * 1000).format('YYYY-MM-dd').getInfo()

    # 1. Puxa a história antiga: Landsat 5 (1984 até 2011)
    l5 = (ee.ImageCollection("LANDSAT/LT05/C02/T1_L2")
          .filterBounds(region)
          .filter(ee.Filter.eq('WRS_PATH', 221))
          .filter(ee.Filter.eq('WRS_ROW', 71))
          .filter(ee.Filter.lt('CLOUD_COVER', 15))
          .map(mask_landsat_sr)
          .map(process_l5))

    # 2. Puxa a história recente: Landsat 8 (2013 até hoje)
    l8 = (ee.ImageCollection("LANDSAT/LC08/C02/T1_L2")
          .filterBounds(region)
          .filter(ee.Filter.eq('WRS_PATH', 221))
          .filter(ee.Filter.eq('WRS_ROW', 71))
          .filter(ee.Filter.lt('CLOUD_COVER', 15))
          .map(mask_landsat_sr)
          .map(process_l8))

    # Junta as duas eras numa coleção única
    collection = l5.merge(l8)

    return collection