import { pool } from '../config/db.js';

export async function listarVariantes(req, res, next) {
  try {
    const { prenda_id, soloActivas = 'true' } = req.query;
    const condiciones = [];
    const valores = [];

    if (prenda_id) {
      const prendaId = Number(prenda_id);
      if (!Number.isInteger(prendaId) || prendaId <= 0) {
        return res.status(400).json({ error: 'prenda_id inválido' });
      }
      valores.push(prendaId);
      condiciones.push(`v.prenda_id = $${valores.length}`);
    }

    if (soloActivas === 'true') {
      condiciones.push('v.activa = TRUE');
    }

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

    const { rows } = await pool.query(
      `
      SELECT
        v.id,
        v.prenda_id,
        v.color,
        v.stock,
        v.activa,
        v.creado_en,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object('id', f.id, 'url', f.url, 'orden', f.orden)
              ORDER BY f.orden ASC
            )
            FROM foto f
            WHERE f.variante_id = v.id
          ),
          '[]'::json
        ) AS fotos
      FROM variante v
      ${where}
      ORDER BY v.id ASC
      `,
      valores
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

export async function obtenerVariantePorId(req, res, next) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ error: 'ID de variante inválido' });
    }

    const { rows } = await pool.query(
      `
      SELECT
        v.id,
        v.prenda_id,
        v.color,
        v.stock,
        v.activa,
        v.creado_en,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object('id', f.id, 'url', f.url, 'orden', f.orden)
              ORDER BY f.orden ASC
            )
            FROM foto f
            WHERE f.variante_id = v.id
          ),
          '[]'::json
        ) AS fotos
      FROM variante v
      WHERE v.id = $1
      `,
      [id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: 'Variante no encontrada' });
    }

    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}