import { getAnalytics } from "@/lib/analytics";
import Dashboard from "@/components/manager/dashboard";

export default async function Page() {
  return <Dashboard a={await getAnalytics()} />;
}
