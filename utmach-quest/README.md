# UTMACH Quest — Simulador de práctica para el examen de ingreso

Simulador web de entrenamiento para estudiantes que rinden el examen de
ingreso a la Universidad Técnica de Machala (UTMACH). **No es un sistema
oficial de evaluación**, es una herramienta de práctica.

Construido con **Next.js 14 + Tailwind CSS**, con persistencia opcional en
**Supabase (PostgreSQL)**. Si no configuras Supabase, la app funciona
igual usando el almacenamiento del navegador (localStorage) — ideal para
probar de inmediato, aunque el historial y el ranking no se compartirán
entre estudiantes.

## Contenido de este documento
1. Instalar y ejecutar en tu computadora
2. Publicar gratis en Internet (Vercel)
3. Configurar Supabase (ranking e historial compartidos)
4. Actualizar el banco de preguntas
5. Personalización (tiempo, número de preguntas, logo, colores)
6. Estructura del proyecto

---

## 1. Instalar y ejecutar en tu computadora

Requisitos: tener instalado [Node.js](https://nodejs.org) (versión 18 o superior).

```bash
# 1. Entra a la carpeta del proyecto
cd utmach-quest

# 2. Instala las dependencias
npm install

# 3. Ejecuta en modo desarrollo
npm run dev
```

Abre `http://localhost:3000` en tu navegador. Ya puedes rendir un simulacro
de prueba (funciona sin configurar nada más, usando el banco de preguntas
de ejemplo en `public/questions.json`).

## 2. Publicar gratis en Internet (Vercel)

1. Crea una cuenta gratuita en [vercel.com](https://vercel.com) (puedes
   entrar con tu cuenta de GitHub).
2. Sube esta carpeta a un repositorio de GitHub.
3. En Vercel, elige **"Add New Project"** → selecciona el repositorio.
4. En **Environment Variables**, agrega (si vas a usar Supabase, ver
   sección 3):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Haz clic en **Deploy**. En 1-2 minutos tendrás un enlace público como
   `https://tu-proyecto.vercel.app` para compartir con tus estudiantes.

También puedes publicar en [Netlify](https://netlify.com) siguiendo pasos
equivalentes (conecta el repositorio y agrega las mismas variables de
entorno).

## 3. Configurar Supabase (ranking e historial compartidos)

Sin Supabase, cada estudiante ve solo su propio historial (guardado en su
navegador). Con Supabase, todos los intentos se guardan en una base de
datos compartida y el ranking es el mismo para todos.

1. Crea una cuenta gratuita en [supabase.com](https://supabase.com) y un
   nuevo proyecto.
2. Ve a **SQL Editor** y ejecuta el contenido del archivo
   `database/schema.sql` (crea las tablas `questions`, `attempts` y
   `attempt_answers`).
3. Ve a **Project Settings → API** y copia:
   - `Project URL` → pégalo en `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public key` → pégalo en `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Copia `.env.example` como `.env.local` y pega ahí esos valores (en
   local), o agrégalos como variables de entorno en Vercel/Netlify (en
   producción).
5. (Opcional pero recomendado) Sube tu banco de preguntas completo a la
   tabla `questions` de Supabase — así la app lo usará en vez del archivo
   `public/questions.json`. Puedes hacerlo desde el **Table Editor** de
   Supabase importando un CSV, o adaptando `scripts/import-questions.js`.

## 4. Actualizar el banco de preguntas

El archivo `public/questions.json` contiene el banco de preguntas actual
(una semilla ya clasificada y verificada en las 4 áreas: numérico, lógico,
verbal y abstracto, extraída de los documentos que compartiste). Cada
pregunta tiene este formato:

```json
{
  "id": "n1",
  "categoria": "numerico",
  "dificultad": "media",
  "pregunta": "Texto de la pregunta...",
  "opciones": ["Opción A", "Opción B", "Opción C", "Opción D"],
  "correcta": 2,
  "explicacion": "Por qué esa es la respuesta correcta (opcional)."
}
```
`"correcta"` es el índice de la opción correcta (0 = A, 1 = B, 2 = C, 3 = D).

**Para importar más preguntas de tus archivos Word/PDF:**

```bash
node scripts/import-questions.js ruta/a/tu-archivo.docx --categoria numerico
```

⚠️ Importante sobre tus documentos originales: varios de los archivos que
compartiste (por ejemplo el banco de "Ejercicios Filtrados Transformar" en
Word, de 160 preguntas) **no traen marcada la respuesta correcta de forma
explícita** — solo hay opciones sueltas, y en varios casos hay errores de
formato o respuestas ambiguas. El script de importación **nunca adivina**
la respuesta correcta: si no encuentra una clave clara, te avisa para que
la completes manualmente. Por eso el banco semilla incluido usa
preguntas de los dos documentos que **sí** traen la clave de respuesta
marcada (`Ejercicios propuestos razonamiento numérico` y `Nivelación
general`), más una selección de preguntas de lógica, vocabulario y
patrones que pude verificar y resolver directamente.

Antes de usar el simulador con tus estudiantes, te recomiendo ampliar el
banco (idealmente 150-300 preguntas por área) revisando y clasificando
manualmente el resto de tus documentos, o compartiéndolos conmigo ya
convertidos al formato `PREGUNTA / OPCIONES / RESPUESTA [ x ]` para
importarlos automáticamente.

## 5. Personalización

### Cambiar el tiempo del examen y número de preguntas
Edita (o agrega) en `.env.local` / variables de entorno de Vercel:
```
NEXT_PUBLIC_EXAM_DURATION_MINUTES=50
NEXT_PUBLIC_EXAM_QUESTION_COUNT=50
```

### Cambiar el logo
Reemplaza el título de texto en `app/page.js` (`<h1>UTMACH Quest</h1>`)
por un `<img src="/logo.png" />`, y coloca tu archivo `logo.png` en la
carpeta `public/`.

### Cambiar los colores
Edita la paleta `brand` en `tailwind.config.js`:
```js
colors: {
  brand: {
    500: "#3457d5", // color principal — cámbialo por el de tu institución
    600: "#2a46b0",
    700: "#22398f",
  },
}
```

## 6. Estructura del proyecto

```
utmach-quest/
├── app/
│   ├── page.js              # Pantalla de inicio (nombre, curso, paralelo)
│   ├── exam/page.js         # Motor del examen (temporizador, navegación, preguntas)
│   ├── resultados/page.js   # Calificación /1000 y revisión detallada
│   ├── ranking/page.js      # Top 20 con medallas
│   ├── layout.js
│   └── globals.css
├── lib/
│   ├── supabaseClient.js    # Cliente de Supabase (opcional)
│   ├── localHistory.js      # Historial en localStorage (funciona sin Supabase)
│   └── scoring.js           # Cálculo de puntaje, selección aleatoria de preguntas
├── database/
│   └── schema.sql           # Esquema de Supabase (tablas + políticas RLS)
├── scripts/
│   └── import-questions.js  # Importador de preguntas desde .docx/.pdf
├── public/
│   └── questions.json       # Banco de preguntas (semilla verificada)
├── .env.example
└── README.md
```

---

Hecho pensando en tu flujo de preparación para el examen de la UTMACH —
sin registro de usuarios, con revisión pedagógica al finalizar cada
intento, y listo para publicar gratis.
