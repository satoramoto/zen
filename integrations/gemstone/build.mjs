import { createRequire } from "node:module"
import { resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

const directory = fileURLToPath(new URL(".", import.meta.url))
const source = process.env.GEMSTONE_SOURCE
if (!source) throw new Error("Set GEMSTONE_SOURCE to your Gemstone checkout.")

const gem = resolve(source, "packages/plugin")
const require = createRequire(resolve(gem, "package.json"))
const { build } = await import(pathToFileURL(require.resolve("vite")).href)
const { gui } = await import(pathToFileURL(resolve(gem, "src/gui/vite.ts")).href)

await build({
  configFile: false,
  root: directory,
  plugins: gui({
    entry: resolve(directory, "renderer.tsx"),
    outFile: resolve(directory, "dist/gui-experimental.cjs"),
  }),
})
