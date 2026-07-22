"use client";
import { useEffect, useState } from "react";
import { getLastAttempt } from "../../lib/localHistory";
import { formatoTiempo } from "../../lib/scoring";

export default function ResultadosPage() {
  const [intento, setIntento] = useState(null);

  useEffect(() => {
    setIntento(getLastAttempt());
  }, []);

  if (!intento) {
    return (
      <main className="text-center py-20">
        <p className="text-gray-500 mb-4">No se encontró ningún intento reciente.</p>
        <a href="/" className="text-brand-600 hover:underline">Volver al inicio</a>
      </main>
    );
  }

  return (
    <main>
      <div className="card mb-6 text-center">
        <p className="text-sm text-gray-500">{intento.nombre} · {intento.curso} {intento.paralelo && `· ${intento.paralelo}`}</p>
        <p className="text-6xl font-extrabold text-brand-700 my-3">{intento.puntaje}<span className="text-2xl text-gray-400">/1000</span></p>
        <div className="flex justify-center gap-6 text-sm mt-4">
          <span className="text-green-600 font-semibold">✔ {intento.correctas} correctas</span>
          <span className="text-red-500 font-semibold">✘ {intento.incorrectas} incorrectas</span>
          <span className="text-gray-500 font-semibold">– {intento.sinResponder} sin responder</span>
        </div>
        <div className="flex justify-center gap-6 text-sm mt-2 text-gray-500">
          <span>{intento.porcentaje}% de aciertos</span>
          <span>⏱ Tiempo usado: {formatoTiempo(intento.tiempoUsadoSegundos)}</span>
        </div>
        <div className="flex justify-center gap-3 mt-6">
          <a href="/" className="btn-secondary">Nuevo intento</a>
          <a href="/ranking" className="btn-primary">Ver ranking</a>
        </div>
      </div>

      <h2 className="text-lg font-bold text-gray-700 mb-3">Revisión detallada</h2>
      <div className="space-y-4">
        {intento.detalle.map((d, i) => (
          <div key={i} className={`card border-l-4 ${d.esCorrecta ? "border-green-400" : "border-red-400"}`}>
            <p className="text-xs uppercase tracking-wide text-brand-600 font-semibold mb-1">
              {d.pregunta.categoria} · Pregunta {i + 1}
            </p>
            <p className="text-gray-800 mb-3">{d.pregunta.pregunta}</p>
            <ul className="space-y-1 text-sm">
              {d.pregunta.opciones.map((op, idx) => {
                const esTuRespuesta = d.seleccion === idx;
                const esCorrecta = d.pregunta.correcta === idx;
                let clase = "text-gray-600";
                if (esCorrecta) clase = "text-green-700 font-semibold";
                else if (esTuRespuesta && !esCorrecta) clase = "text-red-600 font-semibold line-through";
                return (
                  <li key={idx} className={clase}>
                    {String.fromCharCode(65 + idx)}. {op}
                    {esCorrecta && " ✔ (correcta)"}
                    {esTuRespuesta && !esCorrecta && " ✘ (tu respuesta)"}
                  </li>
                );
              })}
              {d.seleccion === null && <li className="text-gray-400 italic">No respondida</li>}
            </ul>
            {d.pregunta.explicacion && (
              <p className="text-xs text-gray-500 mt-3 bg-gray-50 rounded-lg p-3">
                💡 {d.pregunta.explicacion}
              </p>
            )}
          </div>
        ))}
      </div>
    </main>
  );
}
