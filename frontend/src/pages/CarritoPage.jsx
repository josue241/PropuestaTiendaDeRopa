import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import FotoPrenda from '../components/FotoPrenda';
import {
  generarLinkWhatsapp,
  guardarCarrito,
  obtenerCarrito,
} from '../services/carritoWhatsappService';

const TELEFONO_TIENDA = import.meta.env.VITE_WA_TELEFONO || '5492664000000';

function claveItem(item) {
  const id = item.productoId ?? item.varianteId ?? item.id ?? '';
  const talle = item.talle ?? item.talleBase ?? 'Unico';
  const color = item.color ?? item.colorNombre ?? 'Unico';
  return `${id}|${talle}|${color}`;
}

function obtenerStockMaximo(item) {
  const raw = item?.stock;
  if (raw === null || raw === undefined || raw === '') return Infinity;
  const num = Number(raw);
  return Number.isFinite(num) && num >= 0 ? num : Infinity;
}

export default function CarritoPage() {
  const [items, setItems] = useState(() => obtenerCarrito());
  const [nombreCliente, setNombreCliente] = useState('');

  useEffect(() => {
    const sync = () => setItems(obtenerCarrito());
    window.addEventListener('carrito-actualizado', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('carrito-actualizado', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const actualizar = (next) => {
    const guardados = guardarCarrito(next);
    setItems(Array.isArray(guardados) ? guardados : next);
    window.dispatchEvent(new Event('carrito-actualizado'));
  };

  const cambiarCantidad = (clave, delta) => {
    const next = items
      .map((item) => {
        if (claveItem(item) !== clave) return item;
        const maxStock = obtenerStockMaximo(item);
        const actualCant = Number(item.cantidad) || 1;
        const nuevaCant = Math.min(maxStock, actualCant + delta);
        return { ...item, cantidad: nuevaCant };
      })
      .filter((item) => (Number(item.cantidad) || 0) > 0);
    actualizar(next);
  };

  const eliminarItem = (clave) => {
    actualizar(items.filter((item) => claveItem(item) !== clave));
  };

  const totalUnidades = useMemo(
    () => items.reduce((acc, x) => acc + (Number(x.cantidad) || 0), 0),
    [items]
  );

  const total = useMemo(
    () =>
      items.reduce(
        (acc, x) => acc + (Number(x.precio) || 0) * (Number(x.cantidad) || 0),
        0
      ),
    [items]
  );

  const linkWhatsapp = useMemo(
    () => generarLinkWhatsapp(TELEFONO_TIENDA, items, nombreCliente.trim()),
    [items, nombreCliente]
  );

  return (
    <div className="page-shell carrito-shell">
      <style>{`
        .carrito-shell {
          max-width: 720px;
          padding-inline: 0.9rem;
        }
        .carrito-head {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }
        .carrito-head h1 {
          font-size: 1.3rem;
          margin: 0;
        }
        .carrito-lista {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }
        .carrito-item {
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
          border: 1px solid var(--line);
          border-radius: var(--radius-md);
          padding: 0.8rem;
          background: var(--surface);
        }
        .carrito-item-top {
          display: flex;
          gap: 0.75rem;
          align-items: flex-start;
        }
        .carrito-item-thumb {
          width: 66px;
          flex-shrink: 0;
          border-radius: 10px;
        }
        .carrito-item-info {
          flex: 1;
          min-width: 0;
        }
        .carrito-item-info strong {
          display: block;
          font-size: 0.96rem;
          line-height: 1.25;
        }
        .carrito-item-meta {
          font-size: 0.83rem;
          color: var(--muted);
          margin-top: 0.25rem;
        }
        .carrito-item-stock {
          font-size: 0.78rem;
          color: var(--muted);
          margin-top: 0.2rem;
        }
        .carrito-item-precio {
          font-weight: 800;
          font-size: 0.98rem;
          margin-top: 0.35rem;
        }
        .carrito-item-controles {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 0.5rem;
          padding-top: 0.55rem;
          border-top: 1px solid var(--line);
        }
        .carrito-qty {
          display: inline-flex;
          align-items: center;
          gap: 0.35rem;
        }
        .carrito-qty button {
          width: 34px;
          height: 34px;
          border-radius: 9px;
          border: 1px solid var(--line);
          background: var(--surface);
          color: var(--ink);
          font-weight: 700;
          cursor: pointer;
        }
        .carrito-qty button:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .carrito-qty span {
          min-width: 26px;
          text-align: center;
          font-weight: 700;
          font-size: 0.92rem;
        }
        .carrito-quitar {
          padding: 0.42rem 0.75rem;
          border-radius: 9px;
          border: 1px solid var(--line);
          background: var(--surface-soft);
          color: var(--ink);
          font-size: 0.84rem;
          font-weight: 600;
          cursor: pointer;
        }
        .carrito-nombre {
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
          margin-top: 1.1rem;
          font-size: 0.9rem;
          font-weight: 600;
        }
        .carrito-nombre input {
          width: 100%;
          padding: 0.7rem 0.85rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--line);
          background: var(--surface);
          font-size: 0.95rem;
        }
        .carrito-total {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          font-weight: 800;
          font-size: 1.12rem;
          margin: 1.1rem 0;
          padding-top: 0.8rem;
          border-top: 1px solid var(--line);
        }
        .carrito-acciones {
          display: flex;
          flex-direction: column;
          gap: 0.6rem;
        }
        .carrito-wa {
          display: block;
          width: 100%;
          text-align: center;
          padding: 0.9rem 1rem;
          border-radius: var(--radius-sm);
          background: var(--wa);
          color: var(--wa-ink);
          font-weight: 800;
          font-size: 0.96rem;
          text-decoration: none;
        }
        .carrito-vaciar {
          width: 100%;
          padding: 0.8rem 1rem;
          border-radius: var(--radius-sm);
          border: 1px solid var(--line);
          background: var(--surface);
          color: var(--ink);
          font-weight: 600;
          font-size: 0.92rem;
          cursor: pointer;
        }
        @media (min-width: 640px) {
          .carrito-item {
            flex-direction: row;
            align-items: center;
          }
          .carrito-item-controles {
            border-top: 0;
            padding-top: 0;
            flex-shrink: 0;
          }
          .carrito-acciones {
            flex-direction: row;
          }
          .carrito-wa {
            flex: 1;
          }
          .carrito-vaciar {
            width: auto;
            padding-inline: 1.2rem;
          }
        }
      `}</style>

      <div className="carrito-head">
        <h1>Ver carrito</h1>
        <span style={{ fontSize: '0.88rem', color: 'var(--muted)' }}>
          {totalUnidades} {totalUnidades === 1 ? 'prenda' : 'prendas'}
        </span>
      </div>

      {items.length === 0 ? (
        <div
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--line)',
            padding: '2rem 1.25rem',
            borderRadius: 'var(--radius-md)',
            textAlign: 'center',
          }}
        >
          <p style={{ margin: '0 0 0.9rem', color: 'var(--muted)' }}>
            Tu carrito esta vacio.
          </p>
          <Link
            to="/catalogo"
            style={{
              display: 'inline-block',
              padding: '0.65rem 1.15rem',
              borderRadius: 'var(--radius-sm)',
              background: 'var(--ink)',
              color: '#fff',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            Ir al catalogo
          </Link>
        </div>
      ) : (
        <>
          <div className="carrito-lista">
            {items.map((item) => {
              const clave = claveItem(item);
              const color = item.color ?? item.colorNombre ?? 'Unico';
              const talle = item.talle ?? item.talleBase ?? 'Unico';
              const precio = Number(item.precio) || 0;
              const cantidad = Number(item.cantidad) || 1;
              const maxStock = obtenerStockMaximo(item);
              const tieneTope = Number.isFinite(maxStock);
              const alcanzoTope = tieneTope && cantidad >= maxStock;

              return (
                <article key={clave} className="carrito-item">
                  <div className="carrito-item-top">
                    <FotoPrenda
                      src={item.imagen}
                      alt={item.nombre}
                      ratio="4 / 5"
                      className="carrito-item-thumb"
                    />
                    <div className="carrito-item-info">
                      <strong>{item.nombre}</strong>
                      <div className="carrito-item-meta">
                        {color} · Talle {talle}
                      </div>
                      {tieneTope && (
                        <div className="carrito-item-stock">
                          Stock max: {maxStock}
                        </div>
                      )}
                      <div className="carrito-item-precio">
                        ${(precio * cantidad).toLocaleString('es-AR')}
                      </div>
                    </div>
                  </div>

                  <div className="carrito-item-controles">
                    <div className="carrito-qty">
                      <button
                        type="button"
                        aria-label="Restar unidad"
                        onClick={() => cambiarCantidad(clave, -1)}
                      >
                        -
                      </button>
                      <span>{cantidad}</span>
                      <button
                        type="button"
                        aria-label="Sumar unidad"
                        disabled={alcanzoTope}
                        onClick={() => cambiarCantidad(clave, 1)}
                      >
                        +
                      </button>
                    </div>
                    <button
                      type="button"
                      className="carrito-quitar"
                      onClick={() => eliminarItem(clave)}
                    >
                      Quitar
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <label className="carrito-nombre">
            Tu nombre (opcional)
            <input
              type="text"
              value={nombreCliente}
              onChange={(e) => setNombreCliente(e.target.value)}
              placeholder="Ej. Lucas"
            />
          </label>

          <div className="carrito-total">
            <span>Total estimado</span>
            <span>${total.toLocaleString('es-AR')}</span>
          </div>

          <div className="carrito-acciones">
            <a
              href={linkWhatsapp}
              target="_blank"
              rel="noreferrer"
              className="carrito-wa"
            >
              Enviar pedido por WhatsApp
            </a>
            <button
              type="button"
              className="carrito-vaciar"
              onClick={() => actualizar([])}
            >
              Vaciar carrito
            </button>
          </div>
        </>
      )}
    </div>
  );
}