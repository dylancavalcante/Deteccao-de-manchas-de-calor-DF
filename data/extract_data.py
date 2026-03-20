import requests
import mysql.connector

# =========================
# CONFIG MYSQL
# =========================
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="senha123",
    database="df_dados"
)

cursor = db.cursor()

# =========================
# REGIÕES
# =========================
regioes = [
    (1, "Águas Claras", -15.84, -48.02),
    (2, "Brazlândia", -15.66, -48.20),
    (3, "Candangolândia", -15.86, -47.95),
    (4, "Ceilândia", -15.84, -48.10),
    (5, "Cruzeiro", -15.78, -47.94),
    (6, "Fercal", -15.57, -47.87),
    (7, "Gama", -16.02, -48.06),
    (8, "Guará", -15.83, -47.98),
    (9, "Jardim Botânico", -15.87, -47.84),
    (10, "Lago Norte", -15.72, -47.83),
    (11, "Lago Sul", -15.83, -47.87),
    (12, "Núcleo Bandeirante", -15.87, -47.97),
    (13, "Paranoá", -15.78, -47.78),
    (14, "Planaltina", -15.45, -47.61),
    (15, "Plano Piloto", -15.78, -47.93),
    (16, "Recanto das Emas", -15.90, -48.06),
    (17, "Samambaia", -15.86, -48.08),
    (18, "Santa Maria", -16.00, -47.98),
    (19, "SIA", -15.80, -47.95),
    (20, "Sobradinho", -15.65, -47.79),
    (21, "Sobradinho II", -15.66, -47.80),
    (22, "Taguatinga", -15.83, -48.05),
    (23, "Varjão", -15.72, -47.88),
    (24, "Riacho Fundo I", -15.88, -48.02),
    (25, "Riacho Fundo II", -15.91, -48.05),
    (26, "Santo Antônio do Descoberto", -15.94, -48.26),
    (27, "São Sebastião", -15.90, -47.77),
    (28, "Vila Planalto", -15.80, -47.86)
]

# =========================
# PROPORÇÕES
# =========================
proporcoes = {
    1: 0.04, 2: 0.02, 3: 0.01, 4: 0.14, 5: 0.02,
    6: 0.005, 7: 0.05, 8: 0.04, 9: 0.03, 10: 0.02,
    11: 0.025, 12: 0.015, 13: 0.025, 14: 0.04, 15: 0.07,
    16: 0.045, 17: 0.06, 18: 0.045, 19: 0.01, 20: 0.03,
    21: 0.025, 22: 0.08, 23: 0.008, 24: 0.02, 25: 0.025,
    26: 0.02, 27: 0.03, 28: 0.005
}

# =========================
# INSERIR REGIÕES
# =========================
for r in regioes:
    cursor.execute("""
        INSERT IGNORE INTO regioes (id, nome, lat, lng)
        VALUES (%s, %s, %s, %s)
    """, r)

# =========================
# IBGE API
# =========================
URL = "https://api.sidra.ibge.gov.br/values/t/6579/n1/53/v/9324/p/all"

def get_pop_df():
    res = requests.get(URL).json()
    pop = {}

    for item in res[1:]:
        ano = int(item["D3C"])
        valor = int(item["V"])
        pop[ano] = valor

    return pop

# =========================
# INTERPOLAÇÃO
# =========================
def interpolar(pop):
    anos = range(1984, 2026)
    existentes = sorted(pop.keys())

    for ano in anos:
        if ano not in pop:
            menores = [a for a in existentes if a < ano]
            maiores = [a for a in existentes if a > ano]

            if menores and maiores:
                a1 = max(menores)
                a2 = min(maiores)

                p1 = pop[a1]
                p2 = pop[a2]

                pop[ano] = int(p1 + (p2 - p1)*(ano-a1)/(a2-a1))

    return pop

# =========================
# IDH SIMPLES
# =========================
def get_idh(ano):
    if ano <= 2000:
        return 0.80
    elif ano <= 2010:
        return 0.85
    else:
        return 0.87

# =========================
# POPULAR BANCO
# =========================
pop_df = interpolar(get_pop_df())

for ano, pop_total in pop_df.items():
    for regiao_id, proporcao in proporcoes.items():
        pop_regiao = int(pop_total * proporcao)

        cursor.execute("""
            INSERT INTO indicadores (regiao_id, ano, populacao, idh, fonte)
            VALUES (%s, %s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE 
                populacao = VALUES(populacao),
                idh = VALUES(idh)
        """, (
            regiao_id,
            ano,
            pop_regiao,
            get_idh(ano),
            "IBGE + estimativa"
        ))

db.commit()
cursor.close()
db.close()
