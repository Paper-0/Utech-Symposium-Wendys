import { getSession } from "@/lib/auth";
import DemoBar from "./demo-bar";

// Shown on every page (site, crew, manager) while signed in as the is_demo account.
export default async function DemoChrome() {
  const s = await getSession();
  return s?.profile?.is_demo ? <DemoBar /> : null;
}
