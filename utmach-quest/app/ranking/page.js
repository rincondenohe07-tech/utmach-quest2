"use client";
import { useEffect, useState } from "react";
import { getLocalHistory } from "../../lib/localHistory";
import { formatoTiempo } from "../../lib/scoring";
import { supabase } from "../../lib/supabaseClient";

const MEDALLAS = ["🥇", "🥈", "🥉"];

export default function RankingPage() {
  const [top, setTop] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [fuente, setFuente] = useState("local");

  useEffect(() => {
    async function cargar() {
      if (supabase) {
        const { data, error } = await supabase
          .from("attempts")
          .select("*")
          .order("puntaje", { ascending: false })
          .order("tiempo_usado_segundos", { ascending: true })
          .limit(20);
        if (!error && data) {
          setTop(
            data.map((d) => ({
              nombre: d.nombre,
              curso: d.curso,
              puntaje: d.puntaje,
              tiempoUsadoSegundos: d.tiempo_usado_segundos,
              fecha: d.created_at,
            }))
          );
          setFuente("supabase");
          setCargando(false);
          return;
        }
      }
      // Sin Supabase configurado: ranking local (solo en este navegador)
      const hist = getLocalHistory();
      const ordenado = [...hist]
        .sort((a, b) => b.puntaje - a.puntaje || a.tiempoUsadoSegundos - b.tiempoUsadoSegundos)
        .slice(0, 20);
      setTop(ordenado);
      setFuente("local");
      setCargando(false);
    }
    cargar();
  }, []);

  return (
    <main>
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-bold text-brand-700">🏆 Ranking · Top 20</h1>
          <a href="/" className="text-sm text-brand-600 hover:underline">← Volver</a>
        </div>

        {fuente === "local" && (
          <p className="text-xs text-amber-600 bg-amber-50 rounded-lg px-3 py-2 mb-4">
            Supabase no está configurado: este ranking solo incluye los intentos guardados en este
            navegador. Configura las variables de entorno para un ranking compartido entre todos los
            estudiantes (ver README).
          </p>
        )}

        {cargando ? (
          <p className="text-gray-400 text-center py-10">Cargando...</p>
        ) : top.length === 0 ? (
          <p className="text-gray-400 text-center py-10">Todavía no hay intentos registrados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b">
                <th className="py-2 w-10">#</th>
                <th className="py-2">Estudiante</th>
                <th className="py-2">Curso</th>
                <th className="py-2 text-right">Puntaje</th>
                <th className="py-2 text-right">Tiempo</th>
              </tr>
            </thead>
            <tbody>
              {top.map((t, i) => (
                <tr key={i} className={`border-b last:border-0 ${i < 3 ? "font-semibold" : ""}`}>
                  <td className="py-2">{MEDALLAS[i] || i + 1}</td>
                  <td className="py-2">{t.nombre}</td>
                  <td className="py-2 text-gray-500">{t.curso}</td>
                  <td className="py-2 text-right text-brand-700">{t.puntaje}/1000</td>
                  <td className="py-2 text-right text-gray-500">{formatoTiempo(t.tiempoUsadoSegundos)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
