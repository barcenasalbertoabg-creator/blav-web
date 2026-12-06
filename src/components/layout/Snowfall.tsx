"use client";

import { useEffect, useRef, useState } from "react";

// Temporada: 1 de diciembre al 6 de enero (fecha local del navegador).
function enTemporada(fecha = new Date()) {
  const mes = fecha.getMonth(); // 0 = enero, 11 = diciembre
  const dia = fecha.getDate();
  return mes === 11 || (mes === 0 && dia <= 6);
}

type Copo = { x: number; y: number; r: number; o: number; vy: number; fase: number; amp: number };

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
    if (!canvas || !ctx) return;

    let ancho = 0;
    let alto = 0;
    let copos: Copo[] = [];
    let raf = 0;
    let ultimo = 0;

    const nuevoCopo = (yInicial?: number): Copo => ({
      x: Math.random() * ancho,
      y: yInicial ?? Math.random() * alto,
      r: 0.5 + Math.random(), // radio 0.5–1.5 px → diámetro 1–3 px
      o: 0.4 + Math.random() * 0.4,
      vy: 15 + Math.random() * 25, // px por segundo: caída lenta
      fase: Math.random() * Math.PI * 2,
      amp: 0.3 + Math.random() * 0.6,
    });

    const ajustar = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      ancho = window.innerWidth;
      alto = window.innerHeight;
      canvas.width = Math.round(ancho * dpr);
      canvas.height = Math.round(alto * dpr);
      canvas.style.width = `${ancho}px`;
      canvas.style.height = `${alto}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const max = ancho < 768 ? 25 : 60;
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
        c.fase += dt * 0.8;
        c.x += Math.sin(c.fase) * c.amp * dt * 20;
        if (c.y - c.r > alto) Object.assign(c, nuevoCopo(-5));
        if (c.x < -5) c.x = ancho + 5;
        else if (c.x > ancho + 5) c.x = -5;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${c.o})`;
        ctx.fill();
      }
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
