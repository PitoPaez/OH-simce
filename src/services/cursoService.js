import { pedir } from './api.js';

// Cada curso trae sus profesores y cuántos estudiantes tiene (estudiantes, pendientes).
export const listarCursos = () => pedir('/cursos');

// datos: { idColegio, letra, anio }. Responde con el codigoAcceso generado.
export const crearCurso = (datos) => pedir('/cursos', { metodo: 'POST', cuerpo: datos });

// El profesor recibe solo los colegios donde trabaja.
export const listarColegios = () => pedir('/colegios');
