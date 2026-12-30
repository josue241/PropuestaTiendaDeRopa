import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CarruselProductos from '../components/CarruselProductos';
import ProductoModal from '../components/ProductoModal';
import {
  obtenerCategorias,
  obtenerProductos,
} from '../services/catalogoService';
import {
  obtenerCategoriasMasCompradas,
  obtenerDeTemporada,
  obtenerEnOferta,
  obtenerParaVos,
  registrarInteresCategoria,
} from '../services/seccionesService';
import { agregarItemCarrito } from '../services/carritoWhatsappService';

export default function HomePage() {
  const navigate = useNavigate();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [productoModal, setProductoModal] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    Promise.all([obtenerProductos(), obtenerCategorias()])
      .then(([prods, cats]) => {
        if (!activo) return;
        setProductos(prods);
        setCategorias(cats);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, []);

  const ofertas = useMemo(() => obtenerEnOferta(productos, true), [productos]);
  const temporada = useMemo(() => obtenerDeTemporada(productos, true), [productos]);
  const topCategorias = useMemo(
    () => obtenerCategoriasMasCompradas(categorias, 4),
    [categorias]
  );
  const paraVos = useMemo(
    () => obtenerParaVos(productos, categorias, 6),
    [productos, categorias]
  );

  const handleAgregarAlCarrito = (item) => {
    agregarItemCarrito(item);
    window.dispatchEvent(new Event('carrito-actualizado'));
  };

  if (cargando) {
    return <p className="home-shell px-3">Cargando catálogo...</p>;
  }

  return (
    <div className="home-shell">
      <section id="sec-ofertas" className="home-bloque">
        <CarruselProductos
          titulo="En oferta"
          productos={ofertas}
          onSeleccionar={setProductoModal}
        />
      </section>

      <section id="sec-temporada" className="home-bloque">
        <CarruselProductos
          titulo="De temporada"
          productos={temporada}
          onSeleccionar={setProductoModal}
        />
      </section>

      <section className="home-bloque-panel">
        <div className="home-bloque-head">
          <h2>Categorías más compradas</h2>
          <Link to="/catalogo">Explorar</Link>
        </div>
        <div className="cats-grid">
          {topCategorias.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className="cat-card-btn"
              onClick={() => {
                registrarInteresCategoria(cat.id, 2);
                navigate(`/catalogo?categoria=${encodeURIComponent(cat.id)}`);
              }}
            >
              <strong>{cat.nombre}</strong>
              <small>{cat.ventas || 0} ventas</small>
            </button>
          ))}
        </div>
      </section>

      <section className="home-bloque">
        <CarruselProductos
          titulo="Recomendado para ti"
          productos={paraVos}
          onSeleccionar={setProductoModal}
        />
      </section>

      <ProductoModal
        productoInicial={productoModal}
        productos={productos}
        onCerrar={() => setProductoModal(null)}
        onAgregarAlCarrito={handleAgregarAlCarrito}
      />
    </div>
  );
}