import { pool } from '../config/db.js';

export async function listarCategorias(req, res, next) {
  try {
    const { soloActivas = 'true' } = req.query;
    const params = [];
    let where = '';

    if (soloActivas === 'true') {
      where = 'WHERE c.activa = TRUE';
    }

    const { rows } = await pool.query(
      `
      SELECT
        c.id,
        c.nombre,
        c.slug,
        c.lista_talles,
        c.genero_id,
        g.nombre AS genero_nombre,
        c.activa,
        c.creado_en
      FROM categoria c
      LEFT JOIN genero g ON g.id = c.genero_id
      ${where}
      ORDER BY c.nombre ASC
      `,
      params
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function obtenerCategoriaPorId(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de categoría inválido' });
    }

    const { rows } = await pool.query(
      `
      SELECT
        c.id,
        c.nombre,
        c.slug,
        c.lista_talles,
        c.genero_id,
        g.nombre AS genero_nombre,
        c.activa,
        c.creado_en
      FROM categoria c
      LEFT JOIN genero g ON g.id = c.genero_id
      WHERE c.id = $1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Categoría no encontrada' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}