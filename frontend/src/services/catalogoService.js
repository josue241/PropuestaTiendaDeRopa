const URL_BASE = '/data';
const KEYS = {
  productos: 'ropa_productos_v1',
  categorias: 'ropa_categorias_v1',
  tallesPresets: 'ropa_talles_presets_v1',
};

function normalizarProducto(p) {
  const imagenes = Array.isArray(p.imagenes) && p.imagenes.length > 0
    ? p.imagenes.filter(Boolean)
    : [p.imagen].filter(Boolean);

  return {
    id: p.id,
    modeloId: p.modeloId || p.id,
    nombre: p.nombre || '',
    categoriaId: p.categoriaId || '',
    segmento: p.segmento || 'adulto',
    genero: p.genero || 'unisex',
    colorNombre: p.colorNombre || 'Único',
    colorHex: p.colorHex || null,
    tallesDisponibles: Array.isArray(p.tallesDisponibles) ? p.tallesDisponibles : [],
    precio: Number(p.precio) || 0,
    precioAnterior: p.precioAnterior != null ? Number(p.precioAnterior) : null,
    enOferta: Boolean(p.enOferta),
    deTemporada: Boolean(p.deTemporada),
    descripcion: p.descripcion || '',
    imagenes,
    imagen: imagenes[0] || '',
    activo: p.activo !== false,
  };
}

async function cargarArrayConCache(key, archivo) {
  const guardado = localStorage.getItem(key);
  if (guardado) {
    try {
      const parsed = JSON.parse(guardado);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      localStorage.removeItem(key);
    }
  }
  const res = await fetch(`${URL_BASE}/${archivo}`);
  if (!res.ok) throw new Error(`No se pudo cargar ${archivo}`);
  const data = await res.json();
  localStorage.setItem(key, JSON.stringify(data));
  return data;
}

export async function obtenerProductos() {
  const raw = await cargarArrayConCache(KEYS.productos, 'productos.json');
  return raw.map(normalizarProducto);
}

export const obtenerCategorias = () => cargarArrayConCache(KEYS.categorias, 'categorias.json');

export async function obtenerPresetsTalles() {
  const guardado = localStorage.getItem(KEYS.tallesPresets);
  if (guardado) {
    try {
      const parsed = JSON.parse(guardado);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      localStorage.removeItem(KEYS.tallesPresets);
    }
  }
  const res = await fetch(`${URL_BASE}/talles.json`);
  if (!res.ok) return [];
  const data = await res.json();
  const presets = Array.isArray(data?.presets) ? data.presets : [];
  localStorage.setItem(KEYS.tallesPresets, JSON.stringify(presets));
  return presets;
}

export function guardarProductos(productos) {
  const normalizados = productos.map(normalizarProducto);
  localStorage.setItem(KEYS.productos, JSON.stringify(normalizados));
  return normalizados;
}

export function obtenerVariantesColor(productos, modeloId) {
  return productos.filter((p) => p.activo && p.modeloId === modeloId);
}

export function agruparPorModelo(productos) {
  const vistos = new Set();
  return productos.filter((p) => {
    if (!p.activo || vistos.has(p.modeloId)) return false;
    vistos.add(p.modeloId);
    return true;
  });
}