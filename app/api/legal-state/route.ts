import { LEGAL_STATE_REVALIDATE_SECONDS, readLegalV3Enabled } from "@/lib/legal-state-server.mjs"

// Sözleşme Seti v3.0: whether the cookie bar is on (AppConfig legal_v3_enabled). Static, regenerated every five
// minutes, so a page load costs no database call. null = unknown (the bar then keeps measurement off).
export const revalidate = 300

export async function GET() {
  const legalV3Enabled = await readLegalV3Enabled(process.env)
  return Response.json({ legalV3Enabled }, { headers: { "Cache-Control": `public, s-maxage=${LEGAL_STATE_REVALIDATE_SECONDS}, stale-while-revalidate=60` } })
}
