import { isDemoMode } from "@/lib/demo";
import DemoBar from "./demo-bar";
import DemoToggle from "./demo-toggle";

// On every page (site, crew, manager): the bottom demo switch, plus the tour banner while demo mode is on.
export default async function DemoChrome() {
  const on = await isDemoMode();
  return (
    <>
      {on && <DemoBar />}
      <DemoToggle on={on} />
    </>
  );
}
