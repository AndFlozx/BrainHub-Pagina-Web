import express from 'express';
import pool from './db.js';
import cors from 'cors';
import bcrypt from 'bcrypt';

const saltRounds = 10;
const app = express();

app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type'],
}));

app.use(express.json());

// Ruta de prueba
app.get('/', (req, res) => {
  res.send('🚀 Backend funcionando');
});

// Ruta para login con comparación segura
app.post('/login', async (req, res) => {
  try {
    const { email, contrasena } = req.body;

    const [rows] = await pool.query('SELECT * FROM usuarios WHERE email = ?', [email]);

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado' });
    }

    const usuario = rows[0];
    const match = await bcrypt.compare(contrasena, usuario.contrasena);

    if (!match) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    // Eliminar la contraseña antes de enviar
    delete usuario.contrasena;
    res.json(usuario);
  } catch (error) {
    console.error('❌ Error en login:', error);
    res.status(500).json({ error: 'Error en el login' });
  }
});

//RETOS
app.post('/retos', async (req, res) => {
  const { titulo, descripcion, categoria, dificultad, questions, creador_id } = req.body;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Insertar reto
    const [retoResult] = await conn.query(
      'INSERT INTO retos (titulo, descripcion, categoria, dificultad, creador_id ) VALUES (?, ?, ?, ?, ?)',
      [titulo, descripcion, categoria, dificultad, creador_id]
    );

    const retoId = retoResult.insertId;

    // Insertar preguntas
    for (const q of questions) {
      const correctLetter = ['A', 'B', 'C', 'D'][q.correctOption];
      await conn.query(
        'INSERT INTO preguntas (reto_id, enunciado, opcion_a, opcion_b, opcion_c, opcion_d, respuesta_correcta) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [retoId, q.text, q.options[0], q.options[1], q.options[2], q.options[3], correctLetter]
      );
    }

    await conn.commit();
    res.status(201).json({ mensaje: '✅ Reto creado con éxito', retoId });
  } catch (error) {
    await conn.rollback();
    console.error('❌ Error al crear reto:', error.message);
    res.status(500).json({ error: 'Error al crear reto' });
  } finally {
    conn.release();
  }
});

// Ruta para obtener todos los retos
app.get('/retos', async (req, res) => {
  try {
    const [retos] = await pool.query('SELECT * FROM retos ORDER BY fecha_creacion DESC');
    res.json(retos);
  } catch (error) {
    console.error('❌ Error al obtener retos:', error.message);
    res.status(500).json({ error: 'Error al obtener retos' });
  }
});

app.get('/retos/:id', async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query('SELECT * FROM retos WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Reto no encontrado' });
    }
    res.json(rows[0]);
  } catch (err) {
    console.error('❌ Error al obtener reto:', err.message);
    res.status(500).json({ error: 'Error al obtener reto' });
  }
});

// Ruta para obtener las preguntas de un reto específico
app.get('/retos/:id/preguntas', async (req, res) => {
  const { id } = req.params;
  try {
    const [preguntas] = await pool.query(
      'SELECT * FROM preguntas WHERE reto_id = ?',
      [id]
    );
    res.json(preguntas);
  } catch (error) {
    console.error('❌ Error al obtener preguntas:', error.message);
    res.status(500).json({ error: 'Error al obtener preguntas' });
  }
});


//CALIFICACIONES
app.post('/calificaciones', async (req, res) => {
  const { reto_id, usuario_id, estrellas, comentario } = req.body;

  try {
    const [result] = await pool.query(
      'INSERT INTO calificaciones (reto_id, usuario_id, estrellas, comentario) VALUES (?, ?, ?, ?)',
      [reto_id, usuario_id, estrellas, comentario]
    );

    res.status(201).json({ id: result.insertId, mensaje: 'Calificación guardada con éxito' });
  } catch (err) {
    console.error('❌ Error al guardar calificación:', err.message);
    res.status(500).json({ error: 'Error al guardar calificación' });
  }
});


