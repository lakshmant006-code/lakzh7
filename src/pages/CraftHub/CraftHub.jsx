import React, { Suspense, lazy, useEffect } from "react";
import StickerPack from "../../components/StickerPack/StickerPack";
import "./CraftHub.css";

/* Craft is only the interactions: a plain grid of tiles on black, open one to play with it. (The wall of other works is still in src/pages/Craft, just not shown.) */
const Library = lazy(() => import("../Library/Library"));

export default function CraftHub() {
  useEffect(() => { document.documentElement.classList.add("craft-black"); return () => document.documentElement.classList.remove("craft-black"); }, []);   // the whole Craft section is black
  return <div className="hub-body"><Suspense fallback={null}><Library /></Suspense><StickerPack /></div>;
}
