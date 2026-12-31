import { useEffect, useState } from 'react';
import { manejarErrorImagen, resolverUrlImagen } from '../utils/imagenSegura';

export default function FotoPrenda({
  src,
  alt = 'Prenda',
  className = '',
  style = {},
  ratio = '4 / 5',
}) {
  const urlFinal = resolverUrlImagen(src);
  const [imgSrc, setImgSrc] = useState(urlFinal);

  useEffect(() => {
    setImgSrc(urlFinal);
  }, [urlFinal]);

  return (
    <div
      className={`foto-prenda-box is-loaded ${className}`}
      style={{ aspectRatio: ratio, ...style }}
    >
      <img
        src={imgSrc}
        alt={alt}
        loading="eager"
        decoding="async"
        onError={(e) => {
          manejarErrorImagen(e);
          if (e.currentTarget.src !== imgSrc) {
            setImgSrc(e.currentTarget.src);
          }
        }}
      />
    </div>
  );
}