-- ============================================================
-- UTMACH Quest Simulador - Esquema de base de datos (Supabase / Postgres)
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.
-- ============================================================

-- Tabla de preguntas (banco de preguntas)
create table if not exists public.questions (
  id text primary key,
  categoria text not null check (categoria in ('numerico','logico','verbal','abstracto')),
  dificultad text default 'media',
  pregunta text not null,
  opciones jsonb not null,        -- array de 4 strings
  correcta int not null,          -- índice 0-3 de la opción correcta
  explicacion text,
  activa boolean default true,
  created_at timestamptz default now()
);

-- Tabla de intentos (cada vez que un estudiante rinde el examen)
create table if not exists public.attempts (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  curso text not null,
  paralelo text,
  puntaje int not null,           -- sobre 1000
  correctas int not null,
  incorrectas int not null,
  sin_responder int not null,
  porcentaje numeric not null,
  tiempo_usado_segundos int not null,
  created_at timestamptz default now()
);

-- Tabla de respuestas individuales de cada intento (para la revisión detallada)
create table if not exists public.attempt_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid references public.attempts(id) on delete cascade,
  question_id text references public.questions(id),
  respuesta_seleccionada int,     -- índice 0-3, o null si no respondió
  es_correcta boolean not null,
  orden int not null
);

-- Índices útiles para el ranking y el historial
create index if not exists idx_attempts_puntaje on public.attempts (puntaje desc, tiempo_usado_segundos asc);
create index if not exists idx_attempts_created on public.attempts (created_at desc);
create index if not exists idx_questions_categoria on public.questions (categoria);

-- Row Level Security: como no hay login, permitimos lectura/escritura pública
-- controlada (adecuado para un simulador de práctica sin datos sensibles).
alter table public.questions enable row level security;
alter table public.attempts enable row level security;
alter table public.attempt_answers enable row level security;

create policy "Lectura pública de preguntas" on public.questions
  for select using (true);

create policy "Lectura pública de intentos (ranking/historial)" on public.attempts
  for select using (true);

create policy "Cualquiera puede registrar un intento" on public.attempts
  for insert with check (true);

create policy "Lectura pública de respuestas de intentos" on public.attempt_answers
  for select using (true);

create policy "Cualquiera puede registrar respuestas" on public.attempt_answers
  for insert with check (true);
