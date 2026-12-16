// Comunicación con el backend (repositorio Backend_OH) para cuentas, cursos y PIN.
// La dirección se cambia con la variable VITE_API_BASE_URL (archivo .env).
const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8085/api';

const CLAVE_SESION = 'oh-simce-sesion';

// { token, usuario: { id, nombres, apellidos, rol, ... } } o null.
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
    // Sin almacenamiento (modo privado): la sesión dura solo mientras la página esté abierta.
  }
}

export function cerrarSesion() {
  try {
    localStorage.removeItem(CLAVE_SESION);
  } catch {
    // Nada que borrar.
  }
}

// Llama al backend. Si responde con error, lanza un Error con message (texto para mostrar) y estado (código HTTP).
// Si el token venció (401 con sesión iniciada), avisa con el evento "sesion-vencida".
export async function pedir(ruta, { metodo = 'GET', cuerpo, token } = {}) {
  const cabeceras = { 'Content-Type': 'application/json' };
  if (token) cabeceras.Authorization = `Bearer ${token}`;
  let respuesta;
  try {
    respuesta = await fetch(`${API_BASE}${ruta}`, {
      method: metodo,
      headers: cabeceras,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      cache: 'no-store',
    });
  } catch {
    throw Object.assign(new Error('No se pudo conectar con el servidor. Revisa tu conexión.'), { estado: 0 });
  }
  const texto = await respuesta.text();
  const datos = texto ? JSON.parse(texto) : null;
  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      window.dispatchEvent(new Event('sesion-vencida'));
    }
    const campos = datos?.campos ? Object.values(datos.campos).join('. ') : '';
    const mensaje = datos?.mensaje ? `${datos.mensaje}${campos ? `: ${campos}` : ''}` : `Error ${respuesta.status}`;
    throw Object.assign(new Error(mensaje), { estado: respuesta.status });
  }
  return datos;
}
