import { useEffect, useMemo, useState } from 'react';
import CarruselProductos from '../components/CarruselProductos';
import ProductoModal from '../components/ProductoModal';
import {
  obtenerCategorias,
  obtenerProductos,
} from '../services/catalogoService';
import {
  obtenerDeTemporada,
  obtenerEnOferta,
  obtenerParaVos,
} from '../services/seccionesService';
import { agregarItemCarrito } from '../services/carritoWhatsappService';

export default function HomePage() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [ofertas, setOfertas] = useState([]);
  const [temporada, setTemporada] = useState([]);
  const [productoModal, setProductoModal] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError('');

    Promise.all([obtenerProductos(), obtenerCategorias()])
      .then(async ([prods, cats]) => {
        if (!activo) return;
        setProductos(prods);
        setCategorias(cats);

        const [ofertasRes, temporadaRes] = await Promise.all([
          obtenerEnOferta(prods, true),
          obtenerDeTemporada(prods, true),
        ]);
        if (!activo) return;
        setOfertas(Array.isArray(ofertasRes) ? ofertasRes : []);
        setTemporada(Array.isArray(temporadaRes) ? temporadaRes : []);
      })
      .catch((err) => {
        if (!activo) return;
        setError(err?.message || 'No se pudo cargar el catalogo');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  const paraVos = useMemo(
    () => obtenerParaVos(productos, categorias, 6),
    [productos, categorias]
  );

  const handleAgregarAlCarrito = (item, cantidad = 1) => {
    const cant = Math.max(1, Number(cantidad) || 1);
    for (let i = 0; i < cant; i += 1) {
      agregarItemCarrito(item);
    }
    window.dispatchEvent(new Event('carrito-actualizado'));
  };

  if (cargando) {
    return <p className="home-shell px-3">Cargando catalogo...</p>;
  }

  if (error && productos.length === 0) {
    return <p className="home-shell px-3 text-danger">{error}</p>;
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

      <section className="home-bloque">
        <CarruselProductos
          titulo="Recomendado para ti"
          productos={paraVos}
          onSeleccionar={setProductoModal}
        />
      </section>

      <ProductoModal
        producto={productoModal}
        productos={productos}
        onClose={() => setProductoModal(null)}
        onAgregarCarrito={handleAgregarAlCarrito}
      />
    </div>
  );
}