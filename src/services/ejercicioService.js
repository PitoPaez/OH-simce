const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8085/api/ejercicio/completo';

// El backend marca la alternativa correcta con "esCorrecta"; la práctica usa "correcta".
function normalizar(ejercicio) {
  if (!Array.isArray(ejercicio.opciones)) return ejercicio;
  return {
    ...ejercicio,
    opciones: ejercicio.opciones.map((o) => ({ ...o, correcta: o.correcta ?? o.esCorrecta === true })),
  };
}

export async function obtenerEjercicios() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error(`Error al obtener ejercicios: ${res.status}`);
  const lista = await res.json();
  return Array.isArray(lista) ? lista.map(normalizar) : lista;
}

export async function obtenerEjercicioPorId(id) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(id)}`);
  if (!res.ok) throw new Error(`Error al obtener ejercicio ${id}: ${res.status}`);
  return normalizar(await res.json());
}

export async function crearEjercicio(ejercicio) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ejercicio),
  });
  if (!res.ok) throw new Error(`Error al crear ejercicio: ${res.status}`);
  return res.json();
}

export async function actualizarEjercicio(id, ejercicio) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ejercicio),
  });
  if (!res.ok) throw new Error(`Error al actualizar ejercicio ${id}: ${res.status}`);
  return res.json();
}

export async function eliminarEjercicio(id) {
  const res = await fetch(`${API_URL}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  if (!res.ok) throw new Error(`Error al eliminar ejercicio ${id}: ${res.status}`);
}
