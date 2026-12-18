// EMBER LEDGER entry program (Node 22+, standard library only).
// The game is the game/ folder beside this file: plain static files a
// desktop browser loads offline. This program hands it in: it copies
// game/ and screenshots/ to /output and writes /output/dossier.json
// with the vendored make.fun library, byte for byte as the gate rebuilds
// it. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { chmodSync, cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

process.umask(0o022);
const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true, mode: 0o755 });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true, mode: 0o755 });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

if (!existsSync(join(out, "game", "index.html"))) {
  throw new Error("game/index.html missing beside main.ts; nothing to hand in");
}
// The scorer's own caps: only text_max_bytes shapes the dossier bytes;
// the others refuse an entry the scorer would refuse.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
const dossierPath = join(out, "dossier.json");
writeFileSync(dossierPath, buildDossier(out, caps));
chmodSync(dossierPath, 0o644);
console.log("EMBER LEDGER handed in: game/, screenshots/, dossier.json -> " + out);
