import { cookies } from "next/headers";
import { DEMO_COOKIE } from "./demo-cookie";

/** True while the "Demo mode" switch is on. Reads cookies: call inside <Suspense>. */
export async function isDemoMode() {
  return (await cookies()).get(DEMO_COOKIE)?.value === "1";
}
