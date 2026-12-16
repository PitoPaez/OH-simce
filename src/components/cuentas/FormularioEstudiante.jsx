import { useState } from 'react';

// Quita tildes, pasa a minúsculas y conserva la ñ: es solo una vista previa; el backend aplica la regla oficial.
function vistaPrevia(nombres, primerApellido) {
  return `${nombres} ${primerApellido}`
    .toLowerCase()
    .replace(/ñ/g, '\uE000')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/\uE000/g, 'ñ')
    .replace(/['’]/g, '')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Para agregar o corregir un estudiante. El profesor escribe el nombre real, con mayúsculas y tildes.
// El nombre de usuario es opcional: si se deja vacío, el sistema lo arma con los nombres + el primer apellido.
export default function FormularioEstudiante({ titulo, inicial, onGuardar, onCancelar }) {
  const [nombres, setNombres] = useState(inicial?.nombres ?? '');
  const [primerApellido, setPrimerApellido] = useState(inicial?.primerApellido ?? '');
  const [segundoApellido, setSegundoApellido] = useState(inicial?.segundoApellido ?? '');
  const [nombreUsuario, setNombreUsuario] = useState(inicial?.nombreUsuario ?? '');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  const automatico = vistaPrevia(nombres, primerApellido);

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setOcupado(true);
    try {
      await onGuardar({
        nombres,
        primerApellido,
        segundoApellido: segundoApellido.trim() || null,
        nombreUsuario: nombreUsuario.trim() || null,
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form className="tarjeta-cuenta formulario-estudiante" onSubmit={guardar}>
      <h3>{titulo}</h3>
      <div className="fila-campos">
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Nombres</span>
          <input className="campo-cuenta__entrada" value={nombres} onChange={(e) => setNombres(e.target.value)} autoFocus />
        </label>
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Primer apellido</span>
          <input
            className="campo-cuenta__entrada"
            value={primerApellido}
            onChange={(e) => setPrimerApellido(e.target.value)}
          />
        </label>
        <label className="campo-cuenta">
          <span className="campo-cuenta__etiqueta">Segundo apellido (opcional)</span>
          <input
            className="campo-cuenta__entrada"
            value={segundoApellido}
            onChange={(e) => setSegundoApellido(e.target.value)}
          />
        </label>
      </div>
      <label className="campo-cuenta">
        <span className="campo-cuenta__etiqueta">Nombre de usuario (opcional)</span>
        <span className="campo-cuenta__ayuda">
          Si lo dejas vacío, entrará como «{automatico || 'nombres primer-apellido'}». Puedes acortarlo usando
          palabras de su nombre, por ejemplo para nombres compuestos o de otros países.
        </span>
        <input
          className="campo-cuenta__entrada"
          value={nombreUsuario}
          onChange={(e) => setNombreUsuario(e.target.value)}
          placeholder={automatico}
        />
      </label>
      <div className="acciones">
        <button type="submit" className="boton boton--principal" disabled={ocupado || !nombres || !primerApellido}>
          {ocupado ? 'Guardando…' : 'Guardar'}
        </button>
        <button type="button" className="boton boton--texto" onClick={onCancelar}>
          Cancelar
        </button>
      </div>
      {error && (
        <p className="aviso aviso--error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
