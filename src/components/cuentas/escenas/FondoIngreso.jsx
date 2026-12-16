import { useEffect, useState } from 'react';

// Fondo animado del ingreso de estudiantes: una sola escena panorámica en perspectiva de un punto.
// A la izquierda, dos niños leen un libro sobre una manta en el parque; a la derecha, la escuela
// deja ver por su ventanal una clase donde la profesora pregunta y los niños levantan la mano.
// Es decorativo (aria-hidden): no aporta información al ingreso.

// Punto de fuga (centro del horizonte) y altura de los ojos de quien mira.
const FX = 800;
const FY = 430;
const SUELO = 470;

// Proyecta un punto del mundo (X a los lados, Y hacia abajo desde los ojos, z = distancia) a la imagen.
// Todo lo que se dibuja con esta función converge en el punto de fuga.
function p(X, Y, z) {
  return [FX + X / z, FY + Y / z];
}

function puntos(...lista) {
  return lista
    .map(([X, Y, z]) => {
      const [x, y] = p(X, Y, z);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');
}

// Ubica un dibujo hecho a escala 1 parado sobre el suelo a la distancia z.
function ubicar(X, z, Y = SUELO) {
  const [x, y] = p(X, Y, z);
  return `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(1 / z).toFixed(3)})`;
}

const PREGUNTAS = [
  { pregunta: '7 + 5 = ?', respuesta: '¡12!', quien: 1 },
  { pregunta: '3 × 4 = ?', respuesta: '¡12!', quien: 0 },
  { pregunta: '¿Lados de un', pregunta2: 'triángulo?', respuesta: '¡3!', quien: 2 },
  { pregunta: '15 − 6 = ?', respuesta: '¡9!', quien: 1 },
  { pregunta: 'La mitad de 10', pregunta2: '= ?', respuesta: '¡5!', quien: 0 },
];

// Cada pregunta tiene 3 momentos: se escribe, levantan la mano, uno responde.
const MOMENTO_MS = 1600;

// Escuela: muro lateral en X = ESC_X (visto en fuga) y fachada de frente en z = ESC_Z.
const ESC_X = 380;
const ESC_Z = 1.5;
const ESC_FONDO = 7;
const ESC_ALTO = -500;
// Ventanal de la sala en la fachada.
const VEN = { x1: 450, x2: 1130, y1: -300, y2: 300 };
// Sala: pared del fondo en z = SALA_Z, pared derecha en X = SALA_DER, cielo raso en Y = SALA_TECHO.
const SALA_Z = 2.3;
const SALA_DER = 1250;
const SALA_TECHO = -400;

// Camino del parque a la escuela: nace abajo al centro y se pierde en el punto de fuga.
const CAMINO = 320;
const BALDOSAS = [1, 1.18, 1.4, 1.68, 2, 2.45, 3, 3.75, 4.8, 6.3, 8.5, 12, 18];

// Fila de árboles del parque, cada vez más lejos.
const ARBOLES = [1.8, 2.4, 3.2, 4.3, 5.8, 8, 11, 15];

const ALUMNOS = [
  { X: 595, piel: '#ffdbac', pelo: '#e0a030', polera: '#e24f8a', trenzas: true },
  { X: 726, piel: '#8d5524', pelo: '#1f1a17', polera: '#0f9c8c' },
  { X: 858, piel: '#f1c27d', pelo: '#5a3825', polera: '#8650d6' },
];

function sinMovimiento() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function Arbol({ z, X, tono = 0 }) {
  const copas = ['#5fb45a', '#6cc067', '#57a85a'];
  return (
    <g transform={ubicar(X, z)}>
      <ellipse cx="0" cy="0" rx="90" ry="16" fill="#000" opacity="0.08" />
      <rect x="-16" y="-230" width="32" height="232" rx="10" fill="#a8703a" />
      <g className="fondo__copa" style={{ animationDelay: `${-z * 0.9}s` }}>
        <circle cx="0" cy="-330" r="130" fill={copas[tono % 3]} />
        <circle cx="-60" cy="-280" r="80" fill={copas[(tono + 1) % 3]} />
        <circle cx="58" cy="-372" r="62" fill="#7fce78" opacity="0.7" />
      </g>
    </g>
  );
}

function Nube({ x, y, s, clase }) {
  return (
    <g className={`fondo__nube ${clase}`}>
      <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff">
        <ellipse cx="0" cy="10" rx="60" ry="24" />
        <ellipse cx="34" cy="-6" rx="42" ry="34" />
        <ellipse cx="-30" cy="0" rx="34" ry="26" />
        <ellipse cx="74" cy="12" rx="36" ry="20" />
      </g>
    </g>
  );
}

// Niño o niña sentado de frente sobre la manta (escala 1, origen en el suelo).
function Lector({ x, piel, pelo, polera, pantalon, trenzas, retraso }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy="-22" rx="82" ry="26" fill={pantalon} />
      <ellipse cx="-62" cy="-12" rx="20" ry="11" fill="#22305a" />
      <ellipse cx="62" cy="-12" rx="20" ry="11" fill="#22305a" />
      <rect x="-50" y="-156" width="100" height="136" rx="38" fill={polera} />
      <g className="fondo__cabeza" style={{ animationDelay: retraso }}>
        {trenzas && (
          <>
            <circle cx="-58" cy="-196" r="16" fill={pelo} />
            <circle cx="58" cy="-196" r="16" fill={pelo} />
          </>
        )}
        <circle cx="0" cy="-206" r="56" fill={piel} />
        <path d="M-56 -212 Q -54 -266 0 -266 Q 54 -266 56 -212 Q 30 -236 0 -232 Q -30 -236 -56 -212 Z" fill={pelo} />
        <g className="fondo__ojos">
          <path d="M-28 -196 q 8 6 16 0" stroke="#22305a" strokeWidth="5" fill="none" strokeLinecap="round" />
          <path d="M12 -196 q 8 6 16 0" stroke="#22305a" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
        <circle cx="-34" cy="-178" r="8" fill="#ff8fa3" opacity="0.5" />
        <circle cx="34" cy="-178" r="8" fill="#ff8fa3" opacity="0.5" />
        <path d="M-12 -170 Q 0 -160 12 -170" stroke="#22305a" strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
}

// Alumno visto de espaldas en su banco (escala 1, origen en el piso).
function Alumno({ alumno, arriba }) {
  return (
    <g>
      <rect x="-104" y="-214" width="208" height="18" rx="4" fill="#c98b4e" />
      <g className={`fondo__brazo${arriba ? ' fondo__brazo--arriba' : ''}`}>
        <rect x="34" y="-292" width="28" height="190" rx="14" fill={alumno.polera} />
        <circle cx="48" cy="-102" r="18" fill={alumno.piel} />
      </g>
      <rect x="-64" y="-300" width="128" height="200" rx="48" fill={alumno.polera} />
      <rect x="-56" y="-196" width="112" height="56" rx="10" fill="#c98b4e" opacity="0.9" />
      {alumno.trenzas && (
        <>
          <circle cx="-56" cy="-318" r="17" fill={alumno.pelo} />
          <circle cx="56" cy="-318" r="17" fill={alumno.pelo} />
        </>
      )}
      <ellipse cx="-50" cy="-330" rx="10" ry="15" fill={alumno.piel} />
      <ellipse cx="50" cy="-330" rx="10" ry="15" fill={alumno.piel} />
      <circle cx="0" cy="-336" r="52" fill={alumno.pelo} />
    </g>
  );
}

export default function FondoIngreso() {
  // Con movimiento reducido la clase se queda quieta en el momento de la respuesta.
  const [paso, setPaso] = useState(() => (sinMovimiento() ? 2 : 0));

  useEffect(() => {
    if (sinMovimiento()) return undefined;
    const id = setInterval(() => setPaso((n) => n + 1), MOMENTO_MS);
    return () => clearInterval(id);
  }, []);

  const actual = PREGUNTAS[Math.floor(paso / 3) % PREGUNTAS.length];
  const momento = paso % 3; // 0 pregunta, 1 manos arriba, 2 respuesta
  const manoArriba = (i) =>
    (momento === 1 && (i === actual.quien || i === (actual.quien + 1) % 3)) ||
    (momento === 2 && i === actual.quien);

  // Geometría de la sala y de la escuela, en coordenadas de la imagen.
  const [venX1, venY1] = p(VEN.x1, VEN.y1, ESC_Z);
  const [venX2, venY2] = p(VEN.x2, VEN.y2, ESC_Z);
  const [pizX1, pizY1] = p(736, -380, SALA_Z);
  const [pizX2, pizY2] = p(1127, -150, SALA_Z);
  const pizCentro = (pizX1 + pizX2) / 2;
  const [escFrenteX, escTechoY] = p(ESC_X, ESC_ALTO, ESC_Z);
  const [, escSueloY] = p(ESC_X, SUELO, ESC_Z);
  const alumnoZ = 1.75;
  const profe = { X: 1092, z: 1.95 };

  return (
    <div className="ingreso-fondo" aria-hidden="true">
      <svg
        className="ingreso-fondo__dibujo"
        viewBox="0 0 1600 900"
        preserveAspectRatio="xMidYMid slice"
        focusable="false"
      >
        <defs>
          <linearGradient id="fondo-cielo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a9dbff" />
            <stop offset="0.75" stopColor="#dff2ff" />
            <stop offset="1" stopColor="#fff6dc" />
          </linearGradient>
          <linearGradient id="fondo-pasto" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#c6e79a" />
            <stop offset="1" stopColor="#8fcf68" />
          </linearGradient>
          <linearGradient id="fondo-camino" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fbead0" />
            <stop offset="1" stopColor="#f3d29b" />
          </linearGradient>
          <linearGradient id="fondo-vidrio" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
            <stop offset="0.4" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="0.18" />
            <stop offset="0.62" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <clipPath id="fondo-ventanal">
            <rect x={venX1} y={venY1} width={venX2 - venX1} height={venY2 - venY1} />
          </clipPath>
        </defs>

        {/* ---------- Cielo ---------- */}
        <rect width="1600" height={FY + 2} fill="url(#fondo-cielo)" />
        <g className="fondo__sol">
          <g className="fondo__rayos" stroke="#f6b800" strokeWidth="7" strokeLinecap="round">
            {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((g) => (
              <line key={g} x1="400" y1="52" x2="400" y2="30" transform={`rotate(${g} 400 118)`} />
            ))}
          </g>
          <circle cx="400" cy="118" r="44" fill="#ffd23f" />
          <circle cx="400" cy="118" r="44" fill="none" stroke="#f6b800" strokeWidth="4" />
        </g>
        <Nube x={180} y={200} s={0.9} clase="fondo__nube--1" />
        <Nube x={760} y={90} s={0.7} clase="fondo__nube--2" />
        <Nube x={1240} y={240} s={0.55} clase="fondo__nube--3" />
        <g className="fondo__pajaros" stroke="#22305a" strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path className="fondo__pajaro" d="M0 0 q 10 -9 20 0 q 10 -9 20 0" transform="translate(560 200)" />
          <path className="fondo__pajaro" d="M0 0 q 8 -7 16 0 q 8 -7 16 0" transform="translate(600 228)" />
        </g>

        {/* Cerros lejanos en el horizonte */}
        <path
          d="M0 432 Q 120 360 260 404 Q 380 352 520 400 Q 640 372 760 420 L 760 432 Z"
          fill="#b7dba0"
        />
        <path d="M840 432 Q 960 380 1080 410 Q 1240 350 1400 400 Q 1500 372 1600 392 V 432 Z" fill="#b7dba0" />

        {/* ---------- Suelo ---------- */}
        <rect y={FY} width="1600" height={900 - FY} fill="url(#fondo-pasto)" />
        {/* Patio de la escuela (a la derecha del camino) */}
        <polygon
          points={`${puntos([CAMINO + 40, SUELO, 1], [CAMINO + 40, SUELO, 40])} 1600,${(FY + SUELO / 40).toFixed(1)} 1600,900`}
          fill="#f2e6cc"
        />
        {/* Camino con baldosas que se achican hacia el punto de fuga */}
        <polygon
          points={puntos([-CAMINO, SUELO, 1], [-CAMINO, SUELO, 60], [CAMINO, SUELO, 60], [CAMINO, SUELO, 1])}
          fill="url(#fondo-camino)"
        />
        <g stroke="#e2bd7f" strokeWidth="3">
          {BALDOSAS.map((z) => {
            const [x1, y] = p(-CAMINO, SUELO, z);
            const [x2] = p(CAMINO, SUELO, z);
            return <line key={z} x1={x1} y1={y} x2={x2} y2={y} strokeWidth={4 / Math.sqrt(z)} />;
          })}
          <line x1={FX} y1={900} x2={FX} y2={FY + 10} opacity="0.6" />
        </g>
        {/* Soleras del camino */}
        <polygon points={puntos([-CAMINO, SUELO, 1], [-CAMINO - 24, SUELO, 1], [-CAMINO - 24, SUELO, 60], [-CAMINO, SUELO, 60])} fill="#fff" opacity="0.8" />
        <polygon points={puntos([CAMINO, SUELO, 1], [CAMINO + 24, SUELO, 1], [CAMINO + 24, SUELO, 60], [CAMINO, SUELO, 60])} fill="#fff" opacity="0.8" />

        {/* ---------- Parque (izquierda) ---------- */}
        {/* Seto bajo a la orilla del camino */}
        <polygon
          points={puntos([-CAMINO - 40, SUELO, 1], [-CAMINO - 40, 425, 1], [-CAMINO - 40, 425, 40], [-CAMINO - 40, SUELO, 40])}
          fill="#4f9e4d"
        />
        <polygon
          points={puntos([-CAMINO - 40, 425, 1], [-CAMINO - 80, 425, 1], [-CAMINO - 80, 425, 40], [-CAMINO - 40, 425, 40])}
          fill="#6cc067"
        />
        {/* Fila de árboles que se pierde en el horizonte */}
        {[...ARBOLES].reverse().map((z, i) => (
          <Arbol key={z} z={z} X={-1150} tono={i} />
        ))}
        {/* Flores en el pasto */}
        {[
          [-980, 1.35, '#e24f8a'],
          [-1240, 2.1, '#ffd23f'],
          [-860, 2.6, '#8650d6'],
          [-1100, 1.15, '#ffd23f'],
          [-560, 2.2, '#e24f8a'],
          [-700, 3.4, '#ffd23f'],
        ].map(([X, z, color]) => (
          <g key={`${X}-${z}`} transform={ubicar(X, z)}>
            <rect x="-3" y="-40" width="6" height="40" fill="#3f8f45" />
            <g className="fondo__flor">
              {[0, 72, 144, 216, 288].map((g) => (
                <circle key={g} cx="0" cy="-58" r="11" fill={color} transform={`rotate(${g} 0 -44)`} />
              ))}
              <circle cx="0" cy="-44" r="8" fill="#fff6dc" />
            </g>
          </g>
        ))}

        {/* Manta de picnic, con sus franjas en fuga */}
        <polygon points={puntos([-820, SUELO, 1.1], [-460, SUELO, 1.1], [-460, SUELO, 1.55], [-820, SUELO, 1.55])} fill="#fff" />
        {[-820, -730, -640, -550].map((X) => (
          <polygon
            key={X}
            points={puntos([X, SUELO, 1.1], [X + 45, SUELO, 1.1], [X + 45, SUELO, 1.55], [X, SUELO, 1.55])}
            fill="#e24f8a"
            opacity="0.75"
          />
        ))}
        {[1.21, 1.43].map((z) => (
          <polygon
            key={z}
            points={puntos([-820, SUELO, z], [-460, SUELO, z], [-460, SUELO, z + 0.06], [-820, SUELO, z + 0.06])}
            fill="#e24f8a"
            opacity="0.45"
          />
        ))}
        {/* Canasta y manzana */}
        <g transform={ubicar(-770, 1.18)}>
          <path d="M-60 -70 Q 0 -150 60 -70" stroke="#a8703a" strokeWidth="10" fill="none" />
          <path d="M-70 -76 H 70 L 56 0 H -56 Z" fill="#d9a066" />
          <path d="M-64 -50 H 64 M-60 -26 H 60" stroke="#a8703a" strokeWidth="6" />
          <circle cx="110" cy="-24" r="24" fill="#e2453c" />
          <path d="M110 -48 q 4 -14 14 -16" stroke="#3f8f45" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>

        {/* Dos niños leen juntos un libro */}
        <g transform={ubicar(-640, 1.3)}>
          <ellipse cx="0" cy="-4" rx="200" ry="24" fill="#000" opacity="0.07" />
          <Lector x={-92} piel="#f1c27d" pelo="#5a3825" polera="#2f6be0" pantalon="#22305a" retraso="0s" />
          <Lector x={92} piel="#c68642" pelo="#1f1a17" polera="#e9a700" pantalon="#56638a" trenzas retraso="-2s" />
          {/* Brazos que sostienen el libro */}
          <rect x="-70" y="-138" width="26" height="70" rx="13" fill="#2f6be0" transform="rotate(-38 -57 -138)" />
          <rect x="44" y="-138" width="26" height="70" rx="13" fill="#e9a700" transform="rotate(38 57 -138)" />
          {/* Libro abierto */}
          <g>
            <rect x="-96" y="-150" width="192" height="96" rx="8" fill="#0f9c8c" />
            <path d="M-88 -144 Q -44 -152 0 -136 V -62 Q -44 -76 -88 -68 Z" fill="#fffdf5" />
            <path d="M0 -136 Q 44 -152 88 -144 V -68 Q 44 -76 0 -62 Z" fill="#fffdf5" />
            <g stroke="#c7d3e6" strokeWidth="4" strokeLinecap="round">
              <path d="M-74 -126 Q -40 -132 -14 -122 M-74 -108 Q -40 -114 -14 -104 M-74 -90 Q -40 -96 -14 -86" fill="none" />
              <path d="M14 -122 Q 40 -132 74 -126 M14 -104 Q 40 -114 74 -108" fill="none" />
            </g>
            <text x="44" y="-80" textAnchor="middle" className="fondo__libro-num">
              1 2 3
            </text>
            <path className="fondo__hoja" d="M0 -136 Q 44 -152 88 -144 V -68 Q 44 -76 0 -62 Z" fill="#fff" stroke="#e8e0cc" strokeWidth="2" />
            <line x1="0" y1="-136" x2="0" y2="-62" stroke="#0b7a6e" strokeWidth="4" />
          </g>
          <circle cx="-88" cy="-100" r="16" fill="#f1c27d" />
          <circle cx="88" cy="-100" r="16" fill="#c68642" />
        </g>

        {/* Mariposa que revolotea sobre la manta */}
        <g className="fondo__mariposa">
          <g className="fondo__alas">
            <ellipse cx="-9" cy="-4" rx="11" ry="8" fill="#ff9f43" />
            <ellipse cx="9" cy="-4" rx="11" ry="8" fill="#ff9f43" />
            <ellipse cx="-7" cy="7" rx="7" ry="5" fill="#ffd23f" />
            <ellipse cx="7" cy="7" rx="7" ry="5" fill="#ffd23f" />
          </g>
          <rect x="-2" y="-9" width="4" height="20" rx="2" fill="#22305a" />
        </g>

        {/* Árbol grande en primer plano */}
        <Arbol z={1.02} X={-760} tono={1} />

        {/* ---------- Escuela (derecha) ---------- */}
        {/* Muro lateral que corre hacia el punto de fuga */}
        <polygon
          points={puntos([ESC_X, ESC_ALTO, ESC_Z], [ESC_X, ESC_ALTO, ESC_FONDO], [ESC_X, SUELO, ESC_FONDO], [ESC_X, SUELO, ESC_Z])}
          fill="#f0a77a"
        />
        {[
          [2.1, 2.7],
          [3.3, 4.1],
          [4.8, 5.8],
        ].map(([z1, z2]) => (
          <polygon
            key={z1}
            points={puntos([ESC_X, -300, z1], [ESC_X, -300, z2], [ESC_X, 160, z2], [ESC_X, 160, z1])}
            fill="#bfe3ff"
            stroke="#fff"
            strokeWidth="6"
          />
        ))}
        <polygon
          points={puntos([ESC_X, ESC_ALTO, ESC_Z], [ESC_X, ESC_ALTO, ESC_FONDO], [ESC_X, ESC_ALTO + 70, ESC_FONDO], [ESC_X, ESC_ALTO + 70, ESC_Z])}
          fill="#2f6be0"
        />
        <polygon
          points={puntos([ESC_X, 400, ESC_Z], [ESC_X, 400, ESC_FONDO], [ESC_X, SUELO, ESC_FONDO], [ESC_X, SUELO, ESC_Z])}
          fill="#d98a5f"
        />

        {/* Fachada de frente */}
        <rect x={escFrenteX} y={escTechoY} width={1700 - escFrenteX} height={escSueloY - escTechoY} fill="#f7b98f" />
        <rect x={escFrenteX} y={escTechoY} width={1700 - escFrenteX} height={70 / ESC_Z} fill="#2f6be0" />
        <rect x={escFrenteX} y={p(0, 400, ESC_Z)[1]} width={1700 - escFrenteX} height={70 / ESC_Z} fill="#e29a6e" />
        <text x={(venX1 + venX2) / 2} y={escTechoY + 92} textAnchor="middle" className="fondo__letrero">
          ESCUELA
        </text>

        {/* Sala de clases vista por el ventanal */}
        <g clipPath="url(#fondo-ventanal)">
          {/* Cielo raso, pared derecha, piso y pared del fondo: todo en fuga */}
          <rect x={venX1} y={venY1} width={venX2 - venX1} height={venY2 - venY1} fill="#fff4dc" />
          <polygon
            points={puntos([ESC_X, SALA_TECHO, ESC_Z], [SALA_DER, SALA_TECHO, ESC_Z], [SALA_DER, SALA_TECHO, SALA_Z], [ESC_X, SALA_TECHO, SALA_Z])}
            fill="#f3e3bf"
          />
          <polygon
            points={puntos([SALA_DER, SALA_TECHO, ESC_Z], [SALA_DER, SALA_TECHO, SALA_Z], [SALA_DER, SUELO, SALA_Z], [SALA_DER, SUELO, ESC_Z])}
            fill="#efd6ab"
          />
          {/* Afiche de figuras en la pared derecha, también en fuga */}
          <polygon
            points={puntos([SALA_DER, -280, 1.7], [SALA_DER, -280, 2.05], [SALA_DER, -60, 2.05], [SALA_DER, -60, 1.7])}
            fill="#fff"
            stroke="#e9a700"
            strokeWidth="4"
          />
          <polygon points={puntos([SALA_DER, -120, 1.76], [SALA_DER, -240, 1.84], [SALA_DER, -120, 1.92])} fill="#e24f8a" />
          <polygon
            points={puntos([SALA_DER, -230, 1.94], [SALA_DER, -230, 2.0], [SALA_DER, -110, 2.0], [SALA_DER, -110, 1.94])}
            fill="#2f6be0"
          />
          <polygon
            points={puntos([ESC_X, SUELO, ESC_Z], [SALA_DER, SUELO, ESC_Z], [SALA_DER, SUELO, SALA_Z], [ESC_X, SUELO, SALA_Z])}
            fill="#e8cfa6"
          />
          {/* Pizarra con la pregunta */}
          <rect x={pizX1 - 8} y={pizY1 - 8} width={pizX2 - pizX1 + 16} height={pizY2 - pizY1 + 16} rx="6" fill="#b07a45" />
          <rect x={pizX1} y={pizY1} width={pizX2 - pizX1} height={pizY2 - pizY1} rx="3" fill="#2f5d4a" />
          <text x={pizX1 + 10} y={pizY1 + 18} className="fondo__tiza fondo__tiza--chica">
            Pregunta:
          </text>
          <g key={paso - momento} className="fondo__pregunta">
            <text x={pizCentro} y={actual.pregunta2 ? pizY1 + 50 : pizY1 + 62} textAnchor="middle" className="fondo__tiza">
              {actual.pregunta}
            </text>
            {actual.pregunta2 && (
              <text x={pizCentro} y={pizY1 + 80} textAnchor="middle" className="fondo__tiza">
                {actual.pregunta2}
              </text>
            )}
          </g>
          <rect x={pizX2 - 50} y={pizY2 + 6} width="26" height="5" rx="2" fill="#f4f4f4" />

          {/* Profesora que señala la pizarra */}
          <g transform={ubicar(profe.X, profe.z)}>
            <rect x="-40" y="-170" width="30" height="170" rx="10" fill="#22305a" />
            <rect x="12" y="-170" width="30" height="170" rx="10" fill="#22305a" />
            <path d="M-70 -150 L -52 -400 Q 0 -420 52 -400 L 70 -150 Z" fill="#2f6be0" />
            <rect x="20" y="-390" width="30" height="170" rx="15" fill="#2f6be0" />
            <circle cx="35" cy="-218" r="17" fill="#c68642" />
            <g className="fondo__brazo-profe">
              <line x1="-150" y1="-616" x2="-104" y2="-472" stroke="#a8703a" strokeWidth="9" strokeLinecap="round" />
              <line x1="-26" y1="-380" x2="-100" y2="-466" stroke="#2f6be0" strokeWidth="30" strokeLinecap="round" />
              <circle cx="-104" cy="-472" r="18" fill="#c68642" />
            </g>
            <circle cx="0" cy="-470" r="62" fill="#c68642" />
            <path d="M-62 -476 Q -58 -540 0 -540 Q 60 -540 62 -476 Q 40 -508 0 -506 Q -40 -506 -62 -476 Z" fill="#3b2418" />
            <circle cx="52" cy="-528" r="28" fill="#3b2418" />
            <circle cx="-24" cy="-470" r="16" fill="none" stroke="#22305a" strokeWidth="5" />
            <circle cx="20" cy="-470" r="16" fill="none" stroke="#22305a" strokeWidth="5" />
            <line x1="-8" y1="-470" x2="4" y2="-470" stroke="#22305a" strokeWidth="5" />
            <circle cx="-24" cy="-468" r="6" fill="#22305a" />
            <circle cx="20" cy="-468" r="6" fill="#22305a" />
            <path d="M-20 -436 Q 0 -420 20 -436" stroke="#22305a" strokeWidth="6" fill="none" strokeLinecap="round" />
          </g>

          {/* Alumnos de espaldas */}
          {ALUMNOS.map((a, i) => (
            <g key={a.X} transform={ubicar(a.X, alumnoZ)}>
              <Alumno alumno={a} arriba={manoArriba(i)} />
            </g>
          ))}

          {/* Banderines colgados en el ventanal */}
          <path
            d={`M${venX1} ${venY1 + 6} Q ${(venX1 + venX2) / 2} ${venY1 + 30} ${venX2} ${venY1 + 6}`}
            stroke="#22305a"
            strokeWidth="1.5"
            fill="none"
            opacity="0.5"
          />
          {Array.from({ length: 9 }, (_, i) => {
            const colores = ['#e24f8a', '#ffd23f', '#0f9c8c', '#2f6be0', '#8650d6', '#e9a700'];
            const t = (i + 0.5) / 9;
            const bx = venX1 + t * (venX2 - venX1);
            const by = venY1 + 6 + 4 * t * (1 - t) * 12;
            return <path key={i} d={`M${bx - 10} ${by} h 20 l -10 16 z`} fill={colores[i % 6]} />;
          })}

          {/* Reflejo del vidrio */}
          <rect x={venX1} y={venY1} width={venX2 - venX1} height={venY2 - venY1} fill="url(#fondo-vidrio)" />
        </g>

        {/* Marco del ventanal y jardinera */}
        <rect
          x={venX1 - 6}
          y={venY1 - 6}
          width={venX2 - venX1 + 12}
          height={venY2 - venY1 + 12}
          rx="6"
          fill="none"
          stroke="#fff"
          strokeWidth="14"
        />
        <rect x={venX1 - 20} y={venY2 + 4} width={venX2 - venX1 + 40} height="18" rx="5" fill="#fff" />
        <rect x={venX1 + 10} y={venY2 + 22} width={venX2 - venX1 - 20} height="26" rx="6" fill="#a8703a" />
        {Array.from({ length: 12 }, (_, i) => venX1 + 30 + i * ((venX2 - venX1 - 60) / 11)).map((fx, i) => (
          <circle key={fx} cx={fx} cy={venY2 + 18} r="9" fill={['#e24f8a', '#ffd23f', '#8650d6'][i % 3]} />
        ))}

        {/* Globos de diálogo (fuera del recorte para que no se corten) */}
        {momento === 2 &&
          (() => {
            const [ax, ay] = p(ALUMNOS[actual.quien].X, SUELO - 400, alumnoZ);
            const bx = ax - 54 - (actual.quien === 2 ? 30 : 0);
            const by = ay - 80;
            const [px, py] = p(profe.X, SUELO - 560, profe.z);
            const gx = px - 90;
            const gy = py - 46;
            return (
              <>
                <g key={`resp-${paso}`} className="fondo__globo">
                  <path
                    d={`M${bx} ${by} h 96 a 12 12 0 0 1 12 12 v 26 a 12 12 0 0 1 -12 12 h -30 l -8 14 l -8 -14 h -50 a 12 12 0 0 1 -12 -12 v -26 a 12 12 0 0 1 12 -12 z`}
                    fill="#fff0a6"
                    stroke="#22305a"
                    strokeWidth="3"
                  />
                  <text x={bx + 48} y={by + 34} textAnchor="middle" className="fondo__globo-texto">
                    {actual.respuesta}
                  </text>
                </g>
                <g key={`bien-${paso}`} className="fondo__globo fondo__globo--profe">
                  <path
                    d={`M${gx} ${gy} h 108 a 12 12 0 0 1 12 12 v 20 a 12 12 0 0 1 -12 12 h -20 l 6 14 l -20 -14 h -74 a 12 12 0 0 1 -12 -12 v -20 a 12 12 0 0 1 12 -12 z`}
                    fill="#fff"
                    stroke="#22305a"
                    strokeWidth="3"
                  />
                  <text x={gx + 54} y={gy + 29} textAnchor="middle" className="fondo__globo-texto fondo__globo-texto--chico">
                    ¡Muy bien!
                  </text>
                </g>
              </>
            );
          })()}
      </svg>
      <div className="ingreso-fondo__velo" />
    </div>
  );
}
