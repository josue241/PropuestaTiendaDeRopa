import React, { useCallback, useEffect, useRef, useState } from 'react';

export default function CarruselProductos({ titulo, productos, onSeleccionar }) {
  const pistaRef = useRef(null);
  const [puedeIzq, setPuedeIzq] = useState(false);
  const [puedeDer, setPuedeDer] = useState(false);

  const actualizarFlechas = useCallback(() => {
    const el = pistaRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setPuedeIzq(el.scrollLeft > 8);
    setPuedeDer(maxScroll > 8 && el.scrollLeft < maxScroll - 8);
  }, []);

  useEffect(() => {
    actualizarFlechas();
    window.addEventListener('resize', actualizarFlechas);
    return () => window.removeEventListener('resize', actualizarFlechas);
  }, [actualizarFlechas, productos]);

  if (!productos?.length) return null;

  const mover = (dir) => {
    const el = pistaRef.current;
    if (!el) return;
    const paso = Math.max(220, Math.round(el.clientWidth * 0.8));
    el.scrollBy({ left: dir * paso, behavior: 'smooth' });
  };

  return (
    <section className="carrusel-seccion">
      <h2 className="carrusel-titulo">{titulo}</h2>

      <div className="carrusel-wrap">
        {puedeIzq && (
          <button
            type="button"
            className="carrusel-flecha is-prev"
            onClick={() => mover(-1)}
            aria-label={`Anterior en ${titulo}`}
          >
            ‹
          </button>
        )}

        <div
          ref={pistaRef}
          className="carrusel-pista"
          onScroll={actualizarFlechas}
        >
          {productos.map((prod) => (
            <article
              key={prod.id}
              className="carrusel-card"
              onClick={() => onSeleccionar(prod)}
            >
              <div className="carrusel-img-wrap">
                <img src={prod.imagen} alt={prod.nombre} loading="lazy" />
                {prod.enOferta && <span className="badge-oferta">OFERTA</span>}
              </div>
              <div className="carrusel-info">
                <h3>{prod.nombre}</h3>
                <small className="color-texto">{prod.colorNombre}</small>
                <div className="carrusel-precios">
                  <span className="precio-actual">
                    ${prod.precio.toLocaleString('es-AR')}
                  </span>
                  {prod.precioAnterior && (
                    <span className="precio-anterior">
                      ${prod.precioAnterior.toLocaleString('es-AR')}
                    </span>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>

        {puedeDer && (
          <button
            type="button"
            className="carrusel-flecha is-next"
            onClick={() => mover(1)}
            aria-label={`Siguiente en ${titulo}`}
          >
            ›
          </button>
        )}
      </div>
    </section>
  );
}