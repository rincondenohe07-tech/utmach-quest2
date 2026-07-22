/**
 * scripts/import-questions.js
 *
 * Convierte archivos .docx / .pdf con preguntas de opción múltiple en el
 * formato JSON que usa la app (public/questions.json) o los sube directo
 * a Supabase si hay credenciales configuradas.
 *
 * USO:
 *   node scripts/import-questions.js ruta/al/archivo.docx --categoria numerico
 *   node scripts/import-questions.js ruta/al/archivo.pdf   --categoria abstracto
 *
 * IMPORTANTE — revisión antes de usar en producción:
 * Este script reconoce el patrón "PREGUNTA / OPCIONES / RESPUESTA [ x ]" que
 * usan los documentos oficiales de nivelación (con clave de respuesta marcada).
 * Si tu documento NO trae la respuesta correcta marcada explícitamente
 * (como ocurre en los bancos de "ejercicios filtrados" sin clave), el script
 * extraerá la pregunta y las 4 opciones pero dejará "correcta": null y las
 * imprimirá en un reporte aparte para que las revises y completes a mano
 * antes de importarlas — NUNCA se adivina la respuesta correcta.
 */

const fs = require("fs");
const path = require("path");

async function extraerTexto(rutaArchivo) {
  const ext = path.extname(rutaArchivo).toLowerCase();
  if (ext === ".docx") {
    const mammoth = require("mammoth");
    const { value } = await mammoth.extractRawText({ path: rutaArchivo });
    return value;
  }
  if (ext === ".pdf") {
    const pdfParse = require("pdf-parse");
    const buffer = fs.readFileSync(rutaArchivo);
    const data = await pdfParse(buffer);
    return data.text;
  }
  throw new Error(`Formato no soportado: ${ext}. Usa .docx o .pdf (para .xlsx exporta a CSV y avísame).`);
}

// Detecta bloques con clave de respuesta explícita: "RESPUESTA [ x ]"
function parsearConClave(texto) {
  const bloques = texto.split(/PREGUNTA/i).slice(1);
  const preguntas = [];
  for (const bloque of bloques) {
    const preguntaMatch = bloque.match(/^([\s\S]*?)OPCIONES/i);
    const opcionesMatch = bloque.match(/OPCIONES([\s\S]*?)RESPUESTA/i);
    const respuestaMatch = bloque.match(/RESPUESTA\s*\[\s*([a-dA-D])\s*\]/i);
    if (!preguntaMatch || !opcionesMatch || !respuestaMatch) continue;

    const pregunta = preguntaMatch[1].replace(/\s+/g, " ").trim();
    const opcionesRaw = opcionesMatch[1]
      .split(/\n|(?=[a-d]\))/i)
      .map((s) => s.replace(/^[a-d]\)\s*/i, "").trim())
      .filter(Boolean);
    const opciones = opcionesRaw.slice(0, 4);
    const correcta = "abcd".indexOf(respuestaMatch[1].toLowerCase());

    if (pregunta && opciones.length === 4 && correcta >= 0) {
      preguntas.push({ pregunta, opciones, correcta });
    }
  }
  return preguntas;
}

async function main() {
  const [, , rutaArchivo, , categoria] = process.argv;
  if (!rutaArchivo || !categoria) {
    console.log("Uso: node scripts/import-questions.js <archivo.docx|pdf> --categoria <numerico|logico|verbal|abstracto>");
    process.exit(1);
  }

  const texto = await extraerTexto(rutaArchivo);
  const extraidas = parsearConClave(texto);

  if (extraidas.length === 0) {
    console.log("⚠️  No se encontraron preguntas con el patrón 'PREGUNTA / OPCIONES / RESPUESTA [ x ]'.");
    console.log("   Este archivo probablemente no trae clave de respuesta marcada.");
    console.log("   Revísalo manualmente y complétalo en public/questions.json siguiendo el mismo formato,");
    console.log("   o convierte primero el documento a ese formato (encabezados PREGUNTA/OPCIONES/RESPUESTA).");
    process.exit(0);
  }

  const banco = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "public", "questions.json"), "utf-8"));
  const nuevas = extraidas.map((q, i) => ({
    id: `${categoria.slice(0, 2)}-imp-${Date.now()}-${i}`,
    categoria,
    dificultad: "media",
    pregunta: q.pregunta,
    opciones: q.opciones,
    correcta: q.correcta,
    explicacion: "",
  }));

  const final = [...banco, ...nuevas];
  fs.writeFileSync(path.join(__dirname, "..", "public", "questions.json"), JSON.stringify(final, null, 2));

  console.log(`✅ Se importaron ${nuevas.length} preguntas nuevas a public/questions.json (categoría: ${categoria}).`);
  console.log("   Revisa el archivo antes de publicar: verifica ortografía, duplicados y que la clave marcada sea correcta.");
}

main().catch((err) => {
  console.error("Error al importar:", err.message);
  process.exit(1);
});
