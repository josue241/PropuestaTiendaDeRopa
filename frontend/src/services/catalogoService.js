const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

async function requestJson(path) {
  const res = await fetch(`${API_URL}${path}`);
  if (!res.ok) {
    let detalle = '';
    try {
      const data = await res.json();
      detalle = data?.error || data?.message || '';
    } catch {
      // ignora si no es JSON
    }
    throw new Error(detalle || `HTTP ${res.status} en ${path}`);
  }
  return res.json();
}

export function construirClaveModelo(item) {
  const nombre = (item.nombre || '').trim().toLowerCase();
  const categoriaId = String(item.categoriaId ?? item.categoria_id ?? '');
  const generoId = String(item.generoId ?? item.genero_id ?? '');
  return `${nombre}|${categoriaId}|${generoId}`;
}

function normalizarVariante(prenda, v) {
  const fotos = Array.isArray(v.fotos)
    ? [...v.fotos]
        .sort((a, b) => (a.orden ?? 1) - (b.orden ?? 1))
        .map((f) => f.url)
        .filter(Boolean)
    : [];

  const precio = Number(prenda.precio) || 0;
  const precioAnterior = prenda.precio_anterior != null ? Number(prenda.precio_anterior) : null;
  const categoriaTalles = Array.isArray(prenda.categoria_talles) ? prenda.categoria_talles : [];
  const talleBase = prenda.talle || categoriaTalles[0] || 'Único';

  const item = {
    id: v.id ? `${prenda.id}-${v.id}` : `${prenda.id}-${v.color || 'unico'}`,
    varianteId: v.id ?? null,
    prendaId: prenda.id,
    modeloId: prenda.id,
    codigo: prenda.codigo || '',
    nombre: prenda.nombre || '',
    descripcion: prenda.descripcion || '',
    categoriaId: String(prenda.categoria_id ?? ''),
    categoriaNombre: prenda.categoria_nombre || '',
    categoriaSlug: prenda.categoria_slug || '',
    categoriaTalles,
    generoId: prenda.genero_id ?? null,
    generoNombre: prenda.genero_nombre || '',
    talleBase,
    colorNombre: v.color || 'Único',
    stock: Number(v.stock ?? 0),
    precio,
    precioAnterior,
    enOferta: precioAnterior != null && precioAnterior > precio,
    deTemporada: Boolean(prenda.temporada),
    marca: (prenda.marca || '').trim(),
    temporada: prenda.temporada || '',
    imagenes: fotos,
    imagen: fotos[0] || '',
    activo: Boolean(prenda.activa) && (v.activa ?? true),
  };

  item.modeloClave = construirClaveModelo(item);
  return item;
}

export async function obtenerCategorias({ soloActivas = true } = {}) {
  const qs = soloActivas ? '?soloActivas=true' : '?soloActivas=false';
  const data = await requestJson(`/categorias${qs}`);
  return (Array.isArray(data) ? data : []).map((c) => ({
    ...c,
    id: String(c.id),
    listaTalles: Array.isArray(c.lista_talles) ? c.lista_talles : ['Único'],
  }));
}

export async function obtenerProductos(filtros = {}) {
  const params = new URLSearchParams();
  params.set('soloActivas', filtros.soloActivas === false ? 'false' : 'true');
  if (filtros.categoriaId) params.set('categoria_id', filtros.categoriaId);
  if (filtros.generoId) params.set('genero_id', filtros.generoId);
  if (filtros.q) params.set('q', filtros.q.trim());

  const prendas = await requestJson(`/prendas?${params.toString()}`);

  return (Array.isArray(prendas) ? prendas : []).flatMap((p) => {
    const variantes =
      Array.isArray(p.variantes) && p.variantes.length > 0
        ? p.variantes
        : [{ id: null, color: 'Único', stock: 0, activa: p.activa, fotos: [] }];

    return variantes.map((v) => normalizarVariante(p, v));
  });
}

export function obtenerHermanosModelo(productos, item) {
  if (!item) return [];
  const clave = item.modeloClave || construirClaveModelo(item);
  return productos.filter((p) => p.activo && (p.modeloClave || construirClaveModelo(p)) === clave);
}

export function agruparPorModelo(productos) {
  const vistos = new Set();
  return productos.filter((p) => {
    if (!p.activo) return false;
    const clave = p.modeloClave || construirClaveModelo(p);
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}