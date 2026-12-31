
-- EJECUTAR PARA CARGAR ESTOS VALORES:
-- psql -U postgres -d tienda-ropa -f database/seed.sql

-- ==========================================
-- SEED VARIADITO PARA LA TIENDA (PostgreSQL)
-- Logica: 1 fila en prenda por talle (codigo unico por talle),
-- con variantes (color/stock/fotos) propias de ese talle.
-- ==========================================

INSERT INTO genero (nombre, activo) VALUES
  ('Hombre', TRUE),
  ('Mujer', TRUE),
  ('Nino', TRUE),
  ('Nina', TRUE),
  ('Bebes', TRUE),
  ('Unisex', TRUE)
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Remeras', 'remeras', '["XS","S","M","L","XL","XXL","Unico"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Unisex'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Buzos', 'buzos', '["S","M","L","XL","XXL","Unico"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Unisex'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Pantalones', 'pantalones', '["36","38","40","42","44","46","48"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Hombre'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Camperas', 'camperas', '["XS","S","M","L","XL","XXL"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Mujer'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Calzado', 'calzado', '["36","37","38","39","40","41","42","43","44","45"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Unisex'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Accesorios', 'accesorios', '["Unico"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Unisex'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categoria (nombre, slug, lista_talles, genero_id, activa)
SELECT 'Bebes', 'bebes', '["0","1","2","3","4","Unico"]'::jsonb, id, TRUE
FROM genero WHERE nombre = 'Bebes'
ON CONFLICT (slug) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'REM-OV-001-L',
  'Remera Oversize Heavy',
  'Algodon peinado 24/1 con caida amplia y cuello rib.',
  22000, 28000, 'L', 'NorteTextil', 'Temporada', TRUE,
  (SELECT id FROM categoria WHERE slug = 'remeras'),
  (SELECT id FROM genero WHERE nombre = 'Unisex')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'REM-OV-001-XL',
  'Remera Oversize Heavy',
  'Algodon peinado 24/1 con caida amplia y cuello rib.',
  22000, 28000, 'XL', 'NorteTextil', 'Temporada', TRUE,
  (SELECT id FROM categoria WHERE slug = 'remeras'),
  (SELECT id FROM genero WHERE nombre = 'Unisex')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'BUZ-CN-002-XL',
  'Buzo Canguro Frisa',
  'Frisa invisible pesada con capucha doble y bolsillo canguro.',
  45000, NULL, 'XL', 'SurUrbano', 'Invierno', TRUE,
  (SELECT id FROM categoria WHERE slug = 'buzos'),
  (SELECT id FROM genero WHERE nombre = 'Hombre')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'BUZ-CN-002-L',
  'Buzo Canguro Frisa',
  'Frisa invisible pesada con capucha doble y bolsillo canguro.',
  45000, NULL, 'L', 'SurUrbano', 'Invierno', TRUE,
  (SELECT id FROM categoria WHERE slug = 'buzos'),
  (SELECT id FROM genero WHERE nombre = 'Hombre')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'PAN-CG-003-40',
  'Pantalon Cargo Gabardina',
  'Gabardina reforzada con bolsillos laterales amplios.',
  52000, 60000, '40', 'AtelierSur', 'Media Estacion', TRUE,
  (SELECT id FROM categoria WHERE slug = 'pantalones'),
  (SELECT id FROM genero WHERE nombre = 'Mujer')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'CAM-PF-004-M',
  'Campera Puffer Corta',
  'Relleno termico liviano y cierre frontal.',
  84000, NULL, 'M', 'AndesWear', 'Invierno', TRUE,
  (SELECT id FROM categoria WHERE slug = 'camperas'),
  (SELECT id FROM genero WHERE nombre = 'Mujer')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'CAL-RN-005-42',
  'Zapatilla Runner Lite',
  'Base liviana y capellada respirable para uso diario.',
  89000, 105000, '42', 'Passo', 'Temporada', TRUE,
  (SELECT id FROM categoria WHERE slug = 'calzado'),
  (SELECT id FROM genero WHERE nombre = 'Unisex')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'ACC-GB-006-UNICO',
  'Gorra Gabardina Clasica',
  'Regulacion trasera metalica, ideal para regalo o combo.',
  18000, NULL, 'Unico', 'NorteTextil', 'Verano', TRUE,
  (SELECT id FROM categoria WHERE slug = 'accesorios'),
  (SELECT id FROM genero WHERE nombre = 'Unisex')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO prenda (
  codigo, nombre, descripcion, precio, precio_anterior, talle, marca, temporada, activa, categoria_id, genero_id
)
SELECT
  'BEB-CJ-007-2',
  'Conjunto Bebe Algodon',
  'Batita y ranita suave hipoalergenica.',
  24500, NULL, '2', 'Pequenos', 'Temporada', TRUE,
  (SELECT id FROM categoria WHERE slug = 'bebes'),
  (SELECT id FROM genero WHERE nombre = 'Bebes')
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Negro carbon', 6, TRUE FROM prenda WHERE codigo = 'REM-OV-001-L'
UNION ALL
SELECT id, 'Blanco optico', 3, TRUE FROM prenda WHERE codigo = 'REM-OV-001-L'
UNION ALL
SELECT id, 'Terracota', 0, TRUE FROM prenda WHERE codigo = 'REM-OV-001-L'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Negro carbon', 4, TRUE FROM prenda WHERE codigo = 'REM-OV-001-XL'
UNION ALL
SELECT id, 'Grafito', 2, TRUE FROM prenda WHERE codigo = 'REM-OV-001-XL'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Crudo natural', 4, TRUE FROM prenda WHERE codigo = 'BUZ-CN-002-XL'
UNION ALL
SELECT id, 'Grafito', 5, TRUE FROM prenda WHERE codigo = 'BUZ-CN-002-XL'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Negro', 3, TRUE FROM prenda WHERE codigo = 'BUZ-CN-002-L'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Verde musgo', 2, TRUE FROM prenda WHERE codigo = 'PAN-CG-003-40'
UNION ALL
SELECT id, 'Negro', 7, TRUE FROM prenda WHERE codigo = 'PAN-CG-003-40'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Champagne', 3, TRUE FROM prenda WHERE codigo = 'CAM-PF-004-M'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Blanco / Gris', 5, TRUE FROM prenda WHERE codigo = 'CAL-RN-005-42'
UNION ALL
SELECT id, 'Negro mate', 2, TRUE FROM prenda WHERE codigo = 'CAL-RN-005-42'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Arena', 9, TRUE FROM prenda WHERE codigo = 'ACC-GB-006-UNICO'
UNION ALL
SELECT id, 'Azul marino', 4, TRUE FROM prenda WHERE codigo = 'ACC-GB-006-UNICO'
ON CONFLICT (prenda_id, color) DO NOTHING;

INSERT INTO variante (prenda_id, color, stock, activa)
SELECT id, 'Manteca', 6, TRUE FROM prenda WHERE codigo = 'BEB-CJ-007-2'
UNION ALL
SELECT id, 'Rosa viejo', 3, TRUE FROM prenda WHERE codigo = 'BEB-CJ-007-2'
ON CONFLICT (prenda_id, color) DO NOTHING;

WITH v AS (
  SELECT var.id AS variante_id, p.codigo, var.color
  FROM variante var
  JOIN prenda p ON p.id = var.prenda_id
)
INSERT INTO foto (variante_id, url, orden)
SELECT v.variante_id, urls.url, urls.orden
FROM v
CROSS JOIN LATERAL (
  VALUES
    ('REM-OV-001-L', 'Negro carbon', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', 1),
    ('REM-OV-001-L', 'Negro carbon', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80', 2),
    ('REM-OV-001-L', 'Blanco optico', 'https://images.unsplash.com/photo-1581655353564-df123a1eb820?auto=format&fit=crop&w=800&q=80', 1),
    ('REM-OV-001-XL', 'Negro carbon', 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80', 1),
    ('BUZ-CN-002-XL', 'Crudo natural', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80', 1),
    ('BUZ-CN-002-XL', 'Grafito', 'https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?auto=format&fit=crop&w=800&q=80', 1),
    ('BUZ-CN-002-L', 'Negro', 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80', 1),
    ('PAN-CG-003-40', 'Verde musgo', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80', 1),
    ('CAM-PF-004-M', 'Champagne', 'https://images.unsplash.com/photo-1544923246-77307dd654cb?auto=format&fit=crop&w=800&q=80', 1),
    ('CAL-RN-005-42', 'Blanco / Gris', 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80', 1),
    ('BEB-CJ-007-2', 'Manteca', 'https://images.unsplash.com/photo-1522771930-78848d9293e8?auto=format&fit=crop&w=800&q=80', 1)
) AS urls(codigo, color, url, orden)
WHERE v.codigo = urls.codigo AND v.color = urls.color
ON CONFLICT (variante_id, orden) DO NOTHING;

INSERT INTO venta (codigo, estado, cliente_nombre, nota, total)
VALUES ('WA-2026-0001', 'PENDIENTE_WA', 'Camila', 'Retira por el local', 67000)
ON CONFLICT (codigo) DO NOTHING;

INSERT INTO item_de_venta (
  venta_id, variante_id, cantidad, precio_u,
  prenda_nombre_snapshot, color_snapshot, talle_snapshot
)
SELECT
  (SELECT id FROM venta WHERE codigo = 'WA-2026-0001'),
  var.id,
  1,
  p.precio,
  p.nombre,
  var.color,
  p.talle
FROM variante var
JOIN prenda p ON p.id = var.prenda_id
WHERE p.codigo = 'REM-OV-001-L' AND var.color = 'Negro carbon'
  AND NOT EXISTS (
    SELECT 1 FROM item_de_venta iv
    WHERE iv.venta_id = (SELECT id FROM venta WHERE codigo = 'WA-2026-0001')
      AND iv.variante_id = var.id
  );

INSERT INTO item_de_venta (
  venta_id, variante_id, cantidad, precio_u,
  prenda_nombre_snapshot, color_snapshot, talle_snapshot
)
SELECT
  (SELECT id FROM venta WHERE codigo = 'WA-2026-0001'),
  var.id,
  1,
  p.precio,
  p.nombre,
  var.color,
  p.talle
FROM variante var
JOIN prenda p ON p.id = var.prenda_id
WHERE p.codigo = 'BUZ-CN-002-XL' AND var.color = 'Crudo natural'
  AND NOT EXISTS (
    SELECT 1 FROM item_de_venta iv
    WHERE iv.venta_id = (SELECT id FROM venta WHERE codigo = 'WA-2026-0001')
      AND iv.variante_id = var.id
  );