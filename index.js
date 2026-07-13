const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Ruta de bienvenida / estado de la API
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Bienvenido a la API de Perros (PostgreSQL) 🐶',
        status: 'online',
        endpoints: {
            obtener_todos: 'GET /api/perros',
            obtener_uno: 'GET /api/perros/:id',
            crear: 'POST /api/perros',
            actualizar: 'PUT /api/perros/:id',
            eliminar: 'DELETE /api/perros/:id'
        }
    });
});

// GET /api/perros - Obtener todos los perros (con filtro opcional de raza)
app.get('/api/perros', async (req, res) => {
    try {
        const { raza } = req.query;
        let query = 'SELECT * FROM perros';
        let params = [];

        if (raza) {
            query += ' WHERE raza ILIKE $1';
            params.push(`%${raza}%`);
        }
        
        query += ' ORDER BY id ASC';

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ error: 'Error al consultar los perros', detalle: err.message });
    }
});

// GET /api/perros/:id - Obtener un perro por su ID
app.get('/api/perros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await db.query('SELECT * FROM perros WHERE id = $1', [id]);
        
        if (result.rows.length === 0) {
            return res.status(404).json({ error: `No se encontró un perro con el ID ${id}` });
        }
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error al buscar el perro', detalle: err.message });
    }
});

// POST /api/perros - Registrar un nuevo perro
app.post('/api/perros', async (req, res) => {
    try {
        const { nombre, raza, edad, peso } = req.body;

        if (!nombre) {
            return res.status(400).json({ error: 'El campo "nombre" es obligatorio' });
        }

        const query = 'INSERT INTO perros (nombre, raza, edad, peso) VALUES ($1, $2, $3, $4) RETURNING *';
        const params = [nombre, raza || null, edad || null, peso || null];

        const result = await db.query(query, params);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error al registrar el perro', detalle: err.message });
    }
});

// PUT /api/perros/:id - Actualizar la información de un perro
app.put('/api/perros/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, raza, edad, peso } = req.body;

        // Primero verificamos si el perro existe
        const checkRes = await db.query('SELECT * FROM perros WHERE id = $1', [id]);
        if (checkRes.rows.length === 0) {
            return res.status(404).json({ error: `No se encontró un perro con el ID ${id}` });
        }

        const row = checkRes.rows[0];
        const nuevoNombre = nombre !== undefined ? nombre : row.nombre;
        const nuevaRaza = raza !== undefined ? raza : row.raza;
        const nuevaEdad = edad !== undefined ? edad : row.edad;
        const nuevoPeso = peso !== undefined ? peso : row.peso;

        if (!nuevoNombre) {
            return res.status(400).json({ error: 'El campo "nombre" no puede estar vacío' });
        }

        const query = 'UPDATE perros SET nombre = $1, raza = $2, edad = $3, peso = $4 WHERE id = $5 RETURNING *';
        const updateRes = await db.query(query, [nuevoNombre, nuevaRaza, nuevaEdad, nuevoPeso, id]);
        res.json(updateRes.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Error al actualizar el perro', detalle: err.message });
    }
});

// DELETE /api/perros/:id - Eliminar un perro
app.delete('/api/perros/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const deleteRes = await db.query('DELETE FROM perros WHERE id = $1 RETURNING *', [id]);
        if (deleteRes.rows.length === 0) {
            return res.status(404).json({ error: `No se encontró un perro con el ID ${id}` });
        }
        res.json({ mensaje: `El perro con ID ${id} fue eliminado correctamente`, perro: deleteRes.rows[0] });
    } catch (err) {
        res.status(500).json({ error: 'Error al eliminar el perro', detalle: err.message });
    }
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor de la API corriendo en http://localhost:${PORT}`);
    console.log(`Presiona Ctrl+C para detener el servidor.`);
});
