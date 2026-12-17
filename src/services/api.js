// Base para las rutas del backend que piden sesión (login con token JWT).
// La dirección se cambia con la variable VITE_API_BASE (archivo .env).
export const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8085/api';

const CLAVE_SESION = 'oh-simce-sesion';

// { token, usuario: { id, nombreUsuario, nombres, apellidos, rol, ... } } o null.
export function leerSesion() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_SESION));
  } catch {
    return null;
  }
}

export function guardarSesion(sesion) {
  try {
    localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
  } catch {
    // Sin almacenamiento (modo privado): la sesión dura hasta recargar la página.
  }
}

export function borrarSesion() {
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    // Nada que borrar.
  }
}

// Si el backend responde con error, lanza un Error con message (texto para mostrar),
// estado (código HTTP) y campos (error de cada dato del formulario).
export async function pedir(ruta, { metodo = 'GET', cuerpo } = {}) {
  const sesion = leerSesion();
  const cabeceras = {};
  if (cuerpo !== undefined) cabeceras['Content-Type'] = 'application/json';
  if (sesion?.token) cabeceras.Authorization = `Bearer ${sesion.token}`;

  let respuesta;
  try {
    respuesta = await fetch(`${API_BASE}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    const error = new Error('No se pudo conectar con el servidor. Revisa que el backend esté funcionando.');
    error.estado = 0;
    throw error;
  }

  if (!respuesta.ok) {
    const datos = await respuesta.json().catch(() => ({}));
    const porDefecto = respuesta.status === 401 ? 'Tu sesión venció. Vuelve a iniciar sesión.'
      : respuesta.status === 403 ? 'No tienes permiso para hacer esto.'
        : `El servidor respondió con el código ${respuesta.status}.`;
    const error = new Error(datos.mensaje ?? porDefecto);
    error.estado = respuesta.status;
    error.campos = datos.campos ?? null;
    throw error;
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

// Para armar ?clave=valor sin los valores vacíos.
export function consulta(parametros) {
  const texto = new URLSearchParams(
    Object.entries(parametros).filter(([, valor]) => valor !== undefined && valor !== null && valor !== ''),
  ).toString();
  return texto ? `?${texto}` : '';
}
