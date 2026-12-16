import fondo from '../../../assets/images/boceto/fondo-boceto-base.jpeg';
import mascaraCascada from '../../../assets/images/boceto/mascara-cascada.png';
import mascaraLago from '../../../assets/images/boceto/mascara-lago.png';
import mascaraRio from '../../../assets/images/boceto/mascara-rio.png';
import ruidoCascada from '../../../assets/images/boceto/ruido-cascada.png';
import ruidoLago from '../../../assets/images/boceto/ruido-lago.png';
import ruidoRio from '../../../assets/images/boceto/ruido-rio.png';

// El agua del boceto corre: se toma la misma ilustración, se ondula con un ruido que avanza
// en la dirección del agua y se muestra solo donde hay agua (máscaras sacadas del color del agua;
// no incluyen piedras, nenúfares ni a los niños). Coordenadas de la imagen (1344 × 756).
//
// Cada textura de ruido se repite sola cada "avance": se desliza de "desde" a "hasta" y vuelve
// a empezar sin que se note el salto.
const ZONAS = [
  {
    id: 'lago',
    caja: [160, 488, 520, 104],
    mascara: mascaraLago,
    ruido: ruidoLago,
    tamano: [576, 104],
    desde: [104, 488],
    hasta: [160, 488], // se mece despacio hacia el lado
    duracion: '11s',
    fuerza: 3,
  },
  {
    id: 'rio',
    caja: [295, 392, 180, 71],
    mascara: mascaraRio,
    ruido: ruidoRio,
    tamano: [214, 105],
    desde: [295, 358],
    hasta: [261, 392], // baja hacia la cascada
    duracion: '2.8s',
    fuerza: 3.2,
  },
  {
    id: 'cascada',
    caja: [336, 458, 112, 48],
    mascara: mascaraCascada,
    ruido: ruidoCascada,
    tamano: [112, 92],
    desde: [336, 414],
    hasta: [336, 458], // cae
    duracion: '0.8s',
    fuerza: 4,
  },
];

// Destellos de sol sobre el agua y ondas donde cae la cascada.
const DESTELLOS = [
  [262, 521, 0],
  [330, 533, 1.3],
  [452, 513, 0.6],
  [503, 548, 2.1],
  [562, 536, 0.9],
  [612, 531, 2.6],
  [228, 532, 1.8],
  [408, 432, 0.4],
  [362, 446, 1.6],
];
const ONDAS = [0, 1.1, 2.2];

export default function AguaBoceto({ quieto }) {
  if (quieto) return null;

  return (
    <g className="boceto__agua">
      <defs>
        {ZONAS.map(({ id, caja: [x, y, ancho, alto], mascara, ruido, tamano, desde, hasta, duracion, fuerza }) => (
          <g key={id}>
            <filter
              id={`boceto-agua-${id}`}
              filterUnits="userSpaceOnUse"
              primitiveUnits="userSpaceOnUse"
              x={x}
              y={y}
              width={ancho}
              height={alto}
              colorInterpolationFilters="sRGB"
            >
              <feImage
                href={ruido}
                x={desde[0]}
                y={desde[1]}
                width={tamano[0]}
                height={tamano[1]}
                preserveAspectRatio="none"
                result="ruido"
              >
                <animate attributeName="x" from={desde[0]} to={hasta[0]} dur={duracion} repeatCount="indefinite" />
                <animate attributeName="y" from={desde[1]} to={hasta[1]} dur={duracion} repeatCount="indefinite" />
              </feImage>
              <feDisplacementMap in="SourceGraphic" in2="ruido" scale={fuerza} xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <mask id={`boceto-mascara-${id}`} maskUnits="userSpaceOnUse" x={x} y={y} width={ancho} height={alto}>
              <image href={mascara} x={x} y={y} width={ancho} height={alto} preserveAspectRatio="none" />
            </mask>
          </g>
        ))}
      </defs>

      {ZONAS.map(({ id }) => (
        <g key={id} mask={`url(#boceto-mascara-${id})`}>
          <image href={fondo} width="1344" height="756" filter={`url(#boceto-agua-${id})`} />
        </g>
      ))}

      {ONDAS.map((retraso) => (
        <ellipse
          key={retraso}
          className="boceto__onda"
          cx="392"
          cy="508"
          rx="20"
          ry="4"
          style={{ animationDelay: `${retraso}s` }}
        />
      ))}

      {DESTELLOS.map(([x, y, retraso]) => (
        <path
          key={`${x}-${y}`}
          className="boceto__destello"
          d={`M${x} ${y - 4} L${x + 1} ${y - 1} L${x + 4} ${y} L${x + 1} ${y + 1} L${x} ${y + 4} L${x - 1} ${y + 1} L${x - 4} ${y} L${x - 1} ${y - 1} Z`}
          style={{ animationDelay: `${retraso}s` }}
        />
      ))}
    </g>
  );
}
