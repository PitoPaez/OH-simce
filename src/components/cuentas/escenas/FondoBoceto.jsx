import { useEffect, useState } from 'react';
// Fondo sin el brazo de la niña ni la mano del niño: esas piezas se dibujan aparte para moverlas.
import fondo from '../../../assets/images/boceto/fondo-boceto-base.jpeg';
import brazoNina from '../../../assets/images/boceto/brazo-nina.png';
import manoNino from '../../../assets/images/boceto/mano-nino.png';
import AguaBoceto from './AguaBoceto.jsx';

// Vista de prueba del ingreso con el boceto ilustrado (parque y escuela) de fondo.
// Se abre con ?fondo=boceto; el fondo animado sigue siendo el de siempre.
//
// Todo se dibuja sobre la imagen en sus propias coordenadas (1344 × 756), así las animaciones
// quedan en su lugar a cualquier tamaño de pantalla.

const ANCHO = 1344;
const ALTO = 756;

// Libro abierto sobre la manta (medido en la imagen).
const LOMO_ABAJO = [334, 686];
const LOMO_ARRIBA = [359, 666];
const HACIA_DERECHA = [29, 3]; // del lomo al borde de la página derecha
const HACIA_IZQUIERDA = [-28, -10]; // del lomo al borde de la página izquierda
const HACIA_ARRIBA = [0, -26]; // la hoja levantada se ve más arriba

// Piezas recortadas de la imagen, en su posición original.
const BRAZO = { x: 369, y: 619, ancho: 42, alto: 59, hombro: [401, 619] };
const MANO = { x: 280, y: 604, ancho: 29, alto: 31 };

// La niña da vuelta la hoja con la mano (ms): acerca la mano al borde, levanta la hoja hasta
// la mitad, la suelta (la hoja cae sola al otro lado) y la mano vuelve a su lugar.
const ACERCA = 400;
const LEVANTA = 1300;
const CAE = 2000;
const VUELVE = 2300;
const GIRO_MS = 2600;

// La niña explica y el niño responde.
const DIALOGOS = [
  {
    nina: ['Multiplicar es sumar', 'varias veces:', '3 × 4 = 4 + 4 + 4'],
    nino: ['¡Entonces 3 × 4', 'es 12!'],
  },
  {
    nina: ['Para sacar la mitad', 'de 10, lo reparto en', '2 grupos iguales.'],
    nino: ['¡Cada grupo', 'tiene 5!'],
  },
  {
    nina: ['Un triángulo tiene', '3 lados y 3 vértices.'],
    nino: ['¡Y el cuadrado tiene', '4 de cada uno!'],
  },
  {
    nina: ['En 25 + 17 sumo las', 'decenas: 20 + 10 = 30', 'y las unidades: 5 + 7.'],
    nino: ['¡30 + 12 = 42!'],
  },
  {
    nina: ['Una hora tiene', '60 minutos.'],
    nino: ['¡Entonces media hora', 'son 30 minutos!'],
  },
];

// Niños de 4° básico leen despacio: cada globo dura según cuántas palabras tiene.
const MS_POR_PALABRA = 600;
const palabras = (lineas) => lineas.join(' ').split(/\s+/).length;
function duracion(fase, dialogo) {
  if (fase === 'hoja') return GIRO_MS + 200;
  if (fase === 'nina') return 2500 + palabras(dialogo.nina) * MS_POR_PALABRA;
  return 2000 + palabras(dialogo.nino) * MS_POR_PALABRA;
}

function sinMovimiento() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

