import ee

def export_to_drive(image, region, name):

    task = ee.batch.Export.image.toDrive(
        image=image,
        description=name,
        scale=1000,
        region=region.geometry(),
        maxPixels=1e13
    )

    task.start()
