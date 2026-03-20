CREATE DATABASE df_dados;
USE df_dados;

CREATE TABLE regioes (
    id INT PRIMARY KEY,
    nome VARCHAR(100),
    lat DOUBLE,
    lng DOUBLE
);

CREATE TABLE indicadores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    regiao_id INT,
    ano INT,
    populacao INT,
    idh FLOAT,
    fonte VARCHAR(50),

    FOREIGN KEY (regiao_id) REFERENCES regioes(id),
    UNIQUE (regiao_id, ano)
);
