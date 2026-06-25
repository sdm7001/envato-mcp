import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  target: "node18",
  outDir: "dist",
  clean: true,
  sourcemap: true,
  dts: false,
  // The shebang in src/index.ts is preserved by tsup at the top of the bundle.
  // tsup also marks the output file executable when a shebang is present.
});
