import sqlite3
import json
import os

db = sqlite3.connect("df_dados.db")
cursor = db.cursor()

# Busca as informações cruzando as duas tabelas
cursor.execute("""
    SELECT i.ano, r.nome, r.lat, r.lng, i.populacao, i.idh
    FROM indicadores i
    JOIN regioes r ON i.regiao_id = r.id
""")

dados = {}
for row in cursor.fetchall():
    ano, nome, lat, lng, pop, idh = row
    if ano not in dados:
        dados[ano] = []
    
    dados[ano].append({
        "nome": nome, "lat": lat, "lng": lng, "populacao": pop, "idh": idh
    })

# Salva na pasta public 
caminho_json = os.path.join("..", "public", "dados_regioes.json")
with open(caminho_json, "w", encoding="utf-8") as f:
    json.dump(dados, f, ensure_ascii=False, indent=2)

print(f"Sucesso! Dados exportados para {caminho_json}")