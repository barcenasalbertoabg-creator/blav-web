"use client";

import { useEffect, useState } from "react";

// Temporada navideña: 1 de diciembre al 6 de enero (fecha local del navegador).
// Se activa sola cada año; fuera de este rango nada del tema navideño se renderiza.
export function enTemporada(fecha = new Date()) {
  const mes = fecha.getMonth(); // 0 = enero, 11 = diciembre
  const dia = fecha.getDate();
  return mes === 11 || (mes === 0 && dia <= 6);
}

// Se evalúa solo en el cliente (después de montar) para usar la fecha del navegador
// y no generar diferencias de hidratación con el HTML estático.
export function useEnTemporada() {
  const [activo, setActivo] = useState(false);
  useEffect(() => setActivo(enTemporada()), []);
  return activo;
}
