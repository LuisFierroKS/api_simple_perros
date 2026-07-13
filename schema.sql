-- Creación de la tabla de perros
CREATE TABLE IF NOT EXISTS perros (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    raza VARCHAR(100),
    edad INTEGER,
    peso REAL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Datos iniciales de prueba
INSERT INTO perros (nombre, raza, edad, peso) VALUES ('Firulais', 'Mestizo', 3, 12.5);
INSERT INTO perros (nombre, raza, edad, peso) VALUES ('Toby', 'Golden Retriever', 2, 28.0);
INSERT INTO perros (nombre, raza, edad, peso) VALUES ('Luna', 'Poodle', 5, 6.2);
INSERT INTO perros (nombre, raza, edad, peso) VALUES ('Coco', 'Bulldog Francés', 1, 9.8);
INSERT INTO perros (nombre, raza, edad, peso) VALUES ('Max', 'Pastor Alemán', 4, 32.1);
