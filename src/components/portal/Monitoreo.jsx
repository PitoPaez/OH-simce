import { useCallback } from 'react';
import { metricasCurso } from '../../services/metricaService.js';
import { EstadoCarga, Ficha, Medidor } from './comun.jsx';
import { EJES, cantidad, decimal, duracion, enunciadoCorto, porcentaje, useDatos } from './datos.js';

// Lo que hay detrás de cada número, para el texto al pasar el mouse.
function resumenIndicadores(i) {
  return `${i.aLaPrimera} de ${i.terminados} a la primera · ${duracion(i.segundosPromedio)} por ejercicio · ${decimal(i.pistasPromedio)} pistas`;
}

export function PorEje({ ejes }) {
  return (
    <ul className="medidores">
      {ejes.map((e) => (
        <li key={e.idEje ?? 'sin-eje'} className="medidores__fila">
          <span className="medidores__nombre">
            <span className="chip-eje" style={{ '--eje': `var(--eje-${e.idEje})` }} aria-hidden="true" />
            {e.nombre ?? EJES[e.idEje] ?? 'Sin eje'}
          </span>
          <Medidor valor={e.indicadores.pctALaPrimera} detalle={resumenIndicadores(e.indicadores)} />
          <span className="medidores__detalle">
            {cantidad(e.indicadores.terminados, 'terminado', 'terminados')} · {duracion(e.indicadores.segundosPromedio)}{' '}
            por ejercicio · {decimal(e.indicadores.erroresPromedio)} errores y {decimal(e.indicadores.pistasPromedio)}{' '}
            pistas en promedio
          </span>
        </li>
      ))}
    </ul>
  );
}

export default function Monitoreo({ idCurso, dias, onVerEstudiantes }) {
  const cargar = useCallback(() => metricasCurso(idCurso, dias), [idCurso, dias]);
  const { datos: m, cargando, error, recargar } = useDatos(cargar);

  return (
    <EstadoCarga cargando={cargando} error={error} onReintentar={recargar}>
      {m && (
        <>
          <div className="fichas">
            <Ficha
              titulo="Estudiantes"
              valor={m.estudiantes}
              detalle={
                m.pendientes > 0 ? (
                  <button type="button" className="enlace" onClick={onVerEstudiantes}>
                    {m.pendientes} por aceptar
                  </button>
                ) : (
                  'en el curso'
                )
              }
            />
            <Ficha titulo="Practicaron esta semana" valor={m.activosSemana} detalle={`de ${m.estudiantes}`} />
            <Ficha
              titulo="Ejercicios terminados"
              valor={m.indicadores.terminados}
              detalle={`en ${cantidad(m.sesiones, 'sesión', 'sesiones')}`}
            />
            <Ficha
              titulo="A la primera"
              valor={porcentaje(m.indicadores.pctALaPrimera)}
              detalle={`${m.indicadores.aLaPrimera} de ${m.indicadores.terminados}`}
            />
            <Ficha titulo="Tiempo por ejercicio" valor={duracion(m.indicadores.segundosPromedio)} detalle="promedio" />
            <Ficha
              titulo="Pistas por ejercicio"
              valor={decimal(m.indicadores.pistasPromedio)}
              detalle={`${m.indicadores.vieronSolucion} con la solución vista · ${m.indicadores.abandonados} sin terminar`}
            />
          </div>

          {m.indicadores.intentos === 0 ? (
            <p className="vacio">
              Todavía no hay práctica en este período. Las métricas aparecen cuando tus estudiantes practican con su
              cuenta.
            </p>
          ) : (
            <>
              <section className="tarjeta seccion">
                <h2>Cómo va cada eje</h2>
                <p className="seccion__nota">Porcentaje de ejercicios resueltos a la primera, sin errores ni ver la solución.</p>
                <PorEje ejes={m.porEje} />
              </section>

              <section className="tarjeta seccion">
                <h2>Ejercicios que más cuestan</h2>
                <p className="seccion__nota">Los que menos salen a la primera en el curso.</p>
                <div className="tabla-envoltura">
                  <table className="tabla">
                    <thead>
                      <tr>
                        <th scope="col">Ejercicio</th>
                        <th scope="col">A la primera</th>
                        <th scope="col" className="num">Estudiantes</th>
                        <th scope="col" className="num">Errores</th>
                        <th scope="col" className="num">Tiempo</th>
                        <th scope="col" className="num">Pistas</th>
                        <th scope="col" className="num">Sin terminar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {m.ejerciciosDificiles.map((e) => (
                        <tr key={e.idEjercicio}>
                          <td>
                            <span className="tabla__principal">{enunciadoCorto(e.enunciado, 110)}</span>
                            <span className="tabla__secundario">{EJES[e.eje] ?? e.eje} · {e.idEjercicio}</span>
                          </td>
                          <td>
                            <Medidor valor={e.indicadores.pctALaPrimera} detalle={resumenIndicadores(e.indicadores)} />
                          </td>
                          <td className="num">{e.estudiantes}</td>
                          <td className="num">{decimal(e.indicadores.erroresPromedio)}</td>
                          <td className="num">{duracion(e.indicadores.segundosPromedio)}</td>
                          <td className="num">{decimal(e.indicadores.pistasPromedio)}</td>
                          <td className="num">{e.indicadores.abandonados}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="tarjeta seccion">
                <h2>Errores más frecuentes</h2>
                <p className="seccion__nota">Las respuestas equivocadas que más se repiten, con el error que suele haber detrás.</p>
                {m.erroresFrecuentes.length === 0 ? (
                  <p className="vacio">No hay respuestas equivocadas en este período.</p>
                ) : (
                  <ol className="errores">
                    {m.erroresFrecuentes.map((e) => (
                      <li key={`${e.idEjercicio}-${e.respuesta}`} className="errores__item">
                        <p className="errores__respuesta">
                          <span>
                            {e.respuesta === 'otro' ? (
                              'Respondieron algo que no estaba previsto'
                            ) : (
                              <>
                                Respondieron <strong>«{e.respuesta}»</strong>
                              </>
                            )}
                          </span>
                          <span className="errores__veces">
                            {cantidad(e.veces, 'vez', 'veces')} · {cantidad(e.estudiantes, 'estudiante', 'estudiantes')}
                          </span>
                        </p>
                        {e.feedback && <p className="errores__feedback">{e.feedback}</p>}
                        <p className="errores__enunciado">{enunciadoCorto(e.enunciado, 120)}</p>
                      </li>
                    ))}
                  </ol>
                )}
              </section>
            </>
          )}
        </>
      )}
    </EstadoCarga>
  );
}
