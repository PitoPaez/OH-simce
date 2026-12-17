import { porcentaje } from './datos.js';

// Un número que importa, con su explicación corta.
export function Ficha({ titulo, valor, detalle }) {
  return (
    <div className="ficha">
      <span className="ficha__titulo">{titulo}</span>
      <span className="ficha__valor">{valor}</span>
      {detalle && <span className="ficha__detalle">{detalle}</span>}
    </div>
  );
}

// Barra de 0 a 100 en un solo tono, con el valor escrito al lado (no depende del color).
export function Medidor({ valor, detalle }) {
  return (
    <span className="medidor" title={detalle}>
      <span className="medidor__pista" aria-hidden="true">
        {valor > 0 && <span className="medidor__relleno" style={{ width: `${Math.max(valor, 3)}%` }} />}
      </span>
      <span className="medidor__valor">{porcentaje(valor)}</span>
    </span>
  );
}

export function EstadoCarga({ cargando, error, onReintentar, children }) {
  if (cargando) return <p className="estado-carga">Cargando…</p>;
  if (error) {
    return (
      <div className="mensaje mensaje--error estado-carga" role="alert">
        <p>{error.message}</p>
        {onReintentar && (
          <button type="button" className="boton boton--suave" onClick={onReintentar}>
            Reintentar
          </button>
        )}
      </div>
    );
  }
  return children;
}

// Todo / últimos 30 días / últimos 7 días.
export function FiltroPeriodo({ dias, onCambiar }) {
  const opciones = [
    { valor: null, texto: 'Todo' },
    { valor: 30, texto: 'Últimos 30 días' },
    { valor: 7, texto: 'Últimos 7 días' },
  ];
  return (
    <div className="segmentado" role="group" aria-label="Período">
      {opciones.map((o) => (
        <button
          key={o.texto}
          type="button"
          className={`segmentado__opcion${dias === o.valor ? ' segmentado__opcion--activa' : ''}`}
          aria-pressed={dias === o.valor}
          onClick={() => onCambiar(o.valor)}
        >
          {o.texto}
        </button>
      ))}
    </div>
  );
}
