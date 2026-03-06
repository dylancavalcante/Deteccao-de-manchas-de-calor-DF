import ee

def get_temperature_collection(region):

    collection = (
        ee.ImageCollection("MODIS/061/MOD11A2")
        .filterDate("2000-01-01", "2025-01-01")
        .filterBounds(region)
    )

    return collection
