const CARRITO_KEY = 'ropa_carrito_wa_v1';

export function obtenerCarrito() {
  try {
    return JSON.parse(localStorage.getItem(CARRITO_KEY) || '[]');
  } catch {
    return [];
  }
}

export function guardarCarrito(items) {
  localStorage.setItem(CARRITO_KEY, JSON.stringify(items));
  return items;
}

export function agregarItemCarrito(item) {
  const items = obtenerCarrito();
  const idx = items.findIndex(
    (x) => x.productoId === item.productoId && x.talle === item.talle
  );
  if (idx >= 0) {
    items[idx].cantidad += item.cantidad || 1;
  } else {
    items.push({ ...item, cantidad: item.cantidad || 1 });
  }
  return guardarCarrito(items);
}

export function generarLinkWhatsapp(telefono, items, nombreCliente = '') {
  const lineas = items.map(
    (x) =>
      `• ${x.cantidad}x ${x.nombre} — Color: ${x.color} — Talle: ${x.talle} ($${(x.precio * x.cantidad).toLocaleString('es-AR')})`
  );
  const total = items.reduce((acc, x) => acc + x.precio * x.cantidad, 0);
  const texto = [
    `¡Hola! ${nombreCliente ? `Soy ${nombreCliente}. ` : ''}Quiero pedir:`,
    ...lineas,
    `Total estimado: $${total.toLocaleString('es-AR')}`,
  ].join('\n');

  return `https://wa.me/${telefono}?text=${encodeURIComponent(texto)}`;
}