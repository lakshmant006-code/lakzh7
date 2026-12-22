// Bundles the Agentation feedback toolbar for the static page at /zuzu. Rebuild after upgrading agentation:
// npx esbuild tools/zuzu-agentation.js --bundle --minify --format=iife --define:process.env.NODE_ENV='"production"' --outfile=public/zuzu/agentation.js
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { Agentation } from "agentation";

const host = document.createElement("div");
document.body.append(host);
createRoot(host).render(createElement(Agentation, { appName: "Zuzu" }));
