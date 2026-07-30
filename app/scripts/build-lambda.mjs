import { cp, mkdir, rm } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { build } from "esbuild";

const appDirectory = dirname(dirname(fileURLToPath(import.meta.url)));
const outputDirectory = join(appDirectory, "dist");

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });
await build({
  entryPoints: [join(appDirectory, "src", "lambda-handler.ts")],
  outfile: join(outputDirectory, "index.mjs"),
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  packages: "bundle",
  banner: {
    js: 'import { createRequire as __createRequire } from "node:module"; const require = __createRequire(import.meta.url);',
  },
  sourcemap: false,
  minify: false,
  legalComments: "none",
});
await cp(join(appDirectory, "public"), join(outputDirectory, "public"), {
  recursive: true,
});

console.log(`Lambda bundle created at ${outputDirectory}`);
