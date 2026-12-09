#!/usr/bin/env node
// Regenerates lib/legal-content.json from the canonical legal texts in the app
// repository (yikat-app: mobile/src/features/legal/docs.ts). The website never
// edits legal wording; it renders this generated file.
//
//   node scripts/generate-legal-content.mjs ../yikat-app            # write
//   node scripts/generate-legal-content.mjs ../yikat-app --check    # exit 1 on drift
//
// The first argument is the yikat-app checkout (or docs.ts itself).

import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import ts from "typescript"

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..")
const output = join(root, "lib", "legal-content.json")
const args = process.argv.slice(2)
const check = args.includes("--check")
const source = args.find((arg) => !arg.startsWith("--"))
if (!source) {
  console.error("Usage: node scripts/generate-legal-content.mjs <yikat-app checkout | docs.ts> [--check]")
  process.exit(2)
}
const docsPath = statSync(source).isDirectory()
  ? join(source, "mobile", "src", "features", "legal", "docs.ts")
  : resolve(source)

// docs.ts has no imports: transpile it on its own and load the result.
const compiled = ts.transpileModule(readFileSync(docsPath, "utf8"), {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText
const workDir = mkdtempSync(join(tmpdir(), "yikat-legal-"))
let app
try {
  const modulePath = join(workDir, "docs.mjs")
  writeFileSync(modulePath, compiled)
  app = await import(pathToFileURL(modulePath).href)
} finally {
  rmSync(workDir, { recursive: true, force: true })
}
const {
  COMPANY,
  LEGAL_DOCS,
  LEGAL_TEXTS,
  LEGAL_TEXT_ORDER,
  LEGAL_V3_VERSION,
  LEGAL_V3_DATE,
  LEGACY_SITE_TARGETS,
  legalTextParts,
  legalTextPath,
} = app

if (!LEGAL_TEXTS || !LEGACY_SITE_TARGETS) throw new Error("docs.ts has no Sözleşme Seti v3.0 (LEGAL_TEXTS); use a yikat-app checkout from feat/1209-legal-v3 or later")

// Sözleşme Seti v3.0 (9 Aralık 2026): three texts, one page each (www.yikat.tech/<slug>), every
// "Bölüm X" an in-page heading with the anchor #bolum-x. The KVKK application form is not part of
// the set and keeps its page. Old pages answer 301 to the Bölüm that replaced them
// (LEGACY_SITE_TARGETS in docs.ts; next.config.mjs reads `redirects`).
const content = {
  _generated:
    "GENERATED FILE — do not edit. Source of truth: yikat-app mobile/src/features/legal/docs.ts. Regenerate with `node scripts/generate-legal-content.mjs <yikat-app checkout>`; CI-style drift check: add --check.",
  company: COMPANY,
  version: LEGAL_V3_VERSION,
  date: LEGAL_V3_DATE,
  order: LEGAL_TEXT_ORDER,
  texts: Object.fromEntries(
    LEGAL_TEXT_ORDER.map((slug) => [slug, { ...LEGAL_TEXTS[slug], parts: legalTextParts(slug) }]),
  ),
  docs: {
    kvkkBasvuru: LEGAL_DOCS["kvkk-basvuru"],
  },
  redirects: Object.entries(LEGACY_SITE_TARGETS).map(([source, target]) => ({
    source,
    destination: legalTextPath(target),
  })),
}

const next = `${JSON.stringify(content, null, 1)}\n`
if (check) {
  const current = readFileSync(output, "utf8")
  if (current !== next) {
    console.error("lib/legal-content.json is out of date with docs.ts — regenerate without --check.")
    process.exit(1)
  }
  console.log("lib/legal-content.json matches docs.ts")
} else {
  writeFileSync(output, next)
  console.log(`Wrote ${output} from ${docsPath}`)
}
