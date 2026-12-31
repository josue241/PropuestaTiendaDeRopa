const CARRITO_KEY = 'ropa_carrito_wa_v1';

function normalizarItemCarrito(item, cantidadExtra = 1) {
  const color = item?.color ?? item?.colorNombre ?? 'Unico';
  const talle = item?.talle ?? item?.talleBase ?? 'Unico';
  const productoId = item?.productoId ?? item?.id ?? `${item?.prendaId ?? ''}-${color}-${talle}`;
  const varianteId = item?.varianteId ?? null;
  const precio = Number(item?.precio) || 0;
  const stock = Number.isFinite(Number(item?.stock)) ? Number(item?.stock) : null;
  const imagen =
    item?.imagen ||
    (Array.isArray(item?.imagenes) ? item.imagenes[0] : '') ||
    '/placeholder.png';

  const cant = Math.max(1, Number(item?.cantidad ?? cantidadExtra) || 1);

  return {
    id: item?.id ?? productoId,
    productoId,
    varianteId,
    prendaId: item?.prendaId ?? item?.modeloId ?? null,
    codigo: item?.codigo || '',
    nombre: item?.nombre || 'Prenda',
    color,
    colorNombre: color,
    talle,
    talleBase: talle,
    precio,
    stock,
    imagen,
    cantidad: cant,
  };
}

export function obtenerCarrito() {
  try {
    const raw = localStorage.getItem(CARRITO_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => normalizarItemCarrito(item, item.cantidad || 1));
  } catch {
    return [];
  }
}

export function guardarCarrito(items) {
  const lista = (Array.isArray(items) ? items : []).map((item) =>
    normalizarItemCarrito(item, item.cantidad || 1)
  );
  try {
    localStorage.setItem(CARRITO_KEY, JSON.stringify(lista));
  } catch {
    // ignora si localStorage no esta disponible
  }
  return lista;
}

export function agregarItemCarrito(item, cantidad = 1) {
  const actual = obtenerCarrito();
  const entrante = normalizarItemCarrito(item, cantidad);

  const idx = actual.findIndex(
    (x) =>
      String(x.productoId) === String(entrante.productoId) &&
      String(x.talle) === String(entrante.talle) &&
      String(x.color) === String(entrante.color)
  );

  if (idx >= 0) {
    const existente = actual[idx];
    const suma = (Number(existente.cantidad) || 1) + (Number(cantidad) || 1);
    const tope =
      Number.isFinite(Number(entrante.stock)) && Number(entrante.stock) > 0
        ? Number(entrante.stock)
        : Infinity;
    actual[idx] = {
      ...existente,
      ...entrante,
      cantidad: Math.min(tope, suma),
    };
  } else {
    actual.push(entrante);
  }

  return guardarCarrito(actual);
}

export function generarLinkWhatsapp(telefono, items = [], nombreCliente = '') {
  
  telefono=2665262315;

  const limpioTel = String(telefono || '').replace(/\D/g, '');
  const lista = Array.isArray(items) ? items : [];

  const lineas = lista.map((raw) => {
    const x = normalizarItemCarrito(raw, raw.cantidad || 1);
    const subtotal = x.precio * x.cantidad;
    return `- ${x.cantidad}x ${x.nombre} — Color: ${x.color} — Talle: ${x.talle} ($${subtotal.toLocaleString('es-AR')})`;
  });

  const total = lista.reduce(
    (acc, raw) => acc + (Number(raw.precio) || 0) * (Number(raw.cantidad) || 1),
    0
  );

  const saludo = nombreCliente
    ? `Hola! Soy ${nombreCliente}. Quiero pedir:`
    : 'Hola! Quiero pedir:';

  const mensaje = [
    saludo,
    ...lineas,
    `Total estimado: $${total.toLocaleString('es-AR')}`,
  ].join('\n');

  return `https://wa.me/${limpioTel}?text=${encodeURIComponent(mensaje)}`;
}
export function obtenerCantidadEnCarrito(item) {
  const actual = obtenerCarrito();
  const productoId = item?.productoId ?? item?.id ?? '';
  const talle = item?.talle ?? item?.talleBase ?? 'Unico';
  const color = item?.color ?? item?.colorNombre ?? 'Unico';

  const encontrado = actual.find(
    (x) =>
      String(x.productoId) === String(productoId) &&
      String(x.talle) === String(talle) &&
      String(x.color) === String(color)
  );

  return encontrado ? Number(encontrado.cantidad) || 0 : 0;
}