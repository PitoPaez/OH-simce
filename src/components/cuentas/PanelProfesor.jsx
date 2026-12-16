import { useCallback, useEffect, useState } from 'react';
import { crearCurso, listarColegios, listarCursos } from '../../services/profesorService.js';
import CursoDetalle from './CursoDetalle.jsx';
import './cuentas.css';

// Sin actividad durante este tiempo, la sesión del profesor se cierra sola
// (por si queda abierta en un computador de la sala).
const MINUTOS_INACTIVIDAD = 15;

export default function PanelProfesor({ sesion, onSalir }) {
  const { token, usuario } = sesion;
  const [cursos, setCursos] = useState([]);
  const [colegios, setColegios] = useState([]);
  const [idCurso, setIdCurso] = useState(null);
  const [creando, setCreando] = useState(false);
  const [error, setError] = useState('');

  const cargarCursos = useCallback(async () => {
    try {
      const lista = await listarCursos(token);
      setCursos(lista);
      setIdCurso((actual) => actual ?? lista[0]?.id ?? null);
    } catch (e) {
      setError(e.message);
    }
  }, [token]);

  useEffect(() => {
    cargarCursos();
    listarColegios(token).then(setColegios).catch((e) => setError(e.message));
  }, [cargarCursos, token]);

  useEffect(() => {
    let temporizador;
    const reiniciar = () => {
      clearTimeout(temporizador);
      temporizador = setTimeout(onSalir, MINUTOS_INACTIVIDAD * 60 * 1000);
    };
    const eventos = ['pointerdown', 'keydown', 'scroll'];
    eventos.forEach((e) => window.addEventListener(e, reiniciar, { passive: true }));
    reiniciar();
    return () => {
      clearTimeout(temporizador);
      eventos.forEach((e) => window.removeEventListener(e, reiniciar));
    };
  }, [onSalir]);

  function cursoActualizado(nuevo) {
    setCursos((lista) => lista.map((c) => (c.id === nuevo.id ? nuevo : c)));
  }

  const curso = cursos.find((c) => c.id === idCurso);

  return (
    <div className="panel-profe">
      <header className="panel-profe__barra no-imprimir">
        <p className="marca">
          OH Simce <span>Profesores</span>
        </p>
        <span className="panel-profe__usuario">
          {usuario.nombres} {usuario.apellidos}
        </span>
        <button type="button" className="boton boton--suave boton--chico" onClick={onSalir}>
          Cerrar sesión
        </button>
      </header>

      <div className="panel-profe__cuerpo">
        <nav className="panel-profe__cursos no-imprimir" aria-label="Mis cursos">
          <h2 className="panel-profe__titulo-lateral">Mis cursos</h2>
          {cursos.length === 0 && <p className="texto-suave">Todavía no tienes cursos.</p>}
          <ul className="lista-cursos">
            {cursos.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`lista-cursos__boton${c.id === idCurso ? ' lista-cursos__boton--activo' : ''}`}
                  aria-current={c.id === idCurso ? 'page' : undefined}
                  onClick={() => {
                    setIdCurso(c.id);
                    setCreando(false);
                  }}
                >
                  <span className="lista-cursos__nombre">
                    4° básico {c.letra} · {c.anio}
                  </span>
                  <span className="lista-cursos__colegio">{c.colegio}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" className="boton boton--suave boton--ancho" onClick={() => setCreando(true)}>
            + Nuevo curso
          </button>
        </nav>

        <main className="panel-profe__principal">
          {error && (
            <p className="aviso aviso--error" role="alert">
              {error}
            </p>
          )}
          {creando ? (
            <NuevoCurso
              token={token}
              colegios={colegios}
              onCreado={(nuevo) => {
                setCreando(false);
                setCursos((lista) => [nuevo, ...lista]);
                setIdCurso(nuevo.id);
              }}
              onCancelar={() => setCreando(false)}
            />
          ) : curso ? (
            <CursoDetalle key={curso.id} token={token} curso={curso} onCursoActualizado={cursoActualizado} />
          ) : (
            <p className="texto-suave">Crea tu primer curso con el botón «+ Nuevo curso».</p>
          )}
        </main>
      </div>
    </div>
  );
}

function NuevoCurso({ token, colegios, onCreado, onCancelar }) {
  const [idColegio, setIdColegio] = useState(colegios[0]?.id ?? '');
  const [letra, setLetra] = useState('A');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  useEffect(() => {
    if (!idColegio && colegios[0]) setIdColegio(colegios[0].id);
  }, [colegios, idColegio]);

  async function crear(evento) {
    evento.preventDefault();
    setError('');
    setOcupado(true);
    try {
      onCreado(await crearCurso(token, { idColegio: Number(idColegio), letra, anio: Number(anio) }));
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  if (colegios.length === 0) {
    return (
      <section className="tarjeta-cuenta">
        <h2>Nuevo curso</h2>
        <p className="aviso">
          Todavía no estás asociado a ningún colegio. Pide a un administrador que te agregue a tu colegio.
        </p>
        <button type="button" className="boton boton--texto" onClick={onCancelar}>
          Volver
        </button>
      </section>
    );
  }

  return (
    <form className="tarjeta-cuenta" onSubmit={crear}>
      <h2>Nuevo curso</h2>
      <p className="texto-suave">
        El sistema le dará un código único. Con ese código (o su QR) tus estudiantes entran al curso.
      </p>
      <label className="campo-cuenta">
        <span className="campo-cuenta__etiqueta">Colegio</span>
        <select className="campo-cuenta__entrada" value={idColegio} onChange={(e) => setIdColegio(e.target.value)}>
          {colegios.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </label>
      <div className="fila-campos">
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Letra</span>
          <input
            className="campo-cuenta__entrada"
            value={letra}
            onChange={(e) => setLetra(e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1))}
            maxLength={1}
          />
        </label>
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Año</span>
          <input
            className="campo-cuenta__entrada"
            type="number"
            min={2000}
            max={2100}
            value={anio}
            onChange={(e) => setAnio(e.target.value)}
          />
        </label>
      </div>
      <div className="acciones">
        <button type="submit" className="boton boton--principal" disabled={ocupado || !letra}>
          {ocupado ? 'Creando…' : 'Crear curso'}
        </button>
        <button type="button" className="boton boton--texto" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
      {error && (
        <p className="aviso aviso--error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
