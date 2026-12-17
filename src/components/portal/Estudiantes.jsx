import { useCallback, useState } from 'react';
import {
  actualizarEstudiante,
  agregarEstudiante,
  listarEstudiantes,
  quitarEstudiante,
  verificarInscripcion,
} from '../../services/estudianteService.js';
import { metricasEstudiantes } from '../../services/metricaService.js';
import { EstadoCarga, Medidor } from './comun.jsx';
import { cantidad, decimal, duracion, fechaCorta, haceCuanto, nombreCompleto, useDatos } from './datos.js';
import FormEstudiante from './FormEstudiante.jsx';

// Los estudiantes del curso con su avance, y las solicitudes para entrar.
export default function Estudiantes({ idCurso, dias, puedeEditar, onVerEstudiante }) {
  const cargar = useCallback(
    () =>
      Promise.all([
        listarEstudiantes(idCurso),
        metricasEstudiantes(idCurso, dias),
        listarEstudiantes(idCurso, 'PENDIENTE'),
      ]).then(([cuentas, metricas, pendientes]) => {
        const porId = new Map(metricas.map((m) => [m.id, m]));
        return { filas: cuentas.map((c) => ({ ...c, metricas: porId.get(c.id) })), pendientes };
      }),
    [idCurso, dias],
  );
  const { datos, cargando, error, recargar } = useDatos(cargar);
  // formulario: null, 'nuevo' o el id del estudiante que se edita; quitando: id que pide confirmación.
  const [formulario, setFormulario] = useState(null);
  const [quitando, setQuitando] = useState(null);
  const [aviso, setAviso] = useState(null);
  const [errorAccion, setErrorAccion] = useState('');

  async function hacer(accion, mensaje) {
    setErrorAccion('');
    try {
      const resultado = await accion();
      setAviso(mensaje ? mensaje(resultado) : null);
      recargar();
    } catch (e) {
      setErrorAccion(e.message);
    }
  }

  async function crear(cuerpo) {
    const nuevo = await agregarEstudiante(idCurso, cuerpo);
    setFormulario(null);
    setAviso({ credenciales: { nombre: nombreCompleto(nuevo), usuario: nuevo.nombreUsuario, contrasena: cuerpo.contrasena } });
    recargar();
  }

  async function editar(id, cuerpo) {
    const editado = await actualizarEstudiante(idCurso, id, cuerpo);
    setFormulario(null);
    setAviso(
      cuerpo.contrasena
        ? { credenciales: { nombre: nombreCompleto(editado), usuario: editado.nombreUsuario, contrasena: cuerpo.contrasena } }
        : { texto: `Se guardaron los datos de ${nombreCompleto(editado)}.` },
    );
    recargar();
  }

  const filas = datos?.filas ?? [];
  const pendientes = datos?.pendientes ?? [];

  return (
    <>
      {aviso?.credenciales && (
        <div className="mensaje mensaje--ok credenciales" role="status">
          <p>
            Entrégale estos datos a <strong>{aviso.credenciales.nombre}</strong> para que entre:
          </p>
          <p className="credenciales__datos">
            Usuario <code>{aviso.credenciales.usuario}</code> · Contraseña <code>{aviso.credenciales.contrasena}</code>
          </p>
          <button type="button" className="boton boton--texto" onClick={() => setAviso(null)}>
            Listo
          </button>
        </div>
      )}
      {aviso?.texto && (
        <p className="mensaje mensaje--ok" role="status">
          {aviso.texto}
        </p>
      )}
      {errorAccion && (
        <p className="mensaje mensaje--error" role="alert">
          {errorAccion}
        </p>
      )}

      {puedeEditar && formulario === null && (
        <div className="portal__acciones">
          <button type="button" className="boton boton--principal" onClick={() => setFormulario('nuevo')}>
            Agregar estudiante
          </button>
        </div>
      )}
      {formulario === 'nuevo' && <FormEstudiante onGuardar={crear} onCancelar={() => setFormulario(null)} />}

      <EstadoCarga cargando={cargando && !datos} error={error} onReintentar={recargar}>
        {pendientes.length > 0 && (
          <section className="tarjeta seccion">
            <h2>Piden entrar al curso</h2>
            <p className="seccion__nota">Usaron el código del curso. Acepta solo a tus estudiantes.</p>
            <ul className="pendientes">
              {pendientes.map((p) => (
                <li key={p.idInscripcion}>
                  <span>
                    <strong>{nombreCompleto(p)}</strong> <span className="tabla__secundario">@{p.nombreUsuario} · pidió el {fechaCorta(p.fechaSolicitud)}</span>
                  </span>
                  {puedeEditar && (
                    <span className="pendientes__acciones">
                      <button
                        type="button"
                        className="boton boton--suave"
                        onClick={() =>
                          hacer(() => verificarInscripcion(p.idInscripcion, 'APROBADA'), () => ({
                            texto: `${nombreCompleto(p)} ya está en el curso.`,
                          }))
                        }
                      >
                        Aceptar
                      </button>
                      <button
                        type="button"
                        className="boton boton--texto"
                        onClick={() => hacer(() => verificarInscripcion(p.idInscripcion, 'RECHAZADA'))}
                      >
                        Rechazar
                      </button>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {filas.length === 0 ? (
          <p className="vacio">
            Todavía no hay estudiantes en este curso.
            {puedeEditar && ' Agrégalos con "Agregar estudiante" o comparte el código del curso.'}
          </p>
        ) : (
          <div className="tarjeta tabla-envoltura">
            <table className="tabla">
              <thead>
                <tr>
                  <th scope="col">Estudiante</th>
                  <th scope="col">Última práctica</th>
                  <th scope="col" className="num">Terminados</th>
                  <th scope="col">A la primera</th>
                  <th scope="col" className="num">Tiempo</th>
                  <th scope="col" className="num">Pistas</th>
                  <th scope="col">
                    <span className="solo-lector">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filas.map((e) => {
                  const ind = e.metricas?.indicadores;
                  if (formulario === e.id) {
                    return (
                      <tr key={e.id}>
                        <td colSpan={7}>
                          <FormEstudiante estudiante={e} onGuardar={(c) => editar(e.id, c)} onCancelar={() => setFormulario(null)} />
                        </td>
                      </tr>
                    );
                  }
                  return (
                    <tr key={e.id}>
                      <td>
                        <button type="button" className="enlace tabla__principal" onClick={() => onVerEstudiante(e)}>
                          {nombreCompleto(e)}
                        </button>
                        <span className="tabla__secundario">
                          @{e.nombreUsuario}
                          {!e.activo && <span className="etiqueta etiqueta--aviso">Cuenta desactivada</span>}
                        </span>
                      </td>
                      <td>
                        {haceCuanto(e.metricas?.ultimaSesion)}
                        {e.metricas?.sesiones > 0 && (
                          <span className="tabla__secundario">{cantidad(e.metricas.sesiones, 'sesión', 'sesiones')}</span>
                        )}
                      </td>
                      <td className="num">{ind?.terminados ?? 0}</td>
                      <td>
                        <Medidor
                          valor={ind?.pctALaPrimera ?? null}
                          detalle={ind ? `${ind.aLaPrimera} de ${ind.terminados} a la primera` : undefined}
                        />
                      </td>
                      <td className="num">{duracion(ind?.segundosPromedio)}</td>
                      <td className="num">{decimal(ind?.pistasPromedio)}</td>
                      <td className="tabla__acciones">
                        {quitando === e.id ? (
                          <span className="confirmar">
                            ¿Quitar del curso?
                            <button
                              type="button"
                              className="boton boton--suave"
                              onClick={() => {
                                setQuitando(null);
                                hacer(() => quitarEstudiante(idCurso, e.id), () => ({
                                  texto: `${nombreCompleto(e)} ya no está en el curso. Su cuenta y su historial se conservan.`,
                                }));
                              }}
                            >
                              Sí, quitar
                            </button>
                            <button type="button" className="boton boton--texto" onClick={() => setQuitando(null)}>
                              No
                            </button>
                          </span>
                        ) : (
                          <>
                            <button type="button" className="boton boton--texto" onClick={() => onVerEstudiante(e)}>
                              Ver avance
                            </button>
                            {puedeEditar && (
                              <>
                                <button type="button" className="boton boton--texto" onClick={() => setFormulario(e.id)}>
                                  Editar
                                </button>
                                <button type="button" className="boton boton--texto" onClick={() => setQuitando(e.id)}>
                                  Quitar
                                </button>
                              </>
                            )}
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </EstadoCarga>
    </>
  );
}
