import { leerSesion, pedir } from './api.js';

// Registra la práctica de un estudiante con sesión: la sesión, cada ejercicio (intento),
// sus respuestas, las pistas y cómo terminó. Así el profesor puede ver sus métricas.
// Todo va en segundo plano: si el backend falla, la práctica sigue igual.

const SIN_REGISTRO = {
  abrir() {},
  responder() {},
  pista() {},
  terminar() {},
  cerrar() {},
};

function avisar(error) {
  console.info('No se pudo registrar la práctica:', error.message);
  return null;
}

// modo: 'EJE' (con idEje) o 'MIXTA'.
export function iniciarRegistro(modo, idEje) {
  if (leerSesion()?.usuario?.rol !== 'ESTUDIANTE') return SIN_REGISTRO;

  const idSesion = pedir('/sesiones', { metodo: 'POST', cuerpo: { modo, idEje: idEje ?? null } })
    .then((s) => s.id)
    .catch(avisar);
  // Por ejercicio: el id de su intento y una cola para que todo llegue en orden.
  const intentos = new Map();

  function enIntento(idEjercicio, accion) {
    const intento = intentos.get(idEjercicio);
    if (!intento) return;
    intento.cola = intento.cola
      .then(() => intento.id)
      .then((id) => (id ? accion(id) : null))
      .catch(avisar);
  }

  return {
    abrir(idEjercicio) {
      if (intentos.has(idEjercicio)) return; // volvió con las flechas: sigue el mismo intento
      const id = idSesion
        .then((s) => (s ? pedir(`/sesiones/${s}/intentos`, { metodo: 'POST', cuerpo: { idEjercicio } }) : null))
        .then((intento) => intento?.id ?? null)
        .catch(avisar);
      intentos.set(idEjercicio, { id, cola: id });
    },

    // Una alternativa se envía con su idOpcion; lo demás (interactivos, herramientas), como valor.
    responder(idEjercicio, { idOpcion, valor }) {
      const cuerpo = idOpcion != null ? { idOpcion } : { valor: String(valor) };
      enIntento(idEjercicio, (id) => pedir(`/intentos/${id}/respuestas`, { metodo: 'POST', cuerpo }));
    },

    pista(idEjercicio, numero) {
      enIntento(idEjercicio, (id) => pedir(`/intentos/${id}/pistas`, { metodo: 'POST', cuerpo: { numero } }));
    },

    terminar(idEjercicio, vioSolucion) {
      enIntento(idEjercicio, (id) =>
        pedir(`/intentos/${id}/terminar`, { metodo: 'PUT', cuerpo: { vioSolucion } }));
    },

    // Espera a que termine lo pendiente de cada ejercicio y cierra la sesión.
    cerrar() {
      const pendientes = [...intentos.values()].map((i) => i.cola);
      Promise.all(pendientes)
        .then(() => idSesion)
        .then((s) => (s ? pedir(`/sesiones/${s}/cerrar`, { metodo: 'PUT' }) : null))
        .catch(avisar);
    },
  };
}

// El estudiante pide entrar a un curso con el código que le dio su profesor.
export const unirmeACurso = (codigoAcceso) => pedir('/inscripciones', { metodo: 'POST', cuerpo: { codigoAcceso } });

export const misInscripciones = () => pedir('/inscripciones/mias');
