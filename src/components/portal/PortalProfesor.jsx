import { useCallback, useState } from 'react';
import { SesionVencida, nombreCompleto } from './datos.js';
import MisCursos from './MisCursos.jsx';
import Curso from './Curso.jsx';
import '../../portal.css';

// Portal del profesor: sus cursos, sus estudiantes y el monitoreo de cada curso.
// El admin también entra aquí y ve todos los cursos.
export default function PortalProfesor({ usuario, onSalir }) {
  const [curso, setCurso] = useState(null);
  const alVencer = useCallback(() => onSalir('Tu sesión venció. Vuelve a iniciar sesión.'), [onSalir]);

  return (
    <SesionVencida.Provider value={alVencer}>
      <div className="portal">
        <header className="portal__barra">
          <p className="marca">
            OH Simce <span>Portal {usuario.rol === 'ADMIN' ? 'de administración' : 'del profesor'}</span>
          </p>
          <span className="portal__usuario">
            {nombreCompleto(usuario)}
            <button type="button" className="boton boton--texto" onClick={() => onSalir()}>
              Cerrar sesión
            </button>
          </span>
        </header>

        {curso ? (
          <Curso curso={curso} usuario={usuario} onVolver={() => setCurso(null)} />
        ) : (
          <MisCursos usuario={usuario} onAbrir={setCurso} />
        )}
      </div>
    </SesionVencida.Provider>
  );
}
