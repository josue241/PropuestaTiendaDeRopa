import { pool } from '../config/db.js';

export async function listarGeneros(req, res, next) {
  try {
    const { soloActivos = 'true' } = req.query;
    const where = soloActivos === 'true' ? 'WHERE activo = TRUE' : '';

    const { rows } = await pool.query(
      `
      SELECT id, nombre, activo, creado_en
      FROM genero
      ${where}
      ORDER BY id ASC
      `
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}