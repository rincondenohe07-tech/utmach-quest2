"use client";
// Historial y ranking locales (funcionan sin Supabase, guardados en el navegador).
const KEY = "utmach_quest_historial";

export function getLocalHistory() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveLocalAttempt(attempt) {
  if (typeof window === "undefined") return;
  const hist = getLocalHistory();
  hist.push(attempt);
  localStorage.setItem(KEY, JSON.stringify(hist));
}

export function getLastAttempt() {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(localStorage.getItem("utmach_quest_ultimo_intento"));
  } catch {
    return null;
  }
}

export function saveLastAttempt(attempt) {
  if (typeof window === "undefined") return;
  localStorage.setItem("utmach_quest_ultimo_intento", JSON.stringify(attempt));
}
