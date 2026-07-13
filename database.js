const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

const connectionString = process.env.DATABASE_URL || 'postgresql://api_simple_user:MhKIo9SgY0bnSAm36uQIC0GvZrBmqqp3@dpg-d9agktf7f7vs739mjqtg-a.oregon-postgres.render.com/api_simple';

const pool = new Pool({
    connectionString: connectionString,
    ssl: {
        rejectUnauthorized: false
    }
});

// Inicializar base de datos
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

const initDb = async () => {
    try {
        // Verificar si la tabla 'perros' ya existe
        const res = await pool.query("SELECT EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'perros')");
        const tableExists = res.rows[0].exists;

        if (!tableExists) {
            console.log('La tabla perros no existe. Inicializando base de datos...');
            const schemaSql = fs.readFileSync(SCHEMA_PATH, 'utf8');
            await pool.query(schemaSql);
            console.log('Base de datos inicializada correctamente con datos semilla.');
        } else {
            console.log('La tabla perros ya existe. Conectado correctamente.');
        }
    } catch (error) {
        console.error('Error al inicializar la base de datos PostgreSQL:', error.message);
    }
};

initDb();

module.exports = pool;
