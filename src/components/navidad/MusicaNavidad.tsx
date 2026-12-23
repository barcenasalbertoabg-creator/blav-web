"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useEnTemporada } from "@/lib/temporada";

const CLAVE_APAGADA = "blav-musica-navidad-apagada";
// El volumen va bajado DENTRO del mp3 (unos -43 LUFS, sin agudos): iPhone y iPad ignoran audio.volume.
// Para subirla o bajarla más, regenerar el archivo con otro nombre, no cambiar este valor.
const VOLUMEN = 1;

function leerApagada() {
  try {
    return sessionStorage.getItem(CLAVE_APAGADA) === "1";
  } catch {
    return false;
  }
}

function guardarApagada(apagada: boolean) {
  try {
    if (apagada) sessionStorage.setItem(CLAVE_APAGADA, "1");
    else sessionStorage.removeItem(CLAVE_APAGADA);
  } catch {
    /* sin sessionStorage: la elección dura solo mientras la página esté abierta */
  }
}

// Música navideña: empieza en la primera interacción del visitante (click, toque o tecla),
// en loop y a volumen bajo. Botón flotante abajo a la izquierda para apagarla/prenderla.
export default function MusicaNavidad() {
  const activo = useEnTemporada();
  const audioRef = useRef<HTMLAudioElement>(null);
  const botonRef = useRef<HTMLButtonElement>(null);
  const [sonando, setSonando] = useState(false);
  const [haSonado, setHaSonado] = useState(false);
  const [burbuja, setBurbuja] = useState(true);

  const reproducir = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = VOLUMEN;
    audio.play().catch(() => {
      /* el navegador lo bloqueó: el visitante puede usar el botón */
    });
  }, []);

  // Arranque automático en la primera interacción, salvo que la haya apagado en esta visita.
  useEffect(() => {
    if (!activo || leerApagada()) return;

    const alInteractuar = (e: Event) => {
      quitar();
      // Si la primera interacción es el propio botón, él decide (evita prender y apagar a la vez).
      if (botonRef.current && e.target instanceof Node && botonRef.current.contains(e.target)) return;
      if (!leerApagada()) reproducir();
    };
    const quitar = () => {
      document.removeEventListener("pointerdown", alInteractuar, true);
      document.removeEventListener("keydown", alInteractuar, true);
    };
    document.addEventListener("pointerdown", alInteractuar, true);
    document.addEventListener("keydown", alInteractuar, true);
    return quitar;
  }, [activo, reproducir]);

  // La burbuja "Música navideña" se oculta a los 5 segundos.
  useEffect(() => {
    if (!activo) return;
    const t = window.setTimeout(() => setBurbuja(false), 5000);
    return () => window.clearTimeout(t);
  }, [activo]);

  const alternar = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (sonando) {
      audio.pause();
      guardarApagada(true);
    } else {
      guardarApagada(false);
      reproducir();
    }
  };

  if (!activo) return null;

  return (
    <>
      <audio
        ref={audioRef}
        src="/audio/navidad_blav_acogedora.mp3"
        preload="none"
        loop
        onPlay={() => {
          setSonando(true);
          setHaSonado(true);
          setBurbuja(false);
        }}
        onPause={() => setSonando(false)}
      />
      <div className="fixed z-50 left-4 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] flex items-center gap-2">
        <button
          ref={botonRef}
          type="button"
          onClick={alternar}
          aria-pressed={sonando}
          aria-label={sonando ? "Apagar música navideña" : "Encender música navideña"}
          title={sonando ? "Apagar música" : "Encender música"}
          className="w-10 h-10 rounded-full bg-white/90 backdrop-blur border border-gold/40 shadow-md flex items-center justify-center text-lg leading-none hover:scale-105 transition-transform focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <span aria-hidden="true">{sonando ? "🔊" : "🔇"}</span>
        </button>
        {burbuja && !haSonado && (
          <span
            aria-hidden="true"
            className="pointer-events-none whitespace-nowrap rounded-full bg-blav-black/85 text-white font-sans text-xs px-3 py-1.5 shadow-md"
          >
            🎵 Música navideña
          </span>
        )}
      </div>
    </>
  );
}
