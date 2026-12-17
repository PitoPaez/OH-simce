import { useState } from 'react';
import { contrasenaSugerida, usuarioSugerido } from './datos.js';

// Crear (sin "estudiante") o editar (con "estudiante") la cuenta de un estudiante del curso.
// onGuardar recibe los datos y devuelve una promesa; si falla, el error se muestra aquí.
export default function FormEstudiante({ estudiante, onGuardar, onCancelar }) {
  const editando = Boolean(estudiante);
  const [datos, setDatos] = useState({
    nombres: estudiante?.nombres ?? '',
    apellidos: estudiante?.apellidos ?? '',
    nombreUsuario: estudiante?.nombreUsuario ?? '',
    correo: estudiante?.correo ?? '',
    activo: estudiante?.activo ?? true,
    contrasena: editando ? '' : contrasenaSugerida(),
  });
  const [usuarioTocado, setUsuarioTocado] = useState(editando);
  const [error, setError] = useState(null);
  const [enviando, setEnviando] = useState(false);

  function cambiar(campo, valor) {
    setDatos((d) => {
      const nuevo = { ...d, [campo]: valor };
      // Mientras el profesor no lo escriba a mano, el usuario se arma con el nombre y el apellido.
      if (!usuarioTocado && (campo === 'nombres' || campo === 'apellidos')) {
        nuevo.nombreUsuario = usuarioSugerido(nuevo.nombres, nuevo.apellidos);
      }
      return nuevo;
    });
  }

  async function guardar(evento) {
    evento.preventDefault();
    setEnviando(true);
    setError(null);
    const cuerpo = {
      nombres: datos.nombres.trim(),
      apellidos: datos.apellidos.trim(),
      correo: datos.correo.trim() || null,
      ...(editando
        ? { activo: datos.activo, contrasena: datos.contrasena || null }
        : { nombreUsuario: datos.nombreUsuario.trim(), contrasena: datos.contrasena }),
    };
    try {
      await onGuardar(cuerpo);
    } catch (e) {
      setError(e);
      setEnviando(false);
    }
  }

  const errorDe = (campo) => error?.campos?.[campo];

  return (
    <form className="tarjeta formulario" onSubmit={guardar} noValidate>
      <h2>{editando ? `Editar a ${estudiante.nombres}` : 'Agregar estudiante'}</h2>
      <div className="formulario__fila">
        <label className="dato dato--ancho">
          <span>Nombres</span>
          <input value={datos.nombres} onChange={(e) => cambiar('nombres', e.target.value)} required autoFocus />
          {errorDe('nombres') && <small className="dato__error">{errorDe('nombres')}</small>}
        </label>
        <label className="dato dato--ancho">
          <span>Apellidos</span>
          <input value={datos.apellidos} onChange={(e) => cambiar('apellidos', e.target.value)} required />
          {errorDe('apellidos') && <small className="dato__error">{errorDe('apellidos')}</small>}
        </label>
      </div>
      <div className="formulario__fila">
        <label className="dato dato--ancho">
          <span>Usuario para entrar</span>
          <input
            value={datos.nombreUsuario}
            disabled={editando}
            autoCapitalize="none"
            spellCheck="false"
            onChange={(e) => {
              setUsuarioTocado(true);
              cambiar('nombreUsuario', e.target.value);
            }}
          />
          {errorDe('nombreUsuario') && <small className="dato__error">{errorDe('nombreUsuario')}</small>}
        </label>
        <label className="dato dato--ancho">
          <span>{editando ? 'Nueva contraseña (opcional)' : 'Contraseña'}</span>
          <span className="dato__con-boton">
            <input
              value={datos.contrasena}
              onChange={(e) => cambiar('contrasena', e.target.value)}
              placeholder={editando ? 'Déjala vacía para no cambiarla' : ''}
              autoComplete="new-password"
              spellCheck="false"
            />
            <button type="button" className="boton boton--texto" onClick={() => cambiar('contrasena', contrasenaSugerida())}>
              Generar
            </button>
          </span>
          {errorDe('contrasena') && <small className="dato__error">{errorDe('contrasena')}</small>}
        </label>
      </div>
      <div className="formulario__fila">
        <label className="dato dato--ancho">
          <span>Correo (opcional)</span>
          <input type="email" value={datos.correo} onChange={(e) => cambiar('correo', e.target.value)} />
          {errorDe('correo') && <small className="dato__error">{errorDe('correo')}</small>}
        </label>
        {editando && (
          <label className="dato dato--casilla">
            <input type="checkbox" checked={datos.activo} onChange={(e) => cambiar('activo', e.target.checked)} />
            <span>Cuenta activa (si la desactivas, no puede entrar)</span>
          </label>
        )}
      </div>

      {error && !error.campos && <p className="mensaje mensaje--error">{error.message}</p>}
      <div className="formulario__acciones">
        <button type="submit" className="boton boton--principal" disabled={enviando}>
          {enviando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Agregar al curso'}
        </button>
        <button type="button" className="boton boton--suave" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
