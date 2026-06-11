"use client";

import { useSyncExternalStore } from "react";

// Sursă unică de adevăr pentru „prefers-reduced-motion":
//  - `useReducedMotion()` — hook React (re-randează la schimbarea preferinței)
//  - `prefersReducedMotion()` — citire sincronă, ieftină, din buclele useFrame
//    (R3F rulează la 60fps; nu interogăm matchMedia în fiecare frame, ci citim
//    un boolean memorat, actualizat de un singur listener)

const QUERY = "(prefers-reduced-motion: reduce)";

let redus = false;
if (typeof window !== "undefined") {
  const mq = window.matchMedia(QUERY);
  redus = mq.matches;
  mq.addEventListener("change", (e) => {
    redus = e.matches;
  });
}

export function prefersReducedMotion() {
  return redus;
}

function subscribe(cb: () => void) {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false // pe server presupunem mișcare normală (default sigur pentru SSR)
  );
}
