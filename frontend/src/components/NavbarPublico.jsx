import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { obtenerCarrito } from '../services/carritoWhatsappService';

export  function NavbarPublico({ nombreTienda = 'TIENDA' }) {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cantidadCarrito, setCantidadCarrito] = useState(() =>
    obtenerCarrito().reduce((acc, item) => acc + (item.cantidad || 1), 0)
  );

  useEffect(() => {
    const actualizar = () => {
      const total = obtenerCarrito().reduce((acc, item) => acc + (item.cantidad || 1), 0);
      setCantidadCarrito(total);
    };
    window.addEventListener('carrito-actualizado', actualizar);
    window.addEventListener('storage', actualizar);
    return () => {
      window.removeEventListener('carrito-actualizado', actualizar);
      window.removeEventListener('storage', actualizar);
    };
  }, []);

  const irASeccion = (idSeccion) => {
    setMenuAbierto(false);
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById(idSeccion);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 60);
  };

  return (
    <header className="nav-pub-header">
      <div className="nav-pub-top">
        <Link
          to="/"
          className="nav-pub-brand d-inline-flex align-items-center gap-2 text-decoration-none"
          onClick={() => setMenuAbierto(false)}
        >
          {/* Loguito de tienda */}
          <span
            className="d-inline-flex align-items-center justify-content-center rounded-3 bg-dark text-white"
            style={{ width: 32, height: 32 }}
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 9l1.5-5h15L21 9" />
              <path d="M5 9v11h14V9" />
              <path d="M9 20v-6h6v6" />
            </svg>
          </span>
          <span>{nombreTienda}</span>
        </Link>

        <div className="nav-pub-actions">
          {/* Botón redondo verde estilo WhatsApp con carrito blanco */}
          <Link
            to="/carrito"
            className="btn-wa-circle position-relative text-decoration-none"
            aria-label="Ver pedido por WhatsApp"
            onClick={() => setMenuAbierto(false)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="9" cy="20" r="1.5" fill="currentColor" stroke="none" />
              <circle cx="18" cy="20" r="1.5" fill="currentColor" stroke="none" />
              <path d="M3 4h2l2.2 11.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 1.9-1.4L22 7H6.2" />
            </svg>
            {cantidadCarrito > 0 && (
              <span className="nav-pub-badge position-absolute top-0 start-100 translate-middle">
                {cantidadCarrito}
              </span>
            )}
          </Link>

          <button
            type="button"
            className="nav-pub-burger"
            onClick={() => setMenuAbierto((prev) => !prev)}
            aria-expanded={menuAbierto}
            aria-label="Abrir menú"
          >
            {menuAbierto ? '✕' : '☰'}
          </button>
        </div>
      </div>

      <nav className={`nav-pub-links ${menuAbierto ? 'is-open' : ''}`}>
        <NavLink to="/" end onClick={() => setMenuAbierto(false)}>
          Inicio
        </NavLink>
        <NavLink to="/catalogo" onClick={() => setMenuAbierto(false)}>
          Catálogo
        </NavLink>
        <button type="button" onClick={() => irASeccion('sec-ofertas')}>
          Ofertas
        </button>
        <button type="button" onClick={() => irASeccion('sec-temporada')}>
          Temporada
        </button>
        <NavLink to="/contacto" onClick={() => setMenuAbierto(false)}>
          Contacto
        </NavLink>
        <NavLink to="/admin/productos" onClick={() => setMenuAbierto(false)}>
          Panel
        </NavLink>
      </nav>
    </header>
  );
}
export default NavbarPublico;