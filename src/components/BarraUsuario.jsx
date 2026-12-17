import { useState } from 'react';
import { unirmeACurso } from '../services/practicaService.js';
import '../portal.css';

// Arriba de la pantalla de inicio del estudiante: quién está practicando y cómo salir.
export default function BarraUsuario({ usuario, onSalir }) {
  const [abierto, setAbierto] = useState(false);
  const [codigo, setCodigo] = useState('');
  const [mensaje, setMensaje] = useState(null);

  async function unirme(evento) {
    evento.preventDefault();
    if (!codigo.trim()) return;
    try {
      const inscripcion = await unirmeACurso(codigo.trim());
      setMensaje({ tipo: 'ok', texto: `Listo. Le pediste entrar a ${inscripcion.curso}; tu profesor tiene que aceptarte.` });
      setCodigo('');
    } catch (e) {
      setMensaje({ tipo: 'error', texto: e.message });
    }
  }

  if (!usuario) {
    return (
      <div className="barra-usuario">
        <span>Estás practicando sin cuenta.</span>
        <button type="button" className="boton boton--texto" onClick={onSalir}>
          Iniciar sesión
        </button>
      </div>
    );
  }

  return (
    <div className="barra-usuario">
      <span>
        Hola, <strong>{usuario.nombres}</strong>
      </span>
      <span className="barra-usuario__acciones">
        <button type="button" className="boton boton--texto" onClick={() => setAbierto(!abierto)} aria-expanded={abierto}>
          Unirme a un curso
        </button>
        <button type="button" className="boton boton--texto" onClick={onSalir}>
          Cerrar sesión
        </button>
      </span>
      {abierto && (
        <form className="barra-usuario__unirme" onSubmit={unirme}>
          <label className="dato">
            <span>Código que te dio tu profesor</span>
            <input value={codigo} onChange={(e) => setCodigo(e.target.value.toUpperCase())} maxLength={10} />
          </label>
          <button type="submit" className="boton boton--suave">
            Pedir entrar
          </button>
          {mensaje && <p className={`mensaje mensaje--${mensaje.tipo}`}>{mensaje.texto}</p>}
        </form>
      )}
    </div>
  );
}
