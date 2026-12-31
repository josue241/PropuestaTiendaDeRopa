const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const INTERESES_KEY = 'ropa_intereses_v1';

function leerIntereses() {
  try {
    const raw = localStorage.getItem(INTERESES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function guardarIntereses(intereses) {
  try {
    localStorage.setItem(INTERESES_KEY, JSON.stringify(intereses));
  } catch {
    // ignora si localStorage no esta disponible
  }
}

export function registrarInteresCategoria(categoriaId, puntos = 1) {
  if (categoriaId === undefined || categoriaId === null || categoriaId === '') return {};
  const clave = String(categoriaId);
  const delta = Number(puntos) || 1;
  const intereses = leerIntereses();
  intereses[clave] = (Number(intereses[clave]) || 0) + delta;
  guardarIntereses(intereses);
  return intereses;
}

export function obtenerInteresesCategorias() {
  return leerIntereses();
}

function dedupModelo(lista) {
  const vistos = new Set();
  return lista.filter((p) => {
    const clave = String(p.modeloClave || p.modeloId || p.prendaId || p.id);
    if (vistos.has(clave)) return false;
    vistos.add(clave);
    return true;
  });
}

function filtrarOfertasLocal(productos, agrupar = true) {
  const base = (Array.isArray(productos) ? productos : []).filter((p) => p.activo && p.enOferta);
  return agrupar ? dedupModelo(base) : base;
}

function filtrarTemporadaLocal(productos, agrupar = true) {
  const base = (Array.isArray(productos) ? productos : []).filter((p) => p.activo && p.deTemporada);
  return agrupar ? dedupModelo(base) : base;
}

export async function obtenerEnOferta(productosFallback = [], agrupar = true) {
  try {
    const res = await fetch(`${API_URL}/prendas?soloActivas=true&enOferta=true`);
    if (!res.ok) throw new Error('Error al obtener ofertas');
    const data = await res.json();
    const lista = Array.isArray(data) ? data : [];
    const normalizados = lista.map((p) => ({
      ...p,
      categoriaId: String(p.categoriaId ?? p.categoria_id ?? ''),
      modeloId: p.modeloId ?? p.prendaId ?? p.id,
      activo: p.activo ?? p.activa ?? true,
      enOferta:
        p.enOferta ??
        (p.precio_anterior != null && Number(p.precio_anterior) > Number(p.precio)),
    }));
    const base = normalizados.filter((p) => p.activo && p.enOferta);
    if (base.length > 0) return agrupar ? dedupModelo(base) : base;
  } catch {
    // Fallback al array local
  }
  return filtrarOfertasLocal(productosFallback, agrupar);
}

export async function obtenerDeTemporada(productosFallback = [], agrupar = true) {
  try {
    const res = await fetch(`${API_URL}/prendas?soloActivas=true&soloTemporada=true`);
    if (!res.ok) throw new Error('Error al obtener temporada');
    const data = await res.json();
    const lista = Array.isArray(data) ? data : [];
    const normalizados = lista.map((p) => ({
      ...p,
      categoriaId: String(p.categoriaId ?? p.categoria_id ?? ''),
      modeloId: p.modeloId ?? p.prendaId ?? p.id,
      activo: p.activo ?? p.activa ?? true,
      deTemporada: p.deTemporada ?? Boolean(p.temporada),
    }));
    const base = normalizados.filter((p) => p.activo && p.deTemporada);
    if (base.length > 0) return agrupar ? dedupModelo(base) : base;
  } catch {
    // Fallback al array local
  }
  return filtrarTemporadaLocal(productosFallback, agrupar);
}

export function obtenerCategoriasMasCompradas(categorias = [], limite = 4) {
  return [...(Array.isArray(categorias) ? categorias : [])]
    .sort((a, b) => (Number(b.ventas) || 0) - (Number(a.ventas) || 0))
    .slice(0, limite);
}

export function obtenerParaVos(productos = [], categorias = [], limite = 6) {
  const activos = (Array.isArray(productos) ? productos : []).filter((p) => p.activo);
  if (activos.length === 0) return [];

  const intereses = leerIntereses();
  const topIds = Object.entries(intereses)
    .filter(([, pts]) => Number(pts) > 0)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .slice(0, 2)
    .map(([id]) => String(id));

  const baseIds =
    topIds.length > 0
      ? topIds
      : obtenerCategoriasMasCompradas(categorias, 2).map((c) => String(c.id));

  const filtrados =
    baseIds.length > 0
      ? activos.filter((p) => baseIds.includes(String(p.categoriaId)))
      : activos;

  return dedupModelo(filtrados.length > 0 ? filtrados : activos).slice(0, limite);
}