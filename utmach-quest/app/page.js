"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function InicioPage() {
  const router = useRouter();
  const [nombre, setNombre] = useState("");
  const [curso, setCurso] = useState("");
  const [paralelo, setParalelo] = useState("");
  const [error, setError] = useState("");

  function comenzar(e) {
    e.preventDefault();
    if (!nombre.trim() || !curso.trim()) {
      setError("Por favor ingresa tu nombre completo y tu curso.");
      return;
    }
    const estudiante = { nombre: nombre.trim(), curso: curso.trim(), paralelo: paralelo.trim() };
    sessionStorage.setItem("utmach_quest_estudiante", JSON.stringify(estudiante));
    router.push("/exam");
  }

  return (
    <main className="flex flex-col items-center justify-center min-h-[80vh]">
      <div className="card w-full max-w-md">
        <h1 className="text-2xl font-bold text-brand-700 mb-1">UTMACH Quest</h1>
        <p className="text-gray-500 mb-6 text-sm">
          Simulador de práctica para el examen de ingreso a la UTMACH. No es un
          sistema oficial de evaluación.
        </p>

        <form onSubmit={comenzar} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre completo</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ej. María Fernanda Vera Cordero"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Curso</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={curso}
              onChange={(e) => setCurso(e.target.value)}
              placeholder="Ej. 3ro Bachillerato 'A'"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paralelo (opcional)</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
              value={paralelo}
              onChange={(e) => setParalelo(e.target.value)}
              placeholder="Ej. A"
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button type="submit" className="btn-primary w-full">
            Iniciar simulacro (50 preguntas · 50 min)
          </button>
        </form>

        <div className="mt-6 flex justify-between text-sm">
          <a href="/ranking" className="text-brand-600 hover:underline">🏆 Ver ranking</a>
        </div>
      </div>
    </main>
  );
}
