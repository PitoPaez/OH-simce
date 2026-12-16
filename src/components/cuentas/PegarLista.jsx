import { useState } from 'react';

// Una fila por estudiante: nombres; primer apellido; segundo apellido.
// Acepta columnas separadas por punto y coma, coma o tabulación (lo que queda al copiar desde Excel).
function leerLista(texto) {
  const filas = texto
    .split(/\r?\n/)
    .map((f) => f.trim())
    .filter(Boolean);
  return filas.map((fila, i) => {
    const partes = fila.split(/\t|;|,/).map((p) => p.trim());
    if (partes.length < 2 || !partes[0] || !partes[1]) {
      throw new Error(`Fila ${i + 1} («${fila}»): separa nombres y apellido con punto y coma.`);
    }
    return { nombres: partes[0], primerApellido: partes[1], segundoApellido: partes[2] || null };
  });
}

export default function PegarLista({ onGuardar, onCancelar }) {
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);

  let vista = [];
  let errorLectura = '';
  try {
    vista = texto.trim() ? leerLista(texto) : [];
  } catch (e) {
    errorLectura = e.message;
  }

  async function guardar(evento) {
    evento.preventDefault();
    setError('');
    setOcupado(true);
    try {
      await onGuardar(vista);
    } catch (e) {
      setError(`${e.message}. No se guardó ningún estudiante: corrige la fila y vuelve a intentarlo.`);
    } finally {
      setOcupado(false);
    }
  }

  return (
    <form className="tarjeta-cuenta" onSubmit={guardar}>
      <h3>Pegar la lista del curso</h3>
      <p className="campo-cuenta__ayuda">
        Un estudiante por línea: <strong>nombres; primer apellido; segundo apellido</strong>. También puedes copiar
        tres columnas desde Excel y pegarlas aquí.
      </p>
      <textarea
        className="campo-cuenta__entrada campo-cuenta__entrada--area"
        rows={8}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder={'Ignacio; Aguilar; Antriao\nMaría José; Muñoz; Soto\nJean-Pierre; O\'Connor; Dupont'}
        autoFocus
      />
      {errorLectura ? (
        <p className="aviso aviso--alerta">{errorLectura}</p>
      ) : (
        vista.length > 0 && <p className="texto-suave">Se crearán {vista.length} estudiantes.</p>
      )}
      <div className="acciones">
        <button type="submit" className="boton boton--principal" disabled={ocupado || !vista.length || !!errorLectura}>
          {ocupado ? 'Creando…' : 'Crear estudiantes'}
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
