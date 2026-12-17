import { consulta, pedir } from './api.js';

// dias: 7, 30 o null (todo).
export const metricasCurso = (idCurso, dias) => pedir(`/cursos/${idCurso}/metricas${consulta({ dias })}`);

export const metricasEstudiantes = (idCurso, dias) =>
  pedir(`/cursos/${idCurso}/metricas/estudiantes${consulta({ dias })}`);

export const detalleEstudiante = (idCurso, idEstudiante, dias) =>
  pedir(`/cursos/${idCurso}/metricas/estudiantes/${idEstudiante}${consulta({ dias })}`);
