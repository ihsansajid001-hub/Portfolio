"use client";

import dynamic from "next/dynamic";

// The sand field only runs in the browser (WebGL).
const SandField = dynamic(() => import("@/components/sand/SandField"), { ssr: false });

export default function SandLayer() {
  return <SandField />;
}
