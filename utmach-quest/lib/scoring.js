// Calcula el resultado de un intento sobre 1000 puntos.
export function calcularResultado(preguntasExamen, respuestas, tiempoUsadoSegundos) {
  let correctas = 0;
  let incorrectas = 0;
  let sinResponder = 0;

  const detalle = preguntasExamen.map((q, i) => {
    const seleccion = respuestas[i];
    if (seleccion === undefined || seleccion === null) {
      sinResponder++;
      return { pregunta: q, seleccion: null, esCorrecta: false };
    }
    const esCorrecta = seleccion === q.correcta;
    esCorrecta ? correctas++ : incorrectas++;
    return { pregunta: q, seleccion, esCorrecta };
  });

  const total = preguntasExamen.length || 1;
  const puntaje = Math.round((correctas / total) * 1000);
  const porcentaje = Math.round((correctas / total) * 100);

  return { puntaje, correctas, incorrectas, sinResponder, porcentaje, detalle, tiempoUsadoSegundos };
}

export function formatoTiempo(segundos) {
  const m = Math.floor(segundos / 60).toString().padStart(2, "0");
  const s = Math.floor(segundos % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// Selecciona N preguntas aleatorias asegurando cobertura de las 4 áreas.
export function seleccionarPreguntasAleatorias(banco, cantidad = 50) {
  const categorias = ["numerico", "logico", "verbal", "abstracto"];
  const porCategoria = categorias.map((c) => banco.filter((q) => q.categoria === c));

  let seleccionadas = [];
  porCategoria.forEach((lista) => {
    seleccionadas = seleccionadas.concat(barajar(lista));
  });

  seleccionadas = barajar(seleccionadas);

  // Si el banco tiene menos preguntas que las requeridas, se completa
  // repitiendo aleatoriamente (recomendado: ampliar el banco antes de producción).
  while (seleccionadas.length < cantidad && banco.length > 0) {
    seleccionadas.push(banco[Math.floor(Math.random() * banco.length)]);
  }

  return barajar(seleccionadas).slice(0, cantidad);
}

function barajar(array) {
  const a = [...array];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
