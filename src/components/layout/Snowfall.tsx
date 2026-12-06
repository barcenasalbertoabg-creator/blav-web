"use client";

import { useEffect, useRef, useState } from "react";
import { enTemporada } from "@/lib/temporada";

type Copo = { x: number; y: number; d: number; o: number; vy: number; fase: number; amp: number };

// Sprite de un pompón con bordes suaves (radialGradient), se dibuja escalado para cada copo.
function crearSprite() {
  const tam = 64;
  const c = document.createElement("canvas");
  c.width = c.height = tam;
  const ctx = c.getContext("2d");
  if (!ctx) return null;
  const g = ctx.createRadialGradient(tam / 2, tam / 2, 0, tam / 2, tam / 2, tam / 2);
  // Núcleo blanco + contorno gris muy tenue para que el copo se vea también sobre fondos blancos.
  // Sombreado gradual (no un aro marcado) para que se vea como bolita de nieve.
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,1)");
  g.addColorStop(0.62, "rgba(218,224,232,1)");
  g.addColorStop(0.82, "rgba(165,175,190,0.55)");
  g.addColorStop(1, "rgba(165,175,190,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, tam, tam);
  return c;
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [activo, setActivo] = useState(false);

  // Se decide en el cliente: fecha del navegador + prefers-reduced-motion.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const evaluar = () => setActivo(enTemporada() && !mq.matches);
    evaluar();
    mq.addEventListener("change", evaluar);
    return () => mq.removeEventListener("change", evaluar);
  }, []);

  useEffect(() => {
    if (!activo) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const sprite = crearSprite();
    if (!canvas || !ctx || !sprite) return;

    let ancho = 0;
    let alto = 0;
    let copos: Copo[] = [];
    let raf = 0;
    let ultimo = 0;

    const nuevoCopo = (yInicial?: number): Copo => {
      const d = 4 + Math.random() * 5; // diámetro 4–9 px
      return {
        x: Math.random() * ancho,
        y: yInicial ?? Math.random() * alto,
        d,
        o: 0.6 + Math.random() * 0.35, // opacidad 0.6–0.95
        vy: 14 + d * 2 + Math.random() * 10, // px/s: caída lenta, los grandes un poco más rápido
        fase: Math.random() * Math.PI * 2,
        amp: 0.4 + Math.random() * 0.7,
      };
    };

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      canvas.style.width = `${ancho}px`;
      canvas.style.height = `${alto}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const max = ancho < 768 ? 20 : 45;
      if (copos.length > max) copos = copos.slice(0, max);
      while (copos.length < max) copos.push(nuevoCopo());
      for (const c of copos) {
        if (c.x > ancho) c.x = Math.random() * ancho;
        if (c.y > alto) c.y = Math.random() * alto;
      }
    };

    const dibujar = (t: number) => {
      const dt = ultimo ? Math.min((t - ultimo) / 1000, 0.1) : 0;
      ultimo = t;
      ctx.clearRect(0, 0, ancho, alto);
      for (const c of copos) {
        c.y += c.vy * dt;
        c.fase += dt * 0.7;
        c.x += Math.sin(c.fase) * c.amp * dt * 22;
        if (c.y - c.d > alto) Object.assign(c, nuevoCopo(-10));
        if (c.x < -10) c.x = ancho + 10;
        else if (c.x > ancho + 10) c.x = -10;
        // El sprite incluye el borde difuminado, así que se dibuja un poco más grande que el núcleo.
        const s = c.d * 1.6;
        ctx.globalAlpha = c.o;
        ctx.drawImage(sprite, c.x - s / 2, c.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(dibujar);
    };

    const iniciar = () => {
      if (raf) return;
      ultimo = 0;
      raf = requestAnimationFrame(dibujar);
    };
    const detener = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibilidad = () =>
      document.visibilityState === "visible" ? iniciar() : detener();

    ajustar();
    if (document.visibilityState === "visible") iniciar();
    window.addEventListener("resize", ajustar);
    document.addEventListener("visibilitychange", onVisibilidad);

    return () => {
      detener();
      window.removeEventListener("resize", ajustar);
      document.removeEventListener("visibilitychange", onVisibilidad);
    };
  }, [activo]);

  if (!activo) return null;

  // z-[45]: por encima del contenido, por debajo de Navbar, WhatsApp y el asistente (z-50+).
  // pointer-events-none: nunca bloquea clics.
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[45]"
    />
  );
}
