import { useCallback, useState } from 'react';
import { crearCurso, listarColegios, listarCursos } from '../../services/cursoService.js';
import { EstadoCarga } from './comun.jsx';
import { nombreCurso, useDatos } from './datos.js';

function NuevoCurso({ onCreado, onCancelar }) {
  const cargarColegios = useCallback(() => listarColegios(), []);
  const { datos: colegios, cargando, error } = useDatos(cargarColegios);
  const [idColegio, setIdColegio] = useState('');
  const [letra, setLetra] = useState('A');
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [errorEnvio, setErrorEnvio] = useState('');

  async function crear(evento) {
    evento.preventDefault();
    const colegio = idColegio || colegios?.[0]?.id;
    if (!colegio) return;
    try {
      onCreado(await crearCurso({ idColegio: Number(colegio), letra, anio: Number(anio) }));
    } catch (e) {
      setErrorEnvio(e.message);
    }
  }

  return (
    <form className="tarjeta formulario" onSubmit={crear}>
      <h2>Nuevo curso</h2>
      <EstadoCarga cargando={cargando} error={error}>
        {colegios?.length === 0 ? (
          <p className="mensaje mensaje--aviso">
            Todavía no estás asociado a ningún colegio. Pídele al administrador que te agregue al tuyo.
          </p>
        ) : (
          <>
            <div className="formulario__fila">
              <label className="dato dato--ancho">
                <span>Colegio</span>
                <select value={idColegio} onChange={(e) => setIdColegio(e.target.value)}>
                  {colegios?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre} ({c.comuna})
                    </option>
                  ))}
                </select>
              </label>
              <label className="dato">
                <span>Letra</span>
                <select value={letra} onChange={(e) => setLetra(e.target.value)}>
                  {'ABCDEFGH'.split('').map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>
              <label className="dato">
                <span>Año</span>
                <input type="number" value={anio} min="2020" max="2100" onChange={(e) => setAnio(e.target.value)} />
              </label>
            </div>
            <p className="formulario__nota">El curso se crea como 4° básico y quedas como profesor jefe.</p>
            {errorEnvio && <p className="mensaje mensaje--error">{errorEnvio}</p>}
            <div className="formulario__acciones">
              <button type="submit" className="boton boton--principal">
                Crear curso
              </button>
              <button type="button" className="boton boton--suave" onClick={onCancelar}>
                Cancelar
              </button>
            </div>
          </>
        )}
      </EstadoCarga>
    </form>
  );
}

export default function MisCursos({ usuario, onAbrir }) {
  const cargar = useCallback(() => listarCursos(), []);
  const { datos: cursos, cargando, error, recargar } = useDatos(cargar);
  const [creando, setCreando] = useState(false);
  const esProfesor = usuario.rol === 'PROFESOR';

  return (
    <main>
      <div className="portal__titulo">
        <h1>{esProfesor ? 'Mis cursos' : 'Cursos'}</h1>
        {esProfesor && !creando && (
          <button type="button" className="boton boton--principal" onClick={() => setCreando(true)}>
            Nuevo curso
          </button>
        )}
      </div>

      {creando && (
        <NuevoCurso
          onCancelar={() => setCreando(false)}
          onCreado={() => {
            setCreando(false);
            recargar();
          }}
        />
      )}

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
        {cursos?.length === 0 ? (
          <p className="vacio">
            {esProfesor ? 'Todavía no tienes cursos. Crea el primero con "Nuevo curso".' : 'No hay cursos.'}
          </p>
        ) : (
          <ul className="cursos">
            {cursos?.map((c) => {
              const funcion = c.profesores.find((p) => p.id === usuario.id)?.funcion;
              return (
                <li key={c.id}>
                  <button type="button" className="tarjeta curso-tarjeta" onClick={() => onAbrir(c)}>
                    <span className="curso-tarjeta__nombre">{nombreCurso(c)}</span>
                    <span className="curso-tarjeta__colegio">
                      {c.anio} · {c.colegio}
                    </span>
                    <span className="curso-tarjeta__datos">
                      <span>
                        <strong>{c.estudiantes}</strong> {c.estudiantes === 1 ? 'estudiante' : 'estudiantes'}
                      </span>
                      {c.pendientes > 0 && <span className="etiqueta etiqueta--aviso">{c.pendientes} por aceptar</span>}
                    </span>
                    <span className="curso-tarjeta__pie">
                      Código para unirse: <code>{c.codigoAcceso}</code>
                      {funcion && <span> · {funcion === 'JEFE' ? 'Profesor jefe' : 'Profesor de asignatura'}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </EstadoCarga>
    </main>
  );
}
