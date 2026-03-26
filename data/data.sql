CREATE TABLE IF NOT EXISTS regioes (
    id INTEGER PRIMARY KEY,
    nome TEXT,
    lat REAL,
    lng REAL
);

CREATE TABLE IF NOT EXISTS indicadores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    regiao_id INTEGER,
    ano INTEGER,
    populacao INTEGER,
    idh REAL,
    fonte TEXT,
    FOREIGN KEY (regiao_id) REFERENCES regioes(id),
    UNIQUE (regiao_id, ano)
);