"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { calcularResultado, formatoTiempo, seleccionarPreguntasAleatorias } from "../../lib/scoring";
import { saveLastAttempt, saveLocalAttempt } from "../../lib/localHistory";
import { supabase } from "../../lib/supabaseClient";

const DURACION_MIN = Number(process.env.NEXT_PUBLIC_EXAM_DURATION_MINUTES || 50);
const NUM_PREGUNTAS = Number(process.env.NEXT_PUBLIC_EXAM_QUESTION_COUNT || 50);

export default function ExamPage() {
  const router = useRouter();
  const [estudiante, setEstudiante] = useState(null);
  const [preguntas, setPreguntas] = useState([]);
  const [actual, setActual] = useState(0);
  const [respuestas, setRespuestas] = useState({});
  const [segundosRestantes, setSegundosRestantes] = useState(DURACION_MIN * 60);
  const [cargando, setCargando] = useState(true);
  const finalizadoRef = useRef(false);

  // Carga inicial: datos del estudiante + banco de preguntas (Supabase si está
  // configurado, si no, el archivo local public/questions.json).
  useEffect(() => {
    const est = sessionStorage.getItem("utmach_quest_estudiante");
    if (!est) {
      router.replace("/");
      return;
    }
    setEstudiante(JSON.parse(est));

    async function cargarBanco() {
      let banco = [];
      if (supabase) {
        const { data, error } = await supabase.from("questions").select("*").eq("activa", true);
        if (!error && data && data.length > 0) {
          banco = data.map((d) => ({ ...d, opciones: typeof d.opciones === "string" ? JSON.parse(d.opciones) : d.opciones }));
        }
      }
      if (banco.length === 0) {
        const res = await fetch("/questions.json");
        banco = await res.json();
      }
      setPreguntas(seleccionarPreguntasAleatorias(banco, NUM_PREGUNTAS));
      setCargando(false);
    }
    cargarBanco();
  }, [router]);

  const finalizarExamen = useCallback(async () => {
    if (finalizadoRef.current) return;
    finalizadoRef.current = true;

    const tiempoUsado = DURACION_MIN * 60 - segundosRestantes;
    const resultado = calcularResultado(preguntas, respuestas, tiempoUsado);

    const intento = {
      ...estudiante,
      ...resultado,
      fecha: new Date().toISOString(),
    };

    saveLastAttempt(intento);
    saveLocalAttempt(intento);

    if (supabase) {
      try {
        const { data: attemptRow } = await supabase
          .from("attempts")
          .insert({
            nombre: estudiante.nombre,
            curso: estudiante.curso,
            paralelo: estudiante.paralelo,
            puntaje: resultado.puntaje,
            correctas: resultado.correctas,
            incorrectas: resultado.incorrectas,
            sin_responder: resultado.sinResponder,
            porcentaje: resultado.porcentaje,
            tiempo_usado_segundos: resultado.tiempoUsadoSegundos,
          })
          .select()
          .single();

        if (attemptRow) {
          const filas = resultado.detalle.map((d, i) => ({
            attempt_id: attemptRow.id,
            question_id: d.pregunta.id,
            respuesta_seleccionada: d.seleccion,
            es_correcta: d.esCorrecta,
            orden: i,
          }));
          await supabase.from("attempt_answers").insert(filas);
        }
      } catch (e) {
        console.warn("No se pudo guardar en Supabase, se usará el historial local.", e);
      }
    }

    router.push("/resultados");
  }, [estudiante, preguntas, respuestas, segundosRestantes, router]);

  // Temporizador
  useEffect(() => {
    if (cargando) return;
    const t = setInterval(() => {
      setSegundosRestantes((s) => {
        if (s <= 1) {
          clearInterval(t);
          finalizarExamen();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [cargando, finalizarExamen]);

  if (cargando || !estudiante) {
    return <div className="text-center py-20 text-gray-500">Cargando examen...</div>;
  }

  const pregunta = preguntas[actual];
  const respondidas = Object.keys(respuestas).length;
  const urgente = segundosRestantes <= 300; // últimos 5 minutos

  function seleccionar(idx) {
    setRespuestas((r) => ({ ...r, [actual]: idx }));
  }

  return (
    <main>
      {/* Encabezado con temporizador */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="font-semibold text-brand-700">{estudiante.nombre}</p>
          <p className="text-xs text-gray-500">{estudiante.curso} {estudiante.paralelo && `· ${estudiante.paralelo}`}</p>
        </div>
        <div className={`text-2xl font-mono font-bold px-4 py-2 rounded-xl ${urgente ? "bg-red-100 text-red-600 animate-pulse" : "bg-brand-50 text-brand-700"}`}>
          ⏱ {formatoTiempo(segundosRestantes)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_260px] gap-4">
        {/* Pregunta actual */}
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs uppercase tracking-wide font-semibold text-brand-600">
              {pregunta.categoria} · Pregunta {actual + 1} de {preguntas.length}
            </span>
          </div>
          <p className="text-lg text-gray-800 mb-6 leading-relaxed">{pregunta.pregunta}</p>

          <div className="space-y-3">
            {pregunta.opciones.map((op, idx) => {
              const seleccionada = respuestas[actual] === idx;
              return (
                <button
                  key={idx}
                  onClick={() => seleccionar(idx)}
                  className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                    seleccionada
                      ? "border-brand-500 bg-brand-50 text-brand-700 font-semibold"
                      : "border-gray-200 hover:border-brand-300"
                  }`}
                >
                  <span className="inline-block w-6 font-bold">{String.fromCharCode(65 + idx)}.</span> {op}
                </button>
              );
            })}
          </div>

          <div className="flex justify-between mt-8">
            <button
              className="btn-secondary"
              disabled={actual === 0}
              onClick={() => setActual((a) => Math.max(0, a - 1))}
            >
              ← Anterior
            </button>
            {actual < preguntas.length - 1 ? (
              <button className="btn-primary" onClick={() => setActual((a) => a + 1)}>
                Siguiente →
              </button>
            ) : (
              <button className="btn-primary" onClick={finalizarExamen}>
                Finalizar examen
              </button>
            )}
          </div>
        </div>

        {/* Panel de navegación */}
        <div className="card h-fit">
          <p className="text-sm font-semibold text-gray-700 mb-1">Progreso</p>
          <p className="text-xs text-gray-500 mb-3">{respondidas} / {preguntas.length} respondidas</p>
          <div className="grid grid-cols-6 md:grid-cols-5 gap-2">
            {preguntas.map((_, idx) => {
              const estado =
                idx === actual ? "actual" : respuestas[idx] !== undefined ? "respondida" : "pendiente";
              const estilos = {
                actual: "bg-brand-500 text-white border-brand-500",
                respondida: "bg-green-100 text-green-700 border-green-300",
                pendiente: "bg-white text-gray-500 border-gray-200",
              };
              return (
                <button
                  key={idx}
                  onClick={() => setActual(idx)}
                  className={`w-9 h-9 rounded-lg border text-xs font-semibold ${estilos[estado]}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
          <button onClick={finalizarExamen} className="btn-primary w-full mt-5 text-sm">
            Finalizar ahora
          </button>
        </div>
      </div>
    </main>
  );
}
