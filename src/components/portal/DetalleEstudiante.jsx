import { useCallback } from 'react';
import { detalleEstudiante } from '../../services/metricaService.js';
import { EstadoCarga, Ficha, FiltroPeriodo } from './comun.jsx';
import {
  EJES,
  cantidad,
  decimal,
  duracion,
  enunciadoCorto,
  fechaHora,
  haceCuanto,
  nombreCompleto,
  porcentaje,
  useDatos,
} from './datos.js';
import { PorEje } from './Monitoreo.jsx';

function tipoSesion(s) {
  if (s.modo === 'EJE') return EJES[s.idEje] ?? s.idEje;
  if (s.modo === 'MIXTA') return 'Práctica mixta';
  return 'Evaluación';
}

function comoLeFue(r) {
  if (r.abandonado) return 'Lo dejó sin terminar';
  const partes = [];
  if (r.errores > 0) partes.push(cantidad(r.errores, 'error', 'errores'));
  if (r.pistas > 0) partes.push(cantidad(r.pistas, 'pista', 'pistas'));
  if (r.vioSolucion) partes.push('vio la solución');
  return partes.join(' · ');
}

// El avance de un estudiante: indicadores, cada eje, sus últimas sesiones y qué le conviene repasar.
export default function DetalleEstudiante({ idCurso, estudiante, dias, onCambiarDias, onVolver }) {
  const cargar = useCallback(() => detalleEstudiante(idCurso, estudiante.id, dias), [idCurso, estudiante.id, dias]);
  const { datos: d, cargando, error, recargar } = useDatos(cargar);
  const ind = d?.estudiante.indicadores;

  return (
    <>
      <div className="portal__controles">
        <button type="button" className="boton boton--texto" onClick={onVolver}>
          ← Volver al curso
        </button>
        <FiltroPeriodo dias={dias} onCambiar={onCambiarDias} />
      </div>
      <h2 className="detalle__nombre">{nombreCompleto(estudiante)}</h2>

      <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
        {d && (
          <>
            <div className="fichas">
              <Ficha titulo="Última práctica" valor={haceCuanto(d.estudiante.ultimaSesion)} detalle={cantidad(d.estudiante.sesiones, 'sesión', 'sesiones')} />
              <Ficha titulo="Ejercicios terminados" valor={ind.terminados} detalle={`${ind.abandonados} sin terminar`} />
              <Ficha titulo="A la primera" valor={porcentaje(ind.pctALaPrimera)} detalle={`${ind.aLaPrimera} de ${ind.terminados}`} />
              <Ficha titulo="Tiempo por ejercicio" valor={duracion(ind.segundosPromedio)} detalle="promedio" />
              <Ficha
                titulo="Pistas por ejercicio"
                valor={decimal(ind.pistasPromedio)}
                detalle={`vio la solución ${cantidad(ind.vieronSolucion, 'vez', 'veces')}`}
              />
            </div>

            {ind.intentos === 0 ? (
              <p className="vacio">No ha practicado con su cuenta en este período.</p>
            ) : (
              <>
                <section className="tarjeta seccion">
                  <h2>Cómo le va en cada eje</h2>
                  <p className="seccion__nota">Porcentaje de ejercicios resueltos a la primera.</p>
                  <PorEje ejes={d.porEje} />
                </section>

                <section className="tarjeta seccion">
                  <h2>Para repasar</h2>
                  <p className="seccion__nota">La última vez que hizo estos ejercicios no le salieron a la primera.</p>
                  {d.paraRepasar.length === 0 ? (
                    <p className="vacio">Todo lo que ha hecho le salió a la primera.</p>
                  ) : (
                    <ul className="repaso">
                      {d.paraRepasar.map((r) => (
                        <li key={r.idEjercicio}>
                          <p className="tabla__principal">{enunciadoCorto(r.enunciado, 150)}</p>
                          <p className="tabla__secundario">
                            {EJES[r.eje] ?? r.eje} · {fechaHora(r.fecha)} · {comoLeFue(r)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </>
            )}

            {d.ultimasSesiones.length > 0 && (
              <section className="tarjeta seccion">
                <h2>Últimas sesiones</h2>
                <div className="tabla-envoltura">
                  <table className="tabla">
                    <thead>
                      <tr>
                        <th scope="col">Cuándo</th>
                        <th scope="col">Qué practicó</th>
                        <th scope="col" className="num">Duración</th>
                        <th scope="col" className="num">Ejercicios</th>
                        <th scope="col" className="num">A la primera</th>
                      </tr>
                    </thead>
                    <tbody>
                      {d.ultimasSesiones.map((s) => (
                        <tr key={s.id}>
                          <td>{fechaHora(s.inicio)}</td>
                          <td>{tipoSesion(s)}</td>
                          <td className="num">
                            {s.fin ? duracion((new Date(s.fin) - new Date(s.inicio)) / 1000) : 'En curso'}
                          </td>
                          <td className="num">{s.ejercicios}</td>
                          <td className="num">{s.aLaPrimera}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </EstadoCarga>
    </>
  );
}
