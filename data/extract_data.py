import requests
import urllib3
import sqlite3

# Silencia o aviso de que estamos ignorando o SSL
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

# =========================
# CONFIG SQLITE
# =========================
db = sqlite3.connect("df_dados.db")
cursor = db.cursor()

# Executa o data.sql para garantir que as tabelas sejam criadas automaticamente
with open('data.sql', 'r', encoding='utf-8') as f:
    cursor.executescript(f.read())

# =========================
# REGIÕES (As 28 originais)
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
    (14, "Planaltina", -15.6238036, -47.6559446),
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
# IDH BASE POR REGIÃO
# =========================
idh_base = {
    1: 0.93,  2: 0.76,  3: 0.81,  4: 0.74,  5: 0.94,
    6: 0.70,  7: 0.78,  8: 0.88,  9: 0.90, 10: 0.96,
   11: 0.97, 12: 0.84, 13: 0.73, 14: 0.75, 15: 0.96,
   16: 0.72, 17: 0.74, 18: 0.76, 19: 0.85, 20: 0.82,
   21: 0.79, 22: 0.82, 23: 0.74, 24: 0.78, 25: 0.76,
   26: 0.71, 27: 0.73, 28: 0.86
}

def calcular_idh(regiao_id, ano):
    base = idh_base.get(regiao_id, 0.80)
    fator_ano = (ano - 2025) * 0.003
    idh_calculado = base + fator_ano
    return round(max(0.50, min(0.99, idh_calculado)), 3)

# =========================
# INSERIR REGIÕES
# =========================
# Aqui salvamos apenas as informações fixas das cidades
for r in regioes:
    cursor.execute("""
        INSERT OR IGNORE INTO regioes (id, nome, lat, lng)
        VALUES (?, ?, ?, ?)
    """, r)

# =========================
# IBGE API
# =========================
URL = "https://api.sidra.ibge.gov.br/values/t/6579/n1/53/v/9324/p/all"

def get_pop_df():
    res = requests.get(URL, verify=False)
    
    try:
        dados = res.json()
    except requests.exceptions.JSONDecodeError:
        print("\n🚨 O proxy ou firewall interceptou a requisição!")
        print("Usando dados de contingência temporários...")
        return {2010: 2570160, 2022: 2817068}

    pop = {}
    for item in dados[1:]:
        ano = int(item["D3C"])
        valor = int(item["V"])
        pop[ano] = valor

    return pop

# =========================
# INTERPOLAÇÃO E EXTRAPOLAÇÃO
# =========================
def interpolar(pop):
    anos = range(1984, 2026)
    existentes = sorted(pop.keys())

    if len(existentes) < 2:
        return pop

    for ano in anos:
        if ano not in pop:
            menores = [a for a in existentes if a < ano]
            maiores = [a for a in existentes if a > ano]

            if menores and maiores:
                a1 = max(menores)
                a2 = min(maiores)
            elif menores and not maiores:
                a1 = existentes[-2]
                a2 = existentes[-1]
            elif maiores and not menores:
                a1 = existentes[0]
                a2 = existentes[1]
            else:
                continue

            p1 = pop[a1]
            p2 = pop[a2]
            
            populacao_calculada = int(p1 + (p2 - p1) * (ano - a1) / (a2 - a1))
            pop[ano] = max(0, populacao_calculada)

    return pop

# =========================
# POPULAR BANCO (INDICADORES)
# =========================
pop_df = interpolar(get_pop_df())

# Aqui é onde ocorre o loop combinando Anos x Cidades para salvar os indicadores
for ano, pop_total in pop_df.items():
    for regiao_id, proporcao in proporcoes.items():
        pop_regiao = int(pop_total * proporcao)

        cursor.execute("""
            INSERT INTO indicadores (regiao_id, ano, populacao, idh, fonte)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(regiao_id, ano) DO UPDATE SET 
                populacao = excluded.populacao,
                idh = excluded.idh
        """, (
            regiao_id,
            ano,
            pop_regiao,
            calcular_idh(regiao_id, ano),
            "IBGE + IPEDF Estimado"
        ))

db.commit()
cursor.close()
db.close()

print("Sucesso! Banco de dados SQLite criado e populado em 'df_dados.db'.")