import { CASE_GALLERY_PATH, showcaseCases } from "@/lib/customer-cases"
import { PairViewer } from "./pair-viewer"

/** Only send photos and titles from the current approved set to the browser. */
export function CaseProofLink() {
  const { shown, total } = showcaseCases(undefined, 5)
  if (!shown.length) return null
  return <PairViewer href={CASE_GALLERY_PATH} total={total}
    pairs={shown.map(({ title, before, after }) => ({ title, before, after }))} />
}
