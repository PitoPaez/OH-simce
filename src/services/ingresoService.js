import { pedir } from './api.js';

// Rutas públicas: el estudiante todavía no ha entrado.

// { codigo, curso: "4° básico A 2026", colegio }
export function obtenerCurso(codigo) {
  return pedir(`/ingreso/cursos/${encodeURIComponent(codigo.trim())}`);
}

// { existe, numeros: [1, 3] }: si numeros trae algo, el niño elige el suyo en la casilla.
export function obtenerNumeros(codigo, nombre) {
  return pedir(`/ingreso/cursos/${encodeURIComponent(codigo)}/numeros?nombre=${encodeURIComponent(nombre)}`);
}

// { codigoCurso, nombreUsuario, numero?, pin } -> { token, usuario }
export function entrarEstudiante(datos) {
  return pedir('/ingreso', { metodo: 'POST', cuerpo: datos });
}
