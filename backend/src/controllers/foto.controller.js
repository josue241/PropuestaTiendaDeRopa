import { pool } from '../config/db.js';

export async function listarFotos(req, res, next) {
  try {
    const { variante_id } = req.query;
    const valores = [];
    let where = '';

    if (variante_id) {
      const varianteId = Number(variante_id);
      if (!Number.isInteger(varianteId) || varianteId <= 0) {
        return res.status(400).json({ error: 'variante_id inválido' });
      }
      valores.push(varianteId);
      where = 'WHERE variante_id = $1';
    }

    const { rows } = await pool.query(
      `
      SELECT id, variante_id, url, orden
      FROM foto
      ${where}
      ORDER BY variante_id ASC, orden ASC
      `,
      valores
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}