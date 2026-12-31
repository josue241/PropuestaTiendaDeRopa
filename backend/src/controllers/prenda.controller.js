import { pool } from '../config/db.js';

function parsePositiveInt(valor) {
  if (valor === undefined || valor === null || valor === '') return null;
  const num = Number(valor);
  return Number.isInteger(num) && num > 0 ? num : null;
}

export async function listarCatalogo(req, res, next) {
  try {
    const { categoria_id, genero_id, q, soloActivas = 'true' } = req.query;
    const filtrarActivos = soloActivas !== 'false';

    const condiciones = [];
    const valores = [];

    if (filtrarActivos) {
      condiciones.push('p.activa = TRUE');
    }

    if (categoria_id !== undefined && categoria_id !== '') {
      const catId = parsePositiveInt(categoria_id);
      if (!catId) {
        return res.status(400).json({ error: 'categoria_id inválido' });
      }
      valores.push(catId);
      condiciones.push(`p.categoria_id = $${valores.length}`);
    }

    if (genero_id !== undefined && genero_id !== '') {
      const genId = parsePositiveInt(genero_id);
      if (!genId) {
        return res.status(400).json({ error: 'genero_id inválido' });
      }
      valores.push(genId);
      condiciones.push(`p.genero_id = $${valores.length}`);
    }

    if (q && q.trim()) {
      valores.push(`%${q.trim()}%`);
      const idx = valores.length;
      condiciones.push(`(p.nombre ILIKE $${idx} OR p.codigo ILIKE $${idx} OR p.marca ILIKE $${idx})`);
    }

    valores.push(filtrarActivos);
    const soloActivasIdx = valores.length;

    const where = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';

    const sql = `
      SELECT
        p.id,
        p.codigo,
        p.nombre,
        p.descripcion,
        p.precio,
        p.precio_anterior,
        p.talle,
        p.marca,
        p.temporada,
        p.activa,
        p.creado_en,
        p.categoria_id,
        c.nombre AS categoria_nombre,
        c.slug AS categoria_slug,
        c.lista_talles AS categoria_talles,
        p.genero_id,
        g.nombre AS genero_nombre,
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', v.id,
                'color', v.color,
                'stock', v.stock,
                'activa', v.activa,
                'fotos', COALESCE(
                  (
                    SELECT json_agg(
                      json_build_object('id', f.id, 'url', f.url, 'orden', f.orden)
                      ORDER BY f.orden ASC, f.id ASC
                    )
                    FROM foto f
                    WHERE f.variante_id = v.id
                  ),
                  '[]'::json
                )
              )
              ORDER BY v.id ASC
            )
            FROM variante v
            WHERE v.prenda_id = p.id
              AND (NOT $${soloActivasIdx}::boolean OR v.activa = TRUE)
          ),
          '[]'::json
        ) AS variantes
      FROM prenda p
      JOIN categoria c ON c.id = p.categoria_id
      LEFT JOIN genero g ON g.id = p.genero_id
      ${where}
      ORDER BY p.creado_en DESC, p.id DESC;
    `;

    const { rows } = await pool.query(sql, valores);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}