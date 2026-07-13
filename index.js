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
        mensaje: 'Bienvenido a la API de Perros 🐶',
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
app.get('/api/perros', (req, res) => {
    const { raza } = req.query;
    let query = 'SELECT * FROM perros';
    let params = [];

    if (raza) {
        query += ' WHERE raza LIKE ?';
        params.push(`%${raza}%`);
    }

    db.all(query, params, (err, rows) => {
        if (err) {
            return res.status(500).json({ error: 'Error al consultar los perros', detalle: err.message });
        }
        res.json(rows);
    });
});

// GET /api/perros/:id - Obtener un perro por su ID
app.get('/api/perros/:id', (req, res) => {
    const { id } = req.params;
    db.get('SELECT * FROM perros WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Error al buscar el perro', detalle: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: `No se encontró un perro con el ID ${id}` });
        }
        res.json(row);
    });
});

// POST /api/perros - Registrar un nuevo perro
app.post('/api/perros', (req, res) => {
    const { nombre, raza, edad, peso } = req.body;

    if (!nombre) {
        return res.status(400).json({ error: 'El campo "nombre" es obligatorio' });
    }

    const query = 'INSERT INTO perros (nombre, raza, edad, peso) VALUES (?, ?, ?, ?)';
    const params = [nombre, raza || null, edad || null, peso || null];

    db.run(query, params, function (err) {
        if (err) {
            return res.status(500).json({ error: 'Error al registrar el perro', detalle: err.message });
        }
        
        // Obtener el perro recién insertado para retornarlo
        db.get('SELECT * FROM perros WHERE id = ?', [this.lastID], (errRow, row) => {
            if (errRow) {
                return res.status(201).json({ id: this.lastID, nombre, raza, edad, peso });
            }
            res.status(201).json(row);
        });
    });
});

// PUT /api/perros/:id - Actualizar la información de un perro
app.put('/api/perros/:id', (req, res) => {
    const { id } = req.params;
    const { nombre, raza, edad, peso } = req.body;

    // Primero verificamos si el perro existe
    db.get('SELECT * FROM perros WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Error al buscar el perro para actualizar', detalle: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: `No se encontró un perro con el ID ${id}` });
        }

        // Si no se envían datos nuevos, mantenemos los existentes
        const nuevoNombre = nombre !== undefined ? nombre : row.nombre;
        const nuevaRaza = raza !== undefined ? raza : row.raza;
        const nuevaEdad = edad !== undefined ? edad : row.edad;
        const nuevoPeso = peso !== undefined ? peso : row.peso;

        if (!nuevoNombre) {
            return res.status(400).json({ error: 'El campo "nombre" no puede estar vacío' });
        }

        const query = 'UPDATE perros SET nombre = ?, raza = ?, edad = ?, peso = ? WHERE id = ?';
        db.run(query, [nuevoNombre, nuevaRaza, nuevaEdad, nuevoPeso, id], function (errUpdate) {
            if (errUpdate) {
                return res.status(500).json({ error: 'Error al actualizar el perro', detalle: errUpdate.message });
            }
            
            // Retornar el objeto actualizado
            db.get('SELECT * FROM perros WHERE id = ?', [id], (errRow, rowActualizado) => {
                res.json(rowActualizado);
            });
        });
    });
});

// DELETE /api/perros/:id - Eliminar un perro
app.delete('/api/perros/:id', (req, res) => {
    const { id } = req.params;

    // Verificar si el perro existe
    db.get('SELECT * FROM perros WHERE id = ?', [id], (err, row) => {
        if (err) {
            return res.status(500).json({ error: 'Error al buscar el perro para eliminar', detalle: err.message });
        }
        if (!row) {
            return res.status(404).json({ error: `No se encontró un perro con el ID ${id}` });
        }

        db.run('DELETE FROM perros WHERE id = ?', [id], function (errDelete) {
            if (errDelete) {
                return res.status(500).json({ error: 'Error al eliminar el perro', detalle: errDelete.message });
            }
            res.json({ mensaje: `El perro con ID ${id} fue eliminado correctamente`, perro: row });
        });
    });
});

// Iniciar el servidor
app.listen(PORT, () => {
    console.log(`Servidor de la API corriendo en http://localhost:${PORT}`);
    console.log(`Presiona Ctrl+C para detener el servidor.`);
});
