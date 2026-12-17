import { consulta, pedir } from './api.js';

// estado: 'APROBADA' (por defecto), 'PENDIENTE' o 'RECHAZADA'.
export const listarEstudiantes = (idCurso, estado) =>
  pedir(`/cursos/${idCurso}/estudiantes${consulta({ estado })}`);

// datos: { nombreUsuario, contrasena, nombres, apellidos, correo? }
export const agregarEstudiante = (idCurso, datos) =>
  pedir(`/cursos/${idCurso}/estudiantes`, { metodo: 'POST', cuerpo: datos });

// datos: { nombres, apellidos, correo?, activo, contrasena? (solo para restablecerla) }
export const actualizarEstudiante = (idCurso, idEstudiante, datos) =>
  pedir(`/cursos/${idCurso}/estudiantes/${idEstudiante}`, { metodo: 'PUT', cuerpo: datos });

// Lo saca del curso; la cuenta y su historial se conservan.
export const quitarEstudiante = (idCurso, idEstudiante) =>
  pedir(`/cursos/${idCurso}/estudiantes/${idEstudiante}`, { metodo: 'DELETE' });

// estado: 'APROBADA' o 'RECHAZADA'.
export const verificarInscripcion = (idInscripcion, estado) =>
  pedir(`/inscripciones/${idInscripcion}`, { metodo: 'PUT', cuerpo: { estado } });
