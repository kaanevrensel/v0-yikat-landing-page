import "server-only"

import { readCourierEnabled } from "./commerce-state-server.mjs"
import type { CourierState } from "./courier-copy"

export type { CourierState } from "./courier-copy"

/**
 * The live courier switch for server components: true / false from
 * get_commerce_capabilities(), null when unknown. The fetch is cached for five
 * minutes, and pages that call this also export `revalidate = 300`, so they stay
 * statically generated and pick up a switch within one or two revalidations.
 * Pass the result to client components as a prop and pick copy with byCourier().
 */
export function getCourierState(): Promise<CourierState> {
  return readCourierEnabled(process.env)
}