// Ruta para registrar usuario con contraseña cifrada
app.post('/usuarios', async (req, res) => {
  try {
    const { nombre, email, contrasena, edad, role } = req.body;

    const hashedPassword = await bcrypt.hash(contrasena, saltRounds);

    const [result] = await pool.query(
      'INSERT INTO usuarios (nombre, email, contrasena, edad, role) VALUES (?, ?, ?, ?, ?)',
      [nombre, email, hashedPassword, edad, role]
    );

    res.json({
      id: result.insertId,
      nombre,
      email,
      edad,
      role,
    });
  } catch (error) {
    console.error('❌ Error al registrar usuario:', error);
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// POST /intercambios - crear intercambio y devolver fila con nombres
app.post('/intercambios', async (req, res) => {
  const { solicitante_id, oferente_id, servicio_solicitado, servicio_ofrecido } = req.body;

  if (!solicitante_id || !oferente_id || !servicio_solicitado) {
    return res.status(400).json({ error: 'Faltan campos requeridos' });
  }

  if (String(solicitante_id) === String(oferente_id)) {
    return res.status(400).json({ error: 'No puedes proponerte a ti mismo' });
  }

  try {
    // Inserta el intercambio
    const insertQuery = `INSERT INTO intercambios 
      (solicitante_id, oferente_id, servicio_solicitado, servicio_ofrecido)
      VALUES (?, ?, ?, ?)`;
    const [insertResult] = await pool.query(insertQuery, [
      solicitante_id,
      oferente_id,
      servicio_solicitado,
      servicio_ofrecido || null,
    ]);

    const nuevoId = insertResult.insertId;

    // Selecciona la fila creada con nombres mediante JOIN
    const selectQuery = `
      SELECT i.*,
             su.nombre AS solicitante_nombre,
             ou.nombre AS oferente_nombre
      FROM intercambios i
      LEFT JOIN usuarios su ON i.solicitante_id = su.id
      LEFT JOIN usuarios ou ON i.oferente_id = ou.id
      WHERE i.id = ?
      LIMIT 1
    `;
    const [rows] = await pool.query(selectQuery, [nuevoId]);

    if (rows.length === 0) return res.status(500).json({ error: 'No se pudo obtener el intercambio creado' });

    res.status(201).json(rows[0]);
  } catch (error) {
    console.error('Error POST /intercambios:', error);
    res.status(500).json({ error: 'Error al crear intercambio' });
  }
});


//listar intercambios por usuario
app.get('/intercambios', async (req, res) => {
  const { usuario_id } = req.query;

  try {
    const [rows] = await pool.query(
      `SELECT * FROM intercambios 
       WHERE solicitante_id = ? OR oferente_id = ? 
       ORDER BY creado_en DESC`,
      [usuario_id, usuario_id]
    );
    res.json(rows);
  } catch (error) {
    console.error('❌ Error al obtener intercambios:', error.message);
    res.status(500).json({ error: 'Error al obtener intercambios' });
  }
});

//Ruta para actualizar estado del intercambio
app.put('/intercambios/:id', async (req, res) => {
  const { estado } = req.body;
  const { id } = req.params;

  try {
    await pool.query('UPDATE intercambios SET estado = ? WHERE id = ?', [estado, id]);
    res.json({ message: 'Estado actualizado correctamente' });
  } catch (error) {
    console.error('❌ Error al actualizar estado:', error.message);
    res.status(500).json({ error: 'Error al actualizar estado' });
  }
});


// Ruta para obtener usuarios (sin contraseñas)
app.get('/usuarios', async (req, res) => {
  const [rows] = await pool.query('SELECT id, nombre, email, puntos, nivel FROM usuarios');
  res.json(rows);
});

app.listen(4000, () => {
  console.log('✅ Servidor corriendo en http://localhost:4000');
});
