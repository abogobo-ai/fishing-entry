// ICEHOLE LEDGER entry program (Node 22, standard library only).
// The game is the static site in game/ — a bright-noon ice-fishing game
// (18 species, 4 depth zones, 12 market orders, 1 glacier leviathan) that
// plays offline in a desktop browser. This program hands game/ and
// screenshots/ to /output and writes the judge dossier with the vendored
// make.fun library. Outside the grader, MAKEFUN_OUTPUT_DIR stands in:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots")))
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

// Scorer caps: at most 4 screenshots, each at most 256 KiB; dossier text cap.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
console.log("ICEHOLE LEDGER dossier written to", join(out, "dossier.json"));
