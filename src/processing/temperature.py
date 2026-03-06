import ee

def convert_to_celsius(image):

    temp = (
        image.select("LST_Day_1km")
        .multiply(0.02)
        .subtract(273.15)
    )

    return temp.copyProperties(image)
