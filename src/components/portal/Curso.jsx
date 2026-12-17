import { useState } from 'react';
import { FiltroPeriodo } from './comun.jsx';
import { nombreCurso } from './datos.js';
import Monitoreo from './Monitoreo.jsx';
import Estudiantes from './Estudiantes.jsx';
import DetalleEstudiante from './DetalleEstudiante.jsx';

// Un curso: monitoreo, estudiantes y el avance de cada uno.
export default function Curso({ curso, usuario, onVolver }) {
  const [pestana, setPestana] = useState('monitoreo');
  const [dias, setDias] = useState(null);
  const [estudiante, setEstudiante] = useState(null);

  const pestanas = [
    { id: 'monitoreo', texto: 'Monitoreo' },
    { id: 'estudiantes', texto: 'Estudiantes' },
  ];

  return (
    <main>
      <button type="button" className="boton boton--texto portal__volver" onClick={onVolver}>
        ← Todos los cursos
      </button>
      <div className="portal__titulo">
        <div>
          <h1>{nombreCurso(curso)}</h1>
          <p className="portal__subtitulo">
            {curso.anio} · {curso.colegio} · Código para unirse: <code>{curso.codigoAcceso}</code>
          </p>
        </div>
      </div>

      {estudiante ? (
        <DetalleEstudiante
          idCurso={curso.id}
          estudiante={estudiante}
          dias={dias}
          onCambiarDias={setDias}
          onVolver={() => setEstudiante(null)}
        />
      ) : (
        <>
          <div className="portal__controles">
            <nav className="pestanas" aria-label="Secciones del curso">
              {pestanas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`pestanas__opcion${pestana === p.id ? ' pestanas__opcion--activa' : ''}`}
                  aria-current={pestana === p.id ? 'page' : undefined}
                  onClick={() => setPestana(p.id)}
                >
                  {p.texto}
                </button>
              ))}
            </nav>
            <FiltroPeriodo dias={dias} onCambiar={setDias} />
          </div>

          {pestana === 'monitoreo' ? (
            <Monitoreo idCurso={curso.id} dias={dias} onVerEstudiantes={() => setPestana('estudiantes')} />
          ) : (
            <Estudiantes
              idCurso={curso.id}
              dias={dias}
              puedeEditar={usuario.rol === 'PROFESOR'}
              onVerEstudiante={setEstudiante}
            />
          )}
        </>
      )}
    </main>
  );
}
