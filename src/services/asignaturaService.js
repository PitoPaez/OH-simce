const API_ASIGNATURAS_URL = import.meta.env.VITE_API_ASIGNATURAS_URL || 'http://localhost:8085/api/asignatura';

export async function obtenerAsignaturas() {
  const res = await fetch(API_ASIGNATURAS_URL);
  if (!res.ok) throw new Error(`Error al obtener asignaturas: ${res.status}`);
  const data = await res.json();
  return data.map((a) => ({
    id: a.codigo || String(a.idAsignatura),
    nombre: a.nombre,
    descripcion: a.descripcion,
  }));
}
