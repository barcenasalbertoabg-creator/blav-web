"use client";

import dynamic from "next/dynamic";

// Carga diferida y solo en cliente para no afectar la carga inicial de la portada.
const Snowfall = dynamic(() => import("./Snowfall"), { ssr: false });

export default function SnowfallLoader() {
  return <Snowfall />;
}
