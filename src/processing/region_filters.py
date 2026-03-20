import ee

def get_distrito_federal():
    todas_as_regioes = ee.FeatureCollection("FAO/GAUL/2015/level1")
    df = todas_as_regioes.filter(ee.Filter.And(
        ee.Filter.eq("ADM0_NAME", "Brazil"),
        ee.Filter.eq("ADM1_NAME", "Distrito Federal")
    ))
    
    return df
