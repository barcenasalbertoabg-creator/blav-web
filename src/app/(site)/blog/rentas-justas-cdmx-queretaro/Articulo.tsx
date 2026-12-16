"use client";

import { useEffect, useRef } from "react";
import { CONTENIDO } from "./contenido";
import { iniciar } from "./animar.js";
import "./rentas.css";

const HTML = { __html: CONTENIDO };

export default function Articulo() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => (ref.current ? iniciar(ref.current) : undefined), []);
  return <article ref={ref} className="rj" dangerouslySetInnerHTML={HTML} />;
}
