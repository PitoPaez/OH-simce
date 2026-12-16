import { pedir } from './api.js';

// Todas piden el token del profesor.

export function entrarProfesor(nombreUsuario, contrasena) {
  return pedir('/auth/login', { metodo: 'POST', cuerpo: { nombreUsuario, contrasena } });
}

export const listarCursos = (token) => pedir('/cursos', { token });
export const listarColegios = (token) => pedir('/colegios', { token });

// { idColegio, letra, anio }
export const crearCurso = (token, datos) => pedir('/cursos', { metodo: 'POST', cuerpo: datos, token });

export const cambiarCodigo = (token, idCurso) => pedir(`/cursos/${idCurso}/codigo`, { metodo: 'POST', token });

export const listarEstudiantes = (token, idCurso) => pedir(`/cursos/${idCurso}/estudiantes`, { token });

// { nombres, primerApellido, segundoApellido?, nombreUsuario? } -> { estudiante, pin, avisos }
export const agregarEstudiante = (token, idCurso, datos) =>
  pedir(`/cursos/${idCurso}/estudiantes`, { metodo: 'POST', cuerpo: datos, token });

export const agregarEstudiantesLote = (token, idCurso, estudiantes) =>
  pedir(`/cursos/${idCurso}/estudiantes/lote`, { metodo: 'POST', cuerpo: { estudiantes }, token });

export const actualizarEstudiante = (token, idCurso, idEstudiante, datos) =>
  pedir(`/cursos/${idCurso}/estudiantes/${idEstudiante}`, { metodo: 'PUT', cuerpo: datos, token });

export const cambiarActivo = (token, idCurso, idEstudiante, activo) =>
  pedir(`/cursos/${idCurso}/estudiantes/${idEstudiante}/activo`, { metodo: 'PUT', cuerpo: { activo }, token });

// { idEstudiante, usuarioParaEntrar, pin }
export const verPin = (token, idCurso, idEstudiante) =>
  pedir(`/cursos/${idCurso}/estudiantes/${idEstudiante}/pin`, { token });

// Da un PIN nuevo y desbloquea la cuenta.
export const darPinNuevo = (token, idCurso, idEstudiante) =>
  pedir(`/cursos/${idCurso}/estudiantes/${idEstudiante}/pin`, { metodo: 'POST', token });

export const obtenerCredenciales = (token, idCurso) => pedir(`/cursos/${idCurso}/credenciales`, { token });
