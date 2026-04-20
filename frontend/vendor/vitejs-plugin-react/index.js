const fs = require("fs");
const path = require("path");

function resolveVite() {
  const pnpmDir = path.resolve(__dirname, "../../node_modules/.pnpm");
  const viteDir = fs
    .readdirSync(pnpmDir)
    .find((entry) => entry.startsWith("vite@"));

  if (!viteDir) {
    throw new Error("vite package was not found in node_modules/.pnpm");
  }

  return require(path.join(pnpmDir, viteDir, "node_modules/vite"));
}

function react() {
  const { transformWithEsbuild } = resolveVite();

  return {
    name: "codex-react-shim",
    enforce: "pre",
    config() {
      return {
        esbuild: {
          jsx: "automatic",
          jsxImportSource: "react",
        },
        optimizeDeps: {
          esbuildOptions: {
            jsx: "automatic",
            jsxImportSource: "react",
          },
        },
      };
    },
    async transform(code, id) {
      const filename = id.split("?")[0];

      if (!/\.[jt]sx$/.test(filename)) {
        return null;
      }

      const loader = filename.endsWith(".tsx")
        ? "tsx"
        : filename.endsWith(".jsx")
          ? "jsx"
          : filename.endsWith(".ts")
            ? "ts"
            : "js";

      return transformWithEsbuild(code, filename, {
        loader,
        jsx: "automatic",
        jsxImportSource: "react",
        tsconfigRaw: {
          compilerOptions: {
            jsx: "automatic",
            jsxImportSource: "react",
          },
        },
      });
    },
  };
}

module.exports = react;
module.exports.default = react;