const mas = (a, b) => [a[0] + b[0], a[1] + b[1]];
const por = (a, k) => [a[0] * k, a[1] * k];
const punto = (p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
const suave = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const tramo = (ms, desde, hasta) => Math.min(1, Math.max(0, (ms - desde) / (hasta - desde)));
const entre = (a, b, t) => a + (b - a) * t;

// Ángulo del brazo (grados, gira en el hombro) y de la hoja (radianes) en cada instante.
function momentoDelGiro(ms) {
  let brazo = 0;
  if (ms < ACERCA) brazo = entre(0, -4, suave(tramo(ms, 0, ACERCA)));
  else if (ms < LEVANTA) brazo = entre(-4, 30, suave(tramo(ms, ACERCA, LEVANTA)));
  else if (ms < VUELVE) brazo = entre(30, 0, suave(tramo(ms, LEVANTA, VUELVE)));

  let hoja = null; // sin hoja: el libro se ve tal como está pintado
  if (ms >= ACERCA && ms < LEVANTA) hoja = (Math.PI / 2) * suave(tramo(ms, ACERCA, LEVANTA));
  else if (ms >= LEVANTA && ms < CAE) hoja = Math.PI / 2 + (Math.PI / 2) * tramo(ms, LEVANTA, CAE) ** 1.6;
  return { brazo, hoja };
}

// Hoja del libro levantada en un ángulo (0 = sobre la página derecha, π = sobre la izquierda).
function Hoja({ angulo }) {
  const coseno = Math.cos(angulo);
  const seno = Math.sin(angulo);
  const borde = (curva) =>
    mas(
      mas(por(HACIA_DERECHA, (1 + coseno) / 2), por(HACIA_IZQUIERDA, (1 - coseno) / 2)),
      por(HACIA_ARRIBA, seno * curva),
    );
  // La esquina de abajo va un poco más levantada: el papel se curva.
  const arriba = mas(LOMO_ARRIBA, borde(1));
  const abajo = mas(LOMO_ABAJO, borde(1.15));
  const medio = mas(por(mas(LOMO_ARRIBA, LOMO_ABAJO), 0.5), por(borde(1.25), 0.55));

  const lineas = [0.3, 0.5, 0.7].map((u) => {
    const base = mas(por(LOMO_ABAJO, 1 - u), por(LOMO_ARRIBA, u));
    const fin = mas(por(abajo, 1 - u), por(arriba, u));
    const a = mas(por(base, 0.75), por(fin, 0.25));
    const b = mas(por(base, 0.15), por(fin, 0.85));
    return `M${punto(a)} L${punto(b)}`;
  });

  return (
    <g className="boceto__hoja">
      <path
        d={`M${punto(LOMO_ABAJO)} L${punto(LOMO_ARRIBA)} L${punto(arriba)} Q${punto(medio)} ${punto(abajo)} Z`}
        fill={coseno > 0 ? '#f7efdc' : '#ede0c2'}
        stroke="#5b4030"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path d={lineas.join(' ')} stroke="#b9a785" strokeWidth="0.8" strokeLinecap="round" />
    </g>
  );
}

// La niña da vuelta la hoja con su mano. Quieta, el brazo queda exactamente como en el dibujo.
function NinaPasaPagina({ girando }) {
  const [ms, setMs] = useState(girando ? 0 : GIRO_MS);

  useEffect(() => {
    if (!girando) return undefined;
    let cuadro;
    const inicio = performance.now();
    const avanzar = (ahora) => {
      const transcurrido = Math.min(GIRO_MS, ahora - inicio);
      setMs(transcurrido);
      if (transcurrido < GIRO_MS) cuadro = requestAnimationFrame(avanzar);
    };
    cuadro = requestAnimationFrame(avanzar);
    return () => cancelAnimationFrame(cuadro);
  }, [girando]);

  const { brazo, hoja } = momentoDelGiro(ms);
  return (
    <>
      {hoja !== null && <Hoja angulo={hoja} />}
      <g transform={`rotate(${brazo.toFixed(2)} ${BRAZO.hombro[0]} ${BRAZO.hombro[1]})`}>
        <image href={brazoNina} x={BRAZO.x} y={BRAZO.y} width={BRAZO.ancho} height={BRAZO.alto} />
      </g>
    </>
  );
}

// Globo de diálogo con la cola apuntando a quien habla.
function Globo({ x, y, ancho, lineas, cola, punta }) {
  const r = 14;
  const alto = 22 + lineas.length * 19;
  const abajo = y + alto;
  const d = [
    `M${x + r} ${y}`,
    `H${x + ancho - r}`,
    `A${r} ${r} 0 0 1 ${x + ancho} ${y + r}`,
    `V${abajo - r}`,
    `A${r} ${r} 0 0 1 ${x + ancho - r} ${abajo}`,
    `H${cola + 9}`,
    `L${punta[0]} ${punta[1]}`,
    `L${cola - 9} ${abajo}`,
    `H${x + r}`,
    `A${r} ${r} 0 0 1 ${x} ${abajo - r}`,
    `V${y + r}`,
    `A${r} ${r} 0 0 1 ${x + r} ${y}`,
    'Z',
  ].join(' ');

  return (
    <g className="boceto__globo">
      <path d={d} fill="#fffdf6" stroke="#3b2a20" strokeWidth="2.4" strokeLinejoin="round" />
      <text x={x + ancho / 2} y={y + 26} textAnchor="middle" className="boceto__globo-texto">
        {lineas.map((linea, i) => (
          <tspan key={linea} x={x + ancho / 2} dy={i === 0 ? 0 : 19}>
            {linea}
          </tspan>
        ))}
      </text>
    </g>
  );
}

export default function FondoBoceto() {
  const quieto = sinMovimiento();
  const [ciclo, setCiclo] = useState(0);
  // Con movimiento reducido se queda quieto mostrando a la niña explicando.
  const [fase, setFase] = useState(quieto ? 'nina' : 'hoja');
  const dialogo = DIALOGOS[ciclo % DIALOGOS.length];

  useEffect(() => {
    if (quieto) return undefined;
    const id = setTimeout(
      () => {
        if (fase === 'hoja') setFase('nina');
        else if (fase === 'nina') setFase('nino');
        else {
          setCiclo((c) => c + 1);
          setFase('hoja');
        }
      },
      duracion(fase, DIALOGOS[ciclo % DIALOGOS.length]),
    );
    return () => clearTimeout(id);
  }, [fase, quieto, ciclo]);

  // El niño toma apuntes mientras la niña da vuelta la hoja y explica; deja de escribir para responder.
  const escribiendo = !quieto && fase !== 'nino';

  return (
    <div className="ingreso-fondo ingreso-fondo--boceto" aria-hidden="true">
      <svg
        className="ingreso-fondo__dibujo ingreso-fondo__imagen"
        viewBox={`0 0 ${ANCHO} ${ALTO}`}
        preserveAspectRatio="xMidYMid slice"
      >
        <image href={fondo} width={ANCHO} height={ALTO} />
        <AguaBoceto quieto={quieto} />

        <g className={escribiendo ? 'boceto__lapiz boceto__lapiz--escribe' : 'boceto__lapiz'}>
          <image href={manoNino} x={MANO.x} y={MANO.y} width={MANO.ancho} height={MANO.alto} />
        </g>

        <NinaPasaPagina key={fase === 'hoja' ? `giro-${ciclo}` : 'quieta'} girando={fase === 'hoja'} />

        {fase === 'nina' && (
          <Globo key={`nina-${ciclo}`} x={138} y={446} ancho={200} lineas={dialogo.nina} cola={312} punta={[364, 547]} />
        )}
        {fase === 'nino' && (
          <Globo key={`nino-${ciclo}`} x={116} y={456} ancho={204} lineas={dialogo.nino} cola={268} punta={[292, 545]} />
        )}
      </svg>
      <div className="ingreso-fondo__velo" />
    </div>
  );
}
