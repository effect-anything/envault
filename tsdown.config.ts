import pluginBabel from "@rolldown/plugin-babel";
import { reactCompilerPreset } from "@vitejs/plugin-react";
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: ["src/bin.ts"],
  plugins: [
    pluginBabel({
      presets: [reactCompilerPreset()],
    }),
  ],
  outDir: "dist",
  platform: "node",
  format: "esm",
  dts: true,
  sourcemap: true,
  clean: true,
  fixedExtension: false,
  outputOptions: {
    comments: false,
  },
  minify: {
    codegen: { removeWhitespace: false },
    compress: true,
    mangle: true,
  },
  treeshake: true,
  target: ["node24", "esnext"],
  loader: {
    // OpenTUI imports these assets with `{ with: { type: "file" } }`
    // and expects the bundled output to expose emitted file paths.
    ".scm": "copy",
    ".wasm": "copy",
  },
  deps: {
    neverBundle: ["bun", /^bun:/],
  },
  ignoreWatch: [
    ".git",
    ".repo",
    ".direnv",
    ".lalph",
    ".specs",
    ".jj",
    "dist",
    "node_modules",
    "bun.lock",
    "flake.lock",
  ],
});
