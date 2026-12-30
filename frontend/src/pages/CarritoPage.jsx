import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  generarLinkWhatsapp,
  guardarCarrito,
  obtenerCarrito,
} from '../services/carritoWhatsappService';

const TELEFONO_TIENDA = '5492664000000';

export default function CarritoPage() {
  const [items, setItems] = useState(() => obtenerCarrito());
  const [nombreCliente, setNombreCliente] = useState('');

  useEffect(() => {
    const sync = () => setItems(obtenerCarrito());
    window.addEventListener('carrito-actualizado', sync);
    return () => window.removeEventListener('carrito-actualizado', sync);
  }, []);

  const actualizar = (next) => {
    setItems(guardarCarrito(next));
    window.dispatchEvent(new Event('carrito-actualizado'));
  };

  const cambiarCantidad = (productoId, talle, delta) => {
    const next = items
      .map((x) =>
        x.productoId === productoId && x.talle === talle
          ? { ...x, cantidad: x.cantidad + delta }
          : x
      )
      .filter((x) => x.cantidad > 0);
    actualizar(next);
  };

  const total = items.reduce((acc, x) => acc + x.precio * x.cantidad, 0);

  return (
    <div style={{ padding: '1rem', maxWidth: 680, margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.35rem', margin: '0 0 1rem' }}>Pedido por WhatsApp</h1>

      {items.length === 0 ? (
        <div style={{ background: '#f9fafb', padding: '1.5rem', borderRadius: 12, textAlign: 'center' }}>
          <p style={{ margin: '0 0 0.75rem' }}>Tu carrito está vacío.</p>
          <Link to="/catalogo">Ir al catálogo</Link>
        </div>
      ) : (
        <>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {items.map((item) => (
              <div
                key={`${item.productoId}-${item.talle}`}
                style={{
                  display: 'flex',
                  gap: '0.75rem',
                  alignItems: 'center',
                  border: '1px solid #e5e7eb',
                  borderRadius: 12,
                  padding: '0.65rem',
                  background: '#fff',
                }}
              >
                <img src={item.imagen} alt={item.nombre} style={{ width: 64, height: 78, objectFit: 'cover', borderRadius: 8 }} />
                <div style={{ flex: 1 }}>
                  <strong>{item.nombre}</strong>
                  <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                    {item.color} · Talle {item.talle}
                  </div>
                  <div style={{ fontWeight: 700 }}>${(item.precio * item.cantidad).toLocaleString('es-AR')}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button type="button" onClick={() => cambiarCantidad(item.productoId, item.talle, -1)}>-</button>
                  <span>{item.cantidad}</span>
                  <button type="button" onClick={() => cambiarCantidad(item.productoId, item.talle, 1)}>+</button>
                </div>
              </div>
            ))}
          </div>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', marginTop: '1rem', fontSize: '0.9rem' }}>
            Tu nombre (opcional)
            <input
              type="text"
              value={nombreCliente}
              onChange={(e) => setNombreCliente(e.target.value)}
              placeholder="Ej. Lucas"
              style={{ padding: '0.6rem', borderRadius: 10, border: '1px solid #d1d5db' }}
            />
          </label>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: '1.1rem', margin: '1rem 0' }}>
            <span>Total estimado</span>
            <span>${total.toLocaleString('es-AR')}</span>
          </div>

          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <a
              href={generarLinkWhatsapp(TELEFONO_TIENDA, items, nombreCliente.trim())}
              target="_blank"
              rel="noreferrer"
              style={{
                flex: 1,
                textAlign: 'center',
                padding: '0.85rem',
                borderRadius: 10,
                background: '#25D366',
                color: '#0b2e18',
                fontWeight: 800,
                textDecoration: 'none',
              }}
            >
              Enviar pedido por WhatsApp
            </a>
            <button
              type="button"
              onClick={() => actualizar([])}
              style={{ padding: '0.85rem 1rem', borderRadius: 10, border: '1px solid #d1d5db', background: '#fff' }}
            >
              Vaciar
            </button>
          </div>
        </>
      )}
    </div>
  );
}