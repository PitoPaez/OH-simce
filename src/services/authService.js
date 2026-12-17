import { borrarSesion, guardarSesion, pedir } from './api.js';

export { leerSesion } from './api.js';

// Devuelve el usuario ({ id, nombres, rol, ... }) y deja guardado el token.
export async function iniciarSesion(nombreUsuario, contrasena) {
  // Se borra antes: con un token vencido guardado, el backend rechazaría hasta el login.
  borrarSesion();
  const sesion = await pedir('/auth/login', { metodo: 'POST', cuerpo: { nombreUsuario, contrasena } });
  guardarSesion(sesion);
  return sesion.usuario;
}

// El token es stateless: cerrar sesión es olvidarlo en este navegador.
export function cerrarSesion() {
  borrarSesion();
}

export const cambiarContrasena = (actual, nueva) =>
  pedir('/auth/contrasena', { metodo: 'PUT', cuerpo: { actual, nueva } });
