--EJECUTAR LA PRIMERA VEZ PARA QUE CREE LA BASE DE DATOS:
-- psql -U postgres -f database/schema.sql

DROP DATABASE IF EXISTS "tienda-ropa";

CREATE DATABASE "tienda-ropa";

\c "tienda-ropa"

-- 1. Géneros extensibles (Hombre, Mujer, Niño, Niña, Bebés, etc.)
CREATE TABLE IF NOT EXISTS genero (
  id          SERIAL PRIMARY KEY,
  nombre      VARCHAR(60) NOT NULL UNIQUE,
  activo      BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Categorías (creadas por el vendedor, con lista de talles base)
CREATE TABLE IF NOT EXISTS categoria (
  id              SERIAL PRIMARY KEY,
  nombre          VARCHAR(100) NOT NULL,
  slug            VARCHAR(120) NOT NULL UNIQUE,
  lista_talles    JSONB NOT NULL DEFAULT '["Único"]'::jsonb,
  genero_id       INT REFERENCES genero(id) ON DELETE SET NULL,
  activa          BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Prendas (ficha general)
CREATE TABLE IF NOT EXISTS prenda (
  id               SERIAL PRIMARY KEY,
  codigo           VARCHAR(60) NOT NULL UNIQUE,
  nombre           VARCHAR(160) NOT NULL,
  descripcion      TEXT NOT NULL DEFAULT '',
  precio           NUMERIC(12, 2) NOT NULL CHECK (precio >= 0),
  precio_anterior  NUMERIC(12, 2) CHECK (precio_anterior IS NULL OR precio_anterior >= 0),
  talle            VARCHAR(40) NOT NULL DEFAULT 'Único',
  marca            VARCHAR(100) NOT NULL DEFAULT '',
  temporada        VARCHAR(60) NOT NULL DEFAULT '',
  activa           BOOLEAN NOT NULL DEFAULT TRUE,
  categoria_id     INT NOT NULL REFERENCES categoria(id) ON DELETE RESTRICT,
  genero_id        INT REFERENCES genero(id) ON DELETE SET NULL,
  creado_en        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  actualizado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_prenda_categoria ON prenda(categoria_id);
CREATE INDEX IF NOT EXISTS idx_prenda_genero ON prenda(genero_id);
CREATE INDEX IF NOT EXISTS idx_prenda_activa ON prenda(activa);

-- 4. Variantes por color (dueñas del stock real y de la galería)
CREATE TABLE IF NOT EXISTS variante (
  id          SERIAL PRIMARY KEY,
  prenda_id   INT NOT NULL REFERENCES prenda(id) ON DELETE CASCADE,
  color       VARCHAR(80) NOT NULL,
  stock       INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
  activa      BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (prenda_id, color)
);

CREATE INDEX IF NOT EXISTS idx_variante_prenda ON variante(prenda_id);

-- 5. Fotos por variante (ordenadas, típicamente 1 a 5 fotos)
CREATE TABLE IF NOT EXISTS foto (
  id           SERIAL PRIMARY KEY,
  variante_id  INT NOT NULL REFERENCES variante(id) ON DELETE CASCADE,
  url          TEXT NOT NULL,
  orden        SMALLINT NOT NULL DEFAULT 1 CHECK (orden >= 1),
  UNIQUE (variante_id, orden)
);

CREATE INDEX IF NOT EXISTS idx_foto_variante ON foto(variante_id);

-- 6. Ventas / Pedidos (registrados desde el flujo WhatsApp o panel)
CREATE TABLE IF NOT EXISTS venta (
  id               SERIAL PRIMARY KEY,
  codigo           VARCHAR(40) NOT NULL UNIQUE,
  fecha            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  estado           VARCHAR(24) NOT NULL DEFAULT 'PENDIENTE_WA'
                   CHECK (estado IN ('PENDIENTE_WA', 'CONFIRMADA', 'CANCELADA')),
  cliente_nombre   VARCHAR(120),
  nota             TEXT,
  total            NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total >= 0)
);

-- 7. Ítems de venta (composición 1..* de Venta + referencia a Variante)
CREATE TABLE IF NOT EXISTS item_de_venta (
  id                       SERIAL PRIMARY KEY,
  venta_id                 INT NOT NULL REFERENCES venta(id) ON DELETE CASCADE,
  variante_id              INT NOT NULL REFERENCES variante(id) ON DELETE RESTRICT,
  cantidad                 INT NOT NULL CHECK (cantidad > 0),
  precio_u                 NUMERIC(12, 2) NOT NULL CHECK (precio_u >= 0),
  prenda_nombre_snapshot   VARCHAR(160) NOT NULL,
  color_snapshot           VARCHAR(80) NOT NULL,
  talle_snapshot           VARCHAR(40) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_item_venta ON item_de_venta(venta_id);
CREATE INDEX IF NOT EXISTS idx_item_variante ON item_de_venta(variante_id);