"use client";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Si no se configuran las variables de entorno, la app sigue funcionando
// usando localStorage (ver lib/localHistory.js). supabase será null.
export const supabase = url && key ? createClient(url, key) : null;
