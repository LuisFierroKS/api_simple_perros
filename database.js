const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'perros.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

// Determinar si la base de datos es nueva
const dbExiste = fs.existsSync(DB_PATH);

const db = new sqlite3.Database(DB_PATH, (err) => {
    if (err) {
        console.error('Error al conectar con SQLite:', err.message);
        return;
    }
    console.log('Conectado a la base de datos SQLite.');

    // Si la base de datos no existía, ejecutamos el schema para crear la tabla y sembrar datos
    if (!dbExiste) {
        console.log('Base de datos nueva detectada. Inicializando tabla perros...');
        try {
            const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
            db.exec(schemaSql, (err) => {
                if (err) {
                    console.error('Error al inicializar la base de datos:', err.message);
                } else {
                    console.log('Base de datos inicializada correctamente con datos semilla.');
                }
            });
        } catch (error) {
            console.error('No se pudo leer el archivo schema.sql:', error.message);
        }
    }
});

module.exports = db;
