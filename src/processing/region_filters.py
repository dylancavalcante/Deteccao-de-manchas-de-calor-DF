import ee

def get_distrito_federal():

    br_states = ee.FeatureCollection("FAO/GAUL/2015/level1")

    df = br_states.filter(
        ee.Filter.eq("ADM1_NAME", "Distrito Federal")
    )

    return df
