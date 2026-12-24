import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import path from "node:path"

// Internal links go through components/site-link.tsx. next/link on its own fetches every page whose link comes into
// view; one direct import brings that back for its links. tests/site-link.spec.ts checks the requests in a browser.
const root = path.resolve(import.meta.dirname, "..")
const own = path.join("components", "site-link.tsx")
const sources = ["app", "components", "hooks", "lib"].flatMap(folder => readdirSync(path.join(root, folder), { recursive: true })
  .filter(file => /\.(?:[jt]sx?|mjs)$/.test(file)).map(file => path.join(folder, file)))

test("only the site's own link component imports next/link", () => {
  assert.ok(sources.includes(own), `${own} is missing`)
  const direct = sources.filter(file => file !== own && /\b(?:from|import|require)\s*\(?\s*["']next\/link(?:\.js)?["']/.test(readFileSync(path.join(root, file), "utf8")))
  assert.deepEqual(direct, [], 'use `import Link from "@/components/site-link"` in these files')
})
