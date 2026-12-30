const INTERESES_KEY = 'ropa_intereses_v1';

export function registrarInteresCategoria(categoriaId, puntos = 1) {
  if (!categoriaId) return;
  const raw = localStorage.getItem(INTERESES_KEY);
  const intereses = raw ? JSON.parse(raw) : {};
  intereses[categoriaId] = (intereses[categoriaId] || 0) + puntos;
  localStorage.setItem(INTERESES_KEY, JSON.stringify(intereses));
}

export function obtenerEnOferta(productos, agrupar = true) {
  const base = productos.filter((p) => p.activo && p.enOferta);
  return agrupar ? dedupModelo(base) : base;
}

export function obtenerDeTemporada(productos, agrupar = true) {
  const base = productos.filter((p) => p.activo && p.deTemporada);
  return agrupar ? dedupModelo(base) : base;
}

export function obtenerCategoriasMasCompradas(categorias, limite = 4) {
  return [...categorias].sort((a, b) => (b.ventas || 0) - (a.ventas || 0)).slice(0, limite);
}

export function obtenerParaVos(productos, categorias, limite = 6) {
  const raw = localStorage.getItem(INTERESES_KEY);
  const intereses = raw ? JSON.parse(raw) : {};
  const topIds = Object.entries(intereses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 2)
    .map(([id]) => id);

  const baseIds =
    topIds.length > 0
      ? topIds
      : obtenerCategoriasMasCompradas(categorias, 2).map((c) => c.id);

  const filtrados = productos.filter((p) => p.activo && baseIds.includes(p.categoriaId));
  return dedupModelo(filtrados.length > 0 ? filtrados : productos.filter((p) => p.activo)).slice(0, limite);
}

function dedupModelo(lista) {
  const vistos = new Set();
  return lista.filter((p) => {
    if (vistos.has(p.modeloId)) return false;
    vistos.add(p.modeloId);
    return true;
  });
}